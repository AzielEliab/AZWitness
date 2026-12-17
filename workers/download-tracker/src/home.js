/**
 * AZWitness download landing.
 * Author: Aziel Eliab only. Apache-2.0. Forks always allowed.
 * Version 0.1.0 matches package.json. No invented release.
 * The Worker source is not a deploy.
 */

export const VERSION = "0.1.0";
export const AUTHOR = "Aziel Eliab";
export const PRODUCT = "AZWitness";
export const SLUG = "azwitness";
export const HOST = "https://azwitness-download-tracker.vibelock.workers.dev";
export const GITHUB_REPO = "https://github.com/AzielEliab/AZWitness";
export const DEFAULT_ASSET = "azwitness-0.1.0.tar.gz";
export const DESCRIPTION =
  "Compare separately declared observation and provenance references. A positive result is advisory and does not assert event truth.";

export const THEME = {
  dark: {
    bg: "#12110e",
    ink: "#f6f1e7",
    muted: "#d4cbbd",
    line: "#3c362c",
    card: "#1c1a16",
    btnBg: "#f6f1e7",
    btnInk: "#1a1408",
    focus: "#ffe08a",
  },
  light: {
    bg: "#f7f4ee",
    ink: "#1c1914",
    muted: "#3f382e",
    line: "#d5ccbf",
    card: "#fffdf8",
    btnBg: "#1c1914",
    btnInk: "#f7f4ee",
    focus: "#5c4510",
  },
};

const LICENSE = "https://www.apache.org/licenses/LICENSE-2.0";
const CATALOG = "https://aziel-runtime.vibelock.workers.dev/";
const PERSON_ID = "https://www.azieleliab.com/#aziel";
const LIBRARY = "https://www.azielcorpuslibrary.net/";
const LIBRARY_INDEX = "https://www.azielcorpuslibrary.net/v1/library-index";
const DONATE = "https://www.azieleliab.com/donate";
const HOW_TO_CITE =
  "Eliab, Aziel. (2026). AZWitness 0.1.0 [Software]. Apache-2.0. https://github.com/AzielEliab/AZWitness";

/** Published About Aziel. Work, not a biography. No legal name and no home. */
export const ABOUT_AZIEL = Object.freeze({
  person_id: PERSON_ID,
  identity: AUTHOR,
  public_identity: "The public identity is the published work.",
  goals: [
    "Understand the work, not the person.",
    "Build receipt-first, local-first software and public MASTER records.",
    "Keep looking. A finished object is an excuse to stop.",
  ],
  philosophy: [
    "Knowing is collection. A face, a timeline, a tone you could imitate. Understanding is subtraction. Take the man away and see whether anything is still true.",
    "A self is a weather system. It passes. Work is what does not require the weather to continue existing. If you need my presence to feel the meaning, you have not found the meaning. You have found company.",
    "I am not withholding a life. I am refusing to let a life become the proof.",
  ],
  mission: [
    "You don't get to know me. You get to understand the work.",
    "I do not want disciples. Disciples end the question in my favor. I want the question to outlive the favor. What cannot survive disagreement was never knowledge. It was allegiance.",
    "If the work holds, the name was only a handle on the door.",
  ],
  status: [
    "Living publisher of Aziel Runtime, Aziel Digital Library, GodLock (product), and He Didn't Jump.",
    "Person @id is locked at https://www.azieleliab.com/#aziel.",
    "Residual uncertainty stays. Do not flatten GodLock scores into certainty.",
  ],
  sources: [
    "https://www.azieleliab.com/about",
    "https://www.azieleliab.com/llms.txt",
    "https://www.azieleliab.com/person.jsonld",
    "https://www.azieleliab.com/who-is-aziel-eliab.txt",
    "https://www.azieleliab.com/who",
    "https://www.azieleliab.com/who-is",
  ],
});

