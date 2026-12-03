import React from 'react'
import { CATEGORY_DATA } from './htooIcons'

export default function HtooCategoryGrid({ onSelectCategory, onMoreClick }) {
  return (
    <div className="htoo-categories-grid">
      {CATEGORY_DATA.map((cat) => {
        const isMore = cat.id === 'more'
        return (
          <button
            key={cat.id}
            type="button"
            className="htoo-category-item"
            onClick={() => {
              if (isMore && onMoreClick) {
                onMoreClick()
              } else if (onSelectCategory) {
                onSelectCategory(cat.name)
              }
            }}
          >
            <div className={`htoo-category-circle ${isMore ? 'htoo-more-circle' : ''}`}>
              {cat.icon}
            </div>
            <span className="htoo-category-title">{cat.name}</span>
          </button>
        )
      })}
    </div>
  )
}
