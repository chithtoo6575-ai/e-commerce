const CUSTOMER_BOTTOM_NAV_PAGES = new Set(['home', 'categories', 'cart', 'favorite', 'account'])

export function shouldShowCustomerBottomNav(page, pathname = window.location.pathname) {
  const normalizedPath = String(pathname || '').toLowerCase()
  if (normalizedPath.includes('/admin') || normalizedPath.includes('/staff') || normalizedPath.includes('owner-login') || normalizedPath.includes('staff-login')) return false
  return CUSTOMER_BOTTOM_NAV_PAGES.has(page)
}
