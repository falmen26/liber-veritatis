import test from 'node:test'
import assert from 'node:assert/strict'
import { startGame, choose, availableChoices, validateStory } from '../src/engine/narrative.ts'
import { silentBell } from '../src/content/silentBell.ts'

test('all authored destinations exist', () => {
  assert.deepEqual(validateStory(silentBell), [])
})
test('prayer changes grace without mutating initial state', () => {
  const initial = startGame(silentBell)
  const next = choose(silentBell, initial, 'pray')
  assert.equal(next.scene, 'prayer')
  assert.equal(next.grace, 1)
  assert.equal(initial.grace, 0)
  assert.deepEqual(next.history, ['pray'])
})
test('investigation collects unique evidence and reaches the exploration checkpoint', () => {
  const next = choose(silentBell, startGame(silentBell), 'inspect')
  assert.deepEqual(next.evidence, ['torn-parchment'])
  assert.equal(choose(silentBell, next, 'inspect'), next)
  const end = choose(silentBell, next, 'leave')
  assert.equal(end.scene, 'ending')
  assert.ok(availableChoices(silentBell, end).some(choice => choice.id === 'travel-scriptorium'))
})
test('questioning permits leaving without evidence', () => {
  const next = choose(silentBell, startGame(silentBell), 'question')
  const end = choose(silentBell, next, 'leave')
  assert.equal(end.scene, 'ending')
  assert.deepEqual(end.evidence, [])
})
test('unknown choices do not alter state', () => {
  const initial = startGame(silentBell)
  assert.equal(choose(silentBell, initial, 'unknown'), initial)
})
test('missing targets are rejected and reported', () => {
  const story = {start:'a', scenes:{a:{title:'a',text:'a',choices:[{id:'bad',label:'bad',next:'missing'}]}}}
  const state = startGame(story)
  assert.equal(choose(story,state,'bad'),state)
  assert.equal(validateStory(story).length,1)
})
