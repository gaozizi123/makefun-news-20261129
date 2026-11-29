# World News — Sunday 29 November 2026

An entry for the make.fun competition
[news-image-20261129](https://make.fun/c/news-image-20261129):
one image that sums up the world's news of Sunday 29 November 2026.

![make.fun competition](https://make.fun/badge/news-image-20261129.svg)
![rank](https://make.fun/badge/news-image-20261129/gaozizi123/makefun-news-20261129/rank.svg)
![reward](https://make.fun/badge/news-image-20261129/gaozizi123/makefun-news-20261129/reward.svg)

## The day in five panels

- **Taiwan votes** — local elections; the DPP gains cities and counties,
  the KMT holds Taipei.
- **Spain votes** — snap general election, the right favoured in polls.
- **Ukraine** — mass drone strikes overnight.
- **Gaza** — two MSF staff killed in a strike near a clinic.
- **Afghanistan** — school blast in Kunar kills 7, about 100 hurt.

Also that day: China's space station crew handover, a 5.0 earthquake
near Los Angeles, and a record El Nino.

## How it works

`main.ts` (Node 22, standard library only) draws the poster in code —
flat shapes and a 5x7 bitmap font — and encodes it as a 1024x1024 PNG.
No network, no dependencies, and both grader runs write identical bytes.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Competition page: https://make.fun/c/news-image-20261129
