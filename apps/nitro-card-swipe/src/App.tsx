// The screens from shared/SPEC.md in NitroUI, the twin of shared/rn/App.tsx.
// nitro-ui-card-swipe settings that differ from its defaults, and why:
//   stackSize 3 is already the default; labels: shared/SPEC.md (same look in all apps)
//   verticalSwipe={false} on the Scroll screen: "horizontal swipes only"
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ScrollView, ScrollViewContent, Text, useSafeAreaInsets, View } from 'nitro-ui-renderer'
import { CardSwipe, type CardSwipeRef, type Direction } from 'nitro-ui-card-swipe'
import { Button } from './Button'
import { Card, Stamp } from './Card'
import { bigDeck, CARDS, type CardData, type Weight } from './data'
import { startTiming } from './timing'

const NAME = 'nitro-ui-card-swipe 0.1.0'

const LABELS = {
  left: () => <Stamp text="NOPE" color={0xe03131ff} side="right" />,
  right: () => <Stamp text="LIKE" color={0x2f9e44ff} side="left" />,
}

export function App() {
  const [screen, setScreen] = useState<'home' | 'deck' | 'deck3' | 'scroll' | 'big'>('home')
  const insets = useSafeAreaInsets()
  return (
    <View layout={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }} style={{ background: 0xf1f3f5ff }}>
      {screen === 'home' ? (
        <View layout={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <Text fontSize={20} fontWeight="semibold" layout={{ marginBottom: 12 }}>{NAME}</Text>
          <Button label="Deck" onTap={() => setScreen('deck')} />
            <Button label="Deck 3" onTap={() => setScreen('deck3')} />
          <Button label="Scroll" onTap={() => setScreen('scroll')} />
          <Button label="Big deck" onTap={() => setScreen('big')} />
        </View>
      ) : null}
      {screen === 'deck' ? <DeckScreen initial={CARDS} onHome={() => setScreen('home')} /> : null}
        {screen === 'deck3' ? <DeckScreen initial={THREE} onHome={() => setScreen('home')} /> : null}
      {screen === 'scroll' ? <ScrollScreen /> : null}
      {screen === 'big' ? <BigDeckScreen /> : null}
    </View>
  )
}

interface Counts {
  index: number
  last: string
  swiped: number
  aborted: number
  all: number
  tap: number
}

const ZERO: Counts = { index: 0, last: 'none', swiped: 0, aborted: 0, all: 0, tap: 0 }

function useCounts() {
  const [counts, setCounts] = useState(ZERO)
  const handlers = useMemo(
    () => ({
      onSwiped: (_: number, card: CardData, direction: Direction) =>
        setCounts((c) => ({ ...c, last: `${direction} ${card.id}`, swiped: c.swiped + 1 })),
      onIndexChange: (index: number) => setCounts((c) => ({ ...c, index })),
      onSwipedAborted: () => setCounts((c) => ({ ...c, aborted: c.aborted + 1 })),
      onSwipedAll: () => setCounts((c) => ({ ...c, all: c.all + 1 })),
      onTapCard: () => setCounts((c) => ({ ...c, tap: c.tap + 1 })),
    }),
    [],
  )
  const reset = useCallback(() => setCounts(ZERO), [])
  return { counts, handlers, reset }
}

function Readout({ counts, note }: { counts: Counts; note: string | null }) {
  return (
    <View layout={{ paddingHorizontal: 16, paddingTop: 6 }}>
      <Text fontSize={14}>{`Index: ${counts.index}`}</Text>
      <Text fontSize={14}>{`Last: ${counts.last}`}</Text>
      <Text fontSize={14}>{`Swiped: ${counts.swiped}  Aborted: ${counts.aborted}  All: ${counts.all}  Tap: ${counts.tap}`}</Text>
      {note !== null ? <Text fontSize={14} color={0xc92a2aff}>{note}</Text> : null}
    </View>
  )
}

const WEIGHTS: Weight[] = ['photo', 'plain', 'heavy']

const THREE = CARDS.slice(0, 3)

