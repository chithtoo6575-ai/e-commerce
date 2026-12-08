import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getCheckoutDeliveryFee, getCheckoutDeliveryOptions } from '../shared/checkoutDelivery.js'

test('checkout offers fixed free and local delivery fees regardless of weight surcharges', () => {
  const options = getCheckoutDeliveryOptions([
    { id: 'configured-free', baseFee: 0, additionalFee: 0, status: 'Active' },
    { id: 'configured-local', baseFee: 1000, additionalFee: 1000, status: 'Active' }
  ])

  assert.deepEqual(options.map((option) => option.checkoutLabel), ['Free Delivery', 'Local Delivery'])
  assert.deepEqual(options.map(getCheckoutDeliveryFee), [0, 1000])
  assert.equal(300000 + getCheckoutDeliveryFee(options[0]), 300000)
  assert.equal(300000 + getCheckoutDeliveryFee(options[1]), 301000)
})

test('checkout supplies both delivery choices when no shop rates are configured', () => {
  const options = getCheckoutDeliveryOptions([])

  assert.deepEqual(options.map((option) => option.checkoutLabel), ['Free Delivery', 'Local Delivery'])
  assert.deepEqual(options.map(getCheckoutDeliveryFee), [0, 1000])
})
