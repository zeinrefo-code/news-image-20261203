[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/zeinrefo-code/news-image-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/zeinrefo-code/news-image-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

# The World in One Day — 3 December 2026

An entry for make.fun's **news-image-20261203** bounty ($100, 50 places).
One 1024×1024 picture that sums up the world news of Thursday 3 December
2026, laid out as a newspaper front page: the date up top, the day's
biggest story as the lead image, and the rest of the day's headlines
underneath.

## The stories in the picture

- **KIM'S RED CARPET IN BEIJING** — the lead. Kim Jong Un arrived in
  Beijing on 1 December for his first state visit to China in 15 years
  in power — the first by a North Korean leader since his grandfather
  Kim Il Sung in 1982. Xi Jinping greeted him with a 21-gun salute at
  the Great Hall of the People and pledged closer economic ties.
- **224 DEAD AS MIGRANT BOAT CAPSIZES** — A boat carrying migrants from
  Senegal to Spain capsized off Nouadhibou, Mauritania, on 1 December;
  at least 224 of the 395 people on board died and 171 survived.
- **BUFFETT DEAD AT 96** — Legendary investor and Berkshire Hathaway
  chairman Warren Buffett died on 1 December at 96, drawing tributes
  from leaders and investors around the world.
- **RUSSIA STRIKES KYIV — 17 DEAD** — Russian strikes on Kyiv and other
  Ukrainian cities killed at least 17 people; a drone strike on the
  Ukrainian National Opera killed orchestra member Oleksandr Melnyk.
- **TRUMP SEEKS $1.5 TRILLION DEFENCE BUDGET** — President Trump urged
  Congress to pass a $1.5 trillion defence budget, citing China's
  record military spending.
- **GERMANY PLANS €6.7BN SPACE DEFENCE PACKAGE** — Germany plans a
  €6.7 billion package to boost its armed forces' space defence
  capabilities, to be put to parliament in the coming weeks.

## How it is delivered

`entry.png` is the front page itself (1024×1024, under 1 MiB; JPEG bytes
under the `entry.png` name, which the rules allow). `main.ts` is a small
Node.js program that hands it to the grader: it checks the file exists,
is under the size cap, is 1024×1024 or smaller, starts with genuine PNG
or JPEG magic bytes and ends with a proper end marker, copies it to the
output directory, then verifies the copy is byte-identical so a damaged
delivery fails loudly. A `--check` flag runs the same validation without
writing anything.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
