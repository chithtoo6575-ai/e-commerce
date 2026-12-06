import React, { useState, useEffect } from 'react'
import './htoo.css'
import { TranslationProvider, translateDom } from '../lib/i18n'
import HtooHeader from './HtooHeader'
import HtooBottomNav from './HtooBottomNav'
import HtooNotificationsModal from './HtooNotificationsModal'

// Pages
import HomePage from './pages/HomePage'
import CategoriesPage from './pages/CategoriesPage'
import ProductListingPage from './pages/ProductListingPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import FavoritePage from './pages/FavoritePage'
import OrdersPage from './pages/OrdersPage'
import OrderDetailsPage from './pages/OrderDetailsPage'
import ProfilePage from './pages/ProfilePage'
import AddressesPage from './pages/AddressesPage'
import AuthPage from './pages/AuthPage'
import { shouldShowCustomerBottomNav } from './navigationVisibility'

export default function HtooCustomerApp({
  user,
  authReady = false,
  products = [],
  catalogStatus = 'ready',
  cart = [],
  wishlist = [],
  orders = [],
  storefrontCategories = [],
  storefrontBanners = [],
  paymentMethods = [],
  deliveryMethods = [],
  cartShippingWeightKg = 0,
  addresses = [],
  onAddAddress,
  settings = {},
  language = 'en',
  onLanguageChange,
  // Cart Actions
  onAddToCart,
  onUpdateCartQuantity,
  onRemoveCartItem,
  onToggleSelectCartItem,
  onSelectAllCart,
  // Wishlist Action
  onToggleWishlist,
  // Order Action
  onSubmitOrder,
  // Auth Actions
  authMode = 'signin',
  setAuthMode,
  authFlow = 'login',
  setAuthFlow,
  otpPurpose = '',
  authPhone = '',
  setAuthPhone,
  authBusy = false,
  authError = '',
  authNotice = '',
  setAuthError,
  onAuthSubmit,
  onOtpSubmit,
  onResetPassword,
  onResendOtp,
  onTelegramLogin,
  onLogout,
  // Addresses
  addressBook = [],
  onUpdateAddress,
  onRemoveAddress,
  // Support
  onContactSupport
}) {
  useEffect(() => translateDom(document.querySelector('.htoo-app-container'), language), [language])
  // Navigation State
  // Pages: 'home' | 'categories' | 'listing' | 'product' | 'cart' | 'checkout' | 'favorite' | 'orders' | 'order-details' | 'account' | 'auth'
  const [activeTab, setActiveTab] = useState('home')
  const [currentPage, setCurrentPage] = useState('auth')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  // Handle Bottom Nav clicks
  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    if (tabId === 'home') {
      setCurrentPage('home')
    } else if (tabId === 'categories') {
      setCurrentPage('categories')
    } else if (tabId === 'cart') {
      setCurrentPage('cart')
    } else if (tabId === 'favorite') {
      setCurrentPage('favorite')
    } else if (tabId === 'account') {
      setCurrentPage('account')
    }
  }

  const safeScrollToTop = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch {
      try { window.scrollTo(0, 0) } catch {}
    }
  }

  // Navigating to Product Details
  const handleSelectProduct = (product) => {
    setSelectedProduct(product)
    setCurrentPage('product')
    safeScrollToTop()
  }

  // Navigating to Category Listing
  const handleSelectCategory = (categoryName) => {
    setSelectedCategory(categoryName)
    setCurrentPage('listing')
    safeScrollToTop()
  }

  // Navigating to All Products Listing
  const handleViewAllProducts = () => {
    setSelectedCategory('')
    setSearchQuery('')
    setCurrentPage('listing')
    safeScrollToTop()
  }

  // Searching from Header
  const handleSearch = (query) => {
    setSearchQuery(query)
    setSelectedCategory('')
    setCurrentPage('listing')
    safeScrollToTop()
  }

  // Add to cart with feedback
  const handleAddToCart = (product) => {
    if (onAddToCart) {
      const added = onAddToCart(product)
      if (added) showToast(`Added "${product.name}" to cart`)
      return added
    }
    return false
  }

  // Buy Now: Add to cart and immediately proceed to Checkout
  const handleBuyNow = (product) => {
    const added = handleAddToCart(product)
    if (!added) return
    setCurrentPage('checkout')
    safeScrollToTop()
  }

  // Wishlist / Favorite toggle
  const handleToggleFavorite = (product) => {
    if (onToggleWishlist) {
      onToggleWishlist(product)
      const isFav = wishlist.some((f) => String(f.id) === String(product.id))
      showToast(isFav ? `Removed from Favorites` : `Added to Favorites ❤️`)
    }
  }

  // Checkout submission
  const handleOrderSubmission = async (orderPayload) => {
    if (onSubmitOrder) {
      const result = await onSubmitOrder(orderPayload)
      showToast('Order submitted successfully!')
      return result
    }
  }

  const cartTotalCount = Array.isArray(cart)
    ? cart.reduce((total, item) => total + (Number(item?.quantity) || 1), 0)
    : 0

  useEffect(() => {
    if (!authReady) return
    if (user && currentPage === 'auth') {
      setCurrentPage('home')
      setActiveTab('home')
    } else if (!user && currentPage !== 'auth') {
      setCurrentPage('auth')
    }
  }, [authReady, user, currentPage])

  // Determine which page content to render
  const renderContent = () => {
    const page = user ? (currentPage === 'auth' ? 'home' : currentPage) : 'auth'
    switch (page) {
      case 'home':
        return (
          <HomePage
            products={products}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onSelectCategory={handleSelectCategory}
            onViewAllProducts={handleViewAllProducts}
            categories={storefrontCategories}
            banners={storefrontBanners}
            favorites={wishlist}
            onToggleFavorite={handleToggleFavorite}
          />
        )

      case 'categories':
        return (
          <CategoriesPage
            categories={storefrontCategories}
            onSelectCategory={handleSelectCategory}
            onBack={() => {
              setCurrentPage('home')
              setActiveTab('home')
            }}
          />
        )

      case 'listing':
        return (
          <ProductListingPage
            products={products}
            categories={storefrontCategories}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onBack={() => setCurrentPage('home')}
            onSearch={handleSearch}
            favorites={wishlist}
            onToggleFavorite={handleToggleFavorite}
          />
        )

      case 'product':
        return (
          <ProductDetailsPage
            product={selectedProduct}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onBack={() => setCurrentPage('home')}
            isFavorite={Array.isArray(wishlist) && wishlist.some((f) => (typeof f === 'object' ? String(f?.id) : String(f)) === String(selectedProduct?.id))}
            onToggleFavorite={handleToggleFavorite}
            relatedProducts={(Array.isArray(products) ? products : []).filter((p) => p && p.category === selectedProduct?.category && String(p.id) !== String(selectedProduct?.id))}
            onSelectProduct={handleSelectProduct}
          />
        )

      case 'cart':
        return (
          <CartPage
            cart={cart}
            onUpdateQuantity={onUpdateCartQuantity}
            onRemoveItem={onRemoveCartItem}
            onToggleSelect={onToggleSelectCartItem}
            onSelectAll={onSelectAllCart}
            onProceedToCheckout={() => setCurrentPage('checkout')}
            onStartShopping={() => {
              setCurrentPage('home')
              setActiveTab('home')
            }}
          />
        )

      case 'checkout':
        return (
          <CheckoutPage
            cart={cart}
            products={products}
            customer={user}
            addresses={addresses}
            onAddAddress={onAddAddress}
            paymentMethods={paymentMethods}
            deliveryMethods={deliveryMethods}
            cartShippingWeightKg={cartShippingWeightKg}
            settings={settings}
            onSubmitOrder={handleOrderSubmission}
            onBack={() => setCurrentPage('cart')}
            onViewOrder={(order) => {
              setSelectedOrder(order)
              setCurrentPage('order-details')
            }}
          />
        )

      case 'favorite':
        return (
          <FavoritePage
            favorites={wishlist}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onToggleFavorite={handleToggleFavorite}
            onStartShopping={() => {
              setCurrentPage('home')
              setActiveTab('home')
            }}
          />
        )

      case 'orders':
        return (
          <OrdersPage
            orders={orders}
            onSelectOrder={(order) => {
              setSelectedOrder(order)
              setCurrentPage('order-details')
            }}
            onBack={() => {
              setCurrentPage('account')
              setActiveTab('account')
            }}
            onStartShopping={() => {
              setCurrentPage('home')
              setActiveTab('home')
            }}
          />
        )

      case 'order-details':
        return (
          <OrderDetailsPage
            order={selectedOrder}
            onBack={() => {
              setCurrentPage('orders')
            }}
            onContactSupport={onContactSupport}
          />
        )

      case 'addresses':
        return (
          <AddressesPage
            addresses={addressBook}
            onBack={() => {
              setCurrentPage('account')
              setActiveTab('account')
            }}
            onAddAddress={onAddAddress}
            onUpdateAddress={onUpdateAddress}
            onRemoveAddress={onRemoveAddress}
          />
        )

      case 'account':
        return (
          <ProfilePage
            customer={user}
            ordersCount={Array.isArray(orders) ? orders.length : 0}
            favoritesCount={Array.isArray(wishlist) ? wishlist.length : 0}
            addresses={addressBook}
            onOpenOrders={() => setCurrentPage('orders')}
            onOpenAddresses={() => setCurrentPage('addresses')}
            onOpenFavorites={() => {
              setCurrentPage('favorite')
              setActiveTab('favorite')
            }}
            onOpenAuth={() => setCurrentPage('auth')}
            onLogout={onLogout}
            language={language}
            onChangeLanguage={onLanguageChange}
            onContactSupport={onContactSupport}
          />
        )

      case 'auth':
        return (
          <AuthPage
            authMode={authMode}
            setAuthMode={setAuthMode}
            authFlow={authFlow}
            setAuthFlow={setAuthFlow}
            otpPurpose={otpPurpose}
            error={authError}
            notice={authNotice}
            setError={setAuthError}
            onSubmit={async (e) => {
              const res = await onAuthSubmit(e)
              if (res !== false) {
                setCurrentPage('home')
                setActiveTab('home')
              }
            }}
            onOtpSubmit={async (e) => {
              const res = await onOtpSubmit(e)
              if (res !== false) {
                setCurrentPage('home')
                setActiveTab('home')
              }
            }}
            onResetPassword={onResetPassword}
            onResendOtp={onResendOtp}
            busy={authBusy}
            authPhone={authPhone}
            setAuthPhone={setAuthPhone}
            onTelegramLogin={onTelegramLogin}
          />
        )

      default:
        return null
    }
  }

  // Show header on home, or pages without dedicated subpage header
  const visiblePage = user ? (currentPage === 'auth' ? 'home' : currentPage) : 'auth'
  const showHeader = Boolean(user) && visiblePage === 'home'

  return (
    <TranslationProvider language={language} onChange={onLanguageChange}>
      <div className="htoo-app-container">
      {!authReady ? (
        <div className="htoo-page-content" role="status" aria-live="polite" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#64748b' }}>
          Loading your secure session…
        </div>
      ) : (
      <>
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: '#0e2042',
          color: '#ffffff',
          padding: '10px 20px',
          borderRadius: '9999px',
          fontSize: '13px',
          fontWeight: '700',
          zIndex: 999,
          boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>✓</span> {toastMessage}
        </div>
      )}

      {/* Blue Gradient Header (matching reference image) */}
      {showHeader && (
        <HtooHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearch={handleSearch}
          cartCount={cartTotalCount}
          notificationCount={2}
          onOpenCart={() => {
            setCurrentPage('cart')
            setActiveTab('cart')
          }}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          onLogoClick={() => {
            setCurrentPage('home')
            setActiveTab('home')
          }}
          language={language}
          onLanguageChange={onLanguageChange}
        />
      )}

      {/* Active Page View */}
      {renderContent()}

      {/* Notifications Drawer Modal */}
      <HtooNotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      {/* Bottom Navigation Bar (matching reference image) */}
      {user && shouldShowCustomerBottomNav(visiblePage) && (
        <HtooBottomNav
          activeTab={activeTab}
          onTabChange={handleTabChange}
          cartCount={cartTotalCount}
        />
      )}
      </>
      )}
      </div>
    </TranslationProvider>
  )
}
