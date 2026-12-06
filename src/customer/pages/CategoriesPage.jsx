import React from 'react'
import { useTranslation } from '../../lib/i18n'

export default function CategoriesPage({
  categories = [],
  onSelectCategory,
  onBack
}) {
  const { language, t } = useTranslation()
  const allCategories = (Array.isArray(categories) ? categories : []).filter((category) =>
    category && category.enabled !== false && String(category.name || '').trim()
  )

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div className="htoo-subpage-header">
        <button type="button" className="htoo-back-btn" onClick={onBack} aria-label={t('Go Back')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="htoo-subpage-title">{t('All Categories')}</h1>
        <div style={{ width: '32px' }} />
      </div>

      {/* Grid of categories */}
      <div style={{ padding: '16px 14px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px'
        }}>
          {allCategories.length ? allCategories.map((cat) => (
            <div
              key={cat.id || cat.name}
              onClick={() => onSelectCategory(cat.name)}
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                padding: '16px',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(15,23,42,0.04)',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
              }}
              role="button"
              tabIndex={0}
            >
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#eaf3ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '10px',
                overflow: 'hidden'
              }}>
                {(cat.image || cat.imageUrl) ? (
                  <img src={cat.image || cat.imageUrl} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : cat.icon ? (
                  cat.icon
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="#1565f6" strokeWidth="2" style={{ width: '28px', height: '28px' }}>
                    <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                    <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                    <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                    <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                  </svg>
                )}
              </div>
              <h3 style={{ fontSize: '13.5px', fontWeight: '800', color: '#0e2042', margin: '0 0 4px 0' }}>
                {language === 'my' ? cat.nameMy || cat.name : cat.name}
              </h3>
              {language !== 'my' && cat.nameMy && (
                <span style={{ fontSize: '11px', color: '#64748b' }}>
                  {cat.nameMy}
                </span>
              )}
            </div>
          )) : (
            <div style={{ gridColumn: '1 / -1', background: '#ffffff', borderRadius: '16px', padding: '32px 20px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
              {t('No categories available yet.')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
