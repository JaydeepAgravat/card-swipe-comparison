# Sources

Audited on 2026-12-10. Reproduce with `scripts/fetch-sources.sh`.

| Library | Version | npm integrity | Code read | Line links go to |
|---|---|---|---|---|
| react-native-deck-swiper | 2.0.19 | `sha512-NQBxIVgiTA/k3yWTqvsyjPiNup/jRatLUSKkoBxfNrxUNXKShrHtUIzK4hM8XCvJ+eyzmQqItCGd113fjAGRYA==` | `Swiper.js` (1,036 lines), `index.d.ts`, `styles.js` | GitHub, tag 2.0.19 (`ecfc88b4`) |
| rn-swiper-list | 3.0.0 | `sha512-WI5oaFI92mT7mJWoypOoP3i6KjBDrQEskMZdKgPQM2/wAjy79ev/KyIOfMbEikY01tf9AXohYivOr2N1IMdfKg==` | `src/` (1,033 lines; the published `lib/` is built from it) | unpkg, the npm files |
| nitro-ui-card-swipe | 0.1.0 (unpublished) | not yet | `package/src/CardSwipe.tsx`, `Engine.ts`, `logic/` | the package repo at `8ef1f76` (public at release) |

## react-native-deck-swiper: npm and GitHub are the same code

[github.com/webraptor/react-native-deck-swiper](https://github.com/webraptor/react-native-deck-swiper): `master` is at `ecfc88b4` (2025-08-12), which is tag 2.0.19. `Swiper.js`, `index.js`, `index.d.ts` and `styles.js` from that tag are byte for byte the same as the npm tarball. So every line link points to GitHub.

Repo state on 2026-12-10 (GitHub API): 177 stars, 55 open issues, 54 closed issues, 7 open pull requests, not archived. Releases in the last 12 months: 2.0.19 (2025-08-12, dependency fix) and 2.0.18 (2025-06-12, React 19 peer range). The last change to `Swiper.js` behavior was 2.0.17 (2024-02-26).

## rn-swiper-list: npm only

Read from the npm tarball only. Nothing from its GitHub repository was cloned, downloaded or run, and nothing in this comparison links there. Its `package.json` declares no install scripts; `prepare` (`bob build`) runs only in its own repository, not when you install it.

## Install scripts

Both tarballs were downloaded with `npm pack --ignore-scripts`. Neither declares `preinstall`, `install` or `postinstall`.

## Downloads and release dates in the matrix

- Downloads, 2026-11-10 to 2026-12-09, fetched 2026-12-11 from `https://api.npmjs.org/downloads/point/last-month/<package>`: react-native-deck-swiper 85,046; rn-swiper-list 56,609.
- Release dates from `npm view <package> time`: react-native-deck-swiper 2.0.19 on 2025-08-12, rn-swiper-list 3.0.0 on 2025-10-19.
