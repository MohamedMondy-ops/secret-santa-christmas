(() => {
  "use strict";

  const LOCAL_VAULTS_KEY = "ss_pages_encrypted_vaults_v1";
  const LOCAL_DRAFT_PARTICIPANTS_KEY = "ss_pages_draft_participants_v2";

  // ============================================================
  // 1. Bilingual AR/EN Copy (Clean, No Wishlists, Only Sheet & Form)
  // ============================================================
  const COPY = {
    ar: {
      brandTitle: "سكرت سنتا",
      brandSub: "هدية الكريسمس السرية",
      navParticipant: "دخول المشاركين",
      navForm: "فورم التسجيل",
      navAdmin: "لوحة الأدمن",
      snowOn: "إيقاف الثلج",
      snowOff: "تشغيل الثلج",
      langToggle: "EN",
      heroTitle: "اخربش كارت الكريسمس واعرف هديتك لمين!",
      heroSubtitle:
        "سجّل دخولك باسم المستخدم وكلمة المرور التي وصلك بها الأدمن واخربش كارت السكرت سنتا لتعرف من ستسعده بهديتك هذا العام — سرّك محفوظ تماماً ولا أحد يعرف من يحضر له هديته.",
      privacyGuaranteeTitle: "خصوصية تامة ١٠٠٪",
      privacyGuaranteeBody:
        "كارت كل شخص مشفّر بكلمة مروره الخاصة — ولا أحد يعرف من سيشتري له هديته!",
      loginCardTitle: "دخول كارت السكرت سنتا",
      loginCardSubtitle: "أدخل اسم المستخدم وكلمة المرور لتخربش كارتك",
      inviteLoadedMsg: "كارتك جاهز! أدخل اسم المستخدم وكلمة المرور لتبدأ الخربشة.",
      groupLoadedMsg: "تم تحميل سحب المجموعة! أدخل اسم المستخدم وكلمة المرور الخاصة بك.",
      usernameLabel: "اسم المستخدم",
      usernamePlaceholder: "مثال: sara.4821",
      passwordLabel: "كلمة المرور",
      passwordPlaceholder: "مثال: Holly-48291",
      loginButton: "دخول إلى كارت الخربشة",
      loggingIn: "جاري تجهيز كارتك...",
      loginError:
        "اسم المستخدم أو كلمة المرور غير صحيحة، أو افتح رابط الدعوة الخاص بك أولاً.",
      organizerHint: "هل أنت الأدمن أو تريد تسجيل اسمك في الفورم؟",
      goToFormLink: "سجّل في الفورم",
      organizerLink: "لوحة الأدمن (رفع الشيت)",
      // Scratch Card
      welcomeGreeting: "أهلاً بك يا",
      logoutBtn: "خروج",
      buyingGiftFor: "أنت السكرت سنتا لـ",
      budgetLabel: "الميزانية",
      exchangeDateLabel: "موعد الهدايا",
      eventNotesLabel: "رسالة",
      scratchInstruction: "اخربش الكارت الذهبي بإصبعك أو بالماوس لتعرف مين معاك!",
      scratchDoneMsg: "مفاجأة سعيدة! 🎄 تم كشف اسم صاحب هديتك.",
      scratchFoilTitle: "اخربش هنا",
      scratchFoilSub: "لمعرفة هتجيـب هدية لمين 🎄",
      recoverScratchBtn: "إعادة تغطية الكارت",
      // Registration Form (No Wishlist)
      regFormTitle: "فورم التسجيل في السكرت سنتا",
      regFormSubtitle: "سجّل اسمك لتدخل قرعة هدايا الكريسمس السرية.",
      registeredSoFarLabel: "المسجّلون حالياً:",
      regCardTitle: "بطاقة اشتراك سكرت سنتا",
      regCardSubtitle: "أدخل بياناتك ليتم إضافتك في السحب",
      regNameLabel: "الاسم بالكامل *",
      regNamePlaceholder: "مثال: سارة أحمد",
      regDeptLabel: "القسم / الفريق (اختياري)",
      regDeptPlaceholder: "مثال: التصميم / التسويق",
      regPhoneLabel: "رقم الواتساب (اختياري)",
      regPhonePlaceholder: "مثال: 01012345678",
      regSubmitBtn: "تسجيل في قرعة السكرت سنتا 🎄",
      regDuplicateErr: "هذا الاسم مسجّل بالفعل في القائمة! أضف اسم الأب أو اللقب للتمييز.",
      regSendToAdminWaBtn: "إرسال بيانات تسجيلي للأدمن على واتساب",
      regAddAnotherBtn: "تسجيل شخص آخر",
      regGoToAdminBtn: "الانتقال إلى لوحة الأدمن",
      // Admin Panel (Sheet & Form ONLY + Pairing Sidebar)
      orgTitle: "لوحة الأدمن — إدارة المشاركين والتوزيع",
      orgSubtitle:
        "ارفع شيت Excel / CSV أو سجّل المشاركين عبر الفورم، ويمكنك من اللوحة الجانبية اختيار أو تعديل مين مع مين في أي وقت قبل أو بعد إجراء السحب.",
      storagePages: "لوحة الأدمن • تحكم كامل",
      uploadSectionTitle: "1. إضافة المشاركين (الشيت أو الفورم)",
      downloadSampleBtn: "تحميل شيت Excel تجريبي",
      modeExcelTab: "رفع شيت Excel / CSV",
      modeFormTab: "فورم التسجيل",
      dropzoneTitle: "اسحب ملف Excel أو CSV هنا، أو اضغط للاختيار",
      dropzoneSub: "يدعم .xlsx و .xls و .csv (الاسم، القسم، واتساب)",
      adminFormTitle: "استقبال المشاركين عبر فورم التسجيل",
      adminFormDesc:
        "افتح صفحة الفورم المباشرة ليسجّل كل مشارك اسمه بنفسه، أو أضف المشاركين من الفورم السريع أدناه.",
      adminWaPlaceholder: "رقم واتساب الأدمن (اختياري، مثال: 01012345678)",
      copyFormLinkBtn: "نسخ رابط الفورم",
      openFormNowBtn: "فتح الفورم الآن",
      inlineFormHeading: "إضافة مشارك من الفورم السريع:",
      inlineFormAddBtn: "+ إضافة للقائمة",
      participantsPreviewTitle: "المشاركون الجاهزون للسحب",
      exportParticipantsExcelBtn: "تصدير كـ Excel",
      clearListBtn: "مسح القائمة",
      minParticipantsHint: "يلزم 3 مشاركين على الأقل لإجراء القرعة.",
      colName: "الاسم",
      colNote: "القسم",
      colPhone: "واتساب",
      colAction: "حذف",
      colShare: "إرسال الدعوة",
      settingsSectionTitle: "2. تفاصيل الاحتفال وإطلاق القرعة",
      eventTitleLabel: "اسم الاحتفال / الفريق",
      eventTitlePlaceholder: "مثال: سكرت سنتا كريسمس 2026",
      budgetInputLabel: "ميزانية الهدية (اختياري)",
      budgetInputPlaceholder: "مثال: 300 جنيه",
      dateInputLabel: "موعد تسليم الهدايا (اختياري)",
      eventDescLabel: "رسالة ترحيبية (اختياري)",
      eventDescPlaceholder: "مثال: كل عام وأنتم بخير!",
      preventMutualLabel: "منع التبادل المتبادل (ألا يشتري شخصان لبعضهما البعض A ↔ B)",
      runDrawBtn: "إجراء القرعة وتوليد الحسابات",
      runningDraw: "جاري تجهيز كروت الخربشة...",
      drawSuccessTitle: "تمت القرعة وتجهيز كروت الخربشة!",
      drawSuccessSub:
        "احفظ ملف الحسابات أو أرسل لكل مشارك رسالته على واتساب. ويمكنك تعديل مين مع مين في أي وقت من اللوحة الجانبية وتحديث الروابط فوراً.",
      pairingsUpdatedToast: "تم حفظ تعديلات التوزيع وتحديث جميع الروابط وملفات التحميل بنجاح!",
      groupLinkTitle: "رابط واحد مشترك للمجموعة كلها (اختياري)",
      groupLinkSub:
        "أرسل هذا الرابط في الجروب، ثم أرسل لكل شخص اسم المستخدم وكلمة المرور الخاصة به.",
      copyGroupLinkBtn: "نسخ الرابط المشترك",
      downloadExcelCreds: "تحميل ملف Excel بالحسابات",
      downloadCsvCreds: "تحميل CSV",
      startAnotherDraw: "إنشاء سحب جديد",
      copyInviteBtn: "نسخ الدعوة",
      copiedLabel: "تم النسخ!",
      whatsappBtn: "واتساب",
      // Admin Side Panel (Manual Pairing)
      sidebarPairingTitle: "تخصيص وتعديل مين مع مين",
      sidebarPairingSub:
        'اتركه "عشوائي" للتوزيع التلقائي، أو اختر يدوياً من سيشتري هدية لمن — ويمكنك تعديل أي شخص حتى بعد السحب.',
      sidebarPairingLiveSub:
        "التوزيع الحالي للسحب — يمكنك تغيير أي شخص مع أي شخص آخر ثم اضغط حفظ لتحديث الروابط فوراً.",
      sidebarShuffleBtn: "توزيع عشوائي للمعاينة",
      sidebarResetBtn: "تصفير",
      sidebarEmptyHint:
        "أضف 3 مشاركين على الأقل من الشيت أو الفورم ليظهروا هنا وتتحكم في توزيعهم.",
      sidebarRandomOption: "🎲 عشوائي (تلقائي)",
      sidebarPinnedBadge: "مثبّت",
      sidebarRandomBadge: "عشوائي",
      sidebarLiveBadge: "حالي",
      sidebarGivesTo: "يشتري هدية لـ:",
      sidebarSaveLiveBtn: "حفظ التعديلات وتحديث الروابط",
      sidebarDuplicateErr: "لا يمكن اختيار نفس الشخص لأكثر من مُهدي واحد!",
      sidebarUnsolvableErr:
        "التخصيص الحالي يترك شخصاً واحداً متبقياً على نفسه — عدّل أحد الاختيارات المثبتة.",
    },
    en: {
      brandTitle: "Secret Santa",
      brandSub: "Christmas Gift Exchange",
      navParticipant: "Participant Login",
      navForm: "Registration Form",
      navAdmin: "Admin Panel",
      snowOn: "Pause Snow",
      snowOff: "Let It Snow",
      langToggle: "عربي",
      heroTitle: "Scratch your Christmas card to see your match!",
      heroSubtitle:
        "Sign in with your username and password from the admin and scratch the gold-foil card to discover who you are gifting — 100% private so nobody knows who has them.",
      privacyGuaranteeTitle: "100% Sealed Privacy",
      privacyGuaranteeBody:
        "Each card is encrypted with its own password — nobody knows who is buying them a gift.",
      loginCardTitle: "Open Your Scratch Card",
      loginCardSubtitle: "Enter your username and password to scratch & reveal",
      inviteLoadedMsg: "Your scratch card is ready! Enter your username and password.",
      groupLoadedMsg: "Group draw loaded! Enter your personal username and password.",
      usernameLabel: "Username",
      usernamePlaceholder: "e.g. sara.4821",
      passwordLabel: "Password",
      passwordPlaceholder: "e.g. Holly-48291",
      loginButton: "Enter Scratch Card",
      loggingIn: "Preparing your card...",
      loginError:
        "Invalid username or password, or please open your personal invite link first.",
      organizerHint: "Are you the admin, or signing up via the form?",
      goToFormLink: "Register via Form",
      organizerLink: "Admin Panel (Sheet Upload)",
      // Scratch Card
      welcomeGreeting: "Welcome,",
      logoutBtn: "Sign Out",
      buyingGiftFor: "You are the Secret Santa for",
      budgetLabel: "Budget",
      exchangeDateLabel: "Exchange Date",
      eventNotesLabel: "Note",
      scratchInstruction: "Scratch the golden foil with your finger or mouse to reveal your match!",
      scratchDoneMsg: "Merry Christmas! 🎄 Your Secret Santa match is revealed.",
      scratchFoilTitle: "SCRATCH HERE",
      scratchFoilSub: "to reveal your Secret Santa match 🎄",
      recoverScratchBtn: "Cover Card Again",
      // Registration Form
      regFormTitle: "Secret Santa Registration Form",
      regFormSubtitle: "Enter your name to join the Christmas Secret Santa draw.",
      registeredSoFarLabel: "Registered so far:",
      regCardTitle: "Join Secret Santa",
      regCardSubtitle: "Fill out your info to be included in the draw",
      regNameLabel: "Full Name *",
      regNamePlaceholder: "e.g. Sara Ahmed",
      regDeptLabel: "Department / Team (optional)",
      regDeptPlaceholder: "e.g. Design / Marketing",
      regPhoneLabel: "WhatsApp (optional)",
      regPhonePlaceholder: "e.g. 01012345678",
      regSubmitBtn: "Register for Secret Santa 🎄",
      regDuplicateErr: "This name is already registered! Add a last name to distinguish.",
      regSendToAdminWaBtn: "Send My Registration to Admin on WhatsApp",
      regAddAnotherBtn: "Register Another Person",
      regGoToAdminBtn: "Go to Admin Panel",
      // Admin Panel
      orgTitle: "Admin Panel — Participants & Pairing Control",
      orgSubtitle:
        "Upload an Excel/CSV sheet or register participants via the Form. Use the side panel to choose or edit who is paired with whom before or after the draw.",
      storagePages: "Admin Panel • Full Control",
      uploadSectionTitle: "1. Add Participants (Sheet or Form)",
      downloadSampleBtn: "Download Sample Excel Sheet",
      modeExcelTab: "Upload Excel / CSV",
      modeFormTab: "Registration Form",
      dropzoneTitle: "Drop an Excel or CSV file here, or click to browse",
      dropzoneSub: "Supports .xlsx, .xls, and .csv (Name, Dept, WhatsApp)",
      adminFormTitle: "Collect Sign-Ups via Registration Form",
      adminFormDesc:
        "Open the Form directly for sign-ups, or add participants right here using the quick form.",
      adminWaPlaceholder: "Admin WhatsApp number (optional, e.g. 01012345678)",
      copyFormLinkBtn: "Copy Form Link",
      openFormNowBtn: "Open Form Now",
      inlineFormHeading: "Quick Add via Form:",
      inlineFormAddBtn: "+ Add to List",
      participantsPreviewTitle: "Participants Ready for the Draw",
      exportParticipantsExcelBtn: "Export Excel",
      clearListBtn: "Clear List",
      minParticipantsHint: "At least 3 participants are required.",
      colName: "Name",
      colNote: "Department",
      colPhone: "WhatsApp",
      colAction: "Remove",
      colShare: "Share Invite",
      settingsSectionTitle: "2. Event Settings & Launch",
      eventTitleLabel: "Event / Team Name",
      eventTitlePlaceholder: "e.g. Christmas Exchange 2026",
      budgetInputLabel: "Gift Budget (optional)",
      budgetInputPlaceholder: "e.g. $25 / 300 EGP",
      dateInputLabel: "Exchange Date (optional)",
      eventDescLabel: "Welcome Note (optional)",
      eventDescPlaceholder: "e.g. Merry Christmas!",
      preventMutualLabel: "Prevent mutual pairs (no two people draw each other A ↔ B)",
      runDrawBtn: "Run Draw & Generate Scratch Cards",
      runningDraw: "Encrypting scratch cards...",
      drawSuccessTitle: "Scratch Cards Are Ready!",
      drawSuccessSub:
        "Download the credentials file or share via WhatsApp. You can still edit any pairing in the side panel and update all links instantly.",
      pairingsUpdatedToast: "Pairing changes saved and all invite links updated!",
      groupLinkTitle: "Single Shared Group Link (Optional)",
      groupLinkSub:
        "Drop this one link in your group chat, then DM each person their username & password.",
      copyGroupLinkBtn: "Copy Shared Link",
      downloadExcelCreds: "Download Excel Credentials",
      downloadCsvCreds: "Download CSV",
      startAnotherDraw: "Create Another Draw",
      copyInviteBtn: "Copy Invite",
      copiedLabel: "Copied!",
      whatsappBtn: "WhatsApp",
      // Sidebar
      sidebarPairingTitle: "Choose & Edit Who Gets Whom",
      sidebarPairingSub:
        'Leave on "Random" for automatic matching, or manually pick specific pairs — you can also edit pairings after the draw.',
      sidebarPairingLiveSub:
        "Live draw pairings — swap or adjust any person, then click Save to refresh the encrypted invite links.",
      sidebarShuffleBtn: "Preview Random Mix",
      sidebarResetBtn: "Reset",
      sidebarEmptyHint:
        "Add at least 3 participants via Sheet or Form to control pairings here.",
      sidebarRandomOption: "🎲 Random (Auto)",
      sidebarPinnedBadge: "Pinned",
      sidebarRandomBadge: "Random",
      sidebarLiveBadge: "Active",
      sidebarGivesTo: "Gifts to:",
      sidebarSaveLiveBtn: "Save Changes & Update Links",
      sidebarDuplicateErr: "The same recipient cannot be assigned to two givers!",
      sidebarUnsolvableErr:
        "Current manual picks leave one participant matched with themselves — adjust one pick.",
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
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(str) {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    const bin = atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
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
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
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
    const cipherBuf = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      encoder.encode(JSON.stringify(payloadObj))
    );
    const cipherBytes = new Uint8Array(cipherBuf);
    const combined = new Uint8Array(28 + cipherBytes.length);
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

  function normalizeWhatsAppPhone(raw) {
    if (!raw) return "";
    let digits = String(raw).replace(/[^\d+]/g, "");
    if (digits.startsWith("+")) digits = digits.slice(1);
    if (digits.startsWith("00")) digits = digits.slice(2);
    if (/^01[0125]\d{8}$/.test(digits)) digits = "2" + digits;
    return digits.length >= 10 ? digits : "";
  }

  function buildWhatsAppUrl(phone, text) {
    const normalized = normalizeWhatsAppPhone(phone);
    const base = normalized ? `https://wa.me/${normalized}` : "https://wa.me/";
    return `${base}?text=${encodeURIComponent(text)}`;
  }

  // ============================================================
  // 3. Credentials & Constrained Secret Santa Matching Solver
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

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = secureRandomInt(0, i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * Solves a valid Secret Santa bijection respecting Admin's manually pinned pairs.
   * pinnedMap: Record<giverIndex, recipientIndex>
   * Returns perm: number[] where perm[giverIdx] = recipientIdx.
   */
  function solveConstrainedMatching(n, pinnedMap, preventMutualPairs) {
    if (n < 3) throw new Error("At least 3 participants required.");

    const perm = new Array(n).fill(-1);
    const usedRecipients = new Set();

    for (const [gKey, rVal] of Object.entries(pinnedMap || {})) {
      const g = Number(gKey);
      const r = Number(rVal);
      if (!Number.isInteger(g) || !Number.isInteger(r) || g < 0 || g >= n || r < 0 || r >= n) {
        continue;
      }
      if (g === r) {
        throw new Error(COPY[state.lang].sidebarUnsolvableErr);
      }
      if (usedRecipients.has(r)) {
        throw new Error(COPY[state.lang].sidebarDuplicateErr);
      }
      perm[g] = r;
      usedRecipients.add(r);
    }

    const freeGivers = [];
    const freeRecipients = [];
    for (let i = 0; i < n; i++) {
      if (perm[i] === -1) freeGivers.push(i);
      if (!usedRecipients.has(i)) freeRecipients.push(i);
    }

    if (freeGivers.length === 0) {
      return perm;
    }

    // Special check: 1 free giver and 1 free recipient who are the same person
    if (freeGivers.length === 1 && freeGivers[0] === freeRecipients[0]) {
      throw new Error(COPY[state.lang].sidebarUnsolvableErr);
    }

    // If no pins at all and preventMutualPairs is enabled, use crisp Sattolo single cycle
    if (freeGivers.length === n && preventMutualPairs) {
      const order = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) {
        const j = secureRandomInt(0, i);
        [order[i], order[j]] = [order[j], order[i]];
      }
      for (let i = 0; i < n; i++) perm[order[i]] = order[(i + 1) % n];
      return perm;
    }

    const checkNoMutual = (candidatePerm) => {
      for (let i = 0; i < n; i++) {
        // Only enforce no-mutual on non-pinned pairs (respect Admin's explicit manual pins!)
        const isPinned = pinnedMap && pinnedMap[i] !== undefined;
        const r = candidatePerm[i];
        const partnerPinned = pinnedMap && pinnedMap[r] !== undefined;
        if (!isPinned && !partnerPinned && candidatePerm[r] === i) {
          return false;
        }
      }
      return true;
    };

    // Fast randomized attempts respecting no-self-match + optional no-mutual
    const maxAttempts = 500;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const shuffled = shuffleArray(freeRecipients);
      let ok = true;
      for (let k = 0; k < freeGivers.length; k++) {
        if (freeGivers[k] === shuffled[k]) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;

      const candidate = perm.slice();
      for (let k = 0; k < freeGivers.length; k++) {
        candidate[freeGivers[k]] = shuffled[k];
      }
      if (preventMutualPairs && attempt < 350 && !checkNoMutual(candidate)) {
        continue;
      }
      return candidate;
    }

    // Deterministic randomized backtracking fallback (guaranteed to find solution if one exists)
    const remainingSet = new Set(freeRecipients);
    const orderedGivers = freeGivers.slice().sort((a, b) => {
      const aSelf = remainingSet.has(a) ? 0 : 1;
      const bSelf = remainingSet.has(b) ? 0 : 1;
      return aSelf - bSelf;
    });

    const candidate = perm.slice();
    const used = new Set(usedRecipients);

    function backtrack(idx) {
      if (idx === orderedGivers.length) return true;
      const g = orderedGivers[idx];
      const choices = shuffleArray(freeRecipients.filter((r) => !used.has(r) && r !== g));
      for (const r of choices) {
        candidate[g] = r;
        used.add(r);
        if (backtrack(idx + 1)) return true;
        used.delete(r);
        candidate[g] = -1;
      }
      return false;
    }

    if (backtrack(0)) {
      return candidate;
    }

    throw new Error(COPY[state.lang].sidebarUnsolvableErr);
  }

  // ============================================================
  // 4. Spreadsheet Parsing (No Wishlist Column)
  // ============================================================
  const NAME_HEADERS = new Set([
    "name", "full name", "fullname", "participant", "person", "employee", "member",
    "الاسم", "الإسم", "اسم", "إسم", "المشارك", "اسم المشارك", "الشخص", "الاسم بالكامل", "اسماء", "الاسماء", "الأسماء",
  ]);
  const NOTE_HEADERS = new Set([
    "note", "notes", "department", "dept", "team", "group", "role", "title", "email",
    "القسم", "الفريق", "ملاحظة", "ملاحظات", "الإدارة", "الادارة", "المجموعة", "البريد", "الوظيفة",
  ]);
  const PHONE_HEADERS = new Set([
    "phone", "mobile", "whatsapp", "tel", "number", "contact",
    "موبايل", "الموبايل", "هاتف", "الهاتف", "واتساب", "رقم", "رقم الهاتف", "رقم الموبايل", "رقم الواتساب",
  ]);

  function normCell(v) {
    return v === null || v === undefined ? "" : String(v).replace(/\s+/g, " ").trim();
  }

  function looksLikePhone(str) {
    return /^\+?[\d\s\-()]{8,18}$/.test(str.trim());
  }

  function parseRowsToParticipants(rows) {
    if (!rows || !rows.length) return { participants: [], duplicatesRemoved: 0 };
    const first = rows[0].map((c) => normCell(c).toLowerCase().replace(/[_-]+/g, " "));
    const dName = first.findIndex((h) => NAME_HEADERS.has(h) || h.includes("الاسم") || h.includes("full name"));
    const dNote = first.findIndex((h) => NOTE_HEADERS.has(h) || h.includes("القسم") || h.includes("ملاحظ") || h.includes("department"));
    const dPhone = first.findIndex((h) => PHONE_HEADERS.has(h) || h.includes("واتساب") || h.includes("موبايل") || h.includes("phone") || h.includes("whatsapp"));

    let nameCol = 0;
    let noteCol = -1;
    let phoneCol = -1;
    let startRow = 0;

    if (dName !== -1 || dNote !== -1 || dPhone !== -1) {
      nameCol = dName !== -1 ? dName : 0;
      noteCol = dNote;
      phoneCol = dPhone;
      startRow = 1;
    } else {
      const maxCols = Math.max(...rows.slice(0, 10).map((r) => r.length));
      if (maxCols >= 3) {
        noteCol = 1;
        phoneCol = 2;
      } else if (maxCols === 2) {
        const sampleCol1 = rows.slice(0, 5).map((r) => normCell(r[1])).filter(Boolean);
        if (sampleCol1.length && sampleCol1.every(looksLikePhone)) {
          phoneCol = 1;
        } else {
          noteCol = 1;
        }
      }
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
        phone: phoneCol >= 0 ? normCell(row[phoneCol]).slice(0, 30) : "",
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
    } catch {}
  }

  // ============================================================
  // 5. Interactive Christmas Gold-Foil Scratch Card Controller
  // ============================================================
  const scratchState = {
    isDrawing: false,
    isCleared: false,
    lastX: 0,
    lastY: 0,
    strokeCount: 0,
  };

  function paintScratchFoil() {
    const canvas = document.getElementById("scratch-canvas");
    const container = document.getElementById("scratch-card-inner");
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(360, Math.round(rect.height));

    canvas.width = w;
    canvas.height = h;
    canvas.classList.remove("cleared");
    scratchState.isDrawing = false;
    scratchState.isCleared = false;
    scratchState.strokeCount = 0;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.globalCompositeOperation = "source-over";

    // Rich metallic gold & crimson Christmas foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#d7ab54");
    grad.addColorStop(0.32, "#f2d68d");
    grad.addColorStop(0.58, "#c29138");
    grad.addColorStop(0.84, "#e8c46e");
    grad.addColorStop(1, "#a67827");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle festive diagonal shimmer stripes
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

    // Inner decorative crimson & gold holiday border
    ctx.strokeStyle = "rgba(127, 20, 36, 0.42)";
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    ctx.strokeStyle = "rgba(255, 250, 232, 0.5)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.setLineDash([]);

    // Decorative stars / snowflakes on foil
    ctx.fillStyle = "rgba(127, 20, 36, 0.28)";
    const stars = [
      [58, 60], [w - 58, 60], [58, h - 60], [w - 58, h - 60],
      [w * 0.25, 76], [w * 0.75, 76], [w * 0.25, h - 76], [w * 0.75, h - 76],
    ];
    ctx.font = "20px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    stars.forEach(([sx, sy]) => ctx.fillText("✦", sx, sy));

    // Center crimson medallion badge on foil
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
    ctx.fillText("🎁", cx, cy + 2);

    // Foil text prompts
    const t = COPY[state.lang];
    ctx.fillStyle = "#3f1c0b";
    ctx.font = `700 30px ${state.lang === "ar" ? "Cairo, sans-serif" : "'Playfair Display', serif"}`;
    ctx.fillText(t.scratchFoilTitle, cx, h / 2 + 28);

    ctx.fillStyle = "#5c2b12";
    ctx.font = `600 16px ${state.lang === "ar" ? "Cairo, sans-serif" : "'Plus Jakarta Sans', sans-serif"}`;
    ctx.fillText(t.scratchFoilSub, cx, h / 2 + 64);

    // Reset status bar
    document.getElementById("scratch-percent-label").textContent = "0%";
    document.getElementById("scratch-status-text").textContent = t.scratchInstruction;
    document.getElementById("reset-scratch-btn").classList.add("hidden");
  }

  function computeScratchedPercent(canvas) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const { width, height } = canvas;
    if (!width || !height) return 0;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    // Sample every 12th pixel for instant performance on mobile & desktop
    const stride = 4 * 12;
    for (let i = 3; i < data.length; i += stride) {
      total++;
      if (data[i] < 40) cleared++;
    }
    return total ? Math.round((cleared / total) * 100) : 0;
  }

  function initScratchCanvasEvents() {
    const canvas = document.getElementById("scratch-canvas");
    if (!canvas) return;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      };
    };

    const scratchTo = (x, y, isStart) => {
      if (scratchState.isCleared) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 44;

      ctx.beginPath();
      if (isStart) {
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.moveTo(scratchState.lastX, scratchState.lastY);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      scratchState.lastX = x;
      scratchState.lastY = y;
      scratchState.strokeCount++;

      if (scratchState.strokeCount % 6 === 0) {
        const pct = computeScratchedPercent(canvas);
        document.getElementById("scratch-percent-label").textContent = `${Math.min(100, pct)}%`;
        if (pct >= 42 && !scratchState.isCleared) {
          scratchState.isCleared = true;
          canvas.classList.add("cleared");
          document.getElementById("scratch-percent-label").textContent = "100%";
          document.getElementById("scratch-status-text").textContent = COPY[state.lang].scratchDoneMsg;
          document.getElementById("reset-scratch-btn").classList.remove("hidden");
          playHolidayChime();
        }
      }
    };

    canvas.addEventListener("pointerdown", (e) => {
      if (scratchState.isCleared) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      scratchState.isDrawing = true;
      const pos = getPos(e);
      scratchTo(pos.x, pos.y, true);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!scratchState.isDrawing || scratchState.isCleared) return;
      e.preventDefault();
      const pos = getPos(e);
      scratchTo(pos.x, pos.y, false);
    });

    const endDraw = () => {
      if (!scratchState.isDrawing) return;
      scratchState.isDrawing = false;
      if (!scratchState.isCleared) {
        const pct = computeScratchedPercent(canvas);
        document.getElementById("scratch-percent-label").textContent = `${Math.min(100, pct)}%`;
        if (pct >= 42) {
          scratchState.isCleared = true;
          canvas.classList.add("cleared");
          document.getElementById("scratch-percent-label").textContent = "100%";
          document.getElementById("scratch-status-text").textContent = COPY[state.lang].scratchDoneMsg;
          document.getElementById("reset-scratch-btn").classList.remove("hidden");
          playHolidayChime();
        }
      }
    };

    canvas.addEventListener("pointerup", endDraw);
    canvas.addEventListener("pointercancel", endDraw);
  }

  // ============================================================
  // 6. App State & Local Persistence
  // ============================================================
  function loadDraftParticipants() {
    try {
      const raw = localStorage.getItem(LOCAL_DRAFT_PARTICIPANTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveDraftParticipants(list) {
    try {
      localStorage.setItem(LOCAL_DRAFT_PARTICIPANTS_KEY, JSON.stringify(list));
    } catch {}
  }

  const state = {
    lang: localStorage.getItem("ss_lang") === "en" ? "en" : "ar",
    snowEnabled: localStorage.getItem("ss_snow") !== "off",
    view: "login", // "login" | "reveal" | "form" | "organizer"
    adminMode: "excel", // "excel" | "form"
    urlSingleCard: null,
    urlGroupVaults: null,
    remoteFormAdminPhone: "",
    remoteFormEventTitle: "",
    currentEnvelope: null,
    participants: loadDraftParticipants(),
    pinnedPairs: {}, // pre-draw Record<giverIdx, recipientIdx>
    // Post-draw state with live editable pairings (keeps same usernames & passwords!)
    lastDraw: null, // { eventTitle, budget, exchangeDate, description, members: [{displayName, note, phone, username, password}], perm: number[], livePermDraft: number[], credentials: [...], groupUrl }
  };

  function getBaseUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function parseUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const prefilledUser = params.get("u");
    if (prefilledUser) {
      const userInput = document.getElementById("participant-username");
      if (userInput) userInput.value = prefilledUser;
    }

    const modeParam = params.get("mode");
    const hash = window.location.hash.replace(/^#/, "");
    const hashParams = new URLSearchParams(hash);

    const singleCard = hashParams.get("c");
    const groupBundle = hashParams.get("g");

    if (singleCard) {
      state.urlSingleCard = singleCard;
      state.view = "login";
      return;
    }
    if (groupBundle) {
      try {
        const json = JSON.parse(decoder.decode(fromBase64Url(groupBundle)));
        if (json && typeof json === "object") {
          state.urlGroupVaults = json;
          state.view = "login";
          return;
        }
      } catch {}
    }

    if (modeParam === "form" || hash.startsWith("form")) {
      state.remoteFormAdminPhone = params.get("admin") || hashParams.get("admin") || "";
      state.remoteFormEventTitle = params.get("event") || hashParams.get("event") || "";
      state.view = "form";
    } else if (modeParam === "admin" || hash === "admin") {
      state.view = "organizer";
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
      const merged = { ...loadLocalVaults(), ...newEntries };
      localStorage.setItem(LOCAL_VAULTS_KEY, JSON.stringify(merged));
    } catch {}
  }

  // ============================================================
  // 7. UI Rendering & Admin Pairing Sidebar
  // ============================================================
  function applyLanguage() {
    const t = COPY[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && t[key] !== undefined) el.textContent = t[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && t[key] !== undefined) el.setAttribute("placeholder", t[key]);
    });

    const snowLbl = document.getElementById("snow-btn-label");
    if (snowLbl) snowLbl.textContent = state.snowEnabled ? t.snowOn : t.snowOff;

    updateInviteBanner();
    renderParticipantsTable();
    renderPairingSidebar();
    if (state.lastDraw) renderCredentialsTable();
    if (state.currentEnvelope) {
      renderRevealContent();
      if (!scratchState.isCleared && state.view === "reveal") {
        paintScratchFoil();
      }
    }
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
    document.getElementById("view-form").classList.toggle("hidden", view !== "form");
    document.getElementById("view-organizer").classList.toggle("hidden", view !== "organizer");

    document.getElementById("nav-participant-btn").classList.toggle("active", view === "login" || view === "reveal");
    document.getElementById("nav-form-btn").classList.toggle("active", view === "form");
    document.getElementById("nav-organizer-btn").classList.toggle("active", view === "organizer");

    if (view === "form") {
      const eventLbl = document.getElementById("form-custom-event-label");
      const customTitle = state.remoteFormEventTitle || document.getElementById("event-title-input").value.trim();
      if (customTitle) {
        eventLbl.textContent = customTitle;
        eventLbl.classList.remove("hidden");
      } else {
        eventLbl.classList.add("hidden");
      }
      document.getElementById("form-registered-count").textContent = String(state.participants.length);
    }

    if (view === "reveal" && state.currentEnvelope) {
      renderRevealContent();
      requestAnimationFrame(() => paintScratchFoil());
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setAdminMode(mode) {
    state.adminMode = mode;
    document.getElementById("admin-mode-excel").classList.toggle("active", mode === "excel");
    document.getElementById("admin-mode-form").classList.toggle("active", mode === "form");
    document.getElementById("admin-mode-excel").setAttribute("aria-selected", String(mode === "excel"));
    document.getElementById("admin-mode-form").setAttribute("aria-selected", String(mode === "form"));

    document.getElementById("admin-panel-excel").classList.toggle("hidden", mode !== "excel");
    document.getElementById("admin-panel-form").classList.toggle("hidden", mode !== "form");
  }

  function renderParticipantsTable() {
    saveDraftParticipants(state.participants);

    const tbody = document.getElementById("participants-tbody");
    const wrap = document.getElementById("participants-table-wrap");
    const countBadge = document.getElementById("participants-count-badge");
    const formCount = document.getElementById("form-registered-count");
    const clearBtn = document.getElementById("clear-list-btn");
    const exportBtn = document.getElementById("export-participants-excel-btn");
    const hint = document.getElementById("min-participants-hint");
    const submitBtn = document.getElementById("run-secret-draw-btn");

    countBadge.textContent = String(state.participants.length);
    if (formCount) formCount.textContent = String(state.participants.length);
    submitBtn.disabled = state.participants.length < 3;
    clearBtn.classList.toggle("hidden", state.participants.length === 0);
    exportBtn.classList.toggle("hidden", state.participants.length === 0);
    wrap.classList.toggle("hidden", state.participants.length === 0);
    hint.classList.toggle("hidden", state.participants.length > 0);

    tbody.innerHTML = "";
    state.participants.forEach((p, idx) => {
      const tr = document.createElement("tr");

      const tdIdx = document.createElement("td");
      tdIdx.style.color = "var(--gold-300)";
      tdIdx.style.width = "40px";
      tdIdx.textContent = String(idx + 1);

      const tdName = document.createElement("td");
      tdName.style.fontWeight = "700";
      tdName.textContent = p.displayName;

      const tdNote = document.createElement("td");
      tdNote.style.color = "var(--ink-light-muted)";
      tdNote.textContent = p.note || "—";

      const tdPhone = document.createElement("td");
      tdPhone.style.color = "var(--ink-light-muted)";
      const phoneSpan = document.createElement("span");
      phoneSpan.dir = "ltr";
      phoneSpan.style.unicodeBidi = "isolate";
      phoneSpan.textContent = p.phone || "—";
      tdPhone.appendChild(phoneSpan);

      const tdAct = document.createElement("td");
      tdAct.style.width = "58px";
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "icon-chip";
      delBtn.style.padding = "5px 9px";
      delBtn.textContent = "✕";
      delBtn.setAttribute("aria-label", `Remove ${p.displayName}`);
      delBtn.addEventListener("click", () => {
        state.participants.splice(idx, 1);
        state.pinnedPairs = {};
        renderParticipantsTable();
        renderPairingSidebar();
      });
      tdAct.appendChild(delBtn);

      tr.append(tdIdx, tdName, tdNote, tdPhone, tdAct);
      tbody.appendChild(tr);
    });
  }

  function showSidebarConflict(msg) {
    const box = document.getElementById("sidebar-conflict-banner");
    const txt = document.getElementById("sidebar-conflict-text");
    if (!msg) {
      box.classList.add("hidden");
      return;
    }
    txt.textContent = msg;
    box.classList.remove("hidden");
  }

  function renderPairingSidebar() {
    const t = COPY[state.lang];
    const listEl = document.getElementById("sidebar-pairing-list");
    const emptyHint = document.getElementById("sidebar-empty-hint");
    const subEl = document.getElementById("sidebar-pairing-sub");
    const shuffleBtn = document.getElementById("sidebar-shuffle-btn");
    const resetBtn = document.getElementById("sidebar-reset-btn");
    const saveLiveBtn = document.getElementById("sidebar-save-live-btn");

    showSidebarConflict(null);

    const isLiveEdit = Boolean(state.lastDraw);
    const people = isLiveEdit ? state.lastDraw.members : state.participants;

    subEl.textContent = isLiveEdit ? t.sidebarPairingLiveSub : t.sidebarPairingSub;
    shuffleBtn.disabled = people.length < 3;
    resetBtn.disabled = people.length < 3;
    resetBtn.classList.toggle("hidden", isLiveEdit);

    if (people.length < 3) {
      emptyHint.classList.remove("hidden");
      listEl.classList.add("hidden");
      saveLiveBtn.classList.add("hidden");
      return;
    }

    emptyHint.classList.add("hidden");
    listEl.classList.remove("hidden");

    // Check duplicate recipients in current draft
    const activeMap = isLiveEdit ? state.lastDraw.livePermDraft : state.pinnedPairs;
    const recipientCounts = new Map();
    Object.values(activeMap).forEach((r) => {
      if (r !== undefined && r !== null && r !== -1) {
        recipientCounts.set(r, (recipientCounts.get(r) || 0) + 1);
      }
    });

    let hasConflict = false;
    listEl.innerHTML = "";

    people.forEach((giver, gIdx) => {
      const assigned = isLiveEdit
        ? state.lastDraw.livePermDraft[gIdx]
        : state.pinnedPairs[gIdx];
      const isPinned = assigned !== undefined && assigned !== -1;
      const isDuplicate = isPinned && (recipientCounts.get(assigned) || 0) > 1;
      const isSelf = isPinned && assigned === gIdx;
      if (isDuplicate || isSelf) hasConflict = true;

      const row = document.createElement("div");
      row.className = `pairing-row${isDuplicate || isSelf ? " conflict" : isPinned ? " pinned" : ""}`;

      const head = document.createElement("div");
      head.className = "pairing-giver-head";

      const gName = document.createElement("span");
      gName.textContent = giver.displayName;

      const badge = document.createElement("span");
      badge.className = "pairing-badge";
      badge.textContent = isLiveEdit
        ? t.sidebarLiveBadge
        : isPinned
        ? t.sidebarPinnedBadge
        : t.sidebarRandomBadge;

      head.append(gName, badge);

      const sel = document.createElement("select");
      sel.className = "pairing-select";
      sel.id = `pairing-select-${gIdx}`;
      sel.setAttribute("aria-label", `${giver.displayName} ${t.sidebarGivesTo}`);

      if (!isLiveEdit) {
        const optRand = document.createElement("option");
        optRand.value = "";
        optRand.textContent = t.sidebarRandomOption;
        sel.appendChild(optRand);
      }

      people.forEach((candidate, rIdx) => {
        if (rIdx === gIdx) return; // Cannot gift to self
        const opt = document.createElement("option");
        opt.value = String(rIdx);
        opt.textContent = `${t.sidebarGivesTo} ${candidate.displayName}`;
        if (isPinned && assigned === rIdx) {
          opt.selected = true;
        }
        sel.appendChild(opt);
      });

      sel.addEventListener("change", () => {
        const val = sel.value === "" ? -1 : Number(sel.value);
        if (isLiveEdit) {
          const prevRecipient = state.lastDraw.livePermDraft[gIdx];
          // Smart Auto-Swap: if another giver currently holds `val`, swap them cleanly if it avoids self-match
          const otherIdx = state.lastDraw.livePermDraft.findIndex(
            (r, idx) => idx !== gIdx && r === val
          );
          state.lastDraw.livePermDraft[gIdx] = val;
          if (otherIdx !== -1 && prevRecipient !== otherIdx) {
            state.lastDraw.livePermDraft[otherIdx] = prevRecipient;
          }
          renderPairingSidebar();
        } else {
          if (val === -1) {
            delete state.pinnedPairs[gIdx];
          } else {
            // If another giver was pinned to `val`, clear or swap smoothly
            const prev = state.pinnedPairs[gIdx];
            const conflictGiver = Object.keys(state.pinnedPairs).find(
              (k) => Number(k) !== gIdx && state.pinnedPairs[k] === val
            );
            state.pinnedPairs[gIdx] = val;
            if (conflictGiver !== undefined) {
              const cg = Number(conflictGiver);
              if (prev !== undefined && prev !== cg) {
                state.pinnedPairs[cg] = prev;
              } else {
                delete state.pinnedPairs[cg];
              }
            }
          }
          renderPairingSidebar();
        }
      });

      row.append(head, sel);
      listEl.appendChild(row);
    });

    if (hasConflict) {
      showSidebarConflict(t.sidebarDuplicateErr);
    }

    if (isLiveEdit) {
      const changed = state.lastDraw.livePermDraft.some(
        (r, idx) => r !== state.lastDraw.perm[idx]
      );
      saveLiveBtn.classList.toggle("hidden", !changed && !hasConflict);
      saveLiveBtn.disabled = hasConflict || !changed;
    } else {
      saveLiveBtn.classList.add("hidden");
    }
  }

  async function encryptDrawAndBuildOutputs(drawMeta, members, perm) {
    const baseUrl = getBaseUrl();
    const groupMap = {};
    const credentials = [];

    for (let i = 0; i < members.length; i++) {
      const giver = members[i];
      const recipient = members[perm[i]];
      const payload = {
        eventTitle: drawMeta.eventTitle,
        budget: drawMeta.budget,
        exchangeDate: drawMeta.exchangeDate,
        description: drawMeta.description,
        giverName: giver.displayName,
        recipientName: recipient.displayName,
        recipientNote: recipient.note,
      };
      const encryptedCard = await encryptEnvelope(giver.username, giver.password, payload);
      const uTag = await hashUsernameTag(giver.username);
      groupMap[uTag] = encryptedCard;

      credentials.push({
        displayName: giver.displayName,
        note: giver.note,
        phone: giver.phone,
        username: giver.username,
        password: giver.password,
        loginUrl: `${baseUrl}?u=${encodeURIComponent(giver.username)}#c=${encryptedCard}`,
      });
    }

    saveLocalVaults(groupMap);

    let groupUrl = null;
    if (credentials.length <= 35) {
      const encodedGroup = toBase64Url(encoder.encode(JSON.stringify(groupMap)));
      if (encodedGroup.length < 14000) {
        groupUrl = `${baseUrl}#g=${encodedGroup}`;
      }
    }

    return { credentials, groupUrl };
  }

  function buildInviteText(cred) {
    const title = state.lastDraw?.eventTitle || "Secret Santa";
    if (state.lang === "ar") {
      return `🎄 أهلاً يا ${cred.displayName}!\nتمت دعوتك إلى "${title}" (سكرت سنتا) 🎁\n\nادخل من هنا واخربش كارتك لتعرف هتجيـب هدية لمين:\n${cred.loginUrl}\n\n👤 اسم المستخدم: ${cred.username}\n🔑 كلمة المرور: ${cred.password}\n\n🤫 لا تشارك الرابط أو بياناتك مع أحد ليبقى السر محفوظاً!`;
    }
    return `🎄 Hi ${cred.displayName}!\nYou're invited to "${title}" Secret Santa 🎁\n\nSign in and scratch your card here to see who you're gifting:\n${cred.loginUrl}\n\n👤 Username: ${cred.username}\n🔑 Password: ${cred.password}\n\n🤫 Keep your personal link & password private!`;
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
      if (cred.note || cred.phone) {
        const metaDiv = document.createElement("div");
        metaDiv.style.fontSize = "0.78rem";
        metaDiv.style.color = "var(--ink-light-muted)";
        metaDiv.textContent = [cred.note, cred.phone].filter(Boolean).join(" • ");
        tdName.appendChild(metaDiv);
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
        } catch {}
      });

      const waLink = document.createElement("a");
      waLink.href = buildWhatsAppUrl(cred.phone, inviteMsg);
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
  // 8. Snowfall Canvas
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
  // 9. Event Wiring
  // ============================================================
  function mergeParticipants(incoming, dupCount = 0, showBanner = true) {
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
      state.participants.push({
        displayName: item.displayName,
        note: item.note || "",
        phone: item.phone || "",
      });
      added++;
    }
    if (showBanner) {
      const infoBanner = document.getElementById("sheet-info-banner");
      const infoText = document.getElementById("sheet-info-text");
      infoText.textContent =
        state.lang === "ar"
          ? `تمت إضافة ${added} مشارك إلى القائمة${skipped > 0 ? ` (تم استبعاد ${skipped} مكرر)` : ""}.`
          : `Added ${added} participants${skipped > 0 ? ` (${skipped} duplicates skipped)` : ""}.`;
      infoBanner.classList.remove("hidden");
    }
    renderParticipantsTable();
    renderPairingSidebar();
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
    // Top Navigation
    document.getElementById("brand-home-btn").addEventListener("click", () => {
      setView(state.currentEnvelope ? "reveal" : "login");
    });
    document.getElementById("nav-participant-btn").addEventListener("click", () => {
      setView(state.currentEnvelope ? "reveal" : "login");
    });
    document.getElementById("nav-form-btn").addEventListener("click", () => {
      document.getElementById("registration-form-card").classList.remove("hidden");
      document.getElementById("registration-success-card").classList.add("hidden");
      setView("form");
    });
    document.getElementById("nav-organizer-btn").addEventListener("click", () => {
      setView("organizer");
    });
    document.getElementById("go-to-form-btn").addEventListener("click", () => {
      document.getElementById("registration-form-card").classList.remove("hidden");
      document.getElementById("registration-success-card").classList.add("hidden");
      setView("form");
    });
    document.getElementById("go-to-organizer-btn").addEventListener("click", () => {
      setView("organizer");
    });

    // Admin Mode Switcher (ONLY Sheet & Form)
    document.getElementById("admin-mode-excel").addEventListener("click", () => setAdminMode("excel"));
    document.getElementById("admin-mode-form").addEventListener("click", () => setAdminMode("form"));

    // Language & Snow Toggles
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

    // Participant Login -> Opens Scratch Card directly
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
        if (localVaults[uTag]) candidates.push(localVaults[uTag]);

        let decrypted = null;
        for (const token of candidates) {
          try {
            decrypted = await decryptEnvelope(username, password, token);
            if (decrypted && decrypted.recipientName) break;
          } catch {}
        }

        if (!decrypted) {
          errText.textContent = t.loginError;
          errBanner.classList.remove("hidden");
          return;
        }

        state.currentEnvelope = decrypted;
        document.getElementById("participant-password").value = "";
        setView("reveal");
      } finally {
        submitBtn.disabled = false;
        submitLbl.textContent = COPY[state.lang].loginButton;
      }
    });

    // Re-cover scratch foil & Sign Out
    document.getElementById("reset-scratch-btn").addEventListener("click", () => {
      paintScratchFoil();
    });

    document.getElementById("participant-logout-btn").addEventListener("click", () => {
      state.currentEnvelope = null;
      setView("login");
    });

    // Registration Form Submission (No Wishlist)
    document.getElementById("participant-register-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const errBanner = document.getElementById("reg-error-banner");
      const errText = document.getElementById("reg-error-text");
      errBanner.classList.add("hidden");

      const displayName = document.getElementById("reg-name-input").value.trim().slice(0, 80);
      const note = document.getElementById("reg-dept-input").value.trim().slice(0, 120);
      const phone = document.getElementById("reg-phone-input").value.trim().slice(0, 30);

      if (!displayName) return;

      const exists = state.participants.some(
        (p) => p.displayName.toLowerCase() === displayName.toLowerCase()
      );
      if (exists) {
        errText.textContent = COPY[state.lang].regDuplicateErr;
        errBanner.classList.remove("hidden");
        return;
      }

      mergeParticipants([{ displayName, note, phone }], 0, false);

      document.getElementById("reg-name-input").value = "";
      document.getElementById("reg-dept-input").value = "";
      document.getElementById("reg-phone-input").value = "";

      document.getElementById("reg-success-heading").textContent =
        state.lang === "ar"
          ? `تم تسجيلك بنجاح يا ${displayName}! 🎄`
          : `You're registered, ${displayName}! 🎄`;
      document.getElementById("reg-success-sub").textContent =
        state.lang === "ar"
          ? "تمت إضافتك في قائمة السكرت سنتا داخل لوحة الأدمن."
          : "You've been added to the Admin draw list.";

      const waMsg =
        state.lang === "ar"
          ? `🎄 تسجيل سكرت سنتا:\nالاسم: ${displayName}${note ? `\nالقسم: ${note}` : ""}${phone ? `\nواتساب: ${phone}` : ""}`
          : `🎄 Secret Santa Sign-up:\nName: ${displayName}${note ? `\nDept: ${note}` : ""}${phone ? `\nWhatsApp: ${phone}` : ""}`;

      document.getElementById("reg-whatsapp-admin-link").href = buildWhatsAppUrl(
        state.remoteFormAdminPhone || document.getElementById("admin-wa-phone-input").value.trim(),
        waMsg
      );

      document.getElementById("registration-form-card").classList.add("hidden");
      document.getElementById("registration-success-card").classList.remove("hidden");
      playHolidayChime();
    });

    document.getElementById("reg-add-another-btn").addEventListener("click", () => {
      document.getElementById("registration-success-card").classList.add("hidden");
      document.getElementById("registration-form-card").classList.remove("hidden");
      document.getElementById("reg-name-input").focus();
    });

    document.getElementById("reg-go-admin-btn").addEventListener("click", () => {
      setView("organizer");
    });

    // Admin Tab: Form Sharing + Inline Quick Form
    document.getElementById("copy-form-link-btn").addEventListener("click", async () => {
      const adminPhone = document.getElementById("admin-wa-phone-input").value.trim();
      const eventTitle = document.getElementById("event-title-input").value.trim();
      const url = new URL(getBaseUrl());
      url.searchParams.set("mode", "form");
      if (adminPhone) url.searchParams.set("admin", normalizeWhatsAppPhone(adminPhone) || adminPhone);
      if (eventTitle) url.searchParams.set("event", eventTitle);

      const btn = document.getElementById("copy-form-link-btn");
      try {
        await navigator.clipboard.writeText(url.toString());
        btn.textContent = COPY[state.lang].copiedLabel;
        setTimeout(() => {
          btn.textContent = COPY[state.lang].copyFormLinkBtn;
        }, 2000);
      } catch {}
    });

    document.getElementById("open-form-tab-btn").addEventListener("click", () => {
      document.getElementById("registration-form-card").classList.remove("hidden");
      document.getElementById("registration-success-card").classList.add("hidden");
      setView("form");
    });

    const addInlineFormParticipant = () => {
      showOrgError(null);
      const nameEl = document.getElementById("inline-form-name");
      const deptEl = document.getElementById("inline-form-dept");
      const phoneEl = document.getElementById("inline-form-phone");

      const displayName = nameEl.value.trim();
      if (!displayName) {
        nameEl.focus();
        return;
      }

      mergeParticipants([
        {
          displayName: displayName.slice(0, 80),
          note: deptEl.value.trim().slice(0, 120),
          phone: phoneEl.value.trim().slice(0, 30),
        },
      ]);

      nameEl.value = "";
      deptEl.value = "";
      phoneEl.value = "";
      nameEl.focus();
    };

    document.getElementById("inline-form-add-btn").addEventListener("click", addInlineFormParticipant);
    document.getElementById("inline-form-name").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addInlineFormParticipant();
      }
    });

    // Admin Tab: Excel / CSV Sheet Upload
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

    // Sample Excel Download (No Wishlist)
    document.getElementById("download-sample-sheet-btn").addEventListener("click", () => {
      const data =
        state.lang === "ar"
          ? [
              ["الاسم", "القسم", "واتساب"],
              ["محمد مندي", "الهندسة", "01012345678"],
              ["سارة أحمد", "التصميم", "01123456789"],
              ["أحمد طارق", "التسويق", "01234567890"],
              ["مريم خالد", "الموارد البشرية", "01512345678"],
              ["كريم محمود", "تطوير الأعمال", "01098765432"],
            ]
          : [
              ["Name", "Department", "WhatsApp"],
              ["Mohamed Mondy", "Engineering", "01012345678"],
              ["Sara Ahmed", "Design", "01123456789"],
              ["Ahmed Tarek", "Marketing", "01234567890"],
              ["Mariam Khaled", "People Ops", "01512345678"],
              ["Karim Mahmoud", "Growth", "01098765432"],
            ];
      const ws = window.XLSX.utils.aoa_to_sheet(data);
      ws["!cols"] = [{ wch: 22 }, { wch: 18 }, { wch: 16 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, "Secret Santa");
      window.XLSX.writeFile(
        wb,
        state.lang === "ar" ? "secret-santa-sample-ar.xlsx" : "secret-santa-sample.xlsx"
      );
    });

    // Export Registered Participants as Excel (No Wishlist)
    document.getElementById("export-participants-excel-btn").addEventListener("click", () => {
      if (!state.participants.length) return;
      const header =
        state.lang === "ar" ? ["الاسم", "القسم", "واتساب"] : ["Name", "Department", "WhatsApp"];
      const aoa = [
        header,
        ...state.participants.map((p) => [p.displayName, p.note, p.phone]),
      ];
      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = [{ wch: 22 }, { wch: 18 }, { wch: 16 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, "Participants");
      window.XLSX.writeFile(wb, "secret-santa-participants.xlsx");
    });

    document.getElementById("clear-list-btn").addEventListener("click", () => {
      state.participants = [];
      state.pinnedPairs = {};
      renderParticipantsTable();
      renderPairingSidebar();
    });

    // Sidebar: Preview Random Shuffle
    document.getElementById("sidebar-shuffle-btn").addEventListener("click", () => {
      const preventMutual = document.getElementById("prevent-mutual-checkbox").checked;
      if (state.lastDraw) {
        const perm = solveConstrainedMatching(state.lastDraw.members.length, {}, preventMutual);
        state.lastDraw.livePermDraft = perm;
        renderPairingSidebar();
      } else if (state.participants.length >= 3) {
        try {
          const perm = solveConstrainedMatching(state.participants.length, {}, preventMutual);
          const nextPinned = {};
          perm.forEach((r, g) => {
            nextPinned[g] = r;
          });
          state.pinnedPairs = nextPinned;
          renderPairingSidebar();
        } catch (err) {
          showSidebarConflict(err.message);
        }
      }
    });

    // Sidebar: Reset All Pins to Auto Random
    document.getElementById("sidebar-reset-btn").addEventListener("click", () => {
      state.pinnedPairs = {};
      renderPairingSidebar();
    });

    // Sidebar: Save Live Post-Draw Pairing Edits & Re-encrypt Links
    document.getElementById("sidebar-save-live-btn").addEventListener("click", async () => {
      if (!state.lastDraw) return;
      const btn = document.getElementById("sidebar-save-live-btn");
      btn.disabled = true;
      try {
        const newPerm = state.lastDraw.livePermDraft.slice();
        // Verify valid bijection with no self-match
        const seen = new Set();
        for (let i = 0; i < newPerm.length; i++) {
          if (newPerm[i] === i || seen.has(newPerm[i])) {
            showSidebarConflict(COPY[state.lang].sidebarDuplicateErr);
            return;
          }
          seen.add(newPerm[i]);
        }

        const { credentials, groupUrl } = await encryptDrawAndBuildOutputs(
          state.lastDraw,
          state.lastDraw.members,
          newPerm
        );
        state.lastDraw.perm = newPerm;
        state.lastDraw.livePermDraft = newPerm.slice();
        state.lastDraw.credentials = credentials;
        state.lastDraw.groupUrl = groupUrl;

        renderCredentialsTable();
        renderPairingSidebar();

        const toast = document.getElementById("draw-updated-toast");
        toast.classList.remove("hidden");
        setTimeout(() => toast.classList.add("hidden"), 4500);
      } finally {
        btn.disabled = false;
      }
    });

    // Run Secret Draw & Encrypt Every Scratch Card
    document.getElementById("organizer-create-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      showOrgError(null);
      showSidebarConflict(null);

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

        const perm = solveConstrainedMatching(
          state.participants.length,
          state.pinnedPairs,
          preventMutual
        );

        const usedUsernames = new Set();
        const members = state.participants.map((p) => ({
          ...p,
          username: makeUsername(p.displayName, usedUsernames),
          password: makeFestivePassword(),
        }));

        const drawMeta = { eventTitle, budget, exchangeDate, description };
        const { credentials, groupUrl } = await encryptDrawAndBuildOutputs(
          drawMeta,
          members,
          perm
        );

        state.lastDraw = {
          ...drawMeta,
          members,
          perm,
          livePermDraft: perm.slice(),
          credentials,
          groupUrl,
        };

        renderCredentialsTable();
        renderPairingSidebar();

        document.getElementById("draw-updated-toast").classList.add("hidden");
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
          ? ["الاسم", "القسم", "واتساب", "اسم المستخدم", "كلمة المرور", "رابط الكارت"]
          : ["Name", "Department", "WhatsApp", "Username", "Password", "Scratch Card Link"];
      const aoa = [
        header,
        ...state.lastDraw.credentials.map((c) => [
          c.displayName,
          c.note,
          c.phone || "",
          c.username,
          c.password,
          c.loginUrl,
        ]),
      ];
      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = [{ wch: 22 }, { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 16 }, { wch: 52 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, "Credentials");
      window.XLSX.writeFile(wb, "secret-santa-credentials.xlsx");
    });

    // Export Credentials CSV (UTF-8 BOM)
    document.getElementById("download-creds-csv-btn").addEventListener("click", () => {
      if (!state.lastDraw) return;
      const header =
        state.lang === "ar"
          ? ["الاسم", "القسم", "واتساب", "اسم المستخدم", "كلمة المرور", "رابط الكارت"]
          : ["Name", "Department", "WhatsApp", "Username", "Password", "Scratch Card Link"];
      const esc = (v) => `"${String(v || "").replace(/"/g, '""')}"`;
      const lines = [
        header.map(esc).join(","),
        ...state.lastDraw.credentials.map((c) =>
          [c.displayName, c.note, c.phone || "", c.username, c.password, c.loginUrl].map(esc).join(",")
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

    // Start Another Draw
    document.getElementById("start-another-draw-btn").addEventListener("click", () => {
      state.lastDraw = null;
      state.participants = [];
      state.pinnedPairs = {};
      document.getElementById("event-title-input").value = "";
      document.getElementById("sheet-info-banner").classList.add("hidden");
      renderParticipantsTable();
      renderPairingSidebar();
      document.getElementById("organizer-results-panel").classList.add("hidden");
      document.getElementById("organizer-create-form").classList.remove("hidden");
    });
  }

  // Bootstrap
  parseUrlParams();
  initScratchCanvasEvents();
  initEvents();
  applyLanguage();
  setAdminMode("excel");
  setView(state.view);
  syncSnowCanvas();
})();
