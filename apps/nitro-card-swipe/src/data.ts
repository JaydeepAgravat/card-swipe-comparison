import cardsJson from './shared/cards.json'
import photo0 from './shared/images/photo0.jpg'
import photo1 from './shared/images/photo1.jpg'
import photo2 from './shared/images/photo2.jpg'
import photo3 from './shared/images/photo3.jpg'

// Same data and images as shared/rn/data.ts, in NitroUI form.

export interface CardData {
  id: string
  name: string
  subtitle: string
  tags: string[]
  photo: number
}

export type Weight = 'photo' | 'plain' | 'heavy'

export const CARDS: CardData[] = cardsJson
export const PHOTOS = [photo0, photo1, photo2, photo3]
export const COLORS = [0xe8590cff, 0x1c7ed6ff, 0x2f9e44ff, 0xae3ec9ff]

export function bigDeck(n: number): CardData[] {
  const out: CardData[] = []
  for (let i = 0; i < n; i++) {
    const base = CARDS[i % CARDS.length]!
    out.push({ ...base, id: `p${i}`, name: `Card ${i}` })
  }
  return out
}
