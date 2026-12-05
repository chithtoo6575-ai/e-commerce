import React from 'react'
import { HtooLogo } from './htooIcons'
import { useTranslation } from '../lib/i18n'

export default function HtooHeader({
  searchQuery,
  setSearchQuery,
  onSearch,
  cartCount = 0,
  notificationCount = 2,
  onOpenCart,
  onOpenNotifications,
  onLogoClick,
  language = 'en',
  onLanguageChange,
  showLanguageSelector = false
}) {
  const { t } = useTranslation()
  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSearch) onSearch(searchQuery)
  }

  return (
    <header className="htoo-header">
      {/* Main Header Row */}
      <div className="htoo-header-main">
        {/* HTOO 3D Orbit Logo */}
        <button
          type="button"
          onClick={onLogoClick}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          aria-label={t('HTOO Home')}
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
          {showLanguageSelector && <div className="htoo-language-flags" role="group" aria-label={t('Language')}>
            <button type="button" className={`htoo-language-flag ${language === 'my' ? 'active' : ''}`} onClick={() => onLanguageChange?.('my')} aria-label="မြန်မာ" aria-pressed={language === 'my'}>🇲🇲</button>
            <button type="button" className={`htoo-language-flag ${language === 'en' ? 'active' : ''}`} onClick={() => onLanguageChange?.('en')} aria-label="English" aria-pressed={language === 'en'}>🇬🇧</button>
          </div>}
          {/* Notification Icon */}
          <button
            type="button"
            className="htoo-icon-btn"
            onClick={onOpenNotifications}
            aria-label={t('Notifications')}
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
            aria-label={t('Shopping Cart')}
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
