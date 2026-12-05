import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { getCart, mergeCart, mergeWishlist, saveCart, saveWishlist } from './lib/storage'
import { useLanguage } from './lib/i18n'
import { getProductStock, getProductVariants, hasVariantStock, variantStockKey } from './lib/productVariants'
import { readJsonResponse, apiErrorMessage } from './lib/apiResponse'
import DesktopApp from './DesktopApp'
import MobileApp from './MobileApp'
import HtooCustomerApp from './customer/HtooCustomerApp'
import './storefront.css'
import { adminStore } from './admin/adminStore'
import { fetchSupportChannels, mergeSupportChannels } from './lib/supportChannels'

const GUEST_CART_KEY = 'atelier_guest_cart'
const GUEST_WISHLIST_KEY = 'atelier_guest_wishlist'
const GUEST_ORDER_ACCESS_KEY = 'hto_guest_order_access_key'
const ORDER_REQUEST_KEY = 'hto_order_request_key'
const formatPrice = (amount) => `Ks ${Math.round(amount || 0).toLocaleString('en-US')}`
let fallbackOrderRequestKey = ''

function mapStorefrontBanner(banner) {
  return {
    ...banner,
    image: banner.image || banner.image_url || banner.imageUrl || '',
    altText: banner.altText || banner.alt_text || '',
    altTextMy: banner.altTextMy || banner.alt_text_my || '',
    link: banner.link || banner.link_url || '',
    sortOrder: banner.sortOrder ?? banner.sort_order ?? 0,
    startDate: banner.startDate || banner.starts_on || '',
    endDate: banner.endDate || banner.ends_on || ''
  }
}

// crypto.randomUUID() only exists in secure contexts (https or localhost).
// When the storefront is opened over the LAN (e.g. http://10.56.125.59:5173)
// from a phone, randomUUID is undefined and would throw, breaking checkout.
// getRandomValues works in insecure contexts, so build a UUID v4 from it.
function createRequestKey() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  } catch {}
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0'))
    return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`
  }
  return `key-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function getOrderRequestKey() {
  try {
    const existing = sessionStorage.getItem(ORDER_REQUEST_KEY)
    if (existing) return existing
    const key = createRequestKey()
    sessionStorage.setItem(ORDER_REQUEST_KEY, key)
    return key
  } catch (storageError) {
    console.warn('[checkout] Could not persist the order retry key for this tab.', storageError.message)
    fallbackOrderRequestKey ||= createRequestKey()
    return fallbackOrderRequestKey
  }
}

// Identifies one selectable cart line: the product plus its chosen size/color.
const cartLineKey = (item) => `${item.id}:${item.variants?.size || ''}:${item.variants?.color || ''}`

// The single cart shape the cart API and the order API both expect. Prices, names and
// other display fields are deliberately left out so a stale local copy can never make
// the server think the cart changed.
function buildCartPayload(items) {
  const lines = new Map()
  for (const item of Array.isArray(items) ? items : []) {
    const id = String(item.id || item.productId || '')
    if (!id) continue
    const size = String(item.variants?.size || '')
    const color = String(item.variants?.color || '')
    const key = `${id}:${size}:${color}`
    const quantity = Math.max(1, Math.trunc(Number(item.quantity) || 1))
    // The same product+variant can arrive twice (e.g. from a guest merge); send one line.
    const existing = lines.get(key)
    if (existing) existing.quantity += quantity
    else lines.set(key, { id, productId: id, quantity, selected: item.selected !== false, variants: { ...(size ? { size } : {}), ...(color ? { color } : {}) } })
  }
  return [...lines.values()]
}

// Put saved lines back after a failed submission, adding only what is missing so a cart
// edited in another tab is not clobbered.
function mergeCartLines(current, lines) {
  const next = [...current]
  for (const line of lines) {
    const key = cartLineKey(line)
    const existing = next.find((item) => cartLineKey(item) === key)
    if (existing) existing.quantity = Math.max(Number(existing.quantity) || 0, Number(line.quantity) || 0)
    else next.push(line)
  }
  return next
}

// What the shop should keep after a successful order: every line that was NOT ordered,
// plus whatever is left of an ordered line when only part of its quantity was bought.
function remainingCartFor(savedOrder, orderedItems, previousCart) {
  const ordered = Array.isArray(savedOrder?.items) ? savedOrder.items : orderedItems
  const consumed = new Map()
  for (const item of ordered) {
    const key = cartLineKey({ ...item, id: item.productId || item.id })
    consumed.set(key, (consumed.get(key) || 0) + (Number(item.quantity) || 0))
  }
  const remaining = []
  for (const item of previousCart) {
    const key = cartLineKey(item)
    const bought = consumed.get(key) || 0
    const left = (Number(item.quantity) || 0) - bought
    if (left > 0) remaining.push({ ...item, quantity: left })
    consumed.delete(key)
  }
  // Lines ordered that were not in the local cart (e.g. changed elsewhere) are done too.
  return remaining
}

function getGuestOrderAccessKey() {
  try {
    const current = localStorage.getItem(GUEST_ORDER_ACCESS_KEY)
    if (current) return current
    const key = createRequestKey()
    localStorage.setItem(GUEST_ORDER_ACCESS_KEY, key)
    return key
  } catch (storageError) {
    console.warn('[orders] Could not persist guest order access.', storageError.message)
    return createRequestKey()
  }
}

function clearOrderRequestKey() {
  fallbackOrderRequestKey = ''
  try {
    sessionStorage.removeItem(ORDER_REQUEST_KEY)
  } catch (storageError) {
    console.warn('[checkout] Could not clear the order retry key for this tab.', storageError.message)
  }
}

function mapCustomerOrder(order) {
  const rawCustomer = order.customer && typeof order.customer === 'object' ? order.customer : {}
  const rawShippingAddress = order.shippingAddress ?? order.shipping_address
  const shippingAddress = rawCustomer.address || rawShippingAddress?.addressLine || rawShippingAddress?.address_line ||
    rawShippingAddress?.address || (typeof rawShippingAddress === 'string' ? rawShippingAddress : '')
  const items = Array.isArray(order.items) ? order.items : Array.isArray(order.order_items) ? order.order_items : []
  const createdAt = order.createdAt || order.created_at || ''
  const status = order.status ? `${order.status[0].toUpperCase()}${order.status.slice(1)}` : 'Pending'
  return {
    ...order,
    orderNumber: order.orderNumber || order.order_number || order.id,
    status,
    statusHistory: Array.isArray(order.statusHistory) ? order.statusHistory : [],
    createdAt,
    total: Number(order.total ?? order.grandTotal ?? 0),
    subtotal: Number(order.subtotal ?? 0),
    deliveryFee: Number(order.deliveryFee ?? order.delivery_fee ?? 0),
    shippingFee: Number(order.shippingFee ?? order.shipping_fee ?? order.deliveryFee ?? order.delivery_fee ?? 0),
    discount: Number(order.discount ?? 0),
    paymentStatus: order.paymentStatus || order.payment_status || 'Pending',
    shippingStatus: order.shippingStatus || order.shipping_status || '',
    trackingNumber: order.trackingNumber || order.tracking_number || '',
    deliveryMethod: order.deliveryMethod || order.delivery_method || '',
    paymentMethod: order.paymentMethod || order.payment_method || '',
    customer: {
      ...rawCustomer,
      name: rawCustomer.name || rawShippingAddress?.fullName || order.recipientName || order.recipient_name || '',
      phone: rawCustomer.phone || rawShippingAddress?.phone || order.recipientPhone || order.recipient_phone || '',
      address: shippingAddress
    },
    items: items.map((item) => ({
      ...item,
      id: item.id || item.productId || item.product_id,
      productId: item.productId || item.product_id || item.id,
      name: item.name || item.productName || item.product_name || 'Product',
      image: item.image || item.productImage || item.product_image || '',
      quantity: Number(item.quantity || 0),
      price: Number(item.price ?? item.unitPrice ?? item.unit_price ?? 0),
      lineTotal: Number(item.lineTotal ?? item.line_total ?? (Number(item.price ?? item.unitPrice ?? item.unit_price ?? 0) * Number(item.quantity || 0)))
    }))
  }
}

const MAIN_TABS = ['home', 'categories', 'search', 'wishlist', 'account', 'cart']

const CATEGORY_TREE = {
  'Fans & Cooling': ['Electric Fans', 'Mini Fans'],
  'Kitchen Appliances': ['Toasters'],
  'Cooking Appliances': ['Electric Hot Pots'],
  'Rice Cookers': ['Rice Cookers'],
  'Blenders & Mixers': ['Blenders', 'Mixers'],
  'Cleaning Appliances': ['Vacuum Cleaners'],
  'Small Appliances': ['Kettles', 'Irons'],
  'Home Electronics': ['Microwave Ovens']
}

function buildCategoryTree(categories, subCategories) {
  return Object.fromEntries(categories.map((category) => [
    category.name,
    subCategories
      .filter((subCategory) =>
        subCategory.parentCategoryId === category.id ||
        subCategory.parentCategoryId === category.name
      )
      .sort((first, second) => Number(first.sortOrder || 0) - Number(second.sortOrder || 0))
      .map((subCategory) => subCategory.name)
  ]))
}

const initialFilters = {
  size: '',
  color: '',
  price: '',
  brand: '',
  category: '',
  rating: '',
  availability: '',
  discount: '',
  material: '',
  style: ''
}

