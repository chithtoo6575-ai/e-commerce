import React, { useState } from 'react'
import { formatMMK } from '../htooIcons'

export default function CartPage({
  cart = [],
  promotions = [],
  coupon = '',
  setCoupon,
  activePromotion = null,
  couponDiscount = 0,
  onUpdateQuantity,
  onRemoveItem,
  onToggleSelect,
  onSelectAll,
  onProceedToCheckout,
  onStartShopping
}) {
  const [couponInput, setCouponInput] = useState(coupon || '')
  const [couponNotice, setCouponNotice] = useState('')

  const safeCart = Array.isArray(cart) ? cart : []
  const allSelected = safeCart.length > 0 && safeCart.every((item) => item.selected !== false)
  const selectedItems = safeCart.filter((item) => item.selected !== false)

  const subtotal = selectedItems.reduce((sum, item) => {
    return sum + (Number(item.price || 0) * (Number(item.quantity) || 1))
  }, 0)

  const discountAmount = activePromotion ? Number(couponDiscount || 0) : 0
  const grandTotal = Math.max(0, subtotal - discountAmount)

  const handleApplyCoupon = (e) => {
    e.preventDefault()
    const code = couponInput.trim().toUpperCase()
    if (!code) {
      if (setCoupon) setCoupon('')
      setCouponNotice('')
      return
    }
    const now = new Date().toISOString().slice(0, 10)
    const matched = (Array.isArray(promotions) ? promotions : []).find((promotion) => {
      const promoCode = String(promotion.code || promotion.name || '').trim().toUpperCase()
      return promotion.enabled !== false &&
        promoCode === code &&
        (!promotion.startsAt || promotion.startsAt <= now) &&
        (!promotion.endsAt || promotion.endsAt >= now) &&
        (!promotion.usageLimit || Number(promotion.usageCount || 0) < Number(promotion.usageLimit)) &&
        subtotal >= Number(promotion.minimumOrder || 0)
    })
    if (matched) {
      if (setCoupon) setCoupon(code)
      setCouponNotice(`Promo "${matched.name || code}" applied!`)
    } else {
      if (setCoupon) setCoupon('')
      setCouponNotice('Invalid or expired promo code.')
    }
  }

  if (!safeCart || safeCart.length === 0) {
    return (
      <div className="htoo-page-content" style={{ padding: '60px 20px', textAlign: 'center', background: '#f8fafc', minHeight: '100vh' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#eaf3ff', color: '#1565f6', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', fontSize: '36px' }}>
          🛒
        </div>
        <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0e2042', marginBottom: '8px' }}>
          Your Cart is Empty
        </h2>
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>
          Looks like you haven't added anything to your cart yet.
        </p>
        <button
          type="button"
          className="htoo-btn-primary-action"
          onClick={onStartShopping}
          style={{ maxWidth: '240px', margin: '0 auto' }}
        >
          Start Shopping
        </button>
      </div>
    )
  }

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div className="htoo-subpage-header">
        <div style={{ width: '32px' }} />
        <h1 className="htoo-subpage-title">
          Shopping Cart ({safeCart.reduce((total, item) => total + (Number(item?.quantity) || 1), 0)})
        </h1>
        <div style={{ width: '32px' }} />
      </div>

      <div style={{ padding: '14px' }}>
        {/* Select All Row */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#ffffff',
          padding: '10px 14px',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          marginBottom: '12px'
        }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '700', color: '#0e2042' }}>
            <input
              type="checkbox"
              checked={allSelected}
              onChange={(e) => onSelectAll && onSelectAll(e.target.checked)}
              style={{ width: '16px', height: '16px', accentColor: '#1565f6' }}
            />
            <span>Select All ({safeCart.length})</span>
          </label>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            {selectedItems.length} items selected
          </span>
        </div>

        {/* Cart Items List */}
        {safeCart.map((item) => {
          const itemKey = `${item.id || item.productId}:${item.variants?.size || ''}:${item.variants?.color || ''}`
          return (
            <div key={itemKey} className="htoo-cart-item">
              <input
                type="checkbox"
                checked={item.selected !== false}
                onChange={() => onToggleSelect && onToggleSelect(item)}
                style={{ width: '18px', height: '18px', accentColor: '#1565f6', alignSelf: 'center' }}
              />

              {item.image ? (
                <img src={item.image} alt={item.name} className="htoo-cart-thumb" />
              ) : (
                <div className="htoo-cart-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                  📺
                </div>
              )}

              <div className="htoo-cart-info">
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0e2042', margin: '0 0 4px 0', lineHeight: '1.3' }}>
                    {item.name}
                  </h4>
                  {(item.variants?.size || item.variants?.color) && (
                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>
                      {[item.variants?.size, item.variants?.color].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  <div style={{ fontSize: '14px', fontWeight: '800', color: '#e61e2b' }}>
                    {formatMMK(item.price)}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <div className="htoo-qty-stepper" style={{ height: '28px' }}>
                    <button
                      type="button"
                      className="htoo-qty-btn"
                      style={{ width: '28px', height: '28px' }}
                      onClick={() => onUpdateQuantity && onUpdateQuantity(item, (Number(item.quantity) || 1) - 1)}
                    >
                      -
                    </button>
                    <span className="htoo-qty-val" style={{ width: '32px', fontSize: '12px' }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="htoo-qty-btn"
                      style={{ width: '28px', height: '28px' }}
                      onClick={() => onUpdateQuantity && onUpdateQuantity(item, (Number(item.quantity) || 1) + 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem && onRemoveItem(item)}
                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                    aria-label="Remove item"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )
        })}

        {/* Promo Coupon Form */}
        <div style={{
          background: '#ffffff',
          borderRadius: '12px',
          padding: '12px',
          border: '1px solid #e2e8f0',
          marginTop: '10px'
        }}>
          <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Enter promo code"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              className="htoo-form-input"
              style={{ padding: '8px 12px', fontSize: '13px' }}
            />
            <button
              type="submit"
              style={{
                background: '#0e2042',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '0 16px',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Apply
            </button>
          </form>
          {couponNotice && (
            <div style={{ fontSize: '12px', marginTop: '6px', color: activePromotion ? '#16a34a' : '#ef4444', fontWeight: '600' }}>
              {couponNotice}
            </div>
          )}
        </div>

        {/* Summary Card */}
        <div className="htoo-summary-card">
          <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#0e2042', margin: '0 0 12px 0' }}>
            Order Summary
          </h3>
          <div className="htoo-summary-row">
            <span>Subtotal ({selectedItems.length} items)</span>
            <span style={{ fontWeight: '700', color: '#0e2042' }}>{formatMMK(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="htoo-summary-row" style={{ color: '#16a34a' }}>
              <span>Promotional Discount</span>
              <span style={{ fontWeight: '700' }}>-{formatMMK(discountAmount)}</span>
            </div>
          )}
          <div className="htoo-summary-row">
            <span>Delivery Fee</span>
            <span style={{ fontWeight: '600', color: '#64748b' }}>Calculated at checkout</span>
          </div>
          <div className="htoo-summary-total">
            <span>Estimated Total</span>
            <span>{formatMMK(grandTotal)}</span>
          </div>
        </div>

        {/* Proceed to Checkout Button */}
        <button
          type="button"
          className="htoo-btn-primary-action"
          disabled={selectedItems.length === 0}
          onClick={() => onProceedToCheckout && onProceedToCheckout({ selectedItems, subtotal, discountAmount, grandTotal })}
          style={{ width: '100%', marginTop: '16px', padding: '14px', fontSize: '15px' }}
        >
          Proceed to Checkout ({selectedItems.length})
        </button>
      </div>
    </div>
  )
}
