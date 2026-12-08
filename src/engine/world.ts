import type { Choice } from './narrative.ts'

export type Location = { id: string; title: string; text: string; scene: string }
export type Passage = { from: string; to: string; watches: number; restriction?: string; permission?: string }
export type World = { start: string; locations: readonly Location[]; passages: readonly Passage[] }
export type Route = { destination: Location; watches: number; locked: boolean; reason?: string }

export function routesFrom(world: World, location: string, history: readonly string[]): Route[] {
  if (!world.locations.some(place => place.id === location)) return []
  return world.passages.flatMap(passage => {
    if (passage.from !== location && passage.to !== location) return []
    const destination = world.locations.find(place => place.id === (passage.from === location ? passage.to : passage.from))
    if (!destination) return []
    const locked = !!passage.restriction && (!passage.permission || !history.includes(passage.permission))
    return [{ destination, watches: passage.watches, locked, reason: locked ? passage.restriction : undefined }]
  })
}

export function travelChoices(world: World, location: string): Choice[] {
  return routesFrom(world, location, []).flatMap(route => {
    const passage = world.passages.find(p => (p.from === location && p.to === route.destination.id) || (p.to === location && p.from === route.destination.id))
    if (route.locked && !passage?.permission) return []
    return [{ id: 'travel-' + route.destination.id, label: 'Go to ' + route.destination.title, next: route.destination.scene, timeCost: route.watches, ...(route.locked && passage?.permission ? { condition: { kind: 'hasDecision' as const, id: passage.permission } } : {}) }]
  })
}

export function visitedLocations(world: World, history: readonly string[]): string[] {
  const visited = new Set([world.start])
  for (const decision of history) {
    if (decision === 'leave' && world.locations.some(place => place.id === 'cloister')) visited.add('cloister')
    if (decision.startsWith('travel-')) {
      const id = decision.slice(7)
      if (world.locations.some(place => place.id === id)) visited.add(id)
    }
  }
  return [...visited]
}

export function validateWorld(world: World): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  const scenes = new Set<string>()
  for (const place of world.locations) {
    if (!place.id || !place.scene || ids.has(place.id) || scenes.has(place.scene)) errors.push('Invalid or duplicate location: ' + place.id)
    ids.add(place.id)
    scenes.add(place.scene)
  }
  if (!ids.has(world.start)) errors.push('Missing starting location')
  const pairs = new Set<string>()
  for (const p of world.passages) {
    const key = [p.from, p.to].sort().join(':')
    if (!ids.has(p.from) || !ids.has(p.to) || p.from === p.to || pairs.has(key)) errors.push('Invalid or duplicate passage: ' + key)
    pairs.add(key)
    if (!Number.isSafeInteger(p.watches) || p.watches < 0) errors.push('Invalid travel cost: ' + key)
    if (p.permission && !p.restriction) errors.push('Permission without restriction: ' + key)
  }
  return errors
}
