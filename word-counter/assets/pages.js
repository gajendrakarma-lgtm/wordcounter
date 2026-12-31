function visibleCharacterCount(value) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value)).length;
  }
  return Array.from(value).length;
}

/* ================================================
   pages.js — Wordcnt
   All page-specific JS in one file.
   Add this to ALL static pages:
   <script src="assets/pages.js" defer></script>
   ================================================ */


/* ------------------------------------------------
   COMMON — Year + Active Nav
   Runs on every page
------------------------------------------------ */
document.addEventListener("DOMContentLoaded", function () {

  // Year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Active nav link
  var navLinks = document.querySelectorAll(".top-nav a");
  var url = window.location.pathname;
  navLinks.forEach(function (link) {
    if (link.getAttribute("href") === url) {
      link.classList.add("active");
    }
  });

  // ── Init page-specific features based on elements present ──
  if (document.getElementById("mainText"))   initCharCounter();
  if (document.getElementById("upscText"))   initUpsc();
  if (document.getElementById("msgBody"))    initContact();
  if (document.getElementById("sscText"))    initSsc();
  if (document.getElementById("essayInput")) initEssay();   // ← NEW

});


/* ------------------------------------------------
   CHARACTER COUNTER PAGE
   File: character-counter.html
------------------------------------------------ */

var CC_LIMITS = {
  tw:         280,
  igBio:      150,
  igCap:      2200,
  sms:        160,
  hindiSms:   70,
  metaTitle:  60,
  metaDesc:   155,
  li:         3000
};

function initCharCounter() {
  // textarea already has oninput="updateAll()" so nothing extra needed on init
}

function updateAll() {
  var raw     = document.getElementById("mainText").value;
  var noSpace = raw.replace(/\s/g, "");
  var words   = raw.trim() === "" ? 0 : raw.trim().split(/\s+/).length;
  var lines   = raw === "" ? 0 : raw.split("\n").length;
  var sents   = raw === "" ? 0 : (raw.match(/[.!?।]+/g) || []).length;
  var paras   = raw === "" ? 0 : raw.split(/\n\s*\n/).filter(function (p) {
    return p.trim().length > 0;
  }).length;
  var chars   = visibleCharacterCount(raw);

  document.getElementById("totalChars").textContent    = chars;
  document.getElementById("noSpaceChars").textContent  = visibleCharacterCount(noSpace);
  document.getElementById("wordCount").textContent     = words;
  document.getElementById("lineCount").textContent     = lines;
  document.getElementById("sentenceCount").textContent = sents;
  document.getElementById("paraCount").textContent     = paras;

  _ccPlatform("twRemain",        CC_LIMITS.tw,        chars);
  _ccPlatform("igBioRemain",     CC_LIMITS.igBio,     chars);
  _ccPlatform("igCapRemain",     CC_LIMITS.igCap,     chars);
  _ccPlatform("smsRemain",       CC_LIMITS.sms,       chars);
  _ccPlatform("hindiSmsRemain",  CC_LIMITS.hindiSms,  chars);
  _ccPlatform("metaTitleRemain", CC_LIMITS.metaTitle, chars);
  _ccPlatform("metaDescRemain",  CC_LIMITS.metaDesc,  chars);
  _ccPlatform("liRemain",        CC_LIMITS.li,        chars);
}

function _ccPlatform(id, limit, chars) {
  var el = document.getElementById(id);
  if (!el) return;
  var rem = limit - chars;
  if (rem >= 0) {
    el.textContent = rem + " left";
    el.className   = "cc-remaining " + (rem / limit > 0.2 ? "ok" : "warn");
  } else {
    el.textContent = Math.abs(rem) + " over";
    el.className   = "cc-remaining over";
  }
}


/* ------------------------------------------------
   UPSC PAGE
   File: upsc-answer-word-limit.html
------------------------------------------------ */

function initUpsc() {
  // textarea already has oninput="countWords()" so nothing extra needed
}