function DeckScreen({ initial, onHome }: { initial: CardData[]; onHome: () => void }) {
  const deck = useRef<CardSwipeRef>(null)
  const [cards, setCards] = useState<CardData[]>(initial)
  const [weight, setWeight] = useState<Weight>('photo')
  const [noRight, setNoRight] = useState(false)
  const added = useRef(0)
  const { counts, handlers } = useCounts()
  const renderCard = useCallback((card: CardData) => <Card card={card} weight={weight} />, [weight])

  const swipe = (d: Direction) => {
    const s = deck.current
    if (s === null) return
    if (d === 'left') s.swipeLeft()
    else if (d === 'right') s.swipeRight()
    else if (d === 'top') s.swipeTop()
    else s.swipeBottom()
  }

  return (
    <View layout={{ flex: 1, paddingTop: 8 }}>
      <View layout={{ height: '70%', marginHorizontal: 16 }}>
        <CardSwipe
          ref={deck}
          cards={cards}
          keyExtractor={(c) => c.id}
          renderCard={renderCard}
          disableRightSwipe={noRight}
          overlayLabels={LABELS}
          layout={{ flex: 1 }}
          {...handlers}
        />
      </View>
      <View layout={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 28 }}>
        <Button label="Left" onTap={() => swipe('left')} />
        <Button label="Right" onTap={() => swipe('right')} />
        <Button label="Top" onTap={() => swipe('top')} />
        <Button label="Bottom" onTap={() => swipe('bottom')} />
        <Button label="Undo" onTap={() => deck.current?.swipeBack()} />
        <Button label="Jump 0" onTap={() => deck.current?.jumpToCardIndex(0)} />
        <Button
          label="Triple"
          onTap={() => {
            swipe('right')
            setTimeout(() => swipe('right'), 50)
            setTimeout(() => swipe('right'), 100)
          }}
        />
        <Button
          label="Prepend"
          onTap={() => {
            const n = added.current++
            setCards((c) => [{ id: `new${n}`, name: `New ${n}`, subtitle: 'Prepended', tags: ['New', 'Card'], photo: n % 4 }, ...c])
          }}
        />
        <Button
          label="Block"
          onTap={() =>
            setTimeout(() => {
              const end = performance.now() + 200
              while (performance.now() < end) {}
            }, 100)
          }
        />
        <Button label={noRight ? 'Right on' : 'No right'} onTap={() => setNoRight((v) => !v)} />
        <Button label="Home" onTap={onHome} />
        <Button label="Weight" onTap={() => setWeight((w) => WEIGHTS[(WEIGHTS.indexOf(w) + 1) % WEIGHTS.length]!)} />
      </View>
      <Readout counts={counts} note={null} />
    </View>
  )
}

function ScrollScreen() {
  const { counts, handlers } = useCounts()
  const renderCard = useCallback((card: CardData) => <Card card={card} weight="photo" />, [])
  return (
    <ScrollView layout={{ flex: 1 }}>
      <ScrollViewContent>
        <Box height={300} text="Top marker" />
        <View layout={{ height: 420, marginHorizontal: 16 }}>
          <CardSwipe cards={CARDS} keyExtractor={(c) => c.id} renderCard={renderCard} verticalSwipe={false} overlayLabels={LABELS} layout={{ flex: 1 }} {...handlers} />
        </View>
        <Readout counts={counts} note={null} />
        <Box height={600} text="Bottom marker" />
      </ScrollViewContent>
    </ScrollView>
  )
}

function Box({ height, text }: { height: number; text: string }) {
  return (
    <View layout={{ height, alignItems: 'center', justifyContent: 'center', margin: 16 }} style={{ background: 0xe9ecefff, cornerRadius: 12 }}>
      <Text fontSize={16}>{text}</Text>
    </View>
  )
}

const BIG = bigDeck(5000)

function BigDeckScreen() {
  const [ms, setMs] = useState<number | null>(null)
  const started = useRef(false)
  if (!started.current) {
    started.current = true
    startTiming(setMs)
  }
  const { handlers } = useCounts()
  useEffect(() => () => startTiming(() => {}), [])
  const renderCard = useCallback((card: CardData) => <Card card={card} weight="photo" />, [])
  return (
    <View layout={{ flex: 1, paddingTop: 8 }}>
      <View layout={{ height: '70%', marginHorizontal: 16 }}>
        <CardSwipe cards={BIG} keyExtractor={(c) => c.id} renderCard={renderCard} overlayLabels={LABELS} layout={{ flex: 1 }} {...handlers} />
      </View>
      <Text fontSize={14} layout={{ paddingHorizontal: 16 }}>{ms === null ? 'First card: ...' : `First card: ${ms} ms`}</Text>
    </View>
  )
}
