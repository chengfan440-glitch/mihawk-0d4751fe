# PROGRESS — mihawk GoBull.ai waitlist promo entry

- Project: `makefun:u-mihawk-y-quote-the-gobull-ai-waitlist-post-win-on-0d4751fe`
- Bounty: $50 USDC, 15 winners, top $15.06, 264 entrants; escrow locked
  $50.00 USDC 2026-12-28 08:56:27 UTC. Review 已核免费.
- Deadline: epoch 1798534800 = 2026-12-29 17:00 CST.
- Work dir: `~/workspace/makefun/mihawk-0d4751fe/`
- Kit: `~/workspace/makefun/kits/mihawk-0d4751fe-kit/`
  (downloaded fresh 2026-12-29 ~15:16 CST, 9,326,995 bytes, unpacked ok;
  kit.json bundle present; this competition's own kit).

## Anchor / commits

- Anchor: `makefun anchor bfd7f449b671d9c48ece5509a789eeb22dbc5a37 round 35241827`
- Init commit (LICENSE MIT + .makefun/freshness.json): `e96470679a1b110836935489fc29eee3024a783f`
- Entry commit (main.ts + POST.json + package.json + README.md):
  `5768beba30deae843a15529dd7c039ce2f716612`
- Docs commit (this file + transcripts/part-1): see builder report (final HEAD).

## What was built

- `main.ts` (Node 22, no dependencies, pure node built-ins): copies
  POST.json byte-identically from the repo root to the output dir
  (`MAKEFUN_OUTPUT_DIR`, fallback `/output`), validates the URL shape,
  chmod 0o644 on the output file. Also carries the promo text, the
  unified-account model (stocks + crypto + prediction_markets in one
  account), deterministic serialization and a SHA-256 signature digest
  for entry_signature. No clocks, no randomness, no network, no secrets.
- `POST.json`: `{"url": "https://x.com/xdmnsu9a/status/2137810268382183462"}`
  (query `?s=19` from the user-provided link stripped per the rules:
  "a query or fragment after it is read past").
- `package.json`: type module, engines node >=22, `start: node main.ts`.
- `README.md`: entry summary + how to run.

## Verification (local, deterministic)

- Run 1 (MAKEFUN_OUTPUT_DIR=/tmp/mihawk-out1): stdout JSON, digest
  `e5d113f02587a18f76d7da7f6c64f9629420064c3b6d2c3e763026297dfd8077`,
  output POST.json md5 `e093f33b2b0ec4cbf8bc4ee2315aa415`, mode 644.
- Run 2 (out2): identical stdout (except output path), identical digest,
  identical md5 `e093f33b...` — byte-identical to source POST.json.
- Post-edit re-run (out3, after the boundary-note comment edit):
  same md5 `e093f33b...`, same digest. Deterministic across runs.
- `--experimental-strip-types` run (Node 22-style type stripping): same
  output, same md5. main.ts uses only erasable TypeScript.
- Fee recheck: $0 (review 已核免费; no payment made at any step).

## Notes for the submitter (from competition.yaml, NOT from checking the post)

- The gate reads the live post: it must carry @GoBull_AI, one of the
  account's play codes (`makefun-` + three words), quote the sponsor
  post https://x.com/GoBull_AI/status/2133902438063390896 with X's
  Quote button, and carry its own picture/video. The promo text as
  provided to the builder contains no play code; the builder did not
  check the post (user order: no verification). Confirm via the
  play-code route before submitting.
- Formal bundle needs `--mcp none` + `--effort default` (lesson 131);
  submit needs the five elements incl. full 40-char HEAD + `--keypair`
  (lessons 58/126); bundle is serial, check for an existing valid
  tarball first (lesson 114).
- Nothing submitted by this builder. No GitHub push (main session does
  it via cloud browser). No post evidence fabricated.

## Lessons used

- 111 init `--json --codes-only` (clean JSON anchor output).
- 18 init anchor + LICENSE + entry commit first.
- 113 entrypoint via muse.write + one real muse.edit in a separate
  message; no exec heredoc, no cp.
- 128 single overwrite full write of main.ts, no append.
- 130/120 first-appearance: no sibling/other main.ts read before
  writing; code written fresh (only competition.yaml, plan, brief and
  the perfect-flow doc were read — no source code).
- 60 this competition's own kit downloaded fresh and used for init.
- 121 scorer I/O shape: competition.yaml read first — file protocol
  (copy POST.json to /output), verified locally with MAKEFUN_OUTPUT_DIR.
- 125 absolute paths for entry output (repo root from import.meta.url,
  output dir from env or /output).
- 68 chmod only the program's own output file (0o644), never the
  output dir itself.
- 83 no third-party deps (pure Node built-ins only).
- 123 submission_id checked by main session before dispatch (0 attempts);
  builder submitted nothing.
- Daily review 2026-12-28 §为什么没拿奖: single-round judged contests —
  check the bar before dispatching (quiet-lynx / best-maze-game); here
  the value is the post's engagement and the code is a carrier, so the
  program was kept protocol-minimal instead of overbuilt.
- 104 reference research: GoBull facts taken from the verified brief
  (official site + public reporting verified 2026-12-29); references
  used: competition.yaml (protocol), GPT plan (angle/structure), brief
  (GoBull facts), oneliner-submit-perfect-flow-20261224.md (kit record
  mechanics).
