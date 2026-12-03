import React, { useState } from 'react'
import { formatMMK } from '../htooIcons'

export default function CheckoutPage({
  cart = [],
  customer = null,
  addresses = [],
  paymentMethods = [],
  settings = {},
  onSubmitOrder,
  onBack,
  onViewOrder
}) {
  const safeCart = Array.isArray(cart) ? cart : []
  const selectedItems = safeCart.filter((item) => item.selected !== false)

  const safeAddresses = Array.isArray(addresses) ? addresses : []
  const defaultAddress = safeAddresses.find((a) => a.isDefault) || safeAddresses[0] || null

  const [recipientName, setRecipientName] = useState(defaultAddress?.recipientName || customer?.name || '')
  const [recipientPhone, setRecipientPhone] = useState(defaultAddress?.phone || customer?.phone || '')
  const [city, setCity] = useState(defaultAddress?.city || 'Yangon')
  const [township, setTownship] = useState(defaultAddress?.township || '')
  const [addressLine, setAddressLine] = useState(defaultAddress?.addressLine || defaultAddress?.address || '')
  const [notes, setNotes] = useState('')

  const [deliveryMethod, setDeliveryMethod] = useState('standard')
  const safePayments = Array.isArray(paymentMethods) ? paymentMethods : []
  const [paymentMethodId, setPaymentMethodId] = useState(safePayments[0]?.id || 'kbzpay')
  const [paymentSlip, setPaymentSlip] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorNotice, setErrorNotice] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const subtotal = selectedItems.reduce((sum, item) => sum + (Number(item.price || 0) * (Number(item.quantity) || 1)), 0)

  const deliveryFee = deliveryMethod === 'cargate'
    ? Number(settings?.carGatePickupFee || 20000)
    : deliveryMethod === 'express'
      ? 5000
      : 3000

  const grandTotal = subtotal + deliveryFee

  // Default payment methods if none provided by backend
  const availablePayments = paymentMethods.length > 0 ? paymentMethods : [
    { id: 'kbzpay', name: 'KBZPay', accountName: 'HTOO E-COMMERCE', accountNumber: '09791234567', instructions: 'Please transfer to KBZPay account and attach screenshot.' },
    { id: 'wavepay', name: 'WavePay', accountName: 'HTOO E-COMMERCE', accountNumber: '09791234567', instructions: 'Transfer to WavePay account and upload transfer slip.' },
    { id: 'cod', name: 'Cash on Delivery (COD)', accountName: 'Cash', accountNumber: 'COD', instructions: 'Pay cash upon delivery at your doorstep.' }
  ]

  const activePayment = availablePayments.find((p) => p.id === paymentMethodId) || availablePayments[0]

  const handleSlipUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPaymentSlip(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorNotice('')

    if (!recipientName.trim()) {
      setErrorNotice('Please provide recipient name.')
      return
    }
    if (!recipientPhone.trim()) {
      setErrorNotice('Please provide contact phone number.')
      return
    }
    if (!addressLine.trim()) {
      setErrorNotice('Please provide shipping address.')
      return
    }

    const orderPayload = {
      customer: {
        userId: customer?.id || undefined,
        name: recipientName.trim(),
        phone: recipientPhone.trim(),
        address: `${addressLine.trim()}, ${township ? township + ', ' : ''}${city}`
      },
      shippingAddress: {
        fullName: recipientName.trim(),
        phone: recipientPhone.trim(),
        addressLine: addressLine.trim(),
        township: township.trim(),
        city: city.trim()
      },
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      items: selectedItems.map((item) => ({
        id: item.id || item.productId,
        productId: item.productId || item.id,
        name: item.name,
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 1),
        image: item.image || '',
        variants: item.variants || {}
      })),
      deliveryMethod,
      deliveryFee,
      shippingFee: deliveryFee,
      paymentMethod: activePayment?.name || paymentMethodId,
      paymentAccountId: paymentMethodId,
      paymentSlip: paymentSlip || undefined,
      notes: notes.trim(),
      subtotal,
      total: grandTotal
    }

    setIsSubmitting(true)
    try {
      const result = await onSubmitOrder(orderPayload)
      setConfirmedOrder(result || { orderNumber: `HTO-${Date.now().toString().slice(-6)}`, total: grandTotal })
    } catch (err) {
      setErrorNotice(err.message || 'Unable to place order. Please check details.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Order Success Screen
  if (confirmedOrder) {
    return (
      <div className="htoo-page-content" style={{ padding: '40px 20px', textAlign: 'center', background: '#f8fafc', minHeight: '100vh' }}>
        <div style={{
          width: '76px',
          height: '76px',
          borderRadius: '50%',
          background: '#dcfce7',
          color: '#16a34a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '36px',
          margin: '0 auto 16px auto'
        }}>
          ✓
        </div>
        <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0e2042', marginBottom: '6px' }}>
          Order Placed Successfully!
        </h2>
        <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '20px' }}>
          Thank you for shopping with HTOO E-Commerce. Your order has been placed.
        </p>

        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          padding: '18px',
          border: '1px solid #e2e8f0',
          textAlign: 'left',
          marginBottom: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#64748b', fontSize: '13px' }}>Order Number:</span>
            <strong style={{ color: '#1565f6', fontSize: '14px' }}>{confirmedOrder.orderNumber || confirmedOrder.id}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#64748b', fontSize: '13px' }}>Recipient:</span>
            <span style={{ fontWeight: '600', fontSize: '13px', color: '#0e2042' }}>{recipientName}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#64748b', fontSize: '13px' }}>Phone:</span>
            <span style={{ fontWeight: '600', fontSize: '13px', color: '#0e2042' }}>{recipientPhone}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '8px', marginTop: '8px' }}>
            <span style={{ fontWeight: '800', color: '#0e2042', fontSize: '14px' }}>Grand Total:</span>
            <strong style={{ color: '#e61e2b', fontSize: '16px' }}>{formatMMK(confirmedOrder.total || grandTotal)}</strong>
          </div>
        </div>

        <button
          type="button"
          className="htoo-btn-primary-action"
          onClick={() => onViewOrder && onViewOrder(confirmedOrder)}
          style={{ width: '100%', padding: '14px', fontSize: '15px' }}
        >
          View Order Status
        </button>
      </div>
    )
  }

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div className="htoo-subpage-header">
        <button type="button" className="htoo-back-btn" onClick={onBack} aria-label="Go Back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="htoo-subpage-title">Checkout</h1>
        <div style={{ width: '32px' }} />
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '14px' }}>
        {errorNotice && (
          <div style={{ background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', marginBottom: '14px' }}>
            {errorNotice}
          </div>
        )}

        {/* 1. Delivery Address Card */}
        <div style={{ background: '#ffffff', borderRadius: '14px', padding: '16px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span style={{ fontSize: '16px' }}>📍</span>
            <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#0e2042', margin: 0 }}>
              Shipping Address
            </h3>
          </div>

          <div className="htoo-form-group">
            <label className="htoo-form-label">Full Name *</label>
            <input
              type="text"
              required
              className="htoo-form-input"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="e.g. U Htoo Aung"
            />
          </div>

          <div className="htoo-form-group">
            <label className="htoo-form-label">Phone Number *</label>
            <input
              type="tel"
              required
              className="htoo-form-input"
              value={recipientPhone}
              onChange={(e) => setRecipientPhone(e.target.value)}
              placeholder="09xxxxxxxxx"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
            <div className="htoo-form-group">
              <label className="htoo-form-label">City *</label>
              <input
                type="text"
                required
                className="htoo-form-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Yangon / Mandalay"
              />
            </div>
            <div className="htoo-form-group">
              <label className="htoo-form-label">Township</label>
              <input
                type="text"
                className="htoo-form-input"
                value={township}
                onChange={(e) => setTownship(e.target.value)}
                placeholder="Township"
              />
            </div>
          </div>

          <div className="htoo-form-group" style={{ marginBottom: 0 }}>
            <label className="htoo-form-label">Street Address *</label>
            <textarea
              required
              rows={2}
              className="htoo-form-textarea"
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="House / Room No., Street, Ward"
            />
          </div>
        </div>

        {/* 2. Delivery Method */}
        <div style={{ background: '#ffffff', borderRadius: '14px', padding: '16px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span style={{ fontSize: '16px' }}>🚚</span>
            <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#0e2042', margin: 0 }}>
              Delivery Method
            </h3>
          </div>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 12px',
            borderRadius: '10px',
            border: '1.5px solid',
            borderColor: deliveryMethod === 'standard' ? '#1565f6' : '#e2e8f0',
            background: deliveryMethod === 'standard' ? '#eaf3ff' : '#ffffff',
            marginBottom: '8px',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="radio"
                name="deliveryMethod"
                value="standard"
                checked={deliveryMethod === 'standard'}
                onChange={() => setDeliveryMethod('standard')}
                style={{ accentColor: '#1565f6' }}
              />
              <div>
                <strong style={{ fontSize: '13px', color: '#0e2042', display: 'block' }}>Standard Delivery</strong>
                <span style={{ fontSize: '11px', color: '#64748b' }}>2-3 business days</span>
              </div>
            </div>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#0e2042' }}>3,000 MMK</span>
          </label>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 12px',
            borderRadius: '10px',
            border: '1.5px solid',
            borderColor: deliveryMethod === 'express' ? '#1565f6' : '#e2e8f0',
            background: deliveryMethod === 'express' ? '#eaf3ff' : '#ffffff',
            marginBottom: '8px',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="radio"
                name="deliveryMethod"
                value="express"
                checked={deliveryMethod === 'express'}
                onChange={() => setDeliveryMethod('express')}
                style={{ accentColor: '#1565f6' }}
              />
              <div>
                <strong style={{ fontSize: '13px', color: '#0e2042', display: 'block' }}>Express Delivery</strong>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Next-day priority delivery</span>
              </div>
            </div>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#0e2042' }}>5,000 MMK</span>
          </label>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 12px',
            borderRadius: '10px',
            border: '1.5px solid',
            borderColor: deliveryMethod === 'cargate' ? '#1565f6' : '#e2e8f0',
            background: deliveryMethod === 'cargate' ? '#eaf3ff' : '#ffffff',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="radio"
                name="deliveryMethod"
                value="cargate"
                checked={deliveryMethod === 'cargate'}
                onChange={() => setDeliveryMethod('cargate')}
                style={{ accentColor: '#1565f6' }}
              />
              <div>
                <strong style={{ fontSize: '13px', color: '#0e2042', display: 'block' }}>Car Gate Pickup</strong>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Pickup at designated highway bus terminal</span>
              </div>
            </div>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#0e2042' }}>
              {formatMMK(settings?.carGatePickupFee || 20000)}
            </span>
          </label>
        </div>

        {/* 3. Payment Method */}
        <div style={{ background: '#ffffff', borderRadius: '14px', padding: '16px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span style={{ fontSize: '16px' }}>💳</span>
            <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#0e2042', margin: 0 }}>
              Payment Method
            </h3>
          </div>

          {availablePayments.map((p) => {
            const isSelected = paymentMethodId === p.id
            return (
              <div
                key={p.id}
                onClick={() => setPaymentMethodId(p.id)}
                className={`htoo-payment-card ${isSelected ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={isSelected}
                  onChange={() => setPaymentMethodId(p.id)}
                  style={{ accentColor: '#1565f6' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '13.5px', color: '#0e2042' }}>{p.name}</strong>
                  </div>
                  {p.accountNumber && p.accountNumber !== 'COD' && (
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Account: <strong>{p.accountNumber}</strong> ({p.accountName})
                    </div>
                  )}
                  {isSelected && p.instructions && (
                    <div style={{ fontSize: '11.5px', color: '#1565f6', marginTop: '4px' }}>
                      {p.instructions}
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          {/* Payment Slip Upload if not COD */}
          {paymentMethodId !== 'cod' && (
            <div style={{ marginTop: '12px', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
              <label className="htoo-form-label">Payment Slip Screenshot (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleSlipUpload}
                style={{ fontSize: '12px' }}
              />
              {paymentSlip && (
                <div style={{ marginTop: '8px' }}>
                  <img src={paymentSlip} alt="Slip Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                </div>
              )}
            </div>
          )}
        </div>

        {/* 4. Order Summary Review */}
        <div className="htoo-summary-card">
          <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#0e2042', margin: '0 0 10px 0' }}>
            Order Items ({selectedItems.length})
          </h3>
          {selectedItems.map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '6px', color: '#334155' }}>
              <span>{item.name} × {item.quantity}</span>
              <span style={{ fontWeight: '600' }}>{formatMMK(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="htoo-summary-total">
            <span>Total Payable</span>
            <span>{formatMMK(grandTotal)}</span>
          </div>
        </div>

        {/* Place Order Button */}
        <button
          type="submit"
          className="htoo-btn-primary-action"
          disabled={isSubmitting}
          style={{ width: '100%', marginTop: '16px', padding: '14px', fontSize: '15px' }}
        >
          {isSubmitting ? 'Placing Order…' : `Place Order (${formatMMK(grandTotal)})`}
        </button>
      </form>
    </div>
  )
}
