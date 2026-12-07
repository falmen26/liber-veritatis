import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultAudio, normalizeAudio, readAudio, writeAudio, sceneAmbience, sceneProfile, transitionCue } from '../src/engine/audioPreferences.ts'

test('audio defaults to opt-in and moderate independent volumes', () => {
  assert.deepEqual(normalizeAudio(null),defaultAudio)
  assert.equal(defaultAudio.enabled,false)
})
test('preferences clamp invalid and out-of-range values', () => {
  assert.deepEqual(normalizeAudio({enabled:'yes',master:4,ambience:-1,cues:NaN}),{enabled:false,master:1,ambience:0,cues:defaultAudio.cues})
})
test('preferences round trip independently from game saves', () => {
  const data=new Map()
  const storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
  const prefs={enabled:true,master:0.2,ambience:0.7,cues:0}
  assert.equal(writeAudio(prefs,storage),true)
  assert.deepEqual(readAudio(storage),prefs)
})
test('unavailable or corrupt storage is safe', () => {
  assert.deepEqual(readAudio({getItem:()=>'{'}),defaultAudio)
  const storage={getItem:()=>{throw Error()},setItem:()=>{throw Error()}}
  assert.deepEqual(readAudio(storage),defaultAudio)
  assert.equal(writeAudio(defaultAudio,storage),false)
})
test('scene ambience varies and remains bounded', () => {
  assert.ok(sceneAmbience('ending')>sceneAmbience('prayer'))
  for(const scene of ['opening','prayer','ending','accusation','unknown']) assert.ok(sceneAmbience(scene)>=0&&sceneAmbience(scene)<=1)
})
test('discovery cue plays only on forward discovery transition', () => {
  assert.equal(transitionCue({scene:'opening',elapsed:0},{scene:'inspect',elapsed:2}),'discovery')
  assert.equal(transitionCue({scene:'inspect',elapsed:2},{scene:'inspect',elapsed:2}),null)
  assert.equal(transitionCue({scene:'inspect',elapsed:2},{scene:'opening',elapsed:0}),null)
})
test('canonical hour tolls remain silent in the Silent Bell', () => {
  assert.equal(transitionCue({scene:'opening',elapsed:0},{scene:'prayer',elapsed:1}),null)
})

test('prayer, discovery and ending have distinctly different timbre and gain', () => {
  const prayer=sceneProfile('prayer'), opening=sceneProfile('opening'), inspect=sceneProfile('inspect')
  assert.ok(prayer.intensity<opening.intensity && opening.intensity<inspect.intensity)
  assert.ok(prayer.cutoff<opening.cutoff && opening.cutoff<inspect.cutoff)
  assert.ok(sceneProfile('ending').intensity>inspect.intensity)
})
test('browser-default storage survives a fresh preference read', () => {
  const data=new Map()
  const previous=Object.getOwnPropertyDescriptor(globalThis,'window')
  Object.defineProperty(globalThis,'window',{configurable:true,value:{localStorage:{getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}}})
  try {
    const prefs={enabled:true,master:0.67,ambience:0.81,cues:0.22}
    assert.equal(writeAudio(prefs),true)
    assert.deepEqual(readAudio(),prefs)
    assert.equal(writeAudio({...prefs,enabled:false}),true)
    assert.deepEqual(readAudio(),{...prefs,enabled:false})
  } finally { if(previous) Object.defineProperty(globalThis,'window',previous); else delete globalThis.window }
})
