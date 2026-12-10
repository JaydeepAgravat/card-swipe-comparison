// The contract between the shared screens and each library's adapter (src/adapter.tsx in each app).
import type { Ref } from 'react'

export interface CardData {
  id: string
  name: string
  subtitle: string
  tags: string[]
  photo: number
}

export type Weight = 'photo' | 'plain' | 'heavy'
export type Direction = 'left' | 'right' | 'top' | 'bottom'

export type DeckEvent =
  | { type: 'swiped'; direction: Direction; id: string }
  | { type: 'index'; index: number }
  | { type: 'aborted' }
  | { type: 'all' }
  | { type: 'tap' }

/** Each returns 'unsupported' when the library has no way to do it. */
export interface DeckHandle {
  swipe(direction: Direction): void | 'unsupported'
  undo(): void | 'unsupported'
  jump(index: number): void | 'unsupported'
}

export interface DeckProps {
  cards: CardData[]
  weight: Weight
  noRight: boolean
  /** Horizontal swipes only, so a parent scroll view gets vertical drags. */
  horizontalOnly: boolean
  width: number
  height: number
  onEvent: (event: DeckEvent) => void
  ref?: Ref<DeckHandle>
}

export interface Adapter {
  name: string
  /** Whether the library reports aborted swipes; the readout shows n/a otherwise. */
  hasAborted: boolean
}
