const FREE_DELIVERY_ID = 'checkout-free-delivery'
const LOCAL_DELIVERY_ID = 'checkout-local-delivery'
const LOCAL_DELIVERY_FEE = 1000

function isFreeRate(rate) {
  return Number(rate?.baseFee || 0) === 0 && Number(rate?.additionalFee || 0) === 0
}

function makeDefaultRate(id, kind, sortOrder) {
  return {
    id,
    region: '',
    deliveryType: kind === 'free' ? 'Free Delivery' : 'Local Delivery',
    baseFee: kind === 'free' ? 0 : LOCAL_DELIVERY_FEE,
    freeThreshold: 0,
    additionalFee: 0,
    status: 'Active',
    sortOrder,
    checkoutKind: kind
  }
}

export function getCheckoutDeliveryOptions(rates) {
  const activeRates = (Array.isArray(rates) ? rates : [])
    .filter((rate) => rate?.id && (!rate.status || rate.status === 'Active'))
  const freeRate = activeRates.find(isFreeRate) || makeDefaultRate(FREE_DELIVERY_ID, 'free', 0)
  const localRate = activeRates.find((rate) => rate !== freeRate && !isFreeRate(rate)) ||
    makeDefaultRate(LOCAL_DELIVERY_ID, 'local', 1)

  return [
    { ...freeRate, checkoutKind: 'free', checkoutLabel: 'Free Delivery' },
    { ...localRate, checkoutKind: 'local', checkoutLabel: 'Local Delivery' }
  ]
}

export function getCheckoutDeliveryFee(method) {
  return method?.checkoutKind === 'local' ? LOCAL_DELIVERY_FEE : 0
}
