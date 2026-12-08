import React, { useState, useEffect } from 'react'
import { formatMMK } from '../htooIcons'
import HtooProductCard from '../HtooProductCard'
import { getProductStock, getProductVariants } from '../../lib/productVariants'
import { useTranslation } from '../../lib/i18n'
import { changeCartQuantity } from '../../lib/cartQuantity'

export default function ProductDetailsPage({
  product,
  onAddToCart,
  onBuyNow,
  onBack,
  isFavorite = false,
  onToggleFavorite,
  relatedProducts = [],
  onSelectProduct
}) {
  const { language, t } = useTranslation()
  const { sizes, colors } = product ? getProductVariants(product) : { sizes: [], colors: [] }
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(product?.image || '')
  const [activeTab, setActiveTab] = useState('description')
  const [selectedVariants, setSelectedVariants] = useState(() => ({
    ...(sizes.length ? { size: sizes[0] } : {}),
    ...(colors.length ? { color: colors[0] } : {})
  }))

  useEffect(() => {
    setQuantity(1)
    setSelectedImage(product?.image || '')
    setActiveTab('description')
    const nextVariants = product ? getProductVariants(product) : { sizes: [], colors: [] }
    setSelectedVariants({
      ...(nextVariants.sizes.length ? { size: nextVariants.sizes[0] } : {}),
      ...(nextVariants.colors.length ? { color: nextVariants.colors[0] } : {})
    })
  }, [product?.id, product?.image])

  if (!product) {
    return (
      <div className="htoo-page-content" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <button type="button" className="htoo-btn-primary-action" onClick={onBack} style={{ marginTop: '20px' }}>
          Back to Products
        </button>
      </div>
    )
  }

  const availableStock = getProductStock(product, selectedVariants)

  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : product.image
      ? [product.image]
      : []

  const discountText = product.discount || (product.oldPrice && product.oldPrice > product.price
    ? `-${Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%`
    : null)

  const handleQtyChange = (delta) => {
    setQuantity((prev) => changeCartQuantity(prev, delta, Math.max(1, availableStock)))
  }

  const handleAdd = () => {
    if (onAddToCart) onAddToCart({ ...product, selectedVariants, quantity })
  }

  const handleBuy = () => {
    if (onBuyNow) onBuyNow({ ...product, selectedVariants, quantity })
  }

  return (
    <div className="htoo-product-detail-view htoo-page-content">
      {/* Subpage Header */}
      <div className="htoo-subpage-header">
        <button type="button" className="htoo-back-btn" onClick={onBack} aria-label="Go Back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="htoo-subpage-title" style={{ fontSize: '15px' }}>
          Product Details
        </h1>
        <button
          type="button"
          className="htoo-back-btn"
          onClick={() => onToggleFavorite && onToggleFavorite(product)}
          aria-label="Save to Favorite"
          style={{ color: isFavorite ? '#ff2e4d' : '#ffffff' }}
        >
          <svg viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>

      {/* Main Image View */}
      <div className="htoo-gallery-main">
        {discountText && (
          <span className="htoo-discount-badge" style={{ fontSize: '13px', padding: '3px 10px' }}>
            {discountText}
          </span>
        )}

        {selectedImage ? (
          <img
            src={selectedImage}
            alt={product.name}
            className="htoo-gallery-img"
          />
        ) : product.fallbackSvg ? (
          <div style={{ width: '160px', height: '160px' }}>{product.fallbackSvg}</div>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" style={{ width: '70px', height: '70px' }}>
            <rect x="2" y="3" width="20" height="14" rx="2"></rect>
            <line x1="8" y1="21" x2="16" y2="21"></line>
            <line x1="12" y1="17" x2="12" y2="21"></line>
          </svg>
        )}
      </div>

      {/* Thumbnails if multiple */}
      {images.length > 1 && (
        <div style={{ display: 'flex', gap: '8px', padding: '10px 16px', overflowX: 'auto' }}>
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedImage(img)}
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '8px',
                border: '2px solid',
                borderColor: selectedImage === img ? '#1565f6' : '#e2e8f0',
                padding: '2px',
                background: '#ffffff',
                cursor: 'pointer'
              }}
            >
              <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </button>
          ))}
        </div>
      )}

      {/* Product Info Pane */}
      <div className="htoo-product-info-pane">
        {/* Category & Stock Status */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span className="htoo-detail-brand-badge">{product.category || 'Home Electronics'}</span>
          <span style={{ fontSize: '12px', fontWeight: '700', color: availableStock > 0 ? '#16a34a' : '#dc2626', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: availableStock > 0 ? '#16a34a' : '#dc2626' }}></span>
            {availableStock > 0 ? `In Stock (${availableStock})` : 'Out of Stock'}
          </span>
        </div>

        {/* Product Title */}
        <h2 className="htoo-detail-title">{language === 'my' ? product.nameMy || product.name : product.name}</h2>
        {language !== 'my' && product.nameMy && (
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '10px' }}>
            {product.nameMy}
          </div>
        )}

        {/* Star Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
          <div style={{ color: '#f59e0b', display: 'flex', alignItems: 'center' }}>
            {'★'.repeat(Math.round(product.rating || 5))}
          </div>
          <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#0e2042' }}>
            {product.rating || '4.9'}
          </span>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            ({product.reviewsCount || 24} reviews)
          </span>
        </div>

        {/* Price Box */}
        <div className="htoo-detail-price-box">
          <span className="htoo-detail-current-price">
            {formatMMK(product.price)}
          </span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="htoo-detail-old-price">
              {formatMMK(product.oldPrice)}
            </span>
          )}
        </div>

        {/* Variant Selectors */}
        {sizes.length > 0 && (
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#0e2042', marginBottom: '6px' }}>Size:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {sizes.map((size) => {
                const active = selectedVariants.size === size
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedVariants((prev) => ({ ...prev, size }))}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '9999px',
                      border: '1.5px solid',
                      borderColor: active ? '#1565f6' : '#e2e8f0',
                      background: active ? '#eaf3ff' : '#ffffff',
                      color: active ? '#1565f6' : '#0e2042',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {colors.length > 0 && (
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#0e2042', marginBottom: '6px' }}>Color:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {colors.map((color) => {
                const active = selectedVariants.color === color
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedVariants((prev) => ({ ...prev, color }))}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '9999px',
                      border: '1.5px solid',
                      borderColor: active ? '#1565f6' : '#e2e8f0',
                      background: active ? '#eaf3ff' : '#ffffff',
                      color: active ? '#1565f6' : '#0e2042',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    {color}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Quantity Stepper Row */}
        <div className="htoo-detail-qty-row">
          <span style={{ fontSize: '14px', fontWeight: '700', color: '#0e2042' }}>Quantity:</span>
          <div className="htoo-qty-stepper">
            <button
              type="button"
              className="htoo-qty-btn"
              onClick={() => handleQtyChange(-1)}
              disabled={quantity <= 1}
            >
              -
            </button>
            <span className="htoo-qty-val">{quantity}</span>
            <button
              type="button"
              className="htoo-qty-btn"
              disabled={availableStock <= 0 || quantity >= availableStock}
              onClick={() => handleQtyChange(1)}
            >
              +
            </button>
          </div>
        </div>

        {/* Info Tabs */}
        <div style={{ marginTop: '20px', borderTop: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0' }}>
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              style={{
                flex: 1,
                padding: '12px',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === 'description' ? '2.5px solid #1565f6' : 'none',
                color: activeTab === 'description' ? '#1565f6' : '#64748b',
                fontWeight: '700',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              style={{
                flex: 1,
                padding: '12px',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === 'specs' ? '2.5px solid #1565f6' : 'none',
                color: activeTab === 'specs' ? '#1565f6' : '#64748b',
                fontWeight: '700',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Specifications
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('warranty')}
              style={{
                flex: 1,
                padding: '12px',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === 'warranty' ? '2.5px solid #1565f6' : 'none',
                color: activeTab === 'warranty' ? '#1565f6' : '#64748b',
                fontWeight: '700',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Warranty
            </button>
          </div>

          <div style={{ padding: '16px 0', fontSize: '13.5px', color: '#334155', lineHeight: '1.6' }}>
            {activeTab === 'description' && (
              <div>
                <p style={{ marginBottom: '10px' }}>{language === 'my' ? product.descriptionMy || product.description || t('Product Details') : product.description || 'Premium quality electronic appliance with official warranty.'}</p>
                {language !== 'my' && product.descriptionMy && (
                  <p style={{ color: '#64748b' }}>{product.descriptionMy}</p>
                )}
              </div>
            )}
            {activeTab === 'specs' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ color: '#64748b' }}>Brand</span>
                  <span style={{ fontWeight: '600' }}>{product.brand || 'HTOO Electronics'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ color: '#64748b' }}>Category</span>
                  <span style={{ fontWeight: '600' }}>{product.category || 'Home Appliance'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ color: '#64748b' }}>Voltage</span>
                  <span style={{ fontWeight: '600' }}>220V - 240V / 50Hz</span>
                </div>
              </div>
            )}
            {activeTab === 'warranty' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '18px' }}>🛡️</span>
                  <strong>1 Year Official Brand Warranty</strong>
                </div>
                <p style={{ color: '#64748b', margin: 0 }}>
                  Free replacement for manufacturing defects within 7 days. Certified technician support available.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: '24px', marginBottom: '40px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#0e2042', marginBottom: '12px' }}>
              Related Products
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {relatedProducts.slice(0, 4).map((p) => (
                <HtooProductCard
                  key={p.id}
                  product={p}
                  onClick={onSelectProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Action Buttons */}
      <div className="htoo-action-bar-sticky">
        <button
          type="button"
          className="htoo-btn-primary-action"
          disabled={availableStock <= 0}
          onClick={handleAdd}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '18px', height: '18px' }}>
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <span>{availableStock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
        </button>
        <button
          type="button"
          className="htoo-btn-buy-now"
          disabled={availableStock <= 0}
          onClick={handleBuy}
        >
          Buy Now
        </button>
      </div>
    </div>
  )
}
