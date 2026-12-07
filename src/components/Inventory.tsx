import type { GameState } from '../engine/narrative.ts'
import { itemDefinitions } from '../content/items.ts'

export default function Inventory({ state }: { state: GameState }) {
  return (
    <section className="inventory" aria-labelledby="inventory-title">
      <h3 id="inventory-title">Possessions</h3>
      <p aria-live="polite">{state.inventory.length} distinct items carried</p>
      {state.inventory.length === 0 ? <p>Your inventory is empty.</p> : state.inventory.map(stack => {
        const item = itemDefinitions.find(entry => entry.id === stack.id)
        return (
          <details className="codex-entry inventory-entry" key={stack.id}>
            <summary>{item?.name ?? stack.id} <span className="item-quantity">×{stack.quantity}</span></summary>
            <p className="edition">{item?.category ?? 'Unclassified'}</p>
            <p>{item?.description ?? 'No description available.'}</p>
          </details>
        )
      })}
      <p>Evidence records remain in your journal even if an object leaves your possession.</p>
    </section>
  )
}
