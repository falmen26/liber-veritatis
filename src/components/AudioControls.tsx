import type { AudioPreferences } from '../engine/audioPreferences.ts'

type Props = { preferences: AudioPreferences; onChange: (value: AudioPreferences) => void; status: string; onPreview: () => void }

export default function AudioControls({ preferences, onChange, status, onPreview }: Props) {
  return (
    <fieldset className="audio-controls">
      <legend>Atmospheric audio</legend>
      <label className="setting"><input type="checkbox" checked={preferences.enabled} onChange={event => onChange({...preferences, enabled:event.target.checked})} /> Enable sound</label>
      {(['master','ambience','cues'] as const).map(key => (
        <label className="audio-slider" key={key}>
          <span>{key === 'master' ? 'Master' : key === 'ambience' ? 'Ambience' : 'Sound cues'} · {Math.round(preferences[key]*100)}%</span>
          <input type="range" min="0" max="100" step="1" value={Math.round(preferences[key]*100)} onChange={event => onChange({...preferences,[key]:Number(event.target.value)/100})} />
        </label>
      ))}
      <button type="button" disabled={!preferences.enabled} onClick={onPreview}>Preview bell (settings only)</button>
      <p role="status">{status}</p>
    </fieldset>
  )
}
