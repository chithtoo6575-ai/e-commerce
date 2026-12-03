import React from 'react'

// HTOO 3D Orbit Logo matching the reference image
export function HtooLogo({ className = 'h-10 w-auto', size = 44 }) {
  return (
    <div className={`htoo-logo-wrap ${className}`} style={{ width: size * 1.5, height: size, position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg
        viewBox="0 0 110 65"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="htooGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFA000" />
            <stop offset="45%" stopColor="#FFD54F" />
            <stop offset="70%" stopColor="#FFEA00" />
            <stop offset="100%" stopColor="#FF8F00" />
          </linearGradient>
          <filter id="htooGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Orbit Ring Behind H */}
        <path
          d="M 12 36 C 14 18, 92 10, 102 24"
          stroke="url(#htooGoldGrad)"
          strokeWidth="6.5"
          strokeLinecap="round"
          filter="url(#htooGlow)"
        />

        {/* Bold Italic H */}
        <g transform="skewX(-14)">
          {/* Left Vertical Bar */}
          <rect x="36" y="10" width="12" height="45" rx="3.5" fill="#FFFFFF" />
          {/* Right Vertical Bar */}
          <rect x="66" y="10" width="12" height="45" rx="3.5" fill="#FFFFFF" />
          {/* Middle Crossbar */}
          <rect x="42" y="27" width="30" height="11" rx="2" fill="#FFFFFF" />
        </g>

        {/* Orbit Ring Front Section (looping over the front of the H for 3D effect) */}
        <path
          d="M 102 24 C 104 38, 22 52, 12 36"
          stroke="url(#htooGoldGrad)"
          strokeWidth="6.5"
          strokeLinecap="round"
          filter="url(#htooGlow)"
        />
      </svg>
    </div>
  )
}

// Category visual illustrations
export const CATEGORY_DATA = [
  {
    id: 'television',
    name: 'Television',
    nameMy: 'တီဗွီ',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <rect x="6" y="10" width="52" height="34" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
        <rect x="10" y="14" width="44" height="26" rx="2" fill="url(#tvScreenGrad)" />
        <path d="M22 52h20M32 44v8" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
        <defs>
          <linearGradient id="tvScreenGrad" x1="0" y1="0" x2="44" y2="26">
            <stop stopColor="#0284c7" />
            <stop offset="0.5" stopColor="#06b6d4" />
            <stop offset="1" stopColor="#10b981" />
          </linearGradient>
        </defs>
      </svg>
    )
  },
  {
    id: 'refrigerator',
    name: 'Refrigerator',
    nameMy: 'ရေခဲသေတ္တာ',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <rect x="16" y="6" width="32" height="52" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        <line x1="16" y1="26" x2="48" y2="26" stroke="#475569" strokeWidth="2" />
        <rect x="20" y="14" width="3" height="8" rx="1.5" fill="#334155" />
        <rect x="20" y="32" width="3" height="14" rx="1.5" fill="#334155" />
        <rect x="34" y="32" width="9" height="12" rx="2" fill="#94a3b8" opacity="0.6" />
      </svg>
    )
  },
  {
    id: 'washing_machine',
    name: 'Washing Machine',
    nameMy: 'အဝတ်လျှော်စက်',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <rect x="14" y="8" width="36" height="48" rx="5" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
        <circle cx="32" cy="34" r="14" fill="#e2e8f0" stroke="#3b82f6" strokeWidth="3" />
        <circle cx="32" cy="34" r="9" fill="#60a5fa" opacity="0.4" />
        <circle cx="22" cy="14" r="2.5" fill="#3b82f6" />
        <circle cx="30" cy="14" r="2" fill="#94a3b8" />
        <circle cx="36" cy="14" r="2" fill="#94a3b8" />
        <rect x="42" y="12" width="4" height="4" rx="1" fill="#ef4444" />
      </svg>
    )
  },
  {
    id: 'air_conditioner',
    name: 'Air Conditioner',
    nameMy: 'လေအေးပေးစက်',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <rect x="8" y="18" width="48" height="22" rx="4" fill="#f1f5f9" stroke="#0284c7" strokeWidth="2" />
        <line x1="12" y1="33" x2="52" y2="33" stroke="#38bdf8" strokeWidth="2" />
        <rect x="42" y="22" width="8" height="4" rx="1" fill="#0284c7" />
        <path d="M16 45c3 4 5 4 8 0s5-4 8 0 5 4 8 0" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: 'audio_accessories',
    name: 'Audio & Accessories',
    nameMy: 'အသံနှင့် ဆက်စပ်ပစ္စည်း',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <path d="M14 36v-6a18 18 0 0 1 36 0v6" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
        <rect x="10" y="32" width="10" height="18" rx="5" fill="#334155" />
        <rect x="44" y="32" width="10" height="18" rx="5" fill="#334155" />
        <circle cx="15" cy="41" r="2" fill="#38bdf8" />
        <circle cx="49" cy="41" r="2" fill="#38bdf8" />
      </svg>
    )
  },
  {
    id: 'mobile_accessories',
    name: 'Mobile & Accessories',
    nameMy: 'ဖုန်းနှင့် ဆက်စပ်ပစ္စည်း',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <rect x="14" y="10" width="22" height="44" rx="4" fill="#0284c7" stroke="#0369a1" strokeWidth="1.5" />
        <rect x="28" y="14" width="22" height="44" rx="4" fill="#10b981" stroke="#047857" strokeWidth="1.5" />
        <circle cx="39" cy="52" r="2" fill="#ffffff" />
      </svg>
    )
  },
  {
    id: 'laptop_pc',
    name: 'Laptop & PC',
    nameMy: 'လက်ပ်တော့ပ် နှင့် ကွန်ပျူတာ',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <rect x="14" y="14" width="36" height="24" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        <rect x="18" y="18" width="28" height="16" fill="#38bdf8" opacity="0.8" />
        <path d="M8 42h48c0 3-3 6-6 6H14c-3 0-6-3-6-6Z" fill="#94a3b8" />
      </svg>
    )
  },
  {
    id: 'kitchen_appliances',
    name: 'Kitchen Appliances',
    nameMy: 'မီးဖိုချောင်သုံး ပစ္စည်း',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <rect x="14" y="22" width="36" height="30" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        <ellipse cx="32" cy="22" rx="18" ry="5" fill="#94a3b8" />
        <rect x="28" y="12" width="8" height="6" rx="2" fill="#475569" />
        <circle cx="32" cy="38" r="4" fill="#ef4444" />
        <line x1="24" y1="38" x2="26" y2="38" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        <line x1="38" y1="38" x2="40" y2="38" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: 'home_appliances',
    name: 'Home Appliances',
    nameMy: 'အိမ်သုံး လျှပ်စစ်ပစ္စည်း',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" className="w-10 h-10">
        <circle cx="32" cy="24" r="16" fill="#e2e8f0" stroke="#0284c7" strokeWidth="2" />
        <circle cx="32" cy="24" r="4" fill="#0284c7" />
        <path d="M32 12v8M32 28v8M20 24h8M36 24h8" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M32 40v12M22 52h20" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: 'more',
    name: 'More',
    nameMy: 'ပိုမိုကြည့်ရန်',
    icon: (
      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xl leading-none">
        •••
      </div>
    )
  }
]

