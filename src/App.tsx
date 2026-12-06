import { useRef, useState } from 'react'
import './App.css'

type Screen = 'menu' | 'new' | 'settings' | 'credits'

function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [largeText, setLargeText] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)

  function navigate(next: Screen, source?: HTMLButtonElement) {
    if (source) trigger.current = source
    setScreen(next)
    requestAnimationFrame(() => {
      if (next === 'menu') trigger.current?.focus()
      else heading.current?.focus()
    })
  }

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
          {screen === 'menu' ? 'Main menu' : screen === 'new' ? 'New game' : screen === 'settings' ? 'Settings' : 'Credits'}
        </h2>
        {screen === 'menu' ? (
          <nav aria-label="Main menu" className="menu">
            <button type="button" onClick={(event) => navigate('new', event.currentTarget)}>New Game</button>
            <button type="button" disabled>Continue <small>Not available yet</small></button>
            <button type="button" onClick={(event) => navigate('settings', event.currentTarget)}>Settings</button>
            <button type="button" onClick={(event) => navigate('credits', event.currentTarget)}>Credits</button>
          </nav>
        ) : (
          <div className="panel">
            {screen === 'new' && <p>The narrative engine is not yet implemented. This edition introduces the game's visual foundation.</p>}
            {screen === 'settings' && <label className="setting"><input type="checkbox" checked={largeText} onChange={(event) => setLargeText(event.target.checked)} /> Larger interface text</label>}
            {screen === 'credits' && <p>LIBER VERITATIS · Bellringer. An independent narrative RPG in early development.</p>}
            <button type="button" onClick={() => navigate('menu')}>Return to main menu</button>
          </div>
        )}
      </section>

      <footer>Development edition · Narrative systems forthcoming</footer>
    </main>
  )
}

export default App
