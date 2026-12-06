import { useEffect, useRef, useState } from 'react'
import { availableChoices, choose, startGame } from '../engine/narrative.ts'
import { silentBell } from '../content/silentBell.ts'

export default function Narrative() {
  const [state, setState] = useState(() => startGame(silentBell))
  const heading = useRef<HTMLHeadingElement>(null)
  const scene = silentBell.scenes[state.scene]
  useEffect(() => { heading.current?.focus() }, [state.scene])
  const text = scene.evidenceText && state.evidence.includes(scene.evidenceText.evidence) ? scene.evidenceText.text : scene.text
  return (
    <article className="narrative" aria-label="The Silent Bell">
      <p className="edition">Matins · Chapel</p>
      <h3 ref={heading} tabIndex={-1}>{scene.title}</h3>
      <p>{text}</p>
      <div className="menu">
        {availableChoices(silentBell, state).map(choice => (
          <button key={choice.id} type="button" onClick={() => setState(current => choose(silentBell, current, choice.id))}>{choice.label}</button>
        ))}
        {scene.choices.length === 0 && <button type="button" onClick={() => setState(startGame(silentBell))}>Restart scenario</button>}
      </div>
      <dl className="narrative-status" aria-live="polite">
        <div><dt>Grace change</dt><dd>{state.grace >= 0 ? '+' : ''}{state.grace}</dd></div>
        <div><dt>Evidence</dt><dd>{state.evidence.length}</dd></div>
      </dl>
      {state.evidence.includes('torn-parchment') && <p className="evidence">Evidence: Torn parchment</p>}
    </article>
  )
}
