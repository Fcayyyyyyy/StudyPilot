/**
 * StudyPilot Bilingual UI Language Engine (English / Chinese).
 * Translates UI chrome (navigation, modals, buttons, labels, tooltips, placeholders, and toasts)
 * while strictly leaving user-uploaded documents, PDF word layers, AI Markdown guides,
 * quiz stems/options, and KaTeX math untouched.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "studypilot_ui_lang";

  const ZH_TO_EN = {
    // Brand & Navigation
    "我的工作站": "My Workstation",
    "课程信息": "Course Info",
    "课堂工作室": "Classroom Studio",
    "作业工作室": "Homework Studio",
    "备考工作室": "Exam Studio",
    "资料知识库": "Knowledge Base",
    "正在开发中，敬请期待": "Work in Progress — Coming Soon",
    "白天": "Light",
    "黑夜": "Dark",
    "纸质书": "Paper",
    "跟随系统": "System",
    "切换主题": "Switch Theme",
    "设置": "Settings",

    // Lobby
    "卡片排版方式": "Card layout",
    "长方形": "Rectangle",
    "正方形": "Square",
    "长横框": "Wide Row",
    "长方形排版": "Rectangle layout",
    "正方形排版": "Square layout",
    "长横框排版": "Wide row layout",
    "+ 创建课程": "+ Create Course",

    // Create Course Modal
    "创建课程工作室": "Create Course Studio",
    "上传 Syllabus 创建": "Import Syllabus",
    "手动创建": "Manual Setup",
    "点击或拖入课程 Syllabus 文件": "Click or drop a syllabus file here",
    "支持 PDF / DOCX / TXT / MD，自动识别课程信息": "Supports PDF / DOCX / TXT / MD with automatic metadata extraction",
    "从 Google Drive 导入": "Import from Google Drive",
    "取消": "Cancel",
    "创建课程": "Create Course",
    "课程名称": "Course Name",
    "输入课程名称": "Enter course name",
    "解析中...": "Parsing...",

    // Course Info
    "基本信息": "Basic Info",
    "课程简介": "Course Overview",
    "教授相关信息": "Instructor Info",
    "教授姓名": "Instructor",
    "上课时间": "Class Schedule",
    "上课地点": "Classroom",
    "课程日历安排": "Course Calendar",
    "周次": "Week",
    "内容安排": "Topic",
    "备注": "Notes",
    "评分细则": "Grading Breakdown",
    "评分项": "Component",
    "占比": "Weight",
    "待补充": "TBD",
    "暂无": "None",
    "编辑": "Edit",
    "保存": "Save",
    "删除": "Delete",
    "查看": "View",

    // Knowledge Base
    "教材": "Textbook",
    "PPT 排序方式": "PPT sort order",
    "智能编号排序": "Smart Natural Order",
    "按名称 A → Z": "Name A → Z",
    "按名称 Z → A": "Name Z → A",
    "最新上传优先": "Newest First",
    "最早上传优先": "Oldest First",
    "点击或拖入教材文件": "Click or drop textbook file",
    "从 Google Drive 导入教材": "Import Textbook from Google Drive",
    "支持 PDF / DOCX / TXT": "Supports PDF / DOCX / TXT",
    "多选": "Multi-Select",
    "多选删除": "Batch Delete",
    "查看原文件": "Open File",
    "查看原文件 ↗": "Open File ↗",
    "查看源文件 ↗": "Open Source ↗",
    "资料知识库暂无已上传文件": "No files uploaded to the Knowledge Base yet",
    "上传 PPT / 课件": "Upload Slides / Lecture Files",
    "+ 上传课件": "+ Upload Slides",
    "+ 添加或拖入 PPT / PDF / DOCX / TXT": "+ Add or drop PPT / PDF / DOCX / TXT",
    "点击上传课程 Syllabus 文件": "Click to upload course Syllabus file",
    "退出多选": "Exit Select",
    "删除所选": "Delete Selected",

    // Classroom Studio
    "学习空间": "Study Space",
    "进入课堂学习空间": "Enter Classroom Study Space",
    "自主模式": "Manual Mode",
    "全解模式": "Auto Full-Slide",
    "中文字体": "ZH Font",
    "英文字体": "EN Font",
    "默认中文字体": "Default ZH Font",
    "分别调整中英文字体与字号": "Adjust ZH/EN fonts and size",
    "左右互换": "Swap Panes",
    "点击右侧「开始识别」，实时显示课堂英语语音字幕": "Click 'Start Captions' on the right for live English speech captions",
    "输入问题，或划选 PPT 文字提问...": "Ask a question, or highlight slide text...",
    "输入个性化讲解提示词；留空则使用默认提示词": "Optional custom study-guide prompt (leave blank for default)",
    "围绕选中内容继续追问...": "Ask a follow-up about the selected text...",
    "在这里写下你的理解和笔记...": "Write your notes here...",
    "主讲 PPT": "Primary Slides",
    "参考教材": "Reference Textbook",
    "自定义关联文件": "Linked Material",
    "立即解析": "Analyze Now",
    "跳过": "Skip",
    "3 秒后自动全解...": "Auto-analyzing in 3s...",
    "正在加载课件...": "Loading slides...",
    "开始识别": "Start Captions",
    "停止识别": "Stop Captions",
    "清空": "Clear",
    "发送": "Send",
    "翻译": "Translate",
    "自动解析": "Auto-Explain",
    "定向提问": "Direct Ask",
    "高亮": "Highlight",
    "下划线": "Underline",
    "蓝色高亮": "Blue Highlight",
    "绿色高亮": "Green Highlight",
    "红色高亮": "Red Highlight",
    "蓝色下划线": "Blue Underline",
    "绿色下划线": "Green Underline",
    "红色下划线": "Red Underline",
    "删除定位": "Remove Pin",
    "删除标注": "Delete Mark",
    "划选 PPT 单词点「翻译」，生词会显示在这里": "Select a term on the slide and click Translate to save vocabulary here",
    "直接提问，或在左侧 PPT 划选任意文字解析": "Ask a question directly, or highlight slide text to explain",
    "请先在资料知识库上传 PPT 或 PDF 文件": "Please upload a PPT or PDF file in the Knowledge Base first",
    "该文件暂无可预览页面": "No previewable pages available for this file",
    "← 返回": "← Back",

    // Exam Studio
    "创建考试": "Create Exam",
    "+ 添加新的考试": "+ New Exam",
    "粘贴发布信息": "Paste Announcement",
    "填写考试名称": "Enter Exam Name",
    "考试名称": "Exam Name",
    "例如 Exam 1、Quiz 1、Midterm": "e.g., Exam 1, Quiz 1, Midterm",
    "考试名称（选填）": "Exam Name (Optional)",
    "可留空，系统会从发布信息中识别 Exam / Quiz 名称": "Optional — auto-detected from pasted announcement",
    "考试相关发布信息": "Exam Announcement Details",
    "复制老师发布的考试通知、考试范围、时间地点和考试形式等信息": "Paste exam notice, scope, time, location, and format",
    "解析并创建": "Parse & Create",
    "添加考试范围": "Add Exam Scope",
    "修改考试范围": "Edit Exam Scope",
    "发布信息解析": "Announcement Parser",
    "自定义考试范围材料": "Select Scope Materials",
    "考试范围与考试信息描述": "Exam Scope & Details",
    "输入考试考查内容描述，可一并写入考试时间、考试地点和考试形式，系统将自动进行语义分析并匹配资料库内容": "Describe exam topics, time, location, and format for automatic KB matching",
    "分析并保存": "Analyze & Save",
    "课本章节": "Textbook Chapters",
    "知识库材料": "Knowledge Base Materials",
    "选填：考试时间、考试地点与考试形式": "Optional: Exam Time, Location, and Format",
    "考试时间": "Exam Time",
    "考试地点": "Exam Location",
    "考试形式": "Exam Format",
    "考试范围": "Exam Scope",
    "选择或输入考试时间": "Select or enter exam time",
    "选择或输入考试地点": "Select or enter exam location",
    "未选择（选填）": "Not specified (optional)",
    "闭卷笔试": "Closed-Book Written",
    "开卷笔试": "Open-Book Written",
    "半开卷（允许携带笔记页）": "Cheat-Sheet Allowed",
    "上机考试": "Computer-Based Exam",
    "线上测试 (Lockdown Browser)": "Online Exam (LockDown Browser)",
    "口试": "Oral Exam",
    "复习空间": "Review Space",
    "测试空间": "Test Space",
    "进入章节复习与综合解析": "Open unit study guides and comprehensive analysis",
    "进入章节测试与知识自测": "Open unit practice quizzes and auto-grading",
    "进入测试空间 →": "Open Test Space →",
    "← 回到复习空间": "← Back to Review Space",
    "← 返回试题列表": "← Back to Quizzes",
    "+ 添加学习单元": "+ Add Study Unit",
    "自定义学习单元": "Add Custom Study Unit",
    "单元名称": "Unit Name",
    "例如：图论专题复习 / 04-Shortest-Path": "e.g., Graph Basics / 04-Shortest-Path",
    "选择关联文件（PPT / 教材 / 资料）": "Select Linked Files (Slides / Textbook / Notes)",
    "添加": "Add",
    "+ 添加关联文件": "+ Link Files",
    "本章关联文件": "Linked Unit Materials",
    "暂无已关联文件": "No linked files yet",
    "综合解析": "Comprehensive Analysis",
    "重新综合解析": "Regenerate Analysis",
    "生成综合解析": "Generate Study Guide",
    "导入 MD / ZIP": "Import MD / ZIP",
    "文本自定义编辑": "Edit Text",
    "当前考试还没有可学习的章节": "No study units added for this exam yet",
    "当前考试还没有可测试的章节": "No study units available for quizzes yet",
    "请先在复习空间添加或选择学习单元。": "Please add or select a study unit in Review Space first.",
    "请先通过考试公告信息或考试 PPT 完成考试范围解析。": "Please configure the exam scope or add a study unit first.",
    "对应 PPT": "Matched Slides",
    "对应章节": "Textbook Chapters",
    "暂无对应 PPT": "No matched slides",
    "暂未检测到教材目录章节（上传带目录的教材 PDF 后自动识别）": "No textbook TOC chapters detected yet",
    "课程资料知识库暂无可选的教材或 PPT": "No textbooks or slides available in Knowledge Base",
    "知识库暂无可选文件，请先在「资料知识库」上传": "No files available — upload materials in Knowledge Base first",

    // Quiz & Wrong Book
    "+ 添加试题": "+ New Quiz",
    "添加试题": "Generate Practice Quiz",
    "类型": "Difficulty",
    "经典基础题": "Foundational",
    "适中拔高题": "Intermediate",
    "地狱爆难题": "Advanced / Challenging",
    "语言": "Quiz Language",
    "英语": "English",
    "中文": "Chinese",
    "中英双译": "Bilingual (EN + ZH)",
    "题型": "Question Types",
    "选择题": "Multiple Choice",
    "填空题": "Fill-in-the-Blank",
    "判断题": "True / False",
    "选择题作答形式": "Choice mode",
    "单选": "Single Choice",
    "多选": "Multi-Select",
    "混合（单选+多选）": "Mixed (Single + Multi)",
    "自定义": "Custom",
    "5 题": "5 Qs",
    "10 题": "10 Qs",
    "15 题": "15 Qs",
    "20 题": "20 Qs",
    "25 题": "25 Qs",
    "30 题": "30 Qs",
    "35 题": "35 Qs",
    "40 题": "40 Qs",
    "45 题": "45 Qs",
    "50 题": "50 Qs",
    "5-50 整数": "Integer 5-50",
    "题型记忆 ▾": "Presets ▾",
    "+ 保存当前题型分布": "+ Save Current Preset",
    "暂无已保存的分布": "No saved presets",
    "生成试题": "Generate Quiz",
    "试题生成中...": "Generating Quiz...",
    "提交批改": "Submit & Grade",
    "重新作答": "Retake Quiz",
    "错题集": "Wrong-Question Bank",
    "查看错题": "Wrong-Question Bank",
    "← 返回测试空间": "← Back to Test Space",
    "返回错题集": "Return to Wrong Book",
    "返回原题": "Return to Question",
    "针对复习": "Trace in Review Guide",
    "I. 选择题": "I. Multiple Choice",
    "II. 填空题": "II. Fill-in-the-Blank",
    "III. 判断题": "III. True / False",
    "正确答案：": "Correct Answer: ",
    "当前学习单元暂无错题（提交试题批改后，答错的题目会自动收录到这里）。": "No wrong questions in this unit yet (incorrect answers appear here automatically after grading).",
    "提问支线": "Q&A Thread",
    "进入历史分支": "Open Q&A Thread",
    "删除支线": "Delete Thread",
    "退出分支": "Close Thread",
    "笔记": "Note",
    "笔记（高亮）": "Note (Highlight)",
    "笔记（下划线）": "Note (Underline)",
    "已锁定当前选中内容，请在下方输入框输入你的问题。": "Selection locked — type your follow-up question below.",
    "正在通读综合解析并结合教材、PPT 与网络资料生成解释...": "Analyzing study guide, slides, and reference context...",

    // Settings Modal
    "界面语言": "Interface Language",
    "界面显示语言": "UI Display Language",
    "API 配置": "API Configuration",
    "API Base URL（兼容 OpenAI / DeepSeek 接口格式）": "API Base URL (OpenAI / DeepSeek compatible)",
    "输入新的 API Key（留空则保持当前已配置密钥）": "Enter API key (leave blank to keep existing key)",
    "模型名称 (Model)": "Model Name",
    "测试连接": "Test Connection",
    "测试中...": "Testing...",
    "保存配置": "Save Settings",
    "正在请求大模型接口...": "Testing LLM endpoint...",
    "（当前未配置）": "(Not configured)",
    "API 配置已保存": "API settings saved",

    // Google Drive Modal
    "Google Drive 分享链接": "Google Drive Share URL",
    "粘贴 https://drive.google.com/file/d/... 或文件夹 / Docs / Slides 分享链接": "Paste a public Google Drive file, folder, Docs, or Slides URL",
    "请先将文件或文件夹权限设为「知道链接的任何人可查看」；粘贴文件夹链接后会先列出文件供你勾选": "Ensure sharing is set to 'Anyone with the link can view'; folder links list files for selection",
    "全选": "Select All",
    "重试失败项": "Retry Failed",
    "导入": "Import",
    "导入中...": "Importing...",
    "已导入": "Imported",
    "等待中": "Pending",
    "完成": "Done",
    "失败": "Failed",

    // Homework (WIP hidden)
    "添加作业": "Add Assignment",
    "创建作业": "Create Assignment",
    "作业名称": "Assignment Title",
    "作业要求": "Requirements",
    "作业要求文件": "Requirement Files",
    "截止时间 (DDL)": "Deadline (DDL)",
    "分值": "Points",
    "提交要求": "Submission Format",
    "删除作业": "Delete Assignment",
    "← 返回作业列表": "← Back to Assignments",
    "关联的课程知识库资料": "Linked Knowledge Base Materials",
    "选择关联的课程知识库资料": "Link Knowledge Base Materials",
    "1. 作业界面截图（识别 DDL 与相关信息）": "1. Assignment Screenshot (OCR for DDL & metadata)",
    "2. 作业相关要求文件": "2. Assignment Specification Files",
    "点击、拖入或 Ctrl+V 粘贴截图": "Click, drop, or Ctrl+V screenshot",
    "点击上传或 Ctrl+V 粘贴截图": "Click or Ctrl+V screenshot",
    "点击或拖入作业要求文件": "Click or drop requirement files",
    "+ 点击添加作业": "+ Add Assignment",
    "暂未上传作业要求文件": "No requirement files uploaded",
    "支持 PNG / JPG / WEBP": "Supports PNG / JPG / WEBP",
    "待拆分": "Pending",

    // Common Toasts
    "请先选择 Syllabus 文件": "Please select a syllabus file first",
    "请输入课程名称": "Please enter a course name",
    "请至少勾选一种题型": "Please select at least one question type",
    "自定义题量必须为 5-50 之间的整数": "Custom question count must be an integer between 5 and 50",
    "当前单元尚未生成综合解析，已跳转到复习空间": "No study guide generated for this unit yet; switched to Review Space",
  };

  const REGEX_TO_EN = [
    [/^（当前已配置：(.+)）$/, " (Configured: $1)"],
    [/^已选择：(.+)$/, "Selected: $1"],
    [/^已添加学习单元「(.+)」$/, 'Added study unit "$1"'],
    [/^已生成\s*(\d+)\s*道(.+)$/, "Generated $1 questions ($2)"],
    [/^已成功导入\s*(\d+)\s*份资料$/, "Imported $1 material(s)"],
    [/^教材已导入：(.+)$/, "Textbook imported: $1"],
    [/^成功\s*(\d+)\s*份，失败\s*(\d+)\s*份：(.+)$/, "Imported $1, failed $2: $3"],
    [/^连接成功\s*·\s*延迟\s*(\d+)\s*ms\s*·\s*响应模型\s*(.+)$/, "Connected · Latency $1 ms · Model $2"],
    [/^连接失败：(.+)$/, "Connection failed: $1"],
    [/^请求错误：(.+)$/, "Request error: $1"],
    [/^错题集\s*\((\d+)\)$/, "Wrong-Question Bank ($1)"],
    [/^第\s*(\d+)\s*\/\s*(\d+)\s*页$/, "Page $1 / $2"],
    [/^共\s*(\d+)\s*页$/, "$1 pages"],
    [/^(\d+)\s*道题$/, "$1 Qs"],
    [/^得分[：:\s]*(\d+)\s*\/\s*(\d+)$/, "Score: $1 / $2"],
    [/^本单元共收录\s*(\d+)\s*道错题$/, "$1 wrong question(s) recorded in this unit"],
    [/^回到第\s*(\d+)\s*题\s*→$/, "Return to Q$1 →"],
    [/^对\s*(\d+)\s*\/\s*错\s*(\d+)\s*·\s*正确率\s*(\d+)%$/, "Correct $1 / Wrong $2 · Accuracy $3%"],
    [/^点击跳转复习空间针对复习$/, "Jump to corresponding concept in Review Space"],
  ];

  const SKIP_ANCESTOR_SELECTOR = [
    ".katex",
    ".classroom-text-layer",
    ".classroom-word",
    ".classroom-word-layer",
    ".classroom-word-span",
    ".analysis-markdown-body",
    ".quiz-stem-text",
    ".quiz-option-text",
    ".quiz-exp-body",
    ".course-desc-body",
    "[data-no-i18n]",
  ].join(",");

  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  let currentLang = "en";
  let observer = null;
  let scheduled = false;

  function translateString(zhStr, lang) {
    if (lang !== "en") return zhStr;
    const trimmed = zhStr.trim();
    if (!trimmed) return zhStr;
    let translated = ZH_TO_EN[trimmed];
    if (!translated) {
      for (const [re, rep] of REGEX_TO_EN) {
        if (re.test(trimmed)) {
          translated = trimmed.replace(re, rep);
          break;
        }
      }
    }
    if (!translated) return zhStr;
    const leading = zhStr.match(/^\s*/)[0];
    const trailing = zhStr.match(/\s*$/)[0];
    return leading + translated + trailing;
  }

  function shouldSkipElement(el, forAttrs = false) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "PRE") {
      return true;
    }
    if (!forAttrs && tag === "TEXTAREA") {
      return true;
    }
    if (typeof el.closest === "function" && el.closest(SKIP_ANCESTOR_SELECTOR)) {
      return true;
    }
    return false;
  }

  function applyToNode(root, lang) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || shouldSkipElement(parent, false)) continue;
      const curVal = node.nodeValue || "";
      if (!curVal.trim()) continue;
      if (!origTextMap.has(node)) {
        origTextMap.set(node, curVal);
      }
      const base = origTextMap.get(node);
      const next = translateString(base, lang);
      if (node.nodeValue !== next) {
        node.nodeValue = next;
      }
    }

    const attrs = ["placeholder", "title", "aria-label"];
    const elements = root.nodeType === 1 ? [root, ...root.querySelectorAll("*")] : [];
    for (const el of elements) {
      if (shouldSkipElement(el, true)) continue;
      let saved = origAttrMap.get(el);
      if (!saved) {
        saved = {};
        origAttrMap.set(el, saved);
      }
      for (const attr of attrs) {
        if (!el.hasAttribute(attr)) continue;
        const val = el.getAttribute(attr) || "";
        if (!(attr in saved)) {
          saved[attr] = val;
        }
        const next = translateString(saved[attr], lang);
        if (val !== next) {
          el.setAttribute(attr, next);
        }
      }
    }
  }

  function applyNow() {
    scheduled = false;
    if (observer) observer.disconnect();
    try {
      document.documentElement.lang = currentLang === "en" ? "en" : "zh-CN";
      applyToNode(document.body, currentLang);
      document.querySelectorAll("[data-ui-lang]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-ui-lang") === currentLang);
      });
    } finally {
      if (observer && document.body) {
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      }
    }
  }

  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(applyNow);
  }

  function init() {
    const saved = localStorage.getItem(STORAGE_KEY);
    currentLang = saved === "zh" || saved === "en" ? saved : "en";
    observer = new MutationObserver(() => scheduleApply());
    applyNow();
  }

  function setLanguage(lang) {
    const next = lang === "zh" ? "zh" : "en";
    currentLang = next;
    localStorage.setItem(STORAGE_KEY, next);
    applyNow();
  }

  function getLanguage() {
    return currentLang;
  }

  window.StudyPilotI18n = {
    init,
    setLanguage,
    getLanguage,
    applyNow,
    translate: (s) => translateString(String(s || ""), currentLang),
  };
})();
