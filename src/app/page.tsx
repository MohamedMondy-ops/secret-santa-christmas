"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  Gift,
  Lock,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

function ParticipantLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, lang } = useLanguage();

  const [username, setUsername] = useState(() => searchParams.get("u") || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If participant already has a valid session cookie, go straight to /reveal
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.authenticated) {
          router.replace("/reveal");
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        setError(
          res.status === 429 && payload?.error ? payload.error : t.loginError
        );
        setLoading(false);
        return;
      }

      router.push("/reveal");
    } catch {
      setError(t.loginError);
      setLoading(false);
    }
  };

  const DirArrow = lang === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="hero-grid">
      <div className="hero-editorial">
        <h1 className="hero-heading">{t.heroTitle}</h1>
        <p className="hero-lead">{t.heroSubtitle}</p>

        <div className="hero-artwork-frame">
          <Image
            src="/images/christmas-hero.jpg"
            alt="Wrapped Christmas gifts beneath a candlelit pine tree by a snowy window"
            width={1280}
            height={720}
            priority
          />
          <div className="hero-artwork-caption">
            <ShieldCheck size={24} className="hero-artwork-caption-icon" />
            <div>
              <p className="hero-artwork-caption-title">
                {t.privacyGuaranteeTitle}
              </p>
              <p className="hero-artwork-caption-body">
                {t.privacyGuaranteeBody}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="parchment-card">
        <div className="parchment-ribbon" aria-hidden="true" />
        <div className="card-emblem-row">
          <div className="wax-badge" aria-hidden="true">
            <Gift size={22} />
          </div>
          <div>
            <h2 className="parchment-title">{t.loginCardTitle}</h2>
            <p className="parchment-subtitle">{t.loginCardSubtitle}</p>
          </div>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {error && (
            <div className="alert-banner alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="field-group">
            <label htmlFor="participant-username" className="field-label">
              {t.usernameLabel}
            </label>
            <input
              id="participant-username"
              name="username"
              type="text"
              autoComplete="username"
              required
              dir="auto"
              className="field-input"
              placeholder={t.usernamePlaceholder}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="participant-password" className="field-label">
              {t.passwordLabel}
            </label>
            <div className="password-wrap">
              <input
                id="participant-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                dir="ltr"
                className="field-input"
                placeholder={t.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            id="participant-login-submit"
            className="btn btn-crimson btn-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Sparkles size={18} />
                <span>{t.loggingIn}</span>
              </>
            ) : (
              <>
                <Lock size={18} />
                <span>{t.loginButton}</span>
              </>
            )}
          </button>
        </form>

        <div className="card-footer-cta">
          <span>{t.organizerHint}</span>
          <Link href="/organizer" id="go-to-organizer-link">
            <span>{t.organizerLink}</span>
            <DirArrow size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <ParticipantLoginContent />
    </Suspense>
  );
}
