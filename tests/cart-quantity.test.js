import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  addCartQuantity,
  changeCartQuantity,
  updateCartItemQuantity
} from '../src/lib/cartQuantity.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

test('quantity steppers change by one and never go below one or exceed stock', () => {
  assert.equal(changeCartQuantity(1, -1), 1)
  assert.equal(changeCartQuantity(1, 1), 2)
  assert.equal(changeCartQuantity(3, -1), 2)
  assert.equal(changeCartQuantity(4, 1, 4), 4)
})

test('adding to an existing cart line numerically adds persisted string quantities', () => {
  assert.equal(addCartQuantity('2', 1), 3)
})

test('cart quantity updates the matching line without mutating other variant lines', () => {
  const cart = [
    { cartKey: 'item:red', id: 'item', quantity: '2', variants: { color: 'red' } },
    { cartKey: 'item:blue', id: 'item', quantity: 1, variants: { color: 'blue' } }
  ]
  const updated = updateCartItemQuantity(cart, 'item:red', 3, () => 5)

  assert.deepEqual(updated.map((item) => item.quantity), [3, 1])
  assert.equal(cart[0].quantity, '2')
})

test('both product details and cart steppers use the shared quantity rules', () => {
  const details = fs.readFileSync(path.join(root, 'src', 'customer', 'pages', 'ProductDetailsPage.jsx'), 'utf8')
  const cart = fs.readFileSync(path.join(root, 'src', 'customer', 'pages', 'CartPage.jsx'), 'utf8')

  assert.match(details, /changeCartQuantity\(prev, delta/)
  assert.match(cart, /onUpdateQuantity\(item, changeCartQuantity\(quantity, -1\)\)/)
  assert.match(cart, /onUpdateQuantity\(item, changeCartQuantity\(quantity, 1\)\)/)
})
