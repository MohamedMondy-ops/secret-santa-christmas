"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileSpreadsheet,
  KeyRound,
  Link2,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import {
  buildCredentialsWorkbookBuffer,
  buildSampleWorkbookBuffer,
  ParsedParticipant,
  parseCsvOrPlainText,
  parseWorkbookBuffer,
} from "@/lib/sheet-parser";

interface GeneratedCredential {
  id: string;
  displayName: string;
  note: string;
  username: string;
  password: string;
}

interface CreatedDrawResponse {
  event: {
    id: string;
    slug: string;
    title: string;
    description: string;
    budget: string;
    exchangeDate: string | null;
    preventMutualPairs: boolean;
    participantCount: number;
    createdAt: string;
  };
  credentials: GeneratedCredential[];
}

interface AdminEventSummary {
  event: {
    id: string;
    slug: string;
    title: string;
    description: string;
    budget: string;
    exchangeDate: string | null;
    preventMutualPairs: boolean;
    createdAt: string;
  };
  stats: {
    totalParticipants: number;
    revealedCount: number;
  };
  participants: Array<{
    id: string;
    displayName: string;
    note: string;
    username: string;
    hasRevealed: boolean;
    revealedAt: string | null;
  }>;
}

const DRAFT_KEY = "ss_next_draft_participants_v1";

