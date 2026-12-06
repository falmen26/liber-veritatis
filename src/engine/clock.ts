export const HOURS = ['Matins', 'Lauds', 'Prime', 'Terce', 'Sext', 'None', 'Vespers', 'Compline'] as const
export type CanonicalHour = typeof HOURS[number]

export function clockAt(elapsed: number) {
  if (!Number.isSafeInteger(elapsed) || elapsed < 0) throw new RangeError('Invalid elapsed time')
  const index = elapsed % HOURS.length
  return { day: Math.floor(elapsed / HOURS.length) + 1, hour: HOURS[index], index }
}
export function advanceClock(elapsed: number, cost: number): number {
  if (!Number.isSafeInteger(cost) || cost < 0) throw new RangeError('Invalid time cost')
  const next = elapsed + cost
  clockAt(next)
  return next
}
