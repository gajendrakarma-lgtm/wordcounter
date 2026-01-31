/* ===============================
   GLOBAL ELEMENTS (DECLARE ONCE)
================================ */

const textarea = document.getElementById("textInput");

const typingSpeedEl = document.getElementById("typingSpeed");


const IDLE_LIMIT = 5000; // 5 sec pause allowed

const pageTypeEl = document.getElementById("pageType");
const wordTargetEl = document.getElementById("wordTarget");
const writingGoalEl = document.getElementById("writingGoal");
const goalHintEl = document.getElementById("goalHint");



function countUnicodeWordsForSpeed(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter(w =>
      /[a-zA-Z]/.test(w) || /[\u0900-\u097F]/.test(w)
    ).length;
}
/* ===============================
   TYPING SPEED ENGINE (FINAL)
   Simple • Stable • Human-like
================================ */

let typingStartTime = null;
let lastWords = 0;
let pauseTimer = null;

function resetTypingSpeed() {
  typingStartTime = null;
  lastWords = countUnicodeWordsForSpeed(textarea.value);
  if (typingSpeedEl) typingSpeedEl.textContent = "0 WPM";
}

/* Paste → speed reset */
textarea.addEventListener("paste", () => {
  resetTypingSpeed();
});

/* Key typing */
textarea.addEventListener("keydown", () => {
  const now = Date.now();
  const wordsNow = countUnicodeWordsForSpeed(textarea.value);

  if (!typingStartTime) {
    typingStartTime = now;
    lastWords = wordsNow;
    typingSpeedEl.textContent = "Calculating…";
    return;
  }

  clearTimeout(pauseTimer);

  pauseTimer = setTimeout(() => {
    resetTypingSpeed();
  }, 3000);
});

/* Live WPM calculation */
setInterval(() => {
  if (!typingStartTime) return;

  const wordsNow = countUnicodeWordsForSpeed(textarea.value);
  const typedWords = wordsNow - lastWords;

  if (typedWords < 5) {
    typingSpeedEl.textContent = "Calculating…";
    return;
  }

  const minutes = (Date.now() - typingStartTime) / 60000;
  let wpm = Math.round(typedWords / minutes);

  if (!isFinite(wpm) || wpm < 0) wpm = 0;
  if (wpm > 180) wpm = 180;

  typingSpeedEl.textContent = `${wpm} WPM`;
}, 1000);


/* ===============================
   ANIMATED NUMBER
================================ */

function animateNumber(el, newValue) {
  if (!el) return;

  const current = parseInt(el.textContent) || 0;
  if (current === newValue) return;

  const diff = newValue - current;
  const step = Math.abs(diff) > 20 ? Math.round(diff / 8) : diff;
  let value = current;

  const timer = setInterval(() => {
    value += step;

    if (
      (step > 0 && value >= newValue) ||
      (step < 0 && value <= newValue)
    ) {
      value = newValue;
      clearInterval(timer);
    }

    el.textContent = value;
  }, 20);
}

/* ===============================
   MAIN COUNTER
================================ */

function countText() {
  if (!textarea) return;

  const text = textarea.value;

  detectLanguage(text);

  const wordsEl = document.getElementById("words");
  const charsEl = document.getElementById("chars");
  const charsNoSpaceEl = document.getElementById("noSpaceChars");


  const sentencesEl = document.getElementById("sentences");
  const paragraphsEl = document.getElementById("paragraphs");
  const pagesEl = document.getElementById("pages");
  const readingTimeEl = document.getElementById("readingTime");
  const speakingTimeEl = document.getElementById("speakingTime");

  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, "").length;
  const wordsArr = text.trim() ? text.trim().split(/\s+/) : [];
  const words = wordsArr.length;

  const sentences = text.split(/[.!?।]+/).filter(s => s.trim()).length;
  const paragraphs = text.split(/\n+/).filter(p => p.trim()).length;

  animateNumber(wordsEl, words);
  animateNumber(charsEl, chars);
  animateNumber(charsNoSpaceEl, charsNoSpace);

  if (sentencesEl) animateNumber(sentencesEl, sentences);
  if (paragraphsEl) animateNumber(paragraphsEl, paragraphs);

// Floating stats update (PRO THRESHOLD)
const fWords = document.getElementById("fWords");
const fChars = document.getElementById("fChars");
const floating = document.getElementById("floatingStats");

