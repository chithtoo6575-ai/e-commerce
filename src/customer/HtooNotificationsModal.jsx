import React from 'react'

export default function HtooNotificationsModal({
  isOpen,
  onClose,
  notifications = []
}) {
  if (!isOpen) return null

  const sampleNotifications = [
    {
      id: 'n1',
      title: '🎉 50% Off Home Electronics!',
      body: 'Get up to 50% discount on all Samsung, LG, and Hitachi appliances this week only.',
      time: '10m ago',
      unread: true
    },
    {
      id: 'n2',
      title: '🚚 Free Nationwide Delivery',
      body: 'Orders over 100,000 MMK qualify for free door-to-door delivery across Myanmar.',
      time: '1h ago',
      unread: true
    },
    {
      id: 'n3',
      title: '⚡ Flash Sale is Live',
      body: 'Check out best selling 4K TVs and Inverter Refrigerators at special prices.',
      time: '1d ago',
      unread: false
    }
  ]

  const list = notifications.length > 0 ? notifications : sampleNotifications

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          borderRadius: '18px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
          overflow: 'hidden',
          marginTop: '40px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{
          background: 'linear-gradient(180deg, #0d52ec 0%, #1765f6 100%)',
          color: '#ffffff',
          padding: '14px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h3 style={{ fontSize: '15px', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🔔</span> Notifications
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '16px', cursor: 'pointer', padding: '4px' }}
          >
            ✕
          </button>
        </div>

        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '12px' }}>
          {list.map((item, i) => (
            <div
              key={item.id || i}
              style={{
                background: item.unread ? '#f0f7ff' : '#ffffff',
                border: '1px solid',
                borderColor: item.unread ? '#bfdbfe' : '#e2e8f0',
                borderRadius: '12px',
                padding: '12px',
                marginBottom: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <strong style={{ fontSize: '13px', color: '#0e2042' }}>
                  {item.title}
                </strong>
                <span style={{ fontSize: '10.5px', color: '#94a3b8' }}>{item.time || 'New'}</span>
              </div>
              <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
                {item.body || item.message}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
