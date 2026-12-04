import React, { useState } from "react";

const EMPTY_FORM = {
  fullName: "",
  phone: "",
  addressLine: "",
  mapLocation: "",
  default: false,
};

export default function AddressesPage({
  addresses = [],
  onBack,
  onAddAddress,
  onUpdateAddress,
  onRemoveAddress,
}) {
  const safeAddresses = Array.isArray(addresses) ? addresses : [];
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, default: safeAddresses.length === 0 });
    setFormError("");
    setShowForm(true);
  };

  const openEdit = (address) => {
    setEditingId(address.id);
    setForm({
      fullName: address.fullName || address.name || "",
      phone: address.phone || "",
      addressLine: address.addressLine || address.value || "",
      mapLocation: address.mapLocation || "",
      default: Boolean(address.default || address.isDefault),
    });
    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormError("");
    setForm(EMPTY_FORM);
  };

  const setField = (field) => (event) => {
    const value =
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.addressLine.trim()
    ) {
      setFormError("Please fill in the name, phone number and street address.");
      return;
    }
    setBusy(true);
    const payload = {
      label: "Address",
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      region: "",
      township: "",
      addressLine: form.addressLine.trim(),
      mapLocation: form.mapLocation.trim(),
      default: Boolean(form.default),
    };
    try {
      let ok;
      if (editingId) {
        ok = await onUpdateAddress?.(editingId, payload);
      } else {
        ok = await onAddAddress?.(payload);
      }
      if (!ok) {
        setFormError(
          "Unable to save this address. Please check the details and try again.",
        );
      } else {
        closeForm();
      }
    } catch (saveError) {
      setFormError(saveError.message || "Unable to save this address. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const removeAddress = async (addressId) => {
    setBusy(true);
    try {
      const removed = await onRemoveAddress?.(addressId);
      if (removed === false) setFormError("Unable to delete this address. Please try again.");
      else setFormError("");
    } catch (removeError) {
      setFormError(removeError.message || "Unable to delete this address. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const setDefaultAddress = async (address) => {
    if (address.default || address.isDefault || !onUpdateAddress) return;
    setBusy(true);
    try {
      const updated = await onUpdateAddress(address.id, { ...address, default: true, isDefault: true });
      if (updated === false) setFormError("Unable to set the default address. Please try again.");
      else setFormError("");
    } catch (updateError) {
      setFormError(updateError.message || "Unable to set the default address. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
    fontSize: "13.5px",
    color: "#0e2042",
    background: "#f8fafc",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      className="htoo-page-content"
      style={{ background: "#f8fafc", minHeight: "100vh" }}
    >
      {/* Header */}
      <div className="htoo-subpage-header">
        <button
          type="button"
          className="htoo-back-btn"
          onClick={onBack}
          aria-label="Go Back"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="htoo-subpage-title">My Addresses</h1>
        <div style={{ width: "32px" }} />
      </div>

      <div style={{ padding: "14px", width: "100%", maxWidth: "680px", boxSizing: "border-box", margin: "0 auto" }}>
        {!showForm && (
          <button
            type="button"
            className="htoo-btn-primary-action"
            onClick={openAdd}
            style={{
              width: "100%",
              padding: "12px",
              fontSize: "14px",
              marginBottom: "14px",
            }}
          >
            + Add New Address
          </button>
        )}

        {showForm && (
          <form
            onSubmit={submitForm}
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              padding: "16px",
              marginBottom: "14px",
              boxSizing: "border-box",
              width: "100%",
            }}
          >
            <div
              style={{
                fontSize: "14px",
                fontWeight: "800",
                color: "#0e2042",
                marginBottom: "12px",
              }}
            >
              {editingId ? "Edit Address" : "New Address"}
            </div>



            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "12px" }}>
              <label style={{ display: "grid", gap: "6px", fontSize: "12.5px", fontWeight: "700", color: "#334155" }}>
                Full Name *
                <input style={inputStyle} placeholder="Full Name" autoComplete="name" value={form.fullName} onChange={setField("fullName")} required />
              </label>
              <label style={{ display: "grid", gap: "6px", fontSize: "12.5px", fontWeight: "700", color: "#334155" }}>
                Phone Number *
                <input style={inputStyle} placeholder="Phone Number" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={setField("phone")} required />
              </label>
              <label style={{ display: "grid", gap: "6px", fontSize: "12.5px", fontWeight: "700", color: "#334155" }}>
                Address *
                <textarea style={{ ...inputStyle, minHeight: "90px", resize: "vertical" }} placeholder="House number, street, building, apartment..." autoComplete="street-address" value={form.addressLine} onChange={setField("addressLine")} required />
              </label>
              <label style={{ display: "grid", gap: "6px", fontSize: "12.5px", fontWeight: "700", color: "#334155" }}>
                Google Maps Link <span style={{ fontWeight: "400", color: "#64748b" }}>(optional)</span>
                <input style={inputStyle} placeholder="https://maps.google.com/..." type="url" inputMode="url" value={form.mapLocation} onChange={setField("mapLocation")} />
              </label>
            </div>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={form.default}
                onChange={setField("default")}
              />
              <span
                style={{
                  fontSize: "12.5px",
                  fontWeight: "600",
                  color: "#334155",
                }}
              >
                Set as Default Address
              </span>
            </label>

            {formError && (
              <div
                style={{
                  fontSize: "12px",
                  color: "#dc2626",
                  marginBottom: "10px",
                  fontWeight: "600",
                }}
              >
                {formError}
              </div>
            )}

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={closeForm}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  background: "#ffffff",
                  color: "#475569",
                  fontSize: "13.5px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="htoo-btn-primary-action"
                disabled={busy}
                style={{
                  flex: 1,
                  padding: "11px",
                  fontSize: "13.5px",
                  opacity: busy ? 0.6 : 1,
                }}
              >
                {editingId ? "Save Changes" : "Save Address"}
              </button>
            </div>
          </form>
        )}

        {safeAddresses.length === 0 && !showForm ? (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              border: "1px solid #e2e8f0",
              padding: "40px 20px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>📍</div>
            <div
              style={{
                fontSize: "15px",
                fontWeight: "800",
                color: "#0e2042",
                marginBottom: "6px",
              }}
            >
              No saved addresses
            </div>
            <p style={{ fontSize: "13px", color: "#64748b", margin: "0" }}>
              Add a shipping address for faster checkout.
            </p>
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {safeAddresses.map((address) => (
              <div
                key={address.id}
                style={{
                  background: "#ffffff",
                  borderRadius: "14px",
                  border:
                    address.default || address.isDefault
                      ? "1.5px solid #1565f6"
                      : "1px solid #e2e8f0",
                  padding: "14px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "800",
                        color: "#0e2042",
                      }}
                    >
                      Delivery Address
                    </span>
                    {(address.default || address.isDefault) && (
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: "700",
                          color: "#1565f6",
                          background: "#eaf3ff",
                          padding: "2px 8px",
                          borderRadius: "999px",
                        }}
                      >
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(address)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#1565f6",
                      fontSize: "12.5px",
                      fontWeight: "700",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Edit
                  </button>
                </div>
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "#334155",
                    marginBottom: "2px",
                  }}
                >
                  {address.fullName || address.name || ""} ·{" "}
                  {address.phone || ""}
                </div>
                <div
                  style={{
                    fontSize: "12.5px",
                    color: "#64748b",
                    lineHeight: "1.45",
                    overflowWrap: "anywhere",
                  }}
                >
                  {address.addressLine || address.value || ""}
                </div>
                {address.mapLocation && (
                  <a href={address.mapLocation} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: "6px", color: "#1565f6", fontSize: "12.5px", fontWeight: "600", overflowWrap: "anywhere" }}>
                    Open Google Maps
                  </a>
                )}
                {!(address.default || address.isDefault) && (
                  <button type="button" onClick={() => setDefaultAddress(address)} disabled={busy} style={{ marginTop: "10px", marginRight: "16px", background: "none", border: "none", color: "#1565f6", fontSize: "12px", fontWeight: "700", cursor: busy ? "default" : "pointer", padding: 0 }}>
                    Set as default
                  </button>
                )}
                {!showForm && (
                  <button
                    type="button"
                    onClick={() => removeAddress(address.id)}
                    disabled={busy}
                    style={{
                      marginTop: "10px",
                      background: "none",
                      border: "none",
                      color: "#dc2626",
                      fontSize: "12px",
                      fontWeight: "700",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
