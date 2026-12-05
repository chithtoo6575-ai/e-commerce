import React from 'react'
import { useTranslation } from '../lib/i18n'

export default function HtooCategoryGrid({ categories = [], onSelectCategory }) {
  const { language, t } = useTranslation()
  const seen = new Set()
  const visibleCategories = (Array.isArray(categories) ? categories : []).filter((category) => {
    const name = String(category?.name || '').trim()
    const key = String(category?.id || name).trim().toLowerCase()
    if (!name || !key || seen.has(key)) return false
    seen.add(key)
    return true
  })
  return (
    <div className="htoo-categories-grid">
      {visibleCategories.map((cat) => {
        const name = String(cat.name).trim()
        const icon = cat.image ? (
          <img src={cat.image} alt="" className="htoo-category-image" loading="lazy" />
        ) : (
          <span className="htoo-category-icon-text">{cat.icon || '◇'}</span>
        )
        return (
          <button
            key={cat.id || name}
            type="button"
            className="htoo-category-item"
            onClick={() => onSelectCategory?.(name)}
          >
            <div className="htoo-category-circle">{icon}</div>
            <span className="htoo-category-title">{language === 'my' ? cat.nameMy || t(name) : name}</span>
          </button>
        )
      })}
    </div>
  )
}
