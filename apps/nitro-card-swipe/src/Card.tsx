import { memo, useEffect } from 'react'
import { Image, Text, View } from 'nitro-ui-renderer'
import { COLORS, PHOTOS, type CardData, type Weight } from './data'
import { firstCardShown } from './timing'

// The card from shared/SPEC.md, the NitroUI twin of shared/rn/Card.tsx.

const FILL = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const

function HeavyRows({ name }: { name: string }) {
  const rows = []
  for (let r = 0; r < 10; r++) {
    rows.push(
      <View key={r} layout={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
        <View layout={{ width: 32, height: 32 }} style={{ background: 0xffffff55, cornerRadius: 16 }} />
        <View layout={{ flex: 1 }}>
          <Text fontSize={12} color={0xffffffff} numberOfLines={1}>{`Row ${r} of ${name}`}</Text>
          <Text fontSize={10} color={0xffffffcc} numberOfLines={1}>Some secondary text for weight</Text>
        </View>
      </View>,
    )
  }
  return <View layout={{ position: 'absolute', top: 0, left: 0, right: 0, padding: 12 }}>{rows}</View>
}

export const Card = memo(function Card({ card, weight }: { card: CardData; weight: Weight }) {
  useEffect(() => firstCardShown(), [])
  return (
    <View
      layout={{ flex: 1, justifyContent: 'flex-end', overflow: weight === 'heavy' ? 'visible' : 'hidden' }}
      style={{
        background: COLORS[card.photo % COLORS.length],
        cornerRadius: 20,
        boxShadow: weight === 'heavy' ? [{ offsetX: 0, offsetY: 6, blurRadius: 16, color: 0x00000055 }] : undefined,
      }}
    >
      {weight === 'photo' ? <Image image={PHOTOS[card.photo % PHOTOS.length]!} resizeMode="cover" layout={FILL} /> : null}
      {weight === 'heavy' ? <HeavyRows name={card.name} /> : null}
      {weight === 'photo' ? <View layout={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '33%' }} style={{ background: 0x00000073 }} /> : null}
      <View layout={{ padding: 20 }}>
        <Text fontSize={28} fontWeight="semibold" color={0xffffffff}>{card.name}</Text>
        <Text fontSize={14} color={0xffffffd9} layout={{ marginTop: 4 }}>{card.subtitle}</Text>
        {weight === 'photo' ? (
          <View layout={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
            {card.tags.map((t) => (
              <View key={t} layout={{ paddingHorizontal: 10, paddingVertical: 4 }} style={{ background: 0xffffff38, cornerRadius: 999 }}>
                <Text fontSize={11} color={0xffffffff}>{t}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  )
})

export function Stamp({ text, color, side }: { text: string; color: number; side: 'left' | 'right' }) {
  return (
    <View layout={{ position: 'absolute', top: 32, ...(side === 'left' ? { left: 24 } : { right: 24 }) }}>
      <View layout={{ paddingHorizontal: 12, paddingVertical: 2, borderWidth: 4 }} style={{ borderColor: color, cornerRadius: 10 }}>
        <Text fontSize={32} fontWeight="bold" color={color}>{text}</Text>
      </View>
    </View>
  )
}
