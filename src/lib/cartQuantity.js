export function normalizeCartQuantity(value) {
  const quantity = Number(value)
  return Number.isFinite(quantity) ? Math.max(1, Math.trunc(quantity)) : 1
}

export function clampCartQuantity(value, maximum = Number.MAX_SAFE_INTEGER) {
  const quantity = normalizeCartQuantity(value)
  const limit = Number.isSafeInteger(maximum) && maximum >= 1 ? maximum : Number.MAX_SAFE_INTEGER
  return Math.min(quantity, limit)
}

export function changeCartQuantity(value, delta, maximum = Number.MAX_SAFE_INTEGER) {
  const step = Number(delta) < 0 ? -1 : 1
  return clampCartQuantity(normalizeCartQuantity(value) + step, maximum)
}

export function addCartQuantity(current, addition) {
  const currentValue = Number(current)
  const currentQuantity = Number.isFinite(currentValue) ? Math.max(0, Math.trunc(currentValue)) : 0
  return currentQuantity + normalizeCartQuantity(addition)
}

export function updateCartItemQuantity(cart, id, requestedQuantity, maximumForItem) {
  return cart.map((item) => {
    if (String(item.cartKey || item.id) !== String(id)) return item
    return {
      ...item,
      quantity: clampCartQuantity(requestedQuantity, maximumForItem(item))
    }
  })
}
