export type AudioPreferences = { enabled: boolean; master: number; ambience: number; cues: number }
export const AUDIO_KEY = 'liber-veritatis:audio:v1'
export const defaultAudio: AudioPreferences = { enabled: false, master: 0.5, ambience: 0.35, cues: 0.4 }

export function normalizeAudio(value: unknown): AudioPreferences {
  const data = value && typeof value === 'object' ? value as Partial<AudioPreferences> : {}
  const level = (input: unknown, fallback: number) => typeof input === 'number' && Number.isFinite(input) ? Math.max(0, Math.min(1, input)) : fallback
  return { enabled: data.enabled === true, master: level(data.master, defaultAudio.master), ambience: level(data.ambience, defaultAudio.ambience), cues: level(data.cues, defaultAudio.cues) }
}
export function readAudio(storage?: Pick<Storage, 'getItem'>): AudioPreferences {
  try { return normalizeAudio(JSON.parse((storage ?? window.localStorage).getItem(AUDIO_KEY) ?? 'null')) }
  catch { return { ...defaultAudio } }
}
export function writeAudio(value: AudioPreferences, storage?: Pick<Storage, 'setItem'>): boolean {
  try { (storage ?? window.localStorage).setItem(AUDIO_KEY, JSON.stringify(normalizeAudio(value))); return true }
  catch { return false }
}
export function sceneAmbience(scene: string): number {
  switch (scene) {
    case 'opening': case 'prayer': return 0.25
    case 'ending': return 0.7
    case 'accusation': return 0.15
    default: return 0.4
  }
}
export function transitionCue(before: {scene:string;elapsed:number}, after: {scene:string;elapsed:number}): 'bell' | 'discovery' | null {
  if (after.elapsed <= before.elapsed) return null
  if (after.scene === 'inspect' && before.scene !== 'inspect') return 'discovery'
  // The missing bell is central to this chapter. No tolls are heard here.
  return null
}
