import React, { useEffect, useState } from 'react'

export default function HtooBanner({ banners = [], onBannerClick }) {
  const slides = (Array.isArray(banners) ? banners : []).filter((banner) => banner?.image)
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    setActiveSlide((current) => Math.min(current, Math.max(0, slides.length - 1)))
  }, [slides.length])

  useEffect(() => {
    if (slides.length < 2) return undefined
    const timer = setInterval(() => setActiveSlide((current) => (current + 1) % slides.length), 4500)
    return () => clearInterval(timer)
  }, [slides.length])

  if (!slides.length) return null
  const current = slides[activeSlide]
  const discountPercent = current.discountPercent ?? current.discount ?? current.percent

  return (
    <div className="htoo-banner-container">
      <div className="htoo-banner-card htoo-admin-banner-card" onClick={onBannerClick} role="button" tabIndex={0}>
        <img src={current.image} alt={current.altText || 'Promotion'} className="htoo-admin-banner-image" />
        <div className="htoo-admin-banner-scrim" />
        <div className="htoo-banner-accent-curve" />
        <div className="htoo-banner-inner">
          <div className="htoo-banner-text">
            <div className="htoo-banner-upto">{current.altText || 'Promotion'}</div>
            {discountPercent != null && (
              <div className="htoo-banner-percent-row">
                <span className="htoo-banner-percent">{String(discountPercent).replace(/%$/, '')}%</span>
                <span className="htoo-banner-off">OFF</span>
              </div>
            )}
          </div>
        </div>
        {slides.length > 1 && (
          <div className="htoo-banner-dots">
            {slides.map((slide, index) => (
              <button
                key={slide.id || index}
                type="button"
                className={`htoo-banner-dot ${activeSlide === index ? 'active' : ''}`}
                onClick={(event) => {
                  event.stopPropagation()
                  setActiveSlide(index)
                }}
                aria-label={`Show promotion ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
