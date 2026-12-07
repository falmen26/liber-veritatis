import test from 'node:test'
import assert from 'node:assert/strict'
import { Atmosphere } from '../src/engine/audio.ts'
import { sceneProfile } from '../src/engine/audioPreferences.ts'

const prefs = { enabled: true, master: 0.67, ambience: 0.81, cues: 0.22 }
function param() {
  return { value: 0, cancelScheduledValues() {}, setTargetAtTime(value) { this.value = value } }
}
function node() { return { connect(target) { return target }, disconnect() {} } }
function installAudioMock() {
  const contexts = []
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'AudioContext')
  class MockContext {
    state = 'suspended'
    sampleRate = 100
    currentTime = 0
    destination = node()
    gains = []
    resumeCalls = 0
    constructor() { contexts.push(this) }
    createGain() { const gain = {...node(), gain:param()}; this.gains.push(gain); return gain }
    createBuffer(_channels, length) { return {getChannelData:()=>new Float32Array(length)} }
    createBiquadFilter() { return this.filter = {...node(), frequency:param()} }
    createBufferSource() { return this.source = {...node(), starts:0, stops:0, start(){this.starts++}, stop(){this.stops++}} }
    async resume() { this.resumeCalls++; this.state = 'running' }
    async close() { this.state = 'closed' }
  }
  Object.defineProperty(globalThis, 'AudioContext', {configurable:true,value:MockContext})
  return { contexts, restore() { if(previous) Object.defineProperty(globalThis,'AudioContext',previous); else delete globalThis.AudioContext } }
}

test('repeated scenario restarts rebuild one audible graph with unchanged preferences', async () => {
  const mock = installAudioMock()
  try {
    for(let i=0;i<3;i++) {
      const player = new Atmosphere()
      assert.equal(await player.start(prefs,'opening'),true)
      const context=mock.contexts[i]
      assert.equal(context.source.starts,1)
      assert.equal(context.gains[0].gain.value,prefs.master)
      assert.equal(context.gains[1].gain.value,prefs.ambience*sceneProfile('opening').intensity)
      assert.equal(context.gains[2].gain.value,prefs.cues)
      player.apply(prefs,'ending')
      player.dispose()
      assert.equal(context.state,'closed')
      assert.equal(context.source.stops,1)
    }
    assert.equal(mock.contexts.length,3)
  } finally { mock.restore() }
})
test('explicit resume restores a suspended graph without duplicating its source', async () => {
  const mock=installAudioMock()
  const player=new Atmosphere()
  try {
    assert.equal(await player.start(prefs,'ending'),true)
    const context=mock.contexts[0]
    context.state='suspended'
    assert.equal(await player.start(prefs,'opening'),true)
    assert.equal(mock.contexts.length,1)
    assert.equal(context.resumeCalls,2)
    assert.equal(context.source.starts,1)
    assert.equal(context.filter.frequency.value,sceneProfile('opening').cutoff)
    assert.equal(player.isRunning(),true)
  } finally { player.dispose(); mock.restore() }
})
