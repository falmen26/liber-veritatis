export const spiritualActs = ['devotion', 'prudence', 'temptation', 'resistance', 'consent', 'repentance'] as const
export type SpiritualAct = typeof spiritualActs[number]
export type InteriorState = { readonly acts: readonly SpiritualAct[]; readonly unresolved: boolean }

export function beginInterior(): InteriorState {
  return { acts: [], unresolved: false }
}

export function recordAct(state: InteriorState, act: SpiritualAct): InteriorState | null {
  if (!spiritualActs.includes(act)) return null
  return { acts: [...state.acts, act], unresolved: act === 'consent' ? true : act === 'repentance' ? false : state.unresolved }
}

export function reflection(state: InteriorState): string {
  if (state.unresolved) return 'An acknowledged matter calls for reflection and repair.'
  if (state.acts.includes('repentance')) return 'A resolve to turn again toward the good.'
  if (state.acts.includes('resistance')) return 'A temptation was resisted.'
  if (state.acts.includes('devotion')) return 'A moment of devotion has marked your vigil.'
  return 'Your vigil begins in uncertainty.'
}