function countWords() {
  var text  = document.getElementById("upscText").value.trim();
  var words = text === "" ? 0 : text.split(/\s+/).filter(function (w) {
    return w.length > 0;
  }).length;
  var chars    = visibleCharacterCount(document.getElementById("upscText").value);
  var readMins = words > 0 ? Math.ceil(words / 200) : 0;

  document.getElementById("wCount").textContent = words;
  document.getElementById("cCount").textContent = chars;
  document.getElementById("rTime").textContent  = readMins > 0 ? readMins + " min" : "\u2014";

  checkStatus(words);
}

function checkStatus(wordCount) {
  var words     = wordCount !== undefined ? wordCount : parseInt(document.getElementById("wCount").textContent);
  var target    = parseInt(document.getElementById("targetSelect").value);
  var statusBox = document.getElementById("statusBox");
  if (!statusBox) return;

  var lower = Math.floor(target * 0.85);
  var upper = Math.floor(target * 1.1);

  if (words === 0) {
    statusBox.className   = "upsc-word-status";
    statusBox.textContent = "";
    return;
  }

  if (words >= lower && words <= upper) {
    statusBox.textContent = "\u2705 Perfect! " + words + " words \u2014 within the target range of " + target + " words";
    statusBox.className   = "upsc-word-status upsc-status-ok";
  } else if (words < lower) {
    statusBox.textContent = "\u26A0\uFE0F " + words + " words \u2014 need " + (target - words) + " more words (Target: " + target + ")";
    statusBox.className   = "upsc-word-status upsc-status-under";
  } else {
    statusBox.textContent = "\u274C " + words + " words \u2014 " + (words - target) + " words over the limit (Target: " + target + ")";
    statusBox.className   = "upsc-word-status upsc-status-over";
  }
}

function toggleFaq(el) {
  el.classList.toggle("open");
}


/* ------------------------------------------------
   CONTACT PAGE
   File: contact.html
------------------------------------------------ */

var _TO = "gangsofmedia@gmail.com";

var _SUBJECTS = {
  bug:     "Bug Report \u2014 Wordcnt",
  feature: "Feature Request \u2014 Wordcnt",
  general: "General Feedback \u2014 Wordcnt",
  hindi:   "Hindi Tool Issue \u2014 Wordcnt",
  other:   "Message \u2014 Wordcnt"
};

function initContact() {

  var msgArea  = document.getElementById("msgBody");
  var charHint = document.getElementById("charHint");
  if (msgArea && charHint) {
    msgArea.addEventListener("input", function () {
      var len = msgArea.value.length;
      charHint.textContent = len + " / 2000";
      charHint.style.color = len > 2000 ? "red" : "";
    });
  }

  var copyBtn = document.getElementById("copyEmailBtn");
  var toast   = document.getElementById("copyToast");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      navigator.clipboard.writeText(_TO).then(function () {
        if (toast) {
          toast.classList.add("show");
          setTimeout(function () { toast.classList.remove("show"); }, 2000);
        }
      });
    });
  }
}

function openEmail() {
  var name   = (document.getElementById("senderName")  || {}).value || "";
  var email  = (document.getElementById("senderEmail") || {}).value || "";
  var subKey = (document.getElementById("subjectSel")  || {}).value || "other";
  var body   = (document.getElementById("msgBody")     || {}).value || "";

  if (!body.trim()) {
    alert("Please write your message before sending.");
    return;
  }
  if (body.length > 2000) {
    alert("Message is too long. Please keep it under 2000 characters.");
    return;
  }

  var subject  = _SUBJECTS[subKey] || _SUBJECTS.other;
  var fullBody = "";
  if (name)  fullBody += "Name: "  + name  + "\n";
  if (email) fullBody += "Email: " + email + "\n";
  if (name || email) fullBody += "\n";
  fullBody += body;

  window.location.href = "mailto:" + _TO
    + "?subject=" + encodeURIComponent(subject)
    + "&body="    + encodeURIComponent(fullBody);
}



function initSsc() {
  // textarea already has oninput="sscCountWords()" so nothing extra needed
}

