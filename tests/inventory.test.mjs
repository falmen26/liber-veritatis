import test from 'node:test'
import assert from 'node:assert/strict'
import { changeItem, itemQuantity } from '../src/engine/inventory.ts'
import { startGame, choose, availableChoices, validateStory } from '../src/engine/narrative.ts'
import { silentBell } from '../src/content/silentBell.ts'
import { decodeSave } from '../src/engine/persistence.ts'
import { itemDefinitions } from '../src/content/items.ts'

test('new game begins with empty inventory', () => {
  assert.deepEqual(startGame(silentBell).inventory, [])
})
test('investigation grants physical parchment and evidence without mutating prior state', () => {
  const initial = startGame(silentBell)
  const next = choose(silentBell, initial, 'inspect')
  assert.deepEqual(initial.inventory, [])
  assert.equal(itemQuantity(next.inventory, 'torn-parchment'), 1)
  assert.deepEqual(next.evidence, ['torn-parchment'])
  assert.equal(choose(silentBell,next,'inspect'),next)
})
test('stacking and removal preserve input and reject invalid quantities', () => {
  const initial = [{id:'a',quantity:1}]
  const next = changeItem(initial,'a',2)
  assert.equal(itemQuantity(next,'a'),3)
  assert.deepEqual(initial,[{id:'a',quantity:1}])
  assert.deepEqual(changeItem(next,'a',-3),[])
  for (const delta of [-2,0.5,Infinity]) assert.equal(changeItem(initial,'a',delta),null)
})
test('item-gated choice consumes physical item but preserves evidence', () => {
  const story = {start:'a',scenes:{a:{title:'a',text:'a',choices:[
    {id:'collect',label:'Collect',next:'a',effects:[{kind:'evidence',evidence:'a'},{kind:'item',id:'a',delta:1}]},
    {id:'give',label:'Give',next:'a',condition:{kind:'hasItem',id:'a',quantity:1},effects:[{kind:'item',id:'a',delta:-1}]}
  ]}}}
  const initial=startGame(story)
  assert.deepEqual(availableChoices(story,initial).map(c=>c.id),['collect'])
  const held=choose(story,initial,'collect')
  assert.deepEqual(availableChoices(story,held).map(c=>c.id),['collect','give'])
  const given=choose(story,held,'give')
  assert.deepEqual(given.inventory,[])
  assert.deepEqual(given.evidence,['a'])
})
test('invalid item effects reject the entire transition', () => {
  const story={start:'a',scenes:{a:{title:'a',text:'a',choices:[{id:'bad',label:'bad',next:'a',timeCost:1,effects:[{kind:'grace',delta:1},{kind:'item',id:'a',delta:-1}]}]}}}
  const initial=startGame(story)
  assert.equal(choose(story,initial,'bad'),initial)
  story.scenes.a.choices[0].effects[1].delta=0.5
  assert.equal(validateStory(story).length,1)
})
test('old saves restore physical items, time and evidence', () => {
  const state=decodeSave(silentBell,JSON.stringify({version:1,history:['pray','inspect','leave']}))
  assert.equal(itemQuantity(state.inventory,'torn-parchment'),1)
  assert.equal(state.elapsed,4)
  assert.equal(state.grace,1)
  assert.deepEqual(state.evidence,['torn-parchment'])
})
test('authored item effects reference unique known definitions', () => {
  const ids=itemDefinitions.map(item=>item.id)
  assert.equal(new Set(ids).size,ids.length)
  for(const scene of Object.values(silentBell.scenes)) for(const choice of scene.choices) for(const effect of choice.effects ?? []) {
    if(effect.kind==='item') assert.ok(ids.includes(effect.id))
  }
})
