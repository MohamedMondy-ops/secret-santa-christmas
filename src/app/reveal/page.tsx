"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Calendar, LogOut, RotateCcw, Sparkles, Tag, Wallet } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { playHolidayChime } from "@/lib/holiday-chime";

interface MeResponse {
  participant: {
    id: string;
    displayName: string;
    note: string;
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
  };
}

export default function RevealPage() {
  const router = useRouter();
  const { t, lang } = useLanguage();

  const [data, setData] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [scratchedPct, setScratchedPct] = useState(0);
  const [isCleared, setIsCleared] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardInnerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const strokeCountRef = useRef(0);
  const clearedRef = useRef(false);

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

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = cardInnerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(360, Math.round(rect.height));

    canvas.width = w;
    canvas.height = h;
    clearedRef.current = false;
    isDrawingRef.current = false;
    strokeCountRef.current = 0;
    setIsCleared(false);
    setScratchedPct(0);

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#d7ab54");
    grad.addColorStop(0.32, "#f2d68d");
    grad.addColorStop(0.58, "#c29138");
    grad.addColorStop(0.84, "#e8c46e");
    grad.addColorStop(1, "#a67827");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = "rgba(255, 248, 224, 0.22)";
    ctx.lineWidth = 14;
    for (let x = -h; x < w + h; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(127, 20, 36, 0.42)";
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    ctx.strokeStyle = "rgba(255, 250, 232, 0.5)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.setLineDash([]);

    const cx = w / 2;
    const cy = h / 2 - 42;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = "#8e172a";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#f7dfa2";
    ctx.stroke();

    ctx.fillStyle = "#fce7ad";
    ctx.font = "30px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🎁", cx, cy + 2);

    ctx.fillStyle = "#3f1c0b";
    ctx.font = `700 30px ${lang === "ar" ? "Cairo, sans-serif" : "'Playfair Display', serif"}`;
    ctx.fillText(lang === "ar" ? "اخربش هنا" : "SCRATCH HERE", cx, h / 2 + 28);

    ctx.fillStyle = "#5c2b12";
    ctx.font = `600 16px ${lang === "ar" ? "Cairo, sans-serif" : "'Plus Jakarta Sans', sans-serif"}`;
    ctx.fillText(
      lang === "ar" ? "لمعرفة هتجيـب هدية لمين 🎄" : "to reveal your Secret Santa match 🎄",
      cx,
      h / 2 + 64
    );
  }, [lang]);

  useEffect(() => {
    if (!loading && data) {
      const id = requestAnimationFrame(() => paintFoil());
      return () => cancelAnimationFrame(id);
    }
  }, [loading, data, paintFoil]);

  const markRevealed = useCallback(() => {
    if (clearedRef.current) return;
    clearedRef.current = true;
    setIsCleared(true);
    setScratchedPct(100);
    playHolidayChime();
    fetch("/api/me/reveal", { method: "POST" }).catch(() => {});
  }, []);

  const checkProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < pixels.length; i += 48) {
      total++;
      if (pixels[i] < 40) cleared++;
    }
    const pct = total ? Math.round((cleared / total) * 100) : 0;
    setScratchedPct(Math.min(100, pct));
    if (pct >= 42) markRevealed();
  }, [markRevealed]);

  const scratchAt = (clientX: number, clientY: number, isStart: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 44;

    ctx.beginPath();
    if (isStart) {
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    lastPosRef.current = { x, y };
    strokeCountRef.current += 1;
    if (strokeCountRef.current % 6 === 0) {
      checkProgress();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
  };

  if (loading || !data) {
    return (
      <div className="scratch-stage">
        <div className="evergreen-panel" style={{ textAlign: "center", padding: 48 }}>
          <Sparkles size={28} style={{ color: "var(--gold-300)", marginBottom: 12 }} />
          <p style={{ margin: 0, color: "var(--ink-light-muted)" }}>{t.loggingIn}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="scratch-stage">
      <div className="reveal-topbar">
        <div style={{ textAlign: "start" }}>
          <p style={{ margin: "0 0 4px", fontSize: "0.88rem", color: "var(--gold-300)", fontWeight: 700 }}>
            {data.event.title}
          </p>
          <h1 className="section-title" style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)" }}>
            {t.welcomeGreeting} {data.participant.displayName}
          </h1>
        </div>

        <button type="button" id="participant-logout-btn" className="btn btn-pine btn-sm" onClick={handleLogout}>
          <LogOut size={15} />
          <span>{t.logoutBtn}</span>
        </button>
      </div>

      <div className="scratch-card-outer">
        <div ref={cardInnerRef} className="scratch-card-inner">
          <div className="scratch-reveal-content">
            <div className="gift-vignette-wrap" style={{ width: 136, height: 136, marginBottom: 12 }}>
              <Image
                src="/images/gift-emblem.jpg"
                alt="Festive holiday gift box"
                width={272}
                height={272}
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

            {(data.event.budget || data.event.exchangeDate) && (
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
              <p style={{ margin: "14px auto 0", maxWidth: "44ch", fontSize: "0.88rem", color: "var(--ink-dark-muted)", lineHeight: 1.55 }}>
                {data.event.description}
              </p>
            )}
          </div>

          <canvas
            ref={canvasRef}
            id="scratch-canvas"
            className={`scratch-canvas ${isCleared ? "cleared" : ""}`}
            onPointerDown={(e) => {
              if (clearedRef.current) return;
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              isDrawingRef.current = true;
              scratchAt(e.clientX, e.clientY, true);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current || clearedRef.current) return;
              e.preventDefault();
              scratchAt(e.clientX, e.clientY, false);
            }}
            onPointerUp={() => {
              if (!isDrawingRef.current) return;
              isDrawingRef.current = false;
              checkProgress();
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
            }}
          />
        </div>
      </div>

      <div className="scratch-hint-bar">
        <span>
          {isCleared
            ? lang === "ar"
              ? "مفاجأة سعيدة! 🎄 تم كشف اسم صاحب هديتك."
              : "Merry Christmas! 🎄 Your match is revealed."
            : lang === "ar"
            ? "اخربش الكارت الذهبي بإصبعك أو بالماوس لتعرف مين معاك!"
            : "Scratch the golden foil with your finger or mouse to reveal your match!"}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="scratch-progress-pill">{scratchedPct}%</span>
          {isCleared && (
            <button type="button" className="btn btn-pine btn-sm" onClick={paintFoil}>
              <RotateCcw size={14} />
              <span>{lang === "ar" ? "إعادة تغطية الكارت" : "Cover Again"}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
