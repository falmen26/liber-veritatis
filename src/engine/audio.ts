import { sceneAmbience } from './audioPreferences.ts'
import type { AudioPreferences } from './audioPreferences.ts'

export class Atmosphere {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private ambient: GainNode | null = null
  private cues: GainNode | null = null
  private wind: AudioBufferSourceNode | null = null
  private generation = 0

  async start(preferences: AudioPreferences, scene: string): Promise<boolean> {
    if (!preferences.enabled) return false
    const generation = ++this.generation
    try {
      if (!this.context) {
        const context = new AudioContext()
        this.context = context
        this.master = context.createGain()
        this.ambient = context.createGain()
        this.cues = context.createGain()
        this.master.gain.value = 0
        this.ambient.gain.value = 0
        this.cues.gain.value = 0
        this.ambient.connect(this.master)
        this.cues.connect(this.master)
        this.master.connect(context.destination)
        const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
        const samples = buffer.getChannelData(0)
        let last = 0
        for (let i = 0; i < samples.length; i++) {
          last = (last + 0.025 * (Math.random() * 2 - 1)) / 1.025
          samples[i] = last
        }
        const filter = context.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 340
        this.wind = context.createBufferSource()
        this.wind.buffer = buffer
        this.wind.loop = true
        this.wind.connect(filter).connect(this.ambient)
        this.wind.start()
      }
      await this.context.resume()
      if (generation !== this.generation || this.context.state !== 'running') return false
      this.apply(preferences, scene)
      return true
    } catch { this.dispose(); return false }
  }

  apply(preferences: AudioPreferences, scene: string) {
    if (!this.context || !this.master || !this.ambient || !this.cues) return
    const now = this.context.currentTime
    this.master.gain.setTargetAtTime(preferences.enabled ? preferences.master : 0, now, 0.035)
    this.ambient.gain.setTargetAtTime(preferences.ambience * sceneAmbience(scene), now, 0.15)
    this.cues.gain.setTargetAtTime(preferences.cues, now, 0.035)
  }

  cue(kind: 'bell' | 'discovery') {
    const context = this.context
    if (!context || context.state !== 'running' || !this.cues) return
    const now = context.currentTime
    const frequencies = kind === 'bell' ? [220, 441, 596, 892] : [330, 497]
    frequencies.forEach((frequency, i) => {
      const tone = context.createOscillator()
      const envelope = context.createGain()
      const duration = kind === 'bell' ? 2.5 : 0.6
      tone.frequency.value = frequency
      envelope.gain.setValueAtTime(0.0001, now)
      envelope.gain.exponentialRampToValueAtTime(0.055 / (i + 1), now + 0.04)
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration)
      tone.connect(envelope).connect(this.cues!)
      tone.start(now)
      tone.stop(now + duration + 0.02)
      tone.onended = () => { tone.disconnect(); envelope.disconnect() }
    })
  }

  dispose() {
    this.generation++
    const context = this.context
    this.context = null
    try { this.wind?.stop() } catch { /* already stopped */ }
    this.wind?.disconnect()
    this.wind = null
    this.master = null
    this.ambient = null
    this.cues = null
    if (context && context.state !== 'closed') void context.close().catch(() => {})
  }
}
