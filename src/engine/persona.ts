import { clockAt, HOURS } from './clock.ts'
import type { CanonicalHour } from './clock.ts'
import type { Choice, Condition, Scene } from './narrative.ts'

export type Character = {
  id: string; name: string; role: string; publicGoal: string;
  privateGoal: string; knowledge: readonly string[]; beliefs: readonly string[];
  relationships: Readonly<Record<string,string>>;
  schedule: Readonly<Record<CanonicalHour,string | null>>;
  greeting: string;
}

export function locationAt(character: Character, elapsed: number): string | null {
  return character.schedule[clockAt(elapsed).hour]
}
export function presentCharacters(characters: readonly Character[], location: string, elapsed: number): Character[] {
  return characters.filter(character => locationAt(character,elapsed) === location)
}
export function disposition(id: string, history: readonly string[]): 'guarded' | 'reconciliation' | 'ordinary' {
  if (id !== 'matthias') return 'ordinary'
  const accusation = history.lastIndexOf('accuse')
  const retraction = history.lastIndexOf('retract')
  return accusation < 0 ? 'ordinary' : retraction > accusation ? 'reconciliation' : 'guarded'
}
export function metCharacter(id: string, history: readonly string[]): boolean {
  return history.some(decision => decision === 'talk-'+id || decision.startsWith('talk-'+id+'--')) ||
    (id === 'matthias' && history.includes('question')) ||
    (id === 'anselm' && history.includes('request-permission'))
}
export function response(character: Character, relation: ReturnType<typeof disposition>): string {
  if (character.id === 'matthias' && relation === 'guarded') return 'Brother Matthias draws back. “You have already spoken against me without proof. I would rather not speak of the matter now.”'
  if (character.id === 'matthias' && relation === 'reconciliation') return 'Brother Matthias inclines his head. “I heard your apology, brother. Let us proceed with care.” He still hesitates to speak of the bell.'
  return character.greeting
}

const variants = ['ordinary','guarded','reconciliation'] as const
function variantsFor(character: Character) {
  return character.id === 'matthias' ? variants : ['ordinary'] as const
}
function talkId(character: Character, variant: typeof variants[number]) {
  return 'talk-'+character.id+(variant === 'ordinary' ? '' : '--'+variant)
}
function relationCondition(variant: typeof variants[number]): Condition {
  if (variant === 'guarded') return {kind:'all',conditions:[{kind:'hasDecision',id:'accuse'},{kind:'missingDecision',id:'retract'}]}
  if (variant === 'reconciliation') return {kind:'hasDecision',id:'retract'}
  return {kind:'missingDecision',id:'accuse'}
}
export function encounterChoices(characters: readonly Character[], location: string): Choice[] {
  return characters.flatMap(character => {
    const hours = HOURS.filter(hour => character.schedule[hour] === location)
    if (!hours.length) return []
    return variantsFor(character).map(variant => {
      const id = talkId(character,variant)
      const conditions: Condition[] = [
        {kind:'atHours',hours},
        ...variantsFor(character).map(v => ({kind:'missingDecision' as const,id:talkId(character,v)})),
      ]
      if (character.id === 'matthias') conditions.push(relationCondition(variant))
      return {id,label:'Speak with '+character.name,next:'loc-'+location+'--'+id,timeCost:1,condition:{kind:'all' as const,conditions}}
    })
  })
}
export function encounterScenes(characters: readonly Character[], location: string, returnScene: string): Record<string,Scene> {
  const scenes: Record<string,Scene> = {}
  for (const character of characters) {
    if (!HOURS.some(hour => character.schedule[hour] === location)) continue
    for (const variant of variantsFor(character)) {
      const id = talkId(character,variant)
      scenes['loc-'+location+'--'+id] = {
        title:character.name, text:response(character,variant),
        choices:[{id:'return-conversation',label:'Conclude the conversation',next:returnScene,timeCost:0}],
      }
    }
  }
  return scenes
}
export function validateCharacters(characters: readonly Character[], accessible: readonly string[]): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  for (const c of characters) {
    if (!c.id || ids.has(c.id)) errors.push('Invalid character ID: '+c.id)
    ids.add(c.id)
    for (const hour of HOURS) {
      const place = c.schedule[hour]
      if (place !== null && !accessible.includes(place)) errors.push('Invalid schedule: '+c.id+'/'+hour)
    }
  }
  return errors
}
