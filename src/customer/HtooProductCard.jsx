import React from 'react'
import { formatMMK } from './htooIcons'
import { useTranslation } from '../lib/i18n'

export default function HtooProductCard({
  product,
  onAddToCart,
  onClick,
  isFavorite = false,
  onToggleFavorite
}) {
  const { language, t } = useTranslation()
  if (!product) return null

  const discountText = product.discount || (product.oldPrice && product.oldPrice > product.price
    ? `-${Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%`
    : null)

  const handleAddToCart = (e) => {
    e.stopPropagation()
    if (onAddToCart) onAddToCart(product)
  }

  const handleToggleFavorite = (e) => {
    e.stopPropagation()
    if (onToggleFavorite) onToggleFavorite(product)
  }

  return (
    <div
      className="htoo-product-card"
      onClick={() => onClick && onClick(product)}
      role="button"
      tabIndex={0}
    >
      {/* Discount Badge */}
      {discountText && (
        <span className="htoo-discount-badge">{discountText}</span>
      )}

      {/* Favorite Heart Button (Top Right) */}
      {onToggleFavorite && (
        <button
          type="button"
          onClick={handleToggleFavorite}
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            background: 'rgba(255,255,255,0.85)',
            border: 'none',
            borderRadius: '50%',
            width: '26px',
            height: '26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 3,
            color: isFavorite ? '#ff2e4d' : '#94a3b8'
          }}
          aria-label={t(isFavorite ? 'Remove from favorite' : 'Add to favorite')}
        >
          <svg viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" style={{ width: '15px', height: '15px' }}>
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      )}

      {/* Product Image */}
      <div className="htoo-product-img-wrap">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="htoo-product-img"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
              const fallback = e.currentTarget.parentElement.querySelector('.htoo-fallback-wrap')
              if (fallback) fallback.style.display = 'flex'
            }}
          />
        ) : null}
        <div
          className="htoo-fallback-wrap"
          style={{
            display: product.image ? 'none' : 'flex',
            width: '100%',
            height: '100%',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {product.fallbackSvg || (
            <svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" style={{ width: '48px', height: '48px' }}>
              <rect x="2" y="3" width="20" height="14" rx="2"></rect>
              <line x1="8" y1="21" x2="16" y2="21"></line>
              <line x1="12" y1="17" x2="12" y2="21"></line>
            </svg>
          )}
        </div>
      </div>

      {/* Title */}
      <h3 className="htoo-product-title" title={product.name}>
        {language === 'my' ? product.nameMy || product.name : product.name}
      </h3>

      {/* Price */}
      <div className="htoo-price-row">
        <span className="htoo-current-price">
          {formatMMK(product.price)}
        </span>
        {product.oldPrice && product.oldPrice > product.price ? (
          <span className="htoo-old-price">
            {formatMMK(product.oldPrice)}
          </span>
        ) : null}
      </div>

      {/* Royal Blue Pill Add to Cart Button */}
      <button
        type="button"
        className="htoo-btn-add-cart"
        onClick={handleAddToCart}
        aria-label={`Add ${product.name} to cart`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <span>{t('Add to Cart')}</span>
      </button>
    </div>
  )
}
