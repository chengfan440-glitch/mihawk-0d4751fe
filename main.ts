/**
 * mihawk — GoBull.ai waitlist promo entry (make.fun).
 *
 * What this program does, per the competition's own protocol
 * (competition.yaml, "The post file"): it copies POST.json from the
 * repository root to the output directory. That is all the grader
 * runs: the house reads the post itself through FxTwitter, scores
 * likes + reposts + quotes, and writes its own counts file after
 * the runs. Two runs must write the same bytes, so this program is
 * fully deterministic: no clocks, no randomness, no network.
 *
 * The promo angle is the fractured-account angle: cross-market
 * trading should not mean juggling separate apps, accounts and
 * workflows. GoBull.ai puts stocks, crypto and prediction markets
 * into one AI-native social trading account. The promo text and the
 * unified-account model below are the entry's creative; the only
 * file the grader reads from /output is the copied POST.json.
 */

import { createHash } from "node:crypto";
import {
  chmodSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// ---------------------------------------------------------------------------
// Entry data (verified GoBull.ai facts only; no reward numbers, no earnings
// claims, no performance promises anywhere in this file).
// ---------------------------------------------------------------------------

export const PROMO_TEXT =
  "Cross-market trading shouldn't mean juggling separate apps, accounts, and workflows. GoBull.ai brings stocks, crypto, and prediction markets into one AI-native social trading account. Join the free waitlist at gobull.ai @GoBull_AI";

export const WAITLIST_URL =
  process.env.GOBULL_WAITLIST_URL ?? "https://gobull.ai";

export const QUOTE_POST_URL =
  "https://x.com/GoBull_AI/status/2133902438063390896";

export const POST_URL = "https://x.com/xdmnsu9a/status/2137810268382183462";

// ---------------------------------------------------------------------------
// Unified account model: one account across the three market kinds, so a
// trader stops juggling separate apps, accounts and workflows.
// ---------------------------------------------------------------------------

export type MarketKind = "stocks" | "crypto" | "prediction_markets";

export type PositionStatus = "open" | "closed" | "pending";

export interface UnifiedPosition {
  market: MarketKind;
  asset: string;
  source: string;
  timestamp: string;
  status: PositionStatus;
}

export interface UnifiedAccount {
  accountId: string;
  markets: MarketKind[];
  positions: UnifiedPosition[];
}

export interface NormalizedPosition {
  market: MarketKind;
  symbol: string;
  source: string;
  timestamp: string;
  status: PositionStatus;
}

/** Normalize one raw position from any market into the unified shape. */
export function normalizePosition(raw: UnifiedPosition): NormalizedPosition {
  if (!raw || typeof raw !== "object") {
    throw new Error("normalizePosition: position must be an object");
  }
  const markets: MarketKind[] = ["stocks", "crypto", "prediction_markets"];
  if (!markets.includes(raw.market)) {
    throw new Error(`normalizePosition: unknown market ${String(raw.market)}`);
  }
  if (typeof raw.asset !== "string" || raw.asset.length === 0) {
    throw new Error("normalizePosition: asset must be a non-empty string");
  }
  if (typeof raw.source !== "string" || raw.source.length === 0) {
    throw new Error("normalizePosition: source must be a non-empty string");
  }
  if (typeof raw.timestamp !== "string" || raw.timestamp.length === 0) {
    throw new Error("normalizePosition: timestamp must be a non-empty string");
  }
  const statuses: PositionStatus[] = ["open", "closed", "pending"];
  if (!statuses.includes(raw.status)) {
    throw new Error(`normalizePosition: unknown status ${String(raw.status)}`);
  }
  return {
    market: raw.market,
    symbol: raw.asset.toUpperCase(),
    source: raw.source,
    timestamp: raw.timestamp,
    status: raw.status,
  };
}

/** Build one unified account view from raw positions of all three kinds. */
export function buildUnifiedAccount(
  accountId: string,
  rawPositions: UnifiedPosition[],
): UnifiedAccount {
  if (typeof accountId !== "string" || accountId.length === 0) {
    throw new Error("buildUnifiedAccount: accountId must be a non-empty string");
  }
  if (!Array.isArray(rawPositions)) {
    throw new Error("buildUnifiedAccount: positions must be an array");
  }
  const positions = rawPositions.map(normalizePosition);
  const markets = Array.from(
    new Set(positions.map((p) => p.market)),
  ).sort() as MarketKind[];
  return {
    accountId,
    markets,
    positions: positions.map((p) => ({
      market: p.market,
      asset: p.symbol,
      source: p.source,
      timestamp: p.timestamp,
      status: p.status,
    })),
  };
}

// ---------------------------------------------------------------------------
// Deterministic serialization + signature digest input.
// The digest is computed over a canonical JSON string with fixed key order;
// it is only an input for entry_signature — no signing key lives here.
// ---------------------------------------------------------------------------

export function canonicalEntryJson(input: {
  postUrl: string;
  promoText: string;
  quotePostUrl: string;
}): string {
  return JSON.stringify({
    post_url: input.postUrl,
    promo_text: input.promoText,
    quote_post_url: input.quotePostUrl,
  });
}

export function entrySignatureDigest(input: {
  postUrl: string;
  promoText: string;
  quotePostUrl: string;
}): string {
  return createHash("sha256").update(canonicalEntryJson(input), "utf8").digest("hex");
}

// ---------------------------------------------------------------------------
// POST.json handling: validate the shape, copy the bytes unchanged.
// ---------------------------------------------------------------------------

const POST_URL_PATTERN =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/status\/\d+|i\/web\/status\/\d+)$/;

