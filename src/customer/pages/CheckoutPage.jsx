import React, { useEffect, useState } from 'react'
import { formatMMK } from '../htooIcons'

const blankAddress = { fullName: '', phone: '', addressLine: '', mapLocation: '', default: false }

export default function CheckoutPage({ cart = [], products = [], customer = null, addresses = [], onAddAddress, paymentMethods = [], deliveryMethods = [], onSubmitOrder, onBack, onViewOrder }) {
  const selectedItems = (Array.isArray(cart) ? cart : []).filter((item) => item.selected !== false)
  const safeAddresses = Array.isArray(addresses) ? addresses : []
  const safeDeliveryMethods = Array.isArray(deliveryMethods) ? deliveryMethods.filter((method) => method?.id && method.rate) : []
  const safePayments = Array.isArray(paymentMethods) ? paymentMethods : []
  const defaultAddress = safeAddresses.find((address) => address.default || address.isDefault) || safeAddresses[0] || null
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.id || '')
  const [newAddress, setNewAddress] = useState(blankAddress)
  const [isAddingAddress, setIsAddingAddress] = useState(false)
  const [recipientName, setRecipientName] = useState(defaultAddress?.fullName || defaultAddress?.name || customer?.name || '')
  const [recipientPhone, setRecipientPhone] = useState(defaultAddress?.phone || customer?.phone || '')
  const [addressLine, setAddressLine] = useState(defaultAddress?.addressLine || defaultAddress?.value || '')
  const [mapLocation, setMapLocation] = useState(defaultAddress?.mapLocation || '')
  const [deliveryMethod, setDeliveryMethod] = useState(safeDeliveryMethods[0]?.id || '')
  const [paymentMethodId, setPaymentMethodId] = useState(safePayments[0]?.id || '')
  const [paymentSlip, setPaymentSlip] = useState('')
  const [errorNotice, setErrorNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const activeDelivery = safeDeliveryMethods.find((method) => String(method.id) === String(deliveryMethod)) || null
  const subtotal = selectedItems.reduce((sum, item) => sum + Number(item.price || 0) * (Number(item.quantity) || 1), 0)
  const selectedWeight = selectedItems.reduce((sum, item) => {
    const product = products.find((candidate) => String(candidate.id) === String(item.productId || item.id))
    return sum + Math.max(0, Number(product?.weightKg) || 0) * (Number(item.quantity) || 1)
  }, 0)
  const feeFor = (method) => Number(method?.rate?.freeThreshold) > 0 && subtotal >= Number(method.rate.freeThreshold) ? 0 : Math.max(0, Number(method?.rate?.baseFee) || 0) + Math.ceil(Math.max(0, Number(method?.rate?.additionalFee) || 0) * selectedWeight)
  const deliveryFee = activeDelivery ? feeFor(activeDelivery) : 0
  const total = subtotal + deliveryFee
  const activePayment = safePayments.find((payment) => String(payment.id) === String(paymentMethodId)) || null
  const isCashPayment = activePayment?.type === 'cash' || activePayment?.id === 'cod'
  const isMmqr = activePayment?.type === 'mmqr' || activePayment?.id === 'mmqr' || /mmqr/i.test(activePayment?.name || '')

  useEffect(() => {
    const address = safeAddresses.find((item) => String(item.id) === String(selectedAddressId)) || defaultAddress
    if (!address) return
    if (String(selectedAddressId) !== String(address.id)) setSelectedAddressId(address.id)
    setRecipientName(address.fullName || address.name || '')
    setRecipientPhone(address.phone || '')
    setAddressLine(address.addressLine || address.value || '')
    setMapLocation(address.mapLocation || '')
  }, [safeAddresses, selectedAddressId])
  useEffect(() => { if (!safeDeliveryMethods.some((method) => String(method.id) === String(deliveryMethod))) setDeliveryMethod(safeDeliveryMethods[0]?.id || '') }, [safeDeliveryMethods, deliveryMethod])
  useEffect(() => { if (!safePayments.some((payment) => String(payment.id) === String(paymentMethodId))) setPaymentMethodId(safePayments[0]?.id || '') }, [safePayments, paymentMethodId])

  const selectAddress = (address) => { setSelectedAddressId(address.id || ''); setRecipientName(address.fullName || address.name || ''); setRecipientPhone(address.phone || ''); setAddressLine(address.addressLine || address.value || ''); setMapLocation(address.mapLocation || '') }
  const saveNewAddress = async () => {
    if (!newAddress.fullName.trim() || !newAddress.phone.trim() || !newAddress.addressLine.trim()) return setErrorNotice('Enter a full name, phone number and address.')
    try {
      const saved = await onAddAddress?.({ ...newAddress, fullName: newAddress.fullName.trim(), phone: newAddress.phone.trim(), addressLine: newAddress.addressLine.trim(), mapLocation: newAddress.mapLocation.trim(), label: 'Address', default: !safeAddresses.length })
      if (!saved || saved === false) throw new Error('Unable to save this address.')
      selectAddress(saved); setNewAddress(blankAddress); setIsAddingAddress(false); setErrorNotice('')
    } catch (error) { setErrorNotice(error.message || 'Unable to save this address.') }
  }
  const handleReceipt = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) return setErrorNotice('Receipt must be a JPG, PNG, or WebP image no larger than 5 MB.')
    const reader = new FileReader(); reader.onload = () => setPaymentSlip(typeof reader.result === 'string' ? reader.result : ''); reader.readAsDataURL(file)
  }
  const handleSubmit = async (event) => {
    event.preventDefault(); setErrorNotice('')
    if (!recipientName.trim() || !recipientPhone.trim() || !addressLine.trim()) return setErrorNotice('Complete the shipping address before placing the order.')
    if (!selectedItems.length) return setErrorNotice('Select at least one cart item.')
    if (!activeDelivery) return setErrorNotice('No delivery method is currently enabled by the shop.')
    if (!activePayment) return setErrorNotice('No payment method is currently available.')
    if (isMmqr && !(activePayment.mmqrImageUrl || activePayment.qrCode)) return setErrorNotice('MMQR is currently unavailable because the shop owner has not uploaded a QR Code.')
    if (!isCashPayment && !paymentSlip) return setErrorNotice('Upload your payment receipt before placing this order.')
    setIsSubmitting(true)
    try {
      const result = await onSubmitOrder({ customer: { userId: customer?.id || undefined, name: recipientName.trim(), phone: recipientPhone.trim(), address: addressLine.trim() }, shippingAddress: { fullName: recipientName.trim(), phone: recipientPhone.trim(), addressLine: addressLine.trim(), mapLocation, savedAddressId: selectedAddressId || undefined }, recipientName: recipientName.trim(), recipientPhone: recipientPhone.trim(), items: selectedItems.map((item) => ({ id: item.id || item.productId, productId: item.productId || item.id, name: item.name, price: Number(item.price || 0), quantity: Number(item.quantity || 1), image: item.image || '', variants: item.variants || {} })), deliveryMethod, deliveryFee, shippingFee: deliveryFee, paymentMethod: activePayment.name || paymentMethodId, paymentAccountId: paymentMethodId, paymentSlip: paymentSlip || undefined, subtotal, total })
      setConfirmedOrder(result || { orderNumber: 'HTO-PENDING', total })
    } catch (error) { setErrorNotice(error.message || 'Unable to place this order.') } finally { setIsSubmitting(false) }
  }
  if (confirmedOrder) {
    const orderNumber = [confirmedOrder.orderNumber, confirmedOrder.order_number]
      .find((value) => value && value !== 'HTO-PENDING')

    return (
      <main
        className="htoo-page-content"
        style={{
          minHeight: 'calc(100vh - 80px)',
          padding: '32px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          background: '#f8fafc'
        }}
      >
        <div style={{ width: '100%', maxWidth: 360 }}>
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            style={{ width: 64, height: 64, marginBottom: 20 }}
          >
            <circle cx="32" cy="32" r="30" fill="#16a34a" />
            <path d="m19 32 9 9 18-19" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h1 style={{ margin: '0 0 8px', color: '#0e2042', fontSize: 24, fontWeight: 800 }}>
            Order Successful!
          </h1>
          <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: 14 }}>
            Thank you for your order.
          </p>
          {orderNumber && (
            <p style={{ margin: '0 0 24px', color: '#0e2042', fontSize: 14, fontWeight: 700, overflowWrap: 'anywhere' }}>
              Order Number: {orderNumber}
            </p>
          )}
          <button
            type="button"
            className="htoo-btn-primary-action"
            onClick={() => onViewOrder?.(confirmedOrder)}
            style={{ width: '100%', maxWidth: 280, margin: '0 auto 16px' }}
          >
            View Order
          </button>
          <a href="/" style={{ color: '#1565f6', fontSize: 14, fontWeight: 600, textDecoration: 'none' }}>
            Continue Shopping
          </a>
        </div>
      </main>
    )
  }

  const newInput = (field, label, type = 'text') => <div className="htoo-form-group"><label className="htoo-form-label">{label}</label><input className="htoo-form-input" type={type} value={newAddress[field]} onChange={(event) => setNewAddress((current) => ({ ...current, [field]: event.target.value }))} /></div>
  return <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh' }}>
    <div className="htoo-subpage-header"><button type="button" className="htoo-back-btn" onClick={onBack} aria-label="Go Back">‹</button><h1 className="htoo-subpage-title">Checkout</h1><div style={{ width: 32 }} /></div>
    <form onSubmit={handleSubmit} style={{ padding: 14 }}>
      {errorNotice && <div role="alert" style={{ background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: 10, marginBottom: 14, fontSize: 13 }}>{errorNotice}</div>}
      <section className="htoo-summary-card"><h3>1. Shipping Address</h3>
        {safeAddresses.length ? <div className="htoo-form-group"><label className="htoo-form-label" htmlFor="checkout-address">Change Address</label><select id="checkout-address" className="htoo-form-input" value={selectedAddressId} onChange={(event) => { const address = safeAddresses.find((item) => String(item.id) === event.target.value); if (address) selectAddress(address) }}>{safeAddresses.map((address) => <option key={address.id} value={address.id}>{address.fullName || address.name || 'Address'}{address.default || address.isDefault ? ' (Default)' : ''} — {address.addressLine || address.value || ''}</option>)}</select></div> : <p style={{ color: '#64748b', fontSize: 13 }}>No saved address yet.</p>}
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12 }}><strong>{recipientName}</strong><div>{recipientPhone}</div><div>{addressLine}</div>{mapLocation && <a href={mapLocation} target="_blank" rel="noreferrer">Open Google Maps</a>}</div>
        <button type="button" onClick={() => setIsAddingAddress((value) => !value)} style={{ border: 0, background: 'none', color: '#1565f6', fontWeight: 700, padding: '12px 0 0' }}>{isAddingAddress ? 'Cancel' : '+ Add New Address'}</button>
        {isAddingAddress && <div style={{ marginTop: 10 }}>{newInput('fullName', 'Full Name *')}{newInput('phone', 'Phone Number *', 'tel')}<div className="htoo-form-group"><label className="htoo-form-label">Address *</label><textarea className="htoo-form-textarea" value={newAddress.addressLine} onChange={(event) => setNewAddress((current) => ({ ...current, addressLine: event.target.value }))} /></div>{newInput('mapLocation', 'Google Maps Link (optional)', 'url')}<button type="button" className="htoo-btn-primary-action" onClick={saveNewAddress}>Save Address</button></div>}
      </section>
      <section className="htoo-summary-card"><h3>2. Order Items ({selectedItems.length})</h3>{selectedItems.map((item, index) => <div key={`${item.cartKey || item.id || index}:${item.variants?.size || ''}:${item.variants?.color || ''}`} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}><img src={item.image} alt={item.name || 'Product'} style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }} /><span style={{ flex: 1 }}>{item.name}<br /><small>Qty: {Number(item.quantity) || 1}</small></span><strong>{formatMMK(Number(item.price || 0) * (Number(item.quantity) || 1))}</strong></div>)}</section>
      <section className="htoo-summary-card"><h3>3. Delivery Method</h3>{safeDeliveryMethods.length ? safeDeliveryMethods.map((method) => <label key={method.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 10, borderBottom: '1px solid #e2e8f0' }}><span><input type="radio" name="deliveryMethod" checked={String(deliveryMethod) === String(method.id)} onChange={() => setDeliveryMethod(method.id)} /> {method.label}</span><strong>{formatMMK(feeFor(method))}</strong></label>) : <p style={{ color: '#64748b' }}>No delivery method is currently enabled by the shop owner.</p>}</section>
      <section className="htoo-summary-card"><h3>4. Order Summary</h3><div className="htoo-summary-row"><span>Product Subtotal</span><span>{formatMMK(subtotal)}</span></div><div className="htoo-summary-row"><span>Delivery Fee</span><span>{formatMMK(deliveryFee)}</span></div><div className="htoo-summary-total"><span>Total Payable</span><span>{formatMMK(total)}</span></div></section>
      <section className="htoo-summary-card"><h3>5. Payment Method</h3>{safePayments.length ? safePayments.map((payment) => <label key={payment.id} className={`htoo-payment-card ${String(paymentMethodId) === String(payment.id) ? 'selected' : ''}`}><input type="radio" name="paymentMethod" checked={String(paymentMethodId) === String(payment.id)} onChange={() => setPaymentMethodId(payment.id)} /> <strong>{payment.name}</strong></label>) : <p>No payment methods are currently available.</p>}{isMmqr && (activePayment.mmqrImageUrl || activePayment.qrCode) ? <div style={{ marginTop: 12 }}><img src={activePayment.mmqrImageUrl || activePayment.qrCode} alt="Shop owner's MMQR" style={{ width: 220, maxWidth: '100%' }} /><p>Transfer the payment using this MMQR, then upload your receipt.</p></div> : isMmqr ? <p style={{ color: '#b45309' }}>MMQR is currently unavailable because the shop owner has not uploaded a QR Code.</p> : null}{!isCashPayment && <div style={{ marginTop: 12 }}><label className="htoo-form-label">Upload Payment Receipt *</label><input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleReceipt} />{paymentSlip && <img src={paymentSlip} alt="Payment receipt preview" style={{ display: 'block', marginTop: 8, width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }} />}</div>}</section>
      <button type="submit" className="htoo-btn-primary-action" disabled={isSubmitting} style={{ width: '100%', marginTop: 16, padding: 14 }}>{isSubmitting ? 'Placing Order…' : `Place Order (${formatMMK(total)})`}</button>
    </form>
  </div>
}
