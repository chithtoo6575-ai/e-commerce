import React, { useEffect, useRef, useState } from 'react'

export default function HtooBanner({ banners = [], onBannerClick }) {
  const slides = (Array.isArray(banners) ? banners : []).filter((banner) => banner?.image)
  const [activeSlide, setActiveSlide] = useState(0)
  const touchStartX = useRef(null)
  const lastSwipeAt = useRef(0)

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
  const changeSlide = (direction) => {
    if (slides.length < 2) return
    setActiveSlide((index) => (index + direction + slides.length) % slides.length)
  }

  return (
    <div className="htoo-banner-container">
      <div
        className={`htoo-banner-card htoo-admin-banner-card${slides.length > 1 ? ' has-multiple-slides' : ''}`}
        onClick={() => {
          if (Date.now() - lastSwipeAt.current < 500) return
          onBannerClick?.()
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            changeSlide(event.key === 'ArrowRight' ? 1 : -1)
          }
        }}
        onTouchStart={(event) => {
          touchStartX.current = event.changedTouches[0]?.clientX ?? null
        }}
        onTouchEnd={(event) => {
          if (touchStartX.current == null) return
          const delta = event.changedTouches[0]?.clientX - touchStartX.current
          touchStartX.current = null
          if (Math.abs(delta) > 40) {
            lastSwipeAt.current = Date.now()
            changeSlide(delta < 0 ? 1 : -1)
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Promotion banner. Swipe or use arrow keys to change slides."
      >
        <img src={current.image} alt={current.altText || 'Promotion'} className="htoo-admin-banner-image" />
        <div className="htoo-banner-inner" aria-hidden="true" />
      </div>
    </div>
  )
}