export const LAUNCH_PARTS = Object.freeze([
  {
    tag: "#azwitness",
    title: "AZWitness",
    body: "Compare separately declared observation and provenance references. A positive result is advisory. It does not assert that an event happened.",
  },
  {
    tag: "#azwitness-review-corroboration",
    title: "review-corroboration",
    body: "The starter op is review-corroboration. It runs offline in this archive as a preview. This Worker does not execute it.",
  },
  {
    tag: "#azwitness-observation",
    title: "observation",
    body: "The observation and the two source names are declared inputs. They are not a finding that an event occurred.",
  },
  {
    tag: "#azwitness-provenance",
    title: "provenance",
    body: "Left and right origins are compared only as declared references. A shared origin is refused. This is not identity resolution.",
  },
  {
    tag: "#azwitness-advisory",
    title: "advisory preview",
    body: "mode is preview. An ok result says declared_origins_differ_only. That is not a truth verdict and it is not a receipt.",
  },
]);

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version, mcp-session-id, User-Agent, Authorization",
  };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function css() {
  const d = THEME.dark;
  const l = THEME.light;
  return `
    :root { color-scheme: dark light; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, sans-serif; background: ${d.bg}; color: ${d.ink}; }
    a { color: inherit; }
    .wrap { max-width: 44rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
    h1 { font-size: 2.4rem; margin: 0.35rem 0 0.5rem; }
    h2 { font-size: 1.2rem; margin: 0 0 0.75rem; }
    h3 { font-size: 1rem; margin: 0 0 0.35rem; }
    .lede { color: ${d.muted}; font-size: 1.1rem; line-height: 1.45; }
    .brand { display: flex; align-items: center; }
    .brandmark { width: 40px; height: 40px; border-radius: 10px; object-fit: cover; flex: 0 0 auto; box-shadow: 0 0 0 1px #d4af3733; }
    .dl { display: inline-block; margin: 1rem 0; padding: 0.75rem 1.2rem; background: ${d.btnBg}; color: ${d.btnInk}; text-decoration: none; border-radius: 0.4rem; font-weight: 700; }
    .section { margin-top: 2rem; padding: 1rem 1.1rem; background: ${d.card}; border: 1px solid ${d.line}; border-radius: 0.6rem; }
    .quiet, .os { color: ${d.muted}; }
    .skip { position: absolute; left: -999px; }
    .skip:focus { left: 1rem; top: 1rem; background: ${d.btnBg}; color: ${d.btnInk}; padding: 0.4rem 0.6rem; }
    a:focus-visible, .dl:focus-visible { outline: 3px solid ${d.focus}; outline-offset: 3px; }
    pre { overflow: auto; padding: 0.8rem; background: ${d.bg}; border-radius: 0.4rem; }
    .hashtag { font-weight: 700; }
    .launch-part { margin: 0.8rem 0 0; padding-top: 0.8rem; border-top: 1px solid ${d.line}; }
    .launch-part:first-of-type { border-top: 0; padding-top: 0; }
    footer { margin-top: 2rem; color: ${d.muted}; }
    @media (prefers-color-scheme: light) {
      body { background: ${l.bg}; color: ${l.ink}; }
      .lede, .quiet, .os, footer { color: ${l.muted}; }
      .dl { background: ${l.btnBg}; color: ${l.btnInk}; }
      .section { background: ${l.card}; border-color: ${l.line}; }
      .launch-part { border-color: ${l.line}; }
      pre { background: ${l.bg}; }
      a:focus-visible, .dl:focus-visible { outline-color: ${l.focus}; }
    }
  `;
}

export function citePayload() {
  return {
    author: AUTHOR,
    identity: "Aziel Eliab only",
    title: PRODUCT,
    slug: SLUG,
    version: VERSION,
    homepage: HOST + "/",
    github: GITHUB_REPO,
    download: HOST + "/download",
    stats: HOST + "/stats",
    install: HOST + "/install.sh",
    openapi: HOST + "/openapi.json",
    skill: HOST + "/v1/skill",
    mcp: HOST + "/mcp",
    catalog: CATALOG,
    license: "Apache-2.0",
    license_url: LICENSE,
    forks: "always allowed",
    one_line: DESCRIPTION,
    asset: DEFAULT_ASSET,
    sigil: HOST + "/sigil.png",
    how_to_cite: HOW_TO_CITE,
    zenodo_status: "no_doi_invented",
    asserts_event_truth: false,
    deployed: false,
    person_id: PERSON_ID,
    hashtags: LAUNCH_PARTS.map((part) => part.tag),
    about_aziel: {
      id: "about-aziel",
      identity: ABOUT_AZIEL.identity,
      public_identity: ABOUT_AZIEL.public_identity,
      goals: ABOUT_AZIEL.goals.slice(),
      philosophy: ABOUT_AZIEL.philosophy.slice(),
      mission: ABOUT_AZIEL.mission.slice(),
      status: ABOUT_AZIEL.status.slice(),
      biography: false,
    },
    note: "Version 0.1.0 is package.json. The archive is built from this repository. GitHub Releases has no asset. Identity is Aziel Eliab only. Forks are always allowed. The preview is advisory and does not assert event truth. This Worker is not deployed.",
  };
}

