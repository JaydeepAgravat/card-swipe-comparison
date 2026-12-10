import { memo, useEffect } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { COLORS, PHOTOS } from './data'
import { firstCardShown } from './timing'
import type { CardData, Weight } from './types'

// The card from shared/SPEC.md. Identical in both React Native apps.

function HeavyRows({ name }: { name: string }) {
  const rows = []
  for (let r = 0; r < 10; r++) {
    rows.push(
      <View key={r} style={styles.row}>
        <View style={styles.dot} />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle} numberOfLines={1}>{`Row ${r} of ${name}`}</Text>
          <Text style={styles.rowSub} numberOfLines={1}>Some secondary text for weight</Text>
        </View>
      </View>,
    )
  }
  return <View style={styles.rows}>{rows}</View>
}

export const Card = memo(function Card({ card, weight }: { card: CardData; weight: Weight }) {
  useEffect(() => firstCardShown(), [])
  const color = COLORS[card.photo % COLORS.length]
  return (
    <View style={[styles.card, { backgroundColor: color }, weight === 'heavy' && styles.shadow]}>
      {weight === 'photo' ? <Image source={PHOTOS[card.photo % PHOTOS.length]} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
      {weight === 'heavy' ? <HeavyRows name={card.name} /> : null}
      {weight === 'photo' ? <View style={styles.scrim} /> : null}
      <View style={styles.text}>
        <Text style={styles.name}>{card.name}</Text>
        <Text style={styles.subtitle}>{card.subtitle}</Text>
        {weight === 'photo' ? (
          <View style={styles.tags}>
            {card.tags.map((t) => (
              <Text key={t} style={styles.tag}>
                {t}
              </Text>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  )
})

export function Stamp({ text, color, side }: { text: string; color: string; side: 'left' | 'right' }) {
  return (
    <View style={[styles.stamp, side === 'left' ? { left: 24 } : { right: 24 }, { borderColor: color }]} pointerEvents="none">
      <Text style={[styles.stampText, { color }]}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 20, overflow: 'hidden', justifyContent: 'flex-end' },
  shadow: { shadowColor: '#000', shadowOpacity: 0.33, shadowRadius: 8, shadowOffset: { width: 0, height: 6 }, elevation: 8, overflow: 'visible' },
  scrim: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '33%', backgroundColor: 'rgba(0,0,0,0.45)' },
  text: { padding: 20 },
  name: { fontSize: 28, color: '#fff', fontWeight: '600' },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  tags: { flexDirection: 'row', gap: 6, marginTop: 10 },
  tag: { fontSize: 11, color: '#fff', backgroundColor: 'rgba(255,255,255,0.22)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  rows: { position: 'absolute', top: 0, left: 0, right: 0, padding: 12 },
  row: { flexDirection: 'row', gap: 6, marginTop: 6 },
  dot: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.33)' },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 12, color: '#fff' },
  rowSub: { fontSize: 10, color: 'rgba(255,255,255,0.8)' },
  stamp: { position: 'absolute', top: 32, borderWidth: 4, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 2 },
  stampText: { fontSize: 32, fontWeight: '800' },
})
