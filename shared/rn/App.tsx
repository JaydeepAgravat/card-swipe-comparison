import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { ADAPTER, Deck, Root } from '../adapter'
import { bigDeck, CARDS } from './data'
import { startTiming } from './timing'
import type { CardData, DeckEvent, DeckHandle, Direction, Weight } from './types'

// The screens from shared/SPEC.md, the same in both React Native apps. Only ../adapter differs.

export default function App() {
  const [screen, setScreen] = useState<'home' | 'deck' | 'deck3' | 'scroll' | 'big'>('home')
  return (
    <Root>
      <SafeAreaView style={styles.safe}>
        {screen === 'home' ? (
          <View style={styles.home}>
            <Text style={styles.title}>{ADAPTER.name}</Text>
            <Button label="Deck" onPress={() => setScreen('deck')} />
            <Button label="Deck 3" onPress={() => setScreen('deck3')} />
            <Button label="Scroll" onPress={() => setScreen('scroll')} />
            <Button label="Big deck" onPress={() => setScreen('big')} />
          </View>
        ) : null}
        {screen === 'deck' ? <DeckScreen initial={CARDS} onHome={() => setScreen('home')} /> : null}
        {screen === 'deck3' ? <DeckScreen initial={THREE} onHome={() => setScreen('home')} /> : null}
        {screen === 'scroll' ? <ScrollScreen /> : null}
        {screen === 'big' ? <BigDeckScreen /> : null}
      </SafeAreaView>
    </Root>
  )
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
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
  const onEvent = useCallback((e: DeckEvent) => {
    setCounts((c) => {
      switch (e.type) {
        case 'swiped':
          return { ...c, last: `${e.direction} ${e.id}`, swiped: c.swiped + 1 }
        case 'index':
          return { ...c, index: e.index }
        case 'aborted':
          return { ...c, aborted: c.aborted + 1 }
        case 'all':
          return { ...c, all: c.all + 1 }
        case 'tap':
          return { ...c, tap: c.tap + 1 }
      }
    })
  }, [])
  return { counts, onEvent, reset: () => setCounts(ZERO) }
}

function Readout({ counts, note }: { counts: Counts; note: string | null }) {
  return (
    <View style={styles.readout}>
      <Text style={styles.readoutText}>{`Index: ${counts.index}`}</Text>
      <Text style={styles.readoutText}>{`Last: ${counts.last}`}</Text>
      <Text style={styles.readoutText}>
        {`Swiped: ${counts.swiped}  Aborted: ${ADAPTER.hasAborted ? counts.aborted : 'n/a'}  All: ${counts.all}  Tap: ${counts.tap}`}
      </Text>
      {note !== null ? <Text style={styles.note}>{note}</Text> : null}
    </View>
  )
}

const WEIGHTS: Weight[] = ['photo', 'plain', 'heavy']

const THREE = CARDS.slice(0, 3)

