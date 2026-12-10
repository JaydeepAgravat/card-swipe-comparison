// rn-swiper-list 3.0.0 behind the shared screens' contract (shared/rn/types.ts).
// Settings that differ from the library's defaults, and why:
//   prerenderItems 3 (default: all cards visible), the labels, cardStyle size: shared/SPEC.md (same look in all apps)
//   GestureHandlerRootView: required by react-native-gesture-handler
//   disableTop/BottomSwipe on the Scroll screen: the closest it has to "horizontal swipes only"
// Not set: swipeVelocityThreshold (no default, so flicks are off, as shipped).
import { useImperativeHandle, useRef, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { Swiper, type SwiperCardRefType } from 'rn-swiper-list'
import { Card, Stamp } from './shared/Card'
import type { Adapter, CardData, DeckProps, Direction } from './shared/types'

export const ADAPTER: Adapter = { name: 'rn-swiper-list 3.0.0', hasAborted: false }

export function Root({ children }: { children: ReactNode }) {
  return <GestureHandlerRootView style={StyleSheet.absoluteFill}>{children}</GestureHandlerRootView>
}

const Like = () => <Stamp text="LIKE" color="#2f9e44" side="left" />
const Nope = () => <Stamp text="NOPE" color="#e03131" side="right" />

export function Deck({ cards, weight, noRight, horizontalOnly, width, height, onEvent, ref }: DeckProps) {
  const swiper = useRef<SwiperCardRefType>(null)

  useImperativeHandle(ref, () => ({
    swipe(d: Direction) {
      const s = swiper.current
      if (s == null) return
      if (d === 'left') s.swipeLeft()
      else if (d === 'right') s.swipeRight()
      else if (d === 'top') s.swipeTop()
      else s.swipeBottom()
    },
    undo() {
      swiper.current?.swipeBack()
    },
    jump() {
      return 'unsupported' as const
    },
  }))

  const swiped = (direction: Direction) => (i: number) => {
    onEvent({ type: 'swiped', direction, id: cards[i]?.id ?? String(i) })
  }

  return (
    <Swiper
      ref={swiper}
      data={cards}
      keyExtractor={(c: CardData) => c.id}
      renderCard={(card: CardData) => <Card card={card} weight={weight} />}
      cardStyle={{ width, height }}
      prerenderItems={3}
      disableRightSwipe={noRight}
      disableTopSwipe={horizontalOnly}
      disableBottomSwipe={horizontalOnly}
      OverlayLabelRight={Like}
      OverlayLabelLeft={Nope}
      onIndexChange={(i: number) => onEvent({ type: 'index', index: i })}
      onSwipeLeft={swiped('left')}
      onSwipeRight={swiped('right')}
      onSwipeTop={swiped('top')}
      onSwipeBottom={swiped('bottom')}
      onSwipedAll={() => onEvent({ type: 'all' })}
      onPress={() => onEvent({ type: 'tap' })}
    />
  )
}
