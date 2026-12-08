import { advanceClock, clockAt, HOURS } from './clock.ts'
import type { CanonicalHour } from './clock.ts'
import { changeItem, itemQuantity } from './inventory.ts'
import type { ItemStack } from './inventory.ts'
import { beginInterior, recordAct, spiritualActs } from './interior.ts'
import type { InteriorState, SpiritualAct } from './interior.ts'

export type Condition = { kind: 'missingEvidence'; evidence: string } | { kind: 'atHour'; hour: CanonicalHour } | { kind: 'hasItem'; id: string; quantity: number } | { kind: 'hasDecision'; id: string } | { kind: 'missingDecision'; id: string } | { kind: 'atHours'; hours: readonly CanonicalHour[] } | { kind: 'all'; conditions: readonly Condition[] }
export type Effect = { kind: 'grace'; delta: number } | { kind: 'evidence'; evidence: string } | { kind: 'item'; id: string; delta: number } | { kind: 'interior'; act: SpiritualAct }
export type Choice = { id: string; label: string; next: string; condition?: Condition; timeCost?: number; effects?: readonly Effect[] }
export type Scene = { title: string; text: string; choices: readonly Choice[]; evidenceText?: { evidence: string; text: string } }
export type Story = { start: string; scenes: Readonly<Record<string, Scene>> }
export type GameState = { scene: string; elapsed: number; grace: number; evidence: readonly string[]; history: readonly string[]; inventory: readonly ItemStack[]; interior: InteriorState }

export function startGame(story: Story): GameState {
  if (!Object.hasOwn(story.scenes, story.start)) throw new Error('Invalid starting scene')
  return { scene: story.start, elapsed: 0, grace: 0, evidence: [], history: [], inventory: [], interior: beginInterior() }
}

function meets(condition: Condition, state: GameState): boolean {
  switch(condition.kind) {
    case 'missingEvidence': return !state.evidence.includes(condition.evidence)
    case 'atHour': return clockAt(state.elapsed).hour === condition.hour
    case 'atHours': return condition.hours.includes(clockAt(state.elapsed).hour)
    case 'hasDecision': return state.history.includes(condition.id)
    case 'missingDecision': return !state.history.includes(condition.id)
    case 'hasItem': return Number.isSafeInteger(condition.quantity) && condition.quantity > 0 && itemQuantity(state.inventory,condition.id) >= condition.quantity
    case 'all': return condition.conditions.every(part => meets(part,state))
  }
}
export function availableChoices(story: Story, state: GameState): readonly Choice[] {
  return (story.scenes[state.scene]?.choices ?? []).filter(choice => !choice.condition || meets(choice.condition,state))
}

export function choose(story: Story, state: GameState, choiceId: string): GameState {
  const choice = availableChoices(story, state).find(item => item.id === choiceId)
  if (!choice || !Object.hasOwn(story.scenes, choice.next)) return state
  let elapsed: number
  try { elapsed = advanceClock(state.elapsed, choice.timeCost ?? 0) }
  catch { return state }
  let inventory = [...state.inventory]
  let interior = state.interior
  let grace = state.grace
  const evidence = new Set(state.evidence)
  for (const effect of choice.effects ?? []) {
    if (effect.kind === 'grace') grace += effect.delta
    else if (effect.kind === 'evidence') evidence.add(effect.evidence)
    else if (effect.kind === 'interior') {
      const next = recordAct(interior, effect.act)
      if (!next) return state
      interior = next
    } else {
      const next = changeItem(inventory, effect.id, effect.delta)
      if (!next) return state
      inventory = next
    }
  }
  return { scene: choice.next, elapsed, grace, inventory, interior, evidence: [...evidence], history: [...state.history, choice.id] }
}

function validCondition(condition: Condition): boolean {
  switch(condition.kind) {
    case 'all': return condition.conditions.length > 0 && condition.conditions.every(validCondition)
    case 'atHours': return condition.hours.length > 0 && condition.hours.every(hour=>HOURS.includes(hour))
    case 'atHour': return HOURS.includes(condition.hour)
    case 'hasDecision': case 'missingDecision': return !!condition.id
    case 'hasItem': return !!condition.id && Number.isSafeInteger(condition.quantity) && condition.quantity > 0
    case 'missingEvidence': return !!condition.evidence
  }
}
export function validateStory(story: Story): string[] {
  const errors: string[] = []
  if (!Object.hasOwn(story.scenes, story.start)) errors.push('Missing starting scene')
  for (const [id, scene] of Object.entries(story.scenes)) {
    const ids = new Set<string>()
    for (const choice of scene.choices) {
      if (ids.has(choice.id)) errors.push(`Duplicate choice ${id}/${choice.id}`)
      ids.add(choice.id)
      if (choice.condition && !validCondition(choice.condition)) errors.push(`Invalid condition ${id}/${choice.id}`)
      for (const effect of choice.effects ?? []) if (effect.kind === 'item' && (!effect.id || !Number.isSafeInteger(effect.delta))) errors.push(`Invalid item effect ${id}/${choice.id}`)
      for (const effect of choice.effects ?? []) if (effect.kind === 'interior' && !spiritualActs.includes(effect.act)) errors.push(`Invalid interior effect ${id}/${choice.id}`)
      if (choice.timeCost !== undefined && (!Number.isSafeInteger(choice.timeCost) || choice.timeCost < 0)) errors.push(`Invalid time cost ${id}/${choice.id}`)
      if (!Object.hasOwn(story.scenes, choice.next)) errors.push(`Missing destination ${choice.next}`)
    }
  }
  return errors
}
