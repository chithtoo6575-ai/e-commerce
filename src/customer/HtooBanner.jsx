import React, { useState, useEffect } from 'react'

export default function HtooBanner({ onBannerClick }) {
  const [activeSlide, setActiveSlide] = useState(0)

  const slides = [
    {
      id: 0,
      upto: 'UP TO',
      percent: '50%',
      off: 'OFF',
      sub: 'on Home Electronics',
      bgGradient: 'linear-gradient(135deg, #0248d4 0%, #0284c7 65%, #0ea5e9 100%)'
    },
    {
      id: 1,
      upto: 'SPECIAL',
      percent: '35%',
      off: 'OFF',
      sub: 'Smart TVs & Audio Systems',
      bgGradient: 'linear-gradient(135deg, #0940b5 0%, #2563eb 65%, #38bdf8 100%)'
    },
    {
      id: 2,
      upto: 'BIG SALE',
      percent: '40%',
      off: 'OFF',
      sub: 'Inverter Refrigerators & Washers',
      bgGradient: 'linear-gradient(135deg, #0369a1 0%, #0284c7 65%, #06b6d4 100%)'
    },
    {
      id: 3,
      upto: 'HOT DEALS',
      percent: '25%',
      off: 'OFF',
      sub: 'Kitchen & Small Appliances',
      bgGradient: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 65%, #60a5fa 100%)'
    }
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [slides.length])

  const current = slides[activeSlide]

  return (
    <div className="htoo-banner-container">
      <div
        className="htoo-banner-card"
        style={{ background: current.bgGradient }}
        onClick={onBannerClick}
        role="button"
        tabIndex={0}
      >
        {/* Yellow Accent Curve Top Left */}
        <div className="htoo-banner-accent-curve" />

        <div className="htoo-banner-inner">
          {/* Left Text */}
          <div className="htoo-banner-text">
            <div className="htoo-banner-upto">{current.upto}</div>
            <div className="htoo-banner-percent-row">
              <span className="htoo-banner-percent">{current.percent}</span>
              <span className="htoo-banner-off">{current.off}</span>
            </div>
            <div className="htoo-banner-sub">{current.sub}</div>
          </div>

          {/* Right Electronics Collage Illustration */}
          <div className="htoo-banner-graphic">
            <svg viewBox="0 0 220 130" fill="none" className="htoo-banner-appliances-img">
              {/* Smart TV in background */}
              <rect x="10" y="24" width="110" height="66" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <rect x="14" y="28" width="102" height="56" rx="2" fill="url(#screenGrad)" />
              <path d="M55 90h20M65 84v6" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />

              {/* Stainless Steel Refrigerator */}
              <rect x="120" y="8" width="44" height="96" rx="5" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
              <line x1="120" y1="46" x2="164" y2="46" stroke="#475569" strokeWidth="2" />
              <rect x="124" y="22" width="3.5" height="12" rx="1.5" fill="#334155" />
              <rect x="124" y="56" width="3.5" height="20" rx="1.5" fill="#334155" />
              <rect x="142" y="54" width="14" height="16" rx="2" fill="#94a3b8" opacity="0.6" />

              {/* Front Load Washing Machine */}
              <rect x="160" y="44" width="54" height="62" rx="6" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              <circle cx="187" cy="76" r="18" fill="#e2e8f0" stroke="#0284c7" strokeWidth="3" />
              <circle cx="187" cy="76" r="11" fill="#38bdf8" opacity="0.4" />
              <circle cx="170" cy="52" r="3" fill="#0284c7" />
              <circle cx="178" cy="52" r="2.5" fill="#94a3b8" />
              <circle cx="184" cy="52" r="2.5" fill="#94a3b8" />
              <rect x="200" y="50" width="8" height="4" rx="1" fill="#ef4444" />

              {/* White Pedestal Fan */}
              <circle cx="95" cy="58" r="18" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
              <circle cx="95" cy="58" r="4" fill="#0284c7" />
              <path d="M95 44v28M81 58h28M85 48l20 20M85 68l20-20" stroke="#cbd5e1" strokeWidth="1.5" />
              <path d="M95 76v28M87 104h16" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />

              {/* Black Microwave Oven */}
              <rect x="105" y="80" width="46" height="28" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
              <rect x="110" y="84" width="26" height="20" rx="2" fill="#334155" />
              <rect x="140" y="85" width="8" height="6" rx="1" fill="#475569" />
              <circle cx="144" cy="98" r="3" fill="#38bdf8" />

              <defs>
                <linearGradient id="screenGrad" x1="0" y1="0" x2="100" y2="60">
                  <stop stopColor="#0284c7" />
                  <stop offset="0.5" stopColor="#06b6d4" />
                  <stop offset="1" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="htoo-banner-dots">
          {slides.map((s, idx) => (
            <span
              key={s.id}
              className={`htoo-banner-dot ${activeSlide === idx ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation()
                setActiveSlide(idx)
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
