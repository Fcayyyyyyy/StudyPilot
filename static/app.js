// StudySpace. Minimalist Frontend Controller

const SVG_CLOCK = `<svg class="meta-svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>`;
const SVG_USER = `<svg class="meta-svg" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"></circle><path d="M5 20a7 7 0 0 1 14 0"></path></svg>`;
const SVG_THEME_ICONS = {
  light: `<svg class="theme-svg" viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><line x1="12" y1="2" x2="12" y2="4.5"></line><line x1="12" y1="19.5" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="6.7" y2="6.7"></line><line x1="17.3" y1="17.3" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="4.5" y2="12"></line><line x1="19.5" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="6.7" y2="17.3"></line><line x1="17.3" y1="6.7" x2="19.07" y2="4.93"></line></svg>`,
  dark: `<svg class="theme-svg" viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
  paper: `<svg class="theme-svg" viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H11v18.5H4.5A2.5 2.5 0 0 1 2 18V4.5z"></path><path d="M22 4.5A2.5 2.5 0 0 0 19.5 2H13v18.5h6.5a2.5 2.5 0 0 0 2.5-2.5V4.5z"></path></svg>`,
  system: `<svg class="theme-svg" viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>`,
};

const COURSE_COLOR_PALETTE = [
  "#3d5a80", // Slate Navy
  "#55736a", // Sage Slate
  "#73648a", // Dusty Purple
  "#957a55", // Warm Taupe
  "#4d6d82", // Steel Blue
  "#7e5e60", // Muted Mauve
  "#4a6b53", // Forest Moss
  "#8a624a", // Terracotta
  "#5c677d", // Cool Slate
  "#3b6978", // Deep Teal
];

const SVG_EDIT = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;