// Boundary note: this program validates only the URL shape. The house
// gate checks the live post itself — @GoBull_AI mention, play code,
// quote of the sponsor post, own picture/video, window, readability —
// so none of those are (or can be) checked here. A post that fails the
// gate is refused no matter what this program writes.

export interface PostFile {
  url: string;
}

export function parsePostFile(bytes: Buffer): PostFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(bytes.toString("utf8"));
  } catch {
    throw new Error("POST.json is not valid JSON");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("POST.json must be a JSON object");
  }
  const url = (parsed as Record<string, unknown>).url;
  if (typeof url !== "string" || !POST_URL_PATTERN.test(url)) {
    throw new Error("POST.json url must be an X post address");
  }
  return { url };
}

export function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv;
  }
  return "/output";
}

export function main(): { postUrl: string; copiedTo: string; digest: string } {
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const postPath = join(repoRoot, "POST.json");
  const bytes = readFileSync(postPath);
  const post = parsePostFile(bytes);

  const outDir = outputDir();
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "POST.json");
  writeFileSync(outPath, bytes);
  chmodSync(outPath, 0o644);

  const digest = entrySignatureDigest({
    postUrl: post.url,
    promoText: PROMO_TEXT,
    quotePostUrl: QUOTE_POST_URL,
  });
  return { postUrl: post.url, copiedTo: outPath, digest };
}

// Minimal runnable example of the fractured-account pain, kept deterministic:
// three markets, three separate apps — one unified account instead.
function demoAccount(): UnifiedAccount {
  return buildUnifiedAccount("gobull-demo", [
    {
      market: "stocks",
      asset: "AAPL",
      source: "broker-app",
      timestamp: "2026-12-29T07:00:00Z",
      status: "open",
    },
    {
      market: "crypto",
      asset: "SOL",
      source: "exchange-app",
      timestamp: "2026-12-29T07:00:00Z",
      status: "open",
    },
    {
      market: "prediction_markets",
      asset: "FED-DECISION",
      source: "prediction-app",
      timestamp: "2026-12-29T07:00:00Z",
      status: "pending",
    },
  ]);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = main();
  const account = demoAccount();
  const summary = {
    copied: result.postUrl,
    output: result.copiedTo,
    entry_signature_digest: result.digest,
    unified_account_markets: account.markets,
    unified_positions: account.positions.length,
    waitlist: WAITLIST_URL,
  };
  process.stdout.write(JSON.stringify(summary) + "\n");
}
