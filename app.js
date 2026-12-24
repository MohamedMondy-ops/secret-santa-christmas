(() => {
  "use strict";

  const LOCAL_VAULTS_KEY = "ss_pages_encrypted_vaults_v1";

  // ============================================================
  // 1. Bilingual AR/EN Copy
  // ============================================================
  const COPY = {
    ar: {
      brandTitle: "سكرت سنتا",
      brandSub: "هدية الكريسمس السرية",
      navParticipant: "دخول المشاركين",
      navOrganizer: "تنظيم السحب ورفع الشيت",
      snowOn: "إيقاف الثلج",
      snowOff: "تشغيل الثلج",
      langToggle: "EN",
      heroTitle: "أجواء الكريسمس تبدأ بهدية غير متوقعة",
      heroSubtitle:
        "سجّل دخولك باسم المستخدم وكلمة المرور التي وصلك بها المنظّم لتفتح ظرفك المختوم وتعرف من ستسعده بهديتك هذا العام — سرّك محفوظ ومشفّر بالكامل، ولا أحد يعرف من يحضر له هديته.",
      privacyGuaranteeTitle: "تشفير AES-256 وخصوصية ١٠٠٪",
      privacyGuaranteeBody:
        "ظرف كل شخص مشفّر بكلمة مروره الخاصة. حتى المنظّم نفسه لا يرى من اختار من!",
      loginCardTitle: "افتح ظرف السكرت سنتا",
      loginCardSubtitle: "أدخل بيانات حسابك الشخصي لمعرفة صاحب هديتك",
      inviteLoadedMsg: "تم تحميل ظرفك المختوم! أدخل اسم المستخدم وكلمة المرور لفتحه.",
      groupLoadedMsg: "تم تحميل سحب المجموعة! أدخل اسم المستخدم وكلمة المرور الخاصة بك.",
      usernameLabel: "اسم المستخدم",
      usernamePlaceholder: "مثال: sara.4821",
      passwordLabel: "كلمة المرور",
      passwordPlaceholder: "مثال: Holly-48291",
      loginButton: "تسجيل الدخول وفتح الظرف",
      loggingIn: "جاري فك تشفير الظرف...",
      loginError:
        "اسم المستخدم أو كلمة المرور غير صحيحة، أو افتح رابط الدعوة الخاص بك أولاً.",
      organizerHint: "هل أنت منظّم الاحتفال ومعك شيت الأسماء؟",
      organizerLink: "ارفع الشيت وابدأ السحب السري",
      welcomeGreeting: "أهلاً بك يا",
      logoutBtn: "تسجيل الخروج",
      envelopeSealedLabel: "بطاقة سكرت سنتا سرّية ومختومة",
      openEnvelopeBtn: "اكسر الختم واكشف الاسم",
      envelopeTapHint: "اضغط على الختم الذهبي لكشف اسم الشخص الذي ستشتري له الهدية",
      buyingGiftFor: "أنت السكرت سنتا السري لـ",
      recipientWishlistTitle: "♥ تلميحات هديته المفضلة",
      recipientNoWishlist: "لم تُضف تلميحات هدية في الشيت لهذا الشخص — فاجئه بذوقك الجميل!",
      budgetLabel: "الميزانية المقترحة",
      exchangeDateLabel: "موعد تبادل الهدايا",
      eventNotesLabel: "رسالة المنظّم",
      hideNameBtn: "إخفاء الاسم مؤقتاً",
      orgTitle: "تنظيم سحب السكرت سنتا",
      orgSubtitle:
        "ارفع شيت الأسماء (Excel أو CSV أو رابط Google Sheets)، ودع النظام يوزّع الهدايا عشوائياً ويُنشئ لكل شخص اسم مستخدم وكلمة مرور ورابط دخول مشفّر — دون أن يظهر لك من اختار من.",
      storagePages: "GitHub Pages • تشفير AES-256-GCM",
      uploadSectionTitle: "1. أضف قائمة الأسماء من الشيت",
      downloadSampleBtn: "تحميل شيت Excel تجريبي",
      dropzoneTitle: "اسحب ملف Excel أو CSV هنا، أو اضغط للاختيار",
      dropzoneSub: "يدعم .xlsx و .xls و .csv باللغة العربية والإنجليزية",
      googleSheetPlaceholder: "أو الصق رابط Google Sheets عام (Anyone with the link)...",
      importGoogleBtn: "استيراد الشيت",
      importingGoogle: "جاري الاستيراد...",
      manualPasteLabel: "أو الصق الأسماء مباشرة (اسم في كل سطر)",
      manualPastePlaceholder: "محمد مندي\nسارة أحمد\nأحمد طارق\nمريم خالد",
      addManualBtn: "+ إضافة الأسماء للقائمة",
      participantsPreviewTitle: "المشاركون الجاهزون للسحب",
      clearListBtn: "مسح القائمة",
      minParticipantsHint: "يلزم 3 مشاركين على الأقل لإجراء قرعة سرية آمنة.",
      colName: "الاسم",
      colNote: "القسم / ملاحظة",
      colWishlist: "تلميحات مبدئية",
      colAction: "حذف",
      colShare: "إرسال الدعوة",
      addRowNamePlaceholder: "أضف اسماً جديداً...",
      addRowNotePlaceholder: "القسم (اختياري)",
      addRowBtn: "+ إضافة",
      settingsSectionTitle: "2. تفاصيل الاحتفال وإطلاق القرعة",
      eventTitleLabel: "اسم الاحتفال / الفريق",
      eventTitlePlaceholder: "مثال: سكرت سنتا كريسمس 2026",
      budgetInputLabel: "ميزانية الهدية (اختياري)",
      budgetInputPlaceholder: "مثال: 300 جنيه",
      dateInputLabel: "موعد تسليم الهدايا (اختياري)",
      eventDescLabel: "رسالة ترحيبية (اختياري)",
      eventDescPlaceholder: "مثال: كل عام وأنتم بخير! موعدنا الخميس الساعة 4",
      preventMutualLabel: "منع التبادل المتبادل (ألا يشتري شخصان لبعضهما البعض A ↔ B)",
      runDrawBtn: "إجراء القرعة العشوائية وتوليد الحسابات",
      runningDraw: "جاري خلط الأسماء وتشفير الظروف...",
      drawSuccessTitle: "تمت القرعة بنجاح وأُغلقت الظروف السرية!",
      drawSuccessSub:
        "كل شخص حصل على اسم عشوائي مشفّر بكلمة مروره فقط. احفظ ملف الحسابات الآن أو أرسل لكل مشارك رسالته الجاهزة على واتساب.",
      secretNoticeBanner:
        "لحماية المفاجأة: جدول الحسابات وملف Excel يحتويان فقط على اسم المستخدم وكلمة المرور والرابط المشفّر، ولا يكشفان أبداً لمن سيشتري كل شخص هديته.",
      groupLinkTitle: "رابط واحد مشترك للمجموعة كلها (اختياري)",
      groupLinkSub:
        "يمكنك إرسال هذا الرابط في جروب الفريق، ثم إرسال اسم المستخدم وكلمة المرور لكل شخص على حدة.",
      copyGroupLinkBtn: "نسخ الرابط المشترك",
      downloadExcelCreds: "تحميل ملف Excel بالحسابات",
      downloadCsvCreds: "تحميل CSV",
      startAnotherDraw: "إنشاء سحب جديد",
      copyInviteBtn: "نسخ الدعوة",
      copiedLabel: "تم النسخ!",
      whatsappBtn: "واتساب",
    },
    en: {
      brandTitle: "Secret Santa",
      brandSub: "Christmas Gift Exchange",
      navParticipant: "Participant Login",
      navOrganizer: "Organizer & Sheet Upload",
      snowOn: "Pause Snow",
      snowOff: "Let It Snow",
      langToggle: "عربي",
      heroTitle: "Holiday magic begins with a secret gift",
      heroSubtitle:
        "Sign in with the username and password from your organizer to unseal your encrypted Secret Santa envelope — completely private, so nobody knows who has them.",
      privacyGuaranteeTitle: "AES-256 Encrypted & 100% Private",
      privacyGuaranteeBody:
        "Every envelope is encrypted with that person's password. Even the organizer never sees who drew whom.",
      loginCardTitle: "Open Your Secret Envelope",
      loginCardSubtitle: "Enter your personal credentials to see who you're gifting",
      inviteLoadedMsg: "Your sealed envelope is ready! Enter your username and password to open it.",
      groupLoadedMsg: "Group draw loaded! Enter your personal username and password.",
      usernameLabel: "Username",
      usernamePlaceholder: "e.g. sara.4821",
      passwordLabel: "Password",
      passwordPlaceholder: "e.g. Holly-48291",
      loginButton: "Sign In & Open Envelope",
      loggingIn: "Decrypting your envelope...",
      loginError:
        "Invalid username or password, or please open your personal invite link first.",
      organizerHint: "Organizing the exchange with a sheet of names?",
      organizerLink: "Upload sheet & launch the draw",
      welcomeGreeting: "Welcome,",
      logoutBtn: "Sign Out",
      envelopeSealedLabel: "Sealed Secret Santa Invitation",
      openEnvelopeBtn: "Break Wax Seal & Reveal",
      envelopeTapHint: "Click the gold wax seal to reveal who you are buying a gift for",
      buyingGiftFor: "You are the Secret Santa for",
      recipientWishlistTitle: "♥ Their Gift Hints & Wishlist",
      recipientNoWishlist: "No gift hints were included in the sheet — surprise them!",
      budgetLabel: "Suggested Budget",
      exchangeDateLabel: "Gift Exchange Date",
      eventNotesLabel: "Organizer Note",
      hideNameBtn: "Hide Name",
      orgTitle: "Host a Secret Santa Draw",
      orgSubtitle:
        "Upload your Excel/CSV sheet or paste a Google Sheets link. We randomly pair everyone and encrypt personal logins — without ever spoiling the surprise for you.",
      storagePages: "GitHub Pages • AES-256-GCM Encrypted",
      uploadSectionTitle: "1. Import Names From Your Sheet",
      downloadSampleBtn: "Download Sample Excel Sheet",
      dropzoneTitle: "Drop an Excel or CSV file here, or click to browse",
      dropzoneSub: "Supports .xlsx, .xls, and .csv in Arabic & English",
      googleSheetPlaceholder: "Or paste a public Google Sheets URL...",
      importGoogleBtn: "Import Sheet",
      importingGoogle: "Importing...",
      manualPasteLabel: "Or paste names directly (one per line)",
      manualPastePlaceholder: "Mohamed Mondy\nSara Ahmed\nAhmed Tarek\nMariam Khaled",
      addManualBtn: "+ Add Names to List",
      participantsPreviewTitle: "Participants Ready for the Draw",
      clearListBtn: "Clear List",
      minParticipantsHint: "At least 3 participants are required for a secret draw.",
      colName: "Name",
      colNote: "Department / Note",
      colWishlist: "Initial Hints",
      colAction: "Remove",
      colShare: "Share Invite",
      addRowNamePlaceholder: "Add another name...",
      addRowNotePlaceholder: "Dept (optional)",
      addRowBtn: "+ Add",
      settingsSectionTitle: "2. Event Settings & Launch",
      eventTitleLabel: "Event / Team Name",
      eventTitlePlaceholder: "e.g. Christmas Exchange 2026",
      budgetInputLabel: "Gift Budget (optional)",
      budgetInputPlaceholder: "e.g. $25 / 300 EGP",
      dateInputLabel: "Exchange Date (optional)",
      eventDescLabel: "Welcome Note (optional)",
      eventDescPlaceholder: "e.g. Merry Christmas! Gift exchange is Thursday at 4 PM",
      preventMutualLabel: "Prevent mutual pairs (no two people draw each other A ↔ B)",
      runDrawBtn: "Run Secret Draw & Generate Logins",
      runningDraw: "Shuffling & encrypting envelopes...",
      drawSuccessTitle: "The Secret Draw Is Sealed!",
      drawSuccessSub:
        "Every participant's match is encrypted with their own password. Download the credentials file or share each invite via WhatsApp.",
      secretNoticeBanner:
        "Spoiler-Free Guarantee: The credentials table and Excel file only include usernames, passwords, and encrypted links — matches are never exposed.",
      groupLinkTitle: "Single Shared Group Link (Optional)",
      groupLinkSub:
        "Drop this one link in your group chat, then send each person their private username & password.",
      copyGroupLinkBtn: "Copy Shared Link",
      downloadExcelCreds: "Download Excel Credentials",
      downloadCsvCreds: "Download CSV",
      startAnotherDraw: "Create Another Draw",
      copyInviteBtn: "Copy Invite",
      copiedLabel: "Copied!",
      whatsappBtn: "WhatsApp",
    },
  };

  // ============================================================
  // 2. Cryptographic Helpers (Web Crypto PBKDF2 + AES-256-GCM)
  // ============================================================
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  function secureRandomInt(min, maxExclusive) {
    const range = maxExclusive - min;
    if (range <= 0) throw new Error("Invalid range");
    const limit = Math.floor(0x100000000 / range) * range;
    const buf = new Uint32Array(1);
    let val = 0;
    do {
      crypto.getRandomValues(buf);
      val = buf[0];
    } while (val >= limit);
    return min + (val % range);
  }

  function toBase64Url(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(str) {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    const bin = atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  async function deriveAesKey(username, password, salt) {
    const secret = `${username.trim().toLowerCase()}:${password.trim()}`;
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt,
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function hashUsernameTag(username) {
    const digest = await crypto.subtle.digest(
      "SHA-256",
      encoder.encode(username.trim().toLowerCase())
    );
    return toBase64Url(new Uint8Array(digest).slice(0, 8));
  }

  async function encryptEnvelope(username, password, payloadObj) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveAesKey(username, password, salt);
    const plainBytes = encoder.encode(JSON.stringify(payloadObj));
    const cipherBuf = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      plainBytes
    );
    const cipherBytes = new Uint8Array(cipherBuf);
    const combined = new Uint8Array(16 + 12 + cipherBytes.length);
    combined.set(salt, 0);
    combined.set(iv, 16);
    combined.set(cipherBytes, 28);
    return toBase64Url(combined);
  }

  async function decryptEnvelope(username, password, token) {
    const combined = fromBase64Url(token);
    if (combined.length < 44) throw new Error("Invalid vault");
    const salt = combined.slice(0, 16);
    const iv = combined.slice(16, 28);
    const cipherBytes = combined.slice(28);
    const key = await deriveAesKey(username, password, salt);
    const plainBuf = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      cipherBytes
    );
    return JSON.parse(decoder.decode(plainBuf));
  }

  // ============================================================
  // 3. Credentials & Secret Santa Matching Engine
  // ============================================================
  const FESTIVE_WORDS = [
    "Holly", "Snow", "Pine", "Star", "Bell", "Noel", "Frost", "Gift",
    "Gold", "Sled", "Tree", "Wish", "Warm", "Glow", "Mint", "Cedar",
    "Spark", "Cocoa", "Carol", "Cheer", "Mirth", "Claus", "Angel", "Candy",
  ];

  const ARABIC_TO_LATIN = {
    "ا": "a", "أ": "a", "إ": "e", "آ": "a", "ب": "b", "ت": "t", "ث": "th",
    "ج": "g", "ح": "h", "خ": "kh", "د": "d", "ذ": "z", "ر": "r", "ز": "z",
    "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a",
    "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n",
    "ه": "h", "ة": "a", "و": "w", "ؤ": "o", "ي": "y", "ى": "a", "ئ": "e", "ء": "",
  };

  const COMMON_ARABIC_NAMES = {
    "محمد": "mohamed", "أحمد": "ahmed", "احمد": "ahmed", "محمود": "mahmoud",
    "مصطفى": "mostafa", "مصطفي": "mostafa", "علي": "ali", "على": "ali",
    "عمر": "omar", "عمرو": "amr", "يوسف": "youssef", "كريم": "karim",
    "خالد": "khaled", "طارق": "tarek", "حسن": "hassan", "حسين": "hussein",
    "ابراهيم": "ibrahim", "إبراهيم": "ibrahim", "سارة": "sara", "ساره": "sara",
    "مريم": "mariam", "نور": "nour", "فاطمة": "fatma", "فاطمه": "fatma",
    "سلمى": "salma", "سلمي": "salma", "ياسمين": "yasmin", "ندى": "nada",
    "دينا": "dina", "مها": "maha", "منة": "menna", "ريم": "reem", "آية": "aya",
    "ايه": "aya", "هبة": "heba", "هدى": "hoda", "زياد": "ziad", "أدهم": "adham",
    "شريف": "sherif", "رامي": "ramy", "تامر": "tamer", "وليد": "walid",
    "أيمن": "ayman", "هشام": "hesham", "سامح": "sameh", "باسم": "bassem",
    "فادي": "fady", "مينا": "mina", "جورج": "george", "مارينا": "marina",
  };

  function makeUsername(displayName, usedSet) {
    const first = displayName.trim().split(/\s+/)[0] || "";
    let base = COMMON_ARABIC_NAMES[first];
    if (!base) {
      let latin = "";
      for (const ch of first.toLowerCase()) {
        if (/[a-z0-9]/.test(ch)) latin += ch;
        else if (ARABIC_TO_LATIN[ch] !== undefined) latin += ARABIC_TO_LATIN[ch];
      }
      base = latin.replace(/[^a-z0-9]/g, "").slice(0, 12);
      if (base.length < 2) base = "santa";
    }
    for (let i = 0; i < 200; i++) {
      const candidate = `${base}.${secureRandomInt(1000, 9999)}`;
      if (!usedSet.has(candidate)) {
        usedSet.add(candidate);
        return candidate;
      }
    }
    const fallback = `santa.${secureRandomInt(100000, 999999)}`;
    usedSet.add(fallback);
    return fallback;
  }

  function makeFestivePassword() {
    const w = FESTIVE_WORDS[secureRandomInt(0, FESTIVE_WORDS.length)];
    const d = secureRandomInt(10000, 99999);
    return `${w}-${d}`;
  }

  function createSecretSantaMatching(list, preventMutualPairs) {
    const n = list.length;
    if (n < 3) throw new Error("At least 3 participants required.");

    const sattolo = () => {
      const order = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) {
        const j = secureRandomInt(0, i);
        [order[i], order[j]] = [order[j], order[i]];
      }
      const perm = new Array(n);
      for (let i = 0; i < n; i++) perm[order[i]] = order[(i + 1) % n];
      return perm;
    };

    const derangement = () => {
      for (let attempt = 0; attempt < 256; attempt++) {
        const arr = Array.from({ length: n }, (_, i) => i);
        for (let i = n - 1; i > 0; i--) {
          const j = secureRandomInt(0, i + 1);
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        if (arr.every((v, i) => v !== i)) return arr;
      }
      return sattolo();
    };

    const perm = preventMutualPairs ? sattolo() : derangement();

    // Verify mathematical invariants strictly
    const seen = new Set();
    for (let i = 0; i < n; i++) {
      const r = perm[i];
      if (r === i || seen.has(r)) throw new Error("Matching invariant error");
      seen.add(r);
      if (preventMutualPairs && perm[r] === i) throw new Error("Mutual pair invariant error");
    }

    return list.map((giver, i) => ({ giver, recipient: list[perm[i]] }));
  }

  // ============================================================
  // 4. Spreadsheet Parsing & Export (SheetJS)
  // ============================================================
  const NAME_HEADERS = new Set([
    "name", "full name", "fullname", "participant", "person", "employee", "member",
    "الاسم", "الإسم", "اسم", "إسم", "المشارك", "اسم المشارك", "الشخص", "الاسم بالكامل", "اسماء", "الاسماء", "الأسماء",
  ]);
  const NOTE_HEADERS = new Set([
    "note", "notes", "department", "dept", "team", "group", "role", "title", "email", "phone",
    "القسم", "الفريق", "ملاحظة", "ملاحظات", "الإدارة", "الادارة", "المجموعة", "البريد", "الوظيفة",
  ]);
  const WISHLIST_HEADERS = new Set([
    "wishlist", "wish", "wishes", "gift", "gifts", "gift hint", "gift hints", "gift ideas", "hint", "hints",
    "هدية", "هديه", "الهدية", "المفضلة", "المفضله", "تلميحات", "تلميحات الهدية", "تلميحات الهديه", "تلميحات مبدئية", "أفكار الهدية", "رغبات",
  ]);

  function normCell(v) {
    return v === null || v === undefined ? "" : String(v).replace(/\s+/g, " ").trim();
  }

  function parseRowsToParticipants(rows) {
    if (!rows || !rows.length) return { participants: [], duplicatesRemoved: 0 };
    const first = rows[0].map((c) => normCell(c).toLowerCase().replace(/[_-]+/g, " "));
    const dName = first.findIndex((h) => NAME_HEADERS.has(h) || h.includes("الاسم") || h.includes("full name"));
    const dNote = first.findIndex((h) => NOTE_HEADERS.has(h) || h.includes("القسم") || h.includes("ملاحظ") || h.includes("department"));
    const dWish = first.findIndex((h) => WISHLIST_HEADERS.has(h) || h.includes("تلميح") || h.includes("هدي") || h.includes("wish") || h.includes("gift"));

    let nameCol = 0;
    let noteCol = -1;
    let wishCol = -1;
    let startRow = 0;

    if (dName !== -1 || dNote !== -1 || dWish !== -1) {
      nameCol = dName !== -1 ? dName : 0;
      noteCol = dNote;
      wishCol = dWish;
      startRow = 1;
    } else {
      const maxCols = Math.max(...rows.slice(0, 10).map((r) => r.length));
      if (maxCols >= 2) noteCol = 1;
      if (maxCols >= 3) wishCol = 2;
    }

    const seen = new Set();
    const participants = [];
    let duplicatesRemoved = 0;

    for (let i = startRow; i < rows.length; i++) {
      const row = rows[i];
      if (!row || !row.length) continue;
      const displayName = normCell(row[nameCol]);
      if (!displayName) continue;
      const key = displayName.toLowerCase();
      if (seen.has(key)) {
        duplicatesRemoved++;
        continue;
      }
      seen.add(key);
      participants.push({
        displayName: displayName.slice(0, 80),
        note: noteCol >= 0 ? normCell(row[noteCol]).slice(0, 140) : "",
        wishlist: wishCol >= 0 ? normCell(row[wishCol]).slice(0, 400) : "",
      });
    }
    return { participants, duplicatesRemoved };
  }

  function parseWorkbookArrayBuffer(buf) {
    const wb = window.XLSX.read(buf, { type: "array", codepage: 65001 });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", blankrows: false });
    return parseRowsToParticipants(rows);
  }

  function parseCsvText(raw) {
    const clean = raw.replace(/^\uFEFF/, "").trim();
    if (!clean) return { participants: [], duplicatesRemoved: 0 };
    const wb = window.XLSX.read(clean, { type: "string" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", blankrows: false });
    return parseRowsToParticipants(rows);
  }

  function playHolidayChime() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.95);
      });
    } catch {
      // ignore audio blocks
    }
  }

  // ============================================================
  // 5. App State & URL Hash Parsing
  // ============================================================
  const state = {
    lang: localStorage.getItem("ss_lang") === "en" ? "en" : "ar",
    snowEnabled: localStorage.getItem("ss_snow") !== "off",
    view: "login", // "login" | "reveal" | "organizer"
    urlSingleCard: null, // encrypted card from #c=...
    urlGroupVaults: null, // map of uTag -> encrypted card from #g=...
    currentEnvelope: null, // decrypted envelope after login
    participants: [],
    lastDraw: null, // { eventTitle, credentials: [...], groupUrl }
  };

  function getBaseUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function parseUrlInvite() {
    const params = new URLSearchParams(window.location.search);
    const prefilledUser = params.get("u");
    if (prefilledUser) {
      const userInput = document.getElementById("participant-username");
      if (userInput) userInput.value = prefilledUser;
    }

    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const hashParams = new URLSearchParams(hash);
    const singleCard = hashParams.get("c");
    const groupBundle = hashParams.get("g");

    if (singleCard) {
      state.urlSingleCard = singleCard;
    } else if (groupBundle) {
      try {
        const json = JSON.parse(decoder.decode(fromBase64Url(groupBundle)));
        if (json && typeof json === "object") {
          state.urlGroupVaults = json;
        }
      } catch {
        // ignore invalid group hash
      }
    }
  }

  function loadLocalVaults() {
    try {
      const raw = localStorage.getItem(LOCAL_VAULTS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveLocalVaults(newEntries) {
    try {
      const existing = loadLocalVaults();
      const merged = { ...existing, ...newEntries };
      localStorage.setItem(LOCAL_VAULTS_KEY, JSON.stringify(merged));
    } catch {
      // ignore quota errors
    }
  }

  // ============================================================
  // 6. UI Rendering & Localization
  // ============================================================
  function applyLanguage() {
    const t = COPY[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && t[key] !== undefined) {
        el.textContent = t[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && t[key] !== undefined) {
        el.setAttribute("placeholder", t[key]);
      }
    });

    const snowLbl = document.getElementById("snow-btn-label");
    if (snowLbl) snowLbl.textContent = state.snowEnabled ? t.snowOn : t.snowOff;

    updateInviteBanner();
    renderParticipantsTable();
    if (state.lastDraw) renderCredentialsTable();
    if (state.currentEnvelope) renderRevealContent();
  }

  function updateInviteBanner() {
    const t = COPY[state.lang];
    const banner = document.getElementById("invite-loaded-banner");
    const txt = document.getElementById("invite-loaded-text");
    if (!banner || !txt) return;

    if (state.urlSingleCard) {
      banner.classList.remove("hidden");
      txt.textContent = t.inviteLoadedMsg;
    } else if (state.urlGroupVaults) {
      banner.classList.remove("hidden");
      txt.textContent = t.groupLoadedMsg;
    } else {
      banner.classList.add("hidden");
    }
  }

  function setView(view) {
    state.view = view;
    document.getElementById("view-login").classList.toggle("hidden", view !== "login");
    document.getElementById("view-reveal").classList.toggle("hidden", view !== "reveal");
    document.getElementById("view-organizer").classList.toggle("hidden", view !== "organizer");

    document.getElementById("nav-participant-btn").classList.toggle("active", view !== "organizer");
    document.getElementById("nav-organizer-btn").classList.toggle("active", view === "organizer");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderParticipantsTable() {
    const tbody = document.getElementById("participants-tbody");
    const wrap = document.getElementById("participants-table-wrap");
    const countBadge = document.getElementById("participants-count-badge");
    const clearBtn = document.getElementById("clear-list-btn");
    const hint = document.getElementById("min-participants-hint");
    const submitBtn = document.getElementById("run-secret-draw-btn");

    countBadge.textContent = String(state.participants.length);
    submitBtn.disabled = state.participants.length < 3;
    clearBtn.classList.toggle("hidden", state.participants.length === 0);
    wrap.classList.toggle("hidden", state.participants.length === 0);
    hint.classList.toggle("hidden", state.participants.length > 0);

    tbody.innerHTML = "";
    state.participants.forEach((p, idx) => {
      const tr = document.createElement("tr");

      const tdIdx = document.createElement("td");
      tdIdx.style.color = "var(--gold-300)";
      tdIdx.style.width = "44px";
      tdIdx.textContent = String(idx + 1);

      const tdName = document.createElement("td");
      tdName.style.fontWeight = "700";
      tdName.textContent = p.displayName;

      const tdNote = document.createElement("td");
      tdNote.style.color = "var(--ink-light-muted)";
      tdNote.textContent = p.note || "—";

      const tdWish = document.createElement("td");
      tdWish.style.color = "var(--ink-light-muted)";
      tdWish.textContent = p.wishlist || "—";

      const tdAct = document.createElement("td");
      tdAct.style.width = "64px";
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "icon-chip";
      delBtn.style.padding = "5px 9px";
      delBtn.textContent = "✕";
      delBtn.setAttribute("aria-label", `Remove ${p.displayName}`);
      delBtn.addEventListener("click", () => {
        state.participants.splice(idx, 1);
        renderParticipantsTable();
      });
      tdAct.appendChild(delBtn);

      tr.append(tdIdx, tdName, tdNote, tdWish, tdAct);
      tbody.appendChild(tr);
    });
  }

  function buildInviteText(cred) {
    const title = state.lastDraw?.eventTitle || "Secret Santa";
    if (state.lang === "ar") {
      return `🎄 أهلاً يا ${cred.displayName}!\nتمت دعوتك إلى "${title}" (سكرت سنتا) 🎁\n\nافتح ظرفك السري من هنا لتعرف لمن ستشتري الهدية:\n${cred.loginUrl}\n\n👤 اسم المستخدم: ${cred.username}\n🔑 كلمة المرور: ${cred.password}\n\n🤫 لا تشارك الرابط أو بياناتك مع أحد ليبقى السر محفوظاً!`;
    }
    return `🎄 Hi ${cred.displayName}!\nYou're invited to "${title}" Secret Santa 🎁\n\nOpen your sealed envelope here to see who you're gifting:\n${cred.loginUrl}\n\n👤 Username: ${cred.username}\n🔑 Password: ${cred.password}\n\n🤫 Keep your personal link & password private!`;
  }

  function renderCredentialsTable() {
    if (!state.lastDraw) return;
    const t = COPY[state.lang];
    const tbody = document.getElementById("credentials-tbody");
    const groupBox = document.getElementById("group-link-box");

    groupBox.classList.toggle("hidden", !state.lastDraw.groupUrl);
    tbody.innerHTML = "";

    state.lastDraw.credentials.forEach((cred) => {
      const tr = document.createElement("tr");

      const tdName = document.createElement("td");
      const nameDiv = document.createElement("div");
      nameDiv.style.fontWeight = "700";
      nameDiv.textContent = cred.displayName;
      tdName.appendChild(nameDiv);
      if (cred.note) {
        const noteDiv = document.createElement("div");
        noteDiv.style.fontSize = "0.78rem";
        noteDiv.style.color = "var(--ink-light-muted)";
        noteDiv.textContent = cred.note;
        tdName.appendChild(noteDiv);
      }

      const tdUser = document.createElement("td");
      const userSpan = document.createElement("span");
      userSpan.className = "mono-chip";
      userSpan.textContent = cred.username;
      tdUser.appendChild(userSpan);

      const tdPass = document.createElement("td");
      const passSpan = document.createElement("span");
      passSpan.className = "mono-chip";
      passSpan.textContent = cred.password;
      tdPass.appendChild(passSpan);

      const tdShare = document.createElement("td");
      const btnWrap = document.createElement("div");
      btnWrap.style.display = "flex";
      btnWrap.style.gap = "8px";
      btnWrap.style.flexWrap = "wrap";

      const inviteMsg = buildInviteText(cred);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-pine btn-sm";
      copyBtn.textContent = t.copyInviteBtn;
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(inviteMsg);
          copyBtn.textContent = t.copiedLabel;
          setTimeout(() => {
            copyBtn.textContent = COPY[state.lang].copyInviteBtn;
          }, 2000);
        } catch {
          // ignore
        }
      });

      const waLink = document.createElement("a");
      waLink.href = `https://wa.me/?text=${encodeURIComponent(inviteMsg)}`;
      waLink.target = "_blank";
      waLink.rel = "noreferrer";
      waLink.className = "btn btn-gold btn-sm";
      waLink.textContent = t.whatsappBtn;

      btnWrap.append(copyBtn, waLink);
      tdShare.appendChild(btnWrap);

      tr.append(tdName, tdUser, tdPass, tdShare);
      tbody.appendChild(tr);
    });
  }

  function renderRevealContent() {
    const env = state.currentEnvelope;
    if (!env) return;
    const t = COPY[state.lang];

    document.getElementById("reveal-event-title").textContent = env.eventTitle || "Secret Santa";
    document.getElementById("reveal-giver-name").textContent = env.giverName || "";
    document.getElementById("revealed-recipient-name").textContent = env.recipientName || "";

    const noteWrap = document.getElementById("revealed-recipient-note-wrap");
    const noteEl = document.getElementById("revealed-recipient-note");
    if (env.recipientNote) {
      noteEl.textContent = env.recipientNote;
      noteWrap.classList.remove("hidden");
    } else {
      noteWrap.classList.add("hidden");
    }

    document.getElementById("revealed-recipient-wishlist").textContent =
      env.recipientWishlist || t.recipientNoWishlist;

    const metaStrip = document.getElementById("revealed-meta-strip");
    metaStrip.innerHTML = "";
    if (env.budget) {
      const pill = document.createElement("div");
      pill.className = "meta-pill";
      const lbl = document.createElement("span");
      lbl.textContent = `${t.budgetLabel}: `;
      const val = document.createElement("strong");
      val.textContent = env.budget;
      pill.append(lbl, val);
      metaStrip.appendChild(pill);
    }
    if (env.exchangeDate) {
      const pill = document.createElement("div");
      pill.className = "meta-pill";
      const lbl = document.createElement("span");
      lbl.textContent = `${t.exchangeDateLabel}: `;
      const val = document.createElement("strong");
      val.dir = "ltr";
      val.textContent = env.exchangeDate;
      pill.append(lbl, val);
      metaStrip.appendChild(pill);
    }
    metaStrip.classList.toggle("hidden", !metaStrip.childNodes.length);

    const descEl = document.getElementById("revealed-event-desc");
    if (env.description) {
      descEl.textContent = `${t.eventNotesLabel}: ${env.description}`;
      descEl.classList.remove("hidden");
    } else {
      descEl.classList.add("hidden");
    }
  }

  // ============================================================
  // 7. Snowfall Canvas
  // ============================================================
  let snowAnimId = 0;

  function syncSnowCanvas() {
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) return;
    if (snowAnimId) {
      cancelAnimationFrame(snowAnimId);
      snowAnimId = 0;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!state.snowEnabled || reduced) {
      canvas.classList.add("hidden");
      return;
    }
    canvas.classList.remove("hidden");
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(72, Math.max(36, Math.floor(width / 24)));
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.6,
      speedY: 0.35 + Math.random() * 0.85,
      drift: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.22 + Math.random() * 0.5,
    }));

    window.onresize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    let tick = 0;
    const render = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speedY;
        f.x += Math.sin(tick + f.phase) * f.drift * 0.55;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(252, 247, 236, ${f.opacity})`;
        ctx.fill();
      }
      snowAnimId = requestAnimationFrame(render);
    };
    render();
  }

  // ============================================================
  // 8. Event Wiring
  // ============================================================
  function mergeParticipants(incoming, dupCount = 0) {
    const seen = new Set(state.participants.map((p) => p.displayName.toLowerCase()));
    let skipped = dupCount;
    let added = 0;
    for (const item of incoming) {
      const k = item.displayName.toLowerCase();
      if (seen.has(k)) {
        skipped++;
        continue;
      }
      seen.add(k);
      state.participants.push(item);
      added++;
    }
    const infoBanner = document.getElementById("sheet-info-banner");
    const infoText = document.getElementById("sheet-info-text");
    infoText.textContent =
      state.lang === "ar"
        ? `تمت إضافة ${added} اسم إلى القائمة${skipped > 0 ? ` (تم استبعاد ${skipped} مكرر)` : ""}.`
        : `Added ${added} names${skipped > 0 ? ` (${skipped} duplicates skipped)` : ""}.`;
    infoBanner.classList.remove("hidden");
    renderParticipantsTable();
  }

  function showOrgError(msg) {
    const banner = document.getElementById("organizer-error-banner");
    const txt = document.getElementById("organizer-error-text");
    if (!msg) {
      banner.classList.add("hidden");
      return;
    }
    txt.textContent = msg;
    banner.classList.remove("hidden");
  }

  function initEvents() {
    document.getElementById("brand-home-btn").addEventListener("click", () => {
      setView(state.currentEnvelope ? "reveal" : "login");
    });
    document.getElementById("nav-participant-btn").addEventListener("click", () => {
      setView(state.currentEnvelope ? "reveal" : "login");
    });
    document.getElementById("nav-organizer-btn").addEventListener("click", () => {
      setView("organizer");
    });
    document.getElementById("go-to-organizer-btn").addEventListener("click", () => {
      setView("organizer");
    });

    document.getElementById("toggle-lang-btn").addEventListener("click", () => {
      state.lang = state.lang === "ar" ? "en" : "ar";
      try { localStorage.setItem("ss_lang", state.lang); } catch {}
      applyLanguage();
    });

    document.getElementById("toggle-snow-btn").addEventListener("click", () => {
      state.snowEnabled = !state.snowEnabled;
      try { localStorage.setItem("ss_snow", state.snowEnabled ? "on" : "off"); } catch {}
      applyLanguage();
      syncSnowCanvas();
    });

    // Password Eye Toggle
    document.getElementById("toggle-password-visibility").addEventListener("click", () => {
      const input = document.getElementById("participant-password");
      const showIcon = document.getElementById("eye-icon-show");
      const hideIcon = document.getElementById("eye-icon-hide");
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      showIcon.classList.toggle("hidden", !showing);
      hideIcon.classList.toggle("hidden", showing);
    });

    // Participant Login Submit -> Decrypt AES-256-GCM Envelope
    document.getElementById("participant-login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const t = COPY[state.lang];
      const errBanner = document.getElementById("login-error-banner");
      const errText = document.getElementById("login-error-text");
      const submitBtn = document.getElementById("participant-login-submit");
      const submitLbl = document.getElementById("login-submit-label");

      errBanner.classList.add("hidden");
      const username = document.getElementById("participant-username").value.trim().toLowerCase();
      const password = document.getElementById("participant-password").value.trim();

      if (!username || !password) return;

      submitBtn.disabled = true;
      submitLbl.textContent = t.loggingIn;

      try {
        const candidates = [];
        if (state.urlSingleCard) candidates.push(state.urlSingleCard);

        const uTag = await hashUsernameTag(username);
        if (state.urlGroupVaults && state.urlGroupVaults[uTag]) {
          candidates.push(state.urlGroupVaults[uTag]);
        }

        const localVaults = loadLocalVaults();
        if (localVaults[uTag]) {
          candidates.push(localVaults[uTag]);
        }

        let decrypted = null;
        for (const token of candidates) {
          try {
            decrypted = await decryptEnvelope(username, password, token);
            if (decrypted && decrypted.recipientName) break;
          } catch {
            // wrong password or different card
          }
        }

        if (!decrypted) {
          errText.textContent = t.loginError;
          errBanner.classList.remove("hidden");
          return;
        }

        state.currentEnvelope = decrypted;
        renderRevealContent();
        document.getElementById("envelope-sealed").classList.remove("hidden");
        document.getElementById("envelope-revealed").classList.add("hidden");
        document.getElementById("participant-password").value = "";
        setView("reveal");
      } finally {
        submitBtn.disabled = false;
        submitLbl.textContent = COPY[state.lang].loginButton;
      }
    });

    // Wax Seal Open & Hide
    const openEnvelope = () => {
      playHolidayChime();
      document.getElementById("envelope-sealed").classList.add("hidden");
      document.getElementById("envelope-revealed").classList.remove("hidden");
    };
    document.getElementById("break-wax-seal-btn").addEventListener("click", openEnvelope);
    document.getElementById("open-envelope-cta").addEventListener("click", openEnvelope);

    document.getElementById("hide-revealed-name-btn").addEventListener("click", () => {
      document.getElementById("envelope-revealed").classList.add("hidden");
      document.getElementById("envelope-sealed").classList.remove("hidden");
    });

    document.getElementById("participant-logout-btn").addEventListener("click", () => {
      state.currentEnvelope = null;
      setView("login");
    });

    // Organizer: File Dropzone & Upload
    const dropzone = document.getElementById("sheet-dropzone");
    const fileInput = document.getElementById("sheet-file-input");

    const processFile = async (file) => {
      showOrgError(null);
      try {
        const buf = await file.arrayBuffer();
        const res = parseWorkbookArrayBuffer(buf);
        if (!res.participants.length) {
          showOrgError(
            state.lang === "ar"
              ? "لم يتم العثور على أسماء داخل الملف. تأكد أن العمود الأول يحتوي على الأسماء."
              : "No names found in that file."
          );
          return;
        }
        mergeParticipants(res.participants, res.duplicatesRemoved);
      } catch {
        showOrgError(
          state.lang === "ar"
            ? "تعذّر قراءة الملف. يرجى رفع ملف .xlsx أو .xls أو .csv صالح."
            : "Could not parse that spreadsheet file."
        );
      }
    };

    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragging");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragging"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragging");
      if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener("change", (e) => {
      if (e.target.files?.[0]) processFile(e.target.files[0]);
      e.target.value = "";
    });

    // Sample Excel Download
    document.getElementById("download-sample-sheet-btn").addEventListener("click", () => {
      const data =
        state.lang === "ar"
          ? [
              ["الاسم", "القسم", "تلميحات الهدية"],
              ["محمد مندي", "الهندسة", "قهوة مختصة أو مج حراري"],
              ["سارة أحمد", "التصميم", "كتب أو شموع معطرة"],
              ["أحمد طارق", "التسويق", "سماعة أو نوت بوك جلد"],
              ["مريم خالد", "الموارد البشرية", "شوكولاتة دارك أو نباتات مكتبية"],
              ["كريم محمود", "تطوير الأعمال", "شال شتوي أنيق"],
            ]
          : [
              ["Name", "Department", "Wishlist"],
              ["Mohamed Mondy", "Engineering", "Specialty coffee or insulated mug"],
              ["Sara Ahmed", "Design", "Art books or scented candles"],
              ["Ahmed Tarek", "Marketing", "Leather notebook or desk gadget"],
              ["Mariam Khaled", "People Ops", "Dark chocolate or mini succulent"],
              ["Karim Mahmoud", "Growth", "Cozy scarf or board game"],
            ];
      const ws = window.XLSX.utils.aoa_to_sheet(data);
      ws["!cols"] = [{ wch: 22 }, { wch: 18 }, { wch: 36 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, "Secret Santa");
      window.XLSX.writeFile(
        wb,
        state.lang === "ar" ? "secret-santa-sample-ar.xlsx" : "secret-santa-sample.xlsx"
      );
    });

    // Google Sheets Public CSV Import
    document.getElementById("import-google-sheet-btn").addEventListener("click", async () => {
      showOrgError(null);
      const urlInput = document.getElementById("google-sheet-url-input");
      const raw = urlInput.value.trim();
      if (!raw) return;

      let parsed;
      try {
        parsed = new URL(raw);
      } catch {
        showOrgError(state.lang === "ar" ? "الرابط غير صالح." : "Invalid URL.");
        return;
      }

      if (parsed.hostname !== "docs.google.com") {
        showOrgError(
          state.lang === "ar"
            ? "يرجى إدخال رابط Google Sheets صالح (docs.google.com)."
            : "Only docs.google.com links are supported."
        );
        return;
      }

      const match = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      if (!match) {
        showOrgError(state.lang === "ar" ? "لم يتم العثور على معرّف الشيت في الرابط." : "Invalid Google Sheet URL.");
        return;
      }

      const gid = parsed.searchParams.get("gid") || (parsed.hash.match(/gid=(\d+)/)?.[1] ?? "");
      const csvUrl = `https://docs.google.com/spreadsheets/d/${match[1]}/gviz/tq?tqx=out:csv${gid ? `&gid=${encodeURIComponent(gid)}` : ""}`;

      const btn = document.getElementById("import-google-sheet-btn");
      btn.disabled = true;
      btn.textContent = COPY[state.lang].importingGoogle;
      try {
        const res = await fetch(csvUrl);
        if (!res.ok) throw new Error("fetch failed");
        const csvText = await res.text();
        if (csvText.trim().startsWith("<!DOCTYPE html") || csvText.includes("accounts.google.com")) {
          throw new Error("private");
        }
        const parsedRes = parseCsvText(csvText);
        if (!parsedRes.participants.length) throw new Error("empty");
        mergeParticipants(parsedRes.participants, parsedRes.duplicatesRemoved);
        urlInput.value = "";
      } catch {
        showOrgError(
          state.lang === "ar"
            ? "تعذّر استيراد الشيت. تأكد أن صلاحية المشاركة 'أي شخص لديه الرابط'، أو حمّله كملف Excel/CSV وارفعه مباشرة."
            : "Could not import that Google Sheet. Make sure link sharing is public, or download as Excel/CSV and upload it."
        );
      } finally {
        btn.disabled = false;
        btn.textContent = COPY[state.lang].importGoogleBtn;
      }
    });

    // Manual Paste & Quick Add
    document.getElementById("add-manual-names-btn").addEventListener("click", () => {
      showOrgError(null);
      const ta = document.getElementById("manual-names-textarea");
      const res = parseCsvText(ta.value);
      if (res.participants.length) {
        mergeParticipants(res.participants, res.duplicatesRemoved);
        ta.value = "";
      }
    });

    const addSingle = () => {
      const nameEl = document.getElementById("quick-add-name");
      const noteEl = document.getElementById("quick-add-note");
      const clean = nameEl.value.trim();
      if (!clean) return;
      mergeParticipants([{ displayName: clean, note: noteEl.value.trim(), wishlist: "" }]);
      nameEl.value = "";
      noteEl.value = "";
    };
    document.getElementById("quick-add-btn").addEventListener("click", addSingle);
    document.getElementById("quick-add-name").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addSingle();
      }
    });

    document.getElementById("clear-list-btn").addEventListener("click", () => {
      state.participants = [];
      renderParticipantsTable();
    });

    // Run Secret Draw & Encrypt Every Participant's Vault
    document.getElementById("organizer-create-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      showOrgError(null);
      if (state.participants.length < 3) {
        showOrgError(COPY[state.lang].minParticipantsHint);
        return;
      }

      const submitBtn = document.getElementById("run-secret-draw-btn");
      const submitLbl = document.getElementById("run-draw-label");
      submitBtn.disabled = true;
      submitLbl.textContent = COPY[state.lang].runningDraw;

      try {
        const eventTitle =
          document.getElementById("event-title-input").value.trim() ||
          (state.lang === "ar" ? "سكرت سنتا الكريسمس" : "Christmas Secret Santa");
        const budget = document.getElementById("event-budget-input").value.trim();
        const exchangeDate = document.getElementById("event-date-input").value.trim();
        const description = document.getElementById("event-desc-input").value.trim();
        const preventMutual = document.getElementById("prevent-mutual-checkbox").checked;

        const usedUsernames = new Set();
        const enriched = state.participants.map((p) => ({
          ...p,
          username: makeUsername(p.displayName, usedUsernames),
          password: makeFestivePassword(),
        }));

        const pairs = createSecretSantaMatching(enriched, preventMutual);

        const baseUrl = getBaseUrl();
        const groupMap = {};
        const credentials = [];

        for (const { giver, recipient } of pairs) {
          const payload = {
            eventTitle,
            budget,
            exchangeDate,
            description,
            giverName: giver.displayName,
            recipientName: recipient.displayName,
            recipientNote: recipient.note,
            recipientWishlist: recipient.wishlist,
          };
          const encryptedCard = await encryptEnvelope(giver.username, giver.password, payload);
          const uTag = await hashUsernameTag(giver.username);
          groupMap[uTag] = encryptedCard;

          credentials.push({
            displayName: giver.displayName,
            note: giver.note,
            username: giver.username,
            password: giver.password,
            loginUrl: `${baseUrl}?u=${encodeURIComponent(giver.username)}#c=${encryptedCard}`,
          });
        }

        // Save ONLY encrypted blobs locally so the organizer can test logging in on the same device
        saveLocalVaults(groupMap);

        let groupUrl = null;
        if (credentials.length <= 35) {
          const encodedGroup = toBase64Url(encoder.encode(JSON.stringify(groupMap)));
          if (encodedGroup.length < 14000) {
            groupUrl = `${baseUrl}#g=${encodedGroup}`;
          }
        }

        state.lastDraw = { eventTitle, credentials, groupUrl };
        renderCredentialsTable();

        document.getElementById("organizer-create-form").classList.add("hidden");
        document.getElementById("organizer-results-panel").classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        showOrgError(err?.message || "Failed to generate draw.");
      } finally {
        submitBtn.disabled = state.participants.length < 3;
        submitLbl.textContent = COPY[state.lang].runDrawBtn;
      }
    });

    // Copy Shared Group Link
    document.getElementById("copy-group-link-btn").addEventListener("click", async () => {
      if (!state.lastDraw?.groupUrl) return;
      const btn = document.getElementById("copy-group-link-btn");
      try {
        await navigator.clipboard.writeText(state.lastDraw.groupUrl);
        btn.textContent = COPY[state.lang].copiedLabel;
        setTimeout(() => {
          btn.textContent = COPY[state.lang].copyGroupLinkBtn;
        }, 2000);
      } catch {}
    });

    // Export Credentials Excel
    document.getElementById("download-creds-excel-btn").addEventListener("click", () => {
      if (!state.lastDraw) return;
      const header =
        state.lang === "ar"
          ? ["الاسم", "القسم / ملاحظة", "اسم المستخدم", "كلمة المرور", "رابط الدخول المشفّر"]
          : ["Name", "Department / Note", "Username", "Password", "Encrypted Login Link"];
      const aoa = [
        header,
        ...state.lastDraw.credentials.map((c) => [
          c.displayName,
          c.note,
          c.username,
          c.password,
          c.loginUrl,
        ]),
      ];
      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = [{ wch: 22 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 52 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, "Credentials");
      window.XLSX.writeFile(wb, "secret-santa-credentials.xlsx");
    });

    // Export Credentials CSV (UTF-8 BOM)
    document.getElementById("download-creds-csv-btn").addEventListener("click", () => {
      if (!state.lastDraw) return;
      const header =
        state.lang === "ar"
          ? ["الاسم", "القسم", "اسم المستخدم", "كلمة المرور", "رابط الدخول المشفّر"]
          : ["Name", "Note", "Username", "Password", "Encrypted Login Link"];
      const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
      const lines = [
        header.map(esc).join(","),
        ...state.lastDraw.credentials.map((c) =>
          [c.displayName, c.note, c.username, c.password, c.loginUrl].map(esc).join(",")
        ),
      ];
      const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "secret-santa-credentials.csv";
      a.click();
      URL.revokeObjectURL(url);
    });

    // Reset Organizer for Another Draw
    document.getElementById("start-another-draw-btn").addEventListener("click", () => {
      state.lastDraw = null;
      state.participants = [];
      document.getElementById("event-title-input").value = "";
      document.getElementById("sheet-info-banner").classList.add("hidden");
      renderParticipantsTable();
      document.getElementById("organizer-results-panel").classList.add("hidden");
      document.getElementById("organizer-create-form").classList.remove("hidden");
    });
  }

  // Bootstrap
  parseUrlInvite();
  initEvents();
  applyLanguage();
  syncSnowCanvas();
})();
