import React from 'react'
import { HtooLogo } from './htooIcons'

export default function HtooHeader({
  searchQuery,
  setSearchQuery,
  onSearch,
  cartCount = 0,
  notificationCount = 2,
  onOpenCart,
  onOpenNotifications,
  onLogoClick
}) {
  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSearch) onSearch(searchQuery)
  }

  return (
    <header className="htoo-header">
      {/* Mobile Top Status Mockup */}
      <div className="htoo-status-bar">
        <span>9:41</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: '15px', height: '15px' }}>
            <path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.9-1.9C9.28 19.68 10.59 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9zm0 15c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z"/>
          </svg>
          <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: '16px', height: '16px' }}>
            <path d="M12 4C7.31 4 3.07 5.9 0 8.98L12 21 24 8.98C20.93 5.9 16.69 4 12 4zm0 3.5c3.5 0 6.74 1.34 9.21 3.55L12 18.5 2.79 11.05C5.26 8.84 8.5 7.5 12 7.5z"/>
          </svg>
          <span style={{ fontSize: '11px', fontWeight: '800', background: 'rgba(255,255,255,0.25)', padding: '1px 5px', borderRadius: '4px' }}>100</span>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="htoo-header-main">
        {/* HTOO 3D Orbit Logo */}
        <button
          type="button"
          onClick={onLogoClick}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          aria-label="HTOO Home"
        >
          <HtooLogo size={36} />
        </button>

        {/* Rounded Pill Search Bar with Burmese Placeholder */}
        <form onSubmit={handleSubmit} className="htoo-search-bar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="search"
            className="htoo-search-input"
            placeholder="ရှာဖွေရန်"
            value={searchQuery || ''}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        {/* Actions: Notification & Cart */}
        <div className="htoo-header-actions">
          {/* Notification Icon */}
          <button
            type="button"
            className="htoo-icon-btn"
            onClick={onOpenNotifications}
            aria-label="Notifications"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            {notificationCount > 0 && (
              <span className="htoo-badge-count">{notificationCount}</span>
            )}
          </button>

          {/* Shopping Cart Icon */}
          <button
            type="button"
            className="htoo-icon-btn"
            onClick={onOpenCart}
            aria-label="Shopping Cart"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {cartCount > 0 && (
              <span className="htoo-badge-count">{cartCount}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
