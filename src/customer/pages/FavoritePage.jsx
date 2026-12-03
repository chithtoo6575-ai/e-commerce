import React from 'react'
import HtooProductCard from '../HtooProductCard'

export default function FavoritePage({
  favorites = [],
  onSelectProduct,
  onAddToCart,
  onToggleFavorite,
  onStartShopping
}) {
  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div className="htoo-subpage-header">
        <div style={{ width: '32px' }} />
        <h1 className="htoo-subpage-title">
          My Favorites ({Array.isArray(favorites) ? favorites.length : 0})
        </h1>
        <div style={{ width: '32px' }} />
      </div>

      <div style={{ padding: '14px' }}>
        {Array.isArray(favorites) && favorites.length > 0 ? (
          <div className="htoo-products-grid">
            {favorites.map((item) => (
              <HtooProductCard
                key={item.id}
                product={item}
                onClick={onSelectProduct}
                onAddToCart={onAddToCart}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '50px 20px',
            textAlign: 'center',
            border: '1px solid #e2e8f0',
            marginTop: '20px'
          }}>
            <div style={{ fontSize: '42px', marginBottom: '12px', color: '#ff2e4d' }}>
              🤍
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0e2042', marginBottom: '6px' }}>
              No Favorites Saved Yet
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>
              Tap the heart icon on any product to save your favorite electronics here.
            </p>
            <button
              type="button"
              className="htoo-btn-primary-action"
              onClick={onStartShopping}
              style={{ maxWidth: '200px', margin: '0 auto' }}
            >
              Explore Products
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
