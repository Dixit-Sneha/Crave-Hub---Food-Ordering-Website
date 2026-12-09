"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  initialName: string;
  email: string;
  initialPhone: string;
  initialAddress: string;
  focusSection?: "profile" | "address";
};

export function ProfileSettingsForm({
  initialName,
  email,
  initialPhone,
  initialAddress,
  focusSection = "profile",
}: Props) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [defaultAddress, setDefaultAddress] = useState(initialAddress);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, defaultAddress }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "Could not update profile." });
        return;
      }
      setStatus({ type: "success", text: "Profile details saved." });
      router.refresh();
    } catch {
      setStatus({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card" style={{ padding: "2rem", maxWidth: "560px" }}>
      <div className="form-group">
        <label className="form-label" htmlFor="profile-email">
          Email Address
        </label>
        <input id="profile-email" type="email" className="input-glass" value={email} disabled />
      </div>

      {focusSection === "profile" && (
        <>
          <div className="form-group">
            <label className="form-label" htmlFor="profile-name">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              className="input-glass"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="profile-phone">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              className="input-glass"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </>
      )}

      <div className="form-group" style={{ marginBottom: "1.5rem" }}>
        <label className="form-label" htmlFor="profile-address">
          Default Delivery Address
        </label>
        <textarea
          id="profile-address"
          className="input-glass"
          rows={3}
          placeholder="Street, apartment, city, postal code"
          value={defaultAddress}
          onChange={(e) => setDefaultAddress(e.target.value)}
        />
      </div>

      {status && (
        <p
          style={{
            marginBottom: "1rem",
            fontSize: "0.875rem",
            color: status.type === "error" ? "var(--color-error)" : "var(--color-success)",
          }}
        >
          {status.text}
        </p>
      )}

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