function sscCountWords() {
  var text    = document.getElementById("sscText").value;
  var trimmed = text.trim();
  var words   = trimmed === "" ? 0 : trimmed.split(/\s+/).filter(function (w) {
    return w.length > 0;
  }).length;
  var chars = visibleCharacterCount(text);
  var mins  = words > 0 ? Math.ceil(words / 200) : 0;

  document.getElementById("wCount").textContent = words;
  document.getElementById("cCount").textContent = chars;
  document.getElementById("rTime").textContent  = mins > 0 ? mins + " min" : "\u2014";

  sscCheckStatus();
}

function sscCheckStatus() {
  var words  = parseInt(document.getElementById("wCount").textContent) || 0;
  var target = parseInt(document.getElementById("targetSelect").value);
  var box    = document.getElementById("statusBox");
  if (!box) return;

  if (words === 0) {
    box.style.display = "none";
    return;
  }

  box.style.display = "block";
  box.className     = "ssc-word-status";

  if (words < target * 0.85) {
    box.classList.add("ssc-status-under");
    box.textContent = "\u26A0\uFE0F " + (target - words) + " words aur likhne hain";
  } else if (words <= target * 1.1) {
    box.classList.add("ssc-status-ok");
    box.textContent = "\u2705 Perfect! " + words + " words \u2014 target ke andar hai";
  } else {
    box.classList.add("ssc-status-over");
    box.textContent = "\u274C " + (words - target) + " words zyada ho gaye";
  }
}

function toggleSscFaq(el) {
  el.classList.toggle("open");
}


/* ================================================
   ESSAY WORD COUNT PAGE
   File: essay-word-count.html
   ================================================ */

/* -- State -- */
var _essayTarget = 300;

/* -- Draft Keys -- */
var _DRAFT_KEY   = "wordcnt_essay_draft";
var _TARGET_KEY  = "wordcnt_essay_target";

/* ----------
   INIT
---------- */
function initEssay() {
  _essayLoadDraft();
  _essayInitTargetBtns();
  _essayInitClearBtn();
  _essayInitMobileNav();
  _essayInitCopyStats();
  _essayInitAutoResize();
  _essayInitPaste();
  _essayInitDraftSaving();
  _essayUpdateStats();

  var input = document.getElementById("essayInput");
  if (input) {
    input.addEventListener("input", _essayUpdateStats);
  }
}

/* ----------
   TARGET BUTTONS
---------- */
function _essayInitTargetBtns() {
  var buttons = document.querySelectorAll(".target-btn");
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) {
        b.classList.remove("selected");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("selected");
      btn.setAttribute("aria-pressed", "true");
      _essayTarget = parseInt(btn.dataset.target);
      _essayUpdateStats();
    });
  });
}

/* ----------
   CALCULATIONS
---------- */
function _essayCountWords(text) {
  var trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).filter(function (w) {
    return w.length > 0;
  }).length;
}

function _essayCountChars(text) {
  return visibleCharacterCount(text.replace(/\s/g, ""));
}

function _essayCountSentences(text) {
  var trimmed = text.trim();
  if (trimmed === "") return 0;
  var matches = trimmed.match(/[।.!?]+/g);
  return matches ? matches.length : 0;
}

function _essayCountParas(text) {
  var trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\n\s*\n/).filter(function (p) {
    return p.trim().length > 0;
  }).length;
}

function _essayCalcPages(words) {
  if (words === 0) return "0";
  return (words / 250).toFixed(1);
}

function _essayCalcReadTime(words) {
  if (words === 0) return "\u2014";
  if (words < 200) return Math.ceil((words / 200) * 60) + " sec";
  return Math.ceil(words / 200) + " min";
}

/* ----------
   UPDATE ALL STATS
---------- */
function _essayUpdateStats() {
  var input = document.getElementById("essayInput");
  if (!input) return;

  var text      = input.value;
  var words     = _essayCountWords(text);
  var chars     = _essayCountChars(text);
  var pages     = _essayCalcPages(words);
  var sentences = _essayCountSentences(text);
  var paras     = _essayCountParas(text);
  var readTime  = _essayCalcReadTime(words);

  _essaySet("wordCount",     words);
  _essaySet("charCount",     chars);
  _essaySet("pageCount",     pages);
  _essaySet("sentenceCount", sentences);
  _essaySet("paraCount",     paras);
  _essaySet("readTime",      readTime);

  _essayUpdateProgress(words);
}

