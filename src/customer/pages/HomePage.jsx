import React from 'react'
import HtooBanner from '../HtooBanner'
import HtooCategoryGrid from '../HtooCategoryGrid'
import HtooProductCard from '../HtooProductCard'

export default function HomePage({
  products = [],
  catalogStatus = 'ready',
  onSelectProduct,
  onAddToCart,
  onSelectCategory,
  onViewAllProducts,
  categories = [],
  banners = [],
  favorites = [],
  onToggleFavorite
}) {
  const safeProducts = Array.isArray(products) ? products : []
  const highlighted = safeProducts.filter((p) => p.isBestSeller || p.featured)
  const bestSellers = (highlighted.length > 0 ? highlighted : safeProducts).slice(0, 6)
  const catalogProducts = safeProducts

  const isFav = (id) => Array.isArray(favorites) && favorites.some((f) => (typeof f === 'object' ? String(f?.id) : String(f)) === String(id))

  return (
    <div className="htoo-page-content">
      {/* 1. Electronics Promotion Banner matching reference image */}
      <HtooBanner banners={banners} onBannerClick={onViewAllProducts} />

      {/* 2. Product Categories (10 circular items) */}
      <HtooCategoryGrid
        categories={categories}
        onSelectCategory={onSelectCategory}
        onMoreClick={onViewAllProducts}
      />

      {/* 3. Best Selling Products Section matching reference image */}
      <section className="htoo-section">
        <div className="htoo-section-header">
          <div className="htoo-section-title-wrap">
            <span style={{ fontSize: '18px' }}>🔥</span>
            <h2 className="htoo-section-title">Best Selling Products</h2>
          </div>
          <button
            type="button"
            className="htoo-view-all"
            onClick={onViewAllProducts}
            style={{ background: 'none', border: 'none', padding: 0 }}
          >
            <span>View All</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '15px', height: '15px' }}>
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>

        {/* Best Selling Products from Catalog */}
        {bestSellers.length > 0 ? (
          <div className="htoo-products-scroll">
            {bestSellers.map((item) => (
              <HtooProductCard
                key={item.id}
                product={item}
                onClick={onSelectProduct}
                onAddToCart={onAddToCart}
                isFavorite={isFav(item.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '13px', background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            {catalogStatus === 'loading' ? 'Loading products...' : catalogStatus === 'error' ? 'Unable to load products right now.' : 'No products available yet.'}
          </div>
        )}
      </section>

      {/* 4. More Catalog Products (from Backend SQLite Store) */}
      {catalogProducts.length > 0 && (
        <section className="htoo-section" style={{ paddingTop: '0' }}>
          <div className="htoo-section-header">
            <div className="htoo-section-title-wrap">
              <span style={{ fontSize: '18px' }}>⚡</span>
              <h2 className="htoo-section-title">Featured Products</h2>
            </div>
            <button
              type="button"
              className="htoo-view-all"
              onClick={onViewAllProducts}
              style={{ background: 'none', border: 'none', padding: 0 }}
            >
              <span>View All</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '15px', height: '15px' }}>
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>

          <div className="htoo-products-grid">
            {catalogProducts.map((item) => (
              <HtooProductCard
                key={item.id}
                product={item}
                onClick={onSelectProduct}
                onAddToCart={onAddToCart}
                isFavorite={isFav(item.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
