import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { classifyRequest } from "../workers/download-tracker/src/classify.js";
import { THEME } from "../workers/download-tracker/src/home.js";
import { TRACKER, handleRequest } from "../workers/download-tracker/src/index.js";
import { invariantHolds } from "../workers/download-tracker/src/stats-shape.js";
import { RUNTIME_TEXT } from "../workers/download-tracker/src/runtime.js";
import { packArchive } from "../workers/download-tracker/scripts/pack-archive.mjs";

const ARCHIVE = new URL("../workers/download-tracker/public/azwitness-0.1.0.tar.gz", import.meta.url);
const SIGIL = new URL("../workers/download-tracker/public/sigil.png", import.meta.url);
const WRANGLER = new URL("../workers/download-tracker/wrangler.toml", import.meta.url);
const CANONICAL_SIGIL_SHA256 = "af095e8b0916a7262860a53619c7110f25539988806775b1c7bff8df7b0ee848";

const STATS_KEYS = [
  "project", "total", "views", "downloads",
  "by_repo", "by_branch", "by_fork", "breakdown", "summed",
  "github",
  "views_human", "views_bot", "downloads_human", "downloads_bot",
  "human", "bot", "classification",
  "note",
];

function memoryKv() {
  const store = new Map();
  return {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      store.set(key, String(value));
    },
    async list() {
      return {
        keys: [...store.keys()].map((name) => ({ name })),
        list_complete: true,
      };
    },
  };
}

