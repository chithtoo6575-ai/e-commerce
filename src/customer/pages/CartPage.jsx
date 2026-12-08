import React from 'react'
import { formatMMK } from '../htooIcons'
import { useTranslation } from '../../lib/i18n'
import { changeCartQuantity } from '../../lib/cartQuantity'

export default function CartPage({
  cart = [],
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout
}) {
  const { language, t } = useTranslation()
  const safeCart = Array.isArray(cart) ? cart : []

  if (!safeCart || safeCart.length === 0) {
    return (
      <div className="htoo-page-content" style={{ display: 'grid', placeItems: 'center', padding: '0 20px 80px', background: '#f8fafc', minHeight: '100vh' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#eaf3ff', color: '#1565f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px' }}>
          🛒
        </div>
      </div>
    )
  }

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div className="htoo-subpage-header">
        <div style={{ width: '32px' }} />
        <h1 className="htoo-subpage-title">
          Shopping Cart ({safeCart.reduce((total, item) => total + Math.max(1, Math.trunc(Number(item?.quantity) || 1)), 0)})
        </h1>
        <div style={{ width: '32px' }} />
      </div>

      <div style={{ padding: '14px' }}>
        {/* Cart Items List */}
        {safeCart.map((item) => {
          const itemKey = item.cartKey || `${item.id || item.productId}:${item.variants?.size || ''}:${item.variants?.color || ''}`
          const quantity = Math.max(1, Math.trunc(Number(item.quantity) || 1))
          return (
            <div key={itemKey} className="htoo-cart-item">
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
                    {language === 'my' ? item.nameMy || item.name : item.name}
                  </h4>
                  {(item.variants?.size || item.variants?.color) && (
                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>
                      {[item.variants?.size, item.variants?.color].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  <div style={{ fontSize: '14px', fontWeight: '800', color: '#e61e2b' }}>
                    {formatMMK(item.price)}
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', marginTop: '3px' }}>
                    Subtotal: {formatMMK(Number(item.price || 0) * quantity)}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <div className="htoo-qty-stepper" style={{ height: '28px' }}>
                    <button
                      type="button"
                      className="htoo-qty-btn"
                      style={{ width: '28px', height: '28px' }}
                      onClick={() => onUpdateQuantity && onUpdateQuantity(item, changeCartQuantity(quantity, -1))}
                    >
                      -
                    </button>
                    <span className="htoo-qty-val" style={{ width: '32px', fontSize: '12px' }}>
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="htoo-qty-btn"
                      style={{ width: '28px', height: '28px' }}
                      onClick={() => onUpdateQuantity && onUpdateQuantity(item, changeCartQuantity(quantity, 1))}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem && onRemoveItem(item)}
                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                    aria-label={t('Remove item')}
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



        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 4px 0', marginTop: '4px', borderTop: '1px solid #e2e8f0', fontWeight: '800', color: '#0e2042' }}>
          <span>Cart Total</span>
          <span>{formatMMK(safeCart.reduce((total, item) => total + Number(item.price || 0) * Math.max(1, Math.trunc(Number(item.quantity) || 1)), 0))}</span>
        </div>

        {/* Proceed to Checkout Button */}
        <button
          type="button"
          className="htoo-btn-primary-action"
          onClick={() => onProceedToCheckout && onProceedToCheckout()}
          style={{ width: '100%', marginTop: '16px', padding: '14px', fontSize: '15px' }}
        >
          Proceed to Checkout ({safeCart.reduce((total, item) => total + Math.max(1, Math.trunc(Number(item?.quantity) || 1)), 0)})
        </button>
      </div>
    </div>
  )
}
