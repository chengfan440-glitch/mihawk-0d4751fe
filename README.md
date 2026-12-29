# mihawk — GoBull.ai waitlist promo entry

make.fun bounty `u-mihawk-y-quote-the-gobull-ai-waitlist-post-win-on-0d4751fe`
($50 USDC, 15 winners, top $15.06). Deadline 2026-12-29 17:00 CST
(epoch 1798534800). Review 已核免费; escrow locked $50.00 USDC.

## The entry

A short promo posted from the entrant's own public X account
(@xdmnsu9a), quoting GoBull.ai's waitlist post and carrying @GoBull_AI:

> Cross-market trading shouldn't mean juggling separate apps, accounts,
> and workflows. GoBull.ai brings stocks, crypto, and prediction markets
> into one AI-native social trading account. Join the free waitlist at
> gobull.ai @GoBull_AI

Post: https://x.com/xdmnsu9a/status/2137810268382183462
Quoted post: https://x.com/GoBull_AI/status/2133902438063390896

## The program

Per the competition's own protocol, `main.ts` (Node 22) copies
`POST.json` from the repository root to the output directory — that is
all it has to do. The house reads the post itself, scores
likes + reposts + quotes, and writes its own counts file after the runs.
The program is fully deterministic (no clocks, no randomness, no
network): two runs write identical bytes.

Run it:

```
MAKEFUN_OUTPUT_DIR=/tmp/mihawk-out node main.ts
```

`POST.json` holds the post address; `main.ts` also carries the promo
text, the unified-account model (stocks + crypto + prediction markets
in one account) and the deterministic signature digest used for
`entry_signature`. No secrets in source; config only via environment.
