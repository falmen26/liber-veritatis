import { useRef, useState } from 'react'
import './App.css'
import Narrative from './components/Narrative.tsx'
import { silentBell } from './content/silentBell.ts'
import { startGame } from './engine/narrative.ts'
import type { GameState } from './engine/narrative.ts'
import { readSave, writeSave } from './engine/persistence.ts'

type Screen = 'menu' | 'new' | 'settings' | 'credits'

function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [largeText, setLargeText] = useState(false)
  const [saved, setSaved] = useState(() => readSave(silentBell))
  const [game, setGame] = useState<GameState>(() => startGame(silentBell))
  const [saveOk, setSaveOk] = useState(true)
  const [confirmNew, setConfirmNew] = useState(false)
  function updateGame(next: GameState) {
    setGame(next)
    const ok = writeSave(next)
    setSaveOk(ok)
    if (ok) setSaved(next)
  }
  function newGame() {
    updateGame(startGame(silentBell))
    setConfirmNew(false)
    navigate('new')
  }
  const heading = useRef<HTMLHeadingElement>(null)

  function navigate(next: Screen) {
    setConfirmNew(false)
    setScreen(next)
    requestAnimationFrame(() => {
      if (next === 'menu') heading.current?.focus()
      else heading.current?.focus()
    })
  }

  if (screen === 'new') return <Narrative state={game} onChange={updateGame} saveOk={saveOk} largeText={largeText} onExit={() => navigate('menu')} />

  return (
    <main className={`manuscript${largeText ? ' large-text' : ''}`} onKeyDown={(event) => {
      if (event.key === 'Escape' && screen !== 'menu') navigate('menu')
    }}>
      <header className="masthead">
        <span className="edition">Bellringer · 0.0.1</span>
        <svg className="seal" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="37" fill="none" stroke="currentColor" />
          <circle cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeDasharray="1 4" />
          <path d="M40 14v52M26 30h28M33 55h14" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 40h8m40 0h8" stroke="currentColor" />
        </svg>
        <h1>LIBER VERITATIS</h1>
        <p className="motto">The truth is not found. It is revealed.</p>
      </header>

      <section className="folio" aria-labelledby="screen-title">
        <h2 id="screen-title" ref={heading} tabIndex={-1}>
          {screen === 'menu' ? 'Main menu' : screen === 'settings' ? 'Settings' : 'Credits'}
        </h2>
        {screen === 'menu' ? (
          <nav aria-label="Main menu" className="menu">
            <button type="button" onClick={() => saved ? setConfirmNew(true) : newGame()}>New Game</button>
            <button type="button" disabled={!saved} onClick={() => { if (saved) { setGame(saved); setSaveOk(true); navigate('new') } }}>Continue {!saved && <small>No saved game</small>}</button>
            {confirmNew && <div role="group" aria-label="Replace saved game"><p>Start over and replace your saved progress?</p><button type="button" onClick={newGame}>Start over</button><button type="button" onClick={() => setConfirmNew(false)}>Cancel</button></div>}
            <button type="button" onClick={() => navigate('settings')}>Settings</button>
            <button type="button" onClick={() => navigate('credits')}>Credits</button>
          </nav>
        ) : (
          <div className="panel">
            {screen === 'settings' && <label className="setting"><input type="checkbox" checked={largeText} onChange={(event) => setLargeText(event.target.checked)} /> Larger interface text</label>}
            {screen === 'credits' && <p>LIBER VERITATIS · Bellringer. An independent narrative RPG in early development.</p>}
            <button type="button" onClick={() => navigate('menu')}>Return to main menu</button>
          </div>
        )}
      </section>

      <footer>Development edition · The Silent Bell</footer>
    </main>
  )
}

export default App