function DeckScreen({ initial, onHome }: { initial: CardData[]; onHome: () => void }) {
  const { width, height } = useWindowDimensions()
  const deck = useRef<DeckHandle>(null)
  const [cards, setCards] = useState<CardData[]>(initial)
  const [weight, setWeight] = useState<Weight>('photo')
  const [noRight, setNoRight] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const added = useRef(0)
  const { counts, onEvent } = useCounts()

  const unsupported = (name: string, result: void | 'unsupported') => {
    if (result !== 'unsupported') return
    setNote(`Unsupported: ${name}`)
    setTimeout(() => setNote(null), 2000)
  }
  const swipe = (d: Direction) => unsupported(d, deck.current?.swipe(d))

  const deckWidth = width - 32
  const deckHeight = Math.round(height * 0.7)

  return (
    <View style={styles.screen}>
      <View style={{ width: deckWidth, height: deckHeight, marginHorizontal: 16 }}>
        <Deck
          ref={deck}
          cards={cards}
          weight={weight}
          noRight={noRight}
          horizontalOnly={false}
          width={deckWidth}
          height={deckHeight}
          onEvent={onEvent}
        />
      </View>
      <View style={styles.buttons}>
        <Button label="Left" onPress={() => swipe('left')} />
        <Button label="Right" onPress={() => swipe('right')} />
        <Button label="Top" onPress={() => swipe('top')} />
        <Button label="Bottom" onPress={() => swipe('bottom')} />
        <Button label="Undo" onPress={() => unsupported('undo', deck.current?.undo())} />
        <Button label="Jump 0" onPress={() => unsupported('jump', deck.current?.jump(0))} />
        <Button
          label="Triple"
          onPress={() => {
            swipe('right')
            setTimeout(() => swipe('right'), 50)
            setTimeout(() => swipe('right'), 100)
          }}
        />
        <Button
          label="Prepend"
          onPress={() => {
            const n = added.current++
            setCards((c) => [{ id: `new${n}`, name: `New ${n}`, subtitle: 'Prepended', tags: ['New', 'Card'], photo: n % 4 }, ...c])
          }}
        />
        <Button
          label="Block"
          onPress={() =>
            setTimeout(() => {
              const end = performance.now() + 200
              while (performance.now() < end) {}
            }, 100)
          }
        />
        <Button label={noRight ? 'Right on' : 'No right'} onPress={() => setNoRight((v) => !v)} />
        <Button label="Home" onPress={onHome} />
        <Button label="Weight" onPress={() => setWeight((w) => WEIGHTS[(WEIGHTS.indexOf(w) + 1) % WEIGHTS.length]!)} />
      </View>
      <Readout counts={counts} note={note} />
    </View>
  )
}

function ScrollScreen() {
  const { width } = useWindowDimensions()
  const { counts, onEvent } = useCounts()
  return (
    <ScrollView style={styles.screen}>
      <Box height={300} text="Top marker" />
      <View style={{ width: width - 32, height: 420, marginHorizontal: 16 }}>
        <Deck cards={CARDS} weight="photo" noRight={false} horizontalOnly width={width - 32} height={420} onEvent={onEvent} />
      </View>
      <Readout counts={counts} note={null} />
      <Box height={600} text="Bottom marker" />
    </ScrollView>
  )
}

function Box({ height, text }: { height: number; text: string }) {
  return (
    <View style={[styles.box, { height }]}>
      <Text style={styles.boxText}>{text}</Text>
    </View>
  )
}

const BIG = bigDeck(5000)

function BigDeckScreen() {
  const { width, height } = useWindowDimensions()
  const [ms, setMs] = useState<number | null>(null)
  const started = useRef(false)
  if (!started.current) {
    started.current = true
    startTiming(setMs)
  }
  const { onEvent } = useCounts()
  useEffect(() => () => startTiming(() => {}), [])
  return (
    <View style={styles.screen}>
      <View style={{ width: width - 32, height: Math.round(height * 0.7), marginHorizontal: 16 }}>
        <Deck cards={BIG} weight="photo" noRight={false} horizontalOnly={false} width={width - 32} height={Math.round(height * 0.7)} onEvent={onEvent} />
      </View>
      <Text style={styles.readoutText}>{ms === null ? 'First card: ...' : `First card: ${ms} ms`}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f1f3f5' },
  home: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  title: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  screen: { flex: 1, paddingTop: 8 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 28 },
  button: { backgroundColor: '#dee2e6', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 9, margin: 3 },
  pressed: { opacity: 0.6 },
  buttonText: { fontSize: 13 },
  readout: { paddingHorizontal: 16, paddingTop: 6 },
  readoutText: { fontSize: 14, paddingHorizontal: 16 },
  note: { fontSize: 14, color: '#c92a2a', paddingHorizontal: 16 },
  box: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#e9ecef', margin: 16, borderRadius: 12 },
  boxText: { fontSize: 16 },
})

export type { ReactNode }
