import { useEffect, useRef, useState } from 'react'
import { availableChoices, choose } from '../engine/narrative.ts'
import type { GameState } from '../engine/narrative.ts'
import { clockAt, HOURS } from '../engine/clock.ts'
import { silentBell } from '../content/silentBell.ts'
import { evidenceNotes, decisionNotes } from '../content/journal.ts'
import Codex from './Codex.tsx'
import Inventory from './Inventory.tsx'
import Interior from './Interior.tsx'
import People from './People.tsx'
import WorldMap from './WorldMap.tsx'
import { abbey, sceneLocation } from '../content/abbey.ts'
import { reflection } from '../engine/interior.ts'
import { unlockedEntries } from '../engine/codex.ts'
import { codexEntries } from '../content/codex.ts'

type Props = { state: GameState; onChange: (state: GameState) => void; onRestart: () => void; saveOk: boolean; largeText: boolean; onExit: () => void; audioEnabled: boolean; audioStatus: string; onAudioResume: () => void; onAudioToggle: () => void }

export default function Narrative({ state, onChange, onRestart, saveOk, largeText, onExit, audioEnabled, audioStatus, onAudioResume, onAudioToggle }: Props) {
  const [confirmRestart, setConfirmRestart] = useState(false)
  const [reference, setReference] = useState<'journal' | 'codex' | 'inventory' | 'interior' | 'map' | 'people'>('journal')
  const codexCount = unlockedEntries(codexEntries, state).length
  const heading = useRef<HTMLHeadingElement>(null)
  const clock = clockAt(state.elapsed)
  const scene = silentBell.scenes[state.scene]
  const location = abbey.locations.find(place => place.id === sceneLocation(state.scene))?.title ?? 'Chapel'
  useEffect(() => { heading.current?.focus() }, [state.scene])
  const text = scene.evidenceText && state.evidence.includes(scene.evidenceText.evidence) ? scene.evidenceText.text : scene.text
  return (
    <main className={`game-shell${largeText ? ' large-text' : ''}`} onKeyDown={event => { if (event.key === 'Escape') { if (confirmRestart) setConfirmRestart(false); else if (reference !== 'journal') setReference('journal'); else onExit() } }}>
      <header className="game-header">
        <h1>LIBER VERITATIS</h1>
        <span className="edition">Day {clock.day} · {clock.hour}</span>
        <button type="button" aria-pressed={audioEnabled} onClick={onAudioToggle}>{audioEnabled ? "Mute sound" : "Enable sound"}</button>
        <button type="button" onClick={onExit}>Return to main menu</button>
      </header>
      <div className="game-grid">
        <aside className="game-sidebar" aria-label="Character status">
          <h2 className="edition">Vigil</h2>
          <dl className="narrative-status" aria-live="polite">
            <div><dt>Interior life</dt><dd className="interior-status">{reflection(state.interior)}</dd></div>
            <div><dt>Location</dt><dd>{location}</dd></div>
            <div><dt>Evidence</dt><dd>{state.evidence.length}</dd></div>
            <div><dt>Canonical Hour</dt><dd>{clock.hour}</dd></div>
          </dl>
          <ol className="canonical-cycle" aria-label="Canonical hours">{HOURS.map((hour, i) => <li key={hour} aria-current={i === clock.index ? 'step' : undefined}>{hour}</li>)}</ol>
          {audioEnabled && <div className="save-status"><p role="status">{audioStatus}</p><button type="button" onClick={onAudioResume}>Resume sound</button></div>}
          <p role="status" className={saveOk ? 'save-status' : 'save-error'}>{saveOk ? 'Progress saved locally' : 'Unable to save. Browser storage unavailable.'}</p>
        </aside>
        <article className="narrative game-story" aria-label="The Silent Bell">
          <p className="edition">Chapter I · {location}</p>
          <h2 ref={heading} tabIndex={-1}>{scene.title}</h2>
          <p className="story-text">{text}</p>
          <div className="menu">
            {availableChoices(silentBell, state).map((choice, index) => (
              <button key={choice.id} type="button" onClick={() => onChange(choose(silentBell, state, choice.id))}><span aria-hidden="true" className="choice-number">{String(index + 1).padStart(2, '0')}.</span><span className="choice-label">{choice.label}</span>{!!choice.timeCost && <small className="choice-time">+{choice.timeCost} {choice.timeCost === 1 ? 'watch' : 'watches'}</small>}</button>
            ))}
            {(state.scene === 'ending' || state.scene.startsWith('loc-') || scene.choices.length === 0) && (confirmRestart ? (
              <div className="menu" role="group" aria-label="Confirm scenario restart">
                <p>Restart and replace your saved progress?</p>
                <button type="button" onClick={() => { setConfirmRestart(false); setReference('journal'); onRestart() }}>Confirm restart</button>
                <button type="button" onClick={() => setConfirmRestart(false)}>Cancel</button>
              </div>
            ) : <button type="button" onClick={() => setConfirmRestart(true)}>Restart scenario</button>)}
          </div>
        </article>
        <aside className="game-journal" aria-labelledby="journal-heading">
          <h2 id="journal-heading" className="edition">{reference === 'codex' ? 'Reference library' : reference === 'inventory' ? 'Inventory' : reference === 'interior' ? 'Interior life' : reference === 'map' ? 'Abbey map' : reference === 'people' ? 'People of the abbey' : 'Investigation journal'}</h2>
          <div className="reference-switch" role="group" aria-label="Reference view">
            <button type="button" aria-pressed={reference === 'journal'} onClick={() => setReference('journal')}>Journal</button>
            <button type="button" aria-pressed={reference === 'codex'} onClick={() => setReference('codex')}>Codex ({codexCount})</button>
            <button type="button" aria-pressed={reference === 'inventory'} onClick={() => setReference('inventory')}>Inventory ({state.inventory.length})</button>
            <button type="button" aria-pressed={reference === 'interior'} onClick={() => setReference('interior')}>Conscience</button>
            <button type="button" aria-pressed={reference === 'map'} onClick={() => setReference('map')}>Map</button>
            <button type="button" aria-pressed={reference === 'people'} onClick={() => setReference('people')}>People</button>
          </div>
          {reference === 'codex' ? <Codex state={state} /> : reference === 'inventory' ? <Inventory state={state} /> : reference === 'interior' ? <Interior state={state.interior} /> : reference === 'map' ? <WorldMap state={state} /> : reference === 'people' ? <People state={state} /> : <>
          <h3>Evidence</h3>
          {state.evidence.length === 0 ? <p>No evidence discovered.</p> : <ul>{state.evidence.map(id => <li key={id}><strong>{evidenceNotes[id]?.title ?? id}</strong><p>{evidenceNotes[id]?.description}</p></li>)}</ul>}
          <h3>Decisions</h3>
          {state.history.length === 0 ? <p>No decisions recorded.</p> : <ol>{state.history.map((id, i) => <li key={`${i}-${id}`}>{decisionNotes[id] ?? id}</li>)}</ol>}
          </>}
        </aside>
      </div>
      <footer>{location} · Abbey of Saint Michael <span>Bellringer · 0.0.1</span></footer>
    </main>
  )
}
