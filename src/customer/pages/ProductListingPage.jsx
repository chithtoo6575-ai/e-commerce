import React, { useState, useMemo, useEffect } from 'react'
import HtooProductCard from '../HtooProductCard'
import { CATEGORY_DATA } from '../htooIcons'

export default function ProductListingPage({
  products = [],
  categories = [],
  selectedCategory = '',
  searchQuery = '',
  onSelectProduct,
  onAddToCart,
  onBack,
  onSearch,
  favorites = [],
  onToggleFavorite
}) {
  const [filterCategory, setFilterCategory] = useState(selectedCategory || '')
  const [searchTerm, setSearchTerm] = useState(searchQuery || '')
  const [sortBy, setSortBy] = useState('popular')

  useEffect(() => {
    setFilterCategory(selectedCategory || '')
  }, [selectedCategory])

  useEffect(() => {
    setSearchTerm(searchQuery || '')
  }, [searchQuery])

  const allProducts = useMemo(() => {
    return Array.isArray(products) ? products.filter(Boolean) : []
  }, [products])

  const filtered = useMemo(() => {
    let result = [...allProducts]

    // Category filter
    if (filterCategory) {
      result = result.filter((p) => {
        const cat = (p.category || '').toLowerCase()
        return cat.includes(filterCategory.toLowerCase())
      })
    }

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase()
      result = result.filter((p) => {
        const name = (p.name || '').toLowerCase()
        const nameMy = (p.nameMy || '').toLowerCase()
        const desc = (p.description || '').toLowerCase()
        return name.includes(q) || nameMy.includes(q) || desc.includes(q)
      })
    }

    // Sorting
    if (sortBy === 'price_asc') {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
    } else if (sortBy === 'price_desc') {
      result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0))
    } else if (sortBy === 'discount') {
      result.sort((a, b) => {
        const discA = a.oldPrice ? (a.oldPrice - a.price) : 0
        const discB = b.oldPrice ? (b.oldPrice - b.price) : 0
        return discB - discA
      })
    }

    return result
  }, [allProducts, filterCategory, searchTerm, sortBy])

  const isFav = (id) => Array.isArray(favorites) && favorites.some((f) => (typeof f === 'object' ? String(f?.id) : String(f)) === String(id))

  const categoryChips = useMemo(() => {
    const seen = new Set()
    const chips = [{ id: '', label: 'All Products' }]
    for (const c of (Array.isArray(categories) ? categories : [])) {
      const name = String(c?.name || '').trim()
      if (name && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase())
        chips.push({ id: name, label: name })
      }
    }
    for (const c of CATEGORY_DATA.filter((item) => item.id !== 'more')) {
      if (!seen.has(c.name.toLowerCase())) {
        seen.add(c.name.toLowerCase())
        chips.push({ id: c.name, label: c.name })
      }
    }
    return chips
  }, [categories])

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Subpage Header */}
      <div className="htoo-subpage-header">
        <button type="button" className="htoo-back-btn" onClick={onBack} aria-label="Go Back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="htoo-subpage-title">
          {filterCategory || (searchTerm ? `Search: ${searchTerm}` : 'All Products')}
        </h1>
        <div style={{ width: '32px' }} />
      </div>

      {/* Search Bar Input */}
      <div style={{ padding: '12px 14px 6px 14px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: '#ffffff',
          borderRadius: '9999px',
          padding: '8px 14px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
        }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5" style={{ width: '18px', height: '18px', marginRight: '8px' }}>
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="search"
            placeholder="ရှာဖွေရန် (Search products)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', fontSize: '13.5px', color: '#0e2042' }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Category Chips Scroll */}
      <div style={{
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        padding: '8px 14px',
        scrollbarWidth: 'none'
      }}>
        {categoryChips.map((chip) => {
          const isActive = filterCategory === chip.id
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilterCategory(chip.id)}
              style={{
                flexShrink: 0,
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: '700',
                border: '1px solid',
                borderColor: isActive ? '#1565f6' : '#e2e8f0',
                background: isActive ? '#1565f6' : '#ffffff',
                color: isActive ? '#ffffff' : '#64748b',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {chip.label}
            </button>
          )
        })}
      </div>

      {/* Sort and Count Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '6px 14px 12px 14px',
        fontSize: '12.5px',
        color: '#64748b',
        fontWeight: '600'
      }}>
        <span>{filtered.length} products found</span>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            padding: '4px 8px',
            fontSize: '12px',
            background: '#ffffff',
            color: '#0e2042',
            fontWeight: '600',
            outline: 'none'
          }}
        >
          <option value="popular">Most Popular</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="discount">Biggest Discount</option>
        </select>
      </div>

      {/* Products Grid */}
      <div style={{ padding: '0 14px' }}>
        {filtered.length > 0 ? (
          <div className="htoo-products-grid">
            {filtered.map((item) => (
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
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '40px 20px',
            textAlign: 'center',
            border: '1px solid #e2e8f0',
            marginTop: '20px'
          }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>🔍</div>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0e2042', marginBottom: '6px' }}>
              No products found
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
              Try adjusting your search terms or selecting another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterCategory('')
                setSearchTerm('')
              }}
              style={{
                background: '#1565f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '9999px',
                padding: '8px 20px',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
