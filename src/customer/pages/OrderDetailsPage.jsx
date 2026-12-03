import React from 'react'
import { formatMMK } from '../htooIcons'

export default function OrderDetailsPage({
  order,
  onBack,
  onContactSupport
}) {
  if (!order) {
    return (
      <div className="htoo-page-content" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <h3>Order not found</h3>
        <button type="button" className="htoo-btn-primary-action" onClick={onBack} style={{ marginTop: '16px' }}>
          Back to Orders
        </button>
      </div>
    )
  }

  const items = Array.isArray(order.items) ? order.items : []
  const status = (order.status || 'Pending').toLowerCase()

  const trackingSteps = [
    { title: 'Order Placed', desc: 'Order received by HTOO E-Commerce', done: true },
    { title: 'Payment & Confirmation', desc: order.paymentStatus ? `Payment: ${order.paymentStatus}` : 'Order verified', done: status !== 'pending' && status !== 'cancelled' },
    { title: 'Processing & Packing', desc: 'Items checked and packed securely', done: ['processing', 'packing', 'shipped', 'delivered'].some((s) => status.includes(s)) },
    { title: 'Shipped / Dispatched', desc: order.deliveryMethod ? `Via ${order.deliveryMethod}` : 'On the way', done: ['shipped', 'delivered'].some((s) => status.includes(s)) },
    { title: 'Delivered', desc: 'Package delivered to recipient', done: status.includes('deliver') }
  ]

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div className="htoo-subpage-header">
        <button type="button" className="htoo-back-btn" onClick={onBack} aria-label="Go Back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="htoo-subpage-title">Order Tracking</h1>
        <div style={{ width: '32px' }} />
      </div>

      <div style={{ padding: '14px' }}>
        {/* Order Meta Card */}
        <div style={{ background: '#ffffff', borderRadius: '14px', padding: '16px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748b' }}>Order Number</span>
            <strong style={{ fontSize: '14px', color: '#1565f6' }}>{order.orderNumber || order.id}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', color: '#64748b' }}>Order Date</span>
            <span style={{ fontSize: '13px', color: '#0e2042', fontWeight: '600' }}>
              {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'Recent'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: '#64748b' }}>Current Status</span>
            <span style={{ fontSize: '12px', fontWeight: '800', color: '#1565f6', background: '#eaf3ff', padding: '3px 10px', borderRadius: '9999px' }}>
              {order.status || 'Pending'}
            </span>
          </div>
        </div>

        {/* Tracking Timeline */}
        <div style={{ background: '#ffffff', borderRadius: '14px', padding: '18px 16px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#0e2042', margin: '0 0 16px 0' }}>
            Order Progress
          </h3>
          <div style={{ paddingLeft: '4px' }}>
            {trackingSteps.map((step, idx) => (
              <div key={idx} className={`htoo-tracking-step ${step.done ? 'done' : ''}`}>
                <div className="htoo-step-bullet">
                  {step.done ? '✓' : idx + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: step.done ? '#0e2042' : '#94a3b8' }}>
                    {step.title}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                    {step.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Details */}
        <div style={{ background: '#ffffff', borderRadius: '14px', padding: '16px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#0e2042', margin: '0 0 10px 0' }}>
            Delivery Details
          </h3>
          <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.5' }}>
            <div><strong>Recipient:</strong> {order.customer?.name || order.recipientName || 'Valued Customer'}</div>
            <div><strong>Phone:</strong> {order.customer?.phone || order.recipientPhone || 'N/A'}</div>
            <div><strong>Address:</strong> {order.customer?.address || 'Standard Delivery'}</div>
            {order.deliveryMethod && <div><strong>Method:</strong> {order.deliveryMethod}</div>}
          </div>
        </div>

        {/* Itemized Products */}
        <div style={{ background: '#ffffff', borderRadius: '14px', padding: '16px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#0e2042', margin: '0 0 12px 0' }}>
            Items Ordered ({items.length})
          </h3>
          {items.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px', borderBottom: idx < items.length - 1 ? '1px solid #f1f5f9' : 'none', paddingBottom: '10px' }}>
              {item.image ? (
                <img src={item.image} alt={item.name} style={{ width: '48px', height: '48px', objectFit: 'contain', borderRadius: '6px', background: '#f8fafc' }} />
              ) : (
                <div style={{ width: '48px', height: '48px', background: '#eaf3ff', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  📺
                </div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#0e2042' }}>{item.name}</div>
                <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                  Qty: {item.quantity} · Unit: {formatMMK(item.price)}
                </div>
              </div>
              <strong style={{ fontSize: '13.5px', color: '#e61e2b' }}>
                {formatMMK((item.price || 0) * (item.quantity || 1))}
              </strong>
            </div>
          ))}

          {/* Pricing Summary */}
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '10px', marginTop: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#64748b', marginBottom: '4px' }}>
              <span>Subtotal:</span>
              <span style={{ fontWeight: '600', color: '#0e2042' }}>{formatMMK(order.subtotal || order.total)}</span>
            </div>
            {order.deliveryFee > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#64748b', marginBottom: '4px' }}>
                <span>Delivery Fee:</span>
                <span style={{ fontWeight: '600', color: '#0e2042' }}>{formatMMK(order.deliveryFee)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: '800', color: '#e61e2b', marginTop: '8px' }}>
              <span>Total:</span>
              <span>{formatMMK(order.total || order.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Support Action Button */}
        {onContactSupport && (
          <button
            type="button"
            className="htoo-btn-primary-action"
            onClick={onContactSupport}
            style={{ width: '100%', padding: '12px', background: '#0e2042' }}
          >
            💬 Contact Customer Support
          </button>
        )}
      </div>
    </div>
  )
}
