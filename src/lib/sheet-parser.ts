import * as XLSX from "xlsx";

export interface ParsedParticipant {
  displayName: string;
  note: string;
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
  "الوظيفة",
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

  if (detectedNameCol !== -1 || detectedNoteCol !== -1) {
    nameCol = detectedNameCol !== -1 ? detectedNameCol : 0;
    noteCol = detectedNoteCol;
    startRow = 1;
  } else {
    const maxCols = Math.max(...rows.slice(0, 10).map((r) => r.length));
    if (maxCols >= 2) noteCol = 1;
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

    participants.push({
      displayName: displayName.slice(0, 80),
      note,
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

export function buildSampleWorkbookBuffer(lang: "ar" | "en" = "ar"): Uint8Array {
  const data =
    lang === "ar"
      ? [
          ["الاسم", "القسم"],
          ["محمد مندي", "الهندسة"],
          ["سارة أحمد", "التصميم"],
          ["أحمد طارق", "التسويق"],
          ["مريم خالد", "الموارد البشرية"],
          ["كريم محمود", "تطوير الأعمال"],
          ["نور حسين", "خدمة العملاء"],
        ]
      : [
          ["Name", "Department"],
          ["Mohamed Mondy", "Engineering"],
          ["Sara Ahmed", "Design"],
          ["Ahmed Tarek", "Marketing"],
          ["Mariam Khaled", "People Ops"],
          ["Karim Mahmoud", "Growth"],
          ["Nour Hussein", "Support"],
        ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws["!cols"] = [{ wch: 22 }, { wch: 18 }];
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
      ? ["الاسم", "القسم", "اسم المستخدم", "كلمة المرور", "رابط الدخول"]
      : ["Name", "Department", "Username", "Password", "Login URL"];

  const aoa = [
    header,
    ...rows.map((r) => [r.displayName, r.note, r.username, r.password, r.loginUrl]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [{ wch: 24 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 36 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Credentials");
  return new Uint8Array(
    XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer
  );
}
