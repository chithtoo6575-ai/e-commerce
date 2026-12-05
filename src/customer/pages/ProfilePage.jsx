import React, { useState } from 'react'
import { useTranslation } from '../../lib/i18n'

export default function ProfilePage({
  customer,
  ordersCount = 0,
  favoritesCount = 0,
  addresses = [],
  onOpenOrders,
  onOpenFavorites,
  onOpenAddresses,
  onOpenAuth,
  onLogout,
  language = 'en',
  onChangeLanguage,
  onContactSupport
}) {
  const { t } = useTranslation()
  const [showAddressModal, setShowAddressModal] = useState(false)

  if (!customer) {
    return (
      <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px 16px' }}>
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '30px 20px',
          textAlign: 'center',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 16px rgba(15,23,42,0.06)',
          marginTop: '20px'
        }}>
          <div style={{
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            background: '#eaf3ff',
            color: '#1565f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
            fontSize: '32px'
          }}>
            👤
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0e2042', marginBottom: '8px' }}>
            Welcome to HTOO E-Commerce
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px', lineHeight: '1.5' }}>
            Sign in to track orders, save shipping addresses, and manage your wishlist.
          </p>

          <button
            type="button"
            className="htoo-btn-primary-action"
            onClick={onOpenAuth}
            style={{ width: '100%', padding: '13px', fontSize: '14.5px', marginBottom: '12px' }}
          >
            Sign In / Register
          </button>
        </div>

        {/* Quick Links for Guests */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', marginTop: '16px', overflow: 'hidden' }}>
          <button
            type="button"
            onClick={onOpenOrders}
            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: 'none', border: 'none', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#0e2042' }}>📦 Track Order (Guest)</span>
            <span style={{ color: '#94a3b8' }}>›</span>
          </button>
          <button
            type="button"
            onClick={onOpenFavorites}
            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: 'none', border: 'none', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#0e2042' }}>❤️ Saved Favorites ({favoritesCount})</span>
            <span style={{ color: '#94a3b8' }}>›</span>
          </button>
          <button
            type="button"
            onClick={onContactSupport}
            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#0e2042' }}>📞 Customer Support</span>
            <span style={{ color: '#94a3b8' }}>›</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Subpage Header */}
      <div className="htoo-subpage-header">
        <div style={{ width: '32px' }} />
        <h1 className="htoo-subpage-title">My Account</h1>
        <div style={{ width: '32px' }} />
      </div>

      <div style={{ padding: '14px' }}>
        {/* Profile Card */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          padding: '18px 16px',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
          marginBottom: '14px'
        }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1565f6 0%, #0d52ec 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '22px',
            fontWeight: '800'
          }}>
            {(customer.name || customer.phone || 'U')[0].toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '16px', fontWeight: '800', color: '#0e2042', margin: '0 0 2px 0' }}>
              {customer.name || 'HTOO Customer'}
            </h2>
            <div style={{ fontSize: '12.5px', color: '#64748b' }}>
              {customer.phone || customer.email || 'Customer Account'}
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '14px' }}>
          <div
            onClick={onOpenOrders}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              padding: '14px',
              border: '1px solid #e2e8f0',
              textAlign: 'center',
              cursor: 'pointer'
            }}
          >
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#1565f6' }}>{ordersCount}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Total Orders</div>
          </div>
          <div
            onClick={onOpenFavorites}
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              padding: '14px',
              border: '1px solid #e2e8f0',
              textAlign: 'center',
              cursor: 'pointer'
            }}
          >
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#ff2e4d' }}>{favoritesCount}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Saved Favorites</div>
          </div>
        </div>

        {/* Menu Items */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: '14px' }}>
          <button
            type="button"
            onClick={onOpenOrders}
            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: 'none', border: 'none', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#0e2042' }}>📦 Order</span>
            <span style={{ color: '#94a3b8' }}>›</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddresses}
            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: 'none', border: 'none', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#0e2042' }}>📍 Addresses</span>
            <span style={{ color: '#94a3b8' }}>›</span>
          </button>
          <button
            type="button"
            onClick={onContactSupport}
            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: 'none', border: 'none', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#0e2042' }}>📞 Help & Support</span>
            <span style={{ color: '#94a3b8' }}>›</span>
          </button>
          <div
            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#0e2042' }}>🌐 Language</span>
            <span style={{ display: 'inline-flex', gap: '4px' }} role="group" aria-label={t('Language')}>
              <button type="button" onClick={() => onChangeLanguage?.('my')} aria-label="မြန်မာ" aria-pressed={language === 'my'} style={{ border: 0, background: language === 'my' ? '#eaf3ff' : 'transparent', borderRadius: '8px', padding: '4px', fontSize: '18px', cursor: 'pointer', opacity: language === 'my' ? 1 : .55 }}>🇲🇲</button>
              <button type="button" onClick={() => onChangeLanguage?.('en')} aria-label="English" aria-pressed={language === 'en'} style={{ border: 0, background: language === 'en' ? '#eaf3ff' : 'transparent', borderRadius: '8px', padding: '4px', fontSize: '18px', cursor: 'pointer', opacity: language === 'en' ? 1 : .55 }}>🇬🇧</button>
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={onLogout}
          style={{
            width: '100%',
            padding: '12px',
            background: '#ffffff',
            border: '1px solid #fee2e2',
            color: '#dc2626',
            borderRadius: '12px',
            fontSize: '13.5px',
            fontWeight: '700',
            cursor: 'pointer'
          }}
        >
          Sign Out
        </button>
      </div>
    </div>
  )
}