if (words > 20) {
  floating.style.display = "flex";
  fWords.textContent = words;
  fChars.textContent = chars;
} else {
  floating.style.display = "none";

  humanWritingHint(text);

}

/* ===============================
   HUMAN WRITING SIGNAL (SAFE)
================================ */

function humanWritingHint(text) {
  const box = document.getElementById("writingHint");
  if (!box) return;

  const sentences = text.split(/[.!?।]+/).filter(s => s.trim());
  if (sentences.length < 5) {
    box.style.display = "none";
    return;
  }

  const lengths = sentences.map(s => s.trim().split(/\s+/).length);
  const avg = lengths.reduce((a,b)=>a+b,0) / lengths.length;

  const tooUniform = lengths.every(l => Math.abs(l - avg) < 2);

  if (tooUniform) {
    box.style.display = "block";
    box.textContent =
      "Writing feels very structured. Adding natural variation can improve human feel.";
  } else {
    box.style.display = "none";
  }
}


const signals = getWritingSignals(text, "news"); // or exam/blog

const signalBox = document.getElementById("writingSignals");
if (signalBox && signals) {
  signalBox.innerHTML = `
    <div><strong>Tone:</strong> ${signals.tone}</div>
    <div><strong>Avg sentence:</strong> ${signals.avgSentence} words</div>
    <div style="color:#64748b;font-size:13px">
      ${signals.hint}
    </div>
  `;
}

const uxHint = document.getElementById("uxHint");

if (words === 0) {
  uxHint.textContent = "Start typing to see live stats.";
}
else if (words < 100) {
  uxHint.textContent = "Good start. Keep writing for better insights.";
}
else if (words < 300) {
  uxHint.textContent = "Readable length. Suitable for short answers.";
}
else {
  uxHint.textContent = "Well-developed content. Ready for review.";
}


const contextBar = document.getElementById("contextBar");

if (words < 100) {
  contextBar.style.display = "none";
} 
else if (words < 300) {
  contextBar.style.display = "block";
  contextBar.textContent = "Good start. Add more detail for clarity.";
}
else {
  contextBar.style.display = "block";
  contextBar.textContent = getWritingContext(words);
}


  /* ---------- PAGES ---------- */
  let pages = "0";
  if (words > 0 && pageTypeEl) {
    const wpp = parseInt(pageTypeEl.value, 10);
    if (!isNaN(wpp) && wpp > 0) {
      const rawPages = words / wpp;
      pages = rawPages < 0.01 ? "< 0.01" : rawPages.toFixed(2);
    }
  }
  if (pagesEl) pagesEl.textContent = pages;

  /* ---------- READING / SPEAKING ---------- */
  if (words === 0) {
    if (readingTimeEl) readingTimeEl.textContent = "—";
    if (speakingTimeEl) speakingTimeEl.textContent = "—";
  } else {
    const readingWPM =
      parseInt(document.getElementById("readingSpeed")?.value) || 200;
    const speakingWPM =
      parseInt(document.getElementById("speakingSpeed")?.value) || 130;

    const rSec = Math.round((words / readingWPM) * 60);
    const sSec = Math.round((words / speakingWPM) * 60);

    if (readingTimeEl) {
      readingTimeEl.textContent =
        rSec < 60
          ? `${rSec} sec`
          : `${Math.floor(rSec / 60)} min ${rSec % 60} sec`;
    }

    if (speakingTimeEl) {
      speakingTimeEl.textContent =
        sSec < 60
          ? `${sSec} sec`
          : `${Math.floor(sSec / 60)} min ${sSec % 60} sec`;
    }
  }

  /* ---------- WORD TARGET ---------- */
  updateWordTarget(words);

  /* ---------- KEYWORDS (DEBOUNCED) ---------- */
  clearTimeout(keywordTimer);
  keywordTimer = setTimeout(() => calculateKeywords(text), 300);


  /* ---------- GOAL BASED LOGIC ---------- */
if (writingGoalEl && goalHintEl) {
  const goal = writingGoalEl.value;
  const rule = GOAL_RULES[goal];

  const avgSentence = analyzeSentences(text);

  let messages = [];

  if (words < rule.minWords) {
    messages.push(`Write at least ${rule.minWords} words.`);
  }

  if (
    avgSentence &&
    (avgSentence < rule.idealSentence[0] ||
     avgSentence > rule.idealSentence[1])
  ) {
    messages.push(
      `Ideal sentence length: ${rule.idealSentence[0]}–${rule.idealSentence[1]} words.`
    );
  }

  goalHintEl.textContent =
    messages.length ? messages.join(" ") : rule.hint;
}
}

