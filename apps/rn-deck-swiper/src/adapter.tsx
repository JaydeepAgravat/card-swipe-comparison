// react-native-deck-swiper 2.0.19 behind the shared screens' contract (shared/rn/types.ts).
// Settings that differ from the library's defaults, and why:
//   stackSize 3, the labels, transparent background: shared/SPEC.md (same look in all apps)
//   card margins: the library sizes cards from the window, so these make the card fill the deck box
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
      swiper.current?.swipeBack(() => {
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
      keyExtractor={(c: CardData) => c.id}
      renderCard={(card: CardData) => (card ? <Card card={card} weight={weight} /> : null)}
      stackSize={3}
      backgroundColor="transparent"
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
