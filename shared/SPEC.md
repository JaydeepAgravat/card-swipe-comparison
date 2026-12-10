# What every app implements

The three apps differ only in the library (and the framework it needs). Everything a flow touches has the same text in all three, so one Maestro flow runs against all of them.

## Data

`cards.json`: 50 profiles, `{ "id": "p0", "name": "Card 0", "subtitle": "...", "tags": ["...", "..."], "photo": 0 }`. Photo n is `images/photo{n % 4}.jpg` (synthetic 900×1350 images, made by a script, no one's photos). The 5,000-card deck repeats them with ids `p0` to `p4999`.

## The card

Three weights, picked on the Deck screen:

- **photo** (default): the photo fills the card (cover, decoded at view size), a dark gradient at the bottom third, name 28 pt, subtitle 14 pt, two tag pills. Corner radius 20, clipped.
- **plain**: solid color from the photo index, name and subtitle only.
- **heavy**: plain, plus 10 rows of (32 pt circle + two lines of text) and a shadow.

## Deck layout

Width: screen minus 16 pt each side. Height: 70% of the screen. Stack of 3 visible cards. Overlay labels: LIKE (right) and NOPE (left), a 4 pt bordered box with 32 pt text, top corners.

## Home screen

Buttons: `Deck`, `Scroll`, `Big deck`.

## Deck screen

Buttons (the deck's ref API, or the closest the library has):

| Text | Does |
|---|---|
| `Left` `Right` `Top` `Bottom` | swipe from code |
| `Undo` | swipe back |
| `Jump 0` | jump to index 0 |
| `Triple` | three `Right` calls, 50 ms apart |
| `Prepend` | puts a new card `new{n}` in front of the cards |
| `Block` | runs a 200 ms busy loop on the JavaScript thread after 100 ms |
| `No right` / `Right on` | turns right swipes off and on |
| `Finite 3` | replaces the cards with the first 3 (no remount) and resets the readouts |
| `Home` | back to the Home screen (the deck unmounts) |
| `Weight` | cycles photo, plain, heavy |

Readouts, from the library's own callbacks only:

| Text | From |
|---|---|
| `Index: N` | the index-change callback, or for a library without one, the last swiped index + 1 (and − 1 on undo) |
| `Last: <direction> <id>` | the direction callback of the last swipe, `none` at start |
| `Swiped: N` | count of swipe callbacks |
| `Aborted: N` | count of aborted-swipe callbacks (`n/a` if the library has none) |
| `All: N` | count of deck-finished callbacks |
| `Tap: N` | count of card taps |

A library without a matching feature shows the button anyway; pressing it shows `Unsupported: <name>` for 2 s, so the flow records a clean "No" instead of a crash.

## Scroll screen

A vertical scroll view: a 300 pt box with the text `Top marker`, the deck (height 420, horizontal swipes only if the library can do that), a 600 pt box with `Bottom marker`.

## Big deck screen

5,000 photo cards. Shows `First card: <ms> ms` measured from the screen's first render call to the first frame after the deck's first card mounted.