function loadDraftParticipants(): ParsedParticipant[] {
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

export default function OrganizerPage() {
  const { t, lang } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<"create" | "manage">("create");
  const [inputMode, setInputMode] = useState<"excel" | "form" | "paste">("excel");
  const [storageMode, setStorageMode] = useState<"supabase" | "local" | null>(null);

  // Create Draw Form State
  const [eventTitle, setEventTitle] = useState("");
  const [budget, setBudget] = useState("");
  const [exchangeDate, setExchangeDate] = useState("");
  const [adminPin, setAdminPin] = useState("");
  const [description, setDescription] = useState("");
  const [preventMutualPairs, setPreventMutualPairs] = useState(true);

  const [participants, setParticipants] = useState<ParsedParticipant[]>(() =>
    loadDraftParticipants()
  );
  const [isDragging, setIsDragging] = useState(false);
  const [sheetInfoMsg, setSheetInfoMsg] = useState<string | null>(null);
  const [googleUrl, setGoogleUrl] = useState("");
  const [importingGoogle, setImportingGoogle] = useState(false);
  const [manualText, setManualText] = useState("");
  const [newRowName, setNewRowName] = useState("");
  const [newRowNote, setNewRowNote] = useState("");
  const [newRowWishlist, setNewRowWishlist] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(participants));
    } catch {
      // ignore
    }
  }, [participants]);

  const [submitting, setSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [drawResult, setDrawResult] = useState<CreatedDrawResponse | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Manage Existing Event State
  const [manageSlug, setManageSlug] = useState("");
  const [managePin, setManagePin] = useState("");
  const [manageError, setManageError] = useState<string | null>(null);
  const [manageLoading, setManageLoading] = useState(false);
  const [adminSummary, setAdminSummary] = useState<AdminEventSummary | null>(null);
  const [resetResult, setResetResult] = useState<{
    displayName: string;
    username: string;
    password: string;
  } | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.storage === "supabase" || d?.storage === "local") {
          setStorageMode(d.storage);
        }
      })
      .catch(() => {});

    fetch("/api/admin/event?soft=1", { cache: "no-store" })
      .then(async (res) => {
        if (res.ok) {
          const payload = await res.json();
          if (payload?.authenticated && payload?.summary) {
            setAdminSummary(payload.summary as AdminEventSummary);
          }
        }
      })
      .catch(() => {});
  }, []);

  const mergeParticipants = (
    incoming: ParsedParticipant[],
    duplicatesRemoved = 0
  ) => {
    setParticipants((prev) => {
      const seen = new Set(prev.map((p) => p.displayName.toLowerCase()));
      const next = [...prev];
      let skipped = duplicatesRemoved;
      for (const item of incoming) {
        const key = item.displayName.toLowerCase();
        if (seen.has(key)) {
          skipped++;
          continue;
        }
        seen.add(key);
        next.push(item);
      }
      const msg =
        lang === "ar"
          ? `تمت إضافة ${incoming.length} اسم من الشيت${
              skipped > 0 ? ` (تم استبعاد ${skipped} مكرر)` : ""
            }.`
          : `Imported ${incoming.length} names${
              skipped > 0 ? ` (${skipped} duplicates skipped)` : ""
            }.`;
      setSheetInfoMsg(msg);
      return next;
    });
  };

  const handleFile = async (file: File) => {
    setCreateError(null);
    setSheetInfoMsg(null);
    try {
      const buffer = await file.arrayBuffer();
      const result = parseWorkbookBuffer(buffer);
      if (result.participants.length === 0) {
        setCreateError(
          lang === "ar"
            ? "لم يتم العثور على أسماء داخل الملف. تأكد أن العمود الأول يحتوي على الأسماء."
            : "No names found in that file. Make sure the first column contains names."
        );
        return;
      }
      mergeParticipants(result.participants, result.duplicatesRemoved);
    } catch {
      setCreateError(
        lang === "ar"
          ? "تعذّر قراءة الملف. يرجى رفع ملف Excel (.xlsx / .xls) أو CSV صالح."
          : "Could not read that file. Please upload a valid .xlsx, .xls, or .csv sheet."
      );
    }
  };

  const handleDownloadSample = () => {
    const bytes = buildSampleWorkbookBuffer(lang);
    const blob = new Blob([bytes.buffer as ArrayBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      lang === "ar" ? "secret-santa-sample-ar.xlsx" : "secret-santa-sample.xlsx";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGoogleImport = async () => {
    if (!googleUrl.trim()) return;
    setCreateError(null);
    setSheetInfoMsg(null);
    setImportingGoogle(true);
    try {
      const res = await fetch("/api/import-sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: googleUrl.trim() }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setCreateError(payload?.error || "Failed to import Google Sheet.");
        return;
      }
      if (!payload.participants?.length) {
        setCreateError(
          lang === "ar"
            ? "الشيت فارغ أو لا يحتوي على أسماء."
            : "No names found in that Google Sheet."
        );
        return;
      }
      mergeParticipants(payload.participants, payload.duplicatesRemoved);
      setGoogleUrl("");
    } catch {
      setCreateError(
        lang === "ar"
          ? "تعذّر الاتصال برابط Google Sheets."
          : "Unable to fetch that Google Sheets link."
      );
    } finally {
      setImportingGoogle(false);
    }
  };

  const handleAddManualPaste = () => {
    if (!manualText.trim()) return;
    setCreateError(null);
    const result = parseCsvOrPlainText(manualText);
    if (result.participants.length > 0) {
      mergeParticipants(result.participants, result.duplicatesRemoved);
      setManualText("");
    }
  };

  const handleAddSingleRow = () => {
    const cleanName = newRowName.trim();
    if (!cleanName) return;
    mergeParticipants([
      {
        displayName: cleanName,
        note: newRowNote.trim(),
        wishlist: newRowWishlist.trim(),
      },
    ]);
    setNewRowName("");
    setNewRowNote("");
    setNewRowWishlist("");
  };

  const handleRemoveParticipant = (idx: number) => {
    setParticipants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateDraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (participants.length < 3) {
      setCreateError(t.minParticipantsHint);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: eventTitle.trim() || (lang === "ar" ? "سكرت سنتا الكريسمس" : "Christmas Secret Santa"),
          description,
          budget,
          exchangeDate: exchangeDate || null,
          adminPin,
          preventMutualPairs,
          participants,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setCreateError(payload?.error || "Could not create draw.");
        setSubmitting(false);
        return;
      }

      setDrawResult(payload as CreatedDrawResponse);
      // Also refresh admin summary in background since session cookie is set
      fetch("/api/admin/event", { cache: "no-store" })
        .then(async (r) => {
          if (r.ok) setAdminSummary((await r.json()) as AdminEventSummary);
        })
        .catch(() => {});
    } catch {
      setCreateError(
        lang === "ar"
          ? "حدث خطأ غير متوقع أثناء إجراء القرعة."
          : "Unexpected error while running the draw."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getLoginUrl = (username: string) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/?u=${encodeURIComponent(username)}`;
  };

  const buildInviteMessage = (cred: {
    displayName: string;
    username: string;
    password: string;
  }) => {
    const url = getLoginUrl(cred.username);
    const title = drawResult?.event.title || adminSummary?.event.title || "Secret Santa";
    if (lang === "ar") {
      return `🎄 أهلاً يا ${cred.displayName}!\nتمت دعوتك إلى "${title}" (سكرت سنتا) 🎁\n\nادخل من هنا لتفتح ظرفك السري وتعرف لمن ستشتري الهدية:\n${url}\n\n👤 اسم المستخدم: ${cred.username}\n🔑 كلمة المرور: ${cred.password}\n\n🤫 لا تشارك بياناتك مع أحد ليبقى السر محفوظاً!`;
    }
    return `🎄 Hi ${cred.displayName}!\nYou're invited to "${title}" Secret Santa 🎁\n\nSign in here to unseal your envelope and see who you're gifting:\n${url}\n\n👤 Username: ${cred.username}\n🔑 Password: ${cred.password}\n\n🤫 Keep your login private!`;
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadCredentialsExcel = () => {
    if (!drawResult) return;
    const rows = drawResult.credentials.map((c) => ({
      displayName: c.displayName,
      note: c.note,
      username: c.username,
      password: c.password,
      loginUrl: getLoginUrl(c.username),
    }));
    const bytes = buildCredentialsWorkbookBuffer(rows, lang);
    const blob = new Blob([bytes.buffer as ArrayBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${drawResult.event.slug}-credentials.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCredentialsCsv = () => {
    if (!drawResult) return;
    const header =
      lang === "ar"
        ? ["الاسم", "القسم", "اسم المستخدم", "كلمة المرور", "رابط الدخول"]
        : ["Name", "Note", "Username", "Password", "Login URL"];
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const lines = [
      header.map(escapeCsv).join(","),
      ...drawResult.credentials.map((c) =>
        [c.displayName, c.note, c.username, c.password, getLoginUrl(c.username)]
          .map(escapeCsv)
          .join(",")
      ),
    ];
    // UTF-8 BOM ensures Excel opens Arabic characters properly
    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${drawResult.event.slug}-credentials.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleManageSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setManageError(null);
    setManageLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventSlug: manageSlug, adminPin: managePin }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setManageError(payload?.error || "Invalid event code or PIN.");
        return;
      }
      setAdminSummary(payload as AdminEventSummary);
    } catch {
      setManageError("Unable to reach organizer server.");
    } finally {
      setManageLoading(false);
    }
  };

  const handleRefreshSummary = async () => {
    const res = await fetch("/api/admin/event", { cache: "no-store" });
    if (res.ok) {
      setAdminSummary((await res.json()) as AdminEventSummary);
    }
  };

  const handleResetPassword = async (participantId: string) => {
    setResettingId(participantId);
    setResetResult(null);
    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId }),
      });
      if (res.ok) {
        const data = await res.json();
        setResetResult(data);
      }
    } finally {
      setResettingId(null);
    }
  };

  const handleAdminLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAdminSummary(null);
    setResetResult(null);
  };

  return (
    <section className="dark-surface" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">{t.orgTitle}</h1>
          <p className="section-sub">{t.orgSubtitle}</p>
        </div>

        {storageMode && (
          <div className="storage-pill" title="Active Database">
            <span
              className={`storage-dot ${storageMode === "local" ? "local" : ""}`}
            />
            <Database size={14} />
            <span>
              {storageMode === "supabase" ? t.storageSupabase : t.storageLocal}
            </span>
          </div>
        )}
      </div>

      <div className="tabs-bar" role="tablist">
        <button
          type="button"
          id="tab-create-draw"
          role="tab"
          aria-selected={activeTab === "create"}
          className={`tab-btn ${activeTab === "create" ? "active" : ""}`}
          onClick={() => setActiveTab("create")}
        >
          <Sparkles size={16} />
          <span>{t.tabCreate}</span>
        </button>
        <button
          type="button"
          id="tab-manage-draw"
          role="tab"
          aria-selected={activeTab === "manage"}
          className={`tab-btn ${activeTab === "manage" ? "active" : ""}`}
          onClick={() => setActiveTab("manage")}
        >
          <Users size={16} />
          <span>{t.tabManage}</span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: CREATE NEW SECRET SANTA DRAW
         ======================================================== */}
      {activeTab === "create" && !drawResult && (
        <form onSubmit={handleCreateDraw} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {createError && (
            <div className="alert-banner alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{createError}</span>
            </div>
          )}

          {/* Panel A: Sheet Upload & Name List */}
          <div className="evergreen-panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
                marginBottom: 18,
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontFamily: "var(--font-display)",
                  fontSize: "1.45rem",
                }}
              >
                {t.uploadSectionTitle}
              </h2>
              <button
                type="button"
                id="download-sample-sheet-btn"
                className="btn btn-pine btn-sm"
                onClick={handleDownloadSample}
              >
                <Download size={15} />
                <span>{t.downloadSampleBtn}</span>
              </button>
            </div>

            <div className="tabs-bar" role="tablist" style={{ marginBottom: 16 }}>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === "excel"}
                className={`tab-btn ${inputMode === "excel" ? "active" : ""}`}
                onClick={() => setInputMode("excel")}
              >
                <FileSpreadsheet size={15} />
                <span>{t.modeExcelTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === "form"}
                className={`tab-btn ${inputMode === "form" ? "active" : ""}`}
                onClick={() => setInputMode("form")}
              >
                <Users size={15} />
                <span>{t.modeFormTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={inputMode === "paste"}
                className={`tab-btn ${inputMode === "paste" ? "active" : ""}`}
                onClick={() => setInputMode("paste")}
              >
                <Plus size={15} />
                <span>{t.modePasteTab}</span>
              </button>
            </div>

            {inputMode === "excel" && (
              <>
                <div
                  id="sheet-dropzone"
                  className={`dropzone ${isDragging ? "dragging" : ""}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFile(file);
                  }}
                >
                  <input
                    ref={fileInputRef}
                    id="sheet-file-input"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFile(file);
                      e.target.value = "";
                    }}
                  />
                  <div className="dropzone-icon">
                    <Upload size={24} />
                  </div>
                  <p className="dropzone-title">{t.dropzoneTitle}</p>
                  <p className="dropzone-sub">{t.dropzoneSub}</p>
                </div>

                {/* Google Sheets Import Row */}
                <div className="import-row" style={{ marginTop: 16 }}>
                  <input
                    id="google-sheet-url-input"
                    type="url"
                    dir="auto"
                    className="field-input"
                    placeholder={t.googleSheetPlaceholder}
                    value={googleUrl}
                    onChange={(e) => setGoogleUrl(e.target.value)}
                  />
                  <button
                    type="button"
                    id="import-google-sheet-btn"
                    className="btn btn-pine"
                    disabled={importingGoogle || !googleUrl.trim()}
                    onClick={handleGoogleImport}
                  >
                    <Link2 size={16} />
                    <span>{importingGoogle ? t.importingGoogle : t.importGoogleBtn}</span>
                  </button>
                </div>
              </>
            )}

            {inputMode === "form" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="alert-banner alert-gold" style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
                  <span>
                    {lang === "ar"
                      ? "افتح صفحة فورم التسجيل لإضافة المشاركين واحداً تلو الآخر أو أضفهم من الفورم السريع أدناه:"
                      : "Open the Registration Form page for sign-ups, or add participants right below:"}
                  </span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-gold btn-sm"
                      onClick={() =>
                        copyText(
                          "formLink",
                          `${typeof window !== "undefined" ? window.location.origin : ""}/register`
                        )
                      }
                    >
                      {copiedId === "formLink" ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedId === "formLink" ? t.copiedLabel : t.copyFormLinkBtn}</span>
                    </button>
                    <Link href="/register" className="btn btn-pine btn-sm">
                      <span>{t.openFormNowBtn}</span>
                    </Link>
                  </div>
                </div>

                <div className="form-grid-2">
                  <input
                    id="quick-add-name"
                    type="text"
                    className="field-input"
                    placeholder={t.regNamePlaceholder}
                    value={newRowName}
                    onChange={(e) => setNewRowName(e.target.value)}
                  />
                  <input
                    id="quick-add-note"
                    type="text"
                    className="field-input"
                    placeholder={t.regDeptPlaceholder}
                    value={newRowNote}
                    onChange={(e) => setNewRowNote(e.target.value)}
                  />
                </div>
                <div className="import-row">
                  <input
                    type="text"
                    className="field-input"
                    placeholder={t.regWishlistPlaceholder}
                    value={newRowWishlist}
                    onChange={(e) => setNewRowWishlist(e.target.value)}
                  />
                  <button
                    type="button"
                    id="quick-add-btn"
                    className="btn btn-pine"
                    onClick={handleAddSingleRow}
                  >
                    <Plus size={16} />
                    <span>{t.addRowBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {inputMode === "paste" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <textarea
                  id="manual-names-textarea"
                  className="field-textarea"
                  rows={4}
                  placeholder={t.manualPastePlaceholder}
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                />
                <div>
                  <button
                    type="button"
                    id="add-manual-names-btn"
                    className="btn btn-pine btn-sm"
                    onClick={handleAddManualPaste}
                  >
                    <Plus size={15} />
                    <span>{t.addManualBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {sheetInfoMsg && (
              <div
                className="alert-banner alert-success"
                style={{ marginTop: 16 }}
                role="status"
              >
                <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                <span>{sheetInfoMsg}</span>
              </div>
            )}

            {/* Participants Preview Table */}
            <div style={{ marginTop: 22 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                  marginBottom: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <strong style={{ fontSize: "1rem" }}>
                    {t.participantsPreviewTitle}
                  </strong>
                  <span className="mono-chip">{participants.length}</span>
                </div>
                {participants.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-pine btn-sm"
                    onClick={() => setParticipants([])}
                  >
                    <Trash2 size={14} />
                    <span>{t.clearListBtn}</span>
                  </button>
                )}
              </div>

              {participants.length > 0 ? (
                <div className="table-scroll">
                  <table className="santa-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>{t.colName}</th>
                        <th>{t.colNote}</th>
                        <th>{t.colWishlist}</th>
                        <th>{t.colAction}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {participants.map((p, idx) => (
                        <tr key={`${p.displayName}-${idx}`}>
                          <td style={{ color: "var(--gold-300)", width: 44 }}>
                            {idx + 1}
                          </td>
                          <td style={{ fontWeight: 700 }}>{p.displayName}</td>
                          <td style={{ color: "var(--ink-light-muted)" }}>
                            {p.note || "—"}
                          </td>
                          <td style={{ color: "var(--ink-light-muted)" }}>
                            {p.wishlist || "—"}
                          </td>
                          <td style={{ width: 64 }}>
                            <button
                              type="button"
                              className="icon-chip"
                              style={{ padding: "6px 8px" }}
                              onClick={() => handleRemoveParticipant(idx)}
                              aria-label={`Remove ${p.displayName}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p
                  style={{
                    margin: "8px 0 14px",
                    fontSize: "0.88rem",
                    color: "var(--ink-light-muted)",
                  }}
                >
                  {t.minParticipantsHint}
                </p>
              )}

              {/* Quick Add Single Row */}
              <div className="import-row" style={{ marginTop: 14 }}>
                <input
                  id="quick-add-name"
                  type="text"
                  className="field-input"
                  placeholder={t.addRowNamePlaceholder}
                  value={newRowName}
                  onChange={(e) => setNewRowName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSingleRow();
                    }
                  }}
                />
                <input
                  id="quick-add-note"
                  type="text"
                  className="field-input"
                  placeholder={t.addRowNotePlaceholder}
                  value={newRowNote}
                  onChange={(e) => setNewRowNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSingleRow();
                    }
                  }}
                />
                <button
                  type="button"
                  id="quick-add-btn"
                  className="btn btn-pine"
                  onClick={handleAddSingleRow}
                >
                  <Plus size={16} />
                  <span>{t.addRowBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Panel B: Event Details & Launch Draw */}
          <div className="evergreen-panel">
            <h2
              style={{
                margin: "0 0 18px",
                fontFamily: "var(--font-display)",
                fontSize: "1.45rem",
              }}
            >
              {lang === "ar" ? "2. تفاصيل الاحتفال وإطلاق القرعة" : "2. Event Settings & Launch"}
            </h2>

            <div className="form-stack">
              <div className="form-grid-2">
                <div className="field-group">
                  <label htmlFor="event-title-input" className="field-label">
                    {t.eventTitleLabel}
                  </label>
                  <input
                    id="event-title-input"
                    type="text"
                    required
                    className="field-input"
                    placeholder={t.eventTitlePlaceholder}
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="admin-pin-input" className="field-label">
                    {t.adminPinLabel}
                  </label>
                  <input
                    id="admin-pin-input"
                    type="password"
                    required
                    minLength={4}
                    dir="ltr"
                    className="field-input"
                    placeholder={t.adminPinPlaceholder}
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="event-budget-input" className="field-label">
                    {t.budgetInputLabel}
                  </label>
                  <input
                    id="event-budget-input"
                    type="text"
                    className="field-input"
                    placeholder={t.budgetInputPlaceholder}
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="event-date-input" className="field-label">
                    {t.dateInputLabel}
                  </label>
                  <input
                    id="event-date-input"
                    type="date"
                    dir="ltr"
                    className="field-input"
                    value={exchangeDate}
                    onChange={(e) => setExchangeDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="event-desc-input" className="field-label">
                  {t.eventDescLabel}
                </label>
                <textarea
                  id="event-desc-input"
                  rows={2}
                  className="field-textarea"
                  placeholder={t.eventDescPlaceholder}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={preventMutualPairs}
                  onChange={(e) => setPreventMutualPairs(e.target.checked)}
                />
                <span>{t.preventMutualLabel}</span>
              </label>

              <div style={{ paddingTop: 6 }}>
                <button
                  type="submit"
                  id="run-secret-draw-btn"
                  className="btn btn-crimson btn-full"
                  disabled={submitting || participants.length < 3}
                >
                  <Sparkles size={19} />
                  <span>{submitting ? t.runningDraw : t.runDrawBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ========================================================
          TAB 1B: DRAW COMPLETE -> CREDENTIALS EXPORT & INVITES
         ======================================================== */}
      {activeTab === "create" && drawResult && (
        <div className="evergreen-panel" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div>
              <h2
                style={{
                  margin: "0 0 8px",
                  fontFamily: "var(--font-display)",
                  fontSize: "1.8rem",
                  color: "var(--gold-300)",
                }}
              >
                {t.drawSuccessTitle}
              </h2>
              <p style={{ margin: 0, color: "var(--ink-light-muted)", maxWidth: "62ch", lineHeight: 1.6 }}>
                {t.drawSuccessSub}
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
              <span style={{ fontSize: "0.78rem", color: "var(--ink-light-muted)" }}>
                {t.eventCodeLabel}
              </span>
              <button
                type="button"
                id="copy-event-slug-btn"
                className="icon-chip"
                onClick={() => copyText("slug", drawResult.event.slug)}
              >
                <span className="mono-chip" style={{ border: "none", padding: 0, background: "transparent" }}>
                  {drawResult.event.slug}
                </span>
                {copiedId === "slug" ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          <div className="alert-banner alert-gold">
            <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{t.secretNoticeBanner}</span>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              id="download-creds-excel-btn"
              className="btn btn-gold"
              onClick={handleDownloadCredentialsExcel}
            >
              <FileSpreadsheet size={18} />
              <span>{t.downloadExcelCreds}</span>
            </button>
            <button
              type="button"
              id="download-creds-csv-btn"
              className="btn btn-pine"
              onClick={handleDownloadCredentialsCsv}
            >
              <Download size={17} />
              <span>{t.downloadCsvCreds}</span>
            </button>
            <button
              type="button"
              className="btn btn-pine"
              onClick={() => setActiveTab("manage")}
            >
              <Users size={17} />
              <span>{t.manageThisEvent}</span>
            </button>
            <button
              type="button"
              className="btn btn-pine"
              onClick={() => {
                setDrawResult(null);
                setParticipants([]);
                setEventTitle("");
                setAdminPin("");
                setSheetInfoMsg(null);
              }}
            >
              <Plus size={17} />
              <span>{t.startAnotherDraw}</span>
            </button>
          </div>

          <div className="table-scroll">
            <table className="santa-table" id="credentials-results-table">
              <thead>
                <tr>
                  <th>{t.colName}</th>
                  <th>{t.usernameLabel}</th>
                  <th>{t.passwordLabel}</th>
                  <th>{lang === "ar" ? "إرسال الدعوة" : "Share Invite"}</th>
                </tr>
              </thead>
              <tbody>
                {drawResult.credentials.map((cred) => {
                  const invite = buildInviteMessage(cred);
                  const waHref = `https://wa.me/?text=${encodeURIComponent(invite)}`;
                  return (
                    <tr key={cred.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{cred.displayName}</div>
                        {cred.note && (
                          <div style={{ fontSize: "0.78rem", color: "var(--ink-light-muted)" }}>
                            {cred.note}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="mono-chip">{cred.username}</span>
                      </td>
                      <td>
                        <span className="mono-chip">{cred.password}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="btn btn-pine btn-sm"
                            onClick={() => copyText(cred.id, invite)}
                          >
                            {copiedId === cred.id ? (
                              <>
                                <Check size={14} />
                                <span>{t.copiedLabel}</span>
                              </>
                            ) : (
                              <>
                                <Copy size={14} />
                                <span>{t.copyInviteBtn}</span>
                              </>
                            )}
                          </button>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-gold btn-sm"
                          >
                            <MessageCircle size={14} />
                            <span>{t.whatsappBtn}</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: MANAGE EXISTING DRAW (PROGRESS + RESET PASSWORDS)
         ======================================================== */}
      {activeTab === "manage" && !adminSummary && (
        <div className="evergreen-panel" style={{ maxWidth: 540 }}>
          <h2
            style={{
              margin: "0 0 8px",
              fontFamily: "var(--font-display)",
              fontSize: "1.6rem",
            }}
          >
            {t.manageLoginTitle}
          </h2>
          <p style={{ margin: "0 0 20px", color: "var(--ink-light-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>
            {t.manageLoginSub}
          </p>

          <form className="form-stack" onSubmit={handleManageSignIn}>
            {manageError && (
              <div className="alert-banner alert-error" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{manageError}</span>
              </div>
            )}

            <div className="field-group">
              <label htmlFor="manage-slug-input" className="field-label">
                {t.eventSlugLabel}
              </label>
              <input
                id="manage-slug-input"
                type="text"
                required
                dir="ltr"
                className="field-input"
                placeholder={t.eventSlugPlaceholder}
                value={manageSlug}
                onChange={(e) => setManageSlug(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="manage-pin-input" className="field-label">
                {t.adminPinLabel}
              </label>
              <input
                id="manage-pin-input"
                type="password"
                required
                dir="ltr"
                className="field-input"
                placeholder={t.adminPinPlaceholder}
                value={managePin}
                onChange={(e) => setManagePin(e.target.value)}
              />
            </div>

            <button
              type="submit"
              id="manage-login-btn"
              className="btn btn-crimson"
              disabled={manageLoading}
            >
              <KeyRound size={17} />
              <span>{t.manageSignInBtn}</span>
            </button>
          </form>
        </div>
      )}

      {activeTab === "manage" && adminSummary && (
        <div className="evergreen-panel" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.65rem" }}>
                {adminSummary.event.title}
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "var(--ink-light-muted)" }}>
                {t.eventSlugLabel}: <span className="mono-chip">{adminSummary.event.slug}</span>
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="btn btn-pine btn-sm"
                onClick={handleRefreshSummary}
              >
                <RefreshCw size={15} />
              </button>
              <button
                type="button"
                className="btn btn-pine btn-sm"
                onClick={handleAdminLogout}
              >
                <LogOut size={15} />
                <span>{t.logoutBtn}</span>
              </button>
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.9rem" }}>
              <span>{t.progressLabel}</span>
              <strong style={{ color: "var(--gold-300)" }}>
                {adminSummary.stats.revealedCount} / {adminSummary.stats.totalParticipants}
              </strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    adminSummary.stats.totalParticipants > 0
                      ? Math.round(
                          (adminSummary.stats.revealedCount /
                            adminSummary.stats.totalParticipants) *
                            100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {resetResult && (
            <div className="alert-banner alert-success" style={{ justifyContent: "space-between", flexWrap: "wrap", alignItems: "center" }}>
              <div>
                <strong>
                  {t.resetSuccessTitle} {resetResult.displayName}:{" "}
                </strong>
                <span className="mono-chip">{resetResult.username}</span>{" "}
                <span className="mono-chip">{resetResult.password}</span>
              </div>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => copyText("reset", buildInviteMessage(resetResult))}
              >
                {copiedId === "reset" ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedId === "reset" ? t.copiedLabel : t.copyInviteBtn}</span>
              </button>
            </div>
          )}

          <div className="table-scroll">
            <table className="santa-table">
              <thead>
                <tr>
                  <th>{t.colName}</th>
                  <th>{t.usernameLabel}</th>
                  <th>{lang === "ar" ? "الحالة" : "Status"}</th>
                  <th>{t.resetPasswordBtn}</th>
                </tr>
              </thead>
              <tbody>
                {adminSummary.participants.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>
                      {p.displayName}
                      {p.note && (
                        <div style={{ fontSize: "0.78rem", color: "var(--ink-light-muted)" }}>
                          {p.note}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="mono-chip">{p.username}</span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          p.hasRevealed ? "opened" : "pending"
                        }`}
                      >
                        {p.hasRevealed ? t.revealedBadge : t.pendingBadge}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-pine btn-sm"
                        disabled={resettingId === p.id}
                        onClick={() => handleResetPassword(p.id)}
                      >
                        <KeyRound size={14} />
                        <span>{t.resetPasswordBtn}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
