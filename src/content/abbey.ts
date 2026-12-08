import type { World } from '../engine/world.ts'

export const abbey: World = {
  start: 'chapel',
  locations: [
    { id: 'chapel', title: 'Chapel', scene: 'loc-chapel', text: 'The solitary candle still burns beside the altar. The rope hangs motionless. The stone seems to hold the silence of the missing bell.' },
    { id: 'cloister', title: 'Cloister', scene: 'loc-cloister', text: 'An open arcade encloses a quiet square of grass. Beyond the arches, narrow passages lead toward the brothers’ places of study, prayer and work.' },
    { id: 'sacristy', title: 'Sacristy', scene: 'loc-sacristy', text: 'Linen, vessels and vestments lie in carefully ordered cupboards. You proceed with the permission entrusted to you, mindful of the sacred things kept here.' },
    { id: 'scriptorium', title: 'Scriptorium', scene: 'loc-scriptorium', text: 'Quills rest beside unfinished manuscripts. The faint smell of ink mingles with the chill of the stone. A register lies closed upon a writing desk.' },
    { id: 'infirmary', title: 'Infirmary', scene: 'loc-infirmary', text: 'A brazier warms the chamber. Bundles of dried herbs hang near the door, and a brother’s quiet cough breaks the stillness.' },
    { id: 'chapter-house', title: 'Chapter house', scene: 'loc-chapter-house', text: 'The brothers gather here for readings of the Rule and matters of common life. The abbot’s standing instruction permits a brother entrusted with inquiry to request access to the sacristy here.' },
    { id: 'bell-tower', title: 'Bell tower', scene: 'loc-bell-tower', text: 'The stairs are closed for now.' },
    { id: 'gate', title: 'Abbey gate', scene: 'loc-gate', text: 'The road to Oakhaven lies beyond the enclosure.' },
  ],
  passages: [
    { from: 'chapel', to: 'cloister', watches: 0 },
    { from: 'chapel', to: 'sacristy', watches: 0, restriction: 'The abbot’s permission is required.', permission: 'request-permission' },
    { from: 'chapel', to: 'bell-tower', watches: 0, restriction: 'The tower stairs are closed during this investigation.' },
    { from: 'cloister', to: 'scriptorium', watches: 0 },
    { from: 'cloister', to: 'infirmary', watches: 1 },
    { from: 'cloister', to: 'chapter-house', watches: 0 },
    { from: 'cloister', to: 'gate', watches: 0, restriction: 'Permission to leave the enclosure has not been granted.' },
  ],
}

export function sceneLocation(scene: string): string {
  if (scene === 'ending') return 'cloister'
  return abbey.locations.find(place => place.scene === scene || scene.startsWith(place.scene + '--'))?.id ?? 'chapel'
}
