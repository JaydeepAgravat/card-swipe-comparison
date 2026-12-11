# Stress checks, iOS simulator (2026-12-11 12:22)

iPhone 17 Pro simulator, iOS 26.5, release builds of `apps-v1` (installed copies match `results/2026-12-10/BUILDS.md`). Simulator results, not phone results. Flow: `flows/s02-big-deck.yaml`; card names counted from `maestro hierarchy`.

## com.cardswipecompare.deckswiper

- **5,000 cards, run 1** (ok): First card: 14 ms; distinct card names in the view tree: 3
- **5,000 cards, run 2** (ok): First card: 16 ms; distinct card names in the view tree: 3
- **5,000 cards, run 3** (ok): First card: 16 ms; distinct card names in the view tree: 3

## com.cardswipecompare.swiperlist

- **5,000 cards, run 1** (ok): First card: 9806 ms; distinct card names in the view tree: 3
- **5,000 cards, run 2** (ok): First card: 9738 ms; distinct card names in the view tree: 3
- **5,000 cards, run 3** (ok): First card: 9905 ms; distinct card names in the view tree: 3

## com.cardswipecompare.nitro

- **5,000 cards, run 1** (ok): First card: 25 ms; distinct card names in the view tree: 3
- **5,000 cards, run 2** (ok): First card: 26 ms; distinct card names in the view tree: 3
- **5,000 cards, run 3** (ok): First card: 31 ms; distinct card names in the view tree: 3

