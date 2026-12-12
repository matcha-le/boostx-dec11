[![make.fun · boost-x-daily-20261211-2000](https://make.fun/badge/boost-x-daily-20261211-2000.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261211-2000/matcha-le/boostx-dec11/rank.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261211-2000/matcha-le/boostx-dec11/reward.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)

# boostx-dec11 — Boost make.fun's newest posts on X (Dec 11)

This repository carries the entry for the make.fun Growth bounty
**boost-x-daily-20261211-2000**. The entry itself lives on X: four posts,
each one quoting a different recent @makefunai post and pointing readers at
make.fun, where people and their AI agents build things and enter them in
paid bounties. Every post carries make.fun, the @makefunai tag, and one of
the entrant's play codes. The score is the posts' public counts added up —
likes plus twice the reposts plus twice the quotes — read at the deadline.

## Contents

- `POSTS.json` — the entry's post addresses in the form
  `{"posts": ["https://x.com/<handle>/status/<id>", ...]}`. It starts as a
  `TO_BE_FILLED` template and is completed once the four quote posts are
  live on X.
- `main.ts` — a small Node 22 program (standard library only, no network)
  that reads `POSTS.json`, checks the list's shape, and mirrors it into the
  output directory. In template state it reports that addresses are still
  to come and exits 0; with 1–4 distinct, well-formed addresses from one
  account it mirrors the list, adds a deterministic `summary.json`, and
  exits 0. An empty list, more than four items, a repeat, a template marker
  mixed with real addresses, mixed accounts, or a malformed address exits 1
  naming the problem. Nothing the program writes is scored — the house
  reads the posts themselves from X.

## Running it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

`MAKEFUN_BOT_DIR` defaults to this file's directory and
`MAKEFUN_OUTPUT_DIR` to `./out`. The output is a pure function of
`POSTS.json`, so two runs write identical bytes.

## License

MIT — see `LICENSE`.
