"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gift, Globe, Snowflake, Sparkles, Shield, UserPlus } from "lucide-react";
import { useLanguage } from "./LanguageContext";

export function Navbar() {
  const pathname = usePathname();
  const { t, toggleLang, snowEnabled, toggleSnow } = useLanguage();

  const isOrganizer = pathname.startsWith("/organizer");
  const isRegister = pathname.startsWith("/register");

  return (
    <header className="navbar-wrap">
      <div className="navbar-inner">
        <Link href="/" className="brand-link">
          <span className="brand-crest" aria-hidden="true">
            <Gift size={22} strokeWidth={2.1} />
          </span>
          <span className="brand-text">
            <span className="brand-name">{t.brandTitle}</span>
            <span className="brand-sub">{t.brandSub}</span>
          </span>
        </Link>

        <nav className="nav-center" aria-label="Main navigation">
          <Link
            href="/"
            className={`nav-link ${!isOrganizer && !isRegister ? "active" : ""}`}
          >
            <Sparkles size={16} />
            <span>{t.navParticipant}</span>
          </Link>
          <Link
            href="/register"
            className={`nav-link ${isRegister ? "active" : ""}`}
          >
            <UserPlus size={16} />
            <span>{t.navForm}</span>
          </Link>
          <Link
            href="/organizer"
            className={`nav-link ${isOrganizer ? "active" : ""}`}
          >
            <Shield size={16} />
            <span>{t.navOrganizer}</span>
          </Link>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            id="toggle-snow-btn"
            className="icon-chip"
            onClick={toggleSnow}
            title={snowEnabled ? t.snowOn : t.snowOff}
          >
            <Snowflake size={15} />
            <span>{snowEnabled ? t.snowOn : t.snowOff}</span>
          </button>
          <button
            type="button"
            id="toggle-lang-btn"
            className="icon-chip"
            onClick={toggleLang}
          >
            <Globe size={15} />
            <span>{t.langToggle}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
