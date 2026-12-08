import test from 'node:test'
import assert from 'node:assert/strict'
import { characters } from '../src/content/characters.ts'
import { abbey, sceneLocation } from '../src/content/abbey.ts'
import { silentBell } from '../src/content/silentBell.ts'
import { HOURS, clockAt } from '../src/engine/clock.ts'
import { locationAt, presentCharacters, disposition, metCharacter, validateCharacters } from '../src/engine/persona.ts'
import { startGame, choose, availableChoices, validateStory } from '../src/engine/narrative.ts'
import { decodeSave } from '../src/engine/persistence.ts'

const play=(...ids)=>ids.reduce((state,id)=>{
  const next=choose(silentBell,state,id)
  assert.notEqual(next,state,'Expected available decision: '+id)
  return next
},startGame(silentBell))
const options=state=>availableChoices(silentBell,state).map(c=>c.id)
const character=id=>characters.find(c=>c.id===id)

test('all five active residents have complete valid schedules; patron is offsite',()=>{
  const accessible=abbey.locations.filter(p=>!['bell-tower','gate'].includes(p.id)).map(p=>p.id)
  assert.deepEqual(validateCharacters(characters,accessible),[])
  assert.equal(characters.filter(c=>HOURS.some(h=>c.schedule[h]!==null)).length,5)
  assert.ok(HOURS.every(h=>character('alaric').schedule[h]===null))
  assert.deepEqual(validateStory(silentBell),[])
})
test('routines change by watch and repeat across days',()=>{
  const edmund=character('edmund')
  assert.equal(locationAt(edmund,0),'chapel')
  assert.equal(locationAt(edmund,2),'scriptorium')
  assert.equal(locationAt(edmund,4),'cloister')
  assert.equal(locationAt(edmund,10),'scriptorium')
  assert.ok(presentCharacters(characters,'scriptorium',2).some(c=>c.id==='edmund'))
  assert.ok(!presentCharacters(characters,'scriptorium',4).some(c=>c.id==='edmund'))
})
test('all five named residents have reachable conversations',()=>{
  const routes=[
    ['question','leave','travel-chapter-house','talk-anselm'],
    ['question','leave','travel-chapter-house','request-permission','travel-cloister','travel-chapel','travel-sacristy','talk-matthias'],
    ['question','leave','travel-scriptorium','talk-edmund'],
    ['question','leave','talk-thomas'],
    ['question','leave','travel-infirmary','talk-gabriel'],
  ]
  for(const ids of routes) {
    const state=play(...ids)
    const id=ids.at(-1).slice(5)
    assert.equal(silentBell.scenes[state.scene].title,character(id).name)
    assert.equal(metCharacter(id,state.history),true)
    const returned=choose(silentBell,state,'return-conversation')
    assert.notEqual(returned,state)
    assert.equal(sceneLocation(returned.scene),sceneLocation(state.scene))
    assert.equal(returned.elapsed,state.elapsed)
  }
})
test('an absent character cannot be approached, and a missed watch can be recovered',()=>{
  const state=play('question','leave','travel-scriptorium','wait-watch','wait-watch')
  assert.equal(clockAt(state.elapsed).hour,'Sext')
  assert.equal(choose(silentBell,state,'talk-edmund'),state)
  const next=choose(silentBell,state,'wait-watch')
  assert.equal(clockAt(next.elapsed).hour,'None')
  assert.ok(options(next).includes('talk-edmund'))
})
test('a conversation consumes one watch and cannot be repeated at another location',()=>{
  const initial=play('question','leave','travel-scriptorium')
  const conversation=choose(silentBell,initial,'talk-edmund')
  assert.equal(conversation.elapsed,initial.elapsed+1)
  assert.equal(initial.history.includes('talk-edmund'),false)
  const next=choose(silentBell,conversation,'return-conversation')
  assert.ok(!options(next).includes('talk-edmund'))
  const cloister=play('question','leave','travel-scriptorium','talk-edmund','return-conversation','wait-watch','travel-cloister')
  assert.equal(clockAt(cloister.elapsed).hour,'Sext')
  assert.equal(choose(silentBell,cloister,'talk-edmund'),cloister)
})
test('unsupported accusation changes Matthias dialogue without revealing private knowledge',()=>{
  const state=play('question','accuse','leave','travel-chapter-house','request-permission','travel-cloister')
  assert.equal(disposition('matthias',state.history),'guarded')
  assert.ok(options(state).includes('talk-matthias--guarded'))
  assert.ok(!options(state).includes('talk-matthias'))
  const next=choose(silentBell,state,'talk-matthias--guarded')
  assert.match(silentBell.scenes[next.scene].text,/without proof/)
  assert.deepEqual(next.evidence,state.evidence)
})
test('apology changes observed response without erasing history',()=>{
  const state=play('question','accuse','retract','leave')
  assert.equal(disposition('matthias',state.history),'reconciliation')
  assert.ok(options(state).includes('talk-matthias--reconciliation'))
  const next=choose(silentBell,state,'talk-matthias--reconciliation')
  assert.match(silentBell.scenes[next.scene].text,/apology/)
  assert.ok(next.history.includes('accuse'))
  assert.ok(next.history.includes('retract'))
})
test('character knowledge, beliefs and relationships remain separate authored metadata',()=>{
  const matthias=character('matthias')
  assert.notDeepEqual(matthias.knowledge,matthias.beliefs)
  assert.ok(matthias.privateGoal)
  assert.ok(matthias.relationships.anselm)
  const fresh=startGame(silentBell)
  assert.equal(metCharacter('matthias',fresh.history),false)
  assert.equal(disposition('matthias',fresh.history),'ordinary')
})
test('legacy and new histories replay, including a save inside a conversation',()=>{
  const legacy=decodeSave(silentBell,JSON.stringify({version:1,history:['pray','inspect','leave']}))
  assert.equal(legacy.elapsed,4)
  assert.deepEqual(legacy.evidence,['torn-parchment'])
  const state=play('question','leave','travel-scriptorium','talk-edmund')
  assert.deepEqual(decodeSave(silentBell,JSON.stringify({version:1,history:state.history})),state)
  assert.equal(sceneLocation(state.scene),'scriptorium')
  assert.equal(metCharacter('edmund',state.history),true)
})
test('waiting rolls time forward without moving or granting evidence',()=>{
  const state=play('question','leave','wait-watch','wait-watch','wait-watch','wait-watch','wait-watch','wait-watch')
  assert.equal(clockAt(state.elapsed).day,2)
  assert.equal(sceneLocation(state.scene),'cloister')
  assert.deepEqual(state.evidence,[])
})
