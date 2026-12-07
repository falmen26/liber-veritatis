import type { GameState } from './narrative.ts'

export type CodexCategory = 'Places' | 'Traditions' | 'People' | 'Discoveries'
export type CodexRule = { kind: 'initial' } | { kind: 'decision'; id: string } | { kind: 'evidence'; id: string }
export type CodexEntry = { id: string; category: CodexCategory; title: string; text: string; unlock: CodexRule }

export function unlockedEntries(entries: readonly CodexEntry[], state: GameState): CodexEntry[] {
  return entries.filter(entry => {
    const rule = entry.unlock
    switch (rule.kind) {
      case 'initial': return true
      case 'decision': return state.history.includes(rule.id)
      case 'evidence': return state.evidence.includes(rule.id)
    }
  })
}

export function searchCodex(entries: readonly CodexEntry[], query: string, category?: CodexCategory): CodexEntry[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return entries.filter(entry => (!category || entry.category === category) &&
    words.every(word => (entry.title + ' ' + entry.text + ' ' + entry.category).toLowerCase().includes(word)))
}
