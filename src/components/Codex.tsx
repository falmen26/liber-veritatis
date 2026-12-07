import { useState } from 'react'
import type { GameState } from '../engine/narrative.ts'
import { searchCodex, unlockedEntries } from '../engine/codex.ts'
import type { CodexCategory } from '../engine/codex.ts'
import { codexEntries } from '../content/codex.ts'

const categories: readonly CodexCategory[] = ['Places', 'Traditions', 'People', 'Discoveries']

export default function Codex({ state }: { state: GameState }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CodexCategory | undefined>()
  const entries = unlockedEntries(codexEntries, state)
  const visible = searchCodex(entries, query, category)
  return (
    <section className="codex" aria-labelledby="codex-title">
      <h3 id="codex-title">Codex Veritatis</h3>
      <p aria-live="polite">{entries.length} entries discovered</p>
      <label>Search discovered entries<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Category<select value={category ?? ''} onChange={event => setCategory(categories.find(item => item === event.target.value))}>
        <option value="">All categories</option>
        {categories.map(item => <option key={item} value={item}>{item}</option>)}
      </select></label>
      <p role="status">{visible.length} matching entries</p>
      {visible.length === 0 ? <p>No discovered entries match.</p> : visible.map(entry => (
        <details key={entry.id} className="codex-entry">
          <summary>{entry.title}</summary>
          <p className="edition">{entry.category}</p>
          <p>{entry.text}</p>
        </details>
      ))}
    </section>
  )
}
