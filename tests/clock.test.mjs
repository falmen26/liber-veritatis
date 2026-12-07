import test from 'node:test'
import assert from 'node:assert/strict'
import { clockAt, advanceClock, HOURS } from '../src/engine/clock.ts'
import { startGame, choose, availableChoices, validateStory } from '../src/engine/narrative.ts'
import { silentBell } from '../src/content/silentBell.ts'
import { decodeSave } from '../src/engine/persistence.ts'

test('all eight hours occur in order and roll over to day two', () => {
  assert.deepEqual(HOURS.map((_, i) => clockAt(i).hour), [...HOURS])
  assert.deepEqual(clockAt(8), { day: 2, hour: 'Matins', index: 0 })
  assert.equal(advanceClock(7, 2), 9)
})
test('invalid time costs are rejected', () => {
  for (const cost of [-1, 0.5, Infinity, NaN]) assert.throws(() => advanceClock(0, cost))
})
test('decisions advance time without mutating previous state', () => {
  const initial = startGame(silentBell)
  const next = choose(silentBell, initial, 'pray')
  assert.equal(initial.elapsed, 0)
  assert.equal(clockAt(next.elapsed).hour, 'Lauds')
  assert.equal(choose(silentBell, next, 'invalid'), next)
})
test('old history saves reconstruct elapsed time', () => {
  const restored = decodeSave(silentBell, JSON.stringify({ version: 1, history: ['pray', 'inspect', 'leave'] }))
  assert.equal(restored.elapsed, 4)
  assert.equal(clockAt(restored.elapsed).hour, 'Sext')
  assert.equal(restored.grace, 1)
  assert.deepEqual(restored.evidence, ['torn-parchment'])
})
test('hour conditions gate choices and invalid costs are reported', () => {
  const story = { start: 'a', scenes: { a: { title: 'a', text: 'a', choices: [{id:'wait',label:'Wait',next:'a',timeCost:1},{id:'dawn',label:'Dawn',next:'a',condition:{kind:'atHour',hour:'Lauds'},timeCost:0}] } } }
  const initial = startGame(story)
  assert.deepEqual(availableChoices(story,initial).map(c=>c.id), ['wait'])
  const next = choose(story,initial,'wait')
  assert.deepEqual(availableChoices(story,next).map(c=>c.id), ['wait','dawn'])
  assert.equal(choose(story,next,'dawn').elapsed,1)
  story.scenes.a.choices[0].timeCost = -1
  assert.equal(validateStory(story).length,1)
  assert.equal(choose(story,next,'wait'),next)
})