/* ===============================
   WORD TARGET ENGINE
================================ */

function updateWordTarget(words) {
  const targetBox = document.getElementById("targetStatus");
  if (!wordTargetEl || !targetBox) return;

  const target = parseInt(wordTargetEl.value, 10);

  if (!target) {
    targetBox.innerHTML = "";
    document.body.classList.remove("target-done");
    return;
  }

  const remaining = target - words;
  const percent = Math.min(100, Math.round((words / target) * 100));

  if (remaining > 0) {
    targetBox.innerHTML = `
      <span style="color:#2563eb">
        ${percent}% complete · ${remaining} words remaining
      </span>
    `;
    document.body.classList.remove("target-done");
  } else {
    targetBox.innerHTML = `
      <span style="color:#16a34a;font-weight:600">
        ✔ Target completed (${Math.abs(remaining)} words extra)
      </span>
    `;
    document.body.classList.add("target-done");
  }
}

/* ===============================
   KEYWORDS ENGINE
================================ */
function calculateKeywords(text) {
  const wrapper = document.getElementById("keywordsWrapper");
  const list = document.getElementById("keywords");
  if (!wrapper || !list) return;

  /* ---------- CLEAN TEXT ---------- */
  const words = text
    .toLowerCase()
    .replace(/[।॥]/g, " ")
    .replace(/[^a-z\u0900-\u097F\s]/gi, " ")
    .split(/\s+/)
    .filter(Boolean);

  /* ---------- MIN WORD LIMIT ---------- */
  if (words.length < 40) {
    wrapper.style.display = "none";
    list.innerHTML = "";
    return;
  }

  /* ---------- STOP WORDS (GRAMMAR) ---------- */
  const STOP_WORDS = new Set([
    // Hindi grammar
    "है","हैं","था","थी","थे","हो","होगा","होगी",
    "और","या","लेकिन","क्योंकि",
    "का","की","के","में","से","पर","को","ने",
    "यह","वह","ये","वे",
    "कर","किया","किए","करना",
    "रहा","रही","रहे",
    "भी","ही","तो","तक", "अंदर","अधिक","अब","अभी","अगर","अगला","अपनी","अपने","अपनेआप","अनुसार","अन्य",
"आदि","आप","आपका","आपकी","आपके","आपस",
"इधर","इन","इन्हीं","इन्हें","इन्हों","इसका","इसकी","इसके","इसमें","इससे",
"उधर","उन","उन्हीं","उन्हें","उन्होंने","उनका","उनकी","उनके",
"एक","एवं",
"ऐसा","ऐसे",
"और",
"कई","कर","करता","करती","करते","करना","करने","करें","कहा","का","काफी","कि","किया","किए","क्यों","कोई","कौन",
"जब","जहां","जैसा","जैसे","जो",
"तक","तब","तरह","था","थी","थे","तो",
"दिया","दिए","दो","द्वारा",
"न","नहीं","ना","नीचे",
"पर","पहले","पूरा",
"फिर",
"बना","बने","बनाना","बल्कि","बहुत","बाद",
"भी",
"मगर","मैं","मेरा","मेरी","मेरे",
"यदि","यह","यहां","यही","या",
"लिए","लेकिन",
"व","वह","वे",
"सकता","सकती","सकते","सबसे","सभी","साथ","से",
"है","हैं","हो","होगा","होगी","होंगे","होना","होने",

    // English grammar
    "is","are","was","were","be","been","being",
    "the","a","an","and","or","but",
    "to","of","in","on","for","with",
    "this","that","these","those",
    "as","by","from","at"
  ]);

  /* ---------- BANNED / SEO-USELESS WORDS ---------- */
  const BANNED_KEYWORDS = new Set([
    // Hindi generic
    "काम","समय","वर्ष","दिन","महीना",
    "संस्थान","संगठन","विभाग",
    "प्रकार","तरीका","प्रक्रिया","प्रणाली",
    "स्थिति","स्तर","परिणाम","प्रभाव",
    "क्षेत्र","भाग","समूह",
    "चीज","बात","मामला","कारण","रूप","तरह",
    "लोग","लोगों","छात्र","विद्यार्थी","स्टूडेंट",
    "साथ","ज्यादा","कम","बहुत","काफी","सिर्फ","लगातार",
    "राष्ट्रीय","अंतरराष्ट्रीय","ग्लोबल","लोकल", 'देशों', 'प्रोफेसर', "मिलकर", "दुनिया", "बच्चों", 'स्टूडेंट्स', "करने", 
"जुड़े", "पहचान", "आपको", "उन्होंने", "क्या", "नहीं", "जैसे", 

    // English generic
    "work","time","year","day","month",
    "system","process","method","type",
    "area","level","result","effect",
    "thing","way","kind",
    "people","users","students","readers",
    "more","less","very","much","many",
    "new","old","big","small",
    "national","international","global","local", "a","about","above","after","again","against","all","am","an","and","any","are","aren't","as","at",
"be","because","been","before","being","below","between","both","but","by",
"can","can't","could","couldn't",
"did","didn't","do","does","doesn't","doing","don't","down","during",
"each",
"few","for","from","further",
"had","hadn't","has","hasn't","have","haven't","having","he","he'd","he'll","he's","her","here","here's","hers","herself","him","himself","his","how","how's",
"i","i'd","i'll","i'm","i've","if","in","into","is","isn't","it","it's","its","itself",
"let's",
"me","more","most","mustn't","my","myself",
"no","nor","not",
"of","off","on","once","only","or","other","ought","our","ours","ourselves","out","over","own",
"same","she","she'd","she'll","she's","should","shouldn't","so","some","such",
"than","that","that's","the","their","theirs","them","themselves","then","there","there's","these","they","they'd","they'll","they're","they've","this","those","through","to","too",
"under","until","up",
"very",
"was","wasn't","we","we'd","we'll","we're","we've","were","weren't","what","what's","when","when's","where","where's","which","while","who","who's","whom","why","why's","with","won't","would","wouldn't",
"you","you'd","you'll","you're","you've","your","yours","yourself","yourselves",
  ]);

  /* ---------- COUNT FREQUENCY ---------- */
  const freq = {};

  words.forEach(word => {
    if (STOP_WORDS.has(word)) return;
    if (BANNED_KEYWORDS.has(word)) return;

    const isHindi = /^[\u0900-\u097F]{4,}$/.test(word);
    const isEnglish = /^[a-z]{4,}$/.test(word);

    if (!isHindi && !isEnglish) return;

    freq[word] = (freq[word] || 0) + 1;
  });

  /* ---------- FINAL KEYWORDS ---------- */
  const keywords = Object.entries(freq)
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  if (!keywords.length) {
    wrapper.style.display = "none";
    list.innerHTML = "";
    return;
  }

  /* ---------- RENDER ---------- */
  wrapper.style.display = "block";
  list.innerHTML = "";

  keywords.forEach(([word, count]) => {
    const chip = document.createElement("span");
    chip.className = "keyword-chip";
    chip.textContent = `${word} ${count}`;
    list.appendChild(chip);
  });

  /* ---------- FOR COPY BUTTONS ---------- */
  window.__KEYWORDS__ = keywords.map(k => k[0]);
}

