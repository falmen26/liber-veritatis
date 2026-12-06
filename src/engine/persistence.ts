import { choose, startGame } from './narrative.ts'
import type { GameState, Story } from './narrative.ts'

export const SAVE_KEY = 'liber-veritatis:silent-bell:v1'
type Save = { version: 1; history: readonly string[] }
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>

export function decodeSave(story: Story, raw: string | null): GameState | null {
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || !('version' in value) || value.version !== 1 || !('history' in value) || !Array.isArray(value.history) || value.history.length > 10000) return null
    let state = startGame(story)
    for (const id of value.history) {
      if (typeof id !== 'string') return null
      const next = choose(story, state, id)
      if (next === state) return null
      state = next
    }
    return state
  } catch { return null }
}

export function readSave(story: Story, storage?: StoragePort): GameState | null {
  try { return decodeSave(story, (storage ?? window.localStorage).getItem(SAVE_KEY)) }
  catch { return null }
}

export function writeSave(state: GameState, storage?: StoragePort): boolean {
  try {
    const save: Save = { version: 1, history: state.history }
    ;(storage ?? window.localStorage).setItem(SAVE_KEY, JSON.stringify(save))
    return true
  } catch { return false }
}
