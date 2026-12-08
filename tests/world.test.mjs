import test from 'node:test'
import assert from 'node:assert/strict'
import { abbey, sceneLocation } from '../src/content/abbey.ts'
import { routesFrom, visitedLocations, validateWorld } from '../src/engine/world.ts'
import { startGame, choose, availableChoices, validateStory } from '../src/engine/narrative.ts'
import { silentBell } from '../src/content/silentBell.ts'
import { decodeSave } from '../src/engine/persistence.ts'

const play=(...history)=>history.reduce((state,id)=>{
  const next=choose(silentBell,state,id)
  assert.notEqual(next,state,'Expected valid decision: '+id)
  return next
},startGame(silentBell))
test('abbey graph and all generated narrative destinations are valid',()=>{
  assert.deepEqual(validateWorld(abbey),[])
  assert.deepEqual(validateStory(silentBell),[])
})
test('all six accessible places can be visited and all return routes work',()=>{
  const state=play('inspect','leave','travel-scriptorium','travel-cloister','travel-infirmary','travel-cloister','travel-chapter-house','request-permission','travel-cloister','travel-chapel','travel-sacristy','travel-chapel')
  assert.equal(sceneLocation(state.scene),'chapel')
  assert.equal(visitedLocations(abbey,state.history).length,6)
  assert.equal(state.inventory[0].id,'torn-parchment')
})
test('restricted routes display reasons and reject unauthorized travel',()=>{
  const state=play('question','leave','travel-chapel')
  assert.ok(routesFrom(abbey,'chapel',state.history).find(r=>r.destination.id==='sacristy').locked)
  assert.equal(choose(silentBell,state,'travel-sacristy'),state)
  assert.equal(choose(silentBell,state,'travel-bell-tower'),state)
  const cloister=play('question','leave')
  assert.equal(choose(silentBell,cloister,'travel-gate'),cloister)
})
test('permission unlocks sacristy exactly once and does not unlock tower',()=>{
  const state=play('question','leave','travel-chapter-house','request-permission')
  assert.ok(!availableChoices(silentBell,state).some(c=>c.id==='request-permission'))
  const chapel=choose(silentBell,choose(silentBell,state,'travel-cloister'),'travel-chapel')
  assert.ok(availableChoices(silentBell,chapel).some(c=>c.id==='travel-sacristy'))
  assert.equal(choose(silentBell,chapel,'travel-bell-tower'),chapel)
})
test('short walks cost zero and longer infirmary passage costs one watch each way',()=>{
  const state=play('pray','leave')
  const study=choose(silentBell,state,'travel-scriptorium')
  assert.equal(study.elapsed,state.elapsed)
  const infirmary=play('pray','leave','travel-infirmary')
  assert.equal(infirmary.elapsed,state.elapsed+1)
  assert.equal(choose(silentBell,infirmary,'travel-cloister').elapsed,state.elapsed+2)
})
test('legacy saves retain time, conscience and evidence at the exploration checkpoint',()=>{
  const state=decodeSave(silentBell,JSON.stringify({version:1,history:['pray','inspect','leave']}))
  assert.equal(state.elapsed,4)
  assert.equal(sceneLocation(state.scene),'cloister')
  assert.deepEqual(state.interior.acts,['devotion'])
  assert.deepEqual(state.evidence,['torn-parchment'])
  assert.deepEqual(visitedLocations(abbey,state.history),['chapel','cloister'])
})
test('exploration save replay restores discovery, permission and location',()=>{
  const state=play('question','leave','travel-chapter-house','request-permission','travel-cloister','travel-chapel','travel-sacristy')
  assert.deepEqual(decodeSave(silentBell,JSON.stringify({version:1,history:state.history})),state)
  assert.equal(sceneLocation(state.scene),'sacristy')
})
test('returning to chapel can recover missed parchment but never duplicates it',()=>{
  const state=play('question','leave','travel-chapel','inspect','leave','travel-chapel')
  assert.equal(state.inventory[0].quantity,1)
  assert.equal(choose(silentBell,state,'inspect'),state)
})
test('unknown, duplicate and invalid graph passages are detected',()=>{
  const malformed={...abbey,passages:[...abbey.passages,{from:'chapel',to:'nowhere',watches:-1},{from:'cloister',to:'chapel',watches:0}]}
  assert.equal(validateWorld(malformed).length,3)
})
