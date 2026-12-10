import cardsJson from './cards.json'
import type { CardData } from './types'

export const CARDS: CardData[] = cardsJson

export const PHOTOS = [
  require('./images/photo0.jpg'),
  require('./images/photo1.jpg'),
  require('./images/photo2.jpg'),
  require('./images/photo3.jpg'),
]

export const COLORS = ['#e8590c', '#1c7ed6', '#2f9e44', '#ae3ec9']

export function bigDeck(n: number): CardData[] {
  const out: CardData[] = []
  for (let i = 0; i < n; i++) {
    const base = CARDS[i % CARDS.length]!
    out.push({ ...base, id: `p${i}`, name: `Card ${i}` })
  }
  return out
}
