"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Utensils } from "lucide-react";
import { signIn } from "next-auth/react";
import { getSafeCallbackUrl } from "@/lib/safeRedirect";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallbackUrl = searchParams.get("callbackUrl");
  const safeCallbackUrl = getSafeCallbackUrl(rawCallbackUrl, "/dashboard");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    defaultAddress: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.password || formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          const formErrs: Record<string, string> = {};
          (data.errors as Array<{ path?: string[]; message?: string }>).forEach((err) => {
            const key = err.path?.[0] ?? "form";
            formErrs[key] = err.message ?? "Invalid value";
          });
          setErrors(formErrs);
        } else {
          setErrors({ form: data.message || "An error occurred" });
        }
      } else {
        const signInRes = await signIn("credentials", {
          redirect: false,
          email: formData.email,
          password: formData.password,
        });
        if (signInRes?.error) {
          router.push(`/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`);
          return;
        }
        window.location.assign(safeCallbackUrl);
      }
    } catch {
      setErrors({ form: "Network error, please try again." });
    } finally {
      setLoading(false);
    }
  };

  const loginHref = rawCallbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
    : "/login";

  return (
    <div className="auth-form-container">
      <Link
        href="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "1rem",
          textDecoration: "none",
          color: "inherit",
        }}
      >
        <Utensils size={28} color="var(--color-primary)" />
        <span style={{ fontSize: "1.25rem", fontWeight: 800, fontFamily: "var(--font-heading)" }}>
          CraveHub
        </span>
      </Link>

      <h1 className="auth-form-title" style={{ fontSize: "1.75rem" }}>
        Create an account
      </h1>
      <p className="auth-form-subtitle" style={{ marginBottom: "1.5rem" }}>
        {safeCallbackUrl === "/checkout"
          ? "Create an account to complete checkout with your cart."
          : "Start ordering from local restaurants today."}
      </p>

      <form
        onSubmit={handleSubmit}
        className="glass-card"
        style={{ padding: "2rem", background: "var(--color-card-bg)" }}
      >
        {errors.form && (
          <span className="error-text" style={{ marginBottom: "1rem", display: "block" }}>
            {errors.form}
          </span>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="name">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            className="input-glass"
            placeholder="Sneha Dixit"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            disabled={loading}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            className="input-glass"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={loading}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="input-glass"
            placeholder="Minimum 8 characters"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            disabled={loading}
          />
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="phone">
            Phone Number (Optional)
          </label>
          <input
            id="phone"
            type="tel"
            className="input-glass"
            placeholder="+1 234 567 8900"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            disabled={loading}
          />
        </div>

        <div className="form-group" style={{ marginBottom: "2rem" }}>
          <label className="form-label" htmlFor="address">
            Default Address (Optional)
          </label>
          <input
            id="address"
            type="text"
            className="input-glass"
            placeholder="123 Foodie Lane"
            value={formData.defaultAddress}
            onChange={(e) => setFormData({ ...formData, defaultAddress: e.target.value })}
            disabled={loading}
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
          {loading ? "Creating account..." : "Sign up"}
        </button>

        <div className="form-footer-link">
          Already have an account? <Link href={loginHref}>Sign in</Link>
        </div>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="auth-form-container">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
