"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  Heart,
  LogOut,
  Save,
  Sparkles,
  Tag,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { playHolidayChime } from "@/lib/holiday-chime";

interface MeResponse {
  participant: {
    id: string;
    displayName: string;
    note: string;
    wishlist: string;
    username: string;
    hasRevealed: boolean;
    revealedAt: string | null;
  };
  event: {
    id: string;
    slug: string;
    title: string;
    description: string;
    budget: string;
    exchangeDate: string | null;
  };
  recipient: {
    displayName: string;
    note: string;
    wishlist: string;
  };
}

export default function RevealPage() {
  const router = useRouter();
  const { t } = useLanguage();

  const [data, setData] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUnsealed, setIsUnsealed] = useState(false);

  const [myWishlist, setMyWishlist] = useState("");
  const [savingWishlist, setSavingWishlist] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/me", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/");
          return;
        }
        const json = (await res.json()) as MeResponse;
        if (mounted) {
          setData(json);
          setMyWishlist(json.participant.wishlist || "");
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) router.replace("/");
      });

    return () => {
      mounted = false;
    };
  }, [router]);

  const handleOpenEnvelope = async () => {
    playHolidayChime();
    setIsUnsealed(true);
    if (data && !data.participant.hasRevealed) {
      try {
        await fetch("/api/me/reveal", { method: "POST" });
        setData((prev) =>
          prev
            ? {
                ...prev,
                participant: { ...prev.participant, hasRevealed: true },
              }
            : prev
        );
      } catch {
        // ignore non-critical tracking failure
      }
    }
  };

  const handleSaveWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWishlist(true);
    setWishlistMessage(null);
    try {
      const res = await fetch("/api/me/wishlist", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wishlist: myWishlist }),
      });
      if (res.ok) {
        setWishlistMessage(t.wishlistSaved);
      }
    } finally {
      setSavingWishlist(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
  };

  if (loading || !data) {
    return (
      <div className="reveal-layout">
        <div className="evergreen-panel" style={{ textAlign: "center", padding: 48 }}>
          <Sparkles size={28} style={{ color: "var(--gold-300)", marginBottom: 12 }} />
          <p style={{ margin: 0, color: "var(--ink-light-muted)" }}>{t.loggingIn}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="reveal-layout">
      <div className="reveal-topbar">
        <div>
          <p
            style={{
              margin: "0 0 4px",
              fontSize: "0.88rem",
              color: "var(--gold-300)",
              fontWeight: 700,
            }}
          >
            {data.event.title}
          </p>
          <h1 className="section-title" style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
            {t.welcomeGreeting} {data.participant.displayName}
          </h1>
        </div>

        <button
          type="button"
          id="participant-logout-btn"
          className="btn btn-pine btn-sm"
          onClick={handleLogout}
        >
          <LogOut size={15} />
          <span>{t.logoutBtn}</span>
        </button>
      </div>

      <div className="envelope-stage">
        {!isUnsealed ? (
          <div className="sealed-envelope-card">
            <svg
              className="envelope-flap-lines"
              viewBox="0 0 800 160"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 0 0 L 400 135 L 800 0"
                fill="none"
                stroke="#f0d494"
                strokeWidth="2"
              />
            </svg>

            <p
              style={{
                margin: 0,
                fontSize: "0.9rem",
                fontWeight: 700,
                color: "var(--gold-300)",
                letterSpacing: "0.04em",
              }}
            >
              {t.envelopeSealedLabel}
            </p>

            <button
              type="button"
              id="break-wax-seal-btn"
              className="wax-seal-btn"
              onClick={handleOpenEnvelope}
              aria-label={t.openEnvelopeBtn}
            >
              <Gift size={42} strokeWidth={1.8} />
            </button>

            <h2
              style={{
                margin: "0 0 10px",
                fontFamily: "var(--font-display)",
                fontSize: "clamp(1.5rem, 3vw, 2rem)",
                color: "#fff8ec",
              }}
            >
              {t.openEnvelopeBtn}
            </h2>
            <p
              style={{
                margin: "0 auto 24px",
                maxWidth: "46ch",
                color: "rgba(255, 248, 236, 0.82)",
                fontSize: "0.96rem",
                lineHeight: 1.6,
              }}
            >
              {t.envelopeTapHint}
            </p>

            <button
              type="button"
              className="btn btn-gold"
              onClick={handleOpenEnvelope}
            >
              <Sparkles size={18} />
              <span>{t.openEnvelopeBtn}</span>
            </button>
          </div>
        ) : (
          <div className="parchment-card revealed-letter">
            <div className="parchment-ribbon" aria-hidden="true" />

            <div className="gift-vignette-wrap">
              <Image
                src="/images/gift-emblem.jpg"
                alt="Festive holiday gift box with crimson ribbon and holly leaves"
                width={316}
                height={316}
              />
            </div>

            <p className="recipient-kicker">{t.buyingGiftFor}</p>
            <h2 id="revealed-recipient-name" className="recipient-name">
              {data.recipient.displayName}
            </h2>

            {data.recipient.note && (
              <div className="recipient-note-tag">
                <Tag size={14} />
                <span>{data.recipient.note}</span>
              </div>
            )}

            <div className="divider-ornament" aria-hidden="true">
              <Sparkles size={16} />
            </div>

            <div className="recipient-wishlist-box">
              <p className="recipient-wishlist-title">
                <Heart size={16} />
                <span>{t.recipientWishlistTitle}</span>
              </p>
              <p className="recipient-wishlist-text">
                {data.recipient.wishlist
                  ? data.recipient.wishlist
                  : t.recipientNoWishlist}
              </p>
            </div>

            {(data.event.budget || data.event.exchangeDate || data.event.description) && (
              <div className="event-meta-strip">
                {data.event.budget && (
                  <div className="meta-pill">
                    <Wallet size={15} />
                    <span>{t.budgetLabel}:</span>
                    <strong>{data.event.budget}</strong>
                  </div>
                )}
                {data.event.exchangeDate && (
                  <div className="meta-pill">
                    <Calendar size={15} />
                    <span>{t.exchangeDateLabel}:</span>
                    <strong dir="ltr">{data.event.exchangeDate}</strong>
                  </div>
                )}
              </div>
            )}

            {data.event.description && (
              <p
                style={{
                  margin: "16px auto 0",
                  maxWidth: "54ch",
                  fontSize: "0.9rem",
                  color: "var(--ink-dark-muted)",
                  lineHeight: 1.6,
                }}
              >
                <strong>{t.eventNotesLabel}: </strong>
                {data.event.description}
              </p>
            )}

            <div style={{ marginTop: 24 }}>
              <button
                type="button"
                id="hide-revealed-name-btn"
                className="btn btn-outline-dark btn-sm"
                onClick={() => setIsUnsealed(false)}
              >
                <EyeOff size={15} />
                <span>{t.hideNameBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Personal Wishlist Card (shown privately only to whoever drew this user) */}
      <div className="evergreen-panel dark-surface">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <Eye size={18} style={{ color: "var(--gold-300)" }} />
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: "1.45rem",
              color: "var(--ink-light)",
            }}
          >
            {t.myWishlistTitle}
          </h2>
        </div>
        <p
          style={{
            margin: "0 0 18px",
            fontSize: "0.92rem",
            color: "var(--ink-light-muted)",
            lineHeight: 1.65,
          }}
        >
          {t.myWishlistSubtitle}
        </p>

        <form className="form-stack" onSubmit={handleSaveWishlist}>
          <textarea
            id="my-wishlist-textarea"
            className="field-textarea"
            rows={3}
            maxLength={400}
            placeholder={t.myWishlistPlaceholder}
            value={myWishlist}
            onChange={(e) => setMyWishlist(e.target.value)}
          />

          {wishlistMessage && (
            <div className="alert-banner alert-success" role="status">
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>{wishlistMessage}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              id="save-wishlist-btn"
              className="btn btn-gold"
              disabled={savingWishlist}
            >
              <Save size={16} />
              <span>{savingWishlist ? t.savingWishlist : t.saveWishlistBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
