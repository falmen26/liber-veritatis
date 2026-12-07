import test from 'node:test'
import assert from 'node:assert/strict'
import { silentBell } from '../src/content/silentBell.ts'
import { startGame, choose } from '../src/engine/narrative.ts'
import { decodeSave, readSave, writeSave } from '../src/engine/persistence.ts'

test('save restores scene, Grace, evidence and history', () => {
  const state = choose(silentBell, choose(silentBell, startGame(silentBell), 'pray'), 'inspect')
  let raw = null
  const storage = { getItem: () => raw, setItem: (_key, value) => { raw = value } }
  assert.equal(writeSave(state, storage), true)
  assert.deepEqual(readSave(silentBell, storage), state)
})
test('missing, invalid and incompatible saves are rejected', () => {
  for (const raw of [null, '{', '{}', '{"version":2,"history":[]}', '{"version":1,"history":[4]}', '{"version":1,"history":["leave"]}']) {
    assert.equal(decodeSave(silentBell, raw), null)
  }
})
test('unavailable storage does not crash the game', () => {
  const storage = { getItem: () => { throw Error('blocked') }, setItem: () => { throw Error('blocked') } }
  assert.equal(readSave(silentBell, storage), null)
  assert.equal(writeSave(startGame(silentBell), storage), false)
})
test('completed scenario survives reload', () => {
  const state = choose(silentBell, choose(silentBell, startGame(silentBell), 'question'), 'leave')
  assert.deepEqual(decodeSave(silentBell, JSON.stringify({version:1,history:state.history})), state)
})
