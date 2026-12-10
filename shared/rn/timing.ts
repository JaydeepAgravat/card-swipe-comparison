// "First card: N ms" on the Big deck screen: from the screen's first render to the first frame after a card mounted.
let start = 0
let report: ((ms: number) => void) | null = null

export function startTiming(onDone: (ms: number) => void) {
  start = performance.now()
  report = onDone
}

export function firstCardShown() {
  const done = report
  if (done === null) return
  report = null
  requestAnimationFrame(() => done(Math.round(performance.now() - start)))
}
