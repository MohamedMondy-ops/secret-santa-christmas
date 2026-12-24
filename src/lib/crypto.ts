import crypto from "crypto";

const FESTIVE_WORDS = [
  "Holly",
  "Snow",
  "Pine",
  "Star",
  "Bell",
  "Noel",
  "Frost",
  "Gift",
  "Gold",
  "Sled",
  "Tree",
  "Wish",
  "Warm",
  "Glow",
  "Mint",
  "Cedar",
  "Spark",
  "Cocoa",
  "Carol",
  "Cheer",
  "Mirth",
  "Claus",
  "Angel",
  "Candy",
];

const ARABIC_TO_LATIN: Record<string, string> = {
  "ا": "a",
  "أ": "a",
  "إ": "e",
  "آ": "a",
  "ب": "b",
  "ت": "t",
  "ث": "th",
  "ج": "g",
  "ح": "h",
  "خ": "kh",
  "د": "d",
  "ذ": "z",
  "ر": "r",
  "ز": "z",
  "س": "s",
  "ش": "sh",
  "ص": "s",
  "ض": "d",
  "ط": "t",
  "ظ": "z",
  "ع": "a",
  "غ": "gh",
  "ف": "f",
  "ق": "q",
  "ك": "k",
  "ل": "l",
  "م": "m",
  "ن": "n",
  "ه": "h",
  "ة": "a",
  "و": "w",
  "ؤ": "o",
  "ي": "y",
  "ى": "a",
  "ئ": "e",
  "ء": "",
};

const COMMON_ARABIC_NAMES: Record<string, string> = {
  "محمد": "mohamed",
  "أحمد": "ahmed",
  "احمد": "ahmed",
  "محمود": "mahmoud",
  "مصطفى": "mostafa",
  "مصطفي": "mostafa",
  "علي": "ali",
  "على": "ali",
  "عمر": "omar",
  "عمرو": "amr",
  "يوسف": "youssef",
  "كريم": "karim",
  "خالد": "khaled",
  "طارق": "tarek",
  "حسن": "hassan",
  "حسين": "hussein",
  "ابراهيم": "ibrahim",
  "إبراهيم": "ibrahim",
  "سارة": "sara",
  "ساره": "sara",
  "مريم": "mariam",
  "نور": "nour",
  "نورهان": "nourhan",
  "فاطمة": "fatma",
  "فاطمه": "fatma",
  "سلمى": "salma",
  "سلمي": "salma",
  "ياسمين": "yasmin",
  "ندى": "nada",
  "ندي": "nada",
  "دينا": "dina",
  "مها": "maha",
  "منة": "menna",
  "منه": "menna",
  "ريم": "reem",
  "آية": "aya",
  "ايه": "aya",
  "هبة": "heba",
  "هبه": "heba",
  "هدى": "hoda",
  "هدي": "hoda",
  "زياد": "ziad",
  "أدهم": "adham",
  "ادهم": "adham",
  "شريف": "sherif",
  "رامي": "ramy",
  "رامى": "ramy",
  "تامر": "tamer",
  "وليد": "walid",
  "أيمن": "ayman",
  "ايمن": "ayman",
  "هشام": "hesham",
  "سامح": "sameh",
  "باسم": "bassem",
  "فادي": "fady",
  "مينا": "mina",
  "جورج": "george",
  "مارينا": "marina",
  "كريستين": "christine",
  "بيتر": "peter",
  "مايكل": "michael",
};

export function hashSecret(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifySecret(plain: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, hashHex] = parts;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(plain, salt, expected.length);
  if (actual.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(actual, expected);
}

export function transliterateToUsernameBase(displayName: string): string {
  const cleaned = displayName.trim().replace(/\s+/g, " ");
  const firstToken = cleaned.split(" ")[0] || "";

  if (COMMON_ARABIC_NAMES[firstToken]) {
    return COMMON_ARABIC_NAMES[firstToken];
  }

  let latin = "";
  for (const ch of firstToken.toLowerCase()) {
    if (/[a-z0-9]/.test(ch)) {
      latin += ch;
    } else if (ARABIC_TO_LATIN[ch] !== undefined) {
      latin += ARABIC_TO_LATIN[ch];
    }
  }

  const sanitized = latin.replace(/[^a-z0-9]/g, "").slice(0, 12);
  return sanitized.length >= 2 ? sanitized : "santa";
}

export function generateUniqueUsername(
  displayName: string,
  usedUsernames: Set<string>
): string {
  const base = transliterateToUsernameBase(displayName);
  for (let attempt = 0; attempt < 200; attempt++) {
    const num = crypto.randomInt(100, 9999);
    const candidate = `${base}.${num}`.toLowerCase();
    if (!usedUsernames.has(candidate)) {
      usedUsernames.add(candidate);
      return candidate;
    }
  }
  const fallback = `santa.${crypto.randomBytes(4).toString("hex")}`;
  usedUsernames.add(fallback);
  return fallback;
}

export function generateFestivePassword(): string {
  const word = FESTIVE_WORDS[crypto.randomInt(0, FESTIVE_WORDS.length)];
  const digits = crypto.randomInt(10000, 99999);
  return `${word}-${digits}`;
}

export function generateEventSlug(title: string): string {
  const words = title
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => transliterateToUsernameBase(w))
    .filter(Boolean);
  const base = (words.join("-") || "christmas").slice(0, 20);
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base}-${suffix}`.toLowerCase();
}

export type SessionInput =
  | {
      role: "participant";
      participantId: string;
      eventId: string;
    }
  | {
      role: "admin";
      eventId: string;
      slug: string;
    };

export type SessionPayload = SessionInput & {
  exp: number;
};

function getSigningKey(): string {
  if (process.env.APP_SECRET && process.env.APP_SECRET.length >= 16) {
    return process.env.APP_SECRET;
  }
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return crypto
      .createHash("sha256")
      .update(`secret-santa-session:${process.env.SUPABASE_SERVICE_ROLE_KEY}`)
      .digest("hex");
  }
  return "local-dev-secret-santa-signing-key-change-in-production";
}

export function signSessionToken(
  payload: SessionInput,
  ttlSeconds = 60 * 60 * 24 * 14
): string {
  const fullPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningKey())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningKey())
    .update(body)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export const PARTICIPANT_COOKIE_NAME = "ss_participant_session";
export const ADMIN_COOKIE_NAME = "ss_admin_session";

export function isHttpsRequest(headers: Headers, url?: string): boolean {
  const forwarded = headers.get("x-forwarded-proto");
  if (forwarded) {
    return forwarded.split(",")[0].trim().toLowerCase() === "https";
  }
  if (url) {
    return url.startsWith("https://");
  }
  return process.env.VERCEL === "1";
}