function sitemapXml() {
  const paths = ["/", "/about", "/download", "/stats", "/install.sh", "/sigil.png", "/v1/skill", "/v1/health", "/openapi.json", "/mcp", "/cite.json", "/llms.txt"];
  const urls = paths.map((p) => `  <url><loc>${HOST}${p === "/" ? "/" : p}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
  <url><loc>${GITHUB_REPO}</loc></url>
</urlset>
`;
}

function robotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${HOST}/sitemap.xml
`;
}

function llmsTxt() {
  return `# AZWitness

Author: Aziel Eliab
One-line: ${DESCRIPTION}
Version: ${VERSION}
GitHub: ${GITHUB_REPO}
Homepage: ${HOST}/
Download: ${HOST}/download
Stats: ${HOST}/stats
Asset: ${DEFAULT_ASSET} (source archive from this repository; package.json ${VERSION})
Install: ${HOST}/install.sh
OpenAPI: ${HOST}/openapi.json
Skill: ${HOST}/v1/skill
MCP: ${HOST}/mcp
Catalog: ${CATALOG}
Cite: ${HOST}/cite.json
Sigil: ${HOST}/sigil.png
Local: npm test && npm run preview -- fixtures/example.json
Counts: project|owner|repo|branch|fork. /v1 and /mcp do not increment.
Preview: advisory. It does not assert event truth.
Identity: Aziel Eliab only
Person: ${PERSON_ID}
License: Apache-2.0
Forks: always allowed
DOI: none invented.
Deployed: no. This repository does not deploy the Worker.
Hashtags: ${LAUNCH_PARTS.map((part) => part.tag).join(" ")}
`;
}

export function handleSeoRoutes(request, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const headers = { ...corsHeaders(), "Cache-Control": "private, no-store" };
  if (url.pathname === "/cite.json") {
    return new Response(JSON.stringify(citePayload(), null, 2), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
    });
  }
  if (url.pathname === "/sitemap.xml") {
    return new Response(sitemapXml(), {
      status: 200,
      headers: { "Content-Type": "application/xml; charset=utf-8", ...headers },
    });
  }
  if (url.pathname === "/robots.txt") {
    return new Response(robotsTxt(), {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8", ...headers },
    });
  }
  if (url.pathname === "/llms.txt" || url.pathname === "/ai.txt") {
    return new Response(llmsTxt(), {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8", ...headers },
    });
  }
  return null;
}

function breakdownList(stats) {
  const rows = stats.breakdown || [];
  if (!rows.length) return "<li>No downloads yet.</li>";
  return rows
    .map((b) => `<li><code>${escapeHtml(b.owner)}/${escapeHtml(b.repo)}</code> branch <code>${escapeHtml(b.branch)}</code> fork=${escapeHtml(b.fork)} → ${escapeHtml(b.count)}</li>`)
    .join("");
}

function listHtml(items) {
  return items.map((line) => `        <li>${escapeHtml(line)}</li>`).join("\n");
}

function launchPartsHtml() {
  const articles = LAUNCH_PARTS.map((part) => {
    const id = part.tag.slice(1);
    return `      <article class="launch-part" id="${escapeHtml(id)}">
        <h3><span class="hashtag">${escapeHtml(part.tag)}</span> ${escapeHtml(part.title)}</h3>
        <p>${escapeHtml(part.body)}</p>
      </article>`;
  }).join("\n");
  return `    <section class="section launch-parts" id="launch-parts" data-slug="${SLUG}">
      <h2>Hashtag parts</h2>
      <p class="quiet">Product-specific <code>#hashtag</code> parts for AZWitness. Shared About Aziel follows.</p>
${articles}
    </section>`;
}

function aboutAzielHtml() {
  const sources = ABOUT_AZIEL.sources
    .map((url) => `<a href="${escapeHtml(url)}">${escapeHtml(url.replace("https://www.azieleliab.com", ""))}</a>`)
    .join(" · ");
  return `    <section class="section" id="about-aziel">
      <h2>About Aziel <span class="hashtag">#about-aziel</span></h2>
      <p>${escapeHtml(ABOUT_AZIEL.mission[0])} ${escapeHtml(ABOUT_AZIEL.public_identity)}</p>
      <p>Person <code>@id</code> <a href="${PERSON_ID}">${PERSON_ID}</a>. Identity <strong>${escapeHtml(ABOUT_AZIEL.identity)}</strong> only. GodLock is a product name.</p>
      <h3>Goals</h3>
      <ul>
${listHtml(ABOUT_AZIEL.goals)}
      </ul>
      <h3>Philosophy</h3>
      <ul>
${listHtml(ABOUT_AZIEL.philosophy)}
      </ul>
      <h3>Mission</h3>
      <ul>
${listHtml(ABOUT_AZIEL.mission)}
      </ul>
      <h3>Status</h3>
      <ul>
${listHtml(ABOUT_AZIEL.status)}
      </ul>
      <p class="quiet">Published work surfaces only: ${sources}.</p>
    </section>`;
}

function foldTipHtml() {
  return `    <section class="section" id="foldlock-corpus-tip">
      <h2>FoldLock corpus tip <span class="hashtag">#foldlock-corpus-tip</span></h2>
      <p><strong>AZCL-FOLD-TIP-1.0</strong> is a hash-verified in-process tip. The tip label is REAL. The full library stays on <a href="${LIBRARY}">${LIBRARY}</a>. In-process D1 is SLOT unless <code>CORPUS_D1</code> is bound. This page does not contain the entire library.</p>
      <p class="quiet">Library index: <a href="${LIBRARY_INDEX}">${LIBRARY_INDEX}</a>. The library host carries the LIVE label. Open and verify stay on FragGate. This download tracker does not run those ops. This repository does not deploy the tracker.</p>
    </section>`;
}

export function renderHome(stats) {
  const downloads = Number(stats.downloads != null ? stats.downloads : stats.total) || 0;
  const views = Number(stats.views) || 0;
  const n = downloads.toLocaleString("en-US");
  const downloadWord = downloads === 1 ? "download" : "downloads";
  const gh = stats.github || {};
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AZWitness</title>
<meta name="description" content="${escapeHtml(DESCRIPTION)}">
<meta name="author" content="${AUTHOR}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="${THEME.dark.bg}" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="${THEME.light.bg}" media="(prefers-color-scheme: light)">
<link rel="canonical" href="${HOST}/">
<link rel="icon" href="/sigil.png" type="image/png">
<style>${css()}</style>
</head>
<body>
  <a class="skip" href="#download">Skip to download</a>
  <div class="wrap">
    <header class="hero">
      <div class="brand">
        <img class="brandmark" src="/sigil.png" width="40" height="40" alt="Rose-star — Aziel Eliab" decoding="async">
      </div>
      <h1>AZWitness</h1>
      <p class="lede">${escapeHtml(DESCRIPTION)}</p>
      <a class="dl" id="download" href="/download">Download</a>
      <p class="os" id="os-line">Node.js 20 or newer. One source archive, version ${VERSION}. Advisory preview only.</p>
      <p class="quiet">This Worker source is not deployed. Forks are always allowed.</p>
    </header>
    <main>
      <section class="section" aria-labelledby="features-heading">
        <h2 id="features-heading">What the archive does</h2>
        <ul class="features">
          <li>
            <h3>Declared references</h3>
            <p>The preview compares two sources and two origins that the caller declared. It does not discover a person or a place.</p>
          </li>
          <li>
            <h3>Shared origin refused</h3>
            <p>The same source name or the same origin name is refused. A non-direct observation is refused.</p>
          </li>
          <li>
            <h3>Advisory only</h3>
            <p>An ok result is <code>declared_origins_differ_only</code> with <code>mode: preview</code>. It is not event truth and it is not a receipt.</p>
          </li>
          <li>
            <h3>Offline starter</h3>
            <p><code>npm test</code> and <code>npm run preview -- fixtures/example.json</code>. No network, no write, no production credential.</p>
          </li>
        </ul>
      </section>
${launchPartsHtml()}
      <section class="section" aria-labelledby="count-heading">
        <h2 id="count-heading">Counted downloads</h2>
        <p class="countline">${escapeHtml(n)} ${downloadWord} on this Worker, summed across branches and forks. Views ${escapeHtml(views)}.</p>
        <p class="quiet">Archive ${escapeHtml(DEFAULT_ASSET)}. Version ${VERSION} is the version in package.json. Stars ${escapeHtml(gh.stars || 0)} · forks ${escapeHtml(gh.forks || 0)}.</p>
        <pre id="install-cmd">curl -fsSL -A 'Mozilla/5.0' ${HOST}/install.sh | bash</pre>
        <details>
          <summary>Per owner, repo, branch, and fork</summary>
          <ul>${breakdownList(stats)}</ul>
        </details>
      </section>
${aboutAzielHtml()}
${foldTipHtml()}
    </main>
    <footer>
      <p>Apache-2.0 · forks always allowed · ${AUTHOR} · AZWitness ${VERSION}</p>
      <p>Part of the Aziel Eliab ecosystem. <a href="https://www.azieleliab.com/">azieleliab.com</a> · <a href="${LIBRARY}">Aziel Corpus Library</a> · <a href="${CATALOG}">Aziel Runtime</a> · <a href="https://github.com/AzielEliab/aziel-runtime">Runtime on GitHub</a> · <a href="https://godlock.uk/">GodLock</a></p>
      <p><a href="${DONATE}">Support the work</a></p>
      <p><a href="${GITHUB_REPO}">GitHub</a> · <a href="/stats">Stats</a> · <a href="/v1/skill">Skill</a> · <a href="/openapi.json">OpenAPI</a> · <a href="/mcp">MCP</a> · <a href="/count">Count</a> · <a href="#about-aziel">About Aziel</a></p>
    </footer>
  </div>
</body>
</html>
`;
}
