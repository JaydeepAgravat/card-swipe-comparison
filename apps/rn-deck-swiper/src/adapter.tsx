// react-native-deck-swiper 2.0.19 behind the shared screens' contract (shared/rn/types.ts).
// Settings that differ from the library's defaults, and why:
//   stackSize 3, the labels, transparent background: shared/SPEC.md (same look in all apps)
//   card margins and containerStyle: the library sizes and places cards from the window edges, so these make the card fill the deck box
//   swipeBackCard: needed for swipeBack() to do anything
//   animateOverlayLabelsOpacity: labels fade in, as in the other two libraries
import { Fragment, useImperativeHandle, useRef, type ReactNode } from 'react'
import { useWindowDimensions } from 'react-native'
import Swiper from 'react-native-deck-swiper'
import { Card, Stamp } from './shared/Card'
import type { Adapter, CardData, DeckProps, Direction } from './shared/types'

export const ADAPTER: Adapter = { name: 'react-native-deck-swiper 2.0.19', hasAborted: true }

export function Root({ children }: { children: ReactNode }) {
  return <Fragment>{children}</Fragment>
}

const LABEL = { label: { backgroundColor: 'transparent' } }

export function Deck({ cards, weight, noRight, horizontalOnly, height, onEvent, ref }: DeckProps) {
  const swiper = useRef<Swiper<CardData>>(null)
  const window = useWindowDimensions()
  const index = useRef(0)
  // swipeBack() also calls onSwiped (Swiper.js decrementCardIndex -> onSwipedCallbacks), with the index of the
  // card on top before the undo. Ignore that call so the readout shows the real index.
  const undoing = useRef(false)

  useImperativeHandle(ref, () => ({
    swipe(d: Direction) {
      const s = swiper.current
      if (s === null) return
      if (d === 'left') s.swipeLeft()
      else if (d === 'right') s.swipeRight()
      else if (d === 'top') s.swipeTop()
      else s.swipeBottom()
    },
    undo() {
      undoing.current = true
      swiper.current?.swipeBack(() => {
        undoing.current = false
        index.current = Math.max(0, index.current - 1)
        onEvent({ type: 'index', index: index.current })
      })
    },
    jump(i: number) {
      swiper.current?.jumpToCardIndex(i)
      index.current = i
      onEvent({ type: 'index', index: i })
    },
  }))

  // The typings give direction callbacks only the index (the code also passes the card), so look it up the same way the library does.
  const swiped = (direction: Direction) => (i: number) => {
    onEvent({ type: 'swiped', direction, id: cards[i]?.id ?? String(i) })
  }

  return (
    <Swiper
      ref={swiper}
      cards={cards}
      // `c` can be undefined here: after `cards` gets shorter the library still renders a stale previous index
      // (audit/react-native-deck-swiper.md). Tolerating it keeps that bug out of unrelated rows.
      keyExtractor={(c: CardData | undefined) => c?.id ?? 'missing'}
      renderCard={(card: CardData) => (card ? <Card card={card} weight={weight} /> : null)}
      stackSize={3}
      backgroundColor="transparent"
      containerStyle={{ left: -16, right: -16 }}
      cardHorizontalMargin={16}
      cardVerticalMargin={0}
      marginTop={0}
      marginBottom={window.height - height}
      swipeBackCard
      disableRightSwipe={noRight}
      verticalSwipe={!horizontalOnly}
      animateOverlayLabelsOpacity
      overlayLabels={{
        left: { element: <Stamp text="NOPE" color="#e03131" side="right" />, style: LABEL },
        right: { element: <Stamp text="LIKE" color="#2f9e44" side="left" />, style: LABEL },
      }}
      onSwiped={(i: number) => {
        if (undoing.current) return
        index.current = i + 1
        onEvent({ type: 'index', index: i + 1 })
      }}
      onSwipedLeft={swiped('left')}
      onSwipedRight={swiped('right')}
      onSwipedTop={swiped('top')}
      onSwipedBottom={swiped('bottom')}
      onSwipedAborted={() => onEvent({ type: 'aborted' })}
      onSwipedAll={() => onEvent({ type: 'all' })}
      onTapCard={() => onEvent({ type: 'tap' })}
    />
  )
}
