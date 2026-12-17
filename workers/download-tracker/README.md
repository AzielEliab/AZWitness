# AZWitness download tracker

Worker name: `azwitness-download-tracker`.

This source is the landing and counted download. It is not deployed by tests or by a pull request. A deploy happens only after an explicit operator OK, and only after a new `AZWITNESS_DOWNLOADS` KV namespace replaces the placeholder id. Cap-7 ≠ ICANN. Paid sat HELD. Remain-OFF.

Expected route after that deploy: `https://azwitness-download-tracker.vibelock.workers.dev/`

`GET /download` and `GET /go` return `public/azwitness-0.1.0.tar.gz` with HTTP 200 (`Content-Type: application/gzip`, `Content-Disposition: attachment`). The archive is the repository tree at package.json version **0.1.0**. GitHub Releases has no asset. Do not invent another version. There is no redirect to GitHub.

## Count

KV binding `DOWNLOADS`. Create a new namespace titled `AZWITNESS_DOWNLOADS` and replace the placeholder id in `wrangler.toml` before deploy. The checked-in id is `00000000000000000000000000000000`. Do not reuse another product's namespace.

Key layout: `azwitness|owner|repo|branch|fork`.

`GET /` counts a page view. `GET /about` renders the same page and does not count. `GET /download` and `GET /go` count a download. `HEAD /download` does not. Totals on `GET /count` and `GET /stats` sum every branch and fork. `POST /event` records a fork or branch when the caller sends `{owner,repo,branch,fork}`.

Human/bot display uses strategy (b): `views_bot = views - views_human` and the same for downloads. Threshold 30. Pre-split remainder displays as bot. Counters are never reset, sampled, or inflated.

`/v1`, `/mcp`, and `/v1/mesh/*` do not increment. GET never enables mesh. FragGate stays the executable door: `/v1/fraggate/*` and `/v1/mesh/*` proxy to aziel-runtime. This Worker does not run `review-corroboration` and it does not assert event truth.

The page stamps `/sigil.png` as a visual mark only. No word label is shown beside it. Hashtag parts are specific to AZWitness. The About Aziel section is published work. Public identity is Aziel Eliab only.

## Local

```bash
cd workers/download-tracker
npm install
npx wrangler dev
```

Open the printed local URL. `GET /download` serves the archive from `public/`. `wrangler dev` simulates `DOWNLOADS` and does not need the live namespace id.

Rebuild the archive from the repository root:

```bash
node workers/download-tracker/scripts/pack-archive.mjs
```

The script pins mtime, owner, and gzip header so two packs of the same tree match.

Author: Aziel Eliab. Apache-2.0. Forks always allowed.
