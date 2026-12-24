import * as XLSX from "xlsx";

export interface ParsedParticipant {
  displayName: string;
  note: string;
  wishlist: string;
}

export interface SheetParseResult {
  participants: ParsedParticipant[];
  duplicatesRemoved: number;
  emptyRowsSkipped: number;
}

const NAME_HEADERS = new Set([
  "name",
  "full name",
  "fullname",
  "participant",
  "person",
  "employee",
  "member",
  "first name",
  "username",
  "الاسم",
  "الإسم",
  "اسم",
  "إسم",
  "المشارك",
  "اسم المشارك",
  "الشخص",
  "الاسم بالكامل",
  "اسماء",
  "الاسماء",
  "الأسماء",
]);

const NOTE_HEADERS = new Set([
  "note",
  "notes",
  "department",
  "dept",
  "team",
  "group",
  "role",
  "title",
  "email",
  "phone",
  "القسم",
  "الفريق",
  "ملاحظة",
  "ملاحظات",
  "الإدارة",
  "الادارة",
  "المجموعة",
  "البريد",
  "الوظيفة",
]);

const WISHLIST_HEADERS = new Set([
  "wishlist",
  "wish",
  "wishes",
  "gift",
  "gifts",
  "gift hint",
  "gift hints",
  "gift ideas",
  "hint",
  "hints",
  "preferences",
  "هدية",
  "هديه",
  "الهدية",
  "المفضلة",
  "المفضله",
  "تلميحات",
  "تلميحات الهدية",
  "تلميحات الهديه",
  "تلميحات مبدئية",
  "أفكار الهدية",
  "افكار الهدية",
  "رغبات",
  "اقتراحات",
]);

function normalizeCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).replace(/\s+/g, " ").trim();
}

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/[_-]+/g, " ");
}

export function parseRowsToParticipants(rows: unknown[][]): SheetParseResult {
  if (!rows || rows.length === 0) {
    return { participants: [], duplicatesRemoved: 0, emptyRowsSkipped: 0 };
  }

  let nameCol = 0;
  let noteCol = -1;
  let wishlistCol = -1;
  let startRow = 0;

  const firstRow = rows[0].map((c) => normalizeHeader(normalizeCell(c)));
  const detectedNameCol = firstRow.findIndex(
    (h) => NAME_HEADERS.has(h) || h.includes("الاسم") || h.includes("full name")
  );
  const detectedNoteCol = firstRow.findIndex(
    (h) =>
      NOTE_HEADERS.has(h) ||
      h.includes("القسم") ||
      h.includes("ملاحظ") ||
      h.includes("department")
  );
  const detectedWishlistCol = firstRow.findIndex(
    (h) =>
      WISHLIST_HEADERS.has(h) ||
      h.includes("تلميح") ||
      h.includes("هدي") ||
      h.includes("wish") ||
      h.includes("gift")
  );

  if (detectedNameCol !== -1 || detectedNoteCol !== -1 || detectedWishlistCol !== -1) {
    nameCol = detectedNameCol !== -1 ? detectedNameCol : 0;
    noteCol = detectedNoteCol;
    wishlistCol = detectedWishlistCol;
    startRow = 1;
  } else {
    // Headerless table: Col 0 = Name, Col 1 = optional note, Col 2 = optional wishlist
    const maxCols = Math.max(...rows.slice(0, 10).map((r) => r.length));
    if (maxCols >= 2) noteCol = 1;
    if (maxCols >= 3) wishlistCol = 2;
  }

  const seen = new Set<string>();
  const participants: ParsedParticipant[] = [];
  let duplicatesRemoved = 0;
  let emptyRowsSkipped = 0;

  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) {
      emptyRowsSkipped++;
      continue;
    }

    const displayName = normalizeCell(row[nameCol]);
    if (!displayName) {
      emptyRowsSkipped++;
      continue;
    }

    const key = displayName.toLowerCase();
    if (seen.has(key)) {
      duplicatesRemoved++;
      continue;
    }
    seen.add(key);

    const note = noteCol >= 0 ? normalizeCell(row[noteCol]).slice(0, 140) : "";
    const wishlist =
      wishlistCol >= 0 ? normalizeCell(row[wishlistCol]).slice(0, 400) : "";

    participants.push({
      displayName: displayName.slice(0, 80),
      note,
      wishlist,
    });
  }

  return { participants, duplicatesRemoved, emptyRowsSkipped };
}

export function parseWorkbookBuffer(buffer: ArrayBuffer): SheetParseResult {
  const workbook = XLSX.read(buffer, { type: "array", codepage: 65001 });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return { participants: [], duplicatesRemoved: 0, emptyRowsSkipped: 0 };
  }
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: "",
    blankrows: false,
  });
  return parseRowsToParticipants(rows);
}

export function parseCsvOrPlainText(rawText: string): SheetParseResult {
  const trimmed = rawText.replace(/^\uFEFF/, "").trim();
  if (!trimmed) {
    return { participants: [], duplicatesRemoved: 0, emptyRowsSkipped: 0 };
  }
  // Use SheetJS CSV parser to handle quoted commas properly
  const workbook = XLSX.read(trimmed, { type: "string" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: "",
    blankrows: false,
  });
  return parseRowsToParticipants(rows);
}

export function buildSampleWorkbookBuffer(lang: "ar" | "en" = "ar"): Uint8Array {
  const data =
    lang === "ar"
      ? [
          ["الاسم", "القسم", "تلميحات الهدية"],
          ["محمد مندي", "الهندسة", "قهوة مختصة أو مج حراري"],
          ["سارة أحمد", "التصميم", "كتب أو شموع معطرة"],
          ["أحمد طارق", "التسويق", "سماعة أو نوت بوك جلد"],
          ["مريم خالد", "الموارد البشرية", "شوكولاتة دارك أو نباتات مكتبية"],
          ["كريم محمود", "تطوير الأعمال", "ميدالية مميزة أو عطر خفيف"],
          ["نور حسين", "خدمة العملاء", "أدوات رسم أو إكسسوارات شتوية"],
        ]
      : [
          ["Name", "Department", "Wishlist"],
          ["Mohamed Mondy", "Engineering", "Specialty coffee or insulated mug"],
          ["Sara Ahmed", "Design", "Art books or scented candles"],
          ["Ahmed Tarek", "Marketing", "Leather notebook or desk gadget"],
          ["Mariam Khaled", "People Ops", "Dark chocolate or mini succulent"],
          ["Karim Mahmoud", "Growth", "Cozy scarf or board game"],
          ["Nour Hussein", "Support", "Sketchbook or winter accessories"],
        ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws["!cols"] = [{ wch: 22 }, { wch: 18 }, { wch: 36 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Secret Santa");
  return new Uint8Array(
    XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer
  );
}

export function buildCredentialsWorkbookBuffer(
  rows: Array<{
    displayName: string;
    note: string;
    username: string;
    password: string;
    loginUrl: string;
  }>,
  lang: "ar" | "en" = "ar"
): Uint8Array {
  const header =
    lang === "ar"
      ? ["الاسم", "القسم / ملاحظة", "اسم المستخدم", "كلمة المرور", "رابط الدخول"]
      : ["Name", "Department / Note", "Username", "Password", "Login URL"];

  const aoa = [
    header,
    ...rows.map((r) => [r.displayName, r.note, r.username, r.password, r.loginUrl]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [
    { wch: 24 },
    { wch: 18 },
    { wch: 18 },
    { wch: 16 },
    { wch: 36 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Credentials");
  return new Uint8Array(
    XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer
  );
}
