import { characters } from '../content/characters.ts'
import { sceneLocation } from '../content/abbey.ts'
import { metCharacter, presentCharacters, disposition } from '../engine/persona.ts'
import type { GameState } from '../engine/narrative.ts'

export default function People({ state }: { state: GameState }) {
  const present = presentCharacters(characters,sceneLocation(state.scene),state.elapsed)
  const met = characters.filter(c=>metCharacter(c.id,state.history))
  return (
    <section className="people" aria-label="People of the abbey">
      <h3>Here at this watch</h3>
      {present.length ? <ul>{present.map(c=><li key={c.id}><strong>{c.name}</strong><small>{c.role}</small></li>)}</ul> : <p>No named character is present.</p>}
      <h3>People encountered</h3>
      {met.length ? <ul>{met.map(c=><li key={c.id}><strong>{c.name}</strong><small>{c.role}</small><p>{c.publicGoal}</p>{c.id==='matthias' && <p>{disposition(c.id,state.history)==='guarded'?'He recoiled after your accusation.':disposition(c.id,state.history)==='reconciliation'?'You withdrew your accusation and apologized.':'You have spoken with him.'}</p>}</li>)}</ul> : <p>No conversations recorded yet.</p>}
      <p className="map-note">Presence reflects the current watch, not a live tracker of unseen people. Private thoughts and unspoken knowledge remain undisclosed. Reading costs no time.</p>
    </section>
  )
}
