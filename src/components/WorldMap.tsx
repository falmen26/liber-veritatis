import { routesFrom, visitedLocations } from '../engine/world.ts'
import { abbey, sceneLocation } from '../content/abbey.ts'
import type { GameState } from '../engine/narrative.ts'

export default function WorldMap({ state }: { state: GameState }) {
  const current = sceneLocation(state.scene)
  const visited = visitedLocations(abbey, state.history)
  const routes = routesFrom(abbey, current, state.history)
  const known = new Set([...visited, ...visited.flatMap(id => routesFrom(abbey,id,state.history).map(route=>route.destination.id))])
  return (
    <section className="world-map" aria-label="Abbey exploration">
      <h3>Abbey of Saint Michael</h3>
      <p>Current location: <strong>{abbey.locations.find(place=>place.id===current)?.title}</strong></p>
      <h4>Known places</h4>
      <ul>{abbey.locations.filter(place=>known.has(place.id)).map(place=><li key={place.id} aria-current={place.id===current?'location':undefined}>{place.title} <small>{place.id===current?'Here':visited.includes(place.id)?'Visited':'Unvisited'}</small></li>)}</ul>
      <h4>Adjacent passages</h4>
      <ul>{routes.map(route=><li key={route.destination.id}>{route.destination.title} <small>{route.locked?route.reason:route.watches?'+1 watch':'No time cost'}</small></li>)}</ul>
      <p className="map-note">Choose a passage in the narrative when it becomes available. Reading this map does not advance time.</p>
    </section>
  )
}
