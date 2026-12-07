import test from 'node:test'
import assert from 'node:assert/strict'
import { codexEntries } from '../src/content/codex.ts'
import { unlockedEntries, searchCodex } from '../src/engine/codex.ts'
import { startGame, choose } from '../src/engine/narrative.ts'
import { silentBell } from '../src/content/silentBell.ts'
import { decodeSave } from '../src/engine/persistence.ts'
const ids = state => unlockedEntries(codexEntries, state).map(entry => entry.id)

test('new game reveals only initial entries', () => {
  assert.deepEqual(ids(startGame(silentBell)), ['chapel','hours'])
})
test('prayer unlocks tradition and questioning unlocks person without spoilers', () => {
  const start = startGame(silentBell)
  assert.deepEqual(ids(choose(silentBell,start,'pray')), ['chapel','hours','prayer'])
  assert.deepEqual(ids(choose(silentBell,start,'question')), ['chapel','hours','sacristan'])
})
test('evidence unlocks discovery exactly once', () => {
  const state = choose(silentBell,startGame(silentBell),'inspect')
  assert.deepEqual(ids(state), ['chapel','hours','parchment'])
  assert.deepEqual(ids(choose(silentBell,state,'leave')),ids(state))
})
test('search only returns unlocked entries and respects category', () => {
  const state = startGame(silentBell)
  const entries = unlockedEntries(codexEntries,state)
  assert.equal(searchCodex(entries,'wax').length,0)
  assert.equal(searchCodex(entries,'  CANONICAL   hours ','Traditions')[0].id,'hours')
  assert.equal(searchCodex(entries,'','People').length,0)
  assert.equal(state.elapsed,0)
})
test('existing saves reconstruct codex discoveries without consuming time', () => {
  const state = decodeSave(silentBell,JSON.stringify({version:1,history:['question','inspect','leave']}))
  assert.deepEqual(ids(state),['chapel','hours','sacristan','parchment'])
  assert.equal(state.elapsed,4)
  assert.deepEqual(ids(startGame(silentBell)),['chapel','hours'])
})
test('authored entries have unique identifiers and valid unlock references', () => {
  assert.equal(new Set(codexEntries.map(entry=>entry.id)).size,codexEntries.length)
  const choices = Object.values(silentBell.scenes).flatMap(scene=>scene.choices)
  for (const entry of codexEntries) {
    if (entry.unlock.kind === 'decision') assert.ok(choices.some(choice=>choice.id===entry.unlock.id))
    if (entry.unlock.kind === 'evidence') assert.ok(choices.some(choice=>choice.effects?.some(effect=>effect.kind==='evidence' && effect.evidence===entry.unlock.id)))
  }
})
