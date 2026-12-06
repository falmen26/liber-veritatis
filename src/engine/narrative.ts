export type Condition = { kind: 'missingEvidence'; evidence: string }
export type Effect = { kind: 'grace'; delta: number } | { kind: 'evidence'; evidence: string }
export type Choice = { id: string; label: string; next: string; condition?: Condition; effects?: readonly Effect[] }
export type Scene = { title: string; text: string; choices: readonly Choice[]; evidenceText?: { evidence: string; text: string } }
export type Story = { start: string; scenes: Readonly<Record<string, Scene>> }
export type GameState = { scene: string; grace: number; evidence: readonly string[]; history: readonly string[] }

export function startGame(story: Story): GameState {
  if (!Object.hasOwn(story.scenes, story.start)) throw new Error('Invalid starting scene')
  return { scene: story.start, grace: 0, evidence: [], history: [] }
}

export function availableChoices(story: Story, state: GameState): readonly Choice[] {
  return (story.scenes[state.scene]?.choices ?? []).filter(choice =>
    !choice.condition || !state.evidence.includes(choice.condition.evidence))
}

export function choose(story: Story, state: GameState, choiceId: string): GameState {
  const choice = availableChoices(story, state).find(item => item.id === choiceId)
  if (!choice || !Object.hasOwn(story.scenes, choice.next)) return state
  let grace = state.grace
  const evidence = new Set(state.evidence)
  for (const effect of choice.effects ?? []) {
    if (effect.kind === 'grace') grace += effect.delta
    else evidence.add(effect.evidence)
  }
  return { scene: choice.next, grace, evidence: [...evidence], history: [...state.history, choice.id] }
}

export function validateStory(story: Story): string[] {
  const errors: string[] = []
  if (!Object.hasOwn(story.scenes, story.start)) errors.push('Missing starting scene')
  for (const [id, scene] of Object.entries(story.scenes)) {
    const ids = new Set<string>()
    for (const choice of scene.choices) {
      if (ids.has(choice.id)) errors.push(`Duplicate choice ${id}/${choice.id}`)
      ids.add(choice.id)
      if (!Object.hasOwn(story.scenes, choice.next)) errors.push(`Missing destination ${choice.next}`)
    }
  }
  return errors
}
