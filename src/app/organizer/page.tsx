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
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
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
  parseWorkbookBuffer,
} from "@/lib/sheet-parser";

interface GeneratedCredential {
  id: string;
  displayName: string;
  note: string;
  username: string;
  password: string;
}

interface AssignmentPair {
  giverId: string;
  recipientId: string;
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
  assignments: AssignmentPair[];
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
  assignments: AssignmentPair[];
}

const DRAFT_KEY = "ss_next_draft_participants_v2";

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
  const [inputMode, setInputMode] = useState<"excel" | "form">("excel");
  const [storageMode, setStorageMode] = useState<"supabase" | "local" | null>(null);

  // Create Draw State
  const [eventTitle, setEventTitle] = useState("");
  const [budget, setBudget] = useState("");
  const [exchangeDate, setExchangeDate] = useState("");
  const [adminPin, setAdminPin] = useState("");
  const [description, setDescription] = useState("");
  const [preventMutualPairs, setPreventMutualPairs] = useState(true);

  const [participants, setParticipants] = useState<ParsedParticipant[]>(() =>
    loadDraftParticipants()
  );
  const [pinnedPairs, setPinnedPairs] = useState<Record<number, number>>({});

  const [isDragging, setIsDragging] = useState(false);
  const [sheetInfoMsg, setSheetInfoMsg] = useState<string | null>(null);
  const [newRowName, setNewRowName] = useState("");
  const [newRowNote, setNewRowNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [drawResult, setDrawResult] = useState<CreatedDrawResponse | null>(null);
  const [liveAssignmentDraft, setLiveAssignmentDraft] = useState<Record<string, string>>({});
  const [savingPairs, setSavingPairs] = useState(false);
  const [pairsSavedToast, setPairsSavedToast] = useState(false);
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
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(participants));
    } catch {
      // ignore
    }
  }, [participants]);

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
            const summary = payload.summary as AdminEventSummary;
            setAdminSummary(summary);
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
      setSheetInfoMsg(
        lang === "ar"
          ? `تمت إضافة ${incoming.length} اسم${
              skipped > 0 ? ` (تم استبعاد ${skipped} مكرر)` : ""
            }.`
          : `Imported ${incoming.length} names${
              skipped > 0 ? ` (${skipped} duplicates skipped)` : ""
            }.`
      );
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
            : "No names found in that file."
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

  const handleAddSingleRow = () => {
    const cleanName = newRowName.trim();
    if (!cleanName) return;
    mergeParticipants([{ displayName: cleanName, note: newRowNote.trim() }]);
    setNewRowName("");
    setNewRowNote("");
  };

  const handleRemoveParticipant = (idx: number) => {
    setParticipants((prev) => prev.filter((_, i) => i !== idx));
    setPinnedPairs({});
  };

  const handlePinChange = (giverIdx: number, valStr: string) => {
    setPinnedPairs((prev) => {
      const next = { ...prev };
      if (valStr === "") {
        delete next[giverIdx];
        return next;
      }
      const target = Number(valStr);
      const previousRecipient = next[giverIdx];
      const conflictKey = Object.keys(next).find(
        (k) => Number(k) !== giverIdx && next[Number(k)] === target
      );
      next[giverIdx] = target;
      if (conflictKey !== undefined) {
        const cg = Number(conflictKey);
        if (previousRecipient !== undefined && previousRecipient !== cg) {
          next[cg] = previousRecipient;
        } else {
          delete next[cg];
        }
      }
      return next;
    });
  };

  const handleLiveAssignmentChange = (giverId: string, newRecipientId: string) => {
    setLiveAssignmentDraft((prev) => {
      const next = { ...prev };
      const oldRecipient = next[giverId];
      const conflictGiver = Object.keys(next).find(
        (g) => g !== giverId && next[g] === newRecipientId
      );
      next[giverId] = newRecipientId;
      if (conflictGiver && oldRecipient && oldRecipient !== conflictGiver) {
        next[conflictGiver] = oldRecipient;
      }
      return next;
    });
  };

  const handleSaveLiveAssignments = async () => {
    const entries = Object.entries(liveAssignmentDraft).map(([giverId, recipientId]) => ({
      giverId,
      recipientId,
    }));
    if (!entries.length) return;
    setSavingPairs(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/admin/assignments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignments: entries }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setCreateError(payload?.error || "Could not update assignments.");
        return;
      }
      if (drawResult) {
        setDrawResult({ ...drawResult, assignments: payload.assignments });
      }
      if (adminSummary) {
        setAdminSummary({ ...adminSummary, assignments: payload.assignments });
      }
      setPairsSavedToast(true);
      setTimeout(() => setPairsSavedToast(false), 3500);
    } finally {
      setSavingPairs(false);
    }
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
          title:
            eventTitle.trim() ||
            (lang === "ar" ? "سكرت سنتا الكريسمس" : "Christmas Secret Santa"),
          description,
          budget,
          exchangeDate: exchangeDate || null,
          adminPin,
          preventMutualPairs,
          pinnedByIndex: pinnedPairs,
          participants,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setCreateError(payload?.error || "Could not create draw.");
        setSubmitting(false);
        return;
      }

      const created = payload as CreatedDrawResponse;
      setDrawResult(created);
      const map: Record<string, string> = {};
      created.assignments.forEach((a) => {
        map[a.giverId] = a.recipientId;
      });
      setLiveAssignmentDraft(map);

      fetch("/api/admin/event?soft=1", { cache: "no-store" })
        .then(async (r) => {
          if (r.ok) {
            const p = await r.json();
            if (p?.authenticated && p?.summary) {
              setAdminSummary(p.summary as AdminEventSummary);
            }
          }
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
    const origin = typeof window !== "undefined" ? window.location.origin : "";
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
      return `🎄 أهلاً يا ${cred.displayName}!\nتمت دعوتك إلى "${title}" (سكرت سنتا) 🎁\n\nادخل من هنا واخربش كارتك لتعرف هتجيـب هدية لمين:\n${url}\n\n👤 اسم المستخدم: ${cred.username}\n🔑 كلمة المرور: ${cred.password}\n\n🤫 لا تشارك بياناتك مع أحد ليبقى السر محفوظاً!`;
    }
    return `🎄 Hi ${cred.displayName}!\nYou're invited to "${title}" Secret Santa 🎁\n\nSign in and scratch your card here:\n${url}\n\n👤 Username: ${cred.username}\n🔑 Password: ${cred.password}`;
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 2200);
    } catch {
      // ignore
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
        : ["Name", "Department", "Username", "Password", "Login URL"];
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const lines = [
      header.map(escapeCsv).join(","),
      ...drawResult.credentials.map((c) =>
        [c.displayName, c.note, c.username, c.password, getLoginUrl(c.username)]
          .map(escapeCsv)
          .join(",")
      ),
    ];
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
      const summary = payload as AdminEventSummary;
      setAdminSummary(summary);
      const map: Record<string, string> = {};
      summary.assignments.forEach((a) => {
        map[a.giverId] = a.recipientId;
      });
      setLiveAssignmentDraft(map);
    } catch {
      setManageError("Unable to reach organizer server.");
    } finally {
      setManageLoading(false);
    }
  };

  const handleRefreshSummary = async () => {
    const res = await fetch("/api/admin/event", { cache: "no-store" });
    if (res.ok) {
      const summary = (await res.json()) as AdminEventSummary;
      setAdminSummary(summary);
      const map: Record<string, string> = {};
      summary.assignments.forEach((a) => {
        map[a.giverId] = a.recipientId;
      });
      setLiveAssignmentDraft(map);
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
        setResetResult(await res.json());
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

  const activeLivePeople = drawResult
    ? drawResult.credentials
    : activeTab === "manage" && adminSummary
    ? adminSummary.participants
    : null;

  const liveAssignmentsMap = (() => {
    if (Object.keys(liveAssignmentDraft).length > 0) return liveAssignmentDraft;
    const base: Record<string, string> = {};
    const source = drawResult?.assignments || adminSummary?.assignments || [];
    source.forEach((a) => {
      base[a.giverId] = a.recipientId;
    });
    return base;
  })();

  return (
    <section className="dark-surface" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="section-title">
            {lang === "ar" ? "لوحة الأدمن — إدارة المشاركين والتوزيع" : "Admin Panel — Participants & Pairing"}
          </h1>
          <p className="section-sub">
            {lang === "ar"
              ? "ارفع شيت Excel / CSV أو سجّل المشاركين عبر الفورم، ويمكنك من اللوحة الجانبية اختيار أو تعديل مين مع مين قبل أو بعد السحب."
              : "Upload an Excel/CSV sheet or register participants via the Form. Choose or edit who is matched with whom in the side panel."}
          </p>
        </div>

        {storageMode && (
          <div className="storage-pill" title="Active Database">
            <span className={`storage-dot ${storageMode === "local" ? "local" : ""}`} />
            <Database size={14} />
            <span>{storageMode === "supabase" ? t.storageSupabase : t.storageLocal}</span>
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

      <div className="admin-workspace-grid">
        {/* MAIN COLUMN */}
        <div>
          {activeTab === "create" && !drawResult && (
            <form onSubmit={handleCreateDraw} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {createError && (
                <div className="alert-banner alert-error" role="alert">
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{createError}</span>
                </div>
              )}

              <div className="evergreen-panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                  <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.45rem" }}>
                    {lang === "ar" ? "1. إضافة المشاركين (الشيت أو الفورم)" : "1. Add Participants (Sheet or Form)"}
                  </h2>
                  <button type="button" id="download-sample-sheet-btn" className="btn btn-pine btn-sm" onClick={handleDownloadSample}>
                    <Download size={15} />
                    <span>{t.downloadSampleBtn}</span>
                  </button>
                </div>

                {/* STRICTLY 2 INPUT OPTIONS: EXCEL SHEET OR REGISTRATION FORM */}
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
                </div>

                {inputMode === "excel" && (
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
                )}

                {inputMode === "form" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div className="alert-banner alert-gold" style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
                      <span>
                        {lang === "ar"
                          ? "افتح فورم التسجيل المباشر أو أضف المشاركين من الفورم السريع أدناه:"
                          : "Open the Registration Form page or add participants right below:"}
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

                    <div className="import-row">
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
                      <button type="button" id="quick-add-btn" className="btn btn-pine" onClick={handleAddSingleRow}>
                        <Plus size={16} />
                        <span>{t.addRowBtn}</span>
                      </button>
                    </div>
                  </div>
                )}

                {sheetInfoMsg && (
                  <div className="alert-banner alert-success" style={{ marginTop: 16 }} role="status">
                    <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                    <span>{sheetInfoMsg}</span>
                  </div>
                )}

                <div style={{ marginTop: 22 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <strong style={{ fontSize: "1rem" }}>{t.participantsPreviewTitle}</strong>
                      <span className="mono-chip">{participants.length}</span>
                    </div>
                    {participants.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-pine btn-sm"
                        onClick={() => {
                          setParticipants([]);
                          setPinnedPairs({});
                        }}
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
                            <th>{t.colAction}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {participants.map((p, idx) => (
                            <tr key={`${p.displayName}-${idx}`}>
                              <td style={{ color: "var(--gold-300)", width: 44 }}>{idx + 1}</td>
                              <td style={{ fontWeight: 700 }}>{p.displayName}</td>
                              <td style={{ color: "var(--ink-light-muted)" }}>{p.note || "—"}</td>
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
                    <p style={{ margin: "8px 0 14px", fontSize: "0.88rem", color: "var(--ink-light-muted)" }}>
                      {t.minParticipantsHint}
                    </p>
                  )}
                </div>
              </div>

              <div className="evergreen-panel">
                <h2 style={{ margin: "0 0 18px", fontFamily: "var(--font-display)", fontSize: "1.45rem" }}>
                  {lang === "ar" ? "2. تفاصيل الاحتفال وإطلاق القرعة" : "2. Event Settings & Launch"}
                </h2>

                <div className="form-stack">
                  <div className="form-grid-2">
                    <div className="field-group">
                      <label htmlFor="event-title-input" className="field-label">{t.eventTitleLabel}</label>
                      <input id="event-title-input" type="text" required className="field-input" placeholder={t.eventTitlePlaceholder} value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} />
                    </div>
                    <div className="field-group">
                      <label htmlFor="admin-pin-input" className="field-label">{t.adminPinLabel}</label>
                      <input id="admin-pin-input" type="password" required minLength={4} dir="ltr" className="field-input" placeholder={t.adminPinPlaceholder} value={adminPin} onChange={(e) => setAdminPin(e.target.value)} />
                    </div>
                    <div className="field-group">
                      <label htmlFor="event-budget-input" className="field-label">{t.budgetInputLabel}</label>
                      <input id="event-budget-input" type="text" className="field-input" placeholder={t.budgetInputPlaceholder} value={budget} onChange={(e) => setBudget(e.target.value)} />
                    </div>
                    <div className="field-group">
                      <label htmlFor="event-date-input" className="field-label">{t.dateInputLabel}</label>
                      <input id="event-date-input" type="date" dir="ltr" className="field-input" value={exchangeDate} onChange={(e) => setExchangeDate(e.target.value)} />
                    </div>
                  </div>

                  <div className="field-group">
                    <label htmlFor="event-desc-input" className="field-label">{t.eventDescLabel}</label>
                    <textarea id="event-desc-input" rows={2} className="field-textarea" placeholder={t.eventDescPlaceholder} value={description} onChange={(e) => setDescription(e.target.value)} />
                  </div>

                  <label className="checkbox-row">
                    <input type="checkbox" checked={preventMutualPairs} onChange={(e) => setPreventMutualPairs(e.target.checked)} />
                    <span>{t.preventMutualLabel}</span>
                  </label>

                  <div style={{ paddingTop: 6 }}>
                    <button type="submit" id="run-secret-draw-btn" className="btn btn-crimson btn-full" disabled={submitting || participants.length < 3}>
                      <Sparkles size={19} />
                      <span>{submitting ? t.runningDraw : t.runDrawBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {activeTab === "create" && drawResult && (
            <div className="evergreen-panel" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ margin: "0 0 8px", fontFamily: "var(--font-display)", fontSize: "1.8rem", color: "var(--gold-300)" }}>
                    {t.drawSuccessTitle}
                  </h2>
                  <p style={{ margin: 0, color: "var(--ink-light-muted)", maxWidth: "60ch", lineHeight: 1.6 }}>
                    {t.drawSuccessSub}
                  </p>
                </div>

                <button type="button" id="copy-event-slug-btn" className="icon-chip" onClick={() => copyText("slug", drawResult.event.slug)}>
                  <span className="mono-chip" style={{ border: "none", padding: 0, background: "transparent" }}>{drawResult.event.slug}</span>
                  {copiedId === "slug" ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>

              {pairsSavedToast && (
                <div className="alert-banner alert-success" role="status">
                  <CheckCircle2 size={18} />
                  <span>{lang === "ar" ? "تم حفظ تعديلات التوزيع في قاعدة البيانات بنجاح!" : "Pairing changes saved to database!"}</span>
                </div>
              )}

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button type="button" className="btn btn-gold" onClick={handleDownloadCredentialsExcel}>
                  <FileSpreadsheet size={18} />
                  <span>{t.downloadExcelCreds}</span>
                </button>
                <button type="button" className="btn btn-pine" onClick={handleDownloadCredentialsCsv}>
                  <Download size={17} />
                  <span>{t.downloadCsvCreds}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-pine"
                  onClick={() => {
                    setDrawResult(null);
                    setParticipants([]);
                    setPinnedPairs({});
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
                            {cred.note && <div style={{ fontSize: "0.78rem", color: "var(--ink-light-muted)" }}>{cred.note}</div>}
                          </td>
                          <td><span className="mono-chip">{cred.username}</span></td>
                          <td><span className="mono-chip">{cred.password}</span></td>
                          <td>
                            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                              <button type="button" className="btn btn-pine btn-sm" onClick={() => copyText(cred.id, invite)}>
                                {copiedId === cred.id ? <Check size={14} /> : <Copy size={14} />}
                                <span>{copiedId === cred.id ? t.copiedLabel : t.copyInviteBtn}</span>
                              </button>
                              <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-gold btn-sm">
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

          {activeTab === "manage" && !adminSummary && (
            <div className="evergreen-panel" style={{ maxWidth: 540 }}>
              <h2 style={{ margin: "0 0 8px", fontFamily: "var(--font-display)", fontSize: "1.6rem" }}>{t.manageLoginTitle}</h2>
              <p style={{ margin: "0 0 20px", color: "var(--ink-light-muted)", fontSize: "0.92rem", lineHeight: 1.6 }}>{t.manageLoginSub}</p>

              <form className="form-stack" onSubmit={handleManageSignIn}>
                {manageError && (
                  <div className="alert-banner alert-error" role="alert">
                    <AlertCircle size={18} style={{ flexShrink: 0 }} />
                    <span>{manageError}</span>
                  </div>
                )}

                <div className="field-group">
                  <label htmlFor="manage-slug-input" className="field-label">{t.eventSlugLabel}</label>
                  <input id="manage-slug-input" type="text" required dir="ltr" className="field-input" placeholder={t.eventSlugPlaceholder} value={manageSlug} onChange={(e) => setManageSlug(e.target.value)} />
                </div>

                <div className="field-group">
                  <label htmlFor="manage-pin-input" className="field-label">{t.adminPinLabel}</label>
                  <input id="manage-pin-input" type="password" required dir="ltr" className="field-input" placeholder={t.adminPinPlaceholder} value={managePin} onChange={(e) => setManagePin(e.target.value)} />
                </div>

                <button type="submit" id="manage-login-btn" className="btn btn-crimson" disabled={manageLoading}>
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
                  <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.65rem" }}>{adminSummary.event.title}</h2>
                  <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "var(--ink-light-muted)" }}>
                    {t.eventSlugLabel}: <span className="mono-chip">{adminSummary.event.slug}</span>
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="btn btn-pine btn-sm" onClick={handleRefreshSummary}><RefreshCw size={15} /></button>
                  <button type="button" className="btn btn-pine btn-sm" onClick={handleAdminLogout}>
                    <LogOut size={15} />
                    <span>{t.logoutBtn}</span>
                  </button>
                </div>
              </div>

              {pairsSavedToast && (
                <div className="alert-banner alert-success" role="status">
                  <CheckCircle2 size={18} />
                  <span>{lang === "ar" ? "تم حفظ تعديلات التوزيع بنجاح!" : "Pairing changes saved!"}</span>
                </div>
              )}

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
                          ? Math.round((adminSummary.stats.revealedCount / adminSummary.stats.totalParticipants) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {resetResult && (
                <div className="alert-banner alert-success" style={{ justifyContent: "space-between", flexWrap: "wrap", alignItems: "center" }}>
                  <div>
                    <strong>{t.resetSuccessTitle} {resetResult.displayName}: </strong>
                    <span className="mono-chip">{resetResult.username}</span>{" "}
                    <span className="mono-chip">{resetResult.password}</span>
                  </div>
                  <button type="button" className="btn btn-gold btn-sm" onClick={() => copyText("reset", buildInviteMessage(resetResult))}>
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
                        <td style={{ fontWeight: 700 }}>{p.displayName}</td>
                        <td><span className="mono-chip">{p.username}</span></td>
                        <td>
                          <span className={`status-badge ${p.hasRevealed ? "opened" : "pending"}`}>
                            {p.hasRevealed ? t.revealedBadge : t.pendingBadge}
                          </span>
                        </td>
                        <td>
                          <button type="button" className="btn btn-pine btn-sm" disabled={resettingId === p.id} onClick={() => handleResetPassword(p.id)}>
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
        </div>

        {/* ADMIN SIDEBAR: CHOOSE OR EDIT WHO IS PAIRED WITH WHOM */}
        <aside className="pairing-sidebar" aria-label="Manual Pairing Controls">
          <div>
            <h2 style={{ margin: "0 0 6px", fontFamily: "var(--font-display)", fontSize: "1.38rem", color: "var(--gold-300)" }}>
              {lang === "ar" ? "تخصيص وتعديل مين مع مين" : "Choose & Edit Pairings"}
            </h2>
            <p style={{ margin: 0, fontSize: "0.83rem", color: "var(--ink-light-muted)", lineHeight: 1.55 }}>
              {activeLivePeople
                ? lang === "ar"
                  ? "عدّل أي شخص مع أي شخص آخر واضغط حفظ لتحديث قاعدة البيانات فوراً."
                  : "Adjust any live match below and save immediately."
                : lang === "ar"
                ? 'اتركه "عشوائي" للتوزيع التلقائي، أو اختر يدوياً من سيشتري هدية لمن.'
                : 'Leave on "Random" or manually pick who gifts to whom before drawing.'}
            </p>
          </div>

          {activeLivePeople ? (
            <>
              <div className="pairing-list">
                {activeLivePeople.map((giver) => {
                  const currentRecId = liveAssignmentsMap[giver.id] || "";
                  return (
                    <div key={giver.id} className="pairing-row pinned">
                      <div className="pairing-giver-head">
                        <span>{giver.displayName}</span>
                        <span className="pairing-badge">{lang === "ar" ? "حالي" : "Live"}</span>
                      </div>
                      <select
                        className="pairing-select"
                        value={currentRecId}
                        onChange={(e) => handleLiveAssignmentChange(giver.id, e.target.value)}
                      >
                        {activeLivePeople
                          .filter((cand) => cand.id !== giver.id)
                          .map((cand) => (
                            <option key={cand.id} value={cand.id}>
                              {lang === "ar" ? `يشتري هدية لـ: ${cand.displayName}` : `Gifts to: ${cand.displayName}`}
                            </option>
                          ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="btn btn-gold btn-full"
                disabled={savingPairs}
                onClick={handleSaveLiveAssignments}
              >
                <Save size={16} />
                <span>{lang === "ar" ? "حفظ تعديلات التوزيع" : "Save Pairing Changes"}</span>
              </button>
            </>
          ) : participants.length >= 3 ? (
            <>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-pine btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => setPinnedPairs({})}
                >
                  {lang === "ar" ? "تصفير الكل لعشوائي" : "Reset All to Random"}
                </button>
              </div>
              <div className="pairing-list">
                {participants.map((giver, gIdx) => {
                  const pinned = pinnedPairs[gIdx];
                  return (
                    <div
                      key={`${giver.displayName}-${gIdx}`}
                      className={`pairing-row ${pinned !== undefined ? "pinned" : ""}`}
                    >
                      <div className="pairing-giver-head">
                        <span>{giver.displayName}</span>
                        <span className="pairing-badge">
                          {pinned !== undefined
                            ? lang === "ar"
                              ? "مثبّت"
                              : "Pinned"
                            : lang === "ar"
                            ? "عشوائي"
                            : "Random"}
                        </span>
                      </div>
                      <select
                        className="pairing-select"
                        value={pinned !== undefined ? String(pinned) : ""}
                        onChange={(e) => handlePinChange(gIdx, e.target.value)}
                      >
                        <option value="">
                          {lang === "ar" ? "🎲 عشوائي (تلقائي)" : "🎲 Random (Auto)"}
                        </option>
                        {participants.map((cand, rIdx) =>
                          rIdx === gIdx ? null : (
                            <option key={`${cand.displayName}-${rIdx}`} value={String(rIdx)}>
                              {lang === "ar" ? `يشتري هدية لـ: ${cand.displayName}` : `Gifts to: ${cand.displayName}`}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p style={{ margin: "6px 0", fontSize: "0.85rem", color: "var(--ink-light-muted)" }}>
              {lang === "ar"
                ? "أضف 3 مشاركين على الأقل من الشيت أو الفورم ليظهروا هنا وتتحكم في توزيعهم."
                : "Add at least 3 participants via Sheet or Form to control pairings here."}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