const SVG_LAUNCHER_WATERMARKS = {
  review: `<svg class="launcher-watermark-svg" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M22 30h28a14 14 0 0 1 14 14v52a10 10 0 0 0-10-10H22V30z"/>
    <path d="M98 30H70a14 14 0 0 0-14 14v52a10 10 0 0 1 10-10h32V30z"/>
    <line x1="32" y1="48" x2="46" y2="48" stroke-width="1.8"/>
    <line x1="32" y1="60" x2="46" y2="60" stroke-width="1.8"/>
    <line x1="32" y1="72" x2="42" y2="72" stroke-width="1.8"/>
    <line x1="74" y1="48" x2="88" y2="48" stroke-width="1.8"/>
    <line x1="74" y1="60" x2="88" y2="60" stroke-width="1.8"/>
    <path d="M77 30v14l4.5-3.2L86 44V30" stroke-width="1.8"/>
  </svg>`,
  test: `<svg class="launcher-watermark-svg" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="26" y="20" width="68" height="82" rx="10"/>
    <path d="M40 44l5 5 10-10" stroke-width="2.4"/>
    <line x1="62" y1="44" x2="80" y2="44" stroke-width="2"/>
    <path d="M40 64l5 5 10-10" stroke-width="2.4"/>
    <line x1="62" y1="64" x2="80" y2="64" stroke-width="2"/>
    <circle cx="46" cy="84" r="5" stroke-width="1.9"/>
    <line x1="62" y1="84" x2="76" y2="84" stroke-width="2"/>
  </svg>`,
  classroom: `<svg class="launcher-watermark-svg" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="20" y="24" width="80" height="54" rx="9"/>
    <line x1="42" y1="94" x2="78" y2="94"/>
    <line x1="60" y1="78" x2="60" y2="94"/>
    <path d="M38 58l12-13 10 9 18-18" stroke-width="2.2"/>
    <circle cx="78" cy="36" r="2.5" fill="currentColor" stroke="none"/>
  </svg>`,
};

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ filename: file.name, data_base64: reader.result });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const app = {
  courses: [],
  currentCourse: null,
  materials: [],
  assignments: [],
  exams: [],
  activeTab: "info",

  pendingSyllabus: null,
  pendingShot: null,
  pendingAsgnDocs: [],
  examMode: "custom_text",
  editingExamName: "Exam 1",
  editingExamId: null,
  examCreateMode: "manual_name",
  selectedExamId: null,
  examStudySpaceOpen: false,
  examTestSpaceOpen: false,
  selectedChapterByExam: {},
  activeThreadId: null,
  lastClosedThreadId: null,
  pendingSelection: null,
  pendingThreadDraft: null,
  threadBusy: false,
  clickedMarkInfo: null,
  chapterUndoStack: [],
  savedStudyScrollTop: null,
  themeMode: "light",
  systemFonts: [],
  studyFontZh: "",
  studyFontEn: "",
  studyFontSize: 14,

  async init() {
    this.initTheme();
    if (window.StudyPilotI18n) window.StudyPilotI18n.init();
    this.initSidebar();
    this.initStudyTypography();
    this.bindPasteScreenshot();
    this.bindFileDropZones();
    this.bindSelectionAskPopover();
    window.addEventListener("keydown", (e) => {
      if (this._globalLoaderCount > 0) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (this.classroomStudySpaceOpen && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName || "")) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
          e.preventDefault();
          const cur = this.getDominantClassroomSlidePage() || 1;
          this.scrollToClassroomSlidePage(cur + 1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
          e.preventDefault();
          const cur = this.getDominantClassroomSlidePage() || 1;
          this.scrollToClassroomSlidePage(Math.max(1, cur - 1));
        }
      }
    }, true);
    this.loadSystemFonts();
    await this.loadLobby();
  },

  getCurrentSemesterLabel() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    let term = "Fall";
    if (month >= 1 && month <= 5) term = "Spring";
    else if (month >= 6 && month <= 7) term = "Summer";
    return `${year} ${term} Semester`;
  },

  initSidebar() {
    const semEl = document.getElementById("sidebar-semester");
    if (semEl) semEl.textContent = this.getCurrentSemesterLabel();
  },

  toggleSidebar(collapsed, persist = true) {
    const layout = document.getElementById("app-layout");
    const expandBtn = document.getElementById("sidebar-expand-btn");
    if (layout) layout.classList.toggle("sidebar-collapsed", Boolean(collapsed));
    if (expandBtn) expandBtn.classList.toggle("hidden", !collapsed);
    if (persist) {
      localStorage.setItem("studyspace_sidebar_collapsed", collapsed ? "1" : "0");
    }
  },

  initTheme() {
    const saved = localStorage.getItem("studyspace_theme");
    this.themeMode = ["light", "dark", "paper", "system"].includes(saved) ? saved : "light";
    this.applyResolvedTheme();
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = () => {
        if (this.themeMode === "system") this.applyResolvedTheme();
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  },

  setTheme(mode) {
    if (!["light", "dark", "paper", "system"].includes(mode)) return;
    this.themeMode = mode;
    localStorage.setItem("studyspace_theme", mode);
    this.applyResolvedTheme();
  },

  applyResolvedTheme() {
    let resolved = this.themeMode;
    if (resolved === "system") {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      resolved = prefersDark ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", resolved);
    this.syncThemeButtons();
  },

  syncThemeButtons() {
    document.querySelectorAll("[data-theme-opt]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-theme-opt") === this.themeMode);
    });
    const iconHtml = SVG_THEME_ICONS[this.themeMode] || SVG_THEME_ICONS.light;
    document.querySelectorAll("[data-theme-trigger-icon]").forEach((slot) => {
      slot.innerHTML = iconHtml;
    });
  },

  initStudyTypography() {
    const legacy = localStorage.getItem("studyspace_font_family") || "";
    const savedZh = localStorage.getItem("studyspace_font_zh");
    const savedEn = localStorage.getItem("studyspace_font_en");
    this.studyFontZh = savedZh !== null ? savedZh : (/[\u4e00-\u9fff]|yahei|simsun|kaiti|fangsong|simhei|dengxian/i.test(legacy) ? legacy : "");
    this.studyFontEn = savedEn !== null ? savedEn : (!/[\u4e00-\u9fff]|yahei|simsun|kaiti|fangsong|simhei|dengxian/i.test(legacy) ? legacy : "");
    const savedSize = parseInt(localStorage.getItem("studyspace_font_size") || "14", 10);
    this.studyFontSize = Number.isFinite(savedSize) ? Math.min(24, Math.max(12, savedSize)) : 14;
    this.applyStudyTypography();
  },

  async loadSystemFonts() {
    try {
      const res = await this.api("/api/system-fonts");
      if (Array.isArray(res.fonts) && res.fonts.length) {
        const skipRe = /^(wingdings|webdings|symbol|marlett|hololens|segoe mdl2|segoe fluent)/i;
        this.systemFonts = res.fonts.filter((f) => !skipRe.test(String(f || "").trim()));
      }
    } catch {
      // ignore font enumeration failure
    }
  },

  getChineseFontLabel(fam) {
    const map = {
      "microsoft yahei": "微软雅黑",
      "dengxian": "等线",
      "simsun": "宋体",
      "nsimsun": "新宋体",
      "kaiti": "楷体",
      "fangsong": "仿宋",
      "simhei": "黑体",
      "microsoft jhenghei": "微软正黑体",
      "youyuan": "幼圆",
      "lisu": "隶书",
      "stsong": "华文宋体",
      "stkaiti": "华文楷体",
      "stfangsong": "华文仿宋",
      "stzhongsong": "华文中宋",
      "stxihei": "华文细黑",
      "stxinwei": "华文新魏",
      "stxingkai": "华文行楷",
      "stliti": "华文隶书",
      "stcaiyun": "华文彩云",
      "sthupo": "华文琥珀",
    };
    const key = String(fam || "").trim().toLowerCase();
    if (map[key]) return map[key];
    if (/[\u4e00-\u9fff]/.test(String(fam || ""))) return String(fam).trim();
    return "";
  },

  isLikelyChineseFont(fam) {
    return Boolean(this.getChineseFontLabel(fam));
  },

  getDisplayFonts(lang = "zh") {
    const all = this.systemFonts.length
      ? this.systemFonts
      : ["Microsoft YaHei", "SimSun", "KaiTi", "FangSong", "DengXian", "Segoe UI", "Georgia", "Times New Roman", "Calibri"];
    if (lang === "zh") {
      const seen = new Set();
      const out = [];
      for (const f of all) {
        const label = this.getChineseFontLabel(f);
        if (!label || seen.has(label)) continue;
        seen.add(label);
        out.push({ family: f, label });
      }
      return out;
    }
    return all
      .filter((f) => !this.isLikelyChineseFont(f) && !/jhenghei|mingliu|pmingliu|yahei|simsun|kaiti|fangsong|simhei|dengxian/i.test(f))
      .map((f) => ({ family: f, label: f }));
  },

  renderStudyFontControlHtml() {
    const zhLabel = this.studyFontZh ? (this.getChineseFontLabel(this.studyFontZh) || this.studyFontZh) : "中文字体";
    const enLabel = this.studyFontEn || "English";
    const zhStyle = this.studyFontZh ? `font-family:'${esc(this.studyFontZh.replace(/'/g, ""))}',sans-serif;` : "";
    const enStyle = this.studyFontEn ? `font-family:'${esc(this.studyFontEn.replace(/'/g, ""))}',sans-serif;` : "";
    return `
      <div class="study-font-controls" title="分别调整中英文字体与字号">
        <div class="study-font-dropdown">
          <button type="button" id="study-font-trigger-zh" class="study-font-trigger" title="中文字体" onclick="app.toggleStudyFontMenu(event, 'zh')">
            <span class="study-font-trigger-label" style="${zhStyle}">${esc(zhLabel)}</span>
            <span style="font-size:10px;opacity:0.65;">▾</span>
          </button>
          <span class="study-font-divider"></span>
          <button type="button" id="study-font-trigger-en" class="study-font-trigger" title="英文字体" onclick="app.toggleStudyFontMenu(event, 'en')">
            <span class="study-font-trigger-label" style="${enStyle}">${esc(enLabel)}</span>
            <span style="font-size:10px;opacity:0.65;">▾</span>
          </button>
          <div id="study-font-menu" class="study-font-menu hidden"></div>
        </div>
        <div class="study-font-stepper">
          <button type="button" class="study-font-step-btn" onclick="app.stepStudyFontSize(-1)" title="减小字号">A-</button>
          <span id="study-font-size-val" class="study-font-size-val">${this.studyFontSize}px</span>
          <button type="button" class="study-font-step-btn" onclick="app.stepStudyFontSize(1)" title="增大字号">A+</button>
        </div>
      </div>
    `;
  },

  toggleStudyFontMenu(e, lang = "zh") {
    if (e) e.stopPropagation();
    const menu = document.getElementById("study-font-menu");
    const btn = document.getElementById(lang === "zh" ? "study-font-trigger-zh" : "study-font-trigger-en");
    if (!menu || !btn) return;
    if (!menu.classList.contains("hidden") && this.openFontMenuLang === lang) {
      menu.classList.add("hidden");
      this.openFontMenuLang = null;
      return;
    }
    this.openFontMenuLang = lang;
    const currentVal = lang === "zh" ? this.studyFontZh : this.studyFontEn;
    const defaultLabel = lang === "zh" ? "默认中文字体" : "Default English";
    const fonts = this.getDisplayFonts(lang);
    const items = [
      `<button type="button" class="study-font-option ${!currentVal ? "active" : ""}" onclick="app.selectStudyFont('${lang}', '')">${defaultLabel}</button>`,
      ...fonts.map((item) => {
        const clean = item.family.replace(/['"]/g, "");
        const active = item.family === currentVal ? "active" : "";
        return `<button type="button" class="study-font-option ${active}" style="font-family:'${esc(clean)}',sans-serif;" onclick="app.selectStudyFont('${lang}', '${esc(clean)}')">${esc(item.label)}</button>`;
      }),
    ];
    menu.innerHTML = items.join("");
    const rect = btn.getBoundingClientRect();
    menu.style.left = `${Math.min(rect.left, window.innerWidth - 260)}px`;
    menu.style.top = `${rect.bottom + 5}px`;
    menu.classList.remove("hidden");
    const activeEl = menu.querySelector(".study-font-option.active");
    if (activeEl) activeEl.scrollIntoView({ block: "center" });
  },

  hideStudyFontMenu() {
    const menu = document.getElementById("study-font-menu");
    if (menu) menu.classList.add("hidden");
    this.openFontMenuLang = null;
  },

  selectStudyFont(lang, fam) {
    this.hideStudyFontMenu();
    const clean = String(fam || "").replace(/"/g, "");
    if (lang === "zh") {
      this.studyFontZh = clean;
      localStorage.setItem("studyspace_font_zh", clean);
      const labelEl = document.querySelector("#study-font-trigger-zh .study-font-trigger-label");
      if (labelEl) {
        labelEl.textContent = clean ? (this.getChineseFontLabel(clean) || clean) : "中文字体";
        labelEl.style.fontFamily = clean ? `'${clean.replace(/'/g, "")}', sans-serif` : "";
      }
    } else {
      this.studyFontEn = clean;
      localStorage.setItem("studyspace_font_en", clean);
      const labelEl = document.querySelector("#study-font-trigger-en .study-font-trigger-label");
      if (labelEl) {
        labelEl.textContent = clean || "English";
        labelEl.style.fontFamily = clean ? `'${clean.replace(/'/g, "")}', sans-serif` : "";
      }
    }
    this.applyStudyTypography();
  },

  stepStudyFontSize(delta) {
    this.studyFontSize = Math.min(24, Math.max(12, (this.studyFontSize || 14) + delta));
    localStorage.setItem("studyspace_font_size", String(this.studyFontSize));
    this.applyStudyTypography();
    const label = document.getElementById("study-font-size-val");
    if (label) label.textContent = `${this.studyFontSize}px`;
  },

  applyStudyTypography() {
    const root = document.documentElement;
    // Put English font FIRST (covers Latin/digits), then Chinese font SECOND (covers CJK automatically)
    const stack = [];
    if (this.studyFontEn) stack.push(`"${this.studyFontEn.replace(/"/g, "")}"`);
    if (this.studyFontZh) stack.push(`"${this.studyFontZh.replace(/"/g, "")}"`);
    if (stack.length) {
      root.style.setProperty("--study-font-family", stack.join(", "));
    } else {
      root.style.removeProperty("--study-font-family");
    }
    root.style.setProperty("--study-font-size", `${this.studyFontSize}px`);
  },

  toast(text) {
    const box = document.getElementById("toast-box");
    const el = document.createElement("div");
    el.className = "toast-msg";
    el.textContent = text;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  },

  getLoaderCaptionForUrl(url, method = "POST") {
    const u = String(url || "");
    if (u.includes("/courses/from-syllabus")) return "Parsing syllabus & building workspace...";
    if (u.includes("/courses/manual")) return "Creating course workspace...";
    if (u.includes("/materials/from-gdrive")) return "Syncing materials from Google Drive...";
    if (u.includes("/gdrive/list-folder")) return "Reading Google Drive folder...";
    if (u.includes("/gdrive/fetch")) return "Importing from Google Drive...";
    if (u.includes("/materials/batch-delete")) return "Removing selected materials...";
    if (u.includes("/assignments")) return "Analyzing assignment & extracting deadline...";
    if (u.includes("/analyze-chapter")) return "Synthesizing structured study guide...";
    if (u.includes("/classroom/ai-reply")) return "Analyzing slide concept...";
    if (u.includes("/threads")) return "Analyzing selected concept...";
    if (u.includes("/quizzes") && u.includes("/submit")) return "Grading answers & compiling review...";
    if (u.includes("/quizzes") && method === "POST") return "Crafting cross-verified practice exam...";
    if (u.includes("/exams") && u.includes("/chapters")) return method === "DELETE" ? "Removing study unit..." : "Adding study unit...";
    if (u.includes("/exams")) return "Analyzing exam scope & matching materials...";
    if (u.includes("/settings/llm/test")) return "Verifying API connection...";
    if (u.includes("/settings/llm")) return "Saving API configuration...";
    if (method === "DELETE") return "Deleting...";
    return "Processing...";
  },

  showGlobalLoader(label = "Processing...") {
    this._globalLoaderCount = (this._globalLoaderCount || 0) + 1;
    const el = document.getElementById("global-loading-overlay");
    const lbl = document.getElementById("global-loading-label");
    if (lbl && label) lbl.textContent = label;
    if (el) el.classList.remove("hidden");
  },

  hideGlobalLoader() {
    this._globalLoaderCount = Math.max(0, (this._globalLoaderCount || 0) - 1);
    if (this._globalLoaderCount === 0) {
      const el = document.getElementById("global-loading-overlay");
      if (el) el.classList.add("hidden");
    }
  },

  async api(url, method = "GET", body = null, { silent = false, loadingText = "" } = {}) {
    const upperMethod = String(method || "GET").toUpperCase();
    const isSilentMicro =
      silent ||
      upperMethod === "GET" ||
      url.includes("/annotations") ||
      url.includes("/marks-sync");
    if (!isSilentMicro) {
      this.showGlobalLoader(loadingText || this.getLoaderCaptionForUrl(url, upperMethod));
    }
    try {
      const opts = { method: upperMethod, headers: {} };
      if (body !== null) {
        opts.headers["Content-Type"] = "application/json";
        opts.body = JSON.stringify(body);
      }
      const res = await fetch(url, opts);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      return data;
    } finally {
      if (!isSilentMicro) this.hideGlobalLoader();
    }
  },

  bindPasteScreenshot() {
    window.addEventListener("paste", async (e) => {
      const modal = document.getElementById("modal-create-assignment");
      if (modal.classList.contains("hidden")) return;
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            this.pendingShot = await fileToBase64(file);
            this.showShotPreview(this.pendingShot.data_base64, "已粘贴剪贴板截图");
          }
        }
      }
    });
  },

  // ==================== LOBBY ====================

  async goLobby() {
    document.getElementById("view-course").classList.add("hidden");
    document.getElementById("view-lobby").classList.remove("hidden");
    this.currentCourse = null;
    await this.loadLobby();
  },

  async loadLobby() {
    const data = await this.api("/api/dashboard");
    this.courses = this.applyCourseOrder(data.courses || []);
    const lobbySub = document.getElementById("lobby-subtitle");
    if (lobbySub) lobbySub.textContent = `${this.getCurrentSemesterLabel()} · ${this.courses.length} 门课程`;
    this.initLobbyLayout();
    this.renderCourseCards();
  },

  initLobbyLayout() {
    const saved = localStorage.getItem("studyspace_lobby_layout") || "rect";
    this.lobbyLayout = ["rect", "square", "row"].includes(saved) ? saved : "rect";
    this.syncLobbyLayoutUI();
  },

  setLobbyLayout(mode) {
    if (!["rect", "square", "row"].includes(mode)) return;
    this.lobbyLayout = mode;
    localStorage.setItem("studyspace_lobby_layout", mode);
    this.syncLobbyLayoutUI();
    this.renderCourseCards();
  },

  syncLobbyLayoutUI() {
    const grid = document.getElementById("courses-grid");
    if (grid) {
      grid.classList.remove("layout-rect", "layout-square", "layout-row");
      grid.classList.add(`layout-${this.lobbyLayout || "rect"}`);
    }
    document.querySelectorAll(".layout-mode-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.layoutMode === (this.lobbyLayout || "rect"));
    });
  },

  applyCourseOrder(courses) {
    try {
      const saved = JSON.parse(localStorage.getItem("studyspace_course_order") || "[]");
      if (!Array.isArray(saved) || !saved.length) return courses;
      const rank = new Map(saved.map((id, idx) => [Number(id), idx]));
      return [...courses].sort((a, b) => {
        const ra = rank.has(a.id) ? rank.get(a.id) : 999999;
        const rb = rank.has(b.id) ? rank.get(b.id) : 999999;
        return ra - rb;
      });
    } catch {
      return courses;
    }
  },

  saveCourseOrder() {
    localStorage.setItem("studyspace_course_order", JSON.stringify(this.courses.map((c) => c.id)));
  },

  onCourseDragStart(e, courseId) {
    this.draggingCourseId = courseId;
    e.dataTransfer.effectAllowed = "move";
    try {
      e.dataTransfer.setData("text/plain", String(courseId));
    } catch {}
    e.currentTarget.classList.add("is-dragging");
  },

  onCourseDragOver(e, targetId) {
    if (!this.draggingCourseId || this.draggingCourseId === targetId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    e.currentTarget.classList.add("drag-target-over");
  },

  onCourseDragLeave(e) {
    e.currentTarget.classList.remove("drag-target-over");
  },

  onCourseDrop(e, targetId) {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-target-over");
    const fromId = this.draggingCourseId;
    this.draggingCourseId = null;
    if (!fromId || fromId === targetId) return;
    const fromIdx = this.courses.findIndex((c) => c.id === fromId);
    const toIdx = this.courses.findIndex((c) => c.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = this.courses.splice(fromIdx, 1);
    this.courses.splice(toIdx, 0, moved);
    this.saveCourseOrder();
    this.renderCourseCards();
  },

  onCourseDragEnd(e) {
    this.draggingCourseId = null;
    e.currentTarget.classList.remove("is-dragging");
    document.querySelectorAll(".course-card.drag-target-over").forEach((el) => el.classList.remove("drag-target-over"));
  },

  openCourseColorPopover(e, courseId) {
    e.stopPropagation();
    const pop = document.getElementById("course-color-popover");
    const course = this.courses.find((c) => c.id === courseId);
    if (!pop || !course) return;
    const currentColor = String(course.theme_color || "#3d5a80").toLowerCase();
    pop.innerHTML = COURSE_COLOR_PALETTE.map(
      (hex) => `
        <button
          type="button"
          class="course-color-swatch ${hex.toLowerCase() === currentColor ? "active" : ""}"
          style="background:${hex};"
          title="${hex}"
          onclick="app.setCourseColor(${courseId}, '${hex}')"
        ></button>
      `
    ).join("");
    const rect = e.currentTarget.getBoundingClientRect();
    const popW = 190;
    const left = Math.min(window.innerWidth - popW - 12, Math.max(12, rect.right - popW));
    const top = Math.min(window.innerHeight - 96, rect.bottom + 8);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.classList.remove("hidden");

    const closeOnce = () => {
      pop.classList.add("hidden");
      document.removeEventListener("click", closeOnce);
    };
    setTimeout(() => document.addEventListener("click", closeOnce), 0);
  },

  async setCourseColor(courseId, hex) {
    const pop = document.getElementById("course-color-popover");
    if (pop) pop.classList.add("hidden");
    const course = this.courses.find((c) => c.id === courseId);
    if (course) {
      course.theme_color = hex;
      this.renderCourseCards();
    }
    try {
      await this.api(`/api/courses/${courseId}`, "PUT", { theme_color: hex }, { silent: true });
    } catch (err) {
      this.toast(err.message);
    }
  },

  renderCourseCards() {
    const grid = document.getElementById("courses-grid");
    this.syncLobbyLayoutUI();
    const isRow = this.lobbyLayout === "row";
    const cardsHtml = this.courses
      .map((c) => {
        const headerCode = c.course_code ? esc(c.course_code) : esc(c.course_name);
        const timeStr = c.schedule_time ? esc(c.schedule_time) : "待补充";
        const profStr = c.professor ? esc(c.professor) : "待补充";
        const creditsHtml = c.credits ? `<span class="card-credits-tag">${esc(c.credits)}</span>` : "";
        const color = c.theme_color || "#3d5a80";

        const metaHtml = isRow
          ? `
              <div class="card-row-meta">
                <div class="card-meta-line">${SVG_CLOCK}<span>${timeStr}</span></div>
                <div class="card-meta-line">${SVG_USER}<span>${profStr}</span></div>
                ${creditsHtml}
              </div>
            `
          : `
              <div>
                <div class="card-meta-line">${SVG_CLOCK}<span>${timeStr}</span></div>
                <div class="card-meta-bottom">
                  <div class="card-meta-line">${SVG_USER}<span>${profStr}</span></div>
                  ${creditsHtml}
                </div>
              </div>
            `;

        return `
          <div
            class="course-card"
            draggable="true"
            ondragstart="app.onCourseDragStart(event, ${c.id})"
            ondragover="app.onCourseDragOver(event, ${c.id})"
            ondragleave="app.onCourseDragLeave(event)"
            ondrop="app.onCourseDrop(event, ${c.id})"
            ondragend="app.onCourseDragEnd(event)"
            onclick="app.enterCourse(${c.id})"
          >
            <div class="card-banner" style="background:${esc(color)}">
              <span class="card-code">${headerCode}</span>
              <div class="card-banner-actions">
                <button type="button" class="card-color-btn" title="切换卡片颜色" onclick="app.openCourseColorPopover(event, ${c.id})">${SVG_EDIT}</button>
                <button type="button" class="card-remove" title="删除课程" onclick="app.removeCourse(event, ${c.id}, '${esc(c.course_name)}')">&times;</button>
              </div>
            </div>
            <div class="card-body">
              <div class="card-name">${esc(c.course_name)}</div>
              ${metaHtml}
            </div>
          </div>
        `;
      })
      .join("");

    grid.innerHTML = `
      ${cardsHtml}
      <div class="course-add-card" onclick="app.openCreateCourseModal()">+ 创建课程</div>
    `;
  },

  // ==================== CREATE COURSE ====================

  openCreateCourseModal() {
    this.pendingSyllabus = null;
    document.getElementById("file-syllabus").value = "";
    document.getElementById("label-syllabus").textContent = "点击上传课程 Syllabus 文件";
    document.getElementById("input-course-name").value = "";
    this.setCreateMode("syllabus");
    document.getElementById("modal-create-course").classList.remove("hidden");
  },

  closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  },

  setCreateMode(mode) {
    const isSyllabus = mode === "syllabus";
    document.getElementById("seg-syllabus").classList.toggle("active", isSyllabus);
    document.getElementById("seg-manual").classList.toggle("active", !isSyllabus);
    document.getElementById("form-syllabus").classList.toggle("hidden", !isSyllabus);
    document.getElementById("form-manual").classList.toggle("hidden", isSyllabus);
  },

  async onSyllabusSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    this.pendingSyllabus = await fileToBase64(file);
    document.getElementById("label-syllabus").textContent = `已选择：${file.name}`;
  },

  async submitSyllabusCourse() {
    if (!this.pendingSyllabus) {
      this.toast("请先选择 Syllabus 文件");
      return;
    }
    const btn = document.getElementById("btn-create-syllabus");
    btn.disabled = true;
    btn.textContent = "解析中...";
    try {
      await this.api("/api/courses/from-syllabus", "POST", { file: this.pendingSyllabus });
      this.closeModal("modal-create-course");
      await this.loadLobby();
    } catch (err) {
      this.toast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "创建课程";
    }
  },

  async submitManualCourse() {
    const name = document.getElementById("input-course-name").value.trim();
    if (!name) {
      this.toast("请输入课程名称");
      return;
    }
    const btn = document.getElementById("btn-create-manual");
    btn.disabled = true;
    try {
      await this.api("/api/courses/manual", "POST", { course_name: name });
      this.closeModal("modal-create-course");
      await this.loadLobby();
    } catch (err) {
      this.toast(err.message);
    } finally {
      btn.disabled = false;
    }
  },

  async removeCourse(e, courseId, name) {
    e.stopPropagation();
    if (!confirm(`确定删除课程「${name}」吗？`)) return;
    await this.api(`/api/courses/${courseId}`, "DELETE");
    await this.loadLobby();
  },

  // ==================== INSIDE COURSE STUDIO ====================

  async enterCourse(courseId, targetTab = "info") {
    const data = await this.api(`/api/courses/${courseId}`);
    this.currentCourse = data.course;
    this.materials = data.materials || [];
    this.assignments = data.assignments || [];
    this.exams = data.exams || [];
    this.textbookTocChapters = data.textbook_toc_chapters || [];
    this.selectedExamId = null;
    this.examStudySpaceOpen = false;
    this.examTestSpaceOpen = false;
    document.body.classList.remove("study-space-open");

    document.getElementById("view-lobby").classList.add("hidden");
    document.getElementById("view-course").classList.remove("hidden");

    const c = this.currentCourse;
    const displayTitle = c.course_code ? `${c.course_code} · ${c.course_name}` : c.course_name;
    document.getElementById("crumb-course-name").textContent = displayTitle;
    document.getElementById("course-main-heading").textContent = displayTitle;

    this.classroomStudySpaceOpen = false;
    this.renderCourseInfoTab();
    this.renderClassroomStudio();
    this.renderAssignmentLobby();
    this.renderExamStudio();
    this.renderKnowledgeBase();

    this.switchTab(targetTab);
  },

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll(".module-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    for (const name of ["info", "classroom", "assignments", "exam", "knowledge"]) {
      document.getElementById(`panel-${name}`).classList.toggle("hidden", name !== tab);
    }
    if (tab !== "classroom" && this.classroomStudySpaceOpen) {
      this.classroomStudySpaceOpen = false;
      document.body.classList.remove("study-space-open");
      this.renderClassroomStudio();
    }
    if (tab === "assignments") {
      document.getElementById("assignment-lobby").classList.remove("hidden");
      document.getElementById("assignment-detail").classList.add("hidden");
    }
  },

  // ==================== TAB 2: 课堂工作室 ====================

  getClassroomMaterials() {
    const raw = (this.materials || []).filter((m) => m.category !== "syllabus" && m.category !== "textbook");
    const cid = this.currentCourse?.id;
    if (!cid) return raw;
    try {
      const saved = JSON.parse(localStorage.getItem(`studyspace_classroom_order_${cid}`) || "[]");
      if (Array.isArray(saved) && saved.length) {
        const rank = new Map(saved.map((id, i) => [Number(id), i]));
        return [...raw].sort((a, b) => {
          const ra = rank.has(a.id) ? rank.get(a.id) : 999999;
          const rb = rank.has(b.id) ? rank.get(b.id) : 999999;
          if (ra !== rb) return ra - rb;
          return String(a.title || "").localeCompare(String(b.title || ""), undefined, { numeric: true, sensitivity: "base" });
        });
      }
    } catch {}
    return [...raw].sort((a, b) =>
      String(a.title || "").localeCompare(String(b.title || ""), undefined, { numeric: true, sensitivity: "base" })
    );
  },

  saveClassroomOrder(list) {
    const cid = this.currentCourse?.id;
    if (!cid) return;
    localStorage.setItem(`studyspace_classroom_order_${cid}`, JSON.stringify(list.map((m) => m.id)));
  },

  openClassroomStudySpace() {
    this.classroomStudySpaceOpen = true;
    this.classroomSlidesCache = this.classroomSlidesCache || {};
    const mats = this.getClassroomMaterials();
    if (!this.classroomActiveMaterialId || !mats.some((m) => m.id === this.classroomActiveMaterialId)) {
      this.classroomActiveMaterialId = mats[0]?.id || null;
    }
    document.body.classList.add("study-space-open");
    this.renderClassroomStudio();
    if (this.classroomActiveMaterialId) {
      this.loadClassroomMaterialView(this.classroomActiveMaterialId);
    }
  },

  closeClassroomStudySpace() {
    this.stopClassroomSpeech();
    this.stopClassroomThinkingCycle();
    this.cancelClassroomAutoCountdown();
    this.classroomStudySpaceOpen = false;
    document.body.classList.remove("study-space-open");
    this.renderClassroomStudio();
  },

  getClassroomMode() {
    const saved = this.classroomMode || localStorage.getItem("studyspace_classroom_mode") || "manual";
    this.classroomMode = saved === "auto" ? "auto" : "manual";
    return this.classroomMode;
  },

  setClassroomMode(mode) {
    this.classroomMode = mode === "auto" ? "auto" : "manual";
    localStorage.setItem("studyspace_classroom_mode", this.classroomMode);
    document.querySelectorAll(".classroom-mode-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cmode === this.classroomMode);
    });
    if (this.classroomMode === "auto") {
      this._lastDominantPage = null;
      this.onClassroomViewerScroll();
    } else {
      this.cancelClassroomAutoCountdown();
    }
  },

  cancelClassroomAutoCountdown() {
    if (this._classroomAutoTimer) {
      clearInterval(this._classroomAutoTimer);
      this._classroomAutoTimer = null;
    }
    this._classroomAutoTargetPage = null;
    const banner = document.getElementById("classroom-auto-banner");
    if (banner) banner.classList.add("hidden");
  },

  getDominantClassroomSlidePage() {
    const viewer = document.getElementById("classroom-slide-viewer");
    if (!viewer) return null;
    const vRect = viewer.getBoundingClientRect();
    const pages = viewer.querySelectorAll(".classroom-continuous-page, .classroom-slide-card[data-page]");
    let bestPage = null;
    let bestVisible = 0;
    for (const el of pages) {
      const r = el.getBoundingClientRect();
      const top = Math.max(vRect.top, r.top);
      const bottom = Math.min(vRect.bottom, r.bottom);
      const visibleH = Math.max(0, bottom - top);
      if (visibleH > bestVisible) {
        bestVisible = visibleH;
        bestPage = Number(el.dataset.page);
      }
    }
    return bestPage;
  },

  scrollToClassroomSlidePage(pageNum) {
    const viewer = document.getElementById("classroom-slide-viewer");
    if (!viewer) return;
    const el = viewer.querySelector(`.classroom-continuous-page[data-page="${pageNum}"], .classroom-slide-card[data-page="${pageNum}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  onClassroomViewerScroll() {
    this.hideClassroomMarkPopover();
    this.hideClassroomSelectionPopover();
    const matId = this.classroomActiveMaterialId;
    if (!matId) return;
    const domPage = this.getDominantClassroomSlidePage();
    if (!domPage) return;
    this.classroomPageByMat = this.classroomPageByMat || {};
    this.classroomPageByMat[matId] = domPage;

    if (this.getClassroomMode() !== "auto") return;
    if (domPage === this._lastDominantPage) return;
    this._lastDominantPage = domPage;

    // If this slide was ALREADY auto-analyzed, jump instantly to its chat block with ZERO waiting!
    const chat = this.loadClassroomMatChat(matId);
    const existingAuto = (chat.messages || []).find((m) => m.autoPage === domPage);
    if (existingAuto) {
      this.cancelClassroomAutoCountdown();
      this.scrollClassroomChatToAutoPage(domPage);
      return;
    }

    // If currently analyzing this exact page, do nothing
    if (this._classroomAutoRunningKey === `${matId}_${domPage}`) return;

    // Otherwise start a sleek 3-second countdown progress bar!
    this.startClassroomAutoCountdown(matId, domPage);
  },

  scrollClassroomChatToAutoPage(pageNum) {
    const msgList = document.getElementById("classroom-ai-messages");
    if (!msgList) return;
    const target = msgList.querySelector(`[data-auto-page="${pageNum}"]`);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    target.classList.remove("anchor-flash");
    void target.offsetWidth;
    target.classList.add("anchor-flash");
    setTimeout(() => target.classList.remove("anchor-flash"), 1100);
  },

  startClassroomAutoCountdown(materialId, pageNum) {
    this.cancelClassroomAutoCountdown();
    this._classroomAutoTargetPage = pageNum;
    const totalMs = 3000;
    const startedAt = Date.now();

    const banner = document.getElementById("classroom-auto-banner");
    const textEl = document.getElementById("classroom-auto-banner-text");
    const fillEl = document.getElementById("classroom-auto-progress-fill");
    if (banner) banner.classList.remove("hidden");

    const tick = () => {
      if (
        this.getClassroomMode() !== "auto" ||
        this.classroomActiveMaterialId !== materialId ||
        this._classroomAutoTargetPage !== pageNum
      ) {
        this.cancelClassroomAutoCountdown();
        return;
      }
      const elapsed = Date.now() - startedAt;
      const remainSec = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      if (textEl) textEl.textContent = `${remainSec} 秒后自动全解第 ${pageNum} 页...`;
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (elapsed >= totalMs) {
        this.cancelClassroomAutoCountdown();
        this.runClassroomAutoSlideAnalysis(materialId, pageNum);
      }
    };
    tick();
    this._classroomAutoTimer = setInterval(tick, 80);
  },

  triggerClassroomAutoNow() {
    const matId = this.classroomActiveMaterialId;
    const pageNum = this._classroomAutoTargetPage;
    this.cancelClassroomAutoCountdown();
    if (matId && pageNum) {
      this.runClassroomAutoSlideAnalysis(matId, pageNum);
    }
  },

  async runClassroomAutoSlideAnalysis(materialId, pageNum) {
    const runKey = `${materialId}_${pageNum}`;
    if (this._classroomAutoRunningKey === runKey) return;
    // Double-check not already analyzed
    const preChat = this.loadClassroomMatChat(materialId);
    if ((preChat.messages || []).some((m) => m.autoPage === pageNum)) {
      this.scrollClassroomChatToAutoPage(pageNum);
      return;
    }

    this._classroomAutoRunningKey = runKey;
    this.classroomAiBusyMatId = materialId;
    this.startClassroomThinkingCycle();
    this.renderClassroomAiPanel(true);

    try {
      const cachedPageData = this.classroomWordsCache?.[`${materialId}_${pageNum}`];
      const res = await this.api(
        "/api/classroom/auto-slide",
        "POST",
        {
          course_id: this.currentCourse?.id || 0,
          material_id: materialId,
          page: pageNum,
          page_text: cachedPageData?.page_text || "",
          caption_context: this.classroomCaptionHistory || this.classroomCaptionFinal || "",
        },
        { silent: true }
      );

      // 1. Append full-slide explanation card to right chat stream
      const latestChat = this.loadClassroomMatChat(materialId);
      latestChat.messages.push({
        id: `auto_${Date.now()}_p${pageNum}`,
        autoPage: pageNum,
        page: pageNum,
        selected_text: `第 ${pageNum} 页全解`,
        role: "assistant",
        content: res.explanation_md || "",
      });
      this.saveClassroomMatChat(materialId, latestChat);

      // 2. Auto-highlight every extracted terminology on Page P's PPT text layer + add to Vocab Bank
      const terms = Array.isArray(res.terminologies) ? res.terminologies : [];
      if (terms.length) {
        this.applyAutoTerminologiesToSlide(materialId, pageNum, terms);
      }
    } catch (err) {
      this.toast(err.message);
    } finally {
      if (this._classroomAutoRunningKey === runKey) this._classroomAutoRunningKey = null;
      if (this.classroomAiBusyMatId === materialId) {
        this.classroomAiBusyMatId = null;
        this.stopClassroomThinkingCycle();
      }
      this.renderClassroomAiPanel(false);
      setTimeout(() => this.scrollClassroomChatToAutoPage(pageNum), 40);
    }
  },

  applyAutoTerminologiesToSlide(materialId, pageNum, terms) {
    // Only process terminologies that are NOT already in the Vocab Bank
    const vocab = this.loadClassroomVocab(materialId);
    const existingNorm = new Set(vocab.map((v) => this.normalizeClassroomTerm(v.term)).filter(Boolean));
    const newEntries = [];
    for (const t of terms) {
      const termStr = String(t.term || "").trim();
      const transStr = String(t.translation || "").trim();
      const normKey = this.normalizeClassroomTerm(termStr);
      if (!termStr || !transStr || !normKey || existingNorm.has(normKey)) continue;
      existingNorm.add(normKey);
      newEntries.push({
        id: `va_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        term: termStr,
        translation: transStr,
        loading: false,
      });
    }
    if (!newEntries.length) return;
    this.saveClassroomVocab(materialId, [...newEntries, ...vocab]);

    // Auto-highlight ONLY the first occurrence of each newly-added term on Page P
    const pageData = this.classroomWordsCache?.[`${materialId}_${pageNum}`];
    const words = pageData?.words || [];
    if (!words.length) return;
    const normWord = (s) => String(s || "").toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
    const normWords = words.map((w) => normWord(w.t));
    const st = this.loadClassroomPageState(materialId, pageNum);

    for (const entry of newEntries) {
      const tokens = String(entry.term || "")
        .split(/\s+/)
        .map(normWord)
        .filter(Boolean);
      if (!tokens.length) continue;
      for (let i = 0; i <= normWords.length - tokens.length; i += 1) {
        let matched = true;
        for (let k = 0; k < tokens.length; k += 1) {
          const wToken = normWords[i + k];
          const tToken = tokens[k];
          if (!(wToken === tToken || (tToken.length >= 4 && wToken.startsWith(tToken)))) {
            matched = false;
            break;
          }
        }
        if (matched) {
          const sIdx = i;
          const eIdx = i + tokens.length - 1;
          const already = (st.marks || []).some((m) => m.start === sIdx && m.end === eIdx);
          if (!already) {
            st.marks.push({
              id: `cm_auto_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              start: sIdx,
              end: eIdx,
              text: entry.term,
              hl: "blue",
              ul: "",
            });
          }
          // Only highlight the first occurrence on this slide
          break;
        }
      }
    }
    this.saveClassroomPageState(materialId, pageNum, st);
    this.applyClassroomWordMarks(materialId, pageNum);
  },

  selectClassroomMaterial(materialId) {
    this.classroomActiveMaterialId = materialId;
    document.querySelectorAll(".classroom-file-tab").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.matId) === materialId);
    });
    this.loadClassroomMaterialView(materialId);
  },

  async loadClassroomMaterialView(materialId) {
    const viewer = document.getElementById("classroom-slide-viewer");
    if (!viewer) return;
    const mat = (this.materials || []).find((m) => m.id === materialId);
    if (!mat) {
      viewer.innerHTML = `<div class="classroom-viewer-empty">请先在资料知识库上传 PPT 或 PDF 文件</div>`;
      return;
    }

    this.classroomSlidesCache = this.classroomSlidesCache || {};
    this.classroomPageByMat = this.classroomPageByMat || {};

    let meta = this.classroomSlidesCache[materialId];
    if (!meta) {
      viewer.innerHTML = `<div class="classroom-viewer-empty">正在加载课件...</div>`;
      try {
        meta = await this.api(`/api/materials/${materialId}/slides`, "GET", null, { silent: true });
        this.classroomSlidesCache[materialId] = meta;
      } catch (err) {
        const fname = String(mat.filename || mat.title || "").toLowerCase();
        if (fname.endsWith(".pdf")) {
          viewer.innerHTML = `<iframe class="classroom-pdf-iframe" src="${esc(mat.stored_path)}#toolbar=0&view=Fit" title="${esc(mat.title)}"></iframe>`;
          return;
        }
        viewer.innerHTML = `<div class="classroom-viewer-empty">请重启启动脚本以启用分页预览（${esc(err.message)}）</div>`;
        return;
      }
    }

    if (this.classroomActiveMaterialId !== materialId) return;
    this.renderClassroomContinuousSlides(viewer, materialId, meta);
  },

  renderClassroomContinuousSlides(viewer, materialId, meta) {
    if (!viewer || !meta) return;
    if (this._classroomSlideObserver) {
      this._classroomSlideObserver.disconnect();
      this._classroomSlideObserver = null;
    }

    if (meta.mode === "pdf_pages") {
      const total = Math.max(1, Number(meta.total_pages || 1));
      const ratio = Number(meta.aspect_ratio || 1.7778);
      viewer.style.aspectRatio = "";
      viewer.innerHTML = `
        <div class="classroom-slides-stack classroom-continuous-stack">
          ${Array.from({ length: total }, (_, idx) => {
            const p = idx + 1;
            return `
              <div class="classroom-continuous-page" data-page="${p}" style="aspect-ratio:${ratio};">
                <img class="classroom-slide-img" data-src="/api/materials/${materialId}/page/${p}" alt="Slide ${p}" loading="lazy" draggable="false" />
                <div class="classroom-text-layer" data-page="${p}" onmouseup="app.onClassroomTextMouseUp(event, ${p})" onclick="app.onClassroomTextClick(event, ${p})"></div>
                <span class="classroom-page-corner">${p} / ${total}</span>
              </div>
            `;
          }).join("")}
        </div>
      `;

      // Lazy-load PNG + selectable text layer as each slide nears the viewport
      const obs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const pageEl = entry.target;
            const p = Number(pageEl.dataset.page);
            const img = pageEl.querySelector("img[data-src]");
            if (img && !img.getAttribute("src")) {
              img.setAttribute("src", img.getAttribute("data-src"));
            }
            if (!pageEl.dataset.wordsLoaded) {
              pageEl.dataset.wordsLoaded = "1";
              this.loadClassroomPageWords(materialId, p, pageEl.querySelector(".classroom-text-layer"));
            }
          }
        },
        { root: viewer, rootMargin: "600px 0px" }
      );
      viewer.querySelectorAll(".classroom-continuous-page").forEach((el) => obs.observe(el));
      this._classroomSlideObserver = obs;
      this.classroomPageByMat[materialId] = this.classroomPageByMat[materialId] || 1;
      this.renderClassroomAiPanel();
      return;
    }

    if (meta.mode === "pdf" && meta.url) {
      viewer.style.aspectRatio = "";
      viewer.innerHTML = `<iframe class="classroom-pdf-iframe" src="${esc(meta.url)}#view=FitH" title="${esc(meta.title || "")}"></iframe>`;
      return;
    }

    const slides = meta.slides || [];
    if (!slides.length) {
      viewer.innerHTML = `<div class="classroom-viewer-empty">该文件暂无可预览页面</div>`;
      return;
    }
    viewer.style.aspectRatio = "";
    viewer.innerHTML = `
      <div class="classroom-slides-stack">
        ${slides
          .map(
            (sl) => `
              <div class="classroom-slide-card" data-page="${sl.page}" onmouseup="app.onClassroomTextMouseUp(event, ${sl.page})">
                <div class="classroom-slide-page">Slide ${sl.page}</div>
                <div class="classroom-slide-title">${esc(sl.title || "")}</div>
                ${
                  (sl.lines || []).length
                    ? `<ul class="classroom-slide-lines">${sl.lines.map((ln) => `<li>${esc(ln)}</li>`).join("")}</ul>`
                    : ""
                }
              </div>
            `
          )
          .join("")}
      </div>
    `;
    this.classroomPageByMat[materialId] = 1;
    this.classroomCurrentPageText = slides.map((s) => `${s.title || ""}\n${(s.lines || []).join("\n")}`).join("\n\n").slice(0, 8000);
    this.renderClassroomAiPanel();
  },

  getClassroomStoreKey(materialId) {
    return `studyspace_classroom_state_${materialId}`;
  },

  loadClassroomPageState(materialId, pageNum) {
    try {
      const all = JSON.parse(localStorage.getItem(this.getClassroomStoreKey(materialId)) || "{}");
      const key = String(pageNum);
      if (!all[key]) all[key] = { marks: [], threads: [] };
      return all[key];
    } catch {
      return { marks: [], threads: [] };
    }
  },

  saveClassroomPageState(materialId, pageNum, state) {
    try {
      const all = JSON.parse(localStorage.getItem(this.getClassroomStoreKey(materialId)) || "{}");
      all[String(pageNum)] = state;
      localStorage.setItem(this.getClassroomStoreKey(materialId), JSON.stringify(all));
    } catch {}
  },

  async loadClassroomPageWords(materialId, pageNum, targetLayerEl = null) {
    this.classroomWordsCache = this.classroomWordsCache || {};
    const cacheKey = `${materialId}_${pageNum}`;
    let data = this.classroomWordsCache[cacheKey];
    if (!data) {
      try {
        data = await this.api(`/api/materials/${materialId}/page-words/${pageNum}`, "GET", null, { silent: true });
        this.classroomWordsCache[cacheKey] = data;
      } catch {
        data = { words: [], page_text: "" };
      }
    }
    if (this.classroomActiveMaterialId !== materialId) return;
    const layer =
      targetLayerEl ||
      document.querySelector(`.classroom-text-layer[data-page="${pageNum}"]`) ||
      document.getElementById("classroom-text-layer");
    if (!layer) return;
    const words = data.words || [];
    const layerH = layer.clientHeight || 480;
    layer.innerHTML = words
      .map((w, idx) => {
        const fs = Math.max(10, Math.round((layerH * (w.h / 100)) * 0.92));
        return `<span class="classroom-word" data-widx="${idx}" style="left:${w.l}%;top:${w.y}%;width:${w.w}%;height:${w.h}%;font-size:${fs}px;line-height:${fs}px;">${esc(w.t)} </span>`;
      })
      .join("");
    this.applyClassroomWordMarks(materialId, pageNum, layer);
  },

  applyClassroomWordMarks(materialId, pageNum, targetLayerEl = null) {
    const layer =
      targetLayerEl ||
      document.querySelector(`.classroom-text-layer[data-page="${pageNum}"]`) ||
      document.getElementById("classroom-text-layer");
    if (!layer) return;
    const st = this.loadClassroomPageState(materialId, pageNum);
    const wordEls = layer.querySelectorAll(".classroom-word");
    wordEls.forEach((el) => {
      el.className = "classroom-word";
      el.removeAttribute("data-mark-id");
      el.removeAttribute("data-thread-id");
    });

    for (const mk of st.marks || []) {
      for (let i = mk.start; i <= mk.end; i += 1) {
        const el = wordEls[i];
        if (!el) continue;
        if (mk.hl) el.classList.add(`cw-hl-${mk.hl}`, "cw-marked");
        if (mk.ul) el.classList.add(`cw-ul-${mk.ul}`, "cw-marked");
        el.setAttribute("data-mark-id", mk.id);
      }
    }

    for (const th of st.threads || []) {
      if (th.start === undefined || th.start === null) continue;
      for (let i = th.start; i <= th.end; i += 1) {
        const el = wordEls[i];
        if (!el) continue;
        el.classList.add("cw-thread");
        if (th.id === this.classroomActiveThreadId) el.classList.add("active");
        el.setAttribute("data-thread-id", th.id);
      }
    }
  },

  hideClassroomSelectionPopover() {
    const pop = document.getElementById("classroom-selection-popover");
    if (pop) pop.classList.add("hidden");
  },

  updateClassroomInputPlaceholder() {
    const inp = document.getElementById("input-classroom-ai");
    if (!inp) return;
    const rawText =
      this.classroomLiveSelection?.text ||
      this.classroomDraftAnchor?.selected_text ||
      "";
    if (rawText) {
      const display = rawText.length > 26 ? `${rawText.slice(0, 26)}…` : rawText;
      inp.placeholder = `针对「${display}」提问...`;
    } else {
      inp.placeholder = "输入问题，或划选 PPT 文字提问...";
    }
  },

  onClassroomTextMouseUp(e, pageNum = null) {
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        this.hideClassroomSelectionPopover();
        this.classroomLiveSelection = null;
        this.classroomDraftAnchor = null;
        this.updateClassroomInputPlaceholder();
        return;
      }
      const text = sel.toString().trim();
      if (!text) {
        this.hideClassroomSelectionPopover();
        this.classroomLiveSelection = null;
        this.classroomDraftAnchor = null;
        this.updateClassroomInputPlaceholder();
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;

      const matId = this.classroomActiveMaterialId;
      const p = pageNum || this.classroomPageByMat?.[matId] || 1;
      this.classroomPageByMat[matId] = p;

      let startIdx = null;
      let endIdx = null;
      const layer = document.querySelector(`.classroom-text-layer[data-page="${p}"]`);
      if (layer && layer.contains(range.commonAncestorContainer)) {
        const allWords = layer.querySelectorAll(".classroom-word");
        allWords.forEach((el, idx) => {
          if (sel.containsNode(el, true)) {
            if (startIdx === null) startIdx = idx;
            endIdx = idx;
          }
        });
      }
      const cachedPageData = this.classroomWordsCache?.[`${matId}_${p}`];
      if (cachedPageData?.page_text) {
        this.classroomCurrentPageText = cachedPageData.page_text;
      }
      // Build exact surrounding context sentence around the selected words
      let contextSnippet = "";
      if (cachedPageData?.words?.length && startIdx !== null && endIdx !== null) {
        const s0 = Math.max(0, startIdx - 14);
        const s1 = Math.min(cachedPageData.words.length - 1, endIdx + 14);
        contextSnippet = cachedPageData.words
          .slice(s0, s1 + 1)
          .map((w) => w.t)
          .join(" ");
      } else {
        contextSnippet = (this.classroomCurrentPageText || "").slice(0, 400);
      }

      this.classroomPendingSelection = {
        materialId: matId,
        page: p,
        text,
        start: startIdx,
        end: endIdx,
        context_snippet: contextSnippet,
      };
      this.classroomLiveSelection = { ...this.classroomPendingSelection };
      this.classroomDraftAnchor = null;
      this.updateClassroomInputPlaceholder();

      const pop = document.getElementById("classroom-selection-popover");
      if (!pop) return;
      pop.classList.remove("hidden");
      // .selection-ask-popover uses transform: translate(-50%, -100%), so left = center X, top = bottom edge of popover
      const popW = pop.offsetWidth || 340;
      const popH = pop.offsetHeight || 38;
      const minCenterX = popW / 2 + 12;
      const maxCenterX = window.innerWidth - popW / 2 - 12;
      const centerX = Math.min(maxCenterX, Math.max(minCenterX, rect.left + rect.width / 2));
      let topY = rect.top - 8;
      if (topY - popH < 12) {
        topY = rect.bottom + popH + 8;
      }
      pop.style.left = `${centerX}px`;
      pop.style.top = `${topY}px`;
    }, 10);
  },

  loadClassroomVocab(materialId) {
    try {
      const list = JSON.parse(localStorage.getItem(`studyspace_classroom_vocab_${materialId}`) || "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  },

  saveClassroomVocab(materialId, list) {
    try {
      localStorage.setItem(`studyspace_classroom_vocab_${materialId}`, JSON.stringify(list));
    } catch {}
  },

  async translateClassroomSelection() {
    const sel = this.classroomPendingSelection;
    this.hideClassroomSelectionPopover();
    this.classroomLiveSelection = null;
    this.updateClassroomInputPlaceholder();
    window.getSelection()?.removeAllRanges();
    if (!sel || !sel.text || !sel.materialId) return;

    const matId = sel.materialId;
    const tempId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const list = this.loadClassroomVocab(matId);
    list.unshift({
      id: tempId,
      term: sel.text,
      translation: "",
      loading: true,
    });
    this.saveClassroomVocab(matId, list);
    this.renderClassroomAiPanel();

    try {
      const res = await this.api(
        "/api/classroom/translate",
        "POST",
        {
          course_id: this.currentCourse?.id || 0,
          selected_text: sel.text,
          context_snippet: sel.context_snippet || "",
        },
        { silent: true }
      );
      const latest = this.loadClassroomVocab(matId);
      const item = latest.find((x) => x.id === tempId);
      if (item) {
        item.term = res.term || sel.text;
        item.translation = res.translation || "";
        item.loading = false;
        // Deduplicate older identical term
        const deduped = [item, ...latest.filter((x) => x.id !== tempId && x.term.toLowerCase() !== item.term.toLowerCase())];
        this.saveClassroomVocab(matId, deduped);
      }
    } catch (err) {
      const latest = this.loadClassroomVocab(matId).filter((x) => x.id !== tempId);
      this.saveClassroomVocab(matId, latest);
      this.toast(err.message);
    }
    this.renderClassroomAiPanel();
  },

  normalizeClassroomTerm(text) {
    return String(text || "")
      .trim()
      .toLowerCase()
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "")
      .replace(/\s+/g, " ");
  },

  deleteClassroomVocab(vocabId) {
    const matId = this.classroomActiveMaterialId;
    if (!matId) return;
    const msgListBefore = document.getElementById("classroom-ai-messages");
    const savedChatScroll = msgListBefore ? msgListBefore.scrollTop : 0;

    const current = this.loadClassroomVocab(matId);
    const removed = current.find((v) => v.id === vocabId);
    const next = current.filter((v) => v.id !== vocabId);
    this.saveClassroomVocab(matId, next);

    // Also remove matching highlight mark(s) from all PPT slides of this material
    const normTerm = this.normalizeClassroomTerm(removed?.term);
    if (normTerm) {
      const storeKey = this.getClassroomStoreKey(matId);
      try {
        const all = JSON.parse(localStorage.getItem(storeKey) || "{}");
        const affectedPages = [];
        for (const [pKey, st] of Object.entries(all)) {
          const beforeLen = (st?.marks || []).length;
          if (beforeLen) {
            st.marks = st.marks.filter((m) => this.normalizeClassroomTerm(m.text) !== normTerm);
            if (st.marks.length !== beforeLen) {
              affectedPages.push(Number(pKey));
            }
          }
        }
        localStorage.setItem(storeKey, JSON.stringify(all));
        affectedPages.forEach((p) => this.applyClassroomWordMarks(matId, p));
      } catch {}
    }

    this.renderClassroomAiPanel(false);
    const msgListAfter = document.getElementById("classroom-ai-messages");
    if (msgListAfter) msgListAfter.scrollTop = savedChatScroll;
  },

  clearClassroomVocab() {
    const matId = this.classroomActiveMaterialId;
    if (!matId) return;
    this.saveClassroomVocab(matId, []);
    this.renderClassroomAiPanel();
  },

  loadClassroomMatChat(materialId) {
    try {
      const key = `studyspace_classroom_chat_${materialId}`;
      const raw = JSON.parse(localStorage.getItem(key) || "null");
      if (raw && Array.isArray(raw.messages)) return raw;
      // Migrate any legacy per-page threads once so existing history is preserved
      const legacy = JSON.parse(localStorage.getItem(this.getClassroomStoreKey(materialId)) || "{}");
      const migrated = [];
      for (const [pKey, st] of Object.entries(legacy || {})) {
        for (const th of st.threads || []) {
          const anchorId = th.id;
          for (let i = 0; i < (th.messages || []).length; i += 1) {
            const m = th.messages[i];
            migrated.push({
              id: `${anchorId}_${i}`,
              anchorId: i === 0 ? anchorId : "",
              page: Number(pKey) || 1,
              selected_text: i === 0 ? th.selected_text : "",
              role: m.role,
              content: m.content,
            });
          }
        }
      }
      const fresh = { messages: migrated };
      localStorage.setItem(key, JSON.stringify(fresh));
      return fresh;
    } catch {
      return { messages: [] };
    }
  },

  saveClassroomMatChat(materialId, chatObj) {
    try {
      localStorage.setItem(`studyspace_classroom_chat_${materialId}`, JSON.stringify(chatObj));
    } catch {}
  },

  hideClassroomMarkPopover() {
    const pop = document.getElementById("classroom-mark-popover");
    if (pop) pop.classList.add("hidden");
    this.classroomClickedMark = null;
  },

  onClassroomTextClick(e, pageNum = null) {
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;
    this.hideClassroomSelectionPopover();
    const wordEl = e.target?.closest?.(".classroom-word");
    if (!wordEl) {
      this.hideClassroomMarkPopover();
      return;
    }

    const matId = this.classroomActiveMaterialId;
    const page = pageNum || this.classroomPageByMat?.[matId] || 1;
    this.classroomPageByMat[matId] = page;
    const threadId = wordEl.getAttribute("data-thread-id");
    const markId = wordEl.getAttribute("data-mark-id");

    if (!threadId && !markId) {
      this.hideClassroomMarkPopover();
      return;
    }

    // If it's a conversation anchor, immediately scroll the right chat to that exact Q&A!
    const st = this.loadClassroomPageState(matId, page);
    if (threadId) {
      this.classroomActiveThreadId = threadId;
      this.applyClassroomWordMarks(matId, page);
      this.scrollClassroomChatToAnchor(threadId);
    }

    // Center & flash the matching terminology in the vocab box if present
    let clickedTerm = "";
    if (markId) {
      const mk = (st.marks || []).find((m) => m.id === markId);
      if (mk && mk.text) clickedTerm = mk.text;
    }
    if (!clickedTerm && threadId) {
      const th = (st.threads || []).find((t) => t.id === threadId);
      if (th && th.selected_text) clickedTerm = th.selected_text;
    }
    if (!clickedTerm) clickedTerm = (wordEl.textContent || "").trim();
    if (clickedTerm) {
      this.scrollClassroomVocabToTerm(clickedTerm);
    }

    // Show sleek floating delete popover right above the clicked word
    this.classroomClickedMark = { matId, page, threadId: threadId || null, markId: markId || null };
    const pop = document.getElementById("classroom-mark-popover");
    const delAnchorBtn = document.getElementById("btn-classroom-del-anchor");
    const delMarkBtn = document.getElementById("btn-classroom-del-mark");
    if (!pop) return;
    if (delAnchorBtn) delAnchorBtn.classList.toggle("hidden", !threadId);
    if (delMarkBtn) delMarkBtn.classList.toggle("hidden", !markId);
    pop.classList.remove("hidden");

    const rect = wordEl.getBoundingClientRect();
    // .mark-hover-popover uses transform: translate(-50%, -100%), so left = center X, top = bottom edge of popover
    const popW = pop.offsetWidth || 84;
    const popH = pop.offsetHeight || 32;
    const centerX = Math.min(window.innerWidth - popW / 2 - 12, Math.max(popW / 2 + 12, rect.left + rect.width / 2));
    let topY = rect.top - 6;
    if (topY - popH < 12) topY = rect.bottom + popH + 6;
    pop.style.left = `${centerX}px`;
    pop.style.top = `${topY}px`;
  },

  deleteClickedClassroomAnchor() {
    const info = this.classroomClickedMark;
    this.hideClassroomMarkPopover();
    if (!info || !info.threadId) return;
    // Only delete the slide anchor pin — keep the conversation messages intact in the right chat!
    const st = this.loadClassroomPageState(info.matId, info.page);
    st.threads = (st.threads || []).filter((t) => t.id !== info.threadId);
    this.saveClassroomPageState(info.matId, info.page, st);
    if (this.classroomActiveThreadId === info.threadId) {
      this.classroomActiveThreadId = null;
    }
    this.applyClassroomWordMarks(info.matId, info.page);
  },

  deleteClickedClassroomMark() {
    const info = this.classroomClickedMark;
    this.hideClassroomMarkPopover();
    if (!info || !info.markId) return;
    const st = this.loadClassroomPageState(info.matId, info.page);
    const removedMark = (st.marks || []).find((m) => m.id === info.markId);
    st.marks = (st.marks || []).filter((m) => m.id !== info.markId);
    this.saveClassroomPageState(info.matId, info.page, st);
    this.applyClassroomWordMarks(info.matId, info.page);

    // Also remove the matching word from the vocab list if present
    const normText = this.normalizeClassroomTerm(removedMark?.text);
    if (normText) {
      const vocabList = this.loadClassroomVocab(info.matId);
      const nextVocab = vocabList.filter((v) => this.normalizeClassroomTerm(v.term) !== normText);
      if (nextVocab.length !== vocabList.length) {
        const msgListBefore = document.getElementById("classroom-ai-messages");
        const savedChatScroll = msgListBefore ? msgListBefore.scrollTop : 0;
        this.saveClassroomVocab(info.matId, nextVocab);
        this.renderClassroomAiPanel(false);
        const msgListAfter = document.getElementById("classroom-ai-messages");
        if (msgListAfter) msgListAfter.scrollTop = savedChatScroll;
      }
    }
  },

  scrollClassroomVocabToTerm(termText) {
    const clean = String(termText || "")
      .trim()
      .toLowerCase()
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "");
    if (!clean) return false;
    const list = document.querySelector("#classroom-vocab-box .classroom-vocab-list");
    if (!list) return false;
    const rows = Array.from(list.querySelectorAll(".classroom-vocab-row[data-vocab-term]"));
    if (!rows.length) return false;

    let target = rows.find((r) => (r.getAttribute("data-vocab-term") || "") === clean);
    if (!target) {
      target = rows.find((r) => {
        const rt = r.getAttribute("data-vocab-term") || "";
        return rt && (rt.includes(clean) || clean.includes(rt));
      });
    }
    if (!target) return false;

    const listRect = list.getBoundingClientRect();
    const rowRect = target.getBoundingClientRect();
    const targetTop = list.scrollTop + (rowRect.top - listRect.top) - list.clientHeight / 2 + rowRect.height / 2;
    list.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });

    target.classList.remove("vocab-flash");
    void target.offsetWidth;
    target.classList.add("vocab-flash");
    setTimeout(() => target.classList.remove("vocab-flash"), 1250);
    return true;
  },

  scrollClassroomChatToAnchor(anchorId) {
    const msgList = document.getElementById("classroom-ai-messages");
    if (!msgList) return;
    const target = msgList.querySelector(`[data-anchor-id="${anchorId}"]`);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.remove("anchor-flash");
    void target.offsetWidth;
    target.classList.add("anchor-flash");
    setTimeout(() => target.classList.remove("anchor-flash"), 1100);
  },

  applyClassroomMark(kind, color) {
    const sel = this.classroomPendingSelection;
    this.hideClassroomSelectionPopover();
    this.classroomLiveSelection = null;
    this.updateClassroomInputPlaceholder();
    window.getSelection()?.removeAllRanges();
    if (!sel || sel.start === null || sel.end === null) {
      this.toast("当前页面仅支持在 PDF 幻灯片上添加高亮与下划线");
      return;
    }
    const st = this.loadClassroomPageState(sel.materialId, sel.page);
    const existing = (st.marks || []).find((m) => m.start === sel.start && m.end === sel.end);
    if (existing) {
      if (kind === "highlight") existing.hl = color;
      else existing.ul = color;
    } else {
      st.marks.push({
        id: `cm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        start: sel.start,
        end: sel.end,
        text: sel.text,
        hl: kind === "highlight" ? color : "",
        ul: kind === "underline" ? color : "",
      });
    }
    this.saveClassroomPageState(sel.materialId, sel.page, st);
    this.applyClassroomWordMarks(sel.materialId, sel.page);
  },

  async startClassroomAiBranch(autoExplain) {
    const sel = this.classroomPendingSelection;
    this.hideClassroomSelectionPopover();
    window.getSelection()?.removeAllRanges();
    if (!sel || !sel.text) return;

    const anchorId = `ca_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const st = this.loadClassroomPageState(sel.materialId, sel.page);
    st.threads.push({
      id: anchorId,
      selected_text: sel.text,
      context_snippet: sel.context_snippet || "",
      start: sel.start,
      end: sel.end,
    });
    this.saveClassroomPageState(sel.materialId, sel.page, st);
    this.classroomActiveThreadId = anchorId;
    this.classroomDraftAnchor = {
      anchorId,
      materialId: sel.materialId,
      page: sel.page,
      selected_text: sel.text,
      context_snippet: sel.context_snippet || "",
    };
    this.applyClassroomWordMarks(sel.materialId, sel.page);
    this.renderClassroomAiPanel();

    if (autoExplain) {
      await this.sendClassroomAiQuestion("", this.classroomDraftAnchor);
    } else {
      setTimeout(() => {
        const inp = document.getElementById("input-classroom-ai");
        if (inp) {
          inp.placeholder = `针对「${sel.text}」提问...`;
          inp.focus();
        }
      }, 30);
    }
  },

  startClassroomThinkingCycle() {
    this.stopClassroomThinkingCycle();
    const phrases = ["Analyzing...", "Thinking...", "Connecting context...", "Summarizing..."];
    this._classroomThinkIdx = 0;
    this._classroomThinkTimer = setInterval(() => {
      this._classroomThinkIdx = (this._classroomThinkIdx + 1) % phrases.length;
      const el = document.getElementById("classroom-thinking-phrase");
      if (el) el.textContent = phrases[this._classroomThinkIdx];
    }, 2000);
  },

  stopClassroomThinkingCycle() {
    if (this._classroomThinkTimer) {
      clearInterval(this._classroomThinkTimer);
      this._classroomThinkTimer = null;
    }
  },

  async sendClassroomAiQuestion(explicitQuestion = null, anchorOverride = null) {
    const matId = this.classroomActiveMaterialId;
    if (!matId) return;
    const inp = document.getElementById("input-classroom-ai");
    const qText = explicitQuestion !== null ? explicitQuestion : (inp ? inp.value.trim() : "");
    if (explicitQuestion === null && !qText) return;
    if (inp && explicitQuestion === null) {
      inp.value = "";
      inp.placeholder = "输入问题，或划选 PPT 文字提问...";
    }

    let anchor = anchorOverride || this.classroomDraftAnchor || null;
    // If user selected text on the PPT and typed directly in the input box without clicking 「定向提问」,
    // automatically create the slide anchor thread with the exact same effect as 「定向提问」!
    if (!anchor && this.classroomLiveSelection && this.classroomLiveSelection.materialId === matId && this.classroomLiveSelection.text) {
      const sel = this.classroomLiveSelection;
      const newAnchorId = `ca_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const st = this.loadClassroomPageState(sel.materialId, sel.page);
      st.threads.push({
        id: newAnchorId,
        selected_text: sel.text,
        context_snippet: sel.context_snippet || "",
        start: sel.start,
        end: sel.end,
      });
      this.saveClassroomPageState(sel.materialId, sel.page, st);
      this.classroomActiveThreadId = newAnchorId;
      this.applyClassroomWordMarks(sel.materialId, sel.page);
      anchor = {
        anchorId: newAnchorId,
        materialId: sel.materialId,
        page: sel.page,
        selected_text: sel.text,
        context_snippet: sel.context_snippet || "",
      };
    }
    this.classroomDraftAnchor = null;
    this.classroomLiveSelection = null;
    this.hideClassroomSelectionPopover();
    window.getSelection()?.removeAllRanges();

    const page = anchor?.page || this.classroomPageByMat?.[matId] || 1;
    const selectedText = anchor?.selected_text || qText;
    const contextSnippet = anchor?.context_snippet || (this.classroomCurrentPageText || "").slice(0, 400);
    const anchorId = anchor?.anchorId || "";

    const chat = this.loadClassroomMatChat(matId);
    const historyForApi = (chat.messages || []).slice(-10).map((m) => ({ role: m.role, content: m.content }));

    chat.messages.push({
      id: `m_${Date.now()}_u`,
      anchorId,
      page,
      selected_text: anchor?.selected_text || "",
      role: "user",
      content: qText || `自动解析「${selectedText}」`,
    });
    this.saveClassroomMatChat(matId, chat);

    this.classroomAiBusyMatId = matId;
    this.startClassroomThinkingCycle();
    this.renderClassroomAiPanel(true);

    try {
      const res = await this.api(
        "/api/classroom/ai-reply",
        "POST",
        {
          course_id: this.currentCourse?.id || 0,
          material_id: matId,
          page,
          selected_text: selectedText,
          context_snippet: contextSnippet,
          page_text: this.classroomCurrentPageText || "",
          caption_context: this.classroomCaptionHistory || this.classroomCaptionFinal || "",
          messages: historyForApi,
          user_question: qText,
        },
        { silent: true }
      );
      const latestChat = this.loadClassroomMatChat(matId);
      if (res?.reply) {
        latestChat.messages.push({
          id: `m_${Date.now()}_a`,
          anchorId: "",
          page,
          selected_text: "",
          role: "assistant",
          content: res.reply,
        });
        this.saveClassroomMatChat(matId, latestChat);
      }
    } catch (err) {
      this.toast(err.message);
    } finally {
      if (this.classroomAiBusyMatId === matId) {
        this.classroomAiBusyMatId = null;
        this.stopClassroomThinkingCycle();
      }
      this.renderClassroomAiPanel(true);
    }
  },

  renderClassroomAiPanel(scrollToBottom = false) {
    const panel = document.getElementById("classroom-side-reserve");
    if (!panel) return;
    const matId = this.classroomActiveMaterialId;
    if (!matId) {
      panel.innerHTML = "";
      return;
    }

    const chat = this.loadClassroomMatChat(matId);
    const msgs = chat.messages || [];
    const isThinking = this.classroomAiBusyMatId === matId;
    const phrases = ["Analyzing...", "Thinking...", "Connecting context...", "Summarizing..."];
    const curPhrase = phrases[(this._classroomThinkIdx || 0) % phrases.length];
    const thinkingHtml = isThinking
      ? `
        <div class="classroom-inline-thinking">
          <svg class="classroom-mini-loader-svg" viewBox="0 0 160 100" aria-hidden="true">
            <path class="sp-w-path" pathLength="100" d="M 52 24 L 64 74 L 80 28 L 96 74 L 108 24" />
            <line class="sp-bar-top" x1="42" y1="38" x2="118" y2="38" />
            <line class="sp-bar-bottom" x1="47" y1="54" x2="113" y2="54" />
          </svg>
          <span id="classroom-thinking-phrase" class="classroom-thinking-shimmer">${curPhrase}</span>
        </div>
      `
      : "";

    const msgsHtml = msgs.length
      ? msgs
          .map((m) => {
            if (m.role === "user") {
              const tagHtml = m.selected_text
                ? `<div class="classroom-ai-anchor-tag" title="${esc(m.selected_text)}">
                    <span class="classroom-ai-anchor-label">P.${m.page || 1} · 「${esc(m.selected_text)}」</span>
                    <button type="button" class="classroom-ai-anchor-del" title="删除此条对话及原文蓝色高亮" aria-label="删除" onclick="app.deleteClassroomChatTurn('${esc(m.id)}')">
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"/></svg>
                    </button>
                  </div>`
                : "";
              return `
                <div class="classroom-ai-turn" ${m.anchorId ? `data-anchor-id="${esc(m.anchorId)}"` : ""}>
                  ${tagHtml}
                  <div class="thread-msg-user">${esc(m.content)}</div>
                </div>
              `;
            }
            if (m.autoPage) {
              return `
                <div class="classroom-ai-turn" data-auto-page="${m.autoPage}">
                  <div class="classroom-ai-anchor-tag">
                    <span class="classroom-ai-anchor-label">P.${m.autoPage} · 全解解析</span>
                    <button type="button" class="classroom-ai-anchor-del" title="删除该页全解解析" aria-label="删除" onclick="app.deleteClassroomChatTurn('${esc(m.id)}')">
                      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"/></svg>
                    </button>
                  </div>
                  <div class="thread-msg-assistant md-content">${this.renderMarkdown(m.content)}</div>
                </div>
              `;
            }
            return `<div class="thread-msg-assistant md-content">${this.renderMarkdown(m.content)}</div>`;
          })
          .join("") + thinkingHtml
      : thinkingHtml ||
        `<div class="classroom-viewer-empty" style="font-size:13px;">直接提问，或在左侧 PPT 划选任意文字解析</div>`;

    const draftSourceText = this.classroomLiveSelection?.text || this.classroomDraftAnchor?.selected_text || "";
    const draftDisplay = draftSourceText.length > 26 ? `${draftSourceText.slice(0, 26)}…` : draftSourceText;
    const draftPlaceholder = draftDisplay
      ? `针对「${draftDisplay}」提问...`
      : "输入问题，或划选 PPT 文字提问...";

    const vocabPanel = document.getElementById("classroom-vocab-box");
    if (vocabPanel) {
      const vocabList = this.loadClassroomVocab(matId);
      const vocabRowsHtml = vocabList.length
        ? vocabList
            .map(
              (v) => `
                <div class="classroom-vocab-row" data-vocab-term="${esc(String(v.term || "").trim().toLowerCase())}">
                  <span class="classroom-vocab-en">${esc(v.term)}</span>
                  <span class="classroom-vocab-zh">${
                    v.loading ? `<span class="classroom-thinking-shimmer">Translating...</span>` : esc(v.translation)
                  }</span>
                  <button type="button" class="classroom-vocab-del" title="删除" onclick="app.deleteClassroomVocab('${esc(v.id)}')">&times;</button>
                </div>
              `
            )
            .join("")
        : `<div class="muted-placeholder" style="font-size:12px;text-align:center;margin:auto;padding:8px;">划选 PPT 单词点「翻译」，生词会显示在这里</div>`;
      vocabPanel.innerHTML = `<div class="classroom-vocab-list">${vocabRowsHtml}</div>`;
    }

    panel.innerHTML = `
      <div id="classroom-auto-banner" class="classroom-auto-banner hidden">
        <div class="classroom-auto-banner-top">
          <span id="classroom-auto-banner-text">3 秒后自动全解...</span>
          <div class="classroom-auto-banner-btns">
            <button type="button" class="text-link" style="font-size:11.5px;" onclick="app.triggerClassroomAutoNow()">立即解析</button>
            <button type="button" class="text-link" style="font-size:11.5px;color:var(--text-muted);" onclick="app.cancelClassroomAutoCountdown()">跳过</button>
          </div>
        </div>
        <div class="classroom-auto-progress-track">
          <div id="classroom-auto-progress-fill" class="classroom-auto-progress-fill"></div>
        </div>
      </div>
      <div id="classroom-ai-messages" class="classroom-ai-messages">${msgsHtml}</div>
      <div class="classroom-ai-input-bar">
        <input
          id="input-classroom-ai"
          type="text"
          class="text-input"
          placeholder="${esc(draftPlaceholder)}"
          ${isThinking ? "disabled" : ""}
          onfocus="app.hideClassroomSelectionPopover()"
          onkeydown="if(event.key==='Enter'){event.preventDefault();app.sendClassroomAiQuestion();}"
        />
        <button type="button" class="classroom-ai-clear-btn" title="一键清空全部对话" ${msgs.length && !isThinking ? "" : "disabled"} onclick="app.clearAllClassroomChat()">清空</button>
        <button type="button" class="btn-primary btn-sm" ${isThinking ? "disabled" : ""} onclick="app.sendClassroomAiQuestion()">发送</button>
      </div>
    `;
    this.typesetMath(panel);
    const msgList = document.getElementById("classroom-ai-messages");
    if (msgList && (scrollToBottom || isThinking)) {
      msgList.scrollTop = msgList.scrollHeight;
    }
  },

  deleteClassroomChatTurn(msgId) {
    const matId = this.classroomActiveMaterialId;
    if (!matId || !msgId) return;
    const msgListBefore = document.getElementById("classroom-ai-messages");
    const savedScrollTop = msgListBefore ? msgListBefore.scrollTop : 0;

    const chat = this.loadClassroomMatChat(matId);
    const msgs = chat.messages || [];
    const idx = msgs.findIndex((m) => m.id === msgId);
    if (idx === -1) return;

    const target = msgs[idx];
    const removeCount =
      target.role === "user" && msgs[idx + 1] && msgs[idx + 1].role === "assistant" && !msgs[idx + 1].autoPage
        ? 2
        : 1;
    msgs.splice(idx, removeCount);
    chat.messages = msgs;
    this.saveClassroomMatChat(matId, chat);

    // Also remove the blue dashed highlight anchor on the PPT slide if present
    if (target.anchorId) {
      const storeKey = this.getClassroomStoreKey(matId);
      try {
        const all = JSON.parse(localStorage.getItem(storeKey) || "{}");
        const affectedPages = [];
        for (const [pKey, st] of Object.entries(all)) {
          const beforeLen = (st?.threads || []).length;
          if (beforeLen) {
            st.threads = st.threads.filter((t) => t.id !== target.anchorId);
            if (st.threads.length !== beforeLen) {
              affectedPages.push(Number(pKey));
            }
          }
        }
        localStorage.setItem(storeKey, JSON.stringify(all));
        if (this.classroomActiveThreadId === target.anchorId) {
          this.classroomActiveThreadId = null;
        }
        affectedPages.forEach((p) => this.applyClassroomWordMarks(matId, p));
      } catch {}
    }

    this.renderClassroomAiPanel(false);
    const msgListAfter = document.getElementById("classroom-ai-messages");
    if (msgListAfter) msgListAfter.scrollTop = savedScrollTop;
  },

  clearAllClassroomChat() {
    const matId = this.classroomActiveMaterialId;
    if (!matId) return;
    const chat = this.loadClassroomMatChat(matId);
    if (!(chat.messages || []).length) return;
    if (!confirm("确定要一键删除当前课件的全部对话记录吗？\n对应原文中的蓝色对话高亮也会一并清除，此操作不可撤销。")) {
      return;
    }

    this.saveClassroomMatChat(matId, { messages: [] });
    this.classroomActiveThreadId = null;
    this.classroomDraftAnchor = null;

    // Remove all blue dashed Q&A anchor highlights for this material across all pages
    const storeKey = this.getClassroomStoreKey(matId);
    try {
      const all = JSON.parse(localStorage.getItem(storeKey) || "{}");
      const affectedPages = [];
      for (const [pKey, st] of Object.entries(all)) {
        if ((st?.threads || []).length) {
          st.threads = [];
          affectedPages.push(Number(pKey));
        }
      }
      localStorage.setItem(storeKey, JSON.stringify(all));
      affectedPages.forEach((p) => this.applyClassroomWordMarks(matId, p));
    } catch {}

    this.renderClassroomAiPanel(false);
    this.toast("已清空全部对话记录");
  },

  stepClassroomSlide(delta) {
    const matId = this.classroomActiveMaterialId;
    const viewer = document.getElementById("classroom-slide-viewer");
    const meta = this.classroomSlidesCache?.[matId];
    if (!matId || !viewer || !meta) return;
    const cur = this.classroomPageByMat?.[matId] || 1;
    const total = meta.mode === "pdf_pages" ? Number(meta.total_pages || 1) : (meta.slides || []).length;
    const next = Math.min(Math.max(1, cur + delta), Math.max(1, total));
    if (next === cur) return;
    this.renderClassroomSingleSlide(viewer, matId, meta, next);
  },

  onClassroomSlideWheel(e) {
    if (Math.abs(e.deltaY) < 6) return;
    e.preventDefault();
    const now = Date.now();
    if (this._lastClassroomWheelTs && now - this._lastClassroomWheelTs < 150) return;
    this._lastClassroomWheelTs = now;
    this.stepClassroomSlide(e.deltaY > 0 ? 1 : -1);
  },

  onClassroomTabDragStart(e, matId) {
    this.draggingClassroomMatId = matId;
    e.dataTransfer.effectAllowed = "move";
    try {
      e.dataTransfer.setData("text/plain", String(matId));
    } catch {}
    e.currentTarget.classList.add("is-dragging");
  },

  onClassroomTabDragOver(e, targetId) {
    if (!this.draggingClassroomMatId || this.draggingClassroomMatId === targetId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    e.currentTarget.classList.add("drag-target-over");
  },

  onClassroomTabDragLeave(e) {
    e.currentTarget.classList.remove("drag-target-over");
  },

  onClassroomTabDrop(e, targetId) {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-target-over");
    const fromId = this.draggingClassroomMatId;
    this.draggingClassroomMatId = null;
    if (!fromId || fromId === targetId) return;
    const list = this.getClassroomMaterials();
    const fromIdx = list.findIndex((m) => m.id === fromId);
    const toIdx = list.findIndex((m) => m.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    this.saveClassroomOrder(list);
    this.renderClassroomFileStrip();
  },

  onClassroomTabDragEnd(e) {
    this.draggingClassroomMatId = null;
    e.currentTarget.classList.remove("is-dragging");
    document.querySelectorAll(".classroom-file-tab.drag-target-over").forEach((el) => el.classList.remove("drag-target-over"));
  },

  startClassroomStripEdgeScroll(dir) {
    this.stopClassroomStripEdgeScroll();
    const step = () => {
      const strip = document.getElementById("classroom-file-strip");
      if (!strip) {
        this.stopClassroomStripEdgeScroll();
        return;
      }
      strip.scrollLeft += dir * 7;
      this._classroomEdgeRaf = requestAnimationFrame(step);
    };
    this._classroomEdgeRaf = requestAnimationFrame(step);
  },

  stopClassroomStripEdgeScroll() {
    if (this._classroomEdgeRaf) {
      cancelAnimationFrame(this._classroomEdgeRaf);
      this._classroomEdgeRaf = null;
    }
  },

  onClassroomStripWheel(e) {
    const strip = document.getElementById("classroom-file-strip");
    if (!strip) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      strip.scrollLeft += e.deltaY;
    }
  },

  renderClassroomFileStrip() {
    const strip = document.getElementById("classroom-file-strip");
    if (!strip) return;
    const mats = this.getClassroomMaterials();
    if (!mats.length) {
      strip.innerHTML = `<div class="muted-placeholder" style="font-size:13px;padding:4px 8px;">资料知识库暂无已上传文件</div>`;
      return;
    }
    strip.innerHTML = mats
      .map(
        (m) => `
          <button
            type="button"
            class="study-space-tab classroom-file-tab ${m.id === this.classroomActiveMaterialId ? "active" : ""}"
            data-mat-id="${m.id}"
            draggable="true"
            ondragstart="app.onClassroomTabDragStart(event, ${m.id})"
            ondragover="app.onClassroomTabDragOver(event, ${m.id})"
            ondragleave="app.onClassroomTabDragLeave(event)"
            ondrop="app.onClassroomTabDrop(event, ${m.id})"
            ondragend="app.onClassroomTabDragEnd(event)"
            onclick="app.selectClassroomMaterial(${m.id})"
            title="${esc(m.title)}"
          >${esc(m.title)}</button>
        `
      )
      .join("");
  },

  toggleClassroomSpeech() {
    if (this.classroomListening) {
      this.stopClassroomSpeech();
    } else {
      this.startClassroomSpeech();
    }
  },

  startClassroomSpeech() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      this.toast("当前浏览器不支持 Web Speech 实时语音识别，请使用 Chrome 或 Edge");
      return;
    }
    this.classroomCaptionFinal = this.classroomCaptionFinal || "";
    this.classroomCaptionHistory = this.classroomCaptionHistory || this.classroomCaptionFinal;
    this.classroomCaptionInterim = "";
    this.classroomListening = true;
    this._launchFreshSpeechSession();
    this._startSpeechWatchdog();
    this.updateClassroomCaptionUI();
  },

  _commitClassroomInterim() {
    if (!this.classroomCaptionInterim) return;
    const chunk = this.classroomCaptionInterim.trim();
    this.classroomCaptionInterim = "";
    if (!chunk) return;
    this.classroomCaptionHistory = this.classroomCaptionHistory
      ? `${this.classroomCaptionHistory} ${chunk}`
      : chunk;
    // Keep display buffer bounded (~900 chars) so smooth line-glide stays light forever
    const nextDisplay = this.classroomCaptionFinal
      ? `${this.classroomCaptionFinal} ${chunk}`
      : chunk;
    this.classroomCaptionFinal = nextDisplay.length > 900 ? nextDisplay.slice(-750).replace(/^\S*\s+/, "") : nextDisplay;
  },

  _launchFreshSpeechSession() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec || !this.classroomListening || !this.classroomStudySpaceOpen) return;

    if (this.classroomRecognition) {
      try {
        this.classroomRecognition.onend = null;
        this.classroomRecognition.onerror = null;
        this.classroomRecognition.onresult = null;
        this.classroomRecognition.abort();
      } catch {}
      this.classroomRecognition = null;
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    this._lastSpeechEventTs = Date.now();

    rec.onresult = (event) => {
      this._lastSpeechEventTs = Date.now();
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const transcript = (res[0]?.transcript || "").trim();
        if (!transcript) continue;
        if (res.isFinal) {
          this.classroomCaptionHistory = this.classroomCaptionHistory
            ? `${this.classroomCaptionHistory} ${transcript}`
            : transcript;
          const nextDisplay = this.classroomCaptionFinal
            ? `${this.classroomCaptionFinal} ${transcript}`
            : transcript;
          this.classroomCaptionFinal =
            nextDisplay.length > 900 ? nextDisplay.slice(-750).replace(/^\S*\s+/, "") : nextDisplay;
        } else {
          interim = interim ? `${interim} ${transcript}` : transcript;
        }
      }
      this.classroomCaptionInterim = interim;
      this.updateClassroomCaptionUI();
    };

    rec.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        this.toast("未获取麦克风权限，请在浏览器地址栏允许麦克风访问");
        this.stopClassroomSpeech();
        return;
      }
      // For network / no-speech / audio-capture / aborted: let onend spin up a fresh session
    };

    rec.onend = () => {
      if (this.classroomRecognition !== rec) return;
      this._commitClassroomInterim();
      this.updateClassroomCaptionUI();
      if (this.classroomListening && this.classroomStudySpaceOpen) {
        if (this._classroomSpeechRestartTimer) clearTimeout(this._classroomSpeechRestartTimer);
        this._classroomSpeechRestartTimer = setTimeout(() => {
          this._launchFreshSpeechSession();
        }, 150);
      }
    };

    this.classroomRecognition = rec;
    try {
      rec.start();
    } catch {
      if (this._classroomSpeechRestartTimer) clearTimeout(this._classroomSpeechRestartTimer);
      this._classroomSpeechRestartTimer = setTimeout(() => this._launchFreshSpeechSession(), 500);
    }
  },

  _startSpeechWatchdog() {
    if (this._classroomSpeechWatchdog) clearInterval(this._classroomSpeechWatchdog);
    this._classroomSpeechWatchdog = setInterval(() => {
      if (!this.classroomListening || !this.classroomStudySpaceOpen) {
        clearInterval(this._classroomSpeechWatchdog);
        this._classroomSpeechWatchdog = null;
        return;
      }
      const idleMs = Date.now() - (this._lastSpeechEventTs || 0);
      // Chrome silently freezes continuous Web Speech after ~45s or mid-utterance; recycle cleanly
      const stallLimit = this.classroomCaptionInterim ? 6500 : 18000;
      if (idleMs > stallLimit) {
        this._commitClassroomInterim();
        this.updateClassroomCaptionUI();
        this._launchFreshSpeechSession();
      }
    }, 2000);
  },

  stopClassroomSpeech() {
    this.classroomListening = false;
    this._commitClassroomInterim();
    if (this._classroomSpeechRestartTimer) {
      clearTimeout(this._classroomSpeechRestartTimer);
      this._classroomSpeechRestartTimer = null;
    }
    if (this._classroomSpeechWatchdog) {
      clearInterval(this._classroomSpeechWatchdog);
      this._classroomSpeechWatchdog = null;
    }
    if (this.classroomRecognition) {
      try {
        this.classroomRecognition.onend = null;
        this.classroomRecognition.onerror = null;
        this.classroomRecognition.onresult = null;
        this.classroomRecognition.stop();
      } catch {}
      this.classroomRecognition = null;
    }
    this.updateClassroomCaptionUI();
  },

  clearClassroomCaptions() {
    this.classroomCaptionFinal = "";
    this.classroomCaptionHistory = "";
    this.classroomCaptionInterim = "";
    this.updateClassroomCaptionUI();
  },

  updateClassroomCaptionUI() {
    const stream = document.getElementById("classroom-caption-stream");
    const btn = document.getElementById("btn-classroom-mic");
    if (btn) {
      btn.classList.toggle("listening", Boolean(this.classroomListening));
      btn.innerHTML = this.classroomListening
        ? `<span class="mic-live-dot"></span>停止识别`
        : `开始识别`;
    }
    if (!stream) return;

    const finalTxt = this.classroomCaptionFinal || "";
    const interimTxt = this.classroomCaptionInterim || "";
    if (!finalTxt && !interimTxt) {
      stream.innerHTML = `<div class="classroom-caption-placeholder">${
        this.classroomListening
          ? "Listening for English speech..."
          : "点击右侧「开始识别」，实时显示课堂英语语音字幕"
      }</div>`;
      return;
    }

    let track = document.getElementById("classroom-caption-track");
    let finalSpan = document.getElementById("classroom-cap-final");
    let interimSpan = document.getElementById("classroom-cap-interim");
    if (!track || !finalSpan || !interimSpan) {
      stream.innerHTML = `<div id="classroom-caption-track" class="classroom-caption-track"><span id="classroom-cap-final"></span><span id="classroom-cap-interim" class="classroom-caption-interim"></span></div>`;
      track = document.getElementById("classroom-caption-track");
      finalSpan = document.getElementById("classroom-cap-final");
      interimSpan = document.getElementById("classroom-cap-interim");
    }

    finalSpan.textContent = finalTxt;
    interimSpan.textContent = interimTxt ? (finalTxt ? ` ${interimTxt}` : interimTxt) : "";

    // Smoothly glide upward by exact 1-line (24px) increments whenever text exceeds 2 lines
    requestAnimationFrame(() => {
      if (!track) return;
      const lineH = 24;
      const totalLines = Math.max(1, Math.round(track.scrollHeight / lineH));
      const shiftLines = Math.max(0, totalLines - 2);
      track.style.transform = `translateY(-${shiftLines * lineH}px)`;
    });
  },

  isClassroomSwapped() {
    if (this.classroomSwapped === undefined) {
      const saved = localStorage.getItem("studyspace_classroom_swapped");
      this.classroomSwapped = saved === null ? true : saved === "1";
    }
    return Boolean(this.classroomSwapped);
  },

  toggleClassroomSwap() {
    this.classroomSwapped = !this.isClassroomSwapped();
    localStorage.setItem("studyspace_classroom_swapped", this.classroomSwapped ? "1" : "0");
    const grid = document.getElementById("classroom-main-grid");
    if (grid) grid.classList.toggle("is-swapped", this.classroomSwapped);
    document.querySelectorAll(".classroom-swap-btn").forEach((btn) => {
      btn.classList.toggle("active", this.classroomSwapped);
    });
  },

  renderClassroomStudio() {
    const box = document.getElementById("classroom-studio-container");
    if (!box) return;
    const c = this.currentCourse;
    if (!c) {
      box.innerHTML = "";
      return;
    }

    if (this.classroomStudySpaceOpen) {
      const swapped = this.isClassroomSwapped();
      box.innerHTML = `
        <div class="study-space-page classroom-space-page">
          <div class="study-space-topline" style="margin-bottom:4px;">
            <button type="button" class="text-link" onclick="app.closeClassroomStudySpace()">← 返回</button>
            <div></div>
            <div class="study-topline-right">
              ${this.renderStudyFontControlHtml()}
            </div>
          </div>
          <div class="study-space-body classroom-space-body">
            <div class="classroom-space-inner">
              <!-- Row 1: 学习空间 heading + 自主模式/全解模式 toggle + 左右互换 + shorter ••• PPT file drawer -->
              <div class="classroom-head-row">
                <h2 class="study-space-title" style="flex-shrink:0;margin:0;">学习空间</h2>
                <div class="classroom-mode-switcher" role="group" aria-label="学习模式">
                  <button type="button" class="classroom-mode-btn ${this.getClassroomMode() === "manual" ? "active" : ""}" data-cmode="manual" onclick="app.setClassroomMode('manual')">自主模式</button>
                  <button type="button" class="classroom-mode-btn ${this.getClassroomMode() === "auto" ? "active" : ""}" data-cmode="auto" onclick="app.setClassroomMode('auto')">全解模式</button>
                </div>
                <button type="button" class="classroom-swap-btn ${swapped ? "active" : ""}" title="左右互换" aria-label="左右互换" onclick="app.toggleClassroomSwap()">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M2.5 5.5H13.5M10.5 2.5L13.5 5.5L10.5 8.5"/>
                    <path d="M13.5 10.5H2.5M5.5 7.5L2.5 10.5L5.5 13.5"/>
                  </svg>
                </button>
                <div class="classroom-file-drawer" onmouseleave="app.stopClassroomStripEdgeScroll()">
                  <div class="classroom-file-sensor" aria-label="展开课件列表">
                    <span class="classroom-sensor-dots">•••</span>
                  </div>
                  <div class="classroom-file-strip-shell">
                    <div class="classroom-scroll-edge left" onmouseenter="app.startClassroomStripEdgeScroll(-1)" onmouseleave="app.stopClassroomStripEdgeScroll()">‹</div>
                    <div id="classroom-file-strip" class="classroom-file-strip" onwheel="app.onClassroomStripWheel(event)"></div>
                    <div class="classroom-scroll-edge right" onmouseenter="app.startClassroomStripEdgeScroll(1)" onmouseleave="app.stopClassroomStripEdgeScroll()">›</div>
                  </div>
                </div>
              </div>

              <!-- Aligned 2x2 Grid: Left/Right Swappable (Captions+Slides <-> Vocab+Chat) -->
              <div id="classroom-main-grid" class="classroom-main-grid ${swapped ? "is-swapped" : ""}">
                <div class="classroom-caption-bar">
                  <div id="classroom-caption-stream" class="classroom-caption-stream"></div>
                  <div class="classroom-caption-actions">
                    <button id="btn-classroom-mic" type="button" class="classroom-mic-btn" onclick="app.toggleClassroomSpeech()">开始识别</button>
                    <button type="button" class="btn-secondary btn-sm" onclick="app.clearClassroomCaptions()">清空</button>
                  </div>
                </div>
                <div id="classroom-vocab-box" class="classroom-vocab-box"></div>
                <div id="classroom-slide-viewer" class="classroom-slide-viewer" onscroll="app.onClassroomViewerScroll()" onwheel="app.hideClassroomMarkPopover();app.hideClassroomSelectionPopover();"></div>
                <div id="classroom-side-reserve" class="classroom-chat-box"></div>
              </div>
            </div>
          </div>
          <div class="study-theme-dock" data-theme-switcher>
            <div class="study-theme-menu">
              <button type="button" class="study-theme-menu-item ${this.themeMode === "light" ? "active" : ""}" data-theme-opt="light" title="白天" aria-label="白天" onclick="app.setTheme('light')">${SVG_THEME_ICONS.light}</button>
              <button type="button" class="study-theme-menu-item ${this.themeMode === "dark" ? "active" : ""}" data-theme-opt="dark" title="黑夜" aria-label="黑夜" onclick="app.setTheme('dark')">${SVG_THEME_ICONS.dark}</button>
              <button type="button" class="study-theme-menu-item ${this.themeMode === "paper" ? "active" : ""}" data-theme-opt="paper" title="纸质书" aria-label="纸质书" onclick="app.setTheme('paper')">${SVG_THEME_ICONS.paper}</button>
              <button type="button" class="study-theme-menu-item ${this.themeMode === "system" ? "active" : ""}" data-theme-opt="system" title="跟随系统" aria-label="跟随系统" onclick="app.setTheme('system')">${SVG_THEME_ICONS.system}</button>
            </div>
            <button type="button" class="study-theme-trigger" title="切换主题" aria-label="切换主题">
              <span data-theme-trigger-icon style="display:inline-flex;align-items:center;">${SVG_THEME_ICONS[this.themeMode] || SVG_THEME_ICONS.light}</span>
            </button>
          </div>
        </div>
      `;
      this.renderClassroomFileStrip();
      this.updateClassroomCaptionUI();
      return;
    }

    box.innerHTML = `
      <div class="exam-entry-grid" style="margin-top:0;">
        <button type="button" class="study-space-launcher" onclick="app.openClassroomStudySpace()">
          <span class="study-space-launcher-title">学习空间</span>
          <span class="study-space-launcher-hint">进入课堂学习空间</span>
          ${SVG_LAUNCHER_WATERMARKS.classroom}
        </button>
      </div>
    `;
  },

  // ==================== TAB 1: 课程信息 (Image 4) ====================

  renderCourseInfoTab() {
    const c = this.currentCourse;
    const valOrMuted = (v) => (v ? esc(v) : `<span class="muted-placeholder">待补充</span>`);

    const calendarHtml = (c.course_calendar || []).length
      ? `<table class="simple-table">
          <thead><tr><th>周次</th><th>内容安排</th><th>备注</th></tr></thead>
          <tbody>
            ${c.course_calendar
              .map(
                (w) =>
                  `<tr>
                    <td style="white-space:nowrap;">${esc(w.week)}</td>
                    <td>${esc(w.topic)}</td>
                    <td>${esc(w.note || "-")}</td>
                  </tr>`
              )
              .join("")}
          </tbody>
        </table>`
      : `<div class="muted-placeholder" style="font-size:13.5px;">待补充</div>`;

    const gradingHtml = (c.grading_breakdown || []).length
      ? `<table class="simple-table">
          <thead><tr><th>评分项</th><th style="text-align:right;">占比</th></tr></thead>
          <tbody>
            ${c.grading_breakdown
              .map(
                (g) =>
                  `<tr>
                    <td>${esc(g.item)}</td>
                    <td style="text-align:right;">${esc(g.weight)}</td>
                  </tr>`
              )
              .join("")}
          </tbody>
        </table>`
      : `<div class="muted-placeholder" style="font-size:13.5px;">待补充</div>`;

    document.getElementById("course-info-content").innerHTML = `
      <!-- Row 1 Left: 课程简介（含上课时间/地点） -->
      <div class="info-box">
        <div class="info-box-title">课程简介</div>
        <div class="info-body-text">${valOrMuted(c.description)}</div>
        <div class="info-kv-list info-kv-divider">
          <div class="info-kv-row">
            <span class="info-kv-key">上课时间</span>
            <span class="info-kv-val">${valOrMuted(c.schedule_time)}</span>
          </div>
          <div class="info-kv-row">
            <span class="info-kv-key">上课地点</span>
            <span class="info-kv-val">${valOrMuted(c.classroom)}</span>
          </div>
        </div>
      </div>

      <!-- Row 1 Right: 教授相关信息 -->
      <div class="info-box">
        <div class="info-box-title">教授相关信息</div>
        <div class="info-kv-list">
          <div class="info-kv-row">
            <span class="info-kv-key">教授姓名</span>
            <span class="info-kv-val">${valOrMuted(c.professor)}</span>
          </div>
          <div class="info-kv-row">
            <span class="info-kv-key">Office Hour</span>
            <span class="info-kv-val">${valOrMuted(c.office_hours)}</span>
          </div>
          <div class="info-kv-row">
            <span class="info-kv-key">Office Location</span>
            <span class="info-kv-val">${valOrMuted(c.office_location)}</span>
          </div>
          <div class="info-kv-row">
            <span class="info-kv-key">Email</span>
            <span class="info-kv-val">${valOrMuted(c.professor_email)}</span>
          </div>
        </div>
      </div>

      <!-- Row 2 Left: 课程日历安排 -->
      <div class="info-box">
        <div class="info-box-title">课程日历安排</div>
        <div class="info-calendar-scroll">
          ${calendarHtml}
        </div>
      </div>

      <!-- Row 2 Right: 评分细则 -->
      <div class="info-box">
        <div class="info-box-title">评分细则</div>
        ${gradingHtml}
      </div>
    `;
  },

  // ==================== TAB 6: 资料知识库 (Image 2) ====================

  setPptSortMode(mode) {
    this.pptSortMode = mode || "natural";
    localStorage.setItem("studyspace_ppt_sort", this.pptSortMode);
    this.renderKnowledgeBase();
  },

  sortPptMaterials(list) {
    const mode = this.pptSortMode || localStorage.getItem("studyspace_ppt_sort") || "natural";
    this.pptSortMode = mode;
    const sel = document.getElementById("kb-ppt-sort-select");
    if (sel && sel.value !== mode) sel.value = mode;
    const arr = [...list];
    if (mode === "natural") {
      arr.sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""), undefined, { numeric: true, sensitivity: "base" })
      );
    } else if (mode === "name_asc") {
      arr.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "zh-Hans-CN"));
    } else if (mode === "name_desc") {
      arr.sort((a, b) => String(b.title || "").localeCompare(String(a.title || ""), "zh-Hans-CN"));
    } else if (mode === "newest") {
      arr.sort((a, b) => (b.id || 0) - (a.id || 0));
    } else if (mode === "oldest") {
      arr.sort((a, b) => (a.id || 0) - (b.id || 0));
    }
    return arr;
  },

  renderKnowledgeBase() {
    const textbooks = this.materials.filter((m) => m.category === "textbook");
    const ppts = this.sortPptMaterials(
      this.materials.filter((m) => m.category !== "textbook" && m.category !== "syllabus")
    );

    const tbArea = document.getElementById("kb-textbook-area");
    if (!textbooks.length) {
      tbArea.innerHTML = `
        <div class="textbook-empty-box" data-drop-target="textbook" onclick="app.triggerTextbookUpload()">
          <div style="font-size:13.5px;">点击或拖入教材文件</div>
          <div class="drop-hint" style="margin-top:4px;">支持 PDF / DOCX / TXT</div>
        </div>
        <div class="gdrive-inline-row" style="margin-top:8px;">
          <button type="button" class="gdrive-trigger-btn" onclick="app.openGDriveImport('textbook')">从 Google Drive 导入教材</button>
        </div>
      `;
    } else {
      tbArea.innerHTML = `
        <div class="textbook-stack" data-drop-target="textbook">
          ${textbooks
            .map((tb) => {
              const coverInner = tb.cover_url
                ? `<img src="${esc(tb.cover_url)}" alt="${esc(tb.title)}" />`
                : `<div class="textbook-fallback-cover">${esc(tb.title)}</div>`;
              return `
                <div class="textbook-cover-card">
                  <div class="textbook-cover-frame" onclick="window.open('${esc(tb.stored_path)}', '_blank')">
                    ${coverInner}
                  </div>
                  <div class="textbook-card-foot">
                    <div class="textbook-name" title="${esc(tb.title)}">${esc(tb.title)}</div>
                    <div class="textbook-actions">
                      <a class="text-link" href="${esc(tb.stored_path)}" target="_blank" style="text-decoration:none;">查看原文件</a>
                      <button class="danger-link" onclick="app.deleteMaterial(${tb.id})">删除</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
        <div class="gdrive-inline-row" style="margin-top:10px;">
          <button type="button" class="gdrive-trigger-btn" onclick="app.openGDriveImport('textbook')">从 Google Drive 导入教材</button>
        </div>
      `;
    }

    const pptList = document.getElementById("kb-ppt-list");
    const pptHeaderActions = document.getElementById("kb-ppt-header-actions");
    const validPptIds = new Set(ppts.map((m) => m.id));
    if (!this.selectedPptIds) this.selectedPptIds = new Set();
    // Prune stale selections
    for (const id of [...this.selectedPptIds]) {
      if (!validPptIds.has(id)) this.selectedPptIds.delete(id);
    }
    if (!ppts.length) this.pptSelectMode = false;

    const isSelectMode = Boolean(this.pptSelectMode && ppts.length);
    if (pptHeaderActions) {
      if (!ppts.length) {
        pptHeaderActions.innerHTML = "";
      } else if (!isSelectMode) {
        pptHeaderActions.innerHTML = `
          <button type="button" class="gdrive-trigger-btn" onclick="app.togglePptSelectMode(true)">多选删除</button>
        `;
      } else {
        const pickedCount = this.selectedPptIds.size;
        const allSelected = pickedCount === ppts.length && ppts.length > 0;
        pptHeaderActions.innerHTML = `
          <span class="drop-hint" style="margin:0;">已选 ${pickedCount} / ${ppts.length}</span>
          <button type="button" class="text-link" style="font-size:12.5px;" onclick="app.selectAllPpts(${!allSelected})">${allSelected ? "取消全选" : "全选"}</button>
          <button type="button" class="btn-danger-sm" ${pickedCount ? "" : "disabled"} onclick="app.batchDeleteSelectedPpts()">删除所选${pickedCount ? ` (${pickedCount})` : ""}</button>
          <button type="button" class="gdrive-trigger-btn" onclick="app.togglePptSelectMode(false)">完成</button>
        `;
      }
    }

    const pptRowsHtml = ppts
      .map((m) => {
        const checked = this.selectedPptIds.has(m.id);
        if (isSelectMode) {
          return `
            <div class="ppt-bar ppt-bar-selectable ${checked ? "selected" : ""}" onclick="app.togglePptSelection(${m.id})">
              <div class="ppt-bar-check-left">
                <input type="checkbox" ${checked ? "checked" : ""} onclick="event.stopPropagation();app.togglePptSelection(${m.id})" />
                <div class="ppt-bar-title">${esc(m.title)}</div>
              </div>
            </div>
          `;
        }
        return `
          <div class="ppt-bar">
            <div class="ppt-bar-title">${esc(m.title)}</div>
            <div class="ppt-bar-actions">
              <a class="text-link" href="${esc(m.stored_path)}" target="_blank" style="text-decoration:none;">查看原文件</a>
              <button class="danger-link" onclick="app.deleteMaterial(${m.id})">删除</button>
            </div>
          </div>
        `;
      })
      .join("");

    pptList.innerHTML = `
      ${pptRowsHtml}
      <div class="ppt-add-row">
        <div class="ppt-add-bar" data-drop-target="slides" onclick="app.triggerPptUpload()">+ 添加或拖入 PPT / PDF / DOCX / TXT</div>
        <button type="button" class="gdrive-ppt-bar" onclick="app.openGDriveImport('slides')">从 Google Drive 导入</button>
      </div>
    `;
  },

  togglePptSelectMode(enabled) {
    this.pptSelectMode = Boolean(enabled);
    if (!this.pptSelectMode) {
      this.selectedPptIds = new Set();
    }
    this.renderKnowledgeBase();
  },

  togglePptSelection(materialId) {
    if (!this.selectedPptIds) this.selectedPptIds = new Set();
    if (this.selectedPptIds.has(materialId)) {
      this.selectedPptIds.delete(materialId);
    } else {
      this.selectedPptIds.add(materialId);
    }
    this.renderKnowledgeBase();
  },

  selectAllPpts(selectAll) {
    if (!this.selectedPptIds) this.selectedPptIds = new Set();
    this.selectedPptIds.clear();
    if (selectAll) {
      const ppts = this.materials.filter((m) => m.category !== "textbook" && m.category !== "syllabus");
      ppts.forEach((m) => this.selectedPptIds.add(m.id));
    }
    this.renderKnowledgeBase();
  },

  async batchDeleteSelectedPpts() {
    const ids = [...(this.selectedPptIds || [])];
    if (!ids.length || !this.currentCourse) return;
    if (!confirm(`确定删除选中的 ${ids.length} 份资料吗？（会同时清理本地文件）`)) return;
    try {
      const res = await this.api("/api/materials/batch-delete", "POST", { ids });
      this.pptSelectMode = false;
      this.selectedPptIds = new Set();
      await this.enterCourse(this.currentCourse.id, "knowledge");
      this.toast(`已删除 ${res.deleted_count || ids.length} 份资料`);
    } catch (err) {
      this.toast(err.message);
    }
  },

  triggerTextbookUpload() {
    const input = document.getElementById("direct-textbook-input");
    input.value = "";
    input.click();
  },

  triggerPptUpload() {
    const input = document.getElementById("direct-ppt-input");
    input.value = "";
    input.click();
  },

  async onDirectTextbookSelected(e) {
    const file = e.target.files?.[0];
    await this.uploadTextbookFile(file);
  },

  async onDirectPptSelected(e) {
    const files = [...(e.target.files || [])];
    await this.uploadSlidesFiles(files);
  },

  async uploadRawMaterialFile(category, file, customLabel = "") {
    const defaultLabel =
      category === "textbook"
        ? "Uploading textbook & generating cover..."
        : `Importing ${file.name}...`;
    this.showGlobalLoader(customLabel || defaultLabel);
    try {
      const url = `/api/courses/${this.currentCourse.id}/materials/raw?category=${encodeURIComponent(category)}&filename=${encodeURIComponent(file.name)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body: file,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `上传失败（HTTP ${res.status}）`);
      }
      return data;
    } finally {
      this.hideGlobalLoader();
    }
  },

  async uploadTextbookFile(file) {
    if (!file || !this.currentCourse) return;
    try {
      await this.uploadRawMaterialFile("textbook", file, "Uploading textbook & generating cover...");
      await this.enterCourse(this.currentCourse.id, "knowledge");
      this.toast(`教材已导入：${file.name}`);
    } catch (err) {
      this.toast(err.message);
    }
  },

  async uploadSlidesFiles(files) {
    if (!files.length || !this.currentCourse) return;
    let okCount = 0;
    const failedNames = [];
    for (let i = 0; i < files.length; i += 1) {
      const f = files[i];
      try {
        const lbl =
          files.length > 1
            ? `Importing slides (${i + 1} / ${files.length})...`
            : `Importing ${f.name}...`;
        await this.uploadRawMaterialFile("slides", f, lbl);
        okCount += 1;
      } catch (err) {
        failedNames.push(`${f.name}（${err.message}）`);
      }
    }
    if (okCount > 0) {
      await this.enterCourse(this.currentCourse.id, "knowledge");
    }
    if (failedNames.length) {
      this.toast(`成功 ${okCount} 份，失败 ${failedNames.length} 份：${failedNames[0]}`);
    } else if (okCount > 0) {
      this.toast(`已成功导入 ${okCount} 份资料`);
    }
  },

  bindFileDropZones() {
    let activeZone = null;
    const clearHighlight = () => {
      if (activeZone) {
        activeZone.classList.remove("drag-over");
        activeZone = null;
      }
    };

    document.addEventListener("dragover", (e) => {
      const zone = e.target?.closest?.("[data-drop-target]");
      if (!zone) {
        clearHighlight();
        return;
      }
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      if (activeZone !== zone) {
        clearHighlight();
        activeZone = zone;
        zone.classList.add("drag-over");
      }
    });

    document.addEventListener("dragleave", (e) => {
      if (!activeZone) return;
      if (!e.relatedTarget || !activeZone.contains(e.relatedTarget)) {
        clearHighlight();
      }
    });

    document.addEventListener("drop", async (e) => {
      const zone = e.target?.closest?.("[data-drop-target]");
      clearHighlight();
      if (!zone) return;
      e.preventDefault();
      const dropped = [...(e.dataTransfer?.files || [])];
      if (!dropped.length) return;
      const target = zone.getAttribute("data-drop-target");
      await this.handleDroppedFiles(target, dropped);
    });
  },

  async handleDroppedFiles(target, files) {
    const extOf = (f) => {
      const m = String(f.name || "").toLowerCase().match(/(\.[^.]+)$/);
      return m ? m[1] : "";
    };
    const docExts = new Set([".pdf", ".doc", ".docx", ".txt", ".md"]);
    const slideExts = new Set([".pdf", ".ppt", ".pptx", ".doc", ".docx", ".txt", ".md", ".ipynb"]);
    const asgnExts = new Set([".pdf", ".doc", ".docx", ".txt", ".md", ".ipynb", ".py"]);

    if (target === "syllabus") {
      const valid = files.filter((f) => docExts.has(extOf(f)));
      if (!valid.length) {
        this.toast("仅支持拖入 PDF / DOCX / TXT / MD 文件");
        return;
      }
      this.pendingSyllabus = await fileToBase64(valid[0]);
      document.getElementById("label-syllabus").textContent = `已选择：${valid[0].name}`;
    } else if (target === "textbook") {
      const valid = files.filter((f) => docExts.has(extOf(f)));
      if (!valid.length) {
        this.toast("教材仅支持 PDF / DOCX / TXT / MD 文件");
        return;
      }
      await this.uploadTextbookFile(valid[0]);
    } else if (target === "slides") {
      const valid = files.filter((f) => slideExts.has(extOf(f)));
      if (!valid.length) {
        this.toast("仅支持 PDF / DOCX / TXT / PPTX / MD / IPYNB 文件");
        return;
      }
      await this.uploadSlidesFiles(valid);
    } else if (target === "asgn_shot") {
      const valid = files.filter((f) => String(f.type || "").startsWith("image/"));
      if (!valid.length) {
        this.toast("请拖入图片格式（PNG / JPG / WEBP）");
        return;
      }
      this.pendingShot = await fileToBase64(valid[0]);
      this.showShotPreview(this.pendingShot.data_base64, valid[0].name);
    } else if (target === "asgn_docs") {
      const valid = files.filter((f) => asgnExts.has(extOf(f)));
      if (!valid.length) {
        this.toast("仅支持 PDF / DOCX / TXT / MD 等文档格式");
        return;
      }
      const payloads = await Promise.all(valid.map((f) => fileToBase64(f)));
      this.pendingAsgnDocs = [...(this.pendingAsgnDocs || []), ...payloads];
      document.getElementById("label-asgn-docs").textContent = `已选择 ${this.pendingAsgnDocs.length} 个文件`;
    }
  },

  openGDriveImport(target) {
    this.gdriveImportTarget = target;
    this.gdriveFolderItems = null;
    const multiTargets = new Set(["slides", "asgn_docs"]);
    const titles = {
      syllabus: "从 Google Drive 导入 Syllabus",
      textbook: "从 Google Drive 导入教材",
      slides: "从 Google Drive 导入 PPT / 资料",
      asgn_shot: "从 Google Drive 导入作业截图",
      asgn_docs: "从 Google Drive 导入作业要求文档",
    };
    const isMulti = multiTargets.has(target);
    document.getElementById("gdrive-modal-title").textContent = titles[target] || "从 Google Drive 导入";
    document.getElementById("gdrive-modal-label").textContent = isMulti
      ? "Google Drive 分享链接（支持单个文件、文件夹或多条链接换行）"
      : "Google Drive 分享链接（支持单个文件或文件夹）";
    const inp = document.getElementById("input-gdrive-urls");
    inp.value = "";
    inp.rows = isMulti ? 3 : 2;
    inp.placeholder = isMulti
      ? "支持粘贴单个文件、整个文件夹（/drive/folders/...）或 Docs / Slides 分享链接"
      : "粘贴 https://drive.google.com/file/d/... 或文件夹 / Docs / Slides 分享链接";
    this.resetGDriveFolderPicker();
    document.getElementById("modal-gdrive-import").classList.remove("hidden");
    setTimeout(() => inp.focus(), 30);
  },

  resetGDriveFolderPicker() {
    this.gdriveFolderItems = null;
    this.gdriveImportTasks = null;
    const picker = document.getElementById("gdrive-folder-picker");
    const listEl = document.getElementById("gdrive-folder-list");
    const progBox = document.getElementById("gdrive-progress-box");
    const failBox = document.getElementById("gdrive-failed-summary");
    const retryBtn = document.getElementById("btn-retry-gdrive");
    const cancelBtn = document.getElementById("btn-cancel-gdrive");
    const btn = document.getElementById("btn-submit-gdrive");
    if (picker) picker.classList.add("hidden");
    if (listEl) listEl.innerHTML = "";
    if (progBox) progBox.classList.add("hidden");
    if (failBox) {
      failBox.classList.add("hidden");
      failBox.innerHTML = "";
    }
    if (retryBtn) retryBtn.classList.add("hidden");
    if (cancelBtn) cancelBtn.textContent = "取消";
    if (btn) {
      btn.classList.remove("hidden");
      btn.disabled = false;
      btn.textContent = "导入";
    }
  },

  renderGDriveProgress(tasks, finished = false) {
    const progBox = document.getElementById("gdrive-progress-box");
    const sumEl = document.getElementById("gdrive-progress-summary");
    const listEl = document.getElementById("gdrive-progress-list");
    const failBox = document.getElementById("gdrive-failed-summary");
    if (!progBox || !sumEl || !listEl) return;

    const total = tasks.length;
    const okCount = tasks.filter((t) => t.status === "done").length;
    const errTasks = tasks.filter((t) => t.status === "error");
    const doneCount = okCount + errTasks.length;

    sumEl.textContent = finished
      ? `导入完成：成功 ${okCount} / ${total}${errTasks.length ? ` · 失败 ${errTasks.length}` : ""}`
      : `正在导入 ${doneCount} / ${total} · 成功 ${okCount}${errTasks.length ? ` · 失败 ${errTasks.length}` : ""}`;

    const badgeMap = {
      pending: `<span class="gdrive-status-badge status-pending">等待中</span>`,
      running: `<span class="gdrive-status-badge status-running">导入中...</span>`,
      done: `<span class="gdrive-status-badge status-done">已导入</span>`,
      error: `<span class="gdrive-status-badge status-error">失败</span>`,
    };

    listEl.innerHTML = tasks
      .map(
        (t, idx) => `
          <div class="gdrive-progress-row">
            <div class="gdrive-progress-name" title="${esc(t.name)}">${idx + 1}. ${esc(t.name)}</div>
            ${badgeMap[t.status] || badgeMap.pending}
          </div>
        `
      )
      .join("");
    progBox.classList.remove("hidden");

    if (finished && errTasks.length) {
      failBox.innerHTML = `
        <div class="gdrive-failed-title">以下 ${errTasks.length} 个文件导入失败：</div>
        <ul class="gdrive-failed-list">
          ${errTasks
            .map((t) => `<li><strong>${esc(t.name)}</strong>：${esc(t.error || "导入失败")}</li>`)
            .join("")}
        </ul>
      `;
      failBox.classList.remove("hidden");
    } else if (failBox) {
      failBox.classList.add("hidden");
      failBox.innerHTML = "";
    }
  },

  async runGDriveBatchMaterials(tasks, category) {
    const picker = document.getElementById("gdrive-folder-picker");
    const btn = document.getElementById("btn-submit-gdrive");
    const retryBtn = document.getElementById("btn-retry-gdrive");
    const cancelBtn = document.getElementById("btn-cancel-gdrive");
    if (picker) picker.classList.add("hidden");
    if (retryBtn) retryBtn.classList.add("hidden");
    btn.disabled = true;
    btn.textContent = "导入中...";
    this.renderGDriveProgress(tasks, false);

    let nextIdx = 0;
    const worker = async () => {
      while (nextIdx < tasks.length) {
        const cur = nextIdx++;
        const task = tasks[cur];
        if (task.status === "done") continue;
        task.status = "running";
        task.error = "";
        this.renderGDriveProgress(tasks, false);
        try {
          const res = await this.api(`/api/courses/${this.currentCourse.id}/materials/from-gdrive`, "POST", {
            category,
            urls: [task.url],
          });
          const addedOne = (res.added || [])[0];
          if (addedOne?.title) task.name = addedOne.title;
          task.status = "done";
        } catch (err) {
          task.status = "error";
          task.error = String(err.message || "导入失败").replace(/^https?:\/\/\S+:\s*/, "");
        }
        this.renderGDriveProgress(tasks, false);
      }
    };

    const concurrency = Math.min(3, Math.max(1, tasks.length));
    await Promise.all(Array.from({ length: concurrency }, () => worker()));
    this.renderGDriveProgress(tasks, true);

    const okCount = tasks.filter((t) => t.status === "done").length;
    const errCount = tasks.filter((t) => t.status === "error").length;
    if (okCount > 0) {
      await this.enterCourse(this.currentCourse.id, "knowledge");
    }

    btn.disabled = false;
    if (errCount === 0) {
      this.closeModal("modal-gdrive-import");
      this.toast(`已从 Google Drive 成功导入 ${okCount} 份${category === "textbook" ? "教材" : "课件"}`);
    } else {
      if (retryBtn) retryBtn.classList.remove("hidden");
      if (cancelBtn) cancelBtn.textContent = "完成";
      btn.classList.add("hidden");
      this.toast(`导入完成：成功 ${okCount} 份，失败 ${errCount} 份`);
    }
  },

  async retryFailedGDriveItems() {
    if (!this.gdriveImportTasks || !this.currentCourse) return;
    const category = this.gdriveImportTarget === "textbook" ? "textbook" : "slides";
    this.gdriveImportTasks.forEach((t) => {
      if (t.status === "error") {
        t.status = "pending";
        t.error = "";
      }
    });
    const btn = document.getElementById("btn-submit-gdrive");
    if (btn) btn.classList.remove("hidden");
    await this.runGDriveBatchMaterials(this.gdriveImportTasks, category);
  },

  renderGDriveFolderPicker(items) {
    const isMulti = this.gdriveImportTarget === "slides" || this.gdriveImportTarget === "asgn_docs";
    const picker = document.getElementById("gdrive-folder-picker");
    const listEl = document.getElementById("gdrive-folder-list");
    const bulkEl = document.getElementById("gdrive-picker-bulk");
    if (bulkEl) bulkEl.style.display = isMulti ? "flex" : "none";
    listEl.innerHTML = items
      .map(
        (it, idx) => `
          <label class="gdrive-folder-item">
            <input type="${isMulti ? "checkbox" : "radio"}" name="gdrive-folder-pick" value="${esc(it.url)}" onchange="app.updateGDrivePickerCount()" />
            <span class="gdrive-folder-item-name" title="${esc(it.name)}">${idx + 1}. ${esc(it.name)}</span>
          </label>
        `
      )
      .join("");
    picker.classList.remove("hidden");
    this.updateGDrivePickerCount();
  },

  toggleAllGDriveFolderItems(checked) {
    document.querySelectorAll('#gdrive-folder-list input[type="checkbox"]').forEach((el) => {
      el.checked = Boolean(checked);
    });
    this.updateGDrivePickerCount();
  },

  updateGDrivePickerCount() {
    const total = (this.gdriveFolderItems || []).length;
    const picked = document.querySelectorAll("#gdrive-folder-list input:checked").length;
    const statusEl = document.getElementById("gdrive-picker-status");
    const btn = document.getElementById("btn-submit-gdrive");
    if (statusEl) statusEl.textContent = `共找到 ${total} 个文件 · 已选 ${picked} 个`;
    if (btn) btn.textContent = picked > 0 ? `导入已选 (${picked})` : "导入已选";
  },

  async submitGDriveImport() {
    const target = this.gdriveImportTarget;
    const raw = document.getElementById("input-gdrive-urls").value || "";
    const urls = raw
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!urls.length) {
      this.toast("请先粘贴 Google Drive 分享链接");
      return;
    }

    const isMulti = target === "slides" || target === "asgn_docs";
    const btn = document.getElementById("btn-submit-gdrive");

    // Step 1: If user pasted a folder URL and we haven't listed its files yet, fetch file list first!
    const isFolderUrl = /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/[a-zA-Z0-9_-]{10,}/.test(urls[0]);
    if (isFolderUrl && !this.gdriveFolderItems) {
      btn.disabled = true;
      btn.textContent = "读取目录中...";
      try {
        const res = await this.api("/api/gdrive/list-folder", "POST", { url: urls[0] });
        const items = res.items || [];
        if (!items.length) throw new Error("该文件夹中没有可导入的文件");
        this.gdriveFolderItems = items;
        this.renderGDriveFolderPicker(items);
        this.toast(`已读取目录，共 ${items.length} 个文件，请勾选要导入的文件`);
      } catch (err) {
        this.toast(err.message);
        btn.textContent = "导入";
      } finally {
        btn.disabled = false;
      }
      return;
    }

    // Step 2: Determine exact items [{url, name}] to import
    let sendItems = [];
    if (this.gdriveFolderItems) {
      const checkedUrls = new Set(
        [...document.querySelectorAll("#gdrive-folder-list input:checked")].map((el) => el.value)
      );
      sendItems = this.gdriveFolderItems.filter((it) => checkedUrls.has(it.url));
      if (!sendItems.length) {
        this.toast("请先勾选至少一个要导入的文件");
        return;
      }
    } else {
      const chosenUrls = isMulti ? urls : [urls[0]];
      sendItems = chosenUrls.map((u, i) => ({ url: u, name: chosenUrls.length > 1 ? `文件 ${i + 1}` : u }));
    }

    if (target === "textbook" || target === "slides") {
      if (!this.currentCourse) return;
      this.gdriveImportTasks = sendItems.map((it) => ({
        url: it.url,
        name: it.name,
        status: "pending",
        error: "",
      }));
      await this.runGDriveBatchMaterials(this.gdriveImportTasks, target);
      return;
    }

    const sendUrls = sendItems.map((it) => it.url);
    btn.disabled = true;
    btn.textContent = `导入中 (${sendUrls.length})...`;
    try {
      const res = await this.api("/api/gdrive/fetch", "POST", { urls: sendUrls });
      const files = res.files || [];
      if (!files.length) throw new Error("未获取到有效文件");

      if (target === "syllabus") {
        this.pendingSyllabus = files[0];
        document.getElementById("label-syllabus").textContent = `已选择：${files[0].name}`;
        this.closeModal("modal-gdrive-import");
        this.toast("已从 Google Drive 导入 Syllabus");
      } else if (target === "asgn_shot") {
        this.pendingShot = files[0];
        this.showShotPreview(files[0].data_base64, files[0].name);
        this.closeModal("modal-gdrive-import");
        this.toast("已从 Google Drive 导入截图");
      } else if (target === "asgn_docs") {
        this.pendingAsgnDocs = [...(this.pendingAsgnDocs || []), ...files];
        document.getElementById("label-asgn-docs").textContent = `已选择 ${this.pendingAsgnDocs.length} 个文件`;
        this.closeModal("modal-gdrive-import");
        this.toast(`已从 Google Drive 导入 ${files.length} 个文件`);
      }
    } catch (err) {
      this.toast(err.message);
    } finally {
      btn.disabled = false;
      if (this.gdriveFolderItems) this.updateGDrivePickerCount();
      else btn.textContent = "导入";
    }
  },

  async viewMaterial(materialId) {
    const res = await this.api(`/api/materials/${materialId}`);
    document.getElementById("viewer-title").textContent = res.material.title;
    document.getElementById("viewer-body").innerHTML = `<pre>${esc(res.material.extracted_text || "无文本内容")}</pre>`;
    document.getElementById("modal-viewer").classList.remove("hidden");
  },

  async deleteMaterial(materialId) {
    if (!confirm("确定删除该资料吗？")) return;
    await this.api(`/api/materials/${materialId}`, "DELETE");
    await this.enterCourse(this.currentCourse.id, "knowledge");
  },

  // ==================== TAB 3: 作业工作室 (Image 3) ====================

  renderAssignmentLobby() {
    const stack = document.getElementById("assignment-stack");
    const rowsHtml = this.assignments
      .map(
        (a) => `
        <div class="assignment-bar" onclick="app.openAssignment(${a.id})">
          <div class="assignment-bar-title">${esc(a.title)}</div>
          <div class="assignment-bar-meta">
            <span>截止时间：${esc(a.due_date || "待确认")}</span>
            ${a.points ? `<span>${esc(a.points)}</span>` : ""}
          </div>
        </div>
      `
      )
      .join("");

    stack.innerHTML = `
      ${rowsHtml}
      <div class="assignment-add-bar" onclick="app.openCreateAssignmentModal()">+ 点击添加作业</div>
    `;
  },

  openCreateAssignmentModal() {
    this.pendingShot = null;
    this.pendingAsgnDocs = [];
    document.getElementById("file-asgn-shot").value = "";
    document.getElementById("file-asgn-docs").value = "";
    document.getElementById("shot-preview-box").innerHTML = `
      <div class="drop-title">点击上传或 Ctrl+V 粘贴截图</div>
      <div class="drop-hint">支持 PNG / JPG / WEBP</div>
    `;
    document.getElementById("label-asgn-docs").textContent = "点击上传作业要求文件";
    document.getElementById("modal-create-assignment").classList.remove("hidden");
  },

  showShotPreview(src, label) {
    document.getElementById("shot-preview-box").innerHTML = `
      <img src="${esc(src)}" alt="preview" style="max-height:92px;max-width:100%;border-radius:6px;margin-bottom:6px;" />
      <div class="drop-hint">${esc(label)}</div>
    `;
  },

  async onShotSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    this.pendingShot = await fileToBase64(file);
    this.showShotPreview(this.pendingShot.data_base64, file.name);
  },

  async onAsgnDocsSelected(e) {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    this.pendingAsgnDocs = await Promise.all(files.map((f) => fileToBase64(f)));
    document.getElementById("label-asgn-docs").textContent = `已选择 ${files.length} 个文件`;
  },

  async submitAssignment() {
    if (!this.pendingShot && !this.pendingAsgnDocs.length) {
      this.toast("请上传作业界面截图或作业要求文件");
      return;
    }
    const btn = document.getElementById("btn-create-asgn");
    btn.disabled = true;
    btn.textContent = "识别创建中...";
    try {
      const res = await this.api(`/api/courses/${this.currentCourse.id}/assignments`, "POST", {
        screenshot: this.pendingShot,
        requirement_files: this.pendingAsgnDocs,
      });
      this.closeModal("modal-create-assignment");
      await this.enterCourse(this.currentCourse.id, "assignments");
      await this.openAssignment(res.assignment.id);
    } catch (err) {
      this.toast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "创建作业";
    }
  },

  async openAssignment(assignmentId) {
    const res = await this.api(`/api/assignments/${assignmentId}`);
    const a = res.assignment;

    document.getElementById("assignment-lobby").classList.add("hidden");
    const detail = document.getElementById("assignment-detail");
    detail.classList.remove("hidden");

    const defaultReqText = (() => {
      if (a.notes && a.notes.trim()) return a.notes;
      const parts = [];
      if (a.summary && a.summary.trim() && !a.summary.includes("系统已从上传的作业截图中提取截止信息")) {
        parts.push(a.summary.trim());
      }
      if ((a.requirements_checklist || []).length) {
        parts.push(a.requirements_checklist.map((item, i) => `${i + 1}. ${item.text}`).join("\n"));
      }
      if ((a.key_constraints || []).length) {
        parts.push("注意事项：\n" + a.key_constraints.map((c) => `- ${c}`).join("\n"));
      }
      return parts.join("\n\n");
    })();

    const filesHtml = (a.attachment_files || []).length
      ? `<div class="asgn-files-list">${a.attachment_files
          .map(
            (f) =>
              `<a class="analysis-source-item analysis-source-link" href="${esc(f.url)}" target="_blank" rel="noopener">
                <div class="analysis-source-row">
                  <strong class="analysis-source-title">${esc(f.filename)}</strong>
                  <span class="analysis-source-open">查看原文件 ↗</span>
                </div>
              </a>`
          )
          .join("")}</div>`
      : `<div class="muted-placeholder" style="font-size:13px;">暂未上传作业要求文件</div>`;

    const filteredRelated = (a.related_materials || []).filter((rm) => rm.category !== "syllabus");
    const relatedList = filteredRelated;
    const relatedChipsHtml = relatedList
      .map((rm) => {
        const kindLabel = rm.category === "textbook" ? "教材" : "PPT";
        const row = `<div class="analysis-source-row"><span class="analysis-source-kind">${esc(kindLabel)}</span><strong class="analysis-source-title">${esc(rm.title)}</strong>${rm.stored_path ? `<span class="analysis-source-open">查看原文件 ↗</span>` : ""}</div>`;
        return rm.stored_path
          ? `<a class="analysis-source-item analysis-source-link" href="${esc(rm.stored_path)}" target="_blank" rel="noopener">${row}</a>`
          : `<div class="analysis-source-item">${row}</div>`;
      })
      .join("");
    const relatedHtml = `
      <div class="detail-section">
        <h3>关联的课程知识库资料</h3>
        <div class="analysis-source-list">
          ${relatedChipsHtml}
          <button type="button" class="analysis-source-add-chip" onclick="app.openAsgnKbPicker(${a.id})">+ 添加关联文件</button>
        </div>
      </div>
    `;

    detail.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <button class="text-link" onclick="app.backToAssignmentLobby()">← 返回作业列表</button>
        <button class="danger-link" onclick="app.deleteAssignment(${a.id})">删除作业</button>
      </div>

      <div class="detail-section">
        <h3>基本信息</h3>
        <div class="kv-grid">
          <div>
            <div class="kv-label">作业名称</div>
            <div style="font-weight:600;">${esc(a.title)}</div>
          </div>
          <div>
            <div class="kv-label">截止时间 (DDL)</div>
            <div style="font-weight:600;">${esc(a.due_date || "待确认")}</div>
          </div>
          <div>
            <div class="kv-label">分值</div>
            <div>${esc(a.points || "未标注")}</div>
          </div>
          <div>
            <div class="kv-label">提交要求</div>
            <div>${esc(a.submission_format || "未标注")}</div>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <h3>作业要求</h3>
        <div class="asgn-req-split">
          <div class="asgn-req-box">
            <div class="asgn-req-box-head">
              <span>文本自定义编辑</span>
              <button type="button" class="text-action-btn" onclick="app.saveAssignmentRequirementText(${a.id})">保存</button>
            </div>
            <textarea
              id="asgn-req-editor-${a.id}"
              class="text-input asgn-req-textarea"
              placeholder="在此输入或编辑本次作业的文本要求..."
              onblur="app.saveAssignmentRequirementText(${a.id}, true)"
            >${esc(defaultReqText)}</textarea>
          </div>

          <div class="asgn-req-box">
            <div class="asgn-req-box-head">
              <span>作业要求文件</span>
            </div>
            ${filesHtml}
          </div>
        </div>
      </div>

      ${relatedHtml}
    `;
  },

  async saveAssignmentRequirementText(assignmentId, silent = false) {
    const el = document.getElementById(`asgn-req-editor-${assignmentId}`);
    if (!el) return;
    try {
      await this.api(`/api/assignments/${assignmentId}`, "PUT", { notes: el.value });
      if (!silent) this.toast("已保存作业要求");
    } catch (err) {
      if (!silent) this.toast(err.message);
    }
  },

  openAsgnKbPicker(assignmentId) {
    this.pickingKbAssignmentId = assignmentId;
    const asgn = this.assignments.find((x) => x.id === assignmentId);
    const linkedIds = new Set((asgn?.related_materials || []).map((rm) => Number(rm.material_id)));
    const available = this.materials.filter((m) => m.category !== "syllabus");
    const box = document.getElementById("asgn-kb-checklist");

    if (!available.length) {
      box.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13.5px;">课程资料知识库暂无可选的教材或 PPT</div>`;
    } else {
      box.innerHTML = available
        .map((m) => {
          const kindLabel = m.category === "textbook" ? "教材" : "PPT";
          return `
            <label class="ppt-check-row">
              <input type="checkbox" name="asgn-kb-choice" value="${m.id}" ${linkedIds.has(m.id) ? "checked" : ""} />
              <span class="analysis-source-kind">${kindLabel}</span>
              <span>${esc(m.title)}</span>
            </label>
          `;
        })
        .join("");
    }
    document.getElementById("modal-asgn-kb").classList.remove("hidden");
  },

  async saveAsgnKbLinks() {
    const assignmentId = this.pickingKbAssignmentId;
    if (!assignmentId) return;
    const checkedIds = new Set(
      [...document.querySelectorAll('input[name="asgn-kb-choice"]:checked')].map((el) => Number(el.value))
    );
    const selectedMaterials = this.materials
      .filter((m) => checkedIds.has(m.id))
      .map((m) => ({
        material_id: m.id,
        title: m.title,
        category: m.category,
        filename: m.filename,
        stored_path: m.stored_path,
        score: 1,
        matched_keywords: [],
        snippet: "",
      }));

    try {
      const res = await this.api(`/api/assignments/${assignmentId}`, "PUT", {
        related_materials: selectedMaterials,
      });
      this.assignments = this.assignments.map((a) => (a.id === res.assignment.id ? res.assignment : a));
      this.closeModal("modal-asgn-kb");
      await this.openAssignment(assignmentId);
    } catch (err) {
      this.toast(err.message);
    }
  },

  backToAssignmentLobby() {
    document.getElementById("assignment-detail").classList.add("hidden");
    document.getElementById("assignment-lobby").classList.remove("hidden");
  },

  async deleteAssignment(assignmentId) {
    if (!confirm("确定删除该作业项吗？")) return;
    await this.api(`/api/assignments/${assignmentId}`, "DELETE");
    await this.enterCourse(this.currentCourse.id, "assignments");
  },

  // ==================== TAB 4: 备考工作室 (Exam Prep Studio) ====================

  renderMarkdown(md) {
    if (!md) return "";
    const lines = String(md).replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    let html = "";
    let inCode = false;
    let codeFence = "";
    let codeLang = "";
    let codeBuf = [];
    let mathCloseDelim = "";
    let mathBuf = [];
    let listStack = []; // [{ type: "ul"|"ol", indent: number }]
    let tableRows = [];
    let quoteBuf = [];

    const flushLists = () => {
      while (listStack.length) {
        const top = listStack.pop();
        html += `</${top.type}>`;
      }
    };

    const inlineFmt = (s) => {
      const tokens = [];
      const stash = (htmlValue) => {
        const key = `\u0000MDTOK${tokens.length}\u0000`;
        tokens.push(htmlValue);
        return key;
      };

      let work = String(s);

      // 1. Protect inline code spans first (double backticks, then single backticks)
      work = work.replace(/``([^`]+?)``/g, (_, code) => stash(`<code>${esc(code.trim())}</code>`));
      work = work.replace(/`([^`\n]+?)`/g, (_, code) => stash(`<code>${esc(code)}</code>`));

      // 2. Protect escaped dollar signs so \$ never opens math mode
      work = work.replace(/\\\$/g, () => stash(`<span class="md-literal">$</span>`));

      // 3. Protect TeX delimiters while applying Markdown emphasis
      work = work.replace(
        /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/g,
        (match) => stash(esc(match)),
      );

      // 4. Protect backslash-escaped Markdown punctuation
      work = work.replace(/\\([\\*_{}\[\]()#+\-.!~|>`])/g, (_, ch) => stash(esc(ch)));

      // 5. Escape raw HTML
      let formatted = esc(work);

      // 6. Allow a small whitelist of safe, attribute-free inline HTML tags common in study notes
      formatted = formatted
        .replace(/&lt;br\s*\/?&gt;/gi, "<br />")
        .replace(/&lt;(\/?)(sub|sup|mark|kbd|u|del|s)&gt;/gi, (_, slash, tag) => `<${slash}${tag.toLowerCase()}>`);

      // 7. Images (keep /uploads/ normalization & lightbox click handler, strip optional title)
      formatted = formatted.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (full, alt, rawUrl) => {
        const cleanedTarget = rawUrl.trim().replace(/\s+(?:&quot;[^&]*&quot;|'[^']*')\s*$/, "").trim();
        const uploadIndex = cleanedTarget.indexOf("/uploads/");
        const imageUrl = uploadIndex >= 0 ? cleanedTarget.slice(uploadIndex).trim() : cleanedTarget;
        const safeUrl = imageUrl.replace(/'/g, "&#39;");
        const safeAlt = alt.replace(/'/g, "&#39;");
        return `<img class="md-inline-img" src="${safeUrl}" alt="${safeAlt}" onclick="app.viewImage('${safeUrl}', '${safeAlt}')" />`;
      });

      // 8. Links, in-page anchors & autolinks
      formatted = formatted.replace(
        /&lt;a\s+id=&quot;([A-Za-z0-9_-]+)&quot;\s*&gt;\s*&lt;\/a&gt;/gi,
        (_, id) => `<span class="md-anchor" id="md-anchor-${id}"></span>`,
      );
      formatted = formatted.replace(
        /\[([^\]]+)\]\(#([A-Za-z0-9_-]+)\)/g,
        (_, text, anchorId) => `<a class="md-link md-anchor-link" href="#md-anchor-${anchorId}" onclick="event.preventDefault();app.scrollToMarkdownAnchor('${anchorId}')">${text}</a>`,
      );
      formatted = formatted.replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g,
        (_, text, url) => `<a class="md-link" href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`,
      );
      formatted = formatted.replace(
        /&lt;(https?:\/\/[^&\s]+)&gt;/g,
        (_, url) => `<a class="md-link" href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`,
      );

      // 9. Emphasis, strong, strikethrough
      formatted = formatted
        .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
        .replace(/(?<![A-Za-z0-9])___(.+?)___(?![A-Za-z0-9])/g, "<strong><em>$1</em></strong>")
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/(?<![A-Za-z0-9])__(.+?)__(?![A-Za-z0-9])/g, "<strong>$1</strong>")
        .replace(/\*([^*\n]+?)\*/g, "<em>$1</em>")
        .replace(/(?<![A-Za-z0-9])_([^_\n]+?)_(?![A-Za-z0-9])/g, "<em>$1</em>")
        .replace(/~~([^~\n]+?)~~/g, "<del>$1</del>");

      // 10. Restore stashed tokens (in reverse order in case of nesting)
      for (let i = tokens.length - 1; i >= 0; i--) {
        const key = `\u0000MDTOK${i}\u0000`;
        formatted = formatted.split(key).join(tokens[i]);
      }
      return formatted;
    };

    const splitTableRow = (row) => {
      const inner = row.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "");
      const cells = [];
      let buf = "";
      let inMath = false;
      let inCodeSpan = false;
      for (let i = 0; i < inner.length; i++) {
        const ch = inner[i];
        if (ch === "\\" && inner[i + 1] === "|") {
          buf += "|";
          i++;
          continue;
        }
        if (ch === "`") {
          inCodeSpan = !inCodeSpan;
          buf += ch;
          continue;
        }
        if (ch === "$" && !inCodeSpan && inner[i - 1] !== "\\") {
          inMath = !inMath;
          buf += ch;
          continue;
        }
        if (ch === "|" && !inMath && !inCodeSpan) {
          cells.push(buf.trim());
          buf = "";
          continue;
        }
        buf += ch;
      }
      cells.push(buf.trim());
      return cells;
    };

    const isTableSeparatorRow = (cells) =>
      cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c.replace(/\s+/g, "")));

    const getAlignAttr = (align) => (align ? ` style="text-align:${align};"` : "");

    const flushTable = () => {
      if (!tableRows.length) return;
      const parsed = tableRows.map(splitTableRow);
      const hasSep = parsed.length > 1 && isTableSeparatorRow(parsed[1]);
      const aligns = hasSep
        ? parsed[1].map((c) => {
            const t = c.replace(/\s+/g, "");
            if (t.startsWith(":") && t.endsWith(":")) return "center";
            if (t.endsWith(":")) return "right";
            if (t.startsWith(":")) return "left";
            return "";
          })
        : [];
      const bodyStart = hasSep ? 2 : 1;
      html += '<div class="md-table-wrap"><table><thead><tr>' +
        parsed[0].map((c, idx) => `<th${getAlignAttr(aligns[idx])}>${inlineFmt(c)}</th>`).join("") +
        "</tr></thead>";
      if (parsed.length > bodyStart) {
        html += "<tbody>" +
          parsed.slice(bodyStart).map((row) =>
            "<tr>" + row.map((c, idx) => `<td${getAlignAttr(aligns[idx])}>${inlineFmt(c)}</td>`).join("") + "</tr>"
          ).join("") +
          "</tbody>";
      }
      html += "</table></div>";
      tableRows = [];
    };

    const flushQuote = () => {
      if (!quoteBuf.length) return;
      const firstLine = quoteBuf[0].trim();
      const calloutMatch = firstLine.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i);
      if (calloutMatch) {
        const kind = calloutMatch[1].toLowerCase();
        const labelMap = {
          note: "说明",
          tip: "提示",
          important: "重点",
          warning: "注意",
          caution: "警示",
        };
        const bodyMd = quoteBuf.slice(1).join("\n");
        html += `<blockquote class="md-callout md-callout-${kind}"><div class="md-callout-title">${labelMap[kind] || calloutMatch[1]}</div>${this.renderMarkdown(bodyMd)}</blockquote>`;
      } else {
        html += `<blockquote>${this.renderMarkdown(quoteBuf.join("\n"))}</blockquote>`;
      }
      quoteBuf = [];
    };

    for (let idx = 0; idx < lines.length; idx++) {
      const rawLine = lines[idx];
      const trimmed = rawLine.trim();

      // Fenced code blocks (``` or ~~~)
      if (inCode) {
        const closeRe = new RegExp(`^${codeFence[0]}{${codeFence.length},}\\s*$`);
        if (closeRe.test(trimmed)) {
          const langAttr = codeLang ? ` data-lang="${esc(codeLang)}"` : "";
          html += `<pre${langAttr}><code>${esc(codeBuf.join("\n"))}</code></pre>`;
          inCode = false;
          codeFence = "";
          codeLang = "";
          codeBuf = [];
        } else {
          codeBuf.push(rawLine);
        }
        continue;
      }

      const fenceOpen = trimmed.match(/^(`{3,}|~{3,})\s*([A-Za-z0-9_+#.-]*)\s*$/);
      if (fenceOpen) {
        flushQuote();
        flushLists();
        flushTable();
        inCode = true;
        codeFence = fenceOpen[1];
        codeLang = fenceOpen[2] || "";
        codeBuf = [];
        continue;
      }

      // Multi-line display math blocks delimited by $$ ... $$ or \[ ... \]
      if (mathCloseDelim) {
        if (trimmed === mathCloseDelim || trimmed.endsWith(mathCloseDelim)) {
          const lastPart = trimmed === mathCloseDelim ? "" : trimmed.slice(0, -mathCloseDelim.length).trim();
          if (lastPart) mathBuf.push(lastPart);
          html += `<div class="math-rendered math-display">${this.texToHtml(mathBuf.join("\n"), true)}</div>`;
          mathCloseDelim = "";
          mathBuf = [];
        } else {
          mathBuf.push(rawLine);
        }
        continue;
      }
      if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) {
        flushQuote();
        flushLists();
        flushTable();
        html += `<div class="math-rendered math-display">${this.texToHtml(trimmed.slice(2, -2).trim(), true)}</div>`;
        continue;
      }
      if (trimmed.startsWith("\\[") && trimmed.endsWith("\\]") && trimmed.length > 4) {
        flushQuote();
        flushLists();
        flushTable();
        html += `<div class="math-rendered math-display">${this.texToHtml(trimmed.slice(2, -2).trim(), true)}</div>`;
        continue;
      }
      if (trimmed === "$$" || (trimmed.startsWith("$$") && !trimmed.slice(2).includes("$$"))) {
        flushQuote();
        flushLists();
        flushTable();
        mathCloseDelim = "$$";
        mathBuf = [];
        const firstPart = trimmed.slice(2).trim();
        if (firstPart) mathBuf.push(firstPart);
        continue;
      }
      if (trimmed === "\\[" || (trimmed.startsWith("\\[") && !trimmed.slice(2).includes("\\]"))) {
        flushQuote();
        flushLists();
        flushTable();
        mathCloseDelim = "\\]";
        mathBuf = [];
        const firstPart = trimmed.slice(2).trim();
        if (firstPart) mathBuf.push(firstPart);
        continue;
      }

      // Collapsible <details> ... </details> block
      if (/^<details(?:\s+open)?\s*>$/i.test(trimmed)) {
        flushQuote();
        flushLists();
        flushTable();
        const isOpen = /\bopen\b/i.test(trimmed);
        let summaryHtml = "展开详情";
        const innerLines = [];
        let depth = 1;
        while (idx + 1 < lines.length) {
          idx++;
          const nextRaw = lines[idx];
          const nextTrim = nextRaw.trim();
          if (/^<details(?:\s+open)?\s*>$/i.test(nextTrim)) {
            depth++;
            innerLines.push(nextRaw);
            continue;
          }
          if (/^<\/details>$/i.test(nextTrim)) {
            depth--;
            if (depth === 0) break;
            innerLines.push(nextRaw);
            continue;
          }
          if (depth === 1 && !innerLines.length) {
            const sumMatch = nextTrim.match(/^<summary>(.*?)<\/summary>$/i);
            if (sumMatch) {
              summaryHtml = inlineFmt(sumMatch[1].trim());
              continue;
            }
          }
          innerLines.push(nextRaw);
        }
        html += `<details class="md-details"${isOpen ? " open" : ""}><summary>${summaryHtml}</summary><div class="md-details-body">${this.renderMarkdown(innerLines.join("\n"))}</div></details>`;
        continue;
      }

      // Standalone anchor line: <a id="..."></a>
      const anchorLineMatch = trimmed.match(/^<a\s+id=["']([A-Za-z0-9_-]+)["']\s*>\s*<\/a>$/i);
      if (anchorLineMatch) {
        flushQuote();
        flushLists();
        flushTable();
        html += `<span class="md-anchor" id="md-anchor-${anchorLineMatch[1]}"></span>`;
        continue;
      }

      // Blockquotes (> ...)
      const quoteMatch = rawLine.match(/^\s*>\s?(.*)$/);
      if (quoteMatch) {
        flushLists();
        flushTable();
        quoteBuf.push(quoteMatch[1]);
        continue;
      } else {
        flushQuote();
      }

      // Tables (pipe tables with or without outer pipes)
      const isPipeRow = trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length > 2;
      const isHeaderlessOuterPipeStart =
        !tableRows.length &&
        trimmed.includes("|") &&
        idx + 1 < lines.length &&
        lines[idx + 1].trim().includes("|") &&
        isTableSeparatorRow(splitTableRow(lines[idx + 1].trim()));
      const isContinuingOuterlessPipe = tableRows.length > 0 && trimmed.includes("|");

      if (isPipeRow || isHeaderlessOuterPipeStart || isContinuingOuterlessPipe) {
        flushLists();
        tableRows.push(trimmed);
        continue;
      } else {
        flushTable();
      }

      if (!trimmed) {
        flushLists();
        continue;
      }

      // Horizontal rule (---, ***, ___) — check before unordered list
      if (/^(?:-\s*){3,}$|^(?:\*\s*){3,}$|^(?:_\s*){3,}$/.test(trimmed)) {
        flushLists();
        html += "<hr />";
        continue;
      }

      // Headings (# through ######)
      const hMatch = trimmed.match(/^(#{1,6})\s+(.+?)(?:\s+#+)?$/);
      if (hMatch) {
        flushLists();
        const lvl = hMatch[1].length;
        html += `<h${lvl}>${inlineFmt(hMatch[2])}</h${lvl}>`;
        continue;
      }

      // Lists (unordered & ordered with nesting + task checkboxes)
      const expandedLead = rawLine.replace(/\t/g, "  ");
      const indent = expandedLead.length - expandedLead.trimStart().length;
      const ulMatch = trimmed.match(/^[-*+]\s+(.+)$/);
      const olMatch = trimmed.match(/^\d+[.)、]\s+(.+)$/);

      if (ulMatch || olMatch) {
        const listType = ulMatch ? "ul" : "ol";
        const itemText = ulMatch ? ulMatch[1] : olMatch[1];

        while (listStack.length && listStack[listStack.length - 1].indent > indent) {
          html += `</${listStack.pop().type}>`;
        }
        if (
          listStack.length &&
          listStack[listStack.length - 1].indent === indent &&
          listStack[listStack.length - 1].type !== listType
        ) {
          html += `</${listStack.pop().type}>`;
        }
        if (!listStack.length || listStack[listStack.length - 1].indent < indent) {
          listStack.push({ type: listType, indent });
          html += `<${listType}>`;
        }

        const taskMatch = ulMatch ? itemText.match(/^\[([ xX])\]\s+(.+)$/) : null;
        if (taskMatch) {
          const checked = taskMatch[1].toLowerCase() === "x";
          html += `<li class="md-task-item"><span class="md-task-box ${checked ? "checked" : ""}" aria-hidden="true">${checked ? "✓" : ""}</span><span>${inlineFmt(taskMatch[2])}</span></li>`;
        } else {
          html += `<li>${inlineFmt(itemText)}</li>`;
        }
        continue;
      }

      flushLists();
      html += `<p>${inlineFmt(trimmed)}</p>`;
    }

    if (inCode) {
      const langAttr = codeLang ? ` data-lang="${esc(codeLang)}"` : "";
      html += `<pre${langAttr}><code>${esc(codeBuf.join("\n"))}</code></pre>`;
    }
    if (mathCloseDelim && mathBuf.length) {
      html += `<div class="math-rendered math-display">${this.texToHtml(mathBuf.join("\n"), true)}</div>`;
    }
    flushQuote();
    flushLists();
    flushTable();
    return html;
  },

  texToHtml(tex, displayMode = false) {
    const rawTex = String(tex || "").trim();
    if (!rawTex) return "";
    if (window.katex && typeof window.katex.renderToString === "function") {
      try {
        return window.katex.renderToString(rawTex, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: "ignore",
          output: "html",
        });
      } catch {
        // fallback to built-in renderer below
      }
    }
    let value = esc(rawTex);
    value = value
      .replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (full, body) => {
        const rows = body.split(/\\\\/).map((row) => row.trim()).filter(Boolean);
        return '<span class="math-cases">' + rows.map((row) => '<span class="math-case-row">' + this.texToHtml(row.replace(/&amp;/g, "\u2003")) + '</span>').join("") + '</span>';
      })
      .replace(/\\\{/g, '&#123;')
      .replace(/\\\}/g, '&#125;')
      .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '<span class="math-frac"><span class="math-num">$1</span><span class="math-den">$2</span></span>')
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)')
      .replace(/\\pmod\s*\{([^{}]*)\}/g, ' (mod $1)')
      .replace(/\\(?:text|textbf|textrm|mathrm|mathbf|mathit|mathcal|operatorname)\s*\{([^{}]*)\}/g, '$1')
      .replace(/\\mathbb\s*\{R\}/g, 'ℝ')
      .replace(/\\mathbb\s*\{N\}/g, 'ℕ')
      .replace(/\\mathbb\s*\{Z\}/g, 'ℤ')
      .replace(/\\mathbb\s*\{Q\}/g, 'ℚ')
      .replace(/\\mathbb\s*\{C\}/g, 'ℂ')
      .replace(/\\mathbb\s*\{([^{}]*)\}/g, '$1')
      .replace(/\\Longleftrightarrow|\\iff/g, '⇔')
      .replace(/\\Longrightarrow|\\implies|\\Rightarrow/g, '⇒')
      .replace(/\\Longleftarrow|\\Leftarrow/g, '⇐')
      .replace(/\\Leftrightarrow/g, '⇔')
      .replace(/\\longrightarrow|\\rightarrow|\\to(?![A-Za-z])/g, '→')
      .replace(/\\longleftarrow|\\leftarrow/g, '←')
      .replace(/\\leftrightarrow/g, '↔')
      .replace(/\\leadsto/g, '↝')
      .replace(/\\cdots/g, '⋯')
      .replace(/\\ldots|\\dots/g, '…')
      .replace(/\\vdots/g, '⋮')
      .replace(/\\ddots/g, '⋱')
      .replace(/\\approx/g, '≈')
      .replace(/\\simeq/g, '≃')
      .replace(/\\cong/g, '≅')
      .replace(/\\equiv/g, '≡')
      .replace(/\\propto/g, '∝')
      .replace(/\\sim(?![A-Za-z])/g, '∼')
      .replace(/\\times/g, '×')
      .replace(/\\cdot/g, '·')
      .replace(/\\pm/g, '±')
      .replace(/\\mp/g, '∓')
      .replace(/\\div/g, '÷')
      .replace(/\\leq|\\le(?![A-Za-z])/g, '≤')
      .replace(/\\geq|\\ge(?![A-Za-z])/g, '≥')
      .replace(/\\neq|\\ne(?![A-Za-z])/g, '≠')
      .replace(/\\notin/g, '∉')
      .replace(/\\infty/g, '∞')
      .replace(/\\in(?![A-Za-z])/g, '∈')
      .replace(/\\subseteq/g, '⊆')
      .replace(/\\subset/g, '⊂')
      .replace(/\\supseteq/g, '⊇')
      .replace(/\\supset/g, '⊃')
      .replace(/\\cup/g, '∪')
      .replace(/\\cap/g, '∩')
      .replace(/\\setminus/g, '∖')
      .replace(/\\emptyset|\\varnothing/g, '∅')
      .replace(/\\forall/g, '∀')
      .replace(/\\exists/g, '∃')
      .replace(/\\neg/g, '¬')
      .replace(/\\land/g, '∧')
      .replace(/\\lor/g, '∨')
      .replace(/\\sum/g, 'Σ')
      .replace(/\\prod/g, 'Π')
      .replace(/\\Delta/g, 'Δ')
      .replace(/\\delta/g, 'δ')
      .replace(/\\alpha/g, 'α')
      .replace(/\\beta/g, 'β')
      .replace(/\\Gamma/g, 'Γ')
      .replace(/\\gamma/g, 'γ')
      .replace(/\\Lambda/g, 'Λ')
      .replace(/\\lambda/g, 'λ')
      .replace(/\\Sigma/g, 'Σ')
      .replace(/\\sigma/g, 'σ')
      .replace(/\\Omega/g, 'Ω')
      .replace(/\\omega/g, 'ω')
      .replace(/\\Theta/g, 'Θ')
      .replace(/\\theta/g, 'θ')
      .replace(/\\varepsilon|\\epsilon/g, 'ε')
      .replace(/\\varphi|\\phi/g, 'φ')
      .replace(/\\pi(?![A-Za-z])/g, 'π')
      .replace(/\\mu(?![A-Za-z])/g, 'μ')
      .replace(/\\tau(?![A-Za-z])/g, 'τ')
      .replace(/\\rho(?![A-Za-z])/g, 'ρ')
      .replace(/\\eta(?![A-Za-z])/g, 'η')
      .replace(/\\lfloor/g, '⌊')
      .replace(/\\rfloor/g, '⌋')
      .replace(/\\lceil/g, '⌈')
      .replace(/\\rceil/g, '⌉')
      .replace(/\\langle/g, '⟨')
      .replace(/\\rangle/g, '⟩')
      .replace(/\\mid(?![A-Za-z])/g, '|')
      .replace(/\\(lg|log|ln|min|max|inf|sup|bmod)(?![A-Za-z])/g, '$1')
      .replace(/\\qquad|\\quad/g, ' ')
      .replace(/\\left|\\right/g, '')
      .replace(/\\[,;:!]/g, ' ')
      .replace(/\\ /g, ' ')
      .replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>')
      .replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>')
      .replace(/\^([A-Za-z0-9])/g, '<sup>$1</sup>')
      .replace(/_([A-Za-z0-9])/g, '<sub>$1</sub>')
      .replace(/[{}]/g, '');
    return value;
  },

  typesetMath(root = document) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest("pre, code, .math-rendered, .md-literal")) continue;
      if (/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/.test(node.nodeValue || "")) nodes.push(node);
    }
    const pattern = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/g;
    nodes.forEach((textNode) => {
      const source = textNode.nodeValue || "";
      pattern.lastIndex = 0;
      let last = 0;
      let match;
      const fragment = document.createDocumentFragment();
      while ((match = pattern.exec(source))) {
        if (match.index > last) fragment.appendChild(document.createTextNode(source.slice(last, match.index)));
        const raw = match[0];
        const display = raw.startsWith("$$") || raw.startsWith("\\[");
        const inner = display
          ? raw.slice(raw.startsWith("$$") ? 2 : 2, raw.startsWith("$$") ? -2 : -2)
          : raw.slice(raw.startsWith("$") ? 1 : 2, raw.startsWith("$") ? -1 : -2);
        const span = document.createElement("span");
        span.className = display ? "math-rendered math-display" : "math-rendered math-inline";
        span.innerHTML = this.texToHtml(inner, display);
        fragment.appendChild(span);
        last = match.index + raw.length;
      }
      if (last < source.length) fragment.appendChild(document.createTextNode(source.slice(last)));
      textNode.parentNode.replaceChild(fragment, textNode);
    });
  },

  renderExamStudio() {
    const box = document.getElementById("exam-studio-container");
    const selected = this.selectedExamId
      ? this.exams.find((ex) => ex.id === this.selectedExamId)
      : null;

    // The landing view is an exam list, matching the Assignment Studio flow.
    // An exam is only opened after the user explicitly selects it.
    if (!selected) {
      const rows = this.exams
        .map((ex) => {
          return `
            <div class="assignment-bar" onclick="app.openExamDetail(${ex.id})">
              <div class="assignment-bar-title">${esc(ex.exam_name)}</div>
              <div class="assignment-bar-meta">
                <span>${esc(ex.exam_time || "待补充")}</span>
                <button class="danger-link" onclick="event.stopPropagation();app.deleteExamScope(${ex.id})">删除</button>
              </div>
            </div>
          `;
        })
        .join("");

      box.innerHTML = `
        <div class="assignment-stack">
          ${rows}
          <div class="assignment-add-bar" onclick="app.openCreateExamModal()">+ 添加新的考试</div>
        </div>
      `;
      this.typesetMath(box);
      return;
    }

    const ex = selected;
    box.innerHTML = ex ? (() => {
      const valOrMuted = (v) => (v ? esc(v) : `<span class="muted-placeholder">待补充</span>`);
      const chapters = ex.textbook_chapters || [];
      const ppts = ex.matched_ppts || [];
      const activeIdx = Math.min(
        Math.max(0, this.selectedChapterByExam[ex.id] ?? 0),
        Math.max(0, chapters.length - 1)
      );
      const activeChap = chapters[activeIdx] || null;
      const compactChaptersHtml = chapters.length
        ? `<ul class="scope-compact-list">${chapters.map((c) => `<li>${esc(c.chapter)}</li>`).join("")}</ul>`
        : `<div class="muted-placeholder" style="font-size:13.5px;">待拆分</div>`;
      const compactPptsHtml = ppts.length
        ? `<ul class="scope-compact-list">${ppts.map((p) => p.stored_path ? `<li><a class="text-link" style="color:var(--brand-navy);" href="${esc(p.stored_path)}" target="_blank">${esc(p.title)}</a></li>` : `<li>${esc(p.title)}</li>`).join("")}</ul>`
        : `<div class="muted-placeholder" style="font-size:13.5px;">暂无对应 PPT</div>`;

      if (this.examStudySpaceOpen) {
        return this.renderExamStudySpace(ex, chapters, activeIdx, activeChap);
      }
      if (this.examTestSpaceOpen) {
        return this.renderExamTestSpace(ex, chapters, activeIdx);
      }

      const lowerWorkspaceHtml = `
        <div class="exam-entry-grid">
          <button type="button" class="study-space-launcher" onclick="app.openExamStudySpace(${ex.id})">
            <span class="study-space-launcher-title">复习空间</span>
            <span class="study-space-launcher-hint">进入章节复习与综合解析</span>
            ${SVG_LAUNCHER_WATERMARKS.review}
          </button>
          <button type="button" class="study-space-launcher" onclick="app.openExamTestSpace(${ex.id})">
            <span class="study-space-launcher-title">测试空间</span>
            <span class="study-space-launcher-hint">进入章节测试与知识自测</span>
            ${SVG_LAUNCHER_WATERMARKS.test}
          </button>
        </div>
      `;

      return `
        <div class="exam-block">
          <div style="margin-bottom:14px;"><button class="text-link" type="button" onclick="app.backToExamLobby()">← 返回</button></div>
          <div class="exam-heading-row">
            <h2 class="exam-big-title">${esc(ex.exam_name)}</h2>
            <button class="danger-link" onclick="app.deleteExamScope(${ex.id})">删除</button>
          </div>
          <div class="exam-meta-strip">
            <div class="kv-grid">
              <div><div class="kv-label">考试时间</div><div style="font-weight:600;">${valOrMuted(ex.exam_time)}</div></div>
              <div><div class="kv-label">考试地点</div><div style="font-weight:600;">${valOrMuted(ex.exam_location)}</div></div>
              <div><div class="kv-label">考试形式</div><div style="font-weight:600;">${valOrMuted(ex.exam_format)}</div></div>
            </div>
            <div class="exam-scope-summary-box">
              <div class="exam-scope-label">考试范围</div>
              <div class="exam-scope-two-cols">
                <div><div class="kv-label" style="margin-bottom:6px;">对应章节</div>${compactChaptersHtml}</div>
                <div><div class="kv-label" style="margin-bottom:6px;">对应 PPT</div>${compactPptsHtml}</div>
              </div>
              <div class="exam-scope-bottom-bar"><button class="btn-secondary btn-sm" onclick="app.openExamScopeModal('${esc(ex.exam_name)}', ${ex.id})">修改考试范围</button></div>
            </div>
          </div>
          ${lowerWorkspaceHtml}
        </div>
      `;
    })() : "";
    this.typesetMath(box);

    // Apply persistent thread & annotation marks in both Study Space and Test Space (active quiz)
    const marksActiveInSpace = this.examStudySpaceOpen || (this.examTestSpaceOpen && Boolean(this.activeQuizId));
    if (marksActiveInSpace && ex) {
      const chapters = ex.textbook_chapters || [];
      const activeIdx = Math.min(
        Math.max(0, this.selectedChapterByExam[ex.id] ?? 0),
        Math.max(0, chapters.length - 1)
      );
      const { container: markHost } = this.getActiveMarksContainer(ex.id, activeIdx);
      const analysisEl = box.querySelector(".analysis-output-box");
      if (analysisEl && markHost) {
        const allThreads = [...(markHost.threads || [])];
        if (this.pendingThreadDraft) {
          allThreads.push({
            id: "__pending__",
            selected_text: this.pendingThreadDraft.selected_text,
            prefix: this.pendingThreadDraft.prefix,
            suffix: this.pendingThreadDraft.suffix,
          });
        }
        const highlightActiveId = this.pendingThreadDraft ? "__pending__" : this.activeThreadId;
        this.applyChapterMarks(analysisEl, allThreads, markHost.annotations || [], highlightActiveId);
        if (highlightActiveId) {
          const activeMark = analysisEl.querySelector(`mark.thread-highlight.active`);
          const fallbackTop = this.savedStudyScrollTop;
          const scrollNow = () => {
            if (activeMark) {
              this.scrollMarkToCenter(activeMark);
            } else if (fallbackTop !== null && fallbackTop !== undefined) {
              const sc = this.getStudyScrollContainer();
              if (sc) sc.scrollTop = fallbackTop;
            }
          };
          scrollNow();
          requestAnimationFrame(scrollNow);
        } else if (this.lastClosedThreadId) {
          const closedId = this.lastClosedThreadId;
          const fallbackTop = this.savedStudyScrollTop;
          this.lastClosedThreadId = null;
          this.savedStudyScrollTop = null;
          const closedMark = analysisEl.querySelector(`mark.thread-highlight[data-thread-id="${closedId}"]`);
          const scrollNow = () => {
            if (closedMark) {
              this.scrollMarkToCenter(closedMark);
            } else if (fallbackTop !== null && fallbackTop !== undefined) {
              const sc = this.getStudyScrollContainer();
              if (sc) sc.scrollTop = fallbackTop;
            }
          };
          scrollNow();
          requestAnimationFrame(scrollNow);
        } else if (this.savedStudyScrollTop !== null && this.savedStudyScrollTop !== undefined) {
          const fallbackTop = this.savedStudyScrollTop;
          this.savedStudyScrollTop = null;
          const restore = () => {
            const sc = this.getStudyScrollContainer();
            if (sc) sc.scrollTop = fallbackTop;
          };
          restore();
          requestAnimationFrame(restore);
        }
        if (this.examStudySpaceOpen && this.pendingReviewTarget) {
          const reviewTarget = this.pendingReviewTarget;
          this.pendingReviewTarget = null;
          requestAnimationFrame(() => this.locateAndFlashReviewTarget(analysisEl, reviewTarget));
        }
        if (this.examTestSpaceOpen && this.pendingReturnQuestionId) {
          const targetQid = this.pendingReturnQuestionId;
          this.pendingReturnQuestionId = null;
          requestAnimationFrame(() => {
            const qEl = box.querySelector(`.quiz-question-card[data-quiz-qid="${targetQid}"]`);
            if (qEl) {
              this.scrollMarkToCenter(qEl);
              qEl.classList.remove("review-flash-3x");
              void qEl.offsetWidth;
              qEl.classList.add("review-flash-3x");
              setTimeout(() => qEl.classList.remove("review-flash-3x"), 1250);
            }
          });
        }
      }
      const msgList = box.querySelector(".thread-messages");
      if (msgList) {
        const userMsgs = msgList.querySelectorAll(".thread-msg-user");
        if (userMsgs.length > 0) {
          const latestQuestion = userMsgs[userMsgs.length - 1];
          requestAnimationFrame(() => latestQuestion.scrollIntoView({ behavior: "instant", block: "start" }));
        } else {
          msgList.scrollTop = 0;
        }
      }
    }
    if (this.examTestSpaceOpen && this.wrongBookOpen && this.pendingReturnWrongKey) {
      const targetWrongKey = this.pendingReturnWrongKey;
      this.pendingReturnWrongKey = null;
      const focusWrong = () => {
        const qEl = box.querySelector(`.quiz-question-card[data-wrong-key="${targetWrongKey}"]`);
        if (qEl) {
          this.scrollMarkToCenter(qEl);
          qEl.classList.remove("review-flash-3x");
          void qEl.offsetWidth;
          qEl.classList.add("review-flash-3x");
          setTimeout(() => qEl.classList.remove("review-flash-3x"), 1250);
        }
      };
      requestAnimationFrame(focusWrong);
      setTimeout(() => {
        const qEl = box.querySelector(`.quiz-question-card[data-wrong-key="${targetWrongKey}"]`);
        if (qEl) this.scrollMarkToCenter(qEl);
      }, 80);
    }
  },

  renderThreadDrawer(ex, activeIdx, activeThread) {
    const isDraft = Boolean(this.pendingThreadDraft && !activeThread);
    const quoteText = isDraft ? this.pendingThreadDraft.selected_text : (activeThread?.selected_text || "");
    const messages = isDraft ? [] : (activeThread?.messages || []);

    const msgsHtml = messages
      .map((m) => {
        if (m.role === "user") {
          return `<div class="thread-msg-user">${esc(m.content)}</div>`;
        }
        return `<div class="thread-msg-assistant md-content">${this.renderMarkdown(m.content)}</div>`;
      })
      .join("");

    const loadingHtml = this.threadBusy
      ? `<div class="thread-loading-row">正在通读综合解析并结合教材、PPT 与网络资料生成解释...</div>`
      : (!messages.length
          ? `<div class="thread-empty-hint">已锁定当前选中内容，请在下方输入框输入你的问题。</div>`
          : "");

    const deleteBtn = activeThread
      ? `<button type="button" class="danger-link" onclick="app.deleteActiveThread(${ex.id}, '${esc(activeThread.id)}')">删除支线</button>`
      : "";

    return `
      <aside class="thread-drawer-panel">
        <div class="thread-header">
          <div class="thread-header-left">
            <span class="thread-header-label">提问支线</span>
            <span class="thread-quote-chip" title="${esc(quoteText)}">${esc(quoteText)}</span>
          </div>
          <div class="thread-header-actions">
            ${deleteBtn}
            <button type="button" class="btn-secondary btn-sm" onclick="app.closeActiveThread()">退出分支</button>
          </div>
        </div>

        <div class="thread-messages">
          ${msgsHtml}
          ${loadingHtml}
        </div>

        <div class="thread-input-bar">
          <input
            id="thread-chat-input"
            name="thread_q_${ex.id}_${activeIdx}_${Date.now()}"
            type="text"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            class="text-input thread-chat-input"
            placeholder="围绕选中内容继续追问..."
            ${this.threadBusy ? "disabled" : ""}
            onkeydown="if(event.key==='Enter'){event.preventDefault();app.sendThreadFollowup(${ex.id}, ${activeIdx});}"
          />
          <button
            type="button"
            class="btn-primary thread-send-btn"
            ${this.threadBusy ? "disabled" : ""}
            onclick="app.sendThreadFollowup(${ex.id}, ${activeIdx})"
          >发送</button>
        </div>
      </aside>
    `;
  },

  renderExamStudySpace(ex, chapters, activeIdx, activeChap) {
    const chapterTabs = chapters.length
      ? chapters
          .map(
            (ch, idx) => `
              <button type="button" class="study-space-tab ${idx === activeIdx ? "active" : ""}" draggable="true" ondragstart="app.onStudyTabDragStart(event, ${ex.id}, ${idx})" ondragover="app.onStudyTabDragOver(event, ${ex.id}, ${idx})" ondragleave="app.onStudyTabDragLeave(event)" ondrop="app.onStudyTabDrop(event, ${ex.id}, ${idx})" ondragend="app.onStudyTabDragEnd(event)" onclick="app.onStudyTabClick(${ex.id}, ${idx}, this)">
                ${esc(ch.chapter)}
              </button>
            `
          )
          .join("")
      : `<div class="muted-placeholder">当前考试还没有可学习的章节</div>`;

    const formatPageRanges = (pages) => {
      const nums = [...new Set((pages || []).map((n) => Number(n)).filter((n) => Number.isFinite(n) && n > 0))].sort((a, b) => a - b);
      if (!nums.length) return "";
      const ranges = [];
      let start = nums[0];
      let prev = nums[0];
      for (let i = 1; i < nums.length; i++) {
        if (nums[i] === prev + 1) {
          prev = nums[i];
        } else {
          ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
          start = prev = nums[i];
        }
      }
      ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
      return `第 ${ranges.join("、")} 页`;
    };

    const hasAnalysis = Boolean(activeChap?.analysis_md);
    const renderAnalysisSources = (chapter) => {
      if (!chapter) return "";
      const sourceItems = [];
      const addSource = (label, title, href = "", subtitle = "", pages = []) => {
        const cleanTitle = String(title || "").trim();
        if (!cleanTitle || sourceItems.some((item) => item.title === cleanTitle)) return;
        sourceItems.push({ label, title: cleanTitle, href, subtitle, pages: Array.isArray(pages) ? pages : [] });
      };

      const persisted = Array.isArray(chapter.analysis_sources) ? chapter.analysis_sources : [];
      if (persisted.length) {
        persisted.forEach((source) => {
          const pages = formatPageRanges(source.pages);
          const subtitle = [source.subtitle, pages].filter(Boolean).join(" · ");
          addSource(source.label || (source.kind === "ppt" ? "PPT" : source.kind === "web" ? "网络参考" : "教材"), source.title, source.stored_path || "", subtitle, source.pages);
        });
      } else {
        const textbook = this.materials.find((m) => m.category === "textbook");
        if (textbook) addSource("教材", textbook.title, textbook.stored_path || "", `对应 ${chapter.chapter || "当前章节"}`);

        const preferredPpt = String(chapter.source_ppt || "").trim();
        if (preferredPpt) {
          const material = this.materials.find((m) => m.title === preferredPpt || m.filename === preferredPpt);
          addSource("PPT", preferredPpt, material?.stored_path || "", "考试范围课件");
        }
        (ex.matched_ppts || []).forEach((ppt) => {
          const material = this.materials.find((m) => Number(m.id) === Number(ppt.material_id));
          addSource("PPT", ppt.title || material?.title || "", ppt.stored_path || material?.stored_path || "", "考试范围课件");
        });
      }

      const sourceList = sourceItems.length
        ? sourceItems.map((item) => {
            const topRow = `<div class="analysis-source-row"><span class="analysis-source-kind">${esc(item.label)}</span><strong class="analysis-source-title">${esc(item.title)}</strong>${item.href ? `<span class="analysis-source-open">查看源文件 ↗</span>` : ""}</div>`;
            const metaRow = item.subtitle ? `<div class="analysis-source-meta">${esc(item.subtitle)}</div>` : "";
            return item.href
              ? `<a class="analysis-source-item analysis-source-link" href="${esc(item.href)}" target="_blank" rel="noopener">${topRow}${metaRow}</a>`
              : `<div class="analysis-source-item">${topRow}${metaRow}</div>`;
          }).join("")
        : `<div class="muted-placeholder">暂无已关联文件</div>`;
      return `
        <div class="analysis-sources">
          <div class="analysis-sources-head">
            <span class="analysis-sources-title">本章关联文件</span>
            <span class="analysis-sources-context">${esc(chapter.chapter || "当前章节")}</span>
          </div>
          <div class="analysis-source-list">${sourceList}</div>
        </div>
      `;
    };
    const content = activeChap
      ? `
          <div class="study-space-topic">${esc(activeChap.chapter)}</div>
          <div class="analysis-controls-row">
            <input
              id="style-prompt-${ex.id}"
              type="text"
              class="text-input analysis-prompt-input"
              aria-label="个性化讲解提示词"
              placeholder="输入个性化讲解提示词；留空则使用默认提示词"
              value="${esc(activeChap.style_prompt || "")}"
              onkeydown="if(event.key==='Enter'){event.preventDefault();app.runChapterAnalysis(${ex.id}, ${activeIdx});}"
            />
            <input
              id="import-md-input-${ex.id}"
              type="file"
              accept=".md,.markdown,.txt,.zip,text/markdown,text/plain,application/zip,application/x-zip-compressed"
              class="hidden"
              onchange="app.importChapterMarkdown(${ex.id}, ${activeIdx}, this)"
            />
            <button id="btn-import-md-${ex.id}" type="button" class="btn-secondary analysis-import-btn" onclick="app.triggerImportChapterMarkdown(${ex.id})" title="导入本地 Markdown (.md) 或包含 Markdown 与图片文件夹的 .zip 压缩包">导入 MD / ZIP</button>
            <button id="btn-analyze-${ex.id}" type="button" class="btn-primary analysis-run-btn" onclick="app.runChapterAnalysis(${ex.id}, ${activeIdx})">综合解析</button>
          </div>
          ${renderAnalysisSources(activeChap)}
          ${hasAnalysis ? `<div class="analysis-output-box md-content">${this.renderMarkdown(activeChap.analysis_md)}</div>` : ""}
        `
      : `<div class="study-space-empty">请先通过考试公告信息或考试 PPT 完成考试范围解析。</div>`;

    const activeThread = activeChap
      ? (activeChap.threads || []).find((t) => t.id === this.activeThreadId) || null
      : null;
    const isSplit = Boolean(activeThread || this.pendingThreadDraft);
    const drawerHtml = isSplit ? this.renderThreadDrawer(ex, activeIdx, activeThread) : "";

    const returnOrigin =
      this.reviewReturnOrigin &&
      this.reviewReturnOrigin.examId === ex.id &&
      this.reviewReturnOrigin.chapterIdx === activeIdx
        ? this.reviewReturnOrigin
        : null;
    const returnQuizBtnHtml = returnOrigin
      ? `<button type="button" class="study-jump-btn" onclick="app.returnToReviewedQuestion()">回到第 ${returnOrigin.qNumber} 题 →</button>`
      : "";

    return `
      <div class="study-space-page ${isSplit ? "thread-split-active" : ""}">
        <div class="study-space-topline">
          <button class="text-link" type="button" onclick="app.closeExamStudySpace()">← 返回</button>
          <span id="study-space-sticky-topic" class="study-space-sticky-topic">${esc(activeChap?.chapter || "")}</span>
          <div class="study-topline-right">
            ${returnQuizBtnHtml}
            <button type="button" class="study-jump-btn" onclick="app.jumpToCurrentTestSpace(${ex.id}, ${activeIdx})">进入测试空间 →</button>
            ${this.renderStudyFontControlHtml()}
          </div>
        </div>
        <h2 class="study-space-title">复习空间</h2>
        <div class="study-space-tabs">
          ${chapterTabs}
          <button type="button" class="study-space-tab-add" onclick="app.openAddStudyUnitModal(${ex.id})">+ 添加学习单元</button>
        </div>
        <div class="study-space-split-shell">
          <div class="study-space-content">${content}</div>
          ${drawerHtml}
        </div>
        <div class="study-theme-dock" data-theme-switcher>
          <div class="study-theme-menu">
            <button type="button" class="study-theme-menu-item ${this.themeMode === "light" ? "active" : ""}" data-theme-opt="light" title="白天" aria-label="白天" onclick="app.setTheme('light')">${SVG_THEME_ICONS.light}</button>
            <button type="button" class="study-theme-menu-item ${this.themeMode === "dark" ? "active" : ""}" data-theme-opt="dark" title="黑夜" aria-label="黑夜" onclick="app.setTheme('dark')">${SVG_THEME_ICONS.dark}</button>
            <button type="button" class="study-theme-menu-item ${this.themeMode === "paper" ? "active" : ""}" data-theme-opt="paper" title="纸质书" aria-label="纸质书" onclick="app.setTheme('paper')">${SVG_THEME_ICONS.paper}</button>
            <button type="button" class="study-theme-menu-item ${this.themeMode === "system" ? "active" : ""}" data-theme-opt="system" title="跟随系统" aria-label="跟随系统" onclick="app.setTheme('system')">${SVG_THEME_ICONS.system}</button>
          </div>
          <button type="button" class="study-theme-trigger" title="切换主题" aria-label="切换主题">
            <span data-theme-trigger-icon style="display:inline-flex;align-items:center;">${SVG_THEME_ICONS[this.themeMode] || SVG_THEME_ICONS.light}</span>
          </button>
        </div>
      </div>
    `;
  },

  isQuizQuestionCorrect(q, pickedRaw) {
    const picked = String(pickedRaw || "").trim();
    const correct = String(q?.answer || "").trim();
    const qtype = String(q?.type || "choice").toLowerCase();
    if (!picked) return false;
    if (qtype === "fill") {
      return picked.replace(/[\s$]+/g, "").toLowerCase() === correct.replace(/[\s$]+/g, "").toLowerCase();
    }
    if (qtype === "true_false") {
      return picked.toLowerCase() === correct.toLowerCase();
    }
    if (qtype === "multi_choice") {
      const pSet = [...new Set(picked.toUpperCase().split("").filter((c) => "ABCD".includes(c)))].sort().join("");
      const cSet = [...new Set(correct.toUpperCase().split("").filter((c) => "ABCD".includes(c)))].sort().join("");
      return Boolean(pSet && pSet === cSet);
    }
    return picked.toUpperCase().slice(0, 1) === correct.toUpperCase().slice(0, 1);
  },

  collectUnitWrongQuestions(chapter) {
    const items = [];
    const quizzes = chapter?.quizzes || [];
    quizzes.forEach((qz, qzIdx) => {
      if (!qz.submitted) return;
      const ansMap = qz.user_answers || {};
      (qz.questions || []).forEach((q, qIdx) => {
        const picked = String(ansMap[q.id] || "");
        if (!this.isQuizQuestionCorrect(q, picked)) {
          items.push({
            quizId: qz.id,
            quizLabel: `${qz.difficulty || "试题"} #${qzIdx + 1}`,
            qIndex: qIdx + 1,
            picked,
            q,
          });
        }
      });
    });
    return items;
  },

  toggleWrongBookMode() {
    this.wrongBookOpen = !this.wrongBookOpen;
    this.activeQuizId = null;
    this.activeThreadId = null;
    this.pendingThreadDraft = null;
    this.renderExamStudio();
  },

  renderExamTestSpace(ex, chapters, activeIdx) {
    const isWrongBook = Boolean(this.wrongBookOpen);
    const totalWrongAll = chapters.reduce((acc, ch) => acc + this.collectUnitWrongQuestions(ch).length, 0);

    const chapterTabs = chapters.length
      ? chapters
          .map((ch, idx) => {
            const wrongCnt = isWrongBook ? this.collectUnitWrongQuestions(ch).length : 0;
            const badge = isWrongBook && wrongCnt > 0 ? ` (${wrongCnt})` : "";
            return `
              <button type="button" class="study-space-tab ${idx === activeIdx ? "active" : ""}" draggable="true" ondragstart="app.onStudyTabDragStart(event, ${ex.id}, ${idx})" ondragover="app.onStudyTabDragOver(event, ${ex.id}, ${idx})" ondragleave="app.onStudyTabDragLeave(event)" ondrop="app.onStudyTabDrop(event, ${ex.id}, ${idx})" ondragend="app.onStudyTabDragEnd(event)" onclick="app.onStudyTabClick(${ex.id}, ${idx}, this)">
                ${esc(ch.chapter)}${badge}
              </button>
            `;
          })
          .join("")
      : `<div class="muted-placeholder">当前考试还没有可测试的章节</div>`;

    const activeChapter = chapters[activeIdx];
    const quizzes = activeChapter?.quizzes || [];
    const activeQuiz = !isWrongBook && this.activeQuizId ? quizzes.find((q) => q.id === this.activeQuizId) : null;

    let bodyHtml = "";
    if (!activeChapter) {
      bodyHtml = `<div class="test-space-placeholder">请先在复习空间添加或选择学习单元。</div>`;
    } else if (isWrongBook) {
      const wrongItems = this.collectUnitWrongQuestions(activeChapter);
      const fmtInlineQuizText = (txt) => {
        const mathTokens = [];
        const safe = esc(txt).replace(/\$([^$\n]+?)\$/g, (m) => {
          const i = mathTokens.length;
          mathTokens.push(m);
          return `WMATHTOK${i}END`;
        });
        let out = safe
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/`([^`]+)`/g, "<code>$1</code>");
        mathTokens.forEach((m, i) => {
          out = out.replace(`WMATHTOK${i}END`, () => m);
        });
        return out;
      };
      const fmtBi = (rawText) => {
        const s = String(rawText || "").trim();
        if (!s) return "";
        let parts = null;
        if (s.includes("\n")) {
          const lines = s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
          if (lines.length >= 2) parts = [lines[0], lines.slice(1).join(" ")];
        } else {
          const slashIdx = s.search(/\s+\/\s+(?=.*[\u4e00-\u9fff])/);
          if (slashIdx > 0) {
            const enPart = s.slice(0, slashIdx).trim();
            const zhPart = s.slice(slashIdx).replace(/^\s*\/\s*/, "").trim();
            if (enPart && zhPart) parts = [enPart, zhPart];
          }
        }
        if (parts) {
          return `<span class="bilingual-block"><span class="bilingual-en">${fmtInlineQuizText(parts[0])}</span><span class="bilingual-zh">${fmtInlineQuizText(parts[1])}</span></span>`;
        }
        return fmtInlineQuizText(s);
      };

      if (!wrongItems.length) {
        bodyHtml = `<div class="test-space-placeholder">当前学习单元暂无错题（提交试题批改后，答错的题目会自动收录到这里）。</div>`;
      } else {
        const typeOrder = { choice: 0, multi_choice: 0, fill: 1, true_false: 2 };
        const sortedWrong = [...wrongItems].sort((a, b) => {
          const ta = typeOrder[String(a.q.type || "choice").toLowerCase()] ?? 0;
          const tb = typeOrder[String(b.q.type || "choice").toLowerCase()] ?? 0;
          return ta - tb;
        });
        const romanNums = ["I", "II", "III", "IV"];
        const sectionNames = { choice: "选择题", fill: "填空题", true_false: "判断题" };
        let lastSec = null;
        let secCount = 0;

        const qCards = sortedWrong
          .map((item, idx) => {
            const q = item.q;
            const qtype = String(q.type || "choice").toLowerCase();
            const secKey = qtype === "multi_choice" ? "choice" : (sectionNames[qtype] ? qtype : "choice");
            let sectionHeaderHtml = "";
            if (secKey !== lastSec) {
              lastSec = secKey;
              const roman = romanNums[secCount] || String(secCount + 1);
              secCount += 1;
              sectionHeaderHtml = `<div class="quiz-section-heading">${roman}. ${sectionNames[secKey] || "选择题"}</div>`;
            }

            const correct = String(q.answer || "").trim();
            const picked = item.picked;
            const reviewLabel = q.topic ? String(q.topic).trim() : "针对复习";

            const sanitizedStem = String(q.stem || "").replace(/\$([^$\n]+?)\$/g, (full, inner) => {
              const m = inner.match(/^([\s\S]*?)(_{2,}|＿{2,})([\s\S]*)$/);
              if (!m) return full;
              const [, pre, blank, post] = m;
              return `${pre.trim() ? `$${pre}$` : ""}${blank}${post.trim() ? `$${post}$` : ""}`;
            });
            let stemHtml = fmtBi(sanitizedStem);
            let answerAreaHtml = "";

            if (qtype === "fill") {
              const inlineInp = `<input type="text" class="quiz-inline-fill opt-wrong" value="${esc(picked)}" disabled />`;
              if (/_{2,}|＿{2,}/.test(stemHtml)) {
                stemHtml = stemHtml.replace(/_{2,}|＿{2,}/, inlineInp);
              } else {
                stemHtml = `${stemHtml} ${inlineInp}`;
              }
            } else if (qtype === "choice" || qtype === "multi_choice") {
              const isMulti = qtype === "multi_choice";
              const pSet = new Set(picked.toUpperCase().split("").filter((c) => "ABCD".includes(c)));
              const cSet = new Set(correct.toUpperCase().split("").filter((c) => "ABCD".includes(c)));
              answerAreaHtml = `<div class="quiz-opt-list">${(q.options || [])
                .map((optText, oIdx) => {
                  const letter = ["A", "B", "C", "D"][oIdx] || String(oIdx + 1);
                  const checked = pSet.has(letter);
                  let cls = "quiz-opt-row";
                  if (cSet.has(letter)) cls += " opt-correct";
                  else if (checked) cls += " opt-wrong";
                  return `
                    <div class="${cls}" style="cursor:default;">
                      <input type="${isMulti ? "checkbox" : "radio"}" class="quiz-opt-input" ${checked ? "checked" : ""} disabled />
                      <span>${fmtBi(optText)}</span>
                    </div>
                  `;
                })
                .join("")}</div>`;
            } else if (qtype === "true_false") {
              const tfOpts = [
                { val: "True", label: "True\n正确" },
                { val: "False", label: "False\n错误" },
              ];
              answerAreaHtml = `<div class="quiz-tf-row">${tfOpts
                .map((o) => {
                  const checked = o.val.toLowerCase() === picked.toLowerCase();
                  let cls = "quiz-opt-row";
                  if (o.val.toLowerCase() === correct.toLowerCase()) cls += " opt-correct";
                  else if (checked) cls += " opt-wrong";
                  return `
                    <div class="${cls}" style="cursor:default;">
                      <input type="radio" class="quiz-opt-input" ${checked ? "checked" : ""} disabled />
                      <span>${fmtBi(o.label)}</span>
                    </div>
                  `;
                })
                .join("")}</div>`;
            }

            const multiBadge = qtype === "multi_choice" ? `<span class="quiz-q-type-tag">多选</span>` : "";
            return `
              ${sectionHeaderHtml}
              <div class="quiz-question-card" data-wrong-key="${esc(item.quizId)}::${esc(q.id)}">
                <div class="quiz-q-top-bar">
                  <span class="wrong-q-meta">${esc(item.quizLabel)}</span>
                  <button type="button" class="quiz-review-btn" title="点击跳转复习空间针对复习" onclick="app.reviewWrongQuestionInStudySpace(${ex.id}, ${activeIdx}, '${esc(item.quizId)}', '${esc(q.id)}', ${idx + 1})">${esc(reviewLabel)}</button>
                </div>
                <div class="quiz-q-stem">${multiBadge}${idx + 1}. ${stemHtml}</div>
                ${answerAreaHtml}
                <div class="quiz-explanation"><strong>正确答案：${esc(correct)}</strong><br/>${fmtBi(q.explanation || "")}</div>
              </div>
            `;
          })
          .join("");

        bodyHtml = `
          <div class="wrong-book-head">
            <span class="quiz-runner-meta">本单元共收录 ${wrongItems.length} 道错题</span>
          </div>
          <div class="analysis-output-box quiz-annotatable-box">
            <div class="quiz-question-list">${qCards}</div>
          </div>
        `;
      }
    } else if (activeQuiz) {
      const qs = activeQuiz.questions || [];
      const draftAns = this.quizDraftAnswers?.[activeQuiz.id] || activeQuiz.user_answers || {};
      const submitted = Boolean(activeQuiz.submitted);
      const typeLabels = { choice: "单选题", multi_choice: "多选题", fill: "填空题", true_false: "判断题" };

      const fmtInlineQuizText = (txt) => {
        const mathTokens = [];
        const safe = esc(txt).replace(/\$([^$\n]+?)\$/g, (m) => {
          const idx = mathTokens.length;
          mathTokens.push(m);
          return `QMATHTOK${idx}END`;
        });
        let out = safe
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/`([^`]+)`/g, "<code>$1</code>");
        mathTokens.forEach((m, idx) => {
          out = out.replace(`QMATHTOK${idx}END`, () => m);
        });
        return out;
      };

      const formatBilingual = (rawText) => {
        const s = String(rawText || "").trim();
        if (!s) return "";
        // Split on explicit newline or " / " before Chinese characters (handles existing & new bilingual quizzes)
        let parts = null;
        if (s.includes("\n")) {
          const lines = s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
          if (lines.length >= 2) parts = [lines[0], lines.slice(1).join(" ")];
        } else {
          const slashIdx = s.search(/\s+\/\s+(?=.*[\u4e00-\u9fff])/);
          if (slashIdx > 0) {
            const enPart = s.slice(0, slashIdx).trim();
            const zhPart = s.slice(slashIdx).replace(/^\s*\/\s*/, "").trim();
            if (enPart && zhPart) parts = [enPart, zhPart];
          }
        }
        if (parts) {
          return `<span class="bilingual-block"><span class="bilingual-en">${fmtInlineQuizText(parts[0])}</span><span class="bilingual-zh">${fmtInlineQuizText(parts[1])}</span></span>`;
        }
        return fmtInlineQuizText(s);
      };

      const romanNums = ["I", "II", "III", "IV"];
      const sectionNames = { choice: "选择题", fill: "填空题", true_false: "判断题" };
      let lastSectionKey = "";
      let sectionCount = 0;

      const qCards = qs
        .map((q, qIdx) => {
          const qtype = String(q.type || "choice").toLowerCase();
          const secKey = qtype === "multi_choice" ? "choice" : (sectionNames[qtype] ? qtype : "choice");
          let sectionHeaderHtml = "";
          if (secKey !== lastSectionKey) {
            lastSectionKey = secKey;
            const roman = romanNums[sectionCount] || String(sectionCount + 1);
            sectionCount += 1;
            sectionHeaderHtml = `<div class="quiz-section-heading">${roman}. ${sectionNames[secKey] || "选择题"}</div>`;
          }
          const picked = String(draftAns[q.id] || "");
          const correct = String(q.answer || "").trim();
          let answerAreaHtml = "";
          let isRight = false;

          // Scan real $...$ spans strictly left-to-right so closing/opening $ never mis-pair;
          // only split a math span if it actually wraps a blank like $O(____)$
          const sanitizedStem = String(q.stem || "").replace(/\$([^$\n]+?)\$/g, (full, inner) => {
            const m = inner.match(/^([\s\S]*?)(_{2,}|＿{2,})([\s\S]*)$/);
            if (!m) return full;
            const [, pre, blank, post] = m;
            return `${pre.trim() ? `$${pre}$` : ""}${blank}${post.trim() ? `$${post}$` : ""}`;
          });
          let stemHtml = formatBilingual(sanitizedStem);
          if (qtype === "fill") {
            const normU = picked.replace(/[\s$]+/g, "").toLowerCase();
            const normC = correct.replace(/[\s$]+/g, "").toLowerCase();
            isRight = Boolean(normU && normU === normC);
            const inpCls = submitted
              ? `quiz-inline-fill ${isRight ? "opt-correct" : "opt-wrong"}`
              : "quiz-inline-fill";
            const inlineInp = `<input type="text" class="${inpCls}" value="${esc(picked)}" ${submitted ? "disabled" : ""} oninput="app.setQuizFillAnswer('${esc(activeQuiz.id)}', '${esc(q.id)}', this.value)" />`;
            if (/_{2,}|＿{2,}/.test(stemHtml)) {
              stemHtml = stemHtml.replace(/_{2,}|＿{2,}/, inlineInp);
            } else {
              stemHtml = `${stemHtml} ${inlineInp}`;
            }
            answerAreaHtml = "";
          } else if (qtype === "true_false") {
            isRight = Boolean(picked && picked.toLowerCase() === correct.toLowerCase());
            const tfOpts = [
              { val: "True", label: "True\n正确" },
              { val: "False", label: "False\n错误" },
            ];
            answerAreaHtml = `<div class="quiz-tf-row">${tfOpts
              .map((o) => {
                const checked = o.val.toLowerCase() === picked.toLowerCase();
                let cls = "quiz-opt-row";
                if (submitted) {
                  if (o.val.toLowerCase() === correct.toLowerCase()) cls += " opt-correct";
                  else if (checked && !isRight) cls += " opt-wrong";
                } else if (checked) {
                  cls += " selected";
                }
                return `
                  <div class="${cls}" onclick="${submitted ? "" : `app.onQuizOptionClick(event, '${esc(activeQuiz.id)}', '${esc(q.id)}', '${o.val}', false)`}">
                    <input type="radio" class="quiz-opt-input" name="qz-${esc(activeQuiz.id)}-${esc(q.id)}" ${checked ? "checked" : ""} ${submitted ? "disabled" : ""} />
                    <span>${formatBilingual(o.label)}</span>
                  </div>
                `;
              })
              .join("")}</div>`;
          } else if (qtype === "multi_choice") {
            const pickedSet = new Set(picked.toUpperCase().split("").filter((c) => "ABCD".includes(c)));
            const correctSet = new Set(correct.toUpperCase().split("").filter((c) => "ABCD".includes(c)));
            const normP = [...pickedSet].sort().join("");
            const normC = [...correctSet].sort().join("");
            isRight = Boolean(normP && normP === normC);
            answerAreaHtml = `<div class="quiz-opt-list">${(q.options || [])
              .map((optText, oIdx) => {
                const letter = ["A", "B", "C", "D"][oIdx] || String(oIdx + 1);
                const checked = pickedSet.has(letter);
                let cls = "quiz-opt-row";
                if (submitted) {
                  if (correctSet.has(letter)) cls += " opt-correct";
                  else if (checked) cls += " opt-wrong";
                } else if (checked) {
                  cls += " selected";
                }
                return `
                  <div class="${cls}" onclick="${submitted ? "" : `app.onQuizOptionClick(event, '${esc(activeQuiz.id)}', '${esc(q.id)}', '${letter}', true)`}">
                    <input type="checkbox" class="quiz-opt-input" ${checked ? "checked" : ""} ${submitted ? "disabled" : ""} />
                    <span>${formatBilingual(optText)}</span>
                  </div>
                `;
              })
              .join("")}</div>`;
          } else {
            const cLetter = correct.toUpperCase().slice(0, 1) || "A";
            isRight = Boolean(picked && picked.toUpperCase().slice(0, 1) === cLetter);
            answerAreaHtml = `<div class="quiz-opt-list">${(q.options || [])
              .map((optText, oIdx) => {
                const letter = ["A", "B", "C", "D"][oIdx] || String(oIdx + 1);
                const checked = letter === picked.toUpperCase().slice(0, 1);
                let cls = "quiz-opt-row";
                if (submitted) {
                  if (letter === cLetter) cls += " opt-correct";
                  else if (checked && !isRight) cls += " opt-wrong";
                } else if (checked) {
                  cls += " selected";
                }
                return `
                  <div class="${cls}" onclick="${submitted ? "" : `app.onQuizOptionClick(event, '${esc(activeQuiz.id)}', '${esc(q.id)}', '${letter}', false)`}">
                    <input type="radio" class="quiz-opt-input" name="qz-${esc(activeQuiz.id)}-${esc(q.id)}" ${checked ? "checked" : ""} ${submitted ? "disabled" : ""} />
                    <span>${formatBilingual(optText)}</span>
                  </div>
                `;
              })
              .join("")}</div>`;
          }

          const reviewLabel = q.topic ? String(q.topic).trim() : "针对复习";
          const expHtml = submitted
            ? `<div class="quiz-explanation"><strong>正确答案：${esc(correct)}</strong><br/>${formatBilingual(q.explanation || "")}</div>`
            : "";
          const multiBadge = qtype === "multi_choice" ? `<span class="quiz-q-type-tag">多选</span>` : "";
          return `
            ${sectionHeaderHtml}
            <div class="quiz-question-card" data-quiz-qid="${esc(q.id)}">
              <div class="quiz-q-top-bar">
                <button type="button" class="quiz-review-btn" title="点击跳转复习空间针对复习" onclick="app.reviewQuestionInStudySpace(${ex.id}, ${activeIdx}, '${esc(q.id)}', ${qIdx + 1})">${esc(reviewLabel)}</button>
              </div>
              <div class="quiz-q-stem">${multiBadge}${qIdx + 1}. ${stemHtml}</div>
              ${answerAreaHtml}
              ${expHtml}
            </div>
          `;
        })
        .join("");

      bodyHtml = `
        <div class="quiz-runner-head">
          <button type="button" class="text-link" onclick="app.closeQuizDetail()">← 返回试题列表</button>
          <div class="quiz-runner-meta">${esc(activeQuiz.difficulty)} · ${esc(activeQuiz.language)} · 共 ${qs.length} 题${submitted ? ` · 得分 ${activeQuiz.score}/${qs.length}` : ""}</div>
        </div>
        <div class="analysis-output-box quiz-annotatable-box">
          <div class="quiz-question-list">${qCards}</div>
        </div>
      `;
    } else {
      const cardsHtml = quizzes
        .map((qz, qIdx) => {
          const qsList = qz.questions || [];
          const total = qsList.length || qz.count || 0;
          const cntSingle = qsList.filter((q) => (q.type || "choice") === "choice").length;
          const cntMulti = qsList.filter((q) => q.type === "multi_choice").length;
          const cntFill = qsList.filter((q) => q.type === "fill").length;
          const cntTf = qsList.filter((q) => q.type === "true_false").length;
          const distParts = [];
          if (cntSingle) distParts.push(`单选 ${cntSingle}`);
          if (cntMulti) distParts.push(`多选 ${cntMulti}`);
          if (cntFill) distParts.push(`填空 ${cntFill}`);
          if (cntTf) distParts.push(`判断 ${cntTf}`);
          const distText = distParts.join(" · ");

          const rightNum = Number(qz.score || 0);
          const wrongNum = Math.max(0, total - rightNum);
          const accPct = total > 0 ? Math.round((rightNum / total) * 100) : 0;
          const statusText = qz.submitted
            ? `对 ${rightNum} / 错 ${wrongNum} · 正确率 ${accPct}%`
            : "未作答";

          return `
            <div class="quiz-card" onclick="app.openQuizDetail('${esc(qz.id)}')">
              <div>
                <div class="quiz-card-top">
                  <span class="quiz-diff-badge">${esc(qz.difficulty)} #${qIdx + 1}</span>
                  <button type="button" class="danger-link" style="font-size:12px;" onclick="event.stopPropagation();app.deleteQuizItem(${ex.id}, '${esc(qz.id)}')">删除</button>
                </div>
                <div class="quiz-card-meta">${esc(qz.language)} · 共 ${total} 题</div>
                ${distText ? `<div class="quiz-card-dist">${esc(distText)}</div>` : ""}
              </div>
              <div class="quiz-card-foot ${qz.submitted ? "scored" : ""}">
                <span>${statusText}</span>
              </div>
            </div>
          `;
        })
        .join("");
      bodyHtml = `
        <div class="quiz-card-grid">
          ${cardsHtml}
          <button type="button" class="quiz-add-card" onclick="app.openCreateQuizModal(${ex.id}, ${activeIdx})">+ 添加试题</button>
        </div>
      `;
    }

    const activeThread = activeQuiz
      ? (activeQuiz.threads || []).find((t) => t.id === this.activeThreadId) || null
      : null;
    const isSplit = Boolean(activeQuiz && (activeThread || this.pendingThreadDraft));
    const drawerHtml = isSplit ? this.renderThreadDrawer(ex, activeIdx, activeThread) : "";

    let quizMapHtml = "";
    if (activeQuiz && (activeQuiz.questions || []).length) {
      const draftAns = this.quizDraftAnswers?.[activeQuiz.id] || activeQuiz.user_answers || {};
      const submitted = Boolean(activeQuiz.submitted);
      const cells = (activeQuiz.questions || [])
        .map((q, idx) => {
          const picked = String(draftAns[q.id] || "").trim();
          let stateCls = "";
          if (submitted) {
            const qtype = String(q.type || "choice").toLowerCase();
            const correct = String(q.answer || "").trim();
            let ok = false;
            if (qtype === "fill") {
              ok = Boolean(picked && picked.replace(/[\s$]+/g, "").toLowerCase() === correct.replace(/[\s$]+/g, "").toLowerCase());
            } else if (qtype === "true_false") {
              ok = Boolean(picked && picked.toLowerCase() === correct.toLowerCase());
            } else if (qtype === "multi_choice") {
              const pSet = [...new Set(picked.toUpperCase().split("").filter((c) => "ABCD".includes(c)))].sort().join("");
              const cSet = [...new Set(correct.toUpperCase().split("").filter((c) => "ABCD".includes(c)))].sort().join("");
              ok = Boolean(pSet && pSet === cSet);
            } else {
              ok = Boolean(picked && picked.toUpperCase().slice(0, 1) === correct.toUpperCase().slice(0, 1));
            }
            stateCls = ok ? "correct" : "wrong";
          } else if (picked) {
            stateCls = "answered";
          }
          return `<button type="button" class="quiz-map-cell ${stateCls}" data-map-qid="${esc(q.id)}" title="第 ${idx + 1} 题" onclick="app.jumpToQuizQuestion('${esc(q.id)}')">${idx + 1}</button>`;
        })
        .join("");
      const totalQ = (activeQuiz.questions || []).length;
      const mapFooterText = submitted
        ? `得分 ${activeQuiz.score} / ${totalQ}`
        : `已作答 ${Object.keys(draftAns).length} / ${totalQ} 题`;
      const mapActionBtn = submitted
        ? `<button type="button" class="btn-secondary quiz-map-submit-btn" onclick="app.resetActiveQuiz(${ex.id}, '${esc(activeQuiz.id)}')">重新作答</button>`
        : `<button type="button" class="btn-primary quiz-map-submit-btn" onclick="app.submitActiveQuiz(${ex.id}, '${esc(activeQuiz.id)}')">提交批改</button>`;
      quizMapHtml = `
        <div class="quiz-map-dock" aria-label="题目地图">
          <div class="quiz-map-grid">${cells}</div>
          <div id="quiz-map-progress" class="quiz-map-progress" data-total="${totalQ}">${mapFooterText}</div>
          ${mapActionBtn}
        </div>
      `;
    }

    return `
      <div class="study-space-page test-space-page ${isSplit ? "thread-split-active" : ""}">
        <div class="study-space-topline">
          <button class="text-link" type="button" onclick="app.closeExamStudySpace()">← 返回</button>
          <span class="study-space-sticky-topic visible">${esc(activeChapter?.chapter || "")}</span>
          <div class="study-topline-right">
            <button type="button" class="study-jump-btn" onclick="app.jumpToCurrentStudySpace(${ex.id}, ${activeIdx})">← 回到复习空间</button>
            ${this.renderStudyFontControlHtml()}
          </div>
        </div>
        <div class="test-space-title-row">
          <h2 class="study-space-title">${isWrongBook ? "错题集" : "测试空间"}</h2>
          <button type="button" class="wrong-book-btn ${isWrongBook ? "active" : ""}" onclick="app.toggleWrongBookMode()">
            ${isWrongBook ? "← 返回测试空间" : `错题集${totalWrongAll > 0 ? ` (${totalWrongAll})` : ""}`}
          </button>
        </div>
        <div class="study-space-tabs">
          ${chapterTabs}
          ${isWrongBook ? "" : `<button type="button" class="study-space-tab-add" onclick="app.openAddStudyUnitModal(${ex.id})">+ 添加学习单元</button>`}
        </div>
        <div class="study-space-split-shell">
          <div class="study-space-content test-space-content">
            <div class="study-space-topic">${esc(activeChapter?.chapter || "章节测试")}</div>
            ${bodyHtml}
          </div>
          ${drawerHtml}
        </div>
        <div class="study-theme-dock" data-theme-switcher>
          <div class="study-theme-menu">
            <button type="button" class="study-theme-menu-item ${this.themeMode === "light" ? "active" : ""}" data-theme-opt="light" title="白天" aria-label="白天" onclick="app.setTheme('light')">${SVG_THEME_ICONS.light}</button>
            <button type="button" class="study-theme-menu-item ${this.themeMode === "dark" ? "active" : ""}" data-theme-opt="dark" title="黑夜" aria-label="黑夜" onclick="app.setTheme('dark')">${SVG_THEME_ICONS.dark}</button>
            <button type="button" class="study-theme-menu-item ${this.themeMode === "paper" ? "active" : ""}" data-theme-opt="paper" title="纸质书" aria-label="纸质书" onclick="app.setTheme('paper')">${SVG_THEME_ICONS.paper}</button>
            <button type="button" class="study-theme-menu-item ${this.themeMode === "system" ? "active" : ""}" data-theme-opt="system" title="跟随系统" aria-label="跟随系统" onclick="app.setTheme('system')">${SVG_THEME_ICONS.system}</button>
          </div>
          <button type="button" class="study-theme-trigger" title="切换主题" aria-label="切换主题">
            <span data-theme-trigger-icon style="display:inline-flex;align-items:center;">${SVG_THEME_ICONS[this.themeMode] || SVG_THEME_ICONS.light}</span>
          </button>
        </div>
        ${quizMapHtml}
      </div>
    `;
  },

  openExamDetail(examId) {
    this.selectedExamId = examId;
    this.examStudySpaceOpen = false;
    this.examTestSpaceOpen = false;
    document.body.classList.remove("study-space-open");
    this.renderExamStudio();
  },

  openExamStudySpace(examId) {
    this.selectedExamId = examId;
    this.examStudySpaceOpen = true;
    this.examTestSpaceOpen = false;
    document.body.classList.add("study-space-open");
    this.renderExamStudio();
  },

  openExamTestSpace(examId) {
    this.selectedExamId = examId;
    this.examStudySpaceOpen = false;
    this.examTestSpaceOpen = true;
    document.body.classList.add("study-space-open");
    this.renderExamStudio();
  },

  jumpToCurrentTestSpace(examId, chapterIdx) {
    this.selectedChapterByExam[examId] = chapterIdx;
    this.activeThreadId = null;
    this.pendingThreadDraft = null;
    this.hideSelectionPopover();
    this.hideMarkActionPopover();
    this.openExamTestSpace(examId);
  },

  jumpToCurrentStudySpace(examId, chapterIdx) {
    this.selectedChapterByExam[examId] = chapterIdx;
    this.activeThreadId = null;
    this.pendingThreadDraft = null;
    this.openExamStudySpace(examId);
  },

  reviewWrongQuestionInStudySpace(examId, chapterIdx, quizId, qId, qNumber = 1) {
    const ex = this.exams.find((e) => e.id === examId);
    const ch = ex?.textbook_chapters?.[chapterIdx];
    const qz = (ch?.quizzes || []).find((x) => x.id === quizId);
    const q = (qz?.questions || []).find((x) => x.id === qId);
    if (!q) return;
    this.reviewReturnOrigin = {
      examId,
      chapterIdx,
      quizId,
      qId: q.id,
      qNumber,
      fromWrongBook: true,
    };
    if (!ch?.analysis_md) {
      this.toast("当前单元尚未生成综合解析，已跳转到复习空间");
      this.jumpToCurrentStudySpace(examId, chapterIdx);
      return;
    }
    this.pendingReviewTarget = {
      source_quote: String(q.source_quote || "").trim(),
      topic: String(q.topic || "").trim(),
      stem: String(q.stem || "").trim(),
      explanation: String(q.explanation || "").trim(),
    };
    this.jumpToCurrentStudySpace(examId, chapterIdx);
  },

  reviewQuestionInStudySpace(examId, chapterIdx, qId, qNumber = 1) {
    const ex = this.exams.find((e) => e.id === examId);
    const ch = ex?.textbook_chapters?.[chapterIdx];
    const qz = (ch?.quizzes || []).find((x) => x.id === this.activeQuizId);
    const q = (qz?.questions || []).find((x) => x.id === qId);
    if (!q) return;
    this.reviewReturnOrigin = {
      examId,
      chapterIdx,
      quizId: this.activeQuizId,
      qId: q.id,
      qNumber,
    };
    if (!ch?.analysis_md) {
      this.toast("当前单元尚未生成综合解析，已跳转到复习空间");
      this.jumpToCurrentStudySpace(examId, chapterIdx);
      return;
    }
    this.pendingReviewTarget = {
      source_quote: String(q.source_quote || "").trim(),
      topic: String(q.topic || "").trim(),
      stem: String(q.stem || "").trim(),
      explanation: String(q.explanation || "").trim(),
    };
    this.jumpToCurrentStudySpace(examId, chapterIdx);
  },

  returnToReviewedQuestion() {
    const origin = this.reviewReturnOrigin;
    if (!origin) return;
    this.reviewReturnOrigin = null;
    this.selectedChapterByExam[origin.examId] = origin.chapterIdx;
    if (origin.fromWrongBook) {
      this.wrongBookOpen = true;
      this.activeQuizId = null;
      this.pendingReturnWrongKey = `${origin.quizId}::${origin.qId}`;
    } else {
      this.wrongBookOpen = false;
      this.activeQuizId = origin.quizId;
      this.pendingReturnQuestionId = origin.qId;
    }
    this.activeThreadId = null;
    this.pendingThreadDraft = null;
    this.openExamTestSpace(origin.examId);
  },

  locateAndFlashReviewTarget(analysisEl, target) {
    if (!analysisEl || !target) return;
    const blocks = Array.from(analysisEl.querySelectorAll("p, li, tr, h2, h3, h4, pre"));
    if (!blocks.length) return;

    const norm = (s) => String(s || "").replace(/[\s$()（）【】[\].,，。：:；;？?！!'"`~—\-]+/g, "").toLowerCase();
    const quoteNorm = norm(target.source_quote);
    const topicNorm = norm(target.topic);

    let bestEl = null;
    let bestScore = 0;

    // 1. Direct match on source_quote (highest precision)
    if (quoteNorm.length >= 4) {
      for (const el of blocks) {
        const txt = norm(el.textContent);
        if (txt.includes(quoteNorm)) {
          bestEl = el;
          bestScore = 1000;
          break;
        }
      }
    }

    // 2. Direct match on topic or weighted token overlap across topic + stem
    if (!bestEl) {
      const extractTerms = (s) => {
        const cleaned = String(s || "").toLowerCase();
        const terms = new Set();
        const enMatches = cleaned.match(/[a-z][a-z0-9_-]{1,}/g) || [];
        enMatches.forEach((w) => {
          if (!["the", "and", "for", "with", "that", "this", "from", "are", "was", "not", "true", "false"].includes(w)) {
            terms.add(w);
          }
        });
        const zhSeqs = cleaned.match(/[\u4e00-\u9fff]{2,}/g) || [];
        zhSeqs.forEach((seq) => {
          for (let i = 0; i < seq.length - 1; i++) {
            terms.add(seq.slice(i, i + 2));
          }
        });
        return terms;
      };

      const topicTerms = extractTerms(target.topic);
      const stemTerms = extractTerms(`${target.stem} ${target.source_quote}`);

      for (const el of blocks) {
        const rawTxt = (el.textContent || "").trim();
        if (rawTxt.length < 3) continue;
        const elNorm = norm(rawTxt);
        let score = 0;
        if (topicNorm.length >= 2 && elNorm.includes(topicNorm)) score += 30;
        const elLower = rawTxt.toLowerCase();
        topicTerms.forEach((t) => {
          if (elLower.includes(t)) score += 5;
        });
        stemTerms.forEach((t) => {
          if (elLower.includes(t)) score += 2;
        });
        // Prefer concrete paragraphs/table rows/list items slightly over bare short headings ONLY when content matched
        if (score > 0 && el.matches("p, li, tr")) score += 0.5;
        if (score > bestScore) {
          bestScore = score;
          bestEl = el;
        }
      }
    }

    if (bestEl) {
      const centerNow = () => this.scrollMarkToCenter(bestEl);
      centerNow();
      // Re-center if any inline PPT image above finishes loading and shifts vertical layout
      analysisEl.querySelectorAll("img").forEach((img) => {
        if (!img.complete) {
          img.addEventListener("load", centerNow, { once: true });
        }
      });
      setTimeout(centerNow, 120);
      bestEl.classList.remove("review-flash-3x");
      void bestEl.offsetWidth;
      bestEl.classList.add("review-flash-3x");
      setTimeout(() => bestEl.classList.remove("review-flash-3x"), 1250);
      return true;
    }
    this.toast("Opened study unit, but no matching explanation paragraph was found in the current study guide.");
    return false;
  },

  closeExamStudySpace() {
    this.examStudySpaceOpen = false;
    this.examTestSpaceOpen = false;
    this.activeThreadId = null;
    this.pendingThreadDraft = null;
    this.hideSelectionPopover();
    document.body.classList.remove("study-space-open");
    this.renderExamStudio();
  },

  backToExamLobby() {
    this.selectedExamId = null;
    this.examStudySpaceOpen = false;
    this.examTestSpaceOpen = false;
    this.activeThreadId = null;
    this.pendingThreadDraft = null;
    this.hideSelectionPopover();
    document.body.classList.remove("study-space-open");
    this.renderExamStudio();
  },

  onStudyTabDragStart(e, examId, chapterIdx) {
    this.draggingStudyTab = { examId, fromIdx: chapterIdx };
    this.hideTabDeletePopover();
    e.dataTransfer.effectAllowed = "move";
    try {
      e.dataTransfer.setData("text/plain", String(chapterIdx));
    } catch {}
    e.currentTarget.classList.add("is-dragging");
  },

  onStudyTabDragOver(e, examId, targetIdx) {
    if (!this.draggingStudyTab || this.draggingStudyTab.examId !== examId || this.draggingStudyTab.fromIdx === targetIdx) {
      return;
    }
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    e.currentTarget.classList.add("drag-target-over");
  },

  onStudyTabDragLeave(e) {
    e.currentTarget.classList.remove("drag-target-over");
  },

  async onStudyTabDrop(e, examId, toIdx) {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-target-over");
    const drag = this.draggingStudyTab;
    this.draggingStudyTab = null;
    if (!drag || drag.examId !== examId || drag.fromIdx === toIdx) return;

    const ex = this.exams.find((item) => item.id === examId);
    if (!ex || !Array.isArray(ex.textbook_chapters)) return;
    const fromIdx = drag.fromIdx;
    const activeIdx = this.selectedChapterByExam[examId] ?? 0;

    // Reorder locally for instant feedback
    const [moved] = ex.textbook_chapters.splice(fromIdx, 1);
    ex.textbook_chapters.splice(toIdx, 0, moved);

    // Keep active tab tracking the same study unit
    let nextActive = activeIdx;
    if (activeIdx === fromIdx) {
      nextActive = toIdx;
    } else if (fromIdx < activeIdx && toIdx >= activeIdx) {
      nextActive = activeIdx - 1;
    } else if (fromIdx > activeIdx && toIdx <= activeIdx) {
      nextActive = activeIdx + 1;
    }
    this.selectedChapterByExam[examId] = nextActive;
    this.renderExamStudio();

    try {
      const res = await this.api(
        `/api/exams/${examId}/chapters/reorder`,
        "PUT",
        { from_index: fromIdx, to_index: toIdx },
        { silent: true }
      );
      if (res?.exam) {
        const idxInList = this.exams.findIndex((item) => item.id === examId);
        if (idxInList >= 0) this.exams[idxInList] = res.exam;
      }
    } catch (err) {
      this.toast(err.message);
    }
  },

  onStudyTabDragEnd(e) {
    this.draggingStudyTab = null;
    e.currentTarget.classList.remove("is-dragging");
    document.querySelectorAll(".study-space-tab.drag-target-over").forEach((el) => el.classList.remove("drag-target-over"));
  },

  onStudyTabClick(examId, chapterIdx, btnEl) {
    const currentIdx = this.selectedChapterByExam[examId] ?? 0;
    if (currentIdx === chapterIdx) {
      // Second click on already-active tab: toggle floating delete pill above the tab
      const pop = document.getElementById("tab-delete-popover");
      if (
        pop &&
        !pop.classList.contains("hidden") &&
        this.pendingDeleteTab?.examId === examId &&
        this.pendingDeleteTab?.chapterIdx === chapterIdx
      ) {
        this.hideTabDeletePopover();
        return;
      }
      this.pendingDeleteTab = { examId, chapterIdx };
      if (pop && btnEl) {
        const rect = btnEl.getBoundingClientRect();
        pop.style.left = `${rect.left + rect.width / 2}px`;
        pop.style.top = `${Math.max(rect.top - 6, 40)}px`;
        pop.classList.remove("hidden");
      }
      return;
    }
    this.hideTabDeletePopover();
    this.selectExamChapter(examId, chapterIdx);
  },

  hideTabDeletePopover() {
    this.pendingDeleteTab = null;
    const pop = document.getElementById("tab-delete-popover");
    if (pop) pop.classList.add("hidden");
  },

  async confirmDeleteStudyTab() {
    const info = this.pendingDeleteTab;
    this.hideTabDeletePopover();
    if (!info) return;
    try {
      const res = await this.api(`/api/exams/${info.examId}/chapters/${info.chapterIdx}`, "DELETE");
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      const newLen = (res.exam.textbook_chapters || []).length;
      this.selectedChapterByExam[info.examId] = Math.max(0, Math.min(info.chapterIdx, newLen - 1));
      this.activeThreadId = null;
      this.pendingThreadDraft = null;
      this.renderExamStudio();
      this.toast("已删除该学习单元");
    } catch (err) {
      this.toast(err.message);
    }
  },

  selectExamChapter(examId, chapterIdx) {
    this.selectedChapterByExam[examId] = chapterIdx;
    this.activeThreadId = null;
    this.pendingThreadDraft = null;
    this.activeQuizId = null;
    this.hideSelectionPopover();
    this.renderExamStudio();
  },

  openCreateQuizModal(examId, chapterIdx) {
    this.creatingQuizTarget = { examId, chapterIdx };
    const diffEl = document.getElementById("select-quiz-difficulty");
    const langEl = document.getElementById("select-quiz-language");
    const modeEl = document.getElementById("sel-quiz-choice-mode");
    if (diffEl) diffEl.value = "经典基础题";
    if (langEl) langEl.value = "中文";
    if (modeEl) modeEl.value = "single";
    for (const key of ["choice", "fill", "true_false"]) {
      const chk = document.getElementById(`chk-quiz-${key}`);
      const sel = document.getElementById(`sel-quiz-${key}`);
      const cus = document.getElementById(`custom-quiz-${key}`);
      if (chk) chk.checked = key === "choice";
      if (sel) sel.value = "5";
      if (cus) {
        cus.value = "5";
        cus.classList.add("hidden");
      }
      this.toggleQuizTypeCount(key);
    }
    this.quizPresetNaming = false;
    this.renderQuizPresetMenu();
    document.getElementById("modal-create-quiz").classList.remove("hidden");
  },

  getQuizPresets() {
    try {
      const raw = JSON.parse(localStorage.getItem("studyspace_quiz_presets") || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  saveQuizPresets(list) {
    localStorage.setItem("studyspace_quiz_presets", JSON.stringify(list));
  },

  hideQuizPresetMenu() {
    this.quizPresetNaming = false;
    document.activeElement?.blur?.();
  },

  toggleQuizPresetMenu(e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById("quiz-preset-menu");
    if (!menu) return;
    if (!menu.classList.contains("hidden")) {
      this.hideQuizPresetMenu();
      return;
    }
    this.quizPresetNaming = false;
    this.renderQuizPresetMenu();
    menu.classList.remove("hidden");
  },

  renderQuizPresetMenu(force = false) {
    const menu = document.getElementById("quiz-preset-menu");
    if (!menu) return;
    const existingInput = document.getElementById("input-quiz-preset-name");
    if (!force && this.quizPresetNaming && existingInput) {
      return;
    }
    const preservedDraft = existingInput ? existingInput.value : "";
    const btn = document.getElementById("btn-quiz-preset-toggle");
    if (btn) {
      const rect = btn.getBoundingClientRect();
      menu.style.left = `${rect.left}px`;
      menu.style.top = `${rect.bottom + 5}px`;
    }
    const presets = this.getQuizPresets();
    const topAction = this.quizPresetNaming
      ? `
        <div class="quiz-preset-name-box" onclick="event.stopPropagation()">
          <input id="input-quiz-preset-name" type="text" class="text-input quiz-preset-name-input" value="${esc(preservedDraft)}" placeholder="输入模板名称..." onkeydown="if(event.key==='Enter'){event.preventDefault();app.confirmSaveQuizPreset();}" />
          <button type="button" class="btn-primary btn-sm" style="padding:4px 9px;" onclick="app.confirmSaveQuizPreset()">保存</button>
        </div>
      `
      : `<button type="button" class="quiz-preset-save-btn" onclick="event.stopPropagation();app.startNamingQuizPreset()">+ 保存当前题型分布</button>`;

    const itemsHtml = presets.length
      ? presets
          .map(
            (p, idx) => `
              <div class="quiz-preset-item" onclick="app.applyQuizPreset(${idx})">
                <span class="quiz-preset-item-name" title="${esc(p.name)}">${esc(p.name)}</span>
                <button type="button" class="quiz-preset-del" title="删除" onclick="event.stopPropagation();app.deleteQuizPreset(${idx})">&times;</button>
              </div>
            `
          )
          .join("")
      : `<div class="quiz-preset-empty">暂无已保存的分布</div>`;

    menu.innerHTML = `${topAction}<div class="quiz-preset-sep"></div>${itemsHtml}`;
    if (this.quizPresetNaming) {
      setTimeout(() => document.getElementById("input-quiz-preset-name")?.focus(), 20);
    }
  },

  startNamingQuizPreset() {
    this.quizPresetNaming = true;
    this.renderQuizPresetMenu(true);
  },

  confirmSaveQuizPreset() {
    const nameEl = document.getElementById("input-quiz-preset-name");
    const name = nameEl ? nameEl.value.trim() : "";
    if (!name) {
      this.toast("请先输入模板名称");
      return;
    }
    const types = {};
    let anyChecked = false;
    for (const key of ["choice", "fill", "true_false"]) {
      const checked = Boolean(document.getElementById(`chk-quiz-${key}`)?.checked);
      if (checked) anyChecked = true;
      const sel = document.getElementById(`sel-quiz-${key}`)?.value || "5";
      const custom = document.getElementById(`custom-quiz-${key}`)?.value || "5";
      types[key] = { checked, sel, custom };
    }
    if (!anyChecked) {
      this.toast("请至少勾选一种题型后再保存");
      return;
    }
    const preset = {
      name,
      difficulty: document.getElementById("select-quiz-difficulty")?.value || "经典基础题",
      language: document.getElementById("select-quiz-language")?.value || "中文",
      choice_mode: document.getElementById("sel-quiz-choice-mode")?.value || "single",
      types,
    };
    const list = this.getQuizPresets().filter((p) => p.name !== name);
    list.unshift(preset);
    this.saveQuizPresets(list);
    this.quizPresetNaming = false;
    this.renderQuizPresetMenu(true);
    this.toast(`已保存题型分布「${name}」`);
  },

  applyQuizPreset(idx) {
    const preset = this.getQuizPresets()[idx];
    if (!preset) return;
    const diffEl = document.getElementById("select-quiz-difficulty");
    const langEl = document.getElementById("select-quiz-language");
    const modeEl = document.getElementById("sel-quiz-choice-mode");
    if (diffEl && preset.difficulty) diffEl.value = preset.difficulty;
    if (langEl && preset.language) langEl.value = preset.language;
    if (modeEl && preset.choice_mode) modeEl.value = preset.choice_mode;
    for (const key of ["choice", "fill", "true_false"]) {
      const cfg = preset.types?.[key] || { checked: false, sel: "5", custom: "5" };
      const chk = document.getElementById(`chk-quiz-${key}`);
      const sel = document.getElementById(`sel-quiz-${key}`);
      const cus = document.getElementById(`custom-quiz-${key}`);
      if (chk) chk.checked = Boolean(cfg.checked);
      if (sel) sel.value = cfg.sel || "5";
      if (cus) cus.value = cfg.custom || "5";
      this.toggleQuizTypeCount(key);
      this.onQuizTypeCountSelect(key);
    }
    this.hideQuizPresetMenu();
    this.toast(`已应用题型分布「${preset.name}」`);
  },

  deleteQuizPreset(idx) {
    const list = this.getQuizPresets();
    list.splice(idx, 1);
    this.saveQuizPresets(list);
    this.renderQuizPresetMenu(true);
  },

  sanitizeQuizCountInput(el, clampMin = false) {
    if (!el) return;
    const digits = String(el.value || "").replace(/\D+/g, "");
    if (!digits) {
      el.value = clampMin ? "5" : "";
      return;
    }
    let num = parseInt(digits, 10);
    if (num > 50) num = 50;
    if (clampMin && num < 5) num = 5;
    el.value = String(num);
  },

  toggleQuizTypeCount(typeKey) {
    const chk = document.getElementById(`chk-quiz-${typeKey}`);
    const wrap = document.getElementById(`wrap-quiz-${typeKey}`);
    if (wrap && chk) {
      wrap.classList.toggle("hidden", !chk.checked);
    }
  },

  onQuizTypeCountSelect(typeKey) {
    const sel = document.getElementById(`sel-quiz-${typeKey}`);
    const cus = document.getElementById(`custom-quiz-${typeKey}`);
    if (!sel || !cus) return;
    const isCustom = sel.value === "custom";
    cus.classList.toggle("hidden", !isCustom);
    if (isCustom) cus.focus();
  },

  async submitCreateQuiz() {
    const target = this.creatingQuizTarget;
    if (!target) return;
    const difficulty = document.getElementById("select-quiz-difficulty")?.value || "经典基础题";
    const language = document.getElementById("select-quiz-language")?.value || "中文";
    const choiceMode = document.getElementById("sel-quiz-choice-mode")?.value || "single";

    const typeCounts = {};
    for (const key of ["choice", "fill", "true_false"]) {
      const chk = document.getElementById(`chk-quiz-${key}`);
      if (!chk || !chk.checked) continue;
      const selVal = document.getElementById(`sel-quiz-${key}`)?.value || "5";
      if (selVal === "custom") {
        const rawStr = String(document.getElementById(`custom-quiz-${key}`)?.value || "").trim();
        if (!/^\d+$/.test(rawStr)) {
          this.toast("自定义题量必须为 5-50 之间的整数");
          return;
        }
        const num = parseInt(rawStr, 10);
        if (num < 5 || num > 50) {
          this.toast("自定义题量必须为 5-50 之间的整数");
          return;
        }
        typeCounts[key] = num;
      } else {
        typeCounts[key] = parseInt(selVal, 10) || 5;
      }
    }
    if (!Object.keys(typeCounts).length) {
      this.toast("请至少勾选一种题型");
      return;
    }

    const btn = document.getElementById("btn-submit-create-quiz");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "试题生成中...";
    }
    try {
      const res = await this.api(`/api/exams/${target.examId}/quizzes`, "POST", {
        chapter_index: target.chapterIdx,
        difficulty,
        language,
        choice_mode: choiceMode,
        type_counts: typeCounts,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.activeQuizId = res.quiz?.id || null;
      this.closeModal("modal-create-quiz");
      this.renderExamStudio();
      this.toast(`已生成 ${res.quiz?.count || 0} 道${difficulty}`);
    } catch (err) {
      this.toast(err.message);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "生成试题";
      }
    }
  },

  onQuizOptionClick(event, quizId, qId, value, isMulti) {
    // Do not toggle answer if the user just dragged to select text for highlighting/Q&A
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return;
    if (event?.target?.closest?.("mark.thread-highlight, mark.ann-mark")) return;
    if (isMulti) {
      this.toggleQuizMultiOption(quizId, qId, value);
    } else {
      this.selectQuizOption(quizId, qId, value);
    }
  },

  toggleQuizMultiOption(quizId, qId, letter) {
    const sc = this.getStudyScrollContainer();
    this.savedStudyScrollTop = sc ? sc.scrollTop : null;
    if (!this.quizDraftAnswers) this.quizDraftAnswers = {};
    if (!this.quizDraftAnswers[quizId]) this.quizDraftAnswers[quizId] = {};
    const cur = String(this.quizDraftAnswers[quizId][qId] || "");
    const set = new Set(cur.toUpperCase().split("").filter((c) => "ABCD".includes(c)));
    if (set.has(letter)) set.delete(letter);
    else set.add(letter);
    const next = [...set].sort().join("");
    if (next) this.quizDraftAnswers[quizId][qId] = next;
    else delete this.quizDraftAnswers[quizId][qId];
    this.renderExamStudio();
  },

  setQuizFillAnswer(quizId, qId, val) {
    if (!this.quizDraftAnswers) this.quizDraftAnswers = {};
    if (!this.quizDraftAnswers[quizId]) this.quizDraftAnswers[quizId] = {};
    const hasVal = Boolean(String(val).trim());
    if (hasVal) {
      this.quizDraftAnswers[quizId][qId] = val;
    } else {
      delete this.quizDraftAnswers[quizId][qId];
    }
    const cell = document.querySelector(`.quiz-map-cell[data-map-qid="${qId}"]`);
    if (cell && !cell.classList.contains("correct") && !cell.classList.contains("wrong")) {
      cell.classList.toggle("answered", hasVal);
    }
    const prog = document.getElementById("quiz-map-progress");
    if (prog && prog.dataset.total) {
      const answeredCnt = Object.keys(this.quizDraftAnswers[quizId] || {}).length;
      prog.textContent = `已作答 ${answeredCnt} / ${prog.dataset.total} 题`;
    }
  },

  jumpToQuizQuestion(qId) {
    const qEl = document.querySelector(`.quiz-question-card[data-quiz-qid="${qId}"]`);
    if (!qEl) return;
    this.scrollMarkToCenter(qEl);
    qEl.classList.remove("review-flash-3x");
    void qEl.offsetWidth;
    qEl.classList.add("review-flash-3x");
    setTimeout(() => qEl.classList.remove("review-flash-3x"), 1250);
  },

  openQuizDetail(quizId) {
    this.activeQuizId = quizId;
    this.renderExamStudio();
  },

  closeQuizDetail() {
    this.activeQuizId = null;
    this.renderExamStudio();
  },

  selectQuizOption(quizId, qId, letter) {
    const sc = this.getStudyScrollContainer();
    this.savedStudyScrollTop = sc ? sc.scrollTop : null;
    if (!this.quizDraftAnswers) this.quizDraftAnswers = {};
    if (!this.quizDraftAnswers[quizId]) this.quizDraftAnswers[quizId] = {};
    if (this.quizDraftAnswers[quizId][qId] === letter) {
      delete this.quizDraftAnswers[quizId][qId];
    } else {
      this.quizDraftAnswers[quizId][qId] = letter;
    }
    this.renderExamStudio();
  },

  async submitActiveQuiz(examId, quizId) {
    const sc = this.getStudyScrollContainer();
    this.savedStudyScrollTop = sc ? sc.scrollTop : null;
    const answers = this.quizDraftAnswers?.[quizId] || {};
    try {
      const res = await this.api(`/api/exams/${examId}/quizzes/${encodeURIComponent(quizId)}/submit`, "POST", {
        user_answers: answers,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.renderExamStudio();
    } catch (err) {
      this.toast(err.message);
    }
  },

  async resetActiveQuiz(examId, quizId) {
    const sc = this.getStudyScrollContainer();
    this.savedStudyScrollTop = sc ? sc.scrollTop : null;
    if (this.quizDraftAnswers) delete this.quizDraftAnswers[quizId];
    try {
      const res = await this.api(`/api/exams/${examId}/quizzes/${encodeURIComponent(quizId)}/submit`, "POST", {
        reset: true,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.renderExamStudio();
    } catch (err) {
      this.toast(err.message);
    }
  },

  async deleteQuizItem(examId, quizId) {
    try {
      const res = await this.api(`/api/exams/${examId}/quizzes/${encodeURIComponent(quizId)}`, "DELETE");
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      if (this.activeQuizId === quizId) this.activeQuizId = null;
      this.renderExamStudio();
      this.toast("已删除试题");
    } catch (err) {
      this.toast(err.message);
    }
  },

  openAddStudyUnitModal(examId) {
    this.addingUnitExamId = examId;
    const titleInput = document.getElementById("input-custom-unit-title");
    if (titleInput) titleInput.value = "";

    const checklistEl = document.getElementById("custom-unit-file-checklist");
    const selectable = (this.materials || []).filter((m) => m.category !== "syllabus");
    if (!selectable.length) {
      checklistEl.innerHTML = `<div style="padding:14px 12px;text-align:center;color:var(--text-muted);font-size:13px;">知识库暂无可选文件，请先在「资料知识库」上传</div>`;
    } else {
      checklistEl.innerHTML = selectable
        .map((m) => {
          const tag = m.category === "textbook" ? "教材" : "PPT";
          return `
            <label class="ppt-check-row">
              <input type="checkbox" name="custom-unit-file" value="${m.id}" />
              <span class="analysis-source-kind">${tag}</span>
              <span>${esc(m.title)}</span>
            </label>
          `;
        })
        .join("");
    }
    document.getElementById("modal-add-study-unit").classList.remove("hidden");
    setTimeout(() => titleInput?.focus(), 30);
  },

  async submitCustomStudyUnit() {
    const examId = this.addingUnitExamId;
    if (!examId) return;
    const titleInput = document.getElementById("input-custom-unit-title");
    const title = titleInput ? titleInput.value.trim() : "";
    if (!title) {
      this.toast("请输入自定义学习单元名称");
      return;
    }
    const materialIds = Array.from(document.querySelectorAll('input[name="custom-unit-file"]:checked')).map((el) =>
      Number(el.value)
    );

    const btn = document.getElementById("btn-submit-custom-unit");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "添加中...";
    }
    try {
      const res = await this.api(`/api/exams/${examId}/chapters`, "POST", {
        title,
        material_ids: materialIds,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.selectedChapterByExam[examId] = res.chapter_index ?? Math.max(0, (res.exam.textbook_chapters || []).length - 1);
      this.activeThreadId = null;
      this.pendingThreadDraft = null;
      this.closeModal("modal-add-study-unit");
      this.renderExamStudio();
      this.toast(`已添加学习单元「${title}」`);
    } catch (err) {
      this.toast(err.message);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "添加";
      }
    }
  },

  // ==================== SELECTION THREAD ENGINE ====================

  isAnnotatableSpaceOpen() {
    return Boolean(this.examStudySpaceOpen || (this.examTestSpaceOpen && this.activeQuizId));
  },

  getActiveMarksContainer(examId, chapterIdx) {
    const ex = this.exams.find((e) => e.id === examId);
    const ch = ex?.textbook_chapters?.[chapterIdx] || null;
    if (this.examTestSpaceOpen && this.activeQuizId && ch) {
      const qz = (ch.quizzes || []).find((q) => q.id === this.activeQuizId) || null;
      if (qz) return { container: qz, quizId: qz.id };
    }
    return { container: ch, quizId: "" };
  },

  bindSelectionAskPopover() {
    document.addEventListener("mouseup", (e) => {
      if (!this.isAnnotatableSpaceOpen()) return;
      const askPop = document.getElementById("selection-ask-popover");
      const markPop = document.getElementById("mark-action-popover");
      if ((askPop && askPop.contains(e.target)) || (markPop && markPop.contains(e.target))) return;

      // Click on an existing highlight/underline opens the click action popover (instead of hover)
      const mark = e.target?.closest?.("mark.thread-highlight, mark.ann-mark");
      const sel = window.getSelection();
      if (mark && (!sel || sel.isCollapsed)) {
        const tid = mark.dataset.threadId;
        const aid = mark.dataset.annId;
        if (tid && tid !== "__pending__") {
          this.showMarkActionPopover(mark, { type: "thread", id: tid });
          return;
        }
        if (aid) {
          this.showMarkActionPopover(mark, { type: "annotation", id: aid });
          return;
        }
      }

      setTimeout(() => this.evaluateSelectionForPopover(), 10);
    });

    document.addEventListener("mousedown", (e) => {
      const askPop = document.getElementById("selection-ask-popover");
      const markPop = document.getElementById("mark-action-popover");
      if (askPop && !askPop.contains(e.target)) {
        this.hideSelectionPopover();
      }
      if (
        markPop &&
        !markPop.contains(e.target) &&
        !e.target?.closest?.("#mark-note-bubble") &&
        !e.target?.closest?.("mark.thread-highlight, mark.ann-mark")
      ) {
        this.hideMarkActionPopover();
      }
      const tabDelPop = document.getElementById("tab-delete-popover");
      if (tabDelPop && !tabDelPop.contains(e.target) && !e.target?.closest?.(".study-space-tab.active")) {
        this.hideTabDeletePopover();
      }
      const noteBubble = document.getElementById("mark-note-bubble");
      if (noteBubble && !noteBubble.contains(e.target) && !e.target?.closest?.("#mark-action-popover")) {
        this.closeMarkNoteBubble();
      }
      const fontMenu = document.getElementById("study-font-menu");
      if (fontMenu && !fontMenu.contains(e.target) && !e.target?.closest?.(".study-font-dropdown")) {
        this.hideStudyFontMenu();
      }
    });

    document.addEventListener(
      "scroll",
      (e) => {
        this.hideSelectionPopover();
        this.hideMarkActionPopover();
        this.hideTabDeletePopover();
        if (this.examStudySpaceOpen) {
          const stickyEl = document.getElementById("study-space-sticky-topic");
          const target = e.target;
          if (
            stickyEl &&
            target instanceof Element &&
            (target.classList.contains("study-space-page") || target.classList.contains("study-space-content"))
          ) {
            stickyEl.classList.toggle("visible", target.scrollTop >= 120);
          }
        }
      },
      true
    );

    // Ctrl+Z / Cmd+Z undo for highlights, underlines, style edits, and deletions
    document.addEventListener("keydown", (e) => {
      if (!this.isAnnotatableSpaceOpen()) return;
      const activeTag = (document.activeElement?.tagName || "").toLowerCase();
      if (activeTag === "input" || activeTag === "textarea" || document.activeElement?.isContentEditable) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        this.undoLastMarkAction();
      }
    });
  },

  getStudyScrollContainer() {
    return (
      document.querySelector(".study-space-page.thread-split-active .study-space-content") ||
      document.querySelector(".study-space-page")
    );
  },

  scrollMarkToCenter(markEl) {
    const container = this.getStudyScrollContainer();
    if (!markEl || !container) return false;
    const cRect = container.getBoundingClientRect();
    const mRect = markEl.getBoundingClientRect();
    const targetTop = container.scrollTop + (mRect.top - cRect.top) - container.clientHeight / 2 + mRect.height / 2;
    container.scrollTop = Math.max(0, targetTop);
    return true;
  },

  pushChapterUndoSnapshot(examId, chapterIdx) {
    const { container, quizId } = this.getActiveMarksContainer(examId, chapterIdx);
    if (!container) return;
    this.chapterUndoStack.push({
      examId,
      chapterIdx,
      quizId,
      threads: JSON.parse(JSON.stringify(container.threads || [])),
      annotations: JSON.parse(JSON.stringify(container.annotations || [])),
    });
    if (this.chapterUndoStack.length > 30) {
      this.chapterUndoStack.shift();
    }
  },

  async undoLastMarkAction() {
    if (!this.chapterUndoStack.length) {
      this.toast("没有可撤回的操作");
      return;
    }
    const snap = this.chapterUndoStack.pop();
    const scrollEl = this.getStudyScrollContainer();
    const savedScrollTop = scrollEl ? scrollEl.scrollTop : 0;

    this.hideSelectionPopover();
    this.hideMarkActionPopover();

    try {
      const res = await this.api(`/api/exams/${snap.examId}/chapters/${snap.chapterIdx}/marks-sync`, "POST", {
        quiz_id: snap.quizId || "",
        threads: snap.threads,
        annotations: snap.annotations,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      if (this.activeThreadId) {
        const { container } = this.getActiveMarksContainer(snap.examId, snap.chapterIdx);
        const stillExists = (container?.threads || []).some((t) => t.id === this.activeThreadId);
        if (!stillExists) this.activeThreadId = null;
      }
      this.renderExamStudio();
      requestAnimationFrame(() => {
        const nextScroll = this.getStudyScrollContainer();
        if (nextScroll) nextScroll.scrollTop = savedScrollTop;
      });
      this.toast("已撤回上一步操作");
    } catch (err) {
      this.toast(err.message);
    }
  },

  showMarkActionPopover(markEl, info) {
    this.hideSelectionPopover();
    this.closeMarkNoteBubble();
    const pop = document.getElementById("mark-action-popover");
    if (!pop) return;

    const isThread = info.type === "thread";
    let noteMeta = { hasHl: false, hasUl: false, hlAnnId: null, ulAnnId: null, anchorRect: markEl.getBoundingClientRect() };

    if (!isThread && this.selectedExamId) {
      const chapterIdx = this.selectedChapterByExam[this.selectedExamId] ?? 0;
      const { container } = this.getActiveMarksContainer(this.selectedExamId, chapterIdx);
      const annotations = container?.annotations || [];
      const annById = new Map(annotations.map((a) => [a.id, a]));

      // Collect clicked mark + any ancestor/nested ann-mark covering the clicked text
      const relatedIds = new Set([info.id]);
      let cur = markEl.parentElement;
      while (cur) {
        if (cur.matches?.("mark.ann-mark") && cur.dataset.annId) relatedIds.add(cur.dataset.annId);
        cur = cur.parentElement;
      }
      markEl.querySelectorAll?.("mark.ann-mark").forEach((child) => {
        if (child.dataset.annId) relatedIds.add(child.dataset.annId);
      });

      for (const aid of relatedIds) {
        const a = annById.get(aid);
        if (!a) continue;
        const hl = a.highlight_color !== undefined ? a.highlight_color : (a.kind === "highlight" ? (a.color || "blue") : "");
        const ul = a.underline_color !== undefined ? a.underline_color : (a.kind === "underline" ? (a.color || "blue") : "");
        if (hl && !noteMeta.hlAnnId) {
          noteMeta.hasHl = true;
          noteMeta.hlAnnId = a.id;
        }
        if (ul && !noteMeta.ulAnnId) {
          noteMeta.hasUl = true;
          noteMeta.ulAnnId = a.id;
        }
      }
    }

    this.clickedMarkInfo = { ...info, noteMeta };

    document.getElementById("mark-pop-branch-btn").classList.toggle("hidden", !isThread);
    document.getElementById("mark-pop-branch-sep").classList.toggle("hidden", !isThread);

    // For pure highlight/underline annotations, show 自动解析 & 定向提问 + color restyle + 笔记 options
    document.getElementById("mark-pop-auto-btn").classList.toggle("hidden", isThread);
    document.getElementById("mark-pop-auto-sep").classList.toggle("hidden", isThread);
    document.getElementById("mark-pop-ask-btn").classList.toggle("hidden", isThread);
    document.getElementById("mark-pop-ask-sep").classList.toggle("hidden", isThread);
    document.getElementById("mark-pop-hl-group").classList.toggle("hidden", isThread);
    document.getElementById("mark-pop-hl-sep").classList.toggle("hidden", isThread);
    document.getElementById("mark-pop-ul-group").classList.toggle("hidden", isThread);
    document.getElementById("mark-pop-ul-sep").classList.toggle("hidden", isThread);

    const bothStyles = !isThread && noteMeta.hasHl && noteMeta.hasUl;
    const singleStyle = !isThread && !bothStyles;
    document.getElementById("mark-pop-note-btn").classList.toggle("hidden", !singleStyle);
    document.getElementById("mark-pop-note-sep").classList.toggle("hidden", !singleStyle);
    document.getElementById("mark-pop-note-hl-btn").classList.toggle("hidden", !bothStyles);
    document.getElementById("mark-pop-note-hl-sep").classList.toggle("hidden", !bothStyles);
    document.getElementById("mark-pop-note-ul-btn").classList.toggle("hidden", !bothStyles);
    document.getElementById("mark-pop-note-ul-sep").classList.toggle("hidden", !bothStyles);

    const rect = markEl.getBoundingClientRect();
    const clampPad = isThread ? 110 : (bothStyles ? 320 : 280);
    const left = Math.min(Math.max(rect.left + rect.width / 2, clampPad), window.innerWidth - clampPad);
    const top = Math.max(rect.top - 8, 44);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.classList.remove("hidden");

    // If this highlight/underline already has a saved note, open the note bubble immediately below the text
    if (!isThread && this.selectedExamId) {
      const chapterIdx = this.selectedChapterByExam[this.selectedExamId] ?? 0;
      const { container } = this.getActiveMarksContainer(this.selectedExamId, chapterIdx);
      const annotations = container?.annotations || [];
      const hlAnn = noteMeta.hlAnnId ? annotations.find((a) => a.id === noteMeta.hlAnnId) : null;
      const ulAnn = noteMeta.ulAnnId ? annotations.find((a) => a.id === noteMeta.ulAnnId) : null;
      const hlNote = hlAnn ? String(hlAnn.note_highlight ?? hlAnn.note ?? "").trim() : "";
      const ulNote = ulAnn ? String(ulAnn.note_underline ?? ulAnn.note ?? "").trim() : "";
      if (hlNote && ulNote && bothStyles) {
        this.openMarkNoteBubble("both", true);
      } else if (hlNote || ulNote) {
        const autoSlot = bothStyles ? (hlNote ? "highlight" : "underline") : "single";
        this.openMarkNoteBubble(autoSlot, true);
      }
    }
  },

  openMarkNoteBubble(slot = "single", keepActionPopover = false) {
    const info = this.clickedMarkInfo;
    if (!keepActionPopover) this.hideMarkActionPopover();
    if (!info || info.type !== "annotation" || !this.selectedExamId) return;

    const meta = info.noteMeta || {};
    const chapterIdx = this.selectedChapterByExam[this.selectedExamId] ?? 0;
    const { container, quizId } = this.getActiveMarksContainer(this.selectedExamId, chapterIdx);
    const annotations = container?.annotations || [];

    const slotsToShow =
      slot === "both"
        ? ["highlight", "underline"]
        : [slot === "single" ? (meta.hasHl ? "highlight" : "underline") : slot];

    const cards = [];
    for (const kind of slotsToShow) {
      const targetAnnId = kind === "highlight" ? (meta.hlAnnId || info.id) : (meta.ulAnnId || info.id);
      const ann = annotations.find((a) => a.id === targetAnnId);
      if (!ann) continue;
      const fieldKey = kind === "highlight" ? "note_highlight" : "note_underline";
      const existingNote = ann[fieldKey] ?? ann.note ?? "";
      const title =
        slot === "single" ? "笔记" : (kind === "highlight" ? "笔记（高亮）" : "笔记（下划线）");
      cards.push({
        examId: this.selectedExamId,
        chapterIdx,
        quizId,
        annId: targetAnnId,
        fieldKey,
        title,
        value: existingNote,
      });
    }
    if (!cards.length) return;

    this.activeNoteCards = cards;
    const stackEl = document.getElementById("mark-note-bubble");
    if (!stackEl) return;

    stackEl.innerHTML = cards
      .map(
        (c, idx) => `
          <div class="mark-note-bubble">
            <div class="mark-note-head">
              <span class="mark-note-title">${esc(c.title)}</span>
              <button type="button" class="mark-note-close" onclick="app.closeMarkNoteBubble()">&times;</button>
            </div>
            <textarea
              id="mark-note-ta-${idx}"
              class="text-input mark-note-textarea"
              rows="4"
              placeholder="在这里写下你的理解和笔记..."
              onkeydown="if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();app.saveMarkNote(${idx});}"
            >${esc(c.value)}</textarea>
            <div class="mark-note-actions">
              <button type="button" class="btn-secondary btn-sm" onclick="app.closeMarkNoteBubble()">取消</button>
              <button type="button" class="btn-primary btn-sm" onclick="app.saveMarkNote(${idx})">保存</button>
            </div>
          </div>
        `
      )
      .join("");

    const rect = meta.anchorRect || { left: window.innerWidth / 2, bottom: window.innerHeight / 2, width: 0 };
    const halfWidth = cards.length > 1 ? 295 : 155;
    const left = Math.min(Math.max(rect.left + rect.width / 2, halfWidth), window.innerWidth - halfWidth);
    const top = Math.min(rect.bottom, window.innerHeight - 230);
    stackEl.style.left = `${left}px`;
    stackEl.style.top = `${Math.max(54, top)}px`;
    stackEl.classList.remove("hidden");
    if (!keepActionPopover) {
      setTimeout(() => document.getElementById("mark-note-ta-0")?.focus(), 20);
    }
  },

  closeMarkNoteBubble() {
    this.activeNoteCards = [];
    const stackEl = document.getElementById("mark-note-bubble");
    if (stackEl) {
      stackEl.classList.add("hidden");
      stackEl.innerHTML = "";
    }
  },

  async saveMarkNote(cardIdx = 0) {
    const edit = (this.activeNoteCards || [])[cardIdx];
    if (!edit) return;
    const ta = document.getElementById(`mark-note-ta-${cardIdx}`);
    const content = ta ? ta.value.trim() : "";

    const { container, quizId } = this.getActiveMarksContainer(edit.examId, edit.chapterIdx);
    if (!container) return;

    this.pushChapterUndoSnapshot(edit.examId, edit.chapterIdx);
    const scrollEl = this.getStudyScrollContainer();
    const savedScrollTop = scrollEl ? scrollEl.scrollTop : 0;

    const threads = JSON.parse(JSON.stringify(container.threads || []));
    const annotations = JSON.parse(JSON.stringify(container.annotations || []));
    const target = annotations.find((a) => a.id === edit.annId);
    if (target) {
      target[edit.fieldKey] = content;
    }

    if ((this.activeNoteCards || []).length <= 1) {
      this.closeMarkNoteBubble();
    }
    try {
      const res = await this.api(`/api/exams/${edit.examId}/chapters/${edit.chapterIdx}/marks-sync`, "POST", {
        quiz_id: edit.quizId || quizId || "",
        threads,
        annotations,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.renderExamStudio();
      requestAnimationFrame(() => {
        const nextScroll = this.getStudyScrollContainer();
        if (nextScroll) nextScroll.scrollTop = savedScrollTop;
      });
      this.toast(content ? `${edit.title}已保存` : `已清空${edit.title}`);
    } catch (err) {
      this.toast(err.message);
    }
  },

  hideMarkActionPopover() {
    this.clickedMarkInfo = null;
    const pop = document.getElementById("mark-action-popover");
    if (pop) pop.classList.add("hidden");
  },

  openClickedMarkBranch() {
    const info = this.clickedMarkInfo;
    this.hideMarkActionPopover();
    if (info && info.type === "thread") {
      this.openExistingThread(info.id);
    }
  },

  async launchBranchFromClickedMark(mode) {
    const info = this.clickedMarkInfo;
    this.hideMarkActionPopover();
    if (!info || info.type !== "annotation" || !this.selectedExamId) return;

    const chapterIdx = this.selectedChapterByExam[this.selectedExamId] ?? 0;
    const { container } = this.getActiveMarksContainer(this.selectedExamId, chapterIdx);
    const ann = (container?.annotations || []).find((a) => a.id === info.id);
    if (!ann) return;

    // Prevent creating a new Q&A branch if this highlight overlaps an existing Q&A branch
    const analysisBox = document.querySelector(".study-space-content .analysis-output-box");
    const annMarks = analysisBox ? analysisBox.querySelectorAll(`mark.ann-mark[data-ann-id="${info.id}"]`) : [];
    const threadMarks = analysisBox ? Array.from(analysisBox.querySelectorAll("mark.thread-highlight")) : [];
    let overlaps = false;
    for (const am of annMarks) {
      if (am.closest("mark.thread-highlight") || am.querySelector("mark.thread-highlight")) {
        overlaps = true;
        break;
      }
      const r = document.createRange();
      r.selectNodeContents(am);
      if (threadMarks.some((tm) => r.intersectsNode(tm))) {
        overlaps = true;
        break;
      }
    }
    if (overlaps) {
      this.toast("该段内容与已有提问支线重叠，请直接点击蓝色支线继续提问");
      return;
    }

    this.pendingSelection = {
      selected_text: ann.selected_text,
      prefix: ann.prefix || "",
      suffix: ann.suffix || "",
      overlaps_thread: false,
    };
    await this.startSelectionThread(mode);
  },

  async restyleClickedMark(kind, color) {
    const info = this.clickedMarkInfo;
    this.hideMarkActionPopover();
    if (!info || !this.selectedExamId) return;

    const ex = this.exams.find((e) => e.id === this.selectedExamId);
    if (!ex) return;
    const chapterIdx = this.selectedChapterByExam[ex.id] ?? 0;
    const { container, quizId } = this.getActiveMarksContainer(ex.id, chapterIdx);
    if (!container) return;

    this.pushChapterUndoSnapshot(ex.id, chapterIdx);
    const scrollEl = this.getStudyScrollContainer();
    const savedScrollTop = scrollEl ? scrollEl.scrollTop : 0;

    const threads = JSON.parse(JSON.stringify(container.threads || []));
    const annotations = JSON.parse(JSON.stringify(container.annotations || []));

    if (info.type === "thread") {
      const target = threads.find((t) => t.id === info.id);
      if (target) {
        target.mark_kind = kind;
        target.mark_color = color;
      }
    } else {
      const target = annotations.find((a) => a.id === info.id);
      if (target) {
        const curHl = target.highlight_color !== undefined
          ? target.highlight_color
          : (target.kind === "highlight" ? (target.color || "blue") : "");
        const curUl = target.underline_color !== undefined
          ? target.underline_color
          : (target.kind === "underline" ? (target.color || "blue") : "");
        target.highlight_color = kind === "highlight" ? color : curHl;
        target.underline_color = kind === "underline" ? color : curUl;
        target.kind = kind;
        target.color = color;
      }
    }

    try {
      const res = await this.api(`/api/exams/${ex.id}/chapters/${chapterIdx}/marks-sync`, "POST", {
        quiz_id: quizId || "",
        threads,
        annotations,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.renderExamStudio();
      requestAnimationFrame(() => {
        const nextScroll = this.getStudyScrollContainer();
        if (nextScroll) nextScroll.scrollTop = savedScrollTop;
      });
    } catch (err) {
      this.toast(err.message);
    }
  },

  async deleteClickedMark() {
    const info = this.clickedMarkInfo;
    this.hideMarkActionPopover();
    if (!info || !this.selectedExamId) return;

    const chapterIdx = this.selectedChapterByExam[this.selectedExamId] ?? 0;
    this.pushChapterUndoSnapshot(this.selectedExamId, chapterIdx);

    const scrollEl = this.getStudyScrollContainer();
    const savedScrollTop = scrollEl ? scrollEl.scrollTop : 0;

    try {
      const endpoint =
        info.type === "thread"
          ? `/api/exams/${this.selectedExamId}/threads/${encodeURIComponent(info.id)}`
          : `/api/exams/${this.selectedExamId}/annotations/${encodeURIComponent(info.id)}`;
      const res = await this.api(endpoint, "DELETE");
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      if (info.type === "thread" && this.activeThreadId === info.id) {
        this.activeThreadId = null;
        this.pendingThreadDraft = null;
      }
      this.renderExamStudio();
      requestAnimationFrame(() => {
        const nextScroll = this.getStudyScrollContainer();
        if (nextScroll) nextScroll.scrollTop = savedScrollTop;
      });
    } catch (err) {
      this.toast(err.message);
    }
  },

  async addSelectionAnnotation(kind, color) {
    const selData = this.pendingSelection;
    this.hideSelectionPopover();
    window.getSelection()?.removeAllRanges();
    if (!selData || !this.selectedExamId) return;

    const ex = this.exams.find((e) => e.id === this.selectedExamId);
    if (!ex) return;
    const chapterIdx = this.selectedChapterByExam[ex.id] ?? 0;
    this.pushChapterUndoSnapshot(ex.id, chapterIdx);

    const scrollEl = this.getStudyScrollContainer();
    const savedScrollTop = scrollEl ? scrollEl.scrollTop : 0;

    const { quizId } = this.getActiveMarksContainer(ex.id, chapterIdx);
    try {
      const res = await this.api(`/api/exams/${ex.id}/annotations`, "POST", {
        chapter_index: chapterIdx,
        quiz_id: quizId || "",
        kind,
        color,
        selected_text: selData.selected_text,
        prefix: selData.prefix,
        suffix: selData.suffix,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.renderExamStudio();
      requestAnimationFrame(() => {
        const nextScroll = this.getStudyScrollContainer();
        if (nextScroll) nextScroll.scrollTop = savedScrollTop;
      });
    } catch (err) {
      this.toast(err.message);
    }
  },

  hideSelectionPopover() {
    const popover = document.getElementById("selection-ask-popover");
    if (popover) popover.classList.add("hidden");
  },

  evaluateSelectionForPopover() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      this.hideSelectionPopover();
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 600) {
      this.hideSelectionPopover();
      return;
    }

    const range = sel.getRangeAt(0);
    const analysisBox = document.querySelector(".study-space-content .analysis-output-box");
    if (!analysisBox) {
      this.hideSelectionPopover();
      return;
    }
    if (!analysisBox.contains(range.startContainer) || !analysisBox.contains(range.endContainer)) {
      this.hideSelectionPopover();
      return;
    }

    // Compute exact prefix & suffix in analysisBox plain text for reliable persistent anchoring
    const preRange = document.createRange();
    preRange.selectNodeContents(analysisBox);
    preRange.setEnd(range.startContainer, range.startOffset);
    const prefixFull = preRange.toString();

    const postRange = document.createRange();
    postRange.selectNodeContents(analysisBox);
    postRange.setStart(range.endContainer, range.endOffset);
    const suffixFull = postRange.toString();

    // Detect whether the current selection intersects any existing Q&A branch
    const startEl = range.startContainer.nodeType === 3 ? range.startContainer.parentElement : range.startContainer;
    const endEl = range.endContainer.nodeType === 3 ? range.endContainer.parentElement : range.endContainer;
    const existingThreadMarks = analysisBox.querySelectorAll("mark.thread-highlight");
    let overlapsThread = Boolean(
      startEl?.closest?.("mark.thread-highlight") || endEl?.closest?.("mark.thread-highlight")
    );
    if (!overlapsThread) {
      for (const m of existingThreadMarks) {
        if (range.intersectsNode(m)) {
          overlapsThread = true;
          break;
        }
      }
    }

    this.pendingSelection = {
      selected_text: text,
      prefix: prefixFull.slice(-45),
      suffix: suffixFull.slice(0, 45),
      overlaps_thread: overlapsThread,
    };

    const rect = range.getBoundingClientRect();
    const popover = document.getElementById("selection-ask-popover");
    if (!popover || (rect.width === 0 && rect.height === 0)) {
      this.hideSelectionPopover();
      return;
    }

    // Hide branch creation buttons when selection overlaps an existing Q&A branch
    document.getElementById("sel-pop-auto-btn")?.classList.toggle("hidden", overlapsThread);
    document.getElementById("sel-pop-auto-sep")?.classList.toggle("hidden", overlapsThread);
    document.getElementById("sel-pop-ask-btn")?.classList.toggle("hidden", overlapsThread);
    document.getElementById("sel-pop-ask-sep")?.classList.toggle("hidden", overlapsThread);

    const clampPad = overlapsThread ? 120 : 200;
    const left = Math.min(Math.max(rect.left + rect.width / 2, clampPad), window.innerWidth - clampPad);
    const top = Math.max(rect.top - 10, 44);
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
    popover.classList.remove("hidden");
  },

  async startSelectionThread(mode = "auto_explain") {
    const selData = this.pendingSelection;
    this.hideSelectionPopover();
    this.hideMarkActionPopover();
    window.getSelection()?.removeAllRanges();
    if (!selData || !this.selectedExamId) return;

    if (selData.overlaps_thread) {
      this.toast("所选内容与已有提问支线重叠，请直接点击蓝色支线继续提问");
      return;
    }

    const ex = this.exams.find((e) => e.id === this.selectedExamId);
    if (!ex) return;
    const chapterIdx = this.selectedChapterByExam[ex.id] ?? 0;

    // Preserve current scroll position so opening/re-rendering never jumps to top
    const scrollEl = this.getStudyScrollContainer();
    const initialScrollTop = scrollEl ? scrollEl.scrollTop : null;
    this.savedStudyScrollTop = initialScrollTop;

    this.pushChapterUndoSnapshot(ex.id, chapterIdx);
    const autoExplain = mode === "auto_explain";

    // Immediately shift into 30%/70% split screen
    this.activeThreadId = null;
    this.pendingThreadDraft = selData;
    this.threadBusy = autoExplain;
    this.renderExamStudio();

    const { quizId } = this.getActiveMarksContainer(ex.id, chapterIdx);
    try {
      const res = await this.api(`/api/exams/${ex.id}/threads`, "POST", {
        chapter_index: chapterIdx,
        quiz_id: quizId || "",
        selected_text: selData.selected_text,
        prefix: selData.prefix,
        suffix: selData.suffix,
        auto_explain: autoExplain,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.pendingThreadDraft = null;
      this.activeThreadId = res.thread.id;
    } catch (err) {
      this.pendingThreadDraft = null;
      this.toast(err.message);
    } finally {
      const curScroll = this.getStudyScrollContainer();
      this.savedStudyScrollTop = curScroll && curScroll.scrollTop > 0 ? curScroll.scrollTop : initialScrollTop;
      this.threadBusy = false;
      this.renderExamStudio();
      if (!autoExplain) {
        requestAnimationFrame(() => document.getElementById("thread-chat-input")?.focus({ preventScroll: true }));
      }
    }
  },

  openExistingThread(threadId) {
    const scrollEl = this.getStudyScrollContainer();
    this.savedStudyScrollTop = scrollEl ? scrollEl.scrollTop : null;
    this.hideSelectionPopover();
    this.pendingThreadDraft = null;
    this.activeThreadId = threadId;
    this.renderExamStudio();
  },

  closeActiveThread() {
    const scrollEl = this.getStudyScrollContainer();
    this.savedStudyScrollTop = scrollEl ? scrollEl.scrollTop : null;
    this.lastClosedThreadId = this.activeThreadId;
    this.activeThreadId = null;
    this.pendingThreadDraft = null;
    this.hideSelectionPopover();
    this.renderExamStudio();
  },

  async sendThreadFollowup(examId, chapterIdx) {
    if (this.threadBusy || !this.activeThreadId) return;
    const input = document.getElementById("thread-chat-input");
    const question = input ? input.value.trim() : "";
    if (!question) return;

    // Optimistically show user's message immediately while waiting for LLM
    const { container, quizId } = this.getActiveMarksContainer(examId, chapterIdx);
    const thread = container?.threads?.find((t) => t.id === this.activeThreadId);
    if (thread) {
      thread.messages = [...(thread.messages || []), { role: "user", content: question }];
    }
    this.threadBusy = true;
    this.renderExamStudio();

    try {
      const res = await this.api(`/api/exams/${examId}/threads/${encodeURIComponent(this.activeThreadId)}/messages`, "POST", {
        chapter_index: chapterIdx,
        quiz_id: quizId || "",
        question,
      });
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
    } catch (err) {
      this.toast(err.message);
    } finally {
      this.threadBusy = false;
      this.renderExamStudio();
    }
  },

  async deleteActiveThread(examId, threadId) {
    if (!confirm("确定删除该提问支线并取消原文高亮吗？")) return;
    const chapterIdx = this.selectedChapterByExam[examId] ?? 0;
    this.pushChapterUndoSnapshot(examId, chapterIdx);
    try {
      const res = await this.api(`/api/exams/${examId}/threads/${encodeURIComponent(threadId)}`, "DELETE");
      this.exams = this.exams.map((e) => (e.id === res.exam.id ? res.exam : e));
      this.activeThreadId = null;
      this.pendingThreadDraft = null;
      this.renderExamStudio();
    } catch (err) {
      this.toast(err.message);
    }
  },

  applyChapterMarks(rootEl, threads, annotations, activeThreadId) {
    if (!rootEl) return;

    const entries = [
      ...(threads || []).map((t) => ({
        type: "thread",
        id: t.id,
        selected_text: t.selected_text,
        prefix: t.prefix,
        suffix: t.suffix,
        className: `thread-highlight${t.id === activeThreadId ? " active" : ""}`,
        title: "",
      })),
      ...(annotations || []).map((a) => {
        const hl = a.highlight_color !== undefined
          ? a.highlight_color
          : (a.kind === "highlight" ? (a.color || "blue") : "");
        const ul = a.underline_color !== undefined
          ? a.underline_color
          : (a.kind === "underline" ? (a.color || "blue") : "");
        const cls = ["ann-mark"];
        if (hl) cls.push(`ann-highlight-${hl}`);
        if (ul) cls.push(`ann-underline-${ul}`);
        if ((a.note_highlight && a.note_highlight.trim()) || (a.note_underline && a.note_underline.trim()) || (a.note && a.note.trim())) {
          cls.push("has-note");
        }
        return {
          type: "annotation",
          id: a.id,
          selected_text: a.selected_text,
          prefix: a.prefix,
          suffix: a.suffix,
          className: cls.join(" "),
          title: "",
        };
      }),
    ];

    for (const entry of entries) {
      const target = String(entry.selected_text || "").trim();
      if (!target) continue;

      const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
      const segments = [];
      let fullText = "";
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue) continue;
        if (entry.type === "thread" && node.parentElement?.closest("mark.thread-highlight")) continue;
        const start = fullText.length;
        fullText += node.nodeValue;
        segments.push({ node, start, end: fullText.length });
      }
      if (!fullText) continue;

      let matchStart = -1;
      let matchEnd = -1;
      const prefix = String(entry.prefix || "");
      const suffix = String(entry.suffix || "");

      if (prefix && suffix) {
        const combo = prefix + target + suffix;
        const idx = fullText.indexOf(combo);
        if (idx !== -1) {
          matchStart = idx + prefix.length;
          matchEnd = matchStart + target.length;
        }
      }
      if (matchStart === -1 && prefix) {
        const combo = prefix + target;
        const idx = fullText.indexOf(combo);
        if (idx !== -1) {
          matchStart = idx + prefix.length;
          matchEnd = matchStart + target.length;
        }
      }
      if (matchStart === -1) {
        const idx = fullText.indexOf(target);
        if (idx !== -1) {
          matchStart = idx;
          matchEnd = matchStart + target.length;
        }
      }

      // Fallback: whitespace-insensitive matching so multi-block selections (<p> + <h3>, lists, etc.) always anchor
      if (matchStart === -1) {
        const compactTarget = target.replace(/\s+/g, "");
        if (compactTarget) {
          const compactChars = [];
          const compactToRaw = [];
          for (let r = 0; r < fullText.length; r++) {
            const ch = fullText[r];
            if (!/\s/.test(ch)) {
              compactChars.push(ch);
              compactToRaw.push(r);
            }
          }
          const compactFull = compactChars.join("");
          const cPre = prefix.replace(/\s+/g, "");
          const cSuf = suffix.replace(/\s+/g, "");
          let cIdx = -1;
          if (cPre && cSuf) {
            const found = compactFull.indexOf(cPre + compactTarget + cSuf);
            if (found !== -1) cIdx = found + cPre.length;
          }
          if (cIdx === -1 && cPre) {
            const found = compactFull.indexOf(cPre + compactTarget);
            if (found !== -1) cIdx = found + cPre.length;
          }
          if (cIdx === -1) {
            cIdx = compactFull.indexOf(compactTarget);
          }
          if (cIdx !== -1 && cIdx + compactTarget.length - 1 < compactToRaw.length) {
            matchStart = compactToRaw[cIdx];
            matchEnd = compactToRaw[cIdx + compactTarget.length - 1] + 1;
          }
        }
      }
      if (matchStart === -1 || matchEnd <= matchStart) continue;
      const hitIndices = [];
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        if (seg.end > matchStart && seg.start < matchEnd) {
          hitIndices.push(i);
        }
      }

      for (let h = hitIndices.length - 1; h >= 0; h--) {
        const i = hitIndices[h];
        const seg = segments[i];
        const localStart = Math.max(0, matchStart - seg.start);
        const localEnd = Math.min(seg.node.nodeValue.length, matchEnd - seg.start);
        if (localEnd <= localStart) continue;

        let targetNode = seg.node;
        if (localEnd < targetNode.nodeValue.length) {
          targetNode.splitText(localEnd);
        }
        if (localStart > 0) {
          targetNode = targetNode.splitText(localStart);
        }
        const mark = document.createElement("mark");
        const edgeCls = `${h === 0 ? " mark-first" : ""}${h === hitIndices.length - 1 ? " mark-last" : ""}`;
        mark.className = entry.className + edgeCls;
        if (entry.type === "thread") {
          mark.dataset.threadId = entry.id;
        } else {
          mark.dataset.annId = entry.id;
        }
        targetNode.parentNode.insertBefore(mark, targetNode);
        mark.appendChild(targetNode);
      }
    }
  },

  scrollToMarkdownAnchor(anchorId) {
    if (!anchorId) return;
    const target = document.getElementById(`md-anchor-${anchorId}`);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  },

  triggerImportChapterMarkdown(examId) {
    const input = document.getElementById(`import-md-input-${examId}`);
    if (input) {
      input.value = "";
      input.click();
    }
  },

  async importChapterMarkdown(examId, chapterIdx, inputEl) {
    const file = inputEl?.files?.[0];
    if (inputEl) inputEl.value = "";
    if (!file) return;

    const btn = document.getElementById(`btn-import-md-${examId}`);
    const isZip = /\.zip$/i.test(file.name) || file.type === "application/zip" || file.type === "application/x-zip-compressed";

    try {
      const exam = this.exams.find((e) => e.id === examId);
      const existingChap = exam?.textbook_chapters?.[chapterIdx];
      if (existingChap?.analysis_md) {
        const ok = confirm(`当前章节已有解析正文，确定用 "${file.name}" 替换吗？`);
        if (!ok) return;
      }

      let payload;
      if (isZip) {
        if (btn) {
          btn.disabled = true;
          btn.textContent = "解压导入中...";
        }
        const { data_base64 } = await fileToBase64(file);
        payload = {
          chapter_index: chapterIdx,
          zip_base64: data_base64,
          filename: file.name,
          clear_marks: false,
        };
      } else {
        const text = (await file.text()).replace(/^\uFEFF/, "").trim();
        if (!text) {
          this.toast("导入的 Markdown 文件内容为空");
          return;
        }
        if (btn) {
          btn.disabled = true;
          btn.textContent = "导入中...";
        }
        payload = {
          chapter_index: chapterIdx,
          markdown: text,
          filename: file.name,
          clear_marks: false,
        };
      }

      const res = await this.api(`/api/exams/${examId}/import-markdown`, "POST", payload);
      const updatedExam = res.exam;
      this.exams = this.exams.map((e) => (e.id === updatedExam.id ? updatedExam : e));
      this.selectedChapterByExam[examId] = chapterIdx;
      this.pendingThreadDraft = null;
      this.renderExamStudio();
      const assetMsg = res.asset_count > 0 ? `（已自动解析 ${res.asset_count} 个附带资源）` : "";
      this.toast(`已导入 ${file.name}${assetMsg}`);
    } catch (err) {
      this.toast(err.message || "导入失败");
      if (btn) {
        btn.disabled = false;
        btn.textContent = "导入 MD / ZIP";
      }
    }
  },

  async runChapterAnalysis(examId, chapterIdx) {
    const promptEl = document.getElementById(`style-prompt-${examId}`);
    const btn = document.getElementById(`btn-analyze-${examId}`);
    const stylePrompt = promptEl ? promptEl.value.trim() : "";

    if (btn) {
      btn.disabled = true;
      btn.textContent = "综合解析生成中...";
    }
    try {
      const res = await this.api(`/api/exams/${examId}/analyze-chapter`, "POST", {
        chapter_index: chapterIdx,
        style_prompt: stylePrompt,
      });
      const updatedExam = res.exam;
      this.exams = this.exams.map((e) => (e.id === updatedExam.id ? updatedExam : e));
      this.selectedChapterByExam[examId] = chapterIdx;
      this.renderExamStudio();
    } catch (err) {
      this.toast(err.message);
      if (btn) {
        btn.disabled = false;
        btn.textContent = "综合解析";
      }
    }
  },

  openCreateExamModal() {
    document.getElementById("input-new-exam-name").value = "";
    document.getElementById("input-exam-announcement").value = "";
    document.getElementById("input-announcement-exam-name").value = "";
    // The announcement flow is the primary creation path.
    this.setExamCreateMode("announcement");
    document.getElementById("modal-create-exam").classList.remove("hidden");
  },

  setExamCreateMode(mode) {
    this.examCreateMode = mode;
    const isName = mode === "manual_name";
    document.getElementById("seg-create-exam-name").classList.toggle("active", isName);
    document.getElementById("seg-create-exam-announcement").classList.toggle("active", !isName);
    document.getElementById("form-create-exam-name").classList.toggle("hidden", !isName);
    document.getElementById("form-create-exam-announcement").classList.toggle("hidden", isName);
  },

  async submitCreateExam() {
    if (!this.currentCourse) return;
    const isName = this.examCreateMode === "manual_name";
    const nameEl = document.getElementById("input-new-exam-name");
    const announcementEl = document.getElementById("input-exam-announcement");
    const announcementNameEl = document.getElementById("input-announcement-exam-name");
    const examName = (isName ? nameEl.value : announcementNameEl.value).trim();
    const announcement = announcementEl.value.trim();

    if (isName && !examName) {
      this.toast("请输入考试名称，例如 Exam 1 或 Quiz 1");
      return;
    }
    if (!isName && !announcement) {
      this.toast("请粘贴考试相关的发布信息");
      return;
    }

    const btn = document.getElementById(isName ? "btn-create-exam-name" : "btn-create-exam-announcement");
    btn.disabled = true;
    btn.textContent = isName ? "创建中..." : "解析并创建中...";
    try {
      await this.api(`/api/courses/${this.currentCourse.id}/exams`, "POST", {
        exam_name: examName,
        mode: isName ? "manual_name" : "custom_text",
        custom_input: isName ? "" : announcement,
        selected_ppt_ids: [],
      });
      this.closeModal("modal-create-exam");
      await this.enterCourse(this.currentCourse.id, "exam");
    } catch (err) {
      this.toast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = isName ? "创建考试" : "解析并创建";
    }
  },

  openExamScopeModal(examName = "Exam 1", examId = null) {
    this.editingExamName = examName;
    this.editingExamId = examId;
    document.getElementById("exam-modal-title").textContent = `${examName} · 编辑考试范围`;

    const existing = examId ? this.exams.find((e) => e.id === examId) : null;
    document.getElementById("input-exam-custom").value = existing?.custom_input || "";
    document.getElementById("input-exam-time").value = existing?.exam_time || "";
    document.getElementById("input-exam-location").value = existing?.exam_location || "";
    document.getElementById("select-exam-format").value = existing?.exam_format || "";
    document.getElementById("exam-optional-dropdown").open = Boolean(
      existing && (existing.exam_time || existing.exam_location || existing.exam_format)
    );

    // Populate datalist dropdown suggestions from course syllabus info
    const c = this.currentCourse || {};
    const timeOptions = [c.schedule_time, c.exam_info].filter((v) => v && v.length < 60);
    document.getElementById("datalist-exam-time").innerHTML = timeOptions
      .map((t) => `<option value="${esc(t)}"></option>`)
      .join("");

    const locOptions = [c.classroom].filter(Boolean);
    document.getElementById("datalist-exam-location").innerHTML = locOptions
      .map((l) => `<option value="${esc(l)}"></option>`)
      .join("");

    // Render Textbook Chapters checklist (extracted from PDF TOC metadata or syllabus calendar)
    const chapterEl = document.getElementById("exam-chapter-checklist");
    const existingChapNames = new Set((existing?.textbook_chapters || []).map((ch) => String(ch.chapter || "").trim()));
    const availableChapters = [...(this.textbookTocChapters || [])];
    existingChapNames.forEach((nm) => {
      if (nm && !availableChapters.includes(nm)) availableChapters.push(nm);
    });

    if (!availableChapters.length) {
      chapterEl.innerHTML = `<div style="padding:14px 12px;text-align:center;color:var(--text-muted);font-size:13px;">暂未检测到教材目录章节（上传带目录的教材 PDF 后自动识别）</div>`;
    } else {
      chapterEl.innerHTML = availableChapters
        .map(
          (chName) => `
          <label class="ppt-check-row">
            <input type="checkbox" name="exam-chapter-item" value="${esc(chName)}" ${existingChapNames.has(chName) ? "checked" : ""} />
            <span>${esc(chName)}</span>
          </label>
        `
        )
        .join("");
    }

    // Render PPT checkboxes from Knowledge Base
    const ppts = this.materials.filter((m) => m.category !== "textbook" && m.category !== "syllabus");
    const preCheckedIds = new Set((existing?.matched_ppts || []).map((p) => Number(p.material_id)));
    const checklistEl = document.getElementById("exam-ppt-checklist");

    if (!ppts.length) {
      checklistEl.innerHTML = `
        <div style="padding:14px 12px;text-align:center;color:var(--text-muted);font-size:13px;">
          资料知识库暂无课件，请先前往
          <button type="button" class="text-action-btn" onclick="app.closeModal('modal-exam-scope');app.switchTab('knowledge')">资料知识库</button>
          上传
        </div>
      `;
    } else {
      checklistEl.innerHTML = ppts
        .map(
          (m) => `
          <label class="ppt-check-row">
            <input type="checkbox" name="exam-ppt-item" value="${m.id}" ${preCheckedIds.has(m.id) ? "checked" : ""} />
            <span>${esc(m.title)}</span>
          </label>
        `
        )
        .join("");
    }

    this.setExamMode(existing?.mode === "select_ppt" ? "select_ppt" : "custom_text");
    document.getElementById("modal-exam-scope").classList.remove("hidden");
  },

  setExamMode(mode) {
    this.examMode = mode;
    const isCustom = mode === "custom_text";
    document.getElementById("seg-exam-custom").classList.toggle("active", isCustom);
    document.getElementById("seg-exam-ppt").classList.toggle("active", !isCustom);
    document.getElementById("form-exam-custom").classList.toggle("hidden", !isCustom);
    document.getElementById("form-exam-ppt").classList.toggle("hidden", isCustom);
  },

  async submitExamScope() {
    if (!this.currentCourse) return;
    const isCustom = this.examMode === "custom_text";
    const customInput = document.getElementById("input-exam-custom").value.trim();
    const checkedIds = [...document.querySelectorAll('input[name="exam-ppt-item"]:checked')].map((el) =>
      Number(el.value)
    );
    const checkedChapters = [...document.querySelectorAll('input[name="exam-chapter-item"]:checked')].map((el) =>
      String(el.value).trim()
    );

    if (isCustom && !customInput) {
      this.toast("请输入考试范围描述");
      return;
    }
    if (!isCustom && !checkedIds.length && !checkedChapters.length) {
      this.toast("请至少勾选课本章节或知识库材料");
      return;
    }

    const btnId = isCustom ? "btn-submit-exam-custom" : "btn-submit-exam-ppt";
    const btn = document.getElementById(btnId);
    btn.disabled = true;
    btn.textContent = "分析保存中...";

    try {
      const payload = {
        id: this.editingExamId,
        exam_name: this.editingExamName,
        mode: this.examMode,
        custom_input: customInput,
        selected_ppt_ids: checkedIds,
        selected_chapters: checkedChapters,
        exam_time: isCustom ? "" : document.getElementById("input-exam-time").value.trim(),
        exam_location: isCustom ? "" : document.getElementById("input-exam-location").value.trim(),
        exam_format: isCustom ? "" : document.getElementById("select-exam-format").value,
      };
      await this.api(`/api/courses/${this.currentCourse.id}/exams`, "POST", payload);
      this.closeModal("modal-exam-scope");
      await this.enterCourse(this.currentCourse.id, "exam");
    } catch (err) {
      this.toast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "分析并保存";
    }
  },

  async deleteExamScope(examId) {
    if (!confirm("确定删除该考试吗？")) return;
    await this.api(`/api/exams/${examId}`, "DELETE");
    await this.enterCourse(this.currentCourse.id, "exam");
  },

  viewImage(url, title) {
    document.getElementById("viewer-title").textContent = title;
    document.getElementById("viewer-body").innerHTML = `<img src="${esc(url)}" style="width:100%;height:auto;border-radius:8px;" />`;
    document.getElementById("modal-viewer").classList.remove("hidden");
  },

  // ==================== UI LANGUAGE & API CONFIGURATION ====================

  setUiLang(lang) {
    if (window.StudyPilotI18n) {
      window.StudyPilotI18n.setLanguage(lang);
      this.toast(lang === "zh" ? "界面已切换为中文" : "Interface switched to English");
    }
  },

  async openApiConfigModal() {
    if (window.StudyPilotI18n) window.StudyPilotI18n.applyNow();
    document.getElementById("api-test-result").textContent = "";
    document.getElementById("input-api-key").value = "";
    try {
      const cfg = await this.api("/api/settings/llm");
      document.getElementById("input-api-base-url").value = cfg.base_url || "https://api.deepseek.com";
      document.getElementById("input-api-model").value = cfg.model || "deepseek-chat";
      document.getElementById("api-key-status").textContent = cfg.has_key
        ? `（当前已配置：${cfg.masked_key}）`
        : "（当前未配置）";
    } catch (err) {
      this.toast(err.message);
    }
    document.getElementById("modal-api-config").classList.remove("hidden");
  },

  async testApiConnection() {
    const btn = document.getElementById("btn-test-api");
    const out = document.getElementById("api-test-result");
    btn.disabled = true;
    btn.textContent = "测试中...";
    out.style.color = "var(--text-muted)";
    out.textContent = "正在请求大模型接口...";
    try {
      const res = await this.api("/api/settings/llm/test", "POST", {
        base_url: document.getElementById("input-api-base-url").value.trim(),
        api_key: document.getElementById("input-api-key").value.trim(),
        model: document.getElementById("input-api-model").value.trim(),
      });
      if (res.ok) {
        out.style.color = "#15803d";
        out.textContent = `连接成功 · 延迟 ${res.latency_ms} ms · 响应模型 ${res.model}`;
      } else {
        out.style.color = "#b91c1c";
        out.textContent = `连接失败：${res.error}`;
      }
    } catch (err) {
      out.style.color = "#b91c1c";
      out.textContent = `请求错误：${err.message}`;
    } finally {
      btn.disabled = false;
      btn.textContent = "测试连接";
    }
  },

  async saveApiConfig() {
    const btn = document.getElementById("btn-save-api");
    btn.disabled = true;
    try {
      await this.api("/api/settings/llm", "POST", {
        base_url: document.getElementById("input-api-base-url").value.trim(),
        api_key: document.getElementById("input-api-key").value.trim(),
        model: document.getElementById("input-api-model").value.trim(),
      });
      this.closeModal("modal-api-config");
      this.toast("API 配置已保存");
    } catch (err) {
      this.toast(err.message);
    } finally {
      btn.disabled = false;
    }
  },
};

window.addEventListener("DOMContentLoaded", () => app.init());
