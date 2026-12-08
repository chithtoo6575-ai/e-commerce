import React, { useEffect, useState } from 'react'
import { formatMMK } from '../htooIcons'
import { getCheckoutDeliveryOptions, getCheckoutDeliveryFee } from '../../../shared/checkoutDelivery.js'

export default function CheckoutPage({ cart = [], products = [], customer = null, addresses = [], onUpdateAddress, paymentMethods = [], deliveryMethods = [], onSubmitOrder, onBack, onViewOrder }) {
  const cartItems = Array.isArray(cart) ? cart : []
  const safeAddresses = Array.isArray(addresses) ? addresses : []
  const safeDeliveryMethods = getCheckoutDeliveryOptions(deliveryMethods.map((method) => method?.rate || method))
    .map((rate) => ({ id: rate.id, label: rate.checkoutLabel, rate }))
  const safePayments = Array.isArray(paymentMethods) ? paymentMethods : []
  const defaultAddress = safeAddresses.find((address) => address.default || address.isDefault) || safeAddresses[0] || null
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.id || '')
  const [isEditingAddress, setIsEditingAddress] = useState(false)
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
  const quantityFor = (item) => Math.max(1, Math.trunc(Number(item.quantity) || 1))
  const priceFor = (item) => {
    const product = products.find((candidate) => String(candidate.id) === String(item.productId || item.id))
    return Number(product?.discountPrice ?? product?.price ?? item.price) || 0
  }
  const subtotal = cartItems.reduce((sum, item) => sum + priceFor(item) * quantityFor(item), 0)
  const feeFor = (method) => getCheckoutDeliveryFee(method?.rate)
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
  const saveAddress = async () => {
    if (!recipientName.trim() || !recipientPhone.trim() || !addressLine.trim()) return setErrorNotice('Enter a full name, phone number and address.')
    if (!selectedAddressId || !onUpdateAddress) return setErrorNotice('Unable to update this saved address.')
    try {
      const saved = await onUpdateAddress(selectedAddressId, { fullName: recipientName.trim(), phone: recipientPhone.trim(), addressLine: addressLine.trim() })
      if (!saved || saved === false) throw new Error('Unable to update this address.')
      setIsEditingAddress(false); setErrorNotice('')
    } catch (error) { setErrorNotice(error.message || 'Unable to save this address.') }
  }
  const handleReceipt = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      event.target.value = ''
      setPaymentSlip('')
      return setErrorNotice('Receipt must be a JPG or PNG image no larger than 5 MB.')
    }
    const reader = new FileReader()
    reader.onload = () => {
      setPaymentSlip(typeof reader.result === 'string' ? reader.result : '')
      setErrorNotice('')
    }
    reader.onerror = () => setErrorNotice('Unable to read this payment receipt. Please choose another image.')
    reader.readAsDataURL(file)
    event.target.value = ''
  }
  const downloadQrCode = () => {
    const source = activePayment?.mmqrImageUrl || activePayment?.qrCode
    if (!source) return
    const dataImageType = /^data:image\/(jpeg|png|svg\+xml|webp);/i.exec(source)?.[1]?.toLowerCase()
    const urlExtension = /\.(jpe?g|png|svg|webp)$/i.exec(source.split(/[?#]/)[0])?.[1]?.toLowerCase()
    const extension = dataImageType === 'jpeg' ? 'jpg' : dataImageType === 'svg+xml' ? 'svg' : dataImageType || urlExtension || 'png'
    const link = document.createElement('a')
    link.href = source
    link.download = `MMQR-payment.${extension}`
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }
  const handleSubmit = async (event) => {
    event.preventDefault(); setErrorNotice('')
    if (!recipientName.trim() || !recipientPhone.trim() || !addressLine.trim()) return setErrorNotice('Complete the shipping address before placing the order.')
    if (!cartItems.length) return setErrorNotice('Your cart is empty.')
    if (!activeDelivery) return setErrorNotice('No delivery method is currently enabled by the shop.')
    if (!activePayment) return setErrorNotice('No payment method is currently available.')
    if (isMmqr && !(activePayment.mmqrImageUrl || activePayment.qrCode)) return setErrorNotice('MMQR is currently unavailable because the shop owner has not uploaded a QR Code.')
    if (!isCashPayment && !paymentSlip) return setErrorNotice('Upload your payment receipt before placing this order.')
    setIsSubmitting(true)
    try {
      const result = await onSubmitOrder({ customer: { userId: customer?.id || undefined, name: recipientName.trim(), phone: recipientPhone.trim(), address: addressLine.trim() }, shippingAddress: { fullName: recipientName.trim(), phone: recipientPhone.trim(), addressLine: addressLine.trim(), mapLocation, savedAddressId: selectedAddressId || undefined }, recipientName: recipientName.trim(), recipientPhone: recipientPhone.trim(), items: cartItems.map((item) => ({ id: item.id || item.productId, productId: item.productId || item.id, name: item.name, price: priceFor(item), quantity: quantityFor(item), image: item.image || '', variants: item.variants || {} })), deliveryMethod, deliveryFee, shippingFee: deliveryFee, paymentMethod: activePayment.name || paymentMethodId, paymentAccountId: paymentMethodId, paymentSlip: isCashPayment ? undefined : paymentSlip, subtotal, total })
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
          {Number.isFinite(Number(confirmedOrder.total)) && <p style={{ margin: '0 0 20px', color: '#0e2042', fontSize: 15, fontWeight: 700 }}>Total Paid: {formatMMK(Number(confirmedOrder.total))}</p>}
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

  const editInput = (value, label, onChange, type = 'text') => <div className="htoo-form-group"><label className="htoo-form-label">{label}</label><input className="htoo-form-input" type={type} value={value} onChange={(event) => onChange(event.target.value)} /></div>
  const qrCode = activePayment?.mmqrImageUrl || activePayment?.qrCode
  return <div className="htoo-page-content htoo-checkout" style={{ background: '#f8fafc', minHeight: '100vh' }}>
    <div className="htoo-subpage-header"><button type="button" className="htoo-back-btn" onClick={onBack} aria-label="Go Back">‹</button><h1 className="htoo-subpage-title">Checkout</h1><div style={{ width: 32 }} /></div>
    <form className="htoo-checkout-form" onSubmit={handleSubmit}>
      {errorNotice && <div role="alert" style={{ background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: 10, marginBottom: 14, fontSize: 13 }}>{errorNotice}</div>}
      <section className="htoo-summary-card"><h3>1. Shipping Address</h3>
        {safeAddresses.length ? <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <strong>{recipientName}</strong>
            {!isEditingAddress && <button type="button" onClick={() => { setErrorNotice(''); setIsEditingAddress(true) }} style={{ border: 0, borderRadius: 7, background: '#1565f6', color: '#fff', fontWeight: 700, padding: '6px 12px', cursor: 'pointer' }}>ပြင်ရန်</button>}
          </div>
          {isEditingAddress ? <div>
            {editInput(recipientName, 'Full Name *', setRecipientName)}
            {editInput(recipientPhone, 'Phone Number *', setRecipientPhone, 'tel')}
            <div className="htoo-form-group"><label className="htoo-form-label">Address *</label><textarea className="htoo-form-textarea" value={addressLine} onChange={(event) => setAddressLine(event.target.value)} /></div>
            <div style={{ display: 'flex', gap: 8 }}><button type="button" className="htoo-btn-primary-action" onClick={saveAddress}>Save Address</button><button type="button" onClick={() => { selectAddress(safeAddresses.find((item) => String(item.id) === String(selectedAddressId)) || defaultAddress); setIsEditingAddress(false); setErrorNotice('') }} style={{ border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', padding: '8px 12px' }}>Cancel</button></div>
          </div> : <><div>{recipientPhone}</div><div>{addressLine}</div>{mapLocation && <a href={mapLocation} target="_blank" rel="noreferrer">Open Google Maps</a>}</>}
        </div> : <div>
          <p style={{ color: '#64748b', fontSize: 13, marginTop: 0 }}>No saved address yet. Enter your delivery details below.</p>
          {editInput(recipientName, 'Full Name *', setRecipientName)}
          {editInput(recipientPhone, 'Phone Number *', setRecipientPhone, 'tel')}
          <div className="htoo-form-group"><label className="htoo-form-label">Address *</label><textarea className="htoo-form-textarea" value={addressLine} onChange={(event) => setAddressLine(event.target.value)} /></div>
        </div>}
      </section>
      <section className="htoo-summary-card"><h3>2. Order Items ({cartItems.reduce((count, item) => count + quantityFor(item), 0)})</h3>{cartItems.map((item, index) => { const quantity = quantityFor(item); return <div key={`${item.cartKey || item.id || index}:${item.variants?.size || ''}:${item.variants?.color || ''}`} className="htoo-checkout-item"><img src={item.image} alt={item.name || 'Product'} /><span>{item.name}<br /><small>Qty: {quantity}</small></span><strong>{formatMMK(priceFor(item) * quantity)}</strong></div> })}</section>
      <section className="htoo-summary-card"><h3>3. Delivery Method</h3>{safeDeliveryMethods.map((method) => <label key={method.id} className={`htoo-delivery-card ${String(deliveryMethod) === String(method.id) ? 'selected' : ''}`}><span><input type="radio" name="deliveryMethod" checked={String(deliveryMethod) === String(method.id)} onChange={() => setDeliveryMethod(method.id)} /> {method.label}</span><strong>{formatMMK(feeFor(method))}</strong></label>)}</section>
      <section className="htoo-summary-card"><h3>4. Order Summary</h3><div className="htoo-summary-row"><span>Product Subtotal</span><span>{formatMMK(subtotal)}</span></div><div className="htoo-summary-row"><span>Delivery Fee</span><span>{formatMMK(deliveryFee)}</span></div><div className="htoo-summary-total"><span>Total Payable</span><span>{formatMMK(total)}</span></div></section>
      <section className="htoo-summary-card htoo-payment-section"><h3>5. Payment Method</h3>{safePayments.length ? safePayments.map((payment) => <label key={payment.id} className={`htoo-payment-card ${String(paymentMethodId) === String(payment.id) ? 'selected' : ''}`}><input type="radio" name="paymentMethod" checked={String(paymentMethodId) === String(payment.id)} onChange={() => { setPaymentMethodId(payment.id); setPaymentSlip(''); setErrorNotice('') }} /> <strong>{payment.name}</strong></label>) : <p>No payment methods are currently available.</p>}
        {isMmqr && qrCode && <div className="htoo-mmqr-panel"><img src={qrCode} alt="Shop owner's MMQR" /><p>Transfer {formatMMK(total)} using this MMQR, then upload your receipt.</p><button type="button" className="htoo-btn-secondary-action" onClick={downloadQrCode}>Download QR Code</button></div>}
        {isMmqr && !qrCode && <p role="alert" style={{ color: '#b45309' }}>MMQR is currently unavailable because the shop owner has not uploaded a QR Code.</p>}
        {!isCashPayment && <div className="htoo-receipt-panel"><h4>Upload Payment Receipt</h4><label className="htoo-receipt-upload"><span>Choose Payment Slip</span><input type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" onChange={handleReceipt} /></label>{paymentSlip && <img className="htoo-receipt-preview" src={paymentSlip} alt="Payment receipt preview" />}</div>}
      </section>
      <button type="submit" className="htoo-btn-primary-action" disabled={isSubmitting} style={{ width: '100%', marginTop: 16, padding: 14 }}>{isSubmitting ? 'Placing Order…' : `Place Order (${formatMMK(total)})`}</button>
    </form>
  </div>
}
