import React, { useState, useMemo } from 'react'
import { formatMMK } from '../htooIcons'

export default function OrdersPage({
  orders = [],
  onSelectOrder,
  onBack,
  onStartShopping
}) {
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchOrder, setSearchOrder] = useState('')

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'confirmed', label: 'Confirmed' },
    { id: 'shipped', label: 'Shipped' },
    { id: 'delivered', label: 'Delivered' },
    { id: 'cancelled', label: 'Cancelled' }
  ]

  const filteredOrders = useMemo(() => {
    let result = Array.isArray(orders) ? [...orders] : []

    if (statusFilter !== 'all') {
      result = result.filter((o) => {
        const s = (o.status || '').toLowerCase()
        // Server-side orders start as 'New', which counts as pending for the customer.
        if (statusFilter === 'pending') return s === 'new' || s.includes('pending')
        return s.includes(statusFilter)
      })
    }

    if (searchOrder.trim()) {
      const q = searchOrder.trim().toLowerCase()
      result = result.filter((o) => {
        const num = String(o.orderNumber || o.id || '').toLowerCase()
        return num.includes(q)
      })
    }

    return result
  }, [orders, statusFilter, searchOrder])

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase()
    if (s === 'new' || s.includes('pending')) return { bg: '#fef3c7', text: '#d97706', label: 'Pending' }
    if (s.includes('deliver')) return { bg: '#dcfce7', text: '#16a34a', label: 'Delivered' }
    if (s.includes('ship')) return { bg: '#e0f2fe', text: '#0284c7', label: 'Shipped' }
    if (s.includes('confirm')) return { bg: '#e0e7ff', text: '#4338ca', label: 'Confirmed' }
    if (s.includes('cancel')) return { bg: '#fee2e2', text: '#dc2626', label: 'Cancelled' }
    return { bg: '#fef3c7', text: '#d97706', label: status || 'Pending' }
  }

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div className="htoo-subpage-header">
        {onBack ? (
          <button type="button" className="htoo-back-btn" onClick={onBack} aria-label="Go Back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
        ) : <div style={{ width: '32px' }} />}
        <h1 className="htoo-subpage-title">Order History</h1>
        <div style={{ width: '32px' }} />
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '6px',
        overflowX: 'auto',
        padding: '12px 14px 6px 14px',
        scrollbarWidth: 'none',
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0'
      }}>
        {tabs.map((tab) => {
          const isActive = statusFilter === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              style={{
                flexShrink: 0,
                padding: '6px 12px',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: '700',
                border: '1px solid',
                borderColor: isActive ? '#1565f6' : '#e2e8f0',
                background: isActive ? '#1565f6' : '#ffffff',
                color: isActive ? '#ffffff' : '#64748b',
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Orders List */}
      <div style={{ padding: '14px' }}>
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => {
            const badge = getStatusBadge(order.status)
            const items = Array.isArray(order.items) ? order.items : []
            return (
              <div
                key={order.id || order.orderNumber}
                onClick={() => onSelectOrder && onSelectOrder(order)}
                style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  padding: '14px',
                  border: '1px solid #e2e8f0',
                  marginBottom: '12px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
                }}
              >
                {/* Order Top Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Order No.</span>
                    <strong style={{ fontSize: '13px', color: '#1565f6', display: 'block' }}>
                      {order.orderNumber || order.id}
                    </strong>
                  </div>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '800',
                    padding: '3px 9px',
                    borderRadius: '9999px',
                    background: badge.bg,
                    color: badge.text
                  }}>
                    {badge.label}
                  </span>
                </div>

                {/* Items Preview */}
                <div style={{ borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', padding: '8px 0', margin: '8px 0' }}>
                  {items.slice(0, 2).map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#334155', marginBottom: '4px' }}>
                      <span>{item.name} × {item.quantity || 1}</span>
                      <span style={{ fontWeight: '600' }}>{formatMMK((item.price || 0) * (item.quantity || 1))}</span>
                    </div>
                  ))}
                  {items.length > 2 && (
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                      +{items.length - 2} more items
                    </div>
                  )}
                </div>

                {/* Order Bottom Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent'}
                  </span>
                  <div>
                    <span style={{ fontSize: '11.5px', color: '#64748b', marginRight: '6px' }}>Total:</span>
                    <strong style={{ fontSize: '14.5px', color: '#e61e2b' }}>
                      {formatMMK(order.total || order.grandTotal || 0)}
                    </strong>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '40px 20px',
            textAlign: 'center',
            border: '1px solid #e2e8f0',
            marginTop: '20px'
          }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>📦</div>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0e2042', marginBottom: '6px' }}>
              No Orders Found
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
              You don't have any orders matching this status filter.
            </p>
            {onStartShopping && (
              <button
                type="button"
                className="htoo-btn-primary-action"
                onClick={onStartShopping}
                style={{ maxWidth: '200px', margin: '0 auto' }}
              >
                Shop Now
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
