import { useEffect, useRef, useState } from 'react'
import './App.css'
import Narrative from './components/Narrative.tsx'
import { silentBell } from './content/silentBell.ts'
import { startGame } from './engine/narrative.ts'
import type { GameState } from './engine/narrative.ts'
import { readSave, writeSave } from './engine/persistence.ts'

import { Atmosphere } from './engine/audio.ts'
import { readAudio, writeAudio, transitionCue } from './engine/audioPreferences.ts'
import type { AudioPreferences } from './engine/audioPreferences.ts'
import AudioControls from './components/AudioControls.tsx'

type Screen = 'menu' | 'new' | 'settings' | 'credits'

function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [largeText, setLargeText] = useState(false)
  const [saved, setSaved] = useState(() => readSave(silentBell))
  const [game, setGame] = useState<GameState>(() => startGame(silentBell))
  const [saveOk, setSaveOk] = useState(true)
  const [confirmNew, setConfirmNew] = useState(false)
  const [audio, setAudio] = useState(() => readAudio())
  const [audioStatus, setAudioStatus] = useState(() => readAudio().enabled ? 'Saved sound settings restored. Sound resumes when you enter the game or preview a cue.' : 'Sound off.')
  const engine = useRef<Atmosphere | null>(null)
  const audioRequest = useRef(0)
  useEffect(() => () => { audioRequest.current++; engine.current?.dispose(); engine.current = null }, [])

  async function startAudio(preferences: AudioPreferences, scene: string, preview = false) {
    if (!preferences.enabled) return
    const request = ++audioRequest.current
    const player = engine.current ?? (engine.current = new Atmosphere())
    const ok = await player.start(preferences, scene)
    if (request !== audioRequest.current) return
    setAudioStatus(ok ? 'Sound active.' : 'Sound unavailable. Press Resume sound to retry.')
    if (ok && preview) player.cue('bell')
  }

  function stopAudio() {
    audioRequest.current++
    engine.current?.dispose()
    engine.current = null
  }

  function updateAudio(value: AudioPreferences) {
    setAudio(value)
    const persisted = writeAudio(value)
    if (!value.enabled) {
      stopAudio()
      setAudioStatus(persisted ? 'Sound off.' : 'Sound off. Preferences could not be saved.')
    } else if (!audio.enabled || !engine.current) {
      void startAudio(value, screen === 'new' ? game.scene : 'opening')
    } else {
      engine.current?.apply(value, screen === 'new' ? game.scene : 'opening')
      if (!persisted) setAudioStatus('Preferences could not be saved.')
    }
  }

  function restartGame() {
    const initial = startGame(silentBell)
    // Start from the confirmation button's user gesture, without a native modal.
    // Rebuild the graph once, rather than racing two resume requests.
    stopAudio()
    if (audio.enabled) void startAudio(audio, initial.scene)
    persistGame(initial)
  }

  function updateGame(next: GameState) {
    if (screen === 'new' && audio.enabled) {
      const cue = transitionCue(game, next)
      const player = engine.current
      if (player?.isRunning()) {
        player.apply(audio, next.scene)
        if (cue) player.cue(cue)
      } else {
        void startAudio(audio, next.scene)
      }
    }
    persistGame(next)
  }

  function persistGame(next: GameState) {
    setGame(next)
    const ok = writeSave(next)
    setSaveOk(ok)
    if (ok) setSaved(next)
  }
  function newGame() {
    updateGame(startGame(silentBell))
    setConfirmNew(false)
    navigate('new')
    void startAudio(audio, silentBell.start)
  }
  const heading = useRef<HTMLHeadingElement>(null)

  function navigate(next: Screen) {
    setConfirmNew(false)
    if (next !== 'new') {
      stopAudio()
      setAudioStatus(audio.enabled ? 'Sound preferences retained. Enter the game or preview a cue to resume.' : 'Sound off.')
    }
    setScreen(next)
    requestAnimationFrame(() => {
      if (next === 'menu') heading.current?.focus()
      else heading.current?.focus()
    })
  }

  if (screen === 'new') return <Narrative state={game} onChange={updateGame} onRestart={restartGame} saveOk={saveOk} largeText={largeText} onExit={() => navigate('menu')} audioEnabled={audio.enabled} audioStatus={audioStatus} onAudioResume={() => void startAudio(audio, game.scene)} onAudioToggle={() => { if (audio.enabled) updateAudio({...audio,enabled:false}); else updateAudio({...audio,enabled:true}) }} />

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
            <button type="button" disabled={!saved} onClick={() => { if (saved) { setGame(saved); setSaveOk(true); navigate('new'); void startAudio(audio,saved.scene) } }}>Continue {!saved && <small>No saved game</small>}</button>
            {confirmNew && <div role="group" aria-label="Replace saved game"><p>Start over and replace your saved progress?</p><button type="button" onClick={newGame}>Start over</button><button type="button" onClick={() => setConfirmNew(false)}>Cancel</button></div>}
            <button type="button" onClick={() => navigate('settings')}>Settings</button>
            <button type="button" onClick={() => navigate('credits')}>Credits</button>
          </nav>
        ) : (
          <div className="panel">
            {screen === 'settings' && <label className="setting"><input type="checkbox" checked={largeText} onChange={(event) => setLargeText(event.target.checked)} /> Larger interface text</label>}
            {screen === 'settings' && <AudioControls preferences={audio} onChange={updateAudio} status={audioStatus} onPreview={() => void startAudio(audio,'opening',true)} />}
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
