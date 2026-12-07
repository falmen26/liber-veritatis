export type ItemStack = { id: string; quantity: number }
export type ItemDefinition = { id: string; name: string; category: 'Personal' | 'Evidence' | 'Supplies'; description: string }

export function itemQuantity(items: readonly ItemStack[], id: string): number {
  return items.find(item => item.id === id)?.quantity ?? 0
}

export function changeItem(items: readonly ItemStack[], id: string, delta: number): ItemStack[] | null {
  if (!id || !Number.isSafeInteger(delta)) return null
  const quantity = itemQuantity(items, id) + delta
  if (!Number.isSafeInteger(quantity) || quantity < 0) return null
  const next = items.filter(item => item.id !== id)
  if (quantity > 0) next.push({ id, quantity })
  return next
}