// Showcase featured electronics products matching reference image
export const SHOWCASE_PRODUCTS = [
  {
    id: 'samsung-43-tv',
    name: 'Samsung 43" Smart TV',
    nameMy: 'ဆမ်ဆောင်း ၄၃ လက်မ စမတ်တီဗွီ',
    category: 'Television',
    discount: '-30%',
    price: 599000,
    oldPrice: 850000,
    stock: 12,
    rating: 4.8,
    reviewsCount: 34,
    description: 'Crisp 4K UHD display with vivid color contrast, HDR10+, built-in Wi-Fi, YouTube, Netflix and smart connectivity.',
    descriptionMy: '4K UHD ကြည်လင်ပြတ်သားသော ရုပ်ထွက်၊ HDR10+၊ Wi-Fi၊ YouTube၊ Netflix ပါဝင်သော Smart TV။',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&auto=format&fit=crop&q=80',
    fallbackSvg: (
      <svg viewBox="0 0 160 120" fill="none" className="w-full h-full">
        <rect x="10" y="10" width="140" height="90" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
        <rect x="16" y="16" width="128" height="78" rx="3" fill="#0284c7" />
        <path d="M60 108h40M80 100v8" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: 'lg-inverter-fridge',
    name: 'LG Inverter Refrigerator',
    nameMy: 'LG အင်ဗာတာ ရေခဲသေတ္တာ',
    category: 'Refrigerator',
    discount: '-25%',
    price: 749000,
    oldPrice: 999000,
    stock: 8,
    rating: 4.9,
    reviewsCount: 28,
    description: 'Double-door Smart Inverter Compressor with energy saving technology, fast cooling and multi air flow system.',
    descriptionMy: 'Smart Inverter နည်းပညာဖြင့် လျှပ်စစ်ဓာတ်အား ချွေတာပေးပြီး အအေးမြန်ဆန်သော တံခါး ၂ ပေါက် ရေခဲသေတ္တာ။',
    image: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&auto=format&fit=crop&q=80',
    fallbackSvg: (
      <svg viewBox="0 0 120 160" fill="none" className="w-full h-full">
        <rect x="25" y="10" width="70" height="140" rx="8" fill="#cbd5e1" stroke="#334155" strokeWidth="3" />
        <line x1="25" y1="65" x2="95" y2="65" stroke="#334155" strokeWidth="3" />
        <rect x="32" y="35" width="6" height="18" rx="3" fill="#1e293b" />
        <rect x="32" y="80" width="6" height="28" rx="3" fill="#1e293b" />
      </svg>
    )
  },
  {
    id: 'hitachi-washing-machine',
    name: 'Hitachi Washing Machine',
    nameMy: 'Hitachi အဝတ်လျှော်စက်',
    category: 'Washing Machine',
    discount: '-20%',
    price: 799000,
    oldPrice: 999000,
    stock: 15,
    rating: 4.7,
    reviewsCount: 19,
    description: 'Front-load 8.5kg capacity, super silent inverter motor with quick wash and anti-bacterial hygiene cycle.',
    descriptionMy: 'Front-load 8.5kg ဆံ့၊ အသံတိတ် အင်ဗာတာ မော်တာ၊ အမြန်လျှော်နှင့် ပိုးမွှားသန့်စင် စနစ်ပါဝင်သည်။',
    image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=600&auto=format&fit=crop&q=80',
    fallbackSvg: (
      <svg viewBox="0 0 140 160" fill="none" className="w-full h-full">
        <rect x="20" y="10" width="100" height="140" rx="10" fill="#f8fafc" stroke="#334155" strokeWidth="3" />
        <circle cx="70" cy="85" r="40" fill="#e2e8f0" stroke="#0284c7" strokeWidth="4" />
        <circle cx="70" cy="85" r="26" fill="#60a5fa" opacity="0.3" />
        <circle cx="45" cy="28" r="5" fill="#0284c7" />
        <rect x="90" y="24" width="14" height="8" rx="2" fill="#ef4444" />
      </svg>
    )
  }
]

// Price Formatter: e.g. "599,000 MMK"
export function formatMMK(amount) {
  const num = Math.round(Number(amount) || 0)
  return `${num.toLocaleString('en-US')} MMK`
}
