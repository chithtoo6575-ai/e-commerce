import React, { useState } from 'react'
import { HtooLogo } from '../htooIcons'

export default function AuthPage({
  authMode = 'signin',
  setAuthMode,
  authFlow = 'login',
  setAuthFlow,
  otpPurpose = '',
  error = '',
  notice = '',
  setError,
  onSubmit,
  onOtpSubmit,
  onResetPassword,
  onResendOtp,
  busy = false,
  authPhone = '',
  setAuthPhone,
  onTelegramLogin,
  onContinueGuest,
  onBack
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const isVerifying = authFlow === 'otp'
  const isResetting = authFlow === 'reset-password'
  const isForgot = authFlow === 'forgot'

  return (
    <div className="htoo-page-content" style={{ background: '#f8fafc', minHeight: '100vh', padding: '16px' }}>
      {/* Top Bar with Back */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            style={{ background: 'none', border: 'none', color: '#1565f6', cursor: 'pointer', padding: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13.5px', fontWeight: '700' }}
          >
            ← Back
          </button>
        ) : <div />}
        {onContinueGuest && (
          <button
            type="button"
            onClick={onContinueGuest}
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '12.5px', fontWeight: '600' }}
          >
            Continue as Guest →
          </button>
        )}
      </div>

      {/* Brand Card */}
      <div className="htoo-auth-pane">
        {/* HTOO Logo */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'inline-flex', background: 'linear-gradient(180deg, #0d52ec 0%, #1765f6 100%)', padding: '12px 24px', borderRadius: '16px', boxShadow: '0 4px 14px rgba(21,101,246,0.25)' }}>
            <HtooLogo size={42} />
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: '900', color: '#0e2042', marginTop: '12px', marginBottom: '2px' }}>
            HTOO E-COMMERCE
          </h2>
          <p style={{ fontSize: '12.5px', color: '#64748b', margin: 0 }}>
            Official Consumer Electronics Store
          </p>
        </div>

        {/* Tab Switcher (if not verifying/forgot) */}
        {!isVerifying && !isResetting && !isForgot && (
          <div className="htoo-auth-tabs">
            <button
              type="button"
              className={`htoo-auth-tab ${authMode === 'signin' ? 'active' : ''}`}
              onClick={() => {
                setError && setError('')
                setAuthMode('signin')
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`htoo-auth-tab ${authMode === 'signup' ? 'active' : ''}`}
              onClick={() => {
                setError && setError('')
                setAuthMode('signup')
              }}
            >
              Register
            </button>
          </div>
        )}

        {/* Error or Notice Alert */}
        {error && (
          <div style={{ background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: '10px', fontSize: '12.5px', fontWeight: '600', marginBottom: '14px' }}>
            {error}
          </div>
        )}
        {notice && (
          <div style={{ background: '#dcfce7', color: '#16a34a', padding: '10px 14px', borderRadius: '10px', fontSize: '12.5px', fontWeight: '600', marginBottom: '14px' }}>
            {notice}
          </div>
        )}

        {/* 1. OTP Verification Form */}
        {isVerifying ? (
          <form onSubmit={onOtpSubmit}>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0e2042', margin: '0 0 6px 0' }}>
                Verify Phone Code
              </h3>
              <p style={{ fontSize: '12.5px', color: '#64748b', margin: 0 }}>
                Enter the 6-digit code sent to <strong>{authPhone}</strong>
              </p>
            </div>

            <div className="htoo-form-group">
              <label className="htoo-form-label">6-Digit Verification Code</label>
              <input
                type="text"
                name="otp"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="000000"
                className="htoo-form-input"
                style={{ textAlign: 'center', fontSize: '20px', letterSpacing: '4px', fontWeight: '800' }}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="htoo-btn-primary-action"
              style={{ width: '100%', padding: '12px' }}
            >
              {busy ? 'Verifying…' : 'Verify & Continue'}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px' }}>
              <button
                type="button"
                onClick={onResendOtp}
                disabled={busy}
                style={{ background: 'none', border: 'none', color: '#1565f6', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer' }}
              >
                Resend Code
              </button>
              <button
                type="button"
                onClick={() => setAuthFlow('login')}
                style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '12.5px', cursor: 'pointer' }}
              >
                Change Phone
              </button>
            </div>
          </form>
        ) : isResetting ? (
          /* 2. Reset Password Form */
          <form onSubmit={onResetPassword}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0e2042', margin: '0 0 14px 0', textAlign: 'center' }}>
              Create New Password
            </h3>

            <div className="htoo-form-group">
              <label className="htoo-form-label">New Password</label>
              <input
                type="password"
                name="password"
                required
                minLength={8}
                className="htoo-form-input"
                placeholder="At least 8 characters"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="htoo-btn-primary-action"
              style={{ width: '100%', padding: '12px' }}
            >
              {busy ? 'Saving…' : 'Update Password'}
            </button>

            <button
              type="button"
              onClick={() => setAuthFlow('login')}
              style={{ width: '100%', background: 'none', border: 'none', color: '#1565f6', marginTop: '12px', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer' }}
            >
              Back to Login
            </button>
          </form>
        ) : (
          /* 3. Sign In or Register Form */
          <form onSubmit={onSubmit}>
            {authMode === 'signup' && (
              <div className="htoo-form-group">
                <label className="htoo-form-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  className="htoo-form-input"
                  placeholder="Enter your full name"
                />
              </div>
            )}

            <div className="htoo-form-group">
              <label className="htoo-form-label">
                {isForgot ? 'Phone Number or Email' : authMode === 'signup' ? 'Phone Number *' : 'Phone Number or Email'}
              </label>
              <input
                type={authMode === 'signup' ? 'tel' : 'text'}
                name={authMode === 'signin' && !isForgot ? 'identifier' : 'phone'}
                required
                value={isForgot ? authPhone : undefined}
                onChange={isForgot ? (e) => setAuthPhone(e.target.value) : undefined}
                className="htoo-form-input"
                placeholder={authMode === 'signup' ? '09xxxxxxxxx' : '09xxxxxxxxx or email@domain.com'}
              />
            </div>

            {!isForgot && (
              <div className="htoo-form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label className="htoo-form-label" style={{ margin: 0 }}>Password *</label>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => setAuthFlow('forgot')}
                      style={{ background: 'none', border: 'none', color: '#1565f6', fontSize: '12px', fontWeight: '600', cursor: 'pointer', padding: 0 }}
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={8}
                    className="htoo-form-input"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px' }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            )}

            {!isForgot && authMode === 'signup' && (
              <div className="htoo-form-group">
                <label className="htoo-form-label">Confirm Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    required
                    minLength={8}
                    className="htoo-form-input"
                    placeholder="Re-enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px' }}
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="htoo-btn-primary-action"
              style={{ width: '100%', padding: '13px', fontSize: '14.5px', marginTop: '6px' }}
            >
              {busy ? 'Please wait…' : isForgot ? 'Send OTP Code' : authMode === 'signup' ? 'Create Account' : 'Sign In'}
            </button>
          </form>
        )}

        {/* Telegram Alternative Login */}
        {onTelegramLogin && !isVerifying && !isResetting && (
          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <div style={{ position: 'relative', margin: '16px 0', borderTop: '1px solid #f1f5f9' }}>
              <span style={{ position: 'absolute', top: '-10px', left: '50%', transform: 'translateX(-50%)', background: '#ffffff', padding: '0 10px', fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>
                OR
              </span>
            </div>
            <button
              type="button"
              onClick={onTelegramLogin}
              disabled={busy}
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: '9999px',
                border: '1px solid #0088cc',
                background: '#ffffff',
                color: '#0088cc',
                fontSize: '13px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: '18px', height: '18px' }}>
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 0 0-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.75-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
              </svg>
              Continue with Telegram
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