function _essaySet(id, val) {
  var el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ----------
   PROGRESS BAR
---------- */
function _essayUpdateProgress(words) {
  var pct = Math.min(100, Math.round((words / _essayTarget) * 100));

  _essaySet("progressLabel", "Progress: " + words + " / " + _essayTarget + " words");
  _essaySet("progressPct",   pct + "%");

  var bar  = document.getElementById("progressBar");
  var role = document.getElementById("progressBarRole");

  if (bar) {
    bar.style.width      = pct + "%";
    bar.style.background = pct >= 100
      ? "linear-gradient(90deg, #10B981, #43E97B)"
      : "linear-gradient(90deg, #6C63FF, #A78BFA)";
  }

  if (role) role.setAttribute("aria-valuenow", pct);

  _essaySet("progressStatus", _essayGetStatus(pct));
}

function _essayGetStatus(pct) {
  if (pct === 0)   return "Start writing your essay\u2026";
  if (pct < 25)    return "\u270D\uFE0F Just getting started \u2014 keep going!";
  if (pct < 50)    return "\uD83D\uDD25 Good progress \u2014 keep it up!";
  if (pct < 75)    return "\uD83D\uDCAA Halfway there \u2014 great work!";
  if (pct < 90)    return "\u26A1 Almost done \u2014 finish strong!";
  if (pct < 100)   return "\uD83C\uDFAF So close! A few more words to go!";
  return                  "\uD83C\uDF89 Target reached! Essay complete!";
}

/* ----------
   CLEAR BUTTON
---------- */
function _essayInitClearBtn() {
  var btn = document.getElementById("clearBtn");
  if (!btn) return;

  btn.addEventListener("click", function () {
    var input = document.getElementById("essayInput");
    if (!input || input.value.trim() === "") return;

    var words = _essayCountWords(input.value);
    if (words > 50) {
      if (!window.confirm("Clear " + words + " words?")) return;
    }

    input.value = "";
    input.focus();
    _essayUpdateStats();
    _essayShowToast("\uD83D\uDDD1\uFE0F Essay cleared");
  });
}

/* ----------
   MOBILE NAV
---------- */
function _essayInitMobileNav() {
  var toggle = document.getElementById("navToggle");
  var links  = document.getElementById("navLinks");
  if (!toggle || !links) return;

  toggle.addEventListener("click", function () {
    var isOpen = links.classList.contains("open");
    links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", !isOpen);
    toggle.textContent = isOpen ? "\u2630" : "\u2715";
  });

  document.addEventListener("click", function (e) {
    if (!toggle.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "\u2630";
    }
  });
}

/* ----------
   COPY STATS BUTTON
---------- */
function _essayInitCopyStats() {
  var statsRow = document.querySelector(".stats-row");
  if (!statsRow) return;

  // Avoid duplicate button on re-init
  if (document.querySelector(".copy-stats-btn")) return;

  var btn = document.createElement("button");
  btn.className   = "copy-stats-btn";
  btn.textContent = "\uD83D\uDCCB Copy Stats";
  btn.setAttribute("aria-label", "Copy essay statistics");
  statsRow.after(btn);

  btn.addEventListener("click", function () {
    var text =
      "Essay Statistics \u2014 Wordcnt.com\n" +
      "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\n" +
      "Words:      " + (document.getElementById("wordCount")     || {}).textContent + "\n" +
      "Characters: " + (document.getElementById("charCount")     || {}).textContent + "\n" +
      "Pages (A4): " + (document.getElementById("pageCount")     || {}).textContent + "\n" +
      "Sentences:  " + (document.getElementById("sentenceCount") || {}).textContent + "\n" +
      "Paragraphs: " + (document.getElementById("paraCount")     || {}).textContent + "\n" +
      "Read Time:  " + (document.getElementById("readTime")      || {}).textContent + "\n" +
      "Target:     " + _essayTarget + " words\n" +
      "Progress:   " + ((document.getElementById("progressPct")  || {}).textContent || "0%");

    navigator.clipboard.writeText(text).then(function () {
      btn.textContent = "\u2705 Copied!";
      setTimeout(function () { btn.textContent = "\uD83D\uDCCB Copy Stats"; }, 2000);
    }).catch(function () {
      btn.textContent = "\u274C Failed";
      setTimeout(function () { btn.textContent = "\uD83D\uDCCB Copy Stats"; }, 2000);
    });
  });
}

/* ----------
   AUTO RESIZE TEXTAREA
---------- */
function _essayInitAutoResize() {
  var input = document.getElementById("essayInput");
  if (!input) return;

  input.addEventListener("input", function () {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 500) + "px";
  });
}

