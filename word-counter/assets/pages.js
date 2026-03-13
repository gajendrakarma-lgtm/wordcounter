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

  // Init page-specific features based on elements present
  if (document.getElementById("mainText"))  initCharCounter();
  if (document.getElementById("upscText"))  initUpsc();
  if (document.getElementById("msgBody"))   initContact();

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
  var chars   = raw.length;

  document.getElementById("totalChars").textContent    = chars;
  document.getElementById("noSpaceChars").textContent  = noSpace.length;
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
  var chars    = document.getElementById("upscText").value.length;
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

  // Character counter for textarea
  var msgArea  = document.getElementById("msgBody");
  var charHint = document.getElementById("charHint");
  if (msgArea && charHint) {
    msgArea.addEventListener("input", function () {
      var len = msgArea.value.length;
      charHint.textContent = len + " / 2000";
      charHint.style.color = len > 2000 ? "red" : "";
    });
  }

  // Copy email button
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
/* ================================================
   SSC PAGE
   ================================================ */
if (document.getElementById('sscText')) {

  function sscCountWords() {
    var text = document.getElementById('sscText').value;
    var trimmed = text.trim();
    var words = trimmed === '' ? 0 : trimmed.split(/\s+/).filter(function(w) { return w.length > 0; }).length;
    var chars = text.length;
    var mins = words > 0 ? Math.ceil(words / 200) : 0;

    document.getElementById('wCount').textContent = words;
    document.getElementById('cCount').textContent = chars;
    document.getElementById('rTime').textContent = mins > 0 ? mins + ' min' : '—';

    sscCheckStatus();
  }

  function sscCheckStatus() {
    var words = parseInt(document.getElementById('wCount').textContent) || 0;
    var target = parseInt(document.getElementById('targetSelect').value);
    var box = document.getElementById('statusBox');

    if (words === 0) { box.style.display = 'none'; return; }

    box.style.display = 'block';
    box.className = 'ssc-word-status';

    if (words < target * 0.85) {
      box.classList.add('ssc-status-under');
      box.textContent = '⚠️ ' + (target - words) + ' words aur likhne hain';
    } else if (words <= target * 1.1) {
      box.classList.add('ssc-status-ok');
      box.textContent = '✅ Perfect! ' + words + ' words — target ke andar hai';
    } else {
      box.classList.add('ssc-status-over');
      box.textContent = '❌ ' + (words - target) + ' words zyada ho gaye';
    }
  }

  function toggleSscFaq(el) {
    el.classList.toggle('open');
  }

}