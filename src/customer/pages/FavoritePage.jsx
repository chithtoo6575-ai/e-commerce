import React from 'react'
import HtooProductCard from '../HtooProductCard'

export default function FavoritePage({
  favorites = [],
  onSelectProduct,
  onAddToCart,
  onToggleFavorite
}) {
  const hasFavorites = Array.isArray(favorites) && favorites.length > 0
  return (
    <div className="htoo-page-content" style={{
      background: '#f8fafc',
      minHeight: '100vh',
      ...(hasFavorites ? {} : {
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: 'calc(62px + env(safe-area-inset-bottom))'
      })
    }}>
      {/* Header */}
      <div className="htoo-subpage-header">
        <div style={{ width: '32px' }} />
        <h1 className="htoo-subpage-title">
          My Favorites ({Array.isArray(favorites) ? favorites.length : 0})
        </h1>
        <div style={{ width: '32px' }} />
      </div>

      <div style={{ padding: '14px', ...(hasFavorites ? {} : { flex: 1, display: 'flex' }) }}>
        {hasFavorites ? (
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
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <div aria-hidden="true" style={{ fontSize: '42px', color: '#ff2e4d', lineHeight: 1 }}>
              🤍
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
