"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, UserPlus } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { playHolidayChime } from "@/lib/holiday-chime";
import { ParsedParticipant } from "@/lib/sheet-parser";

const DRAFT_KEY = "ss_next_draft_participants_v1";

function loadDraft(): ParsedParticipant[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function RegisterFormPage() {
  const { t, lang } = useLanguage();

  const [count, setCount] = useState<number>(() => loadDraft().length);
  const [displayName, setDisplayName] = useState("");
  const [note, setNote] = useState("");
  const [wishlist, setWishlist] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = displayName.trim().slice(0, 80);
    if (!cleanName) return;

    const current = loadDraft();
    if (
      current.some(
        (p) => p.displayName.toLowerCase() === cleanName.toLowerCase()
      )
    ) {
      setError(
        lang === "ar"
          ? "هذا الاسم مسجّل بالفعل في القائمة! أضف اسم الأب أو اللقب للتمييز."
          : "This name is already registered! Add a last name to distinguish."
      );
      return;
    }

    const updated: ParsedParticipant[] = [
      ...current,
      {
        displayName: cleanName,
        note: note.trim().slice(0, 140),
        wishlist: wishlist.trim().slice(0, 400),
      },
    ];
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    setCount(updated.length);
    setSubmittedName(cleanName);
    setDisplayName("");
    setNote("");
    setWishlist("");
    playHolidayChime();
  };

  return (
    <section
      style={{
        maxWidth: 720,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h1 className="section-title">{t.regFormTitle}</h1>
          <p className="section-sub" style={{ marginTop: 6 }}>
            {t.regFormSubtitle}
          </p>
        </div>
        <div className="storage-pill">
          <span>{lang === "ar" ? "المسجّلون:" : "Registered:"}</span>
          <strong>{count}</strong>
        </div>
      </div>

      {!submittedName ? (
        <div className="parchment-card">
          <div className="parchment-ribbon" aria-hidden="true" />
          <div className="card-emblem-row">
            <div className="wax-badge" aria-hidden="true">
              <UserPlus size={22} />
            </div>
            <div>
              <h2 className="parchment-title">{t.regCardTitle}</h2>
              <p className="parchment-subtitle">{t.regCardSubtitle}</p>
            </div>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            {error && (
              <div className="alert-banner alert-error" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-grid-2">
              <div className="field-group">
                <label htmlFor="reg-name" className="field-label">
                  {t.regNameLabel}
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  maxLength={80}
                  className="field-input"
                  placeholder={t.regNamePlaceholder}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="reg-dept" className="field-label">
                  {t.regDeptLabel}
                </label>
                <input
                  id="reg-dept"
                  type="text"
                  maxLength={140}
                  className="field-input"
                  placeholder={t.regDeptPlaceholder}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="reg-wishlist" className="field-label">
                {t.regWishlistLabel}
              </label>
              <textarea
                id="reg-wishlist"
                rows={3}
                maxLength={400}
                className="field-textarea"
                placeholder={t.regWishlistPlaceholder}
                value={wishlist}
                onChange={(e) => setWishlist(e.target.value)}
              />
            </div>

            <button
              type="submit"
              id="reg-submit-btn"
              className="btn btn-crimson btn-full"
            >
              <span>{t.regSubmitBtn}</span>
            </button>
          </form>
        </div>
      ) : (
        <div
          className="parchment-card"
          style={{ textAlign: "center", padding: "36px 28px" }}
        >
          <div className="parchment-ribbon" aria-hidden="true" />
          <div
            className="wax-badge"
            style={{ margin: "0 auto 14px", width: 58, height: 58 }}
          >
            <Check size={26} />
          </div>
          <h2 className="parchment-title">
            {lang === "ar"
              ? `تم تسجيلك بنجاح يا ${submittedName}! 🎄`
              : `You're registered, ${submittedName}! 🎄`}
          </h2>
          <p
            className="parchment-subtitle"
            style={{ maxWidth: "46ch", margin: "10px auto 22px", lineHeight: 1.6 }}
          >
            {lang === "ar"
              ? "تمت إضافتك إلى قائمة المشاركين في لوحة الأدمن جاهزاً للقرعة السرية."
              : "You've been added to the Admin Panel draw list."}
          </p>
          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              className="btn btn-crimson"
              onClick={() => setSubmittedName(null)}
            >
              {t.regAddAnotherBtn}
            </button>
            <Link href="/organizer" className="btn btn-outline-dark">
              {t.regGoToAdminBtn}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