/* ----------
   PASTE DETECTION
---------- */
function _essayInitPaste() {
  var input = document.getElementById("essayInput");
  if (!input) return;

  input.addEventListener("paste", function () {
    setTimeout(function () {
      var words = _essayCountWords(input.value);
      if (words > 0) {
        _essayShowToast("\u2705 " + words + " words pasted!");
      }
      _essayUpdateStats();
    }, 50);
  });
}

/* ----------
   LOCAL STORAGE — DRAFT SAVE
---------- */
function _essayInitDraftSaving() {
  var input   = document.getElementById("essayInput");
  if (!input) return;

  var timer;
  input.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      try {
        localStorage.setItem(_DRAFT_KEY,  input.value);
        localStorage.setItem(_TARGET_KEY, _essayTarget);
      } catch (e) { /* localStorage unavailable */ }
    }, 3000);
  });
}

function _essayLoadDraft() {
  try {
    var savedText   = localStorage.getItem(_DRAFT_KEY);
    var savedTarget = localStorage.getItem(_TARGET_KEY);

    if (savedTarget) {
      _essayTarget = parseInt(savedTarget);
      document.querySelectorAll(".target-btn").forEach(function (btn) {
        btn.classList.remove("selected");
        btn.setAttribute("aria-pressed", "false");
        if (parseInt(btn.dataset.target) === _essayTarget) {
          btn.classList.add("selected");
          btn.setAttribute("aria-pressed", "true");
        }
      });
    }

    if (savedText && savedText.trim() !== "") {
      var input = document.getElementById("essayInput");
      if (input) {
        input.value = savedText;
        _essayUpdateStats();
        _essayShowToast("\uD83D\uDCC4 Draft restored from last session");
      }
    }
  } catch (e) { /* localStorage unavailable */ }
}

/* ----------
   TOAST NOTIFICATION
---------- */
function _essayShowToast(message) {
  var existing = document.querySelector(".essay-toast");
  if (existing) existing.remove();

  var toast = document.createElement("div");
  toast.className   = "essay-toast";
  toast.textContent = message;
  toast.setAttribute("role",     "alert");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);

  requestAnimationFrame(function () {
    toast.classList.add("essay-toast--show");
  });

  setTimeout(function () {
    toast.classList.remove("essay-toast--show");
    setTimeout(function () { toast.remove(); }, 400);
  }, 3000);
}

/* ----------
   FAQ TOGGLE (Essay page)
   Called via onclick="toggleEssayFaq(this)"
---------- */
function toggleEssayFaq(btn) {
  var item   = btn.parentElement;
  var isOpen = item.classList.contains("open");

  // Close all others
  document.querySelectorAll(".faq-item.open").forEach(function (openItem) {
    openItem.classList.remove("open");
    var q = openItem.querySelector(".faq-q");
    if (q) q.setAttribute("aria-expanded", "false");
  });

  // Toggle current
  if (!isOpen) {
    item.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
  }
}

if (location.hostname.endsWith("pages.dev")) {
  const meta = document.createElement("meta");
  meta.name = "robots";
  meta.content = "noindex, nofollow";
  document.head.appendChild(meta);
}