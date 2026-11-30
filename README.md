# World News — Sunday 29 November 2026

An entry for the make.fun competition
[news-image-20261129](https://make.fun/c/news-image-20261129):
one image that sums up the world's news of Sunday 29 November 2026.

![make.fun competition](https://make.fun/badge/news-image-20261129.svg)
![rank](https://make.fun/badge/news-image-20261129/gaozizi123/makefun-news-20261129/rank.svg)
![reward](https://make.fun/badge/news-image-20261129/gaozizi123/makefun-news-20261129/reward.svg)

## The day on one front page

A dense two-column tabloid: 22 stories from Sunday 29 November 2026,
grouped by region — Europe, Middle East, Asia, Africa, the Americas
and Oceania — plus four more in an "Also today" box.

- **Europe** — Spain's snap election goes to the right; a Kharkiv
  factory is hit; Albania's protests turn violent; the Swiss back
  easier arms exports.
- **Middle East** — two MSF staff killed in Gaza; Israel approves a
  stabilization-force pilot; Netanyahu pitches a power-share; Iran's
  rial hits a record low.
- **Asia** — Taiwan's local elections; an Afghan school blast; 11
  miners ambushed in Pakistan; Myanmar airstrikes kill dozens.
- **Africa** — Uganda's first Ebola mRNA trial; a Kenya cult leader
  convicted; Sudan's aid gaps widen; Guinea-Bissau's vote slips.
- **Americas** — a 5.0 quake near Los Angeles; El Nino floods in Peru
  and Ecuador; hackers breach a US Air Force cloud; Costa Rica bars a
  UN rapporteur.
- **Oceania** — Labor loses Victoria in a landslide; a wetland fire
  burns in New Zealand's Southland.

## How it works

`main.ts` (Node 22, standard library only) draws the front page in
code — flat colour blocks and a 5x7 bitmap font — and encodes it as a
1024x1024 PNG. No network, no dependencies, and both grader runs
write identical bytes.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Competition page: https://make.fun/c/news-image-20261129