/* ===============================
   LANGUAGE DETECTION
================================ */

function detectLanguage(text) {
  const badge = document.getElementById("languageBadge");
  if (!badge) return;

  if (!text.trim()) {
    badge.textContent = "Language detected";
    return;
  }

  const hasHindi = /[\u0900-\u097F]/.test(text);
  const hasEnglish = /[A-Za-z]/.test(text);

  if (hasHindi && hasEnglish) badge.textContent = "Language: Mixed";
  else if (hasHindi) badge.textContent = "Language: Hindi";
  else if (hasEnglish) badge.textContent = "Language: English";
  else badge.textContent = "Language detected";
}

/* ===============================
   AUTO HEIGHT + SAVE
================================ */

function autoGrowTextarea(el) {
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 420) + "px";
}


const STORAGE_KEY = "wordcnt_text";

window.addEventListener("load", () => {
  if (!textarea) return;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    textarea.value = saved;
    autoGrowTextarea(textarea);
    countText();
  }
});

if (textarea) {
  textarea.addEventListener("input", () => {
    localStorage.setItem(STORAGE_KEY, textarea.value);
    autoGrowTextarea(textarea);
    countText();
    
  });
}

/* ===============================
   EVENTS
================================ */

document.getElementById("readingSpeed")?.addEventListener("change", countText);
document.getElementById("speakingSpeed")?.addEventListener("change", countText);
pageTypeEl?.addEventListener("change", countText);
wordTargetEl?.addEventListener("change", countText);

