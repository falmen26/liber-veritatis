import test from 'node:test'
import assert from 'node:assert/strict'
import { beginInterior, recordAct, reflection } from '../src/engine/interior.ts'
import { startGame, choose, availableChoices, validateStory } from '../src/engine/narrative.ts'
import { silentBell } from '../src/content/silentBell.ts'
import { decodeSave } from '../src/engine/persistence.ts'

test('new game begins without recorded acts or unresolved wrongdoing', () => {
  assert.deepEqual(startGame(silentBell).interior, {acts:[],unresolved:false})
})
test('prayer records devotion without changing prior interior state', () => {
  const initial=startGame(silentBell)
  const next=choose(silentBell,initial,'pray')
  assert.deepEqual(next.interior.acts,['devotion'])
  assert.deepEqual(initial.interior.acts,[])
})
test('temptation alone is distinct from consent', () => {
  const tempted=recordAct(beginInterior(),'temptation')
  assert.equal(tempted.unresolved,false)
  assert.equal(recordAct(tempted,'resistance').unresolved,false)
  assert.equal(recordAct(tempted,'consent').unresolved,true)
})
test('repentance records resolve without erasing the past', () => {
  const state=recordAct(recordAct(beginInterior(),'consent'),'repentance')
  assert.equal(state.unresolved,false)
  assert.deepEqual(state.acts,['consent','repentance'])
  assert.match(reflection(state),/resolve/)
})
test('existing saves restore devotion and preserve time', () => {
  const state=decodeSave(silentBell,JSON.stringify({version:1,history:['pray','inspect','leave']}))
  assert.deepEqual(state.interior.acts,['devotion'])
  assert.equal(state.elapsed,4)
  assert.equal(state.inventory.length,1)
})
test('sacristan encounter offers distinct moral responses', () => {
  const questioned=choose(silentBell,startGame(silentBell),'question')
  assert.ok(availableChoices(silentBell,questioned).some(c=>c.id==='accuse'))
  const accused=choose(silentBell,questioned,'accuse')
  assert.equal(accused.interior.unresolved,true)
  const repent=choose(silentBell,accused,'retract')
  assert.equal(repent.interior.unresolved,false)
  assert.deepEqual(repent.interior.acts,['temptation','consent','repentance'])
  assert.deepEqual(validateStory(silentBell),[])
})
test('invalid interior effect rejects whole decision', () => {
  const story={start:'a',scenes:{a:{title:'a',text:'a',choices:[{id:'bad',label:'bad',next:'a',timeCost:1,effects:[{kind:'interior',act:'unknown'}]}]}}}
  const initial=startGame(story)
  assert.equal(choose(story,initial,'bad'),initial)
  assert.equal(validateStory(story).length,1)
})