function diskAssets() {
  return {
    async fetch(request) {
      const url = new URL(request.url);
      const name = decodeURIComponent(url.pathname.replace(/^\//, ""));
      if (name === "sigil.png") {
        const buf = readFileSync(SIGIL);
        return new Response(buf, {
          status: 200,
          headers: { "content-type": "image/png", "content-length": String(buf.byteLength) },
        });
      }
      if (name.includes("..") || name !== "azwitness-0.1.0.tar.gz") {
        return new Response("missing", { status: 404 });
      }
      const buf = readFileSync(ARCHIVE);
      return new Response(buf, {
        status: 200,
        headers: { "content-length": String(buf.byteLength) },
      });
    },
  };
}

function githubFetch(log = []) {
  return async (input) => {
    const url = String(input);
    log.push(url);
    if (url.endsWith("/releases")) {
      return new Response(JSON.stringify([{ assets: [{ download_count: 4 }, { download_count: 0 }] }]), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response(JSON.stringify({
      stargazers_count: 1,
      forks_count: 0,
      subscribers_count: 0,
    }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };
}

function makeEnv(fetchImpl) {
  const env = {
    DOWNLOADS: memoryKv(),
    ASSETS: diskAssets(),
    AZIEL_RUNTIME_ORIGIN: "https://aziel-runtime.example",
  };
  if (fetchImpl) env.AZIEL_RUNTIME = { fetch: fetchImpl };
  return env;
}

async function call(path, init = {}, env = makeEnv()) {
  const headers = new Headers(init.headers);
  if (!headers.has("user-agent")) headers.set("user-agent", "Mozilla/5.0");
  const { cf, ...rest } = init;
  const req = new Request("http://127.0.0.1" + path, rest);
  if (cf) Object.defineProperty(req, "cf", { value: cf });
  const previous = globalThis.fetch;
  const seen = [];
  globalThis.fetch = githubFetch(seen);
  try {
    const response = await handleRequest(req, env);
    return { response, seen };
  } finally {
    globalThis.fetch = previous;
  }
}

async function counts(env) {
  const { response } = await call("/count", {}, env);
  return response.json();
}

function contrast(hexA, hexB) {
  const lum = (hex) => {
    const n = hex.replace("#", "");
    const rgb = [0, 2, 4].map((i) => {
      const c = parseInt(n.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const a = lum(hexA);
  const b = lum(hexB);
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return (hi + 0.05) / (lo + 0.05);
}

function assertSchema(stats) {
  assert.deepEqual(Object.keys(stats).sort(), [...STATS_KEYS].sort());
  assert.equal(stats.project, "azwitness");
  assert.equal(stats.total, stats.downloads);
  assert.equal(invariantHolds(stats), true);
  assert.equal(stats.views, stats.human.views + stats.bot.views);
  assert.equal(stats.downloads, stats.human.downloads + stats.bot.downloads);
  assert.equal(stats.views_human, stats.human.views);
  assert.equal(stats.views_bot, stats.bot.views);
  assert.equal(stats.classification.bot_score_threshold, 30);
  assert.match(stats.classification.note, /strategy \(b\)/);
  assert.match(stats.classification.legacy, /views_bot = views - views_human/);
  assert.deepEqual(Object.keys(stats.github).sort(), [
    "fetched_at",
    "forks",
    "release_download_count",
    "stars",
    "watchers",
  ]);
  assert.equal(typeof stats.github.fetched_at, "number");
  assert.equal(stats.note, "Forks identified by GitHub owner/repo. Key layout: project|owner|repo|branch|fork");
}

test("serves the archive with HTTP 200 and keeps the memory stats shape", async () => {
  assert.equal(TRACKER.project, "azwitness");
  assert.equal(TRACKER.version, "0.1.0");
  assert.equal(TRACKER.asset, "azwitness-0.1.0.tar.gz");
  assert.equal(TRACKER.kv_title, "AZWITNESS_DOWNLOADS");
  assert.equal(TRACKER.deployed, false);
  assert.ok(statSync(ARCHIVE).size > 100);

  const env = makeEnv();
  const res = await call("/download", {}, env);
  assert.equal(res.response.status, 200);
  assert.equal(res.response.headers.get("location"), null);
  assert.match(res.response.headers.get("content-type") || "", /application\/gzip/);
  assert.match(res.response.headers.get("content-disposition") || "", /azwitness-0\.1\.0\.tar\.gz/);
  assert.equal(res.response.headers.get("access-control-allow-origin"), "*");
  const bytes = new Uint8Array(await res.response.arrayBuffer());
  const file = new Uint8Array(readFileSync(ARCHIVE));
  assert.deepEqual(bytes, file);
  assert.equal(bytes[0], 0x1f);
  assert.equal(bytes[1], 0x8b);
  assert.ok(gunzipSync(bytes).byteLength > 100);

  const again = await call("/download?branch=dev", {}, env);
  assert.equal(again.response.status, 200);
  const fork = await call("/download?owner=Other&repo=AZWitness&branch=main&fork=0", {}, env);
  assert.equal(fork.response.status, 200);
  const viaGo = await call("/go", {}, env);
  assert.equal(viaGo.response.status, 200);
  assert.equal(viaGo.response.headers.get("location"), null);
  assert.deepEqual(new Uint8Array(await viaGo.response.arrayBuffer()), file);
  const viaPath = await call("/download/azwitness-0.1.0.tar.gz", {}, env);
  assert.equal(viaPath.response.status, 200);

  const count = await counts(env);
  assert.equal(count.project, "azwitness");
  assert.equal(count.downloads, 5);
  assert.equal(count.total, 5);
  assert.equal(count.views, 0);
  assert.equal(count.downloads, count.downloads_human + count.downloads_bot);

  const statsRes = await call("/stats", {}, env);
  const stats = await statsRes.response.json();
  assertSchema(stats);
  assert.equal(stats.classification.method, "ua_denylist + healthcheck_ua");
  assert.equal(stats.by_branch.main, 4);
  assert.equal(stats.by_branch.dev, 1);
  assert.equal(stats.by_fork["0"], 4);
  assert.equal(stats.by_fork["1"], 1);
  assert.equal(stats.by_repo["AzielEliab/AZWitness"], 4);
  assert.equal(stats.by_repo["Other/AZWitness"], 1);
  assert.equal(stats.summed, 5);
  assert.equal(stats.github.stars, 1);
  assert.equal(stats.github.release_download_count, 4);
  assert.equal(stats.breakdown.length, 3);
  for (const row of stats.breakdown) {
    assert.deepEqual(Object.keys(row).sort(), ["branch", "count", "fork", "owner", "project", "repo"]);
  }

  const againStats = await call("/stats", {}, env);
  const cached = await againStats.response.json();
  assert.equal(cached.views, stats.views);
  assert.equal(cached.downloads, stats.downloads);
  assert.equal(cached.github.fetched_at, stats.github.fetched_at);
  assert.equal(againStats.seen.length, 0);
});

test("does not count HEAD, a missing asset, stats, count, install, or discovery", async () => {
  const env = makeEnv();
  const before = await counts(env);
  const missing = await call("/download?asset=azwitness-9.9.9.tar.gz", {}, env);
  assert.equal(missing.response.status, 404);
  const missingBody = await missing.response.json();
  assert.equal(missingBody.error, "asset not hosted");
  assert.equal(missingBody.hosted, "azwitness-0.1.0.tar.gz");
  assert.equal(missingBody.asset, "azwitness-9.9.9.tar.gz");
  const head = await call("/download", { method: "HEAD" }, env);
  assert.equal(head.response.status, 200);
  assert.match(head.response.headers.get("content-type") || "", /gzip/);
  assert.equal(await head.response.text(), "");
  const postDownload = await call("/download", { method: "POST" }, env);
  assert.equal(postDownload.response.status, 404);
  const install = await call("/install.sh", {}, env);
  assert.equal(install.response.status, 200);
  const script = await install.response.text();
  assert.match(script, /curl -fsSL -A 'Mozilla\/5\.0'/);
  assert.match(script, /ASSET="azwitness-0\.1\.0\.tar\.gz"/);
  assert.match(script, /\/download\?asset=\$\{ASSET\}/);
  assert.match(script, /advisory/i);
  assert.match(script, /Forks are always allowed/);
  for (const path of ["/cite.json", "/sitemap.xml", "/robots.txt", "/llms.txt", "/ai.txt", "/openapi.json"]) {
    const res = await call(path, {}, env);
    assert.equal(res.response.status, 200, path);
    assert.equal(res.response.headers.get("access-control-allow-origin"), "*");
  }
  const cite = await (await call("/cite.json", {}, env)).response.json();
  assert.equal(cite.asserts_event_truth, false);
  assert.equal(cite.deployed, false);
  assert.equal(cite.forks, "always allowed");
  assert.equal(cite.identity, "Aziel Eliab only");
  const after = await counts(env);
  assert.equal(after.downloads, before.downloads);
  assert.equal(after.views, before.views);
});

test("keeps the human/bot remainder and does not trust a stored bot key", async () => {
  const env = makeEnv();
  await env.DOWNLOADS.put("azwitness|__views__", "10");
  await env.DOWNLOADS.put("azwitness|__views_human__", "3");
  await env.DOWNLOADS.put("azwitness|__views_bot__", "999");
  await env.DOWNLOADS.put("azwitness|__total__", "4");
  await env.DOWNLOADS.put("azwitness|__downloads_human__", "1");
  await env.DOWNLOADS.put("azwitness|__downloads_bot__", "999");
  const stats = await (await call("/stats", {}, env)).response.json();
  assertSchema(stats);
  assert.equal(stats.views, 10);
  assert.equal(stats.views_human, 3);
  assert.equal(stats.views_bot, 7);
  assert.equal(stats.downloads, 4);
  assert.equal(stats.downloads_human, 1);
  assert.equal(stats.downloads_bot, 3);
  assert.equal(stats.total, 4);
  assert.equal(stats.summed, 0);

  const envCap = makeEnv();
  await envCap.DOWNLOADS.put("azwitness|__views__", "10");
  await envCap.DOWNLOADS.put("azwitness|__views_human__", "50");
  const capped = await (await call("/stats", {}, envCap)).response.json();
  assert.equal(capped.views_human, 10);
  assert.equal(capped.views_bot, 0);
});

test("classifies bots, health checks, and bot-management scores without inventing a zero score", async () => {
  assert.equal(classifyRequest({ headers: new Headers({ "user-agent": "" }) }).bucket, "bot");
  assert.equal(classifyRequest({ headers: new Headers({ "user-agent": "curl/8.0" }) }).reason, "ua_denylist");
  assert.equal(classifyRequest({ headers: new Headers({ "user-agent": "UptimeRobot/1.0" }) }).reason, "healthcheck_ua");

  const env = makeEnv();
  await call("/download", { headers: { "user-agent": "" } }, env);
  await call("/", { headers: { "user-agent": "curl/8.0" } }, env);
  await call("/download", { headers: { "user-agent": "UptimeRobot/1.0" } }, env);
  await call("/download", {
    headers: { "user-agent": "Mozilla/5.0" },
    cf: { botManagement: { score: 30, verifiedBot: false } },
  }, env);
  await call("/", {
    headers: { "user-agent": "Mozilla/5.0" },
    cf: { botManagement: { score: 31, verifiedBot: false } },
  }, env);
  await call("/download", {
    headers: { "user-agent": "Mozilla/5.0" },
    cf: { botManagement: { score: 0 } },
  }, env);
  const stats = await (await call("/stats", {
    cf: { botManagement: { score: 90, verifiedBot: false } },
  }, env)).response.json();
  assertSchema(stats);
  assert.equal(stats.classification.method, "cf.botManagement.score + ua_denylist + healthcheck_ua");
  assert.equal(stats.downloads, 4);
  assert.equal(stats.downloads_human, 1);
  assert.equal(stats.downloads_bot, 3);
  assert.equal(stats.views, 2);
  assert.equal(stats.views_human, 1);
  assert.equal(stats.views_bot, 1);
});

test("records forks, stamps the sigil, and does not increment on /v1 or /mcp", async () => {
  const seen = [];
  const env = makeEnv(async (input, init) => {
    const url = String(input);
    const method = init?.method || "GET";
    const body = init?.body ? new TextDecoder().decode(init.body) : "";
    seen.push({ url, method, body });
    return new Response(JSON.stringify({ ok: true, proxied: true, enabled: false }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  });

  const home = await call("/", {}, env);
  assert.equal(home.response.status, 200);
  const html = await home.response.text();
  assert.match(html, /<h1>AZWitness<\/h1>/);
  assert.match(html, /class="brandmark" src="\/sigil\.png"/);
  assert.match(html, /alt="Rose-star — Aziel Eliab"/);
  assert.doesNotMatch(html, /Everblooming/i);
  assert.doesNotMatch(html, /Rose-star brand mark/);
  assert.doesNotMatch(html, /Visual mark only/);
  assert.doesNotMatch(html, /<svg/i);
  assert.match(html, /id="launch-parts"/);
  assert.match(html, /#azwitness-review-corroboration/);
  assert.match(html, /#azwitness-observation/);
  assert.match(html, /#azwitness-provenance/);
  assert.match(html, /#azwitness-advisory/);
  assert.match(html, /id="about-aziel"/);
  assert.match(html, /About Aziel/);
  assert.match(html, /id="foldlock-corpus-tip"/);
  assert.match(html, /id="download" href="\/download"/);
  assert.match(html, /Forks are always allowed|forks always allowed/);
  assert.match(html, /not deployed/);
  assert.match(html, /prefers-color-scheme:\s*light/);
  assert.match(html, /:focus-visible/);
  assert.doesNotMatch(html, /Elroi|Elias Artista|legal name/i);
  assert.doesNotMatch(html, /tracker is LIVE|Worker is LIVE|status:\s*LIVE/i);
  for (const theme of [THEME.dark, THEME.light]) {
    assert.ok(contrast(theme.ink, theme.bg) >= 4.5);
    assert.ok(contrast(theme.muted, theme.bg) >= 4.5);
    assert.ok(contrast(theme.btnInk, theme.btnBg) >= 4.5);
    assert.ok(contrast(theme.focus, theme.bg) >= 3);
  }

  const about = await call("/about", {}, env);
  assert.equal(about.response.status, 200);
  const aboutHtml = await about.response.text();
  assert.match(aboutHtml, /id="about-aziel"/);
  assert.match(aboutHtml, /class="brandmark" src="\/sigil\.png"/);
  assert.doesNotMatch(aboutHtml, /Everblooming/i);
  const viewsAfter = await counts(env);
  assert.equal(viewsAfter.views, 1);
  assert.equal(viewsAfter.downloads, 0);

  const health = await call("/v1/health", {}, env);
  assert.equal(health.response.status, 200);
  const healthBody = await health.response.json();
  assert.equal(healthBody.version, "0.1.0");
  assert.equal(healthBody.kv_increment, false);
  assert.equal(healthBody.mesh_enabled_by_get, false);
  assert.equal(healthBody.deployed, false);
  assert.equal(healthBody.asserts_event_truth, false);
  const limit = await call("/v1/limitation", {}, env);
  const limitBody = await limit.response.json();
  assert.equal(limitBody.limitation, RUNTIME_TEXT.LIMITATION);
  assert.match(limitBody.limitation, /not deployed/);
  const refused = await call("/v1/review-corroboration", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ observation: "direct" }),
  }, env);
  assert.equal(refused.response.status, 400);
  const refusedBody = await refused.response.json();
  assert.equal(refusedBody.code, "AZWITNESS-DOOR");

  const mesh = await call("/v1/mesh", {}, env);
  assert.equal(mesh.response.status, 200);
  assert.equal(mesh.response.headers.get("x-aziel-door"), "proxy");
  assert.equal(seen[0]?.method, "GET");
  assert.equal(seen[0]?.body, "");
  assert.match(seen[0]?.url || "", /\/v1\/mesh$/);
  const callDoor = await call("/v1/fraggate/call", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ slug: "azwitness", op: "health" }),
  }, env);
  assert.equal(callDoor.response.status, 200);
  assert.equal(seen[1]?.method, "POST");
  assert.match(seen[1]?.body || "", /"op":"health"/);

  const mcp = await call("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  }, env);
  const rpc = await mcp.response.json();
  assert.deepEqual(rpc.result.tools.map((tool) => tool.name), [
    "azwitness_health",
    "azwitness_skill",
    "azwitness_doctor",
    "azwitness_limitation",
    "azwitness_describe",
  ]);
  const mcpGet = await call("/mcp/", {}, env);
  assert.equal(mcpGet.response.status, 200);
  const preflight = await call("/download", { method: "OPTIONS" }, env);
  assert.equal(preflight.response.status, 204);
  assert.equal(preflight.response.headers.get("access-control-allow-origin"), "*");

  const still = await counts(env);
  assert.equal(still.downloads, 0);
  assert.equal(still.views, 1);

  const bad = await call("/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "not-json",
  }, env);
  assert.equal(bad.response.status, 400);
  const event = await call("/event", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0" },
    body: JSON.stringify({ owner: "ForkUser", repo: "AZWitness", branch: "feature", fork: true }),
  }, env);
  assert.equal(event.response.status, 200);
  const eventBody = await event.response.json();
  assert.equal(eventBody.ok, true);
  assert.equal(eventBody.key, "azwitness|ForkUser|AZWitness|feature|1");
  assert.equal(eventBody.fork, "1");
  const named = await call("/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ fork: "Someone/AZWitness", branch: "patch" }),
  }, env);
  const namedBody = await named.response.json();
  assert.equal(namedBody.owner, "Someone");
  assert.equal(namedBody.repo, "AZWitness");
  assert.equal(namedBody.fork, "1");

  const stats = await (await call("/stats", {}, env)).response.json();
  assertSchema(stats);
  assert.equal(stats.downloads, 2);
  assert.equal(stats.views, 1);
  assert.equal(stats.by_fork["1"], 2);
  assert.equal(stats.summed, 2);
});

test("GET /sigil.png returns the canonical rose bytes and does not increment", async () => {
  const env = makeEnv();
  const before = await counts(env);
  const res = await call("/sigil.png", {}, env);
  assert.equal(res.response.status, 200);
  assert.equal(res.response.headers.get("content-type"), "image/png");
  assert.equal(res.response.headers.get("x-aziel-sigil"), "Everblooming");
  const bytes = Buffer.from(await res.response.arrayBuffer());
  const file = readFileSync(SIGIL);
  assert.equal(bytes.length, file.length);
  assert.equal(bytes[0], 0x89);
  assert.equal(bytes[1], 0x50);
  const digest = createHash("sha256").update(bytes).digest("hex");
  assert.equal(digest, createHash("sha256").update(file).digest("hex"));
  assert.equal(digest, CANONICAL_SIGIL_SHA256);
  const after = await counts(env);
  assert.equal(after.views, before.views);
  assert.equal(after.downloads, before.downloads);
});

test("wrangler names this worker and binds the live AZWITNESS_DOWNLOADS namespace", () => {
  const toml = readFileSync(WRANGLER, "utf8");
  assert.match(toml, /^name = "azwitness-download-tracker"$/m);
  assert.match(toml, /^workers_dev = true$/m);
  assert.match(toml, /^account_id = "ac575a9b822bea2bed97d0ab73aed238"$/m);
  assert.match(toml, /"\/sigil\.png"/);
  assert.match(toml, /^id = "7a21d63b23a046a693ff6bf8bf95fc74"$/m);
  assert.equal(toml.includes("AZWITNESS_DOWNLOADS"), true);
  const ids = [...toml.matchAll(/^id = "([0-9a-f]{32})"$/gm)].map((match) => match[1]);
  assert.deepEqual(ids, ["7a21d63b23a046a693ff6bf8bf95fc74"]);
});

test("packs a reproducible tree whose package version is 0.1.0", () => {
  const dir = mkdtempSync(join(tmpdir(), "azwitness-pack-"));
  const fresh = packArchive(join(dir, "azwitness-0.1.0.tar.gz"));
  const committed = readFileSync(ARCHIVE);
  const packed = readFileSync(fresh);
  assert.equal(createHash("sha256").update(packed).digest("hex"), createHash("sha256").update(committed).digest("hex"));
  const listing = execFileSync("tar", ["-tzf", ARCHIVE.pathname], { encoding: "utf8" });
  assert.match(listing, /azwitness-0\.1\.0\/package\.json/);
  assert.match(listing, /azwitness-0\.1\.0\/src\/index\.mjs/);
  assert.match(listing, /azwitness-0\.1\.0\/LICENSE/);
  assert.match(listing, /azwitness-0\.1\.0\/README\.md/);
  assert.doesNotMatch(listing, /node_modules/);
  assert.doesNotMatch(listing, /\.tar\.gz/);
  const packageJson = execFileSync("tar", ["-xOzf", ARCHIVE.pathname, "azwitness-0.1.0/package.json"], { encoding: "utf8" });
  assert.equal(JSON.parse(packageJson).version, "0.1.0");
  assert.equal(JSON.parse(packageJson).license, "Apache-2.0");
  assert.equal(JSON.parse(packageJson).name, "azwitness");
  const second = packArchive(join(dir, "again.tar.gz"));
  assert.equal(
    createHash("sha256").update(readFileSync(second)).digest("hex"),
    createHash("sha256").update(packed).digest("hex"),
  );
});