document.getElementById("year").textContent =
  new Date().getFullYear();

/* ===============================
   ACTIONS
================================ */

function copyText() {
  if (!textarea || !textarea.value.trim()) return;
  navigator.clipboard.writeText(textarea.value);
}

function clearText() {
  textarea.value = "";
  localStorage.removeItem(STORAGE_KEY);
  resetTypingSpeed();   
  countText();
  autoGrowTextarea(textarea);
}


function toggleMenu() {
  document.getElementById("mobileMenu").classList.toggle("open");
}
textarea.addEventListener("focus", () => {
  document.body.classList.add("focus-mode");
});

textarea.addEventListener("blur", () => {
  document.body.classList.remove("focus-mode");
});


document.addEventListener("DOMContentLoaded", () => {
  if (textarea) {
    autoGrowTextarea(textarea);
    countText();
  }
});
/* ===============================
   KEYWORD EXPORT
================================ */

function getCurrentKeywords() {
  const chips = document.querySelectorAll(".keyword-chip span:first-child");
  return Array.from(chips).map(el => el.textContent.trim());
}

// 1️⃣ Comma separated (last comma INCLUDED)
function copyKeywordsComma() {
  if (!window.__KEYWORDS__) return;
  navigator.clipboard.writeText(
    window.__KEYWORDS__.join(", ") + ","
  );
}

function copyKeywordsHashtag() {
  if (!window.__KEYWORDS__) return;
  navigator.clipboard.writeText(
    window.__KEYWORDS__.map(k => `#${k}`).join(" ")
  );
}
const GOAL_RULES = {
  general: {
    minWords: 0,
    idealSentence: [10, 22],
    readingWPM: 200,
    hint: "Balanced writing for general use."
  },
  exam: {
    minWords: 100,
    idealSentence: [8, 16],
    readingWPM: 180,
    hint: "Short, clear sentences work best in exams."
  },
  news: {
    minWords: 200,
    idealSentence: [12, 20],
    readingWPM: 220,
    hint: "News prefers clarity and medium-length sentences."
  },
  blog: {
    minWords: 300,
    idealSentence: [14, 24],
    readingWPM: 240,
    hint: "Blogs work best with readable flow."
  },
  speech: {
    minWords: 150,
    idealSentence: [6, 14],
    readingWPM: 160,
    hint: "Speeches should sound natural when spoken."
  },
  social: {
    minWords: 30,
    idealSentence: [4, 12],
    readingWPM: 260,
    hint: "Social content should be punchy and short."
  }
};

function getWritingSignals(text, goalType = "general") {
  const rule = GOAL_RULES[goalType] || GOAL_RULES.general;

  const sentences = text
    .split(/[.!?।]+/)
    .filter(s => s.trim());

  if (sentences.length === 0) return null;

  const lengths = sentences.map(s =>
    s.trim().split(/\s+/).length
  );

  const avg =
    lengths.reduce((a, b) => a + b, 0) / lengths.length;

  let tone = "Balanced";
  if (avg < rule.idealSentence[0]) tone = "Very short / Conversational";
  else if (avg > rule.idealSentence[1]) tone = "Formal / Structured";

  return {
    tone,
    avgSentence: Math.round(avg),
    hint: rule.hint
  };
}

function getWritingContext(words) {
  const mode = document.getElementById("writingMode")?.value || "general";

  const rule = GOAL_RULES[mode];

  if (!rule) return "Balanced writing.";

  if (words < rule.minWords) {
    return `Too short for ${mode}. Aim for ${rule.minWords}+ words.`;
  }

  return `Suitable for ${mode}. ${rule.hint}`;
}

function analyzeSentences(text) {
  const sentences = text
    .split(/[.!?।]+/)
    .map(s => s.trim())
    .filter(Boolean);

  if (!sentences.length) return 0;

  const totalWords = sentences.reduce(
    (sum, s) => sum + s.split(/\s+/).length,
    0
  );

  return Math.round(totalWords / sentences.length);
}
document.getElementById("writingMode")?.addEventListener("change", countText);