function readGuestList(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function writeGuestList(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function mapApiProduct(raw) {
  const relatedImages = Array.isArray(raw.product_images)
    ? [...raw.product_images]
      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
      .map((item) => item.url)
      .filter((url) => typeof url === 'string' && url.trim())
    : []
  const imageList = Array.isArray(raw.images) && raw.images.length ? raw.images : relatedImages
  const images = [...new Set([
    ...(typeof raw.image === 'string' && raw.image.trim() ? [raw.image] : []),
    ...imageList.filter((image) => typeof image === 'string' && image.trim())
  ])]
  const rawVariants = raw.availableVariants || raw.variants || null
  const sizes = Array.isArray(rawVariants?.sizes)
    ? rawVariants.sizes
    : typeof raw.variants === 'string'
      ? raw.variants.split(',').map((s) => s.trim()).filter(Boolean)
      : Array.isArray(raw.variants)
        ? raw.variants
        : []
  return {
    id: String(raw.id),
    name: raw.nameEn || raw.name || 'Product',
    nameMy: raw.nameMy || '',
    category: raw.categoryName || raw.categories?.name || raw.category || '',
    subcategory: raw.subCategory || raw.subcategory || '',
    brand: raw.brand || 'HTOO',
    style: raw.style || 'Standard',
    material: raw.material || '',
    color: raw.color || '',
    featured: Boolean(raw.featured),
    isBestSeller: Boolean(raw.isBestSeller),
    salesCount: Number(raw.salesCount) || 0,
    size: sizes,
    rating: Number.isFinite(Number(raw.rating)) ? Number(raw.rating) : 0,
    reviewsCount: Number(raw.reviewsCount) || 0,
    demoData: Boolean(raw.demoData),
    price: raw.discountPrice ?? raw.price ?? 0,
    oldPrice: raw.discountPrice != null && raw.discountPrice < raw.price ? raw.price : null,
    stock: Number.isInteger(raw.stock) ? raw.stock : 0,
    variantStock: raw.variantStock && typeof raw.variantStock === 'object' ? raw.variantStock : null,
    image: images[0] || '',
    images,
    description: raw.descriptionEn || raw.description || '',
    descriptionMy: raw.descriptionMy || '',
    careInformation: raw.careInformation || raw.care || '',
    sku: raw.sku || '',
    tags: raw.tags || '',
    variants: rawVariants,
    availableVariants: rawVariants
  }
}

export default function App() {
  const [language, setLanguage] = useLanguage()
  const changeCustomerLanguage = (nextLanguage) => {
    const next = nextLanguage === 'my' ? 'my' : 'en'
    setLanguage(next)
    if (!user) return
    fetch('/api/customer/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ languagePreference: next })
    })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Unable to save language preference.')
        setUser(result.customer)
      })
      .catch((preferenceError) => {
        console.error('[i18n] Could not save the customer language preference:', preferenceError)
      })
  }
  const [guestMode, setGuestMode] = useState(false)
  const [route, setRoute] = useState({ page: 'auth' })
  const [authMode, setAuthMode] = useState('signin')
  const [authFlow, setAuthFlow] = useState('login')
  const [authOtpPurpose, setAuthOtpPurpose] = useState('')
  const [authChallengeId, setAuthChallengeId] = useState('')
  const [authResetToken, setAuthResetToken] = useState('')
  const [authPhone, setAuthPhone] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authNotice, setAuthNotice] = useState('')
  const [accountLinkNotice, setAccountLinkNotice] = useState('')
  const [recoveryEmailChallengeId, setRecoveryEmailChallengeId] = useState('')
  const [recoveryEmailNotice, setRecoveryEmailNotice] = useState('')
  const [user, setUser] = useState(null)
  const [customerSessionReady, setCustomerSessionReady] = useState(false)
  useEffect(() => {
    if (user?.languagePreference === 'my' || user?.languagePreference === 'en') {
      setLanguage(user.languagePreference)
    }
  }, [user?.id, user?.languagePreference, setLanguage])
  const [products, setProducts] = useState([])
  const [catalogStatus, setCatalogStatus] = useState('loading')
  const [cart, setCart] = useState([])
  const [cartLoadedFor, setCartLoadedFor] = useState('')
  const [cartSyncReadyFor, setCartSyncReadyFor] = useState('')
  // Latest in-flight cart save, so checkout never submits a cart the account does not have yet.
  const cartSyncRef = useRef(null)
  const [wishlist, setWishlist] = useState([])
  const [activeTab, setActiveTab] = useState('home')
  const [storefrontCategories, setStorefrontCategories] = useState([])
  const [categoryTree, setCategoryTree] = useState(CATEGORY_TREE)
  const [storefrontBanners, setStorefrontBanners] = useState(() => adminStore.getBanners())
  const [storefrontSections, setStorefrontSections] = useState(() => adminStore.getHomeSections())
  const [storefrontLayout, setStorefrontLayout] = useState(() => adminStore.getHomeLayout())
  const [storefrontShippingRates, setStorefrontShippingRates] = useState([])
  const [storefrontDeliveryCompanies, setStorefrontDeliveryCompanies] = useState([])
  const [storefrontHelpItems, setStorefrontHelpItems] = useState([])
  // Active channels published by the admin; re-fetched when the Help page opens.
  const [supportChannels, setSupportChannels] = useState([])
  const [supportChannelsLoading, setSupportChannelsLoading] = useState(false)
  const [supportChannelsError, setSupportChannelsError] = useState('')
  const [storefrontNotifications, setStorefrontNotifications] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState([])
  const [sortBy, setSortBy] = useState('popular')
  const [filters, setFilters] = useState(initialFilters)
  const [coupon, setCoupon] = useState('')
  const [checkoutStep, setCheckoutStep] = useState('review')
  const [addressBook, setAddressBook] = useState([])

  const [paymentMethods, setPaymentMethods] = useState([])
  const [paymentMethodsLoaded, setPaymentMethodsLoaded] = useState(false)
  const [promotions, setPromotions] = useState([])
  const [paymentSlip, setPaymentSlip] = useState('')
  const [orders, setOrders] = useState([])
  const [ordersLoadedFor, setOrdersLoadedFor] = useState('')
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState('')
  const [deepLinkOrderId, setDeepLinkOrderId] = useState(() => new URLSearchParams(window.location.search).get('order') || '')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [error, setError] = useState('')
  const [settings, setSettings] = useState({})
  const [checkoutForm, setCheckoutForm] = useState({
    name: '',
    phone: '',
    email: '',
    township: '',
    city: '',
    shippingAddress: '',
    deliveryMethod: '',
    paymentAccountId: '',
  })

  useEffect(() => {
    const refreshStorefrontSettings = () => {
      setStorefrontBanners(adminStore.getBanners())
      setStorefrontSections(adminStore.getHomeSections())
      setStorefrontLayout(adminStore.getHomeLayout())
      setStorefrontShippingRates(adminStore.getShippingRates())
      setStorefrontDeliveryCompanies(adminStore.getDeliveryCompanies())
      setStorefrontHelpItems(adminStore.getHelpItems())
      setSupportChannels((current) => mergeSupportChannels(adminStore.getSupportChannels(), current))
      setStorefrontNotifications(adminStore.getNotifications())
    }
    const handleAdminStoreUpdate = (event) => {
      const key = event.detail?.key
      if (key === 'banners' || key === 'home_sections' || key === 'home_layout' || key === 'support_channels' || key === 'notifications' || key === 'shipping_rates' || key === 'delivery_companies' || key === 'help_items') refreshStorefrontSettings()
    }
    const handleStorage = (event) => {
      if (event.key?.startsWith('htoo_admin_')) refreshStorefrontSettings()
    }
    window.addEventListener('htoo-admin-store-update', handleAdminStoreUpdate)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener('htoo-admin-store-update', handleAdminStoreUpdate)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  // Pull the live, active-only channel list. Called on mount and whenever the
  // customer opens Help, so a change made in the dashboard shows up right away.
  const loadSupportChannels = useCallback(async () => {
    setSupportChannelsLoading(true)
    setSupportChannelsError('')
    try {
      const channels = await fetchSupportChannels()
      setSupportChannels(mergeSupportChannels(channels))
    } catch (channelError) {
      console.warn('[support] Could not load support channels from the server:', channelError)
      setSupportChannelsError('Unable to load the latest support channels. Please try again.')
    } finally {
      setSupportChannelsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSupportChannels()
  }, [loadSupportChannels])

  useEffect(() => {
    let active = true
    setAddressBook([])
    if (user?.id) {
      async function loadAddresses() {
        try {
          const response = await fetch('/api/customer/addresses')
          const result = await readJsonResponse(response, 'Unable to load your saved addresses.')
          if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to load your saved addresses.'))
          let addresses = Array.isArray(result.addresses) ? result.addresses : []
          let legacyBooks = {}
          try {
            legacyBooks = JSON.parse(localStorage.getItem('hto_customer_addresses') || '{}')
          } catch (storageError) {
            console.warn('[account] Could not read legacy saved addresses for migration.', storageError)
          }
          const legacyAddresses = Array.isArray(legacyBooks[user.id]) ? legacyBooks[user.id] : []
          if (!addresses.length && legacyAddresses.length) {
            const migrationResponse = await fetch('/api/customer/addresses/import', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ addresses: legacyAddresses })
            })
            const migration = await readJsonResponse(migrationResponse, 'Unable to migrate your saved addresses.')
            if (!migrationResponse.ok) throw new Error(apiErrorMessage(migration, 'Unable to migrate your saved addresses.'))
            addresses = Array.isArray(migration.addresses) ? migration.addresses : []
          }
          if (legacyBooks[user.id]) {
            delete legacyBooks[user.id]
            try {
              localStorage.setItem('hto_customer_addresses', JSON.stringify(legacyBooks))
            } catch (storageError) {
              console.warn('[account] Could not clear migrated local address data.', storageError)
            }
          }
          if (active) setAddressBook(addresses)
        } catch (loadError) {
          if (active) setError(loadError.message || 'Unable to load your saved addresses.')
        }
      }
      void loadAddresses()
    } else {
      try {
        const books = JSON.parse(localStorage.getItem('hto_customer_addresses') || '{}')
        setAddressBook(Array.isArray(books.guest) ? books.guest : [])
      } catch (storageError) {
        console.warn('[account] Could not restore guest saved addresses.', storageError)
        setAddressBook([])
      }
    }
    return () => { active = false }
  }, [user?.id])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('hto_checkout_draft') || '{}')
      if (saved && typeof saved === 'object') {
        setCheckoutForm((current) => ({ ...current, ...saved.form }))
        setCheckoutStep('review')
      }
    } catch (storageError) {
      console.warn('[checkout] Could not restore checkout progress.', storageError)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('hto_checkout_draft', JSON.stringify({ form: checkoutForm, step: checkoutStep }))
    } catch (storageError) {
      console.warn('[checkout] Could not persist checkout progress.', storageError)
    }
  }, [checkoutForm, checkoutStep])

  useEffect(() => {
    let active = true
    const validateCustomerSession = async () => {
      try {
        const response = await fetch('/api/customer/session', { credentials: 'same-origin' })
        const result = await readJsonResponse(response, 'Unable to restore the customer session.')
        if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to restore the customer session.'))
        if (!active) return
        if (result.customer) {
          setUser(result.customer)
          setGuestMode(false)
          setRoute({ page: 'main' })
        } else {
          setUser(null)
          setGuestMode(false)
          setRoute({ page: 'auth' })
          try { localStorage.removeItem('hto_guest_mode') } catch {}
        }
      } catch (restoreError) {
        console.error('[auth] Session restoration failed.', restoreError)
        if (active) {
          setUser(null)
          setGuestMode(false)
          setRoute({ page: 'auth' })
        }
      } finally {
        if (active) setCustomerSessionReady(true)
      }
    }
    validateCustomerSession()
    const revalidateCustomerSession = () => {
      if (document.visibilityState === 'visible') validateCustomerSession()
    }
    const sessionRefreshInterval = window.setInterval(validateCustomerSession, 60_000)
    window.addEventListener('focus', revalidateCustomerSession)
    document.addEventListener('visibilitychange', revalidateCustomerSession)
    const telegramWebApp = window.Telegram?.WebApp
    telegramWebApp?.ready()
    telegramWebApp?.expand()

    const loadProducts = async () => {
      const response = await fetch('/api/products')
      const result = await readJsonResponse(response)
      if (!response.ok) throw new Error(result.error || 'Unable to load products from the shop API.')
      if (!Array.isArray(result.products)) throw new Error('The shop API returned an invalid product list.')
      if (active) {
        setProducts(result.products.map(mapApiProduct))
        setCatalogStatus('ready')
      }
    }
    const loadCategories = async () => {
      try {
        const response = await fetch('/api/categories')
        const result = await readJsonResponse(response)
        if (!response.ok) throw new Error(result.error || 'Unable to load categories.')
        if (!Array.isArray(result.categories) || !Array.isArray(result.subCategories)) {
          throw new Error('The categories API returned invalid data.')
        }
        if (active) {
          setStorefrontCategories(result.categories)
          setCategoryTree(buildCategoryTree(result.categories, result.subCategories))
          setSelectedCategory((current) =>
            current && result.categories.some((category) => category.name === current) ? current : ''
          )
        }
      } catch (categoryError) {
        console.warn('[categories] Unable to load categories from the shop API.', categoryError)
      }
    }
    const loadStorefrontSettings = async () => {
      try {
        const response = await fetch('/api/storefront-settings')
        const result = await readJsonResponse(response)
        if (!response.ok) throw new Error(result.error || 'Unable to load storefront settings.')
        if (!result.initialized) return
        for (const key of ['homeSections', 'homeLayout', 'shippingRates', 'deliveryCompanies', 'notifications', 'helpItems']) {
          if (!Array.isArray(result[key])) throw new Error(`The storefront settings API returned invalid ${key}.`)
        }
        if (!active) return
        setStorefrontSections(result.homeSections)
        setStorefrontLayout(result.homeLayout)
        setStorefrontShippingRates(result.shippingRates)
        setStorefrontDeliveryCompanies(result.deliveryCompanies)
        setStorefrontNotifications(result.notifications)
        setStorefrontHelpItems(result.helpItems)
      } catch (settingsError) {
        console.error('[storefront] Unable to load published settings.', settingsError)
      }
    }
    const refreshCatalog = () => {
      loadProducts().catch((catalogError) => {
        console.error('[catalog] Unable to load products.', catalogError)
        if (active) {
          setProducts([])
          setCatalogStatus('error')
        }
      })
      loadCategories()
      loadBanners()
      loadStorefrontSettings()
    }
    refreshCatalog()
    const catalogRefreshInterval = window.setInterval(refreshCatalog, 60_000)
    window.addEventListener('focus', refreshCatalog)
    fetch('/api/settings').then(async (response) => {
      const result = await readJsonResponse(response)
      if (!response.ok) throw new Error(result.error || 'Unable to load store settings.')
      const fee = Number(result.settings?.carGatePickupFee)
      if (!Number.isFinite(fee) || fee < 0) throw new Error('The store settings API returned an invalid pickup fee.')
      if (active) setSettings({ carGatePickupFee: fee })
    }).catch((loadError) => console.error('[settings] Unable to load store settings.', loadError))
    fetch('/api/promotions').then(async (response) => {
      const result = await readJsonResponse(response)
      if (!response.ok) throw new Error(result.error || 'Unable to load promotions.')
      if (!Array.isArray(result.promotions)) throw new Error('The promotions API returned invalid data.')
      if (active) setPromotions(result.promotions)
    }).catch((loadError) => console.error('[promotions] Unable to load promotions.', loadError))
    async function loadBanners() {
      try {
        const response = await fetch('/api/banners')
        const result = await readJsonResponse(response)
        if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to load banners from the storefront API.'))
        if (!Array.isArray(result.banners)) throw new Error('The banners API returned invalid data.')
        if (active) setStorefrontBanners(result.banners.map(mapStorefrontBanner))
        return
      } catch (apiError) {
        console.warn('[banners] Storefront API load failed.', apiError)
      }

      if (active) setStorefrontBanners([])
    }
    return () => {
      active = false
      window.clearInterval(catalogRefreshInterval)
      window.clearInterval(sessionRefreshInterval)
      window.removeEventListener('focus', revalidateCustomerSession)
      document.removeEventListener('visibilitychange', revalidateCustomerSession)
      window.removeEventListener('focus', refreshCatalog)
    }
  }, [])

  const refreshPaymentMethods = useCallback(async () => {
    const response = await fetch('/api/payments')
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Unable to load active payment methods.')
    if (!Array.isArray(result.payments)) throw new Error('The payment methods API returned invalid data.')
    return result.payments
  }, [])

  useEffect(() => {
    let active = true
    refreshPaymentMethods()
      .then((available) => {
        if (active) {
          setPaymentMethods(available)
          setPaymentMethodsLoaded(true)
        }
      })
      .catch((loadError) => {
        console.warn('[payments] Initial payment methods load failed.', loadError)
      })
    return () => { active = false }
  }, [refreshPaymentMethods])

  useEffect(() => {
    const callbackUrl = new URL(window.location.href)
    const code = callbackUrl.searchParams.get('code')
    const state = callbackUrl.searchParams.get('state')
    if (!code && !state && !callbackUrl.searchParams.has('error')) return
    const provider = callbackUrl.pathname.startsWith('/auth/telegram/') ? 'telegram' : 'google'
    window.history.replaceState({}, '', `${callbackUrl.pathname}${callbackUrl.hash}`)
    if (callbackUrl.searchParams.has('error') || !code || !state) {
      setError(`${provider === 'google' ? 'Google' : 'Telegram'} sign-in was cancelled or could not be completed. Please try again.`)
      setRoute({ page: 'auth' })
      return
    }
    let active = true
    setAuthBusy(true)
    fetch(`/api/customer/${provider}/callback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, state })
    }).then(async (response) => {
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Google sign-in failed.')
      if (!active) return
      setUser(result.customer)
      setRoute({ page: 'main' })
      setError('')
      if (result.linked) {
        setAccountLinkNotice(`${provider === 'google' ? 'Google' : 'Telegram'} account linked. You verified ownership of both accounts.`)
        setActiveTab('account')
      } else {
        setCartSyncReadyFor('')
      }
    }).catch((oauthError) => {
      if (active) {
        setError(oauthError.message || 'Google sign-in failed. Please try again.')
        setRoute({ page: 'auth' })
      }
    }).finally(() => { if (active) setAuthBusy(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (route.page !== 'checkout') return
    let active = true
    const refreshActivePayments = async () => {
      try {
        const available = await refreshPaymentMethods()
        if (active) {
          setPaymentMethods(available)
          setPaymentMethodsLoaded(true)
        }
      } catch (loadError) {
        console.error('[checkout] Could not refresh active payment methods.', loadError)
        if (active) setError(loadError.message || 'Unable to load active payment methods.')
      }
    }
    Promise.all([
      refreshPaymentMethods(),
      fetch('/api/promotions').then((response) => response.ok ? response.json() : Promise.reject(new Error('Unable to load promotions.')))
    ]).then(([paymentData, promotionData]) => {
      if (!active) return
      setPaymentMethods(paymentData)
      setPaymentMethodsLoaded(true)
      setPromotions(Array.isArray(promotionData.promotions) ? promotionData.promotions : [])
    }).catch((loadError) => {
      if (active) setError(loadError.message)
    })
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void refreshActivePayments()
    }
    const timer = window.setInterval(() => { void refreshActivePayments() }, 15_000)
    window.addEventListener('focus', refreshWhenVisible)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('focus', refreshWhenVisible)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [route.page, refreshPaymentMethods])

  useEffect(() => {
    if (!paymentMethodsLoaded) return
    // An empty selection means the customer is picking a payment kind right now:
    // wait for them instead of silently jumping back to the first account (COD).
    if (route.page === 'checkout' && !checkoutForm.paymentAccountId) return
    if (paymentMethods.some((payment) => payment.id === checkoutForm.paymentAccountId)) return
    const nextPaymentId = paymentMethods[0]?.id || ''
    setCheckoutForm((current) => current.paymentAccountId === nextPaymentId
      ? current
      : { ...current, paymentAccountId: nextPaymentId })
    setPaymentSlip('')
  }, [paymentMethods, paymentMethodsLoaded, checkoutForm.paymentAccountId, route.page])

  useEffect(() => {
    let active = true
    if (user?.id) {
      const mergedWish = mergeWishlist(user.id, readGuestList(GUEST_WISHLIST_KEY, []))
      setWishlist(mergedWish)
      writeGuestList(GUEST_WISHLIST_KEY, [])
      const savedCart = getCart(user.id)
      fetch('/api/customer/cart')
        .then((response) => response.ok ? response.json() : response.json().then((result) => Promise.reject(new Error(result.error || 'Unable to load your cart.'))))
        .then((data) => {
          if (!active) return
          const serverCart = Array.isArray(data.cart) ? data.cart : []
          saveCart(user.id, serverCart.length ? serverCart : savedCart)
          const mergedCart = mergeCart(user.id, readGuestList(GUEST_CART_KEY, []))
          setCart(mergedCart)
          setCartLoadedFor(user.id)
          setCartSyncReadyFor(user.id)
        })
        .catch((loadError) => {
          if (!active) return
          setCart(savedCart)
          setCartLoadedFor(user.id)
          setCartSyncReadyFor('')
          setError(loadError.message || 'Unable to sync your cart with your account.')
        })
    } else {
      setCart(readGuestList(GUEST_CART_KEY, []))
      setCartLoadedFor('guest')
      setWishlist(readGuestList(GUEST_WISHLIST_KEY, []))
    }
    return () => { active = false }
  }, [user?.id])

  useEffect(() => {
    if (catalogStatus !== 'ready' || !products.length) return
    setCart((current) => {
      const valid = current.filter((item) => products.some((p) => String(p.id) === String(item.id || item.productId)))
      return valid.length === current.length ? current : valid
    })
  }, [catalogStatus, products])

  useEffect(() => {
    if (cartLoadedFor !== (user?.id || 'guest')) return
    if (user?.id) saveCart(user.id, cart)
    else writeGuestList(GUEST_CART_KEY, cart)
  }, [cart, cartLoadedFor, user?.id])

  // Save the cart to the account. Order placement waits for the latest sync to land,
  // so what the server has always matches what checkout is about to submit.
  const syncCartToAccount = useCallback((items) => {
    const request = fetch('/api/customer/cart', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Cart-Sync-Mode': 'replace' },
      body: JSON.stringify({ items: buildCartPayload(items) })
    })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Unable to sync your cart.')
        writeGuestList(GUEST_CART_KEY, [])
        return true
      })
    cartSyncRef.current = request
    request
      .catch((syncError) => {
        if (cartSyncRef.current === request) cartSyncRef.current = null
        setError(syncError.message || 'Unable to sync your cart with your account.')
      })
    return request
  }, [])

  useEffect(() => {
    if (!user?.id || cartSyncReadyFor !== user.id) return
    const timer = window.setTimeout(() => { void syncCartToAccount(cart) }, 250)
    return () => window.clearTimeout(timer)
  }, [cart, cartSyncReadyFor, user?.id, syncCartToAccount])

  useEffect(() => {
    if (user?.id) saveWishlist(user.id, wishlist)
    else writeGuestList(GUEST_WISHLIST_KEY, wishlist)
  }, [wishlist, user?.id])

  useEffect(() => {
    if (!user?.id && !guestMode) return
    setOrders([])
    setSelectedOrder(null)
    setOrdersLoadedFor('')
    setOrdersLoading(true)
    setOrdersError('')
    let active = true
    let inFlight = false
    const controller = new AbortController()
    const customerKey = user?.id || 'guest'
    async function loadOrders() {
      if (inFlight) return
      inFlight = true
      try {
        const response = await fetch('/api/customer/orders', {
          signal: controller.signal,
          cache: 'no-store',
          headers: user?.id ? {} : { 'X-Guest-Order-Key': getGuestOrderAccessKey() }
        })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Unable to refresh your orders.')
        if (active) {
          setOrders(Array.isArray(result.orders) ? result.orders.map(mapCustomerOrder) : [])
          setOrdersLoadedFor(customerKey)
          setOrdersError('')
        }
      } catch (loadError) {
        if (active) setOrdersError(loadError.message || 'Unable to refresh your orders.')
      } finally {
        inFlight = false
        if (active) setOrdersLoading(false)
      }
    }
    const refresh = () => { if (document.visibilityState !== 'hidden') void loadOrders() }
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    const interval = window.setInterval(refresh, 15_000)
    return () => {
      active = false
      controller.abort()
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.clearInterval(interval)
    }
  }, [user?.id, guestMode])

  useEffect(() => {
    if (!selectedOrder?.id) return
    const latestOrder = orders.find((order) => order.id === selectedOrder.id)
    if (latestOrder && latestOrder !== selectedOrder) setSelectedOrder(latestOrder)
  }, [orders, selectedOrder])

  useEffect(() => {
    if (!user?.id || !deepLinkOrderId || ordersLoadedFor !== user.id) return
    const order = orders.find((item) => item.id === deepLinkOrderId || item.orderNumber === deepLinkOrderId)
    setDeepLinkOrderId('')
    const currentUrl = new URL(window.location.href)
    currentUrl.searchParams.delete('order')
    window.history.replaceState(window.history.state, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`)
    if (!order) {
      setError('That order is not available in this account.')
      return
    }
    setSelectedOrder(order)
    setActiveTab('account')
    setRoute({ page: 'main', openOrderId: order.id })
  }, [user?.id, deepLinkOrderId, ordersLoadedFor, orders])

  const allBrands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))), [products])

  const filteredProducts = useMemo(() => {
    let list = [...products]

    if (activeTab === 'categories') {
      const category = selectedCategory || Object.keys(categoryTree)[0]
      if (category) list = list.filter((product) => product.category === category)
    }
    if (searchQuery.trim()) {
      const term = searchQuery.toLowerCase()
      list = list.filter((product) => `${product.name} ${product.brand} ${product.category} ${product.subcategory}`.toLowerCase().includes(term))
    }
    if (filters.size) list = list.filter((p) => p.size.includes(filters.size))
    if (filters.color) list = list.filter((p) => p.color === filters.color)
    if (filters.brand) list = list.filter((p) => p.brand === filters.brand)
    if (filters.category) list = list.filter((p) => p.category === filters.category)
    if (filters.rating) list = list.filter((p) => p.rating >= Number(filters.rating))
    if (filters.availability === 'in-stock') list = list.filter((p) => p.stock > 0)
    if (filters.availability === 'out-of-stock') list = list.filter((p) => p.stock <= 0)
    if (filters.discount === 'discounted') list = list.filter((p) => Number(p.oldPrice) > Number(p.price))
    if (filters.material) list = list.filter((p) => p.material === filters.material)
    if (filters.style) list = list.filter((p) => p.style === filters.style)
    if (filters.price) {
      if (filters.price === 'under-30') list = list.filter((p) => p.price < 30000)
      if (filters.price === '30-60') list = list.filter((p) => p.price >= 30000 && p.price <= 60000)
      if (filters.price === 'over-60') list = list.filter((p) => p.price > 60000)
    }

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price)
    if (sortBy === 'newest') list = list.reverse()
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating)

    return list
  }, [products, activeTab, selectedCategory, searchQuery, filters, sortBy])

  const wishlistProducts = useMemo(() => products.filter((product) => wishlist.includes(product.id)), [products, wishlist])
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => {
    const quantity = Number.isSafeInteger(item.quantity) && item.quantity > 0 ? item.quantity : 0
    const product = products.find((candidate) => String(candidate.id) === String(item.id))
    const price = Number(product?.discountPrice ?? product?.price ?? item.price)
    return sum + Math.max(0, Number.isFinite(price) ? price : 0) * quantity
  }, 0), [cart, products])
  const cartShippingWeightKg = useMemo(() => cart.reduce((totalWeight, item) => {
    const product = products.find((candidate) => String(candidate.id) === String(item.id))
    const weightKg = Math.max(0, Number(product?.weightKg) || 0)
    const quantity = Number.isSafeInteger(item.quantity) && item.quantity > 0 ? item.quantity : 0
    return totalWeight + weightKg * quantity
  }, 0), [cart, products])
  const deliveryMethods = useMemo(() => storefrontShippingRates.map((rate) => ({
      id: rate.id,
      label: `${rate.region} · ${rate.deliveryType}`,
      rate
    })), [storefrontShippingRates])
  const selectedShippingRate = storefrontShippingRates.find((rate) => rate.id === checkoutForm.deliveryMethod)
  const deliveryFee = selectedShippingRate
    ? Number(selectedShippingRate.freeThreshold) > 0 && cartSubtotal >= Number(selectedShippingRate.freeThreshold)
      ? 0
      : Math.max(0, Number(selectedShippingRate.baseFee) || 0) +
        Math.ceil(Math.max(0, Number(selectedShippingRate.additionalFee) || 0) * cartShippingWeightKg)
    : 0
  useEffect(() => {
    if (!deliveryMethods.some((method) => method.id === checkoutForm.deliveryMethod)) {
      setCheckoutForm((current) => deliveryMethods.some((method) => method.id === current.deliveryMethod)
        ? current
        : { ...current, deliveryMethod: deliveryMethods[0]?.id || '' })
    }
  }, [deliveryMethods, checkoutForm.deliveryMethod])
  // No silent fallback to the first account: while the customer is choosing a
  // payment kind (empty id) nothing is selected, and place-order stays blocked.
  const selectedPaymentAccount = paymentMethods.find((payment) => payment.id === checkoutForm.paymentAccountId) || null
  const isCashPayment = selectedPaymentAccount?.type === 'cash' || selectedPaymentAccount?.id === 'cod'
  const activePromotion = promotions.find((promotion) => {
    const code = String(promotion.code || promotion.name || '').trim().toUpperCase()
    const now = new Date().toISOString().slice(0, 10)
    return promotion.enabled !== false && code && code === coupon.trim().toUpperCase() && (!promotion.startsAt || promotion.startsAt <= now) && (!promotion.endsAt || promotion.endsAt >= now) && (!promotion.usageLimit || Number(promotion.usageCount || 0) < Number(promotion.usageLimit)) && cartSubtotal >= Number(promotion.minimumOrder || 0)
  })
  const couponDiscount = activePromotion ? Math.max(0, Math.min(cartSubtotal, activePromotion.type === 'percentage' ? Math.round(cartSubtotal * Number(activePromotion.amount) / 100) : Number(activePromotion.amount))) : 0
  const cartTotal = Math.max(0, cartSubtotal + deliveryFee - couponDiscount)

  function beginCheckout(startStep = 'review') {
    // Prefill the form with the customer's default saved address (or the most recent one),
    // falling back to the signed-in account so checkout never opens with blank required fields.
    const defaultAddress = addressBook.find((address) => address.default) || addressBook[0]
    setCheckoutForm((current) => ({
      ...current,
      name: defaultAddress?.fullName || current.name || user?.name || '',
      phone: defaultAddress?.phone || current.phone || user?.phone || '',
      township: defaultAddress?.township || current.township,
      city: defaultAddress?.region || current.city,
      shippingAddress: defaultAddress?.value || defaultAddress?.addressLine || current.shippingAddress
    }))
    setCheckoutStep(startStep)
    setError('')
    setRoute({ page: 'checkout' })
  }

  // Checkout back button: return to the cart screen, never the step-by-step form.
  function exitCheckoutToCart() {
    setError('')
    setCheckoutStep('review')
    setRoute({ page: 'main' })
    setActiveTab('cart')
  }

  async function submitAuth(event) {
    event.preventDefault()
    setError('')
    setAuthNotice('')
    const form = new FormData(event.currentTarget)
    const isSignup = authMode === 'signup'
    const isPasswordReset = authFlow === 'forgot'
    const password = String(form.get('password') || '')
    if (isSignup && password !== String(form.get('confirmPassword') || '')) {
      setError('Passwords do not match.')
      return
    }
    setAuthBusy(true)
    try {
      const phone = String(form.get('phone') || '').trim()
      if (isPasswordReset) {
        const emailReset = phone.includes('@')
        const response = await fetch(emailReset ? '/api/customer/forgot/request' : '/api/customer/phone/request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(emailReset ? { email: phone } : { phone, mode: 'reset-password' })
        })
        const result = await readJsonResponse(response, 'Unable to send a password reset code.')
        if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to send a password reset code.'))
        if (!result.challengeId) throw new Error('The password reset API returned no verification request.')
        setAuthChallengeId(result.challengeId)
        setAuthResetToken('')
        setAuthOtpPurpose(emailReset ? 'reset-email' : 'reset-password')
        setAuthPhone(result.phone || phone)
        setAuthFlow('otp')
        setAuthNotice(result.developmentOnlyCode
          ? `Local test OTP: ${result.developmentOnlyCode}. No SMS was sent.`
          : result.message || (emailReset
            ? 'A password reset code was sent to your email address.'
            : 'A verification code was sent to your phone.'))
        return
      }
      const identifier = String(form.get('identifier') || '').trim()
      const loginUrl = identifier.includes('@') ? '/api/customer/login' : '/api/customer/phone/login'
      const response = await fetch(isSignup ? '/api/customer/register' : loginUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isSignup
          ? {
              name: String(form.get('name') || ''),
              phone,
              password,
              confirmPassword: String(form.get('confirmPassword') || '')
            }
          : {
              ...(identifier.includes('@') ? { email: identifier } : { identifier }),
              password
            })
      })
      const result = await readJsonResponse(response, isSignup ? 'Unable to create the account.' : 'Unable to log in.')
      if (!response.ok) throw new Error(apiErrorMessage(result, isSignup ? 'Unable to create the account.' : 'Unable to log in.'))
      if (isSignup) {
        if (!result.customer) throw new Error('Unable to create the account.')
        setCartSyncReadyFor('')
        setUser(result.customer)
        setRoute({ page: 'main' })
        setAuthFlow('login')
        return
      }
      if (!result.customer) throw new Error('The login API returned no customer profile.')
      setCartSyncReadyFor('')
      setUser(result.customer)
      setRoute({ page: 'main' })
      setAuthFlow('login')
    } catch (authError) {
      setError(authError?.message || (isSignup ? 'Unable to create the account. Please try again.' : isPasswordReset ? 'Unable to send a verification code. Please try again.' : 'Unable to log in. Please try again.'))
    } finally {
      setAuthBusy(false)
    }
  }

  async function startExternalLogin(provider, link = false) {
    setError('')
    setAuthNotice('')
    if (link) setAccountLinkNotice('')
    setAuthBusy(true)
    try {
      const response = await fetch(`/api/customer/${provider}${link ? '/link' : ''}`)
      const result = await response.json()
      if (!response.ok || !result.url) throw new Error(result.error || `${provider === 'google' ? 'Google' : 'Telegram'} sign-in is not available.`)
      window.location.assign(result.url)
    } catch (authError) {
      if (link) setAccountLinkNotice(authError.message || `Unable to link ${provider}.`)
      else setError(authError.message || `${provider === 'google' ? 'Google' : 'Telegram'} sign-in failed. Please try again.`)
      setAuthBusy(false)
    }
  }

  async function verifyAuthOtp(event) {
    event.preventDefault()
    const otp = String(new FormData(event.currentTarget).get('otp') || '')
    setAuthBusy(true)
    setError('')
    setAuthNotice('')
    try {
      const emailVerification = authOtpPurpose === 'signup'
      const emailPasswordReset = authOtpPurpose === 'reset-email'
      const verificationUrl = emailVerification
        ? '/api/customer/otp/verify'
        : emailPasswordReset
          ? '/api/customer/forgot/verify'
          : '/api/customer/phone/verify'
      const response = await fetch(verificationUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId: authChallengeId, otp })
      })
      const result = await readJsonResponse(response, 'Unable to verify the code.')
      if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to verify the code.'))
      if (emailPasswordReset) {
        if (!result.resetToken) throw new Error('The password reset API returned no reset token.')
        setAuthResetToken(result.resetToken)
        setAuthFlow('reset-password')
        return
      }
      if (!result.customer) throw new Error('The verification API returned no customer profile.')
      setCartSyncReadyFor('')
      setUser(result.customer)
      setError('')
      if (authOtpPurpose === 'reset-password') setAuthFlow('reset-password')
      else {
        setAuthFlow('login')
        setRoute({ page: 'main' })
      }
    } catch (authError) {
      setError(authError.message || 'Unable to verify the code.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function resetCustomerPassword(event) {
    event.preventDefault()
    setAuthBusy(true)
    setError('')
    setAuthNotice('')
    try {
      const form = new FormData(event.currentTarget)
      const password = String(form.get('password') || '')
      const emailReset = authOtpPurpose === 'reset-email'
      const response = await fetch(emailReset ? '/api/customer/forgot/reset' : '/api/customer/phone/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailReset
          ? {
              resetToken: authResetToken,
              password,
              confirmPassword: String(form.get('confirmPassword') || '')
            }
          : { password })
      })
      const result = await readJsonResponse(response, 'Unable to update your password.')
      if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to update your password.'))
      if (emailReset) {
        setAuthResetToken('')
        setAuthOtpPurpose('')
        setAuthFlow('login')
        setAuthMode('signin')
        setAuthNotice('Password updated. Please log in with your new password.')
      } else {
        if (!result.customer) throw new Error('The password API returned no customer profile.')
        setUser(result.customer)
        setCartSyncReadyFor('')
        setRoute({ page: 'main' })
      }
    } catch (authError) {
      setError(authError.message || 'Unable to update your password.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function resendAuthOtp() {
    setAuthBusy(true)
    setError('')
    setAuthNotice('')
    try {
      const emailVerification = authOtpPurpose === 'signup' || authOtpPurpose === 'reset-email'
      const response = await fetch(emailVerification ? '/api/customer/otp/resend' : '/api/customer/phone/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId: authChallengeId })
      })
      const result = await readJsonResponse(response, 'Unable to resend the code.')
      if (!response.ok) throw new Error(result.error || 'Unable to resend the code.')
      if (result.challengeId) setAuthChallengeId(result.challengeId)
      setAuthPhone(result.phone || authPhone)
      setAuthNotice(result.developmentOnlyCode
        ? `Local test OTP: ${result.developmentOnlyCode}. No SMS was sent.`
        : result.message || (emailVerification
          ? 'A verification code was sent to your email address.'
          : 'A verification code was sent to your phone.'))
    } catch (authError) {
      setError(authError.message || 'Unable to resend the code.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function requestRecoveryEmail(event) {
    event.preventDefault()
    setAuthBusy(true)
    setError('')
    setRecoveryEmailNotice('')
    try {
      const email = String(new FormData(event.currentTarget).get('recoveryEmail') || '')
      const response = await fetch('/api/customer/recovery-email/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to send a recovery email code.')
      setRecoveryEmailChallengeId(result.challengeId)
      setRecoveryEmailNotice(result.message || 'A verification code was sent to your email.')
    } catch (recoveryError) {
      setRecoveryEmailNotice(recoveryError.message || 'Unable to send a recovery email code.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function verifyRecoveryEmail(event) {
    event.preventDefault()
    setAuthBusy(true)
    setRecoveryEmailNotice('')
    try {
      const otp = String(new FormData(event.currentTarget).get('recoveryOtp') || '')
      const response = await fetch('/api/customer/recovery-email/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId: recoveryEmailChallengeId, otp })
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to verify the recovery email.')
      setUser(result.customer)
      setRecoveryEmailChallengeId('')
      setRecoveryEmailNotice('Recovery email verified. You can use HTOO email-code password recovery if you lose an external sign-in.')
    } catch (recoveryError) {
      setRecoveryEmailNotice(recoveryError.message || 'Unable to verify the recovery email.')
    } finally {
      setAuthBusy(false)
    }
  }

  const authActions = {
    verifyOtp: verifyAuthOtp,
    resendOtp: resendAuthOtp
  }

  function linkExternalAccount(provider) {
    return startExternalLogin(provider, true)
  }

  function continueAsGuest() {
    setGuestMode(false)
    setRoute({ page: 'auth' })
  }

  function addToCart(product, quantity = 1) {
    const variants = product.selectedVariants || {}
    const availableStock = getProductStock(product, variants)
    if (!Number.isInteger(quantity) || quantity < 1 || !availableStock) {
      setError('This item is out of stock.')
      return false
    }
    const { sizes, colors } = getProductVariants(product)
    if ((sizes.length && !sizes.includes(variants.size)) || (colors.length && !colors.includes(variants.color))) {
      setError('Choose an available size and color before adding this product.')
      return false
    }
    const cartKey = `${product.id}:${variants.size || ''}:${variants.color || ''}`
    const inCart = cart.filter((item) => String(item.id) === String(product.id) &&
      (!hasVariantStock(product) || variantStockKey(item.variants) === variantStockKey(variants)))
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0)
    if (inCart + quantity > availableStock) {
      setError(`Only ${availableStock} item(s) are available.`)
      return false
    }
    setError('')
    setCart((current) => {
      const existing = current.find((item) => (item.cartKey || `${item.id}:${item.variants?.size || ''}:${item.variants?.color || ''}`) === cartKey)
      if (existing) return current.map((item) => (item.cartKey || `${item.id}:${item.variants?.size || ''}:${item.variants?.color || ''}`) === cartKey ? { ...item, quantity: item.quantity + quantity } : item)
      return [...current, { id: product.id, cartKey, name: product.name, price: product.price, image: product.image, sku: product.sku, variants, quantity, selected: true }]
    })
    return true
  }

  function buyOrderAgain(order) {
    let added = 0
    for (const line of order?.items || []) {
      const product = products.find((item) => String(item.id) === String(line.productId || line.id))
      if (product && addToCart({ ...product, selectedVariants: line.variants || {} }, Math.max(1, Number(line.quantity) || 1))) added += 1
    }
    if (added) setActiveTab('cart')
    if (!added) setError('The products in this order are no longer available.')
  }

  async function cancelCustomerOrder(order) {
    if (!order?.id || !window.confirm(`Cancel order #${order.orderNumber || order.id}?`)) return
    try {
      const response = await fetch(`/api/customer/orders/${encodeURIComponent(order.id)}/cancel`, {
        method: 'POST',
        headers: user?.id ? {} : { 'X-Guest-Order-Key': getGuestOrderAccessKey() }
      })
      const result = await readJsonResponse(response, 'Unable to cancel this order.')
      if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to cancel this order.'))
      const updated = mapCustomerOrder(result.order)
      setOrders((current) => current.map((item) => item.id === updated.id ? updated : item))
      setSelectedOrder(updated)
      setError('')
    } catch (cancelError) {
      setError(cancelError.message || 'Unable to cancel this order.')
    }
  }

  function updateQuantity(id, amount) {
    setCart((current) => current
      .map((item) => {
        if ((item.cartKey || item.id) !== id) return item
        const product = products.find((candidate) => String(candidate.id) === String(item.id))
        const stock = product ? getProductStock(product, item.variants) : item.quantity
        return { ...item, quantity: Math.max(1, Math.min(stock || 1, item.quantity + amount)) }
      })
      .filter((item) => item.quantity > 0))
  }

  function removeFromCart(id) {
    setCart((current) => current.filter((item) => (item.cartKey || item.id) !== id))
  }

  function toggleWishlist(productId) {
    setWishlist((current) => current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId])
  }

  function saveSearch() {
    if (!searchQuery.trim()) return
    setRecentSearches((current) => [searchQuery.trim(), ...current.filter((item) => item !== searchQuery.trim())].slice(0, 5))
  }

  function moveWishlistItemToCart(productId) {
    const product = products.find((item) => item.id === productId)
    if (!product || !addToCart(product)) return false
    setWishlist((current) => current.filter((id) => id !== productId))
    return true
  }

  function persistGuestAddressBook(next) {
    try {
      const books = JSON.parse(localStorage.getItem('hto_customer_addresses') || '{}')
      localStorage.setItem('hto_customer_addresses', JSON.stringify({ ...books, guest: next }))
    } catch (storageError) {
      console.warn('[account] Could not persist guest saved addresses.', storageError)
      throw new Error('Unable to save your address on this device.')
    }
  }

  async function addAddress(address) {
    try {
      let savedAddress
      if (user?.id) {
        const response = await fetch('/api/customer/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(address)
        })
        const result = await readJsonResponse(response, 'Unable to save your address.')
        if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to save your address.'))
        savedAddress = result.address
      } else {
        const id = globalThis.crypto?.randomUUID?.() || `address-${Date.now()}-${Math.random().toString(36).slice(2)}`
        savedAddress = { ...address, id, default: Boolean(address.default) || !addressBook.length }
        const next = savedAddress.default
          ? [savedAddress, ...addressBook.map((item) => ({ ...item, default: false }))]
          : [...addressBook, savedAddress]
        persistGuestAddressBook(next)
      }
      setAddressBook((current) => savedAddress.default
        ? [savedAddress, ...current.map((item) => ({ ...item, default: false }))]
        : [savedAddress, ...current])
      setError('')
      return savedAddress
    } catch (saveError) {
      setError(saveError.message || 'Unable to save your address.')
      return null
    }
  }

  async function updateAddress(addressId, patch) {
    try {
      let updatedAddress
      if (user?.id) {
        const response = await fetch(`/api/customer/addresses/${encodeURIComponent(addressId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch)
        })
        const result = await readJsonResponse(response, 'Unable to update your address.')
        if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to update your address.'))
        updatedAddress = result.address
      } else {
        updatedAddress = { ...addressBook.find((item) => item.id === addressId), ...patch }
        const next = addressBook.map((item) => item.id === addressId
          ? updatedAddress
          : patch.default ? { ...item, default: false } : item)
        persistGuestAddressBook(next)
      }
      setAddressBook((current) => current.map((item) => item.id === addressId
        ? updatedAddress
        : updatedAddress.default ? { ...item, default: false } : item))
      setError('')
      return true
    } catch (updateError) {
      setError(updateError.message || 'Unable to update your address.')
      return false
    }
  }

  async function removeAddress(addressId) {
    try {
      if (user?.id) {
        const response = await fetch(`/api/customer/addresses/${encodeURIComponent(addressId)}`, { method: 'DELETE' })
        const result = await readJsonResponse(response, 'Unable to delete your address.')
        if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to delete your address.'))
      }
      const next = addressBook.filter((item) => item.id !== addressId)
      if (!next.some((item) => item.default) && next.length) next[0] = { ...next[0], default: true }
      if (!user?.id) persistGuestAddressBook(next)
      setAddressBook(next)
      setError('')
      return true
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to delete your address.')
      return false
    }
  }

  async function updateProfile(profile) {
    const response = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(profile.name || profile.full_name || ''),
        phone: String(profile.phone || '')
      })
    })
    const result = await readJsonResponse(response, 'Unable to update your profile.')
    if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to update your profile.'))
    if (!result.customer) throw new Error('The customer API returned no updated profile.')
    setUser(result.customer)
    return result.customer
  }

  function validateCheckoutStep(step) {
    const checkoutCart = cart
    if (!checkoutCart.length) return 'Your cart is empty.'
    if (step === 1) {
      if (!checkoutForm.name.trim()) return 'Enter your full name.'
      if (!checkoutForm.phone.trim()) return 'Enter your phone number.'
      if (!/^(?:\+?95|0)\d{7,13}$/.test(checkoutForm.phone.replace(/[\s()-]/g, ''))) return 'Enter a valid phone number.'
      if (!checkoutForm.shippingAddress.trim()) return 'Enter your complete delivery address.'
    }
    if (step === 2 && !selectedPaymentAccount) return 'No active payment account is available. Please contact the shop.'
    if (step === 3 && !isCashPayment && !paymentSlip) return 'Upload your payment slip to continue.'
    if (step >= 4) {
      if (!Number.isFinite(cartTotal) || cartTotal <= 0) return 'Check your cart and order total before continuing.'
      const unavailable = checkoutCart.find((item) => {
        const product = products.find((candidate) => String(candidate.id) === String(item.id))
        if (!product || product.enabled === false || !Number.isInteger(item.quantity) || item.quantity < 1 ||
          item.quantity > getProductStock(product, item.variants)) return true
        const { sizes, colors } = getProductVariants(product)
        return (sizes.length > 0 && !sizes.includes(item.variants?.size)) ||
          (colors.length > 0 && !colors.includes(item.variants?.color))
      })
      if (unavailable) return `${unavailable.name} is no longer available in the selected quantity.`
    }
    return ''
  }

  function handlePaymentSlip(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Choose a JPG, PNG, or WebP payment slip no larger than 5 MB.')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => { setPaymentSlip(String(reader.result || '')); setError('') }
    reader.onerror = () => setError('Unable to read that image. Please choose another file.')
    reader.readAsDataURL(file)
  }

  async function placeOrder() {
    console.info('[checkout] Place order requested', {
      itemCount: cart.length,
      paymentAccountId: selectedPaymentAccount?.id || null,
      hasPaymentSlip: Boolean(paymentSlip)
    })
    try {
      const validationMessage = [1, 2, 3, 4].map(validateCheckoutStep).find(Boolean)
      if (validationMessage) {
        console.warn('[checkout] Validation failed', validationMessage)
        setError(validationMessage)
        return
      }
      if (!selectedPaymentAccount || (!isCashPayment && !paymentSlip)) {
        const message = 'Select an active payment method and upload the payment slip.'
        console.warn('[checkout] Payment validation failed')
        setError(message)
        return
      }

      const checkoutCart = cart
      if (!checkoutCart.length) {
        setError('Your cart is empty.')
        return
      }
      // Saving the account cart must finish before the order is sent, otherwise the server
      // still has an older cart and rejects the order as "changed".
      if (user?.id) {
        try {
          await (cartSyncRef.current || syncCartToAccount(checkoutCart))
        } catch (syncError) {
          setError(syncError.message || 'Unable to sync your cart with your account. Please try again.')
          return
        }
      }
      const orderItems = buildCartPayload(checkoutCart)
      if (!orderItems.length) {
        setError('Your cart is empty.')
        return
      }
      const order = {
        customer: {
          userId: user?.id || null,
          name: checkoutForm.name,
          phone: checkoutForm.phone,
          email: String(user?.email || checkoutForm.email || '').trim(),
          township: checkoutForm.township,
          city: checkoutForm.city,
          address: checkoutForm.shippingAddress
        },
        items: orderItems,
        subtotal: cartSubtotal,
        deliveryFee,
        discount: couponDiscount,
        couponCode: activePromotion ? String(activePromotion.code || activePromotion.name) : '',
        deliveryMethod: checkoutForm.deliveryMethod,
        paymentAccountId: selectedPaymentAccount.id,
        receipt: paymentSlip ? { dataUrl: paymentSlip } : null
      }
      // Lines already represented in this order must not be retried if the response was
      // lost, so drop the cart before every attempt and restore it when the server says no.
      const orderedCart = checkoutCart
      const orderedLineKeys = new Set(orderItems.map(cartLineKey))
      const dropOrderedLines = (items) => items.filter((item) => !orderedLineKeys.has(cartLineKey(item)))
      if (user?.id) setCart((current) => dropOrderedLines(current))

      console.info('[checkout] Sending order request', {
        method: 'POST',
        url: '/api/orders',
        itemCount: order.items.length,
        paymentAccountId: order.paymentAccountId,
        hasPaymentSlip: Boolean(order.receipt)
      })
      const orderRequestKey = getOrderRequestKey()
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': orderRequestKey,
          ...(!user?.id ? { 'X-Guest-Order-Key': getGuestOrderAccessKey() } : {})
        },
        body: JSON.stringify(order)
      })
      let result
      try {
        result = await response.json()
      } catch (responseError) {
        console.error('[checkout] Could not read order API response', {
          status: response.status,
          error: responseError
        })
        // The network layer refused or dropped the request, so it was never processed:
        // put the cart back and allow a clean retry with a fresh request key.
        if (!response.status) {
          clearOrderRequestKey()
          setCart((current) => mergeCartLines(current, orderedCart))
        }
        setError('Unable to confirm your order. Please check My Orders before trying again.')
        return
      }
      console.info('[checkout] Order API response received', {
        status: response.status,
        ok: response.ok,
        orderId: result.order?.id || null
      })
      if (!response.ok) {
        if (response.status >= 400 && response.status < 500) clearOrderRequestKey()
        console.error('[checkout] Order API rejected the request', {
          status: response.status,
          error: result.error || 'Unable to place order.'
        })
        setCart((current) => mergeCartLines(current, orderedCart))
        setError(result.error || 'Unable to place order. Please check your details and try again.')
        return
      }
      if (!result.ok || !result.order?.id) {
        console.error('[checkout] Order API returned an incomplete success response')
        setCart((current) => mergeCartLines(current, orderedCart))
        setError('Unable to confirm your order. Please check My Orders before trying again.')
        return
      }

      const savedOrder = result.order
      clearOrderRequestKey()
      console.info('[checkout] Order saved; clearing cart and opening confirmation', {
        orderId: savedOrder.id
      })
      const mappedOrder = mapCustomerOrder(savedOrder)
      setOrders((current) => [mappedOrder, ...current.filter((item) => item.id !== mappedOrder.id)])
      setSelectedOrder(mappedOrder)
      // The server has already consumed the ordered lines; mirror exactly what is left.
      setCart((current) => mergeCartLines(current, remainingCartFor(savedOrder, orderedCart, checkoutCart)))
      setPaymentSlip('')
      setCoupon('')
      try { localStorage.removeItem('hto_checkout_draft') } catch (storageError) { console.warn('[checkout] Could not clear checkout draft.', storageError) }
      setError('')
      setRoute({ page: 'confirmation' })
      return mappedOrder
    } catch (submitError) {
      console.error('[checkout] Unexpected error while placing order', submitError)
      const detail = submitError?.message || String(submitError)
      setError(import.meta.env.DEV
        ? `Unable to place order: ${detail}`
        : 'Unable to place order. Please check your payment slip and try again.')
      return null
    }
  }

  async function logout() {
    try {
      const response = await fetch('/api/customer/logout', { method: 'POST', credentials: 'same-origin' })
      const result = await readJsonResponse(response, 'Unable to end the customer session.')
      if (!response.ok) throw new Error(apiErrorMessage(result, 'Unable to end the customer session.'))
    } catch (logoutError) {
      console.warn('[auth] Sign-out failed.', logoutError)
    }
    try { localStorage.removeItem('hto_guest_mode') } catch {}
    setCartSyncReadyFor('')
    setUser(null)
    setGuestMode(false)
    setAuthFlow('login')
    setAuthMode('signin')
    setRoute({ page: 'auth' })
  }

  async function deleteAccount() {
    const response = await fetch('/api/customer/account', { method: 'DELETE' })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Unable to delete your account.')
    if (user?.id) {
      saveCart(user.id, [])
      saveWishlist(user.id, [])
    }
    setCart([])
    setWishlist([])
    setAddressBook([])
    setOrders([])
    setUser(null)
    setGuestMode(false)
    setCartSyncReadyFor('')
    setRoute({ page: 'auth' })
    try {
      localStorage.removeItem('hto_checkout_draft')
      const books = JSON.parse(localStorage.getItem('hto_customer_addresses') || '{}')
      delete books[user?.id || 'guest']
      localStorage.setItem('hto_customer_addresses', JSON.stringify(books))
      localStorage.removeItem(GUEST_CART_KEY)
      localStorage.removeItem(GUEST_WISHLIST_KEY)
    } catch (storageError) {
      console.warn('[account] Could not clear local customer data after account deletion.', storageError)
    }
  }

  const getDeliveryTrackingUrl = (companyName, trackingNumber) => {
    const company = storefrontDeliveryCompanies.find((item) => item.name === companyName)
    if (!company?.trackingUrl || !trackingNumber) return ''
    try {
      const target = company.trackingUrl.replace(/\{CODE\}/gi, encodeURIComponent(trackingNumber))
      const url = new URL(target, window.location.origin)
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : ''
    } catch (trackingError) {
      console.warn('[delivery] Invalid tracking URL configured for delivery company.', trackingError)
      return ''
    }
  }

  const sharedProps = {
    route,
    setRoute,
    authMode,
    setAuthMode,
    authFlow,
    setAuthFlow,
    authOtpPurpose,
    authPhone,
    setAuthPhone,
    authActions,
    accountLinkNotice,
    linkGoogle: () => linkExternalAccount('google'),
    linkTelegram: () => linkExternalAccount('telegram'),
    loginTelegram: () => startExternalLogin('telegram'),
    authBusy,
    authNotice,
    recoveryEmailChallengeId,
    recoveryEmailNotice,
    requestRecoveryEmail,
    verifyRecoveryEmail,
    user,
    storefrontBanners,
    storefrontSections,
    storefrontLayout,
    storefrontHelpItems,
    storefrontDeliveryCompanies,
    getDeliveryTrackingUrl,
    supportChannels,
    supportChannelsLoading,
    supportChannelsError,
    loadSupportChannels,
    storefrontNotifications,
    language,
    setLanguage: changeCustomerLanguage,
    guestMode,
    products,
    catalogStatus,
    cart,
    wishlist,
    activeTab,
    setActiveTab,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    recentSearches,
    setRecentSearches,
    sortBy,
    setSortBy,
    filters,
    setFilters,
    coupon,
    setCoupon,
    checkoutStep,
    setCheckoutStep,
    addressBook,
    paymentMethods,
    promotions,
    paymentSlip,
    setPaymentSlip,
    orders,
    ordersLoading,
    ordersError,
    selectedOrder,
    setSelectedOrder,
    error,
    setError,
    settings,
    checkoutForm,
    setCheckoutForm,
    allBrands,
    filteredProducts,
    wishlistProducts,
    cartSubtotal,
    cartShippingWeightKg,
    deliveryFee,
    selectedPaymentAccount,
    isCashPayment,
    activePromotion,
    couponDiscount,
    cartTotal,
    beginCheckout,
    exitCheckoutToCart,
    submitAuth,
    resetCustomerPassword,
    continueAsGuest,
    addToCart,
    updateQuantity,
    removeFromCart,
    toggleWishlist,
    saveSearch,
    moveWishlistItemToCart,
    addAddress,
    updateAddress,
    removeAddress,
    deleteAccount,
    updateProfile,
    validateCheckoutStep,
    handlePaymentSlip,
    placeOrder,
    buyOrderAgain,
    cancelCustomerOrder,
    logout,
    MAIN_TABS,
    CATEGORY_TREE: categoryTree,
    storefrontCategories,
    DELIVERY_METHODS: deliveryMethods,
    formatPrice
  }

  const allAvailableProducts = useMemo(() => {
    return Array.isArray(products) ? products.filter(Boolean) : []
  }, [products])

  const htooWishlistItems = useMemo(() => {
    const list = Array.isArray(wishlist) ? wishlist : []
    return allAvailableProducts.filter((p) =>
      list.some((item) => (typeof item === 'object' ? String(item?.id) : String(item)) === String(p.id))
    )
  }, [allAvailableProducts, wishlist])

  const handleHtooAddToCart = (product, quantity = 1) => {
    if (!product) return false
    const qty = Math.max(1, Math.trunc(Number(product?.quantity || quantity || 1)))
    const dbProduct = products.find((p) => String(p.id) === String(product.id || product.productId))
    if (!dbProduct) {
      setError('This product is currently unavailable.')
      return false
    }
    const { sizes, colors } = getProductVariants(dbProduct)
    let selectedVariants = product.selectedVariants || product.variants || {}
    if ((sizes.length && !sizes.includes(selectedVariants.size)) || (colors.length && !colors.includes(selectedVariants.color))) {
      // Pick the first in-stock variant combination if quick-added from a product card
      const candidateSize = sizes.length ? (sizes.find((s) => getProductStock(dbProduct, { size: s, color: colors[0] || '' }) > 0) || sizes[0]) : ''
      const candidateColor = colors.length ? (colors.find((c) => getProductStock(dbProduct, { size: candidateSize, color: c }) > 0) || colors[0]) : ''
      selectedVariants = {
        ...(candidateSize ? { size: candidateSize } : {}),
        ...(candidateColor ? { color: candidateColor } : {})
      }
    }
    return addToCart({ ...dbProduct, selectedVariants }, qty)
  }

  const handleHtooOrderSubmit = async (orderPayload) => {
    const selectedCart = cart.filter((item) => item.selected !== false)
    if (!selectedCart.length) {
      throw new Error('Select available cart items before ordering.')
    }

    // Sync the customer's cart with the server BEFORE submitting POST /api/orders,
    // otherwise server.js rejects the order with 409 "Your selected cart items changed."
    if (user?.id) {
      if (cartSyncRef.current) {
        try { await cartSyncRef.current } catch {}
      }
      await syncCartToAccount(cart)
    }

    const orderItems = buildCartPayload(selectedCart).map((item) => ({ ...item, selected: true }))
    if (!orderItems.length) {
      throw new Error('Your cart is empty.')
    }

    const orderRequestKey = getOrderRequestKey()
    const resolvedSubtotal = orderItems.reduce((sum, item) => {
      const product = products.find((candidate) => String(candidate.id) === String(item.productId))
      const price = Number(product?.discountPrice ?? product?.price ?? 0)
      return sum + Math.max(0, Number.isFinite(price) ? price : 0) * item.quantity
    }, 0)

    const payload = {
      customer: {
        userId: user?.id || null,
        name: String(orderPayload.recipientName || orderPayload.customer?.name || '').trim(),
        phone: String(orderPayload.recipientPhone || orderPayload.customer?.phone || '').trim(),
        email: String(user?.email || orderPayload.customer?.email || '').trim(),
        township: String(orderPayload.shippingAddress?.township || orderPayload.customer?.township || '').trim(),
        city: String(orderPayload.shippingAddress?.city || orderPayload.customer?.city || '').trim(),
        address: String(orderPayload.customer?.address || orderPayload.shippingAddress?.addressLine || '').trim(),
        deliveryAddress: orderPayload.shippingAddress || null
      },
      items: orderItems,
      subtotal: resolvedSubtotal,
      deliveryFee: Number(orderPayload.deliveryFee || 0),
      discount: Number(orderPayload.discount || couponDiscount || 0),
      couponCode: String(orderPayload.couponCode || (activePromotion ? (activePromotion.code || activePromotion.name) : '') || '').trim(),
      deliveryMethod: String(orderPayload.deliveryMethod || deliveryMethods[0]?.id || ''),
      paymentMethod: String(orderPayload.paymentMethod || ''),
      paymentAccountId: String(orderPayload.paymentAccountId || ''),
      receipt: orderPayload.paymentSlip ? { dataUrl: orderPayload.paymentSlip } : null
    }

    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': orderRequestKey,
        ...(!user?.id ? { 'X-Guest-Order-Key': getGuestOrderAccessKey() } : {})
      },
      body: JSON.stringify(payload)
    })

    const result = await readJsonResponse(response, 'Unable to place order.')
    if (!response.ok) {
      if (response.status >= 400 && response.status < 500) clearOrderRequestKey()
      throw new Error(apiErrorMessage(result, 'Unable to place order.'))
    }

    if (result.order) {
      clearOrderRequestKey()
      const savedOrder = mapCustomerOrder(result.order)
      setOrders((current) => [savedOrder, ...current.filter((o) => o.id !== savedOrder.id)])
      setSelectedOrder(savedOrder)
      setCart((current) => remainingCartFor(result.order, selectedCart, current))
      setPaymentSlip('')
      setCoupon('')
      try { localStorage.removeItem('hto_checkout_draft') } catch {}
      if (!user?.id) {
        try { localStorage.setItem('hto_guest_mode', 'true') } catch {}
        setGuestMode(true)
      }
      setError('')
      return savedOrder
    }
    return result
  }

  return (
    <HtooCustomerApp
      user={user}
      catalogStatus={catalogStatus}
      cart={cart}
      wishlist={htooWishlistItems}
      orders={orders}
      storefrontCategories={storefrontCategories}
      storefrontBanners={storefrontBanners}
      storefrontNotifications={storefrontNotifications}
      products={products}
      deliveryMethods={deliveryMethods}
      cartShippingWeightKg={cartShippingWeightKg}
      addresses={addressBook}
      addressBook={addressBook}
      onAddAddress={addAddress}
      onUpdateAddress={updateAddress}
      onRemoveAddress={removeAddress}
      paymentMethods={paymentMethods}
      promotions={promotions}
      coupon={coupon}
      setCoupon={setCoupon}
      activePromotion={activePromotion}
      couponDiscount={couponDiscount}
      settings={settings}
      language={language}
      authReady={customerSessionReady}
      onLanguageChange={changeCustomerLanguage}
      onPageChange={(page) => setRoute({ page: page === 'checkout' ? 'checkout' : 'main' })}
      onClearError={() => setError('')}
      onAddToCart={handleHtooAddToCart}
      onUpdateCartQuantity={(item, newQty) => {
        const currentQty = Number(item.quantity) || 1
        const delta = newQty - currentQty
        if (newQty <= 0) {
          removeFromCart(item.cartKey || item.id)
        } else {
          updateQuantity(item.cartKey || item.id, delta)
        }
      }}
      onRemoveCartItem={(item) => {
        removeFromCart(item.cartKey || item.id)
      }}
      onToggleSelectCartItem={(item) => {
        setCart((current) => current.map((i) => {
          if ((i.cartKey || i.id) === (item.cartKey || item.id)) {
            return { ...i, selected: i.selected === false }
          }
          return i
        }))
      }}
      onSelectAllCart={(selectAll) => {
        setCart((current) => current.map((i) => ({ ...i, selected: selectAll })))
      }}
      onToggleWishlist={(product) => {
        toggleWishlist(product.id)
      }}
      onSubmitOrder={handleHtooOrderSubmit}
      authMode={authMode}
      setAuthMode={setAuthMode}
      authFlow={authFlow}
      setAuthFlow={setAuthFlow}
      otpPurpose={authOtpPurpose}
      authPhone={authPhone}
      setAuthPhone={setAuthPhone}
      authBusy={authBusy}
      authError={error}
      authNotice={authNotice}
      setAuthError={setError}
      onAuthSubmit={submitAuth}
      onOtpSubmit={verifyAuthOtp}
      onResetPassword={resetCustomerPassword}
      onResendOtp={resendAuthOtp}
      onTelegramLogin={() => startExternalLogin('telegram')}
      onLogout={logout}
      onContactSupport={loadSupportChannels}
    />
  )
}
