/* ===============================
   GLOBAL ELEMENTS (DECLARE ONCE)
================================ */

const textarea = document.getElementById("textInput");
const typingSpeedEl = document.getElementById("typingSpeed");

const GOAL_RULES = {

  general: {
    minWords: 0,
    idealSentence: [10, 22],
    readingWPM: 200,
    hint: "Balanced writing. Clear and easy to read."
  },

  exam: {
    minWords: 100,
    idealSentence: [8, 16],
    readingWPM: 180,
    hint: "Good for exams. Keep answers clear and to the point."
  },

  news: {
    minWords: 200,
    idealSentence: [12, 20],
    readingWPM: 220,
    hint: "Suitable for news writing. Keep sentences clear and factual."
  },

  blog: {
    minWords: 300,
    idealSentence: [14, 24],
    readingWPM: 240,
    hint: "Good for blog writing. Maintain flow and readability."
  },

  speech: {
    minWords: 150,
    idealSentence: [6, 14],
    readingWPM: 160,
    hint: "Good for speech. Keep sentences short and natural for speaking."
  },

  social: {
    minWords: 30,
    idealSentence: [4, 12],
    readingWPM: 260,
    hint: "Good for social posts. Keep it short, clear and engaging."
  }
};



let keywordTimer = null;



const IDLE_LIMIT = 5000; 

const pageTypeEl = document.getElementById("pageType");
const wordTargetEl = document.getElementById("wordTarget");
const writingGoalEl = document.getElementById("writingMode");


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
if(textarea){
textarea.addEventListener("paste", () => {

  resetTypingSpeed();
}); }


/* Key typing */
if (textarea) {
textarea.addEventListener("keydown", () => {
  const now = Date.now();
  const wordsNow = countUnicodeWordsForSpeed(textarea.value);

  if (!typingStartTime) {
    typingStartTime = now;
    lastWords = wordsNow;
    if (typingSpeedEl) typingSpeedEl.textContent = "Calculating…";
    return;
  }

  clearTimeout(pauseTimer);

  pauseTimer = setTimeout(() => {
    resetTypingSpeed();
  }, 3000);
});
}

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
 const charsNoSpaceEl = document.getElementById("charsNoSpace");



  const sentencesEl = document.getElementById("sentences");
  const paragraphsEl = document.getElementById("paragraphs");
  const pagesEl = document.getElementById("pages");
  const readingTimeEl = document.getElementById("readingTime");
  const speakingTimeEl = document.getElementById("speakingTime");


  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, "").length;
  const wordsArr = text.trim() ? text.trim().split(/\s+/) : [];
  const words = wordsArr.length;

  
  const topWords = document.getElementById("topWords");
const topChars = document.getElementById("topChars");

  
if(topWords) topWords.textContent = words;
if(topChars) topChars.textContent = chars;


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

const fAI = document.getElementById("fAI");

if (floating) {
  if (words > 0) {
    floating.style.display = "flex";
    fWords.textContent = words;
    fChars.textContent = chars;

    if (fAI) {
      const aiVal = document.getElementById("aiPercent")?.textContent || "0%";
      fAI.textContent = aiVal;
    }
  } else {
    floating.style.display = "none";
  }
}


  humanWritingHint(text);



 
/* UX hint */
const uxHint = document.getElementById("uxHint");
if (uxHint) {
  if (words === 0) {
    uxHint.textContent = "Start typing to see live stats.";
  } else if (words < 100) {
    uxHint.textContent = "Good start. Keep writing for better insights.";
  } else if (words < 300) {
    uxHint.textContent = "Readable length. Suitable for short answers.";
  } else {
    uxHint.textContent = "Well-developed content. Ready for review.";
  }
}


const contextBar = document.getElementById("contextBar");
if (contextBar) contextBar.style.display = "none";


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

/* ---------- GOAL HINT CLEAN ---------- */
if (writingGoalEl && goalHintEl) {
  const goal = writingGoalEl.value;
  const rule = GOAL_RULES[goal];

  goalHintEl.textContent = rule.hint;
}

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

const tooUniform = lengths.every(l => Math.abs(l - avg) < 3);


  if (tooUniform) {
    box.style.display = "block";
    box.textContent =
      "Writing feels very structured. Adding natural variation can improve human feel.";
  } else {
    box.style.display = "none";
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
    targetBox.innerHTML =
      `${percent}% complete · ${remaining} words remaining`;
    targetBox.className = "target-info";
    document.body.classList.remove("target-done");
  } 
  else {
    targetBox.innerHTML =
      `✔ Target completed (${Math.abs(remaining)} extra words)`;
    targetBox.className = "target-success";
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
  if (words.length < 10) {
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
"आया","मिला","अपना","अपनी","अपने",
"वाली","वाला","वाले",
"पड़ी","पड़ा","पड़े",
"गया","गई","गए",
"रहा","रही","रहे",
"हुआ","हुई","हुए",
"किया","किए",
"देना","देकर","देते",
"लेना","लेकर","लेते", "खर्च", "किसी", "कार्यक्रम", "घंटा",  "करीब" , "हजार" ,  "दर्शकों"  , "होती" , 
"प्रति", "प्रस्तुति" , "अनेक" , "आयोजित" ,  "बताया" , "प्रस्तुत" , "जाता" , "शर्मा" , "मुख्य" , 

    // English grammar
    , "is","are","was","were","be","been","being",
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
const isEnglish = /^[a-z]{3,}$/.test(word);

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
   chip.textContent = `${word} • ${count}`;

    list.appendChild(chip);
  });

  /* ---------- FOR COPY BUTTONS ---------- */
  window.__KEYWORDS__ = keywords.map(k => k[0]);
}

/* ===============================
   LANGUAGE DETECTION (FINAL)
================================ */

const languageBadge = document.getElementById("languageBadge");

function detectLanguage(text){

  if(!languageBadge) return;

  const t = text.trim();

  if(t.length === 0){
    languageBadge.style.display = "none";
    return;
  }

  languageBadge.style.display = "inline-block";

  const hasHindi = /[\u0900-\u097F]/.test(t);
  const hasEnglish = /[a-zA-Z]/.test(t);

  if(hasHindi && hasEnglish){
   languageBadge.textContent = "Auto: Hindi + English";

  }
  else if(hasHindi){
    languageBadge.textContent = "Hindi";
  }
  else if(hasEnglish){
    languageBadge.textContent = "English";
  }
}
// ===== AI CHECK =====
const aiHindiPatterns = [
"बल्कि","साथ-साथ","अलग-अलग","इसी दौरान","इसी बीच","इसी क्रम में","इसी कड़ी में",
"इसके अलावा","इसके तहत","इसके चलते","ऐसे में","दरअसल","हालांकि","वहीं","वहीं दूसरी ओर",
"कुल मिलाकर","फिलहाल","लगभग","गौरतलब है कि","उल्लेखनीय है कि","बता दें कि",
"जानकारी के अनुसार","आयोजकों के अनुसार","विशेषज्ञों के अनुसार","प्रशासन के अनुसार","सूत्रों के अनुसार",
"इसका उद्देश्य","इसका मकसद","इस पहल का उद्देश्य","एक अनूठी पहल","एक नई शुरुआत",
"एक महत्वपूर्ण कदम","एक बड़ा निर्णय","एक खास कार्यक्रम","एक प्रमुख कारण","एक अहम भूमिका",
"एक बड़ी उपलब्धि","बड़ी संख्या में","लोगों ने बढ़-चढ़कर","शहरवासियों ने","कार्यक्रम का आयोजन",
"कार्यक्रम का समापन","कार्यक्रम में मौजूद","मंच पर उपस्थित","शहर में आयोजित","शहर भर में",
"घर-घर","जगह-जगह","दिन-प्रतिदिन","लगातार बढ़ रहा","तेजी से बढ़ रहा","प्रगति कर रहा",
"संचालित किया जा रहा","किया गया","किया जा रहा","किया गया है","शुरू किया गया",
"प्रारंभ किया गया","समापन हुआ","संपन्न हुआ","आयोजित किया गया","आयोजित किया जा रहा",
"निर्मित किया गया","स्थापित किया गया","अवगत कराया","उल्लेख किया","परिलक्षित हुआ",
"प्राप्त हुआ","व्याख्या की","अवलोकन किया","आवश्यक कदम","महत्वपूर्ण भूमिका","विशेष पहचान",
"समग्र विकास","व्यापक स्तर पर","विभिन्न क्षेत्रों में","अलग-अलग क्षेत्रों में","विविधता और एकता",
"सांस्कृतिक समृद्धि","सामाजिक सहभागिता","नागरिकों की भागीदारी","लोगों की सहभागिता",
"शहर की पहचान","शहर की तस्वीर","शहर की संस्कृति","शहर की विरासत","परंपरा और आधुनिकता",
"नई दिशा","नई ऊंचाइयां","नई संभावनाएं","बेहतर भविष्य","बेहतर व्यवस्था","व्यापक सुधार",
"सशक्तिकरण","प्रोत्साहन","पहल","अभियान","आयोजन","मंच","प्रस्तुति","अभिव्यक्ति","योगदान",
"उपलब्धि","संरचना","प्रबंधन","संचालन","संस्थान","औद्योगिक","औषधि","केंद्र","वरिष्ठ",
"दुर्लभ","श्रृंखला","व्यक्तित्व","समृद्धि","विरासत","परिदृश्य","परिप्रेक्ष्य","दृष्टिकोण",
"प्रेरणा","विस्तार","सहभागिता","प्रतिबद्धता","नागरिक","प्रतिष्ठान","समूह","दल",
"शिक्षण संस्थान","चिकित्सालय","योजना","परियोजना","समापन","प्रारंभ","नवीन","अत्यंत","विशेष",
"आवश्यक","भिन्न","तीव्र","उत्कृष्ट","विशाल","नवीनतम","प्रमुख","अहम","उल्लेखनीय",
"प्रभावी","सकारात्मक","नकारात्मक","उक्त","निम्नलिखित","उपरोक्त","तत्पश्चात","परिणामस्वरूप",
"इस संदर्भ में","इस परिप्रेक्ष्य में","इस क्रम में","इस दिशा में","इस तरह","इस प्रकार",
"इसी तरह","इसी प्रकार","इसी वजह से","इसी कारण","इसी आधार पर","इसके मद्देनजर","मद्देनजर",
"ध्यान में रखते हुए","इस बात पर जोर दिया","जोर दिया गया","रेखांकित किया","स्पष्ट किया",
"सामने आया","बताया गया कि","कहा गया कि","साझा किया","जानकारी दी","आयोजित हुआ",
"संचालित हुआ","प्रारंभ हुआ","समापन हुआ","संपन्न हुआ","विकसित किया गया","बढ़ावा दिया",
"प्रोत्साहित किया","सुनिश्चित किया","कदम उठाया","पहल की","प्रयास किया","प्रयास जारी",
"समग्र रूप से","व्यापक रूप से","बड़े पैमाने पर","छोटे स्तर पर","विभिन्न स्तरों पर",
"स्थानीय स्तर पर","राज्य स्तर पर","राष्ट्रीय स्तर पर","अंतरराष्ट्रीय स्तर पर","प्रभावी रूप से",
"सकारात्मक रूप से","क्रमिक रूप से","निरंतर रूप से","चरणबद्ध तरीके से","व्यवस्थित रूप से",
"सुव्यवस्थित रूप से","बेहतर तरीके से","सुचारु रूप से","प्रभावी ढंग से", "सफलतापूर्वक", 
"उल्लेखनीय रूप से", "ज़" , "मुताबिक" , "बल्कि" , "रुपये" , "अधिक", "भाग" , "—", "धीरे-धीरे"

]; 


const aiEnglishPatterns = [
"startup","startups","initiative","campaign","focus","update","report","data","digital","platform","system","technology","development","management","network","support","training","feedback","monitoring","connect","launch","promotion","service","office","sector","industry","event","project","team","leader","community","engagement","growth","improvement","opportunity","solution","impact","strategy","vision","mission","objective","key role","major step","significant step","important step","unique initiative","new beginning","moving forward","overall","currently","meanwhile","however","therefore","in addition","furthermore","on the other hand","according to","experts say","officials said","sources said","it aims to","the objective is","the purpose is","large number of","rapidly growing","fast growing","has been launched","has been started","has been organized","was conducted","was held","was organized","is being conducted","is being organized","is being developed","is being implemented","plays a key role","plays an important role","major contribution","strong presence","positive response","received appreciation","took part","participated actively","concluded with","ended with","highlighted that","emphasized that","noted that","stated that","shared that","added that","said that","overall impact","future plans","next step","key highlight","main highlight","big achievement","great success","significant achievement","rapid development",
"in this regard","in this context","in this direction","in this way","in this manner","as a result","as a result of this","consequently","thus","hence","at the same time","moving ahead","going forward","in the coming days","in the coming weeks","in the coming months","in the near future","in the long run","in the short term","overall performance","overall development","overall growth","overall improvement","key objective","main objective","primary objective","major objective","core objective","central objective","main purpose","primary purpose","major purpose","key purpose","significant role","crucial role","vital role","pivotal role","key factor","major factor","significant factor","crucial factor","vital factor","plays a significant role","plays a crucial role","plays a vital role","has been implemented","has been introduced","has been initiated","has been carried out","has been developed","has been created","has been designed","has been planned","has been prepared","has been executed","has been completed","has been finalized","has been approved","has been announced","has been shared","has been highlighted","has been emphasized","has been noted","has been stated","has been clarified","has been explained","is being introduced","is being launched","is being carried out","is being created","is being designed","is being planned","is being prepared","is being executed","is being monitored","is being evaluated","is being reviewed","is being assessed","will be implemented","will be introduced","will be launched","will be carried out","will be conducted","will be organized","will be developed","will be created","will be designed","will be planned","will be prepared","will be executed","will be monitored","will be evaluated","will be reviewed","will be assessed","aims to improve","aims to enhance","aims to strengthen","aims to support","aims to promote","aims to provide","aims to ensure","aims to create","aims to develop","aims to build","aims to increase","aims to reduce","aims to address","aims to tackle","aims to resolve","aims to deliver","aims to achieve","aims to establish","aims to expand","aims to accelerate","aims to facilitate","aims to encourage","aims to empower"
];
const aiWords = [...aiHindiPatterns, ...aiEnglishPatterns];

function runAI(){

const el = document.getElementById("textInput");
if(!el) return;

const text = el.value.toLowerCase().trim();

if(!text){
updateAI(0,100,0,0,0);
return;
}

let aiScore = 0;
let humanScore = 0;
let patternHits = 0;

const topAI = document.getElementById("topAI");
if(topAI) topAI.textContent = "0%";


const sentences = text.split(/[.!?।]+/).filter(s=>s.trim());
const wordsArr = text.split(/\s+/).filter(Boolean);


aiWords.forEach(w=>{
if(text.includes(w)){
patternHits++;
aiScore += 1.2;

}
});

/* pattern ratio */
const patternRatio =
  patternHits / (sentences.length || 1);

if (patternRatio > 0.6) aiScore += 8;
else if (patternRatio > 0.3) aiScore += 4;


/* sentence length */
const avgWordsPerSentence =
  wordsArr.length / (sentences.length || 1);

if (avgWordsPerSentence > 22) aiScore += 10;
else if (avgWordsPerSentence < 8) humanScore += 5;

/* repetition */
const words = text.split(/\s+/);
const freq = {};

words.forEach(w=>{
if(w.length<4) return;
freq[w]=(freq[w]||0)+1;
});

let repeat = 0;
Object.values(freq).forEach(v=>{
if(v>=5) repeat++;
});

const repRatio = repeat/(words.length||1);

if(repRatio > 0.08) aiScore += 10;
else humanScore += 6;

/* diversity */
const unique = new Set(words).size;
const diversity = unique/(words.length||1);

if (diversity < 0.35) aiScore += 10;
else if (diversity > 0.55) humanScore += 10;

/* final percent */
let aiPercent =
  Math.round((aiScore/(aiScore+humanScore||1))*100);

aiPercent = Math.max(5, Math.min(aiPercent, 90));

const humanPercent = 100 - aiPercent;

updateAI(
  aiPercent,
  humanPercent,
  patternHits,
  repeat,
  avgWordsPerSentence
);
}


function updateAI(a,h,p,r,s){

document.getElementById("aiPercent").textContent = a + "%";
document.getElementById("humanPercent").textContent = h + "%";
document.getElementById("patternScore").textContent = p;
document.getElementById("repeatScore").textContent = r;
document.getElementById("structureScore").textContent = Math.round(s);

const noteEl = document.getElementById("aiNote");
if(!noteEl) return;

let note = "AI likelihood estimate · Not proof";

if(a <= 20){
  note =
  "A low AI percentage is common in normal human writing. The text may have been written entirely by a person.";
}
else if(a <= 60){
  note =
  "Mixed signals. This result is only an estimate and not proof of AI use.";
}
else{
  note =
  "This text may be AI-generated or AI-assisted. However, this is only an estimate and not definitive proof.";
}

noteEl.textContent = note;

}



// IMPORTANT FIX
window.addEventListener("DOMContentLoaded",()=>{
const el=document.getElementById("textInput");
if(el){
el.addEventListener("input",runAI);
}
});

/* ===============================
   AUTO HEIGHT + SAVE
================================ */

function autoGrowTextarea(el) {
  el.style.height = "auto";

  let newHeight = el.scrollHeight;

  if (newHeight > 700) {
    newHeight = 700;
    el.style.overflowY = "auto";
  } else {
    el.style.overflowY = "hidden";
  }

  el.style.height = newHeight + "px";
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

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();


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
if (textarea) {
  textarea.addEventListener("focus", () => {
    document.body.classList.add("focus-mode");
  });

  textarea.addEventListener("blur", () => {
    document.body.classList.remove("focus-mode");
  });
}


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

pdfjsLib.GlobalWorkerOptions.workerSrc =
"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

async function extractPDF(file){

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({data:buffer}).promise;

  let finalText = "";

  for(let p=1;p<=pdf.numPages;p++){

    const page = await pdf.getPage(p);

    const viewport = page.getViewport({scale:2});

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext:ctx,
      viewport
    }).promise;

   const {data:{text}} = await Tesseract.recognize(
  canvas,
  "hin+eng",
  {
    tessedit_pageseg_mode:6,
    preserve_interword_spaces:1,
    tessedit_char_whitelist:
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789अआइईउऊएऐओऔकखगघचछजझटठडढतथदधनपफबभमयरलवशषसहािीुूेैोौंँः।,-()\"' "
  }
);


    finalText += text + "\n\n";
  }

let t = cleanHindi(finalText);
t = fixHindiPDF(t);
t = finalHindiNewsFix(t);
t = newspaperHardFix(t);

t = fixHindiSpacing(t); 
return t;

}

function cleanHindi(t){

  t = t.replace(/\u00A0/g," ");
  t = t.replace(/[ ]{2,}/g," ");

  t = t.replace(/([क-ह])\s+ि/g,"ि$1");
  t = t.replace(/([क-ह])\s+े/g,"े$1");
  t = t.replace(/([क-ह])\s+ो/g,"ो$1");
  t = t.replace(/([क-ह])\s+ौ/g,"ौ$1");

  t = t.replace(/AT e@“/g,"");
t = t.replace(/<R/g,"");
t = t.replace(/[^\u0900-\u097Fa-zA-Z0-9\s.,:()\-]/g,"");


  t = t.replace(/([\u0915-\u0939])\s+्\s*([\u0915-\u0939])/g,"$1्$2");

  return t.trim();
}

document.getElementById("pdfUpload")
.addEventListener("change", async e=>{

  const file = e.target.files[0];
  if(!file) return;

  const text = await extractPDF(file);

  textarea.value = text;
  textarea.dispatchEvent(new Event("input",{bubbles:true}));
});

/* ===============================
   FINAL NEWS AUTO-CORRECT
================================ */
function finalHindiNewsFix(text){

  const fixes = {
    "SR,": "इंदौर,",
    "SR": "इंदौर",
    "फाइल््स": "फाइल्स",
    "ख्री": "स्त्री",

    "डॉ ": "डॉ. ",
    "डॉ\n": "डॉ.\n",
    "डॉ,": "डॉ.,",
    "डॉ-": "डॉ.-",

    "दृश्य श्रव्य": "दृश्य-श्रव्य",
    "ई. एम. आर. सी.": "ई.एम.आर.सी.",
    "भाईजान ,": "भाईजान,",

    "सन्दर्भ": "संदर्भ",
    "चन्दन": "चंदन"
  };

  Object.keys(fixes).forEach(k=>{
    const r = new RegExp(k,"g");
    text = text.replace(r, fixes[k]);
  });

  return text;
}

/* ===============================
   NEWSPAPER OCR HARD CLEAN
================================ */
function newspaperHardFix(text){

  // 1. junk english caps remove
  text = text.replace(/\b[A-Z]{2,}\b/g,"");

  // 2. random OCR garbage
  text = text.replace(/\b(e|T|R|S|NNR|SRR)\b/g,"");

  // 3. number junk
  text = text.replace(/00 किमी/g,"0 किमी");
  text = text.replace(/\.75/g,"0.75");

  // 4. common OCR hindi fixes
  const fixes = {
    "SR,": "इंदौर,",
    "ख्री": "स्त्री",
    "फाइल््स": "फाइल्स",
    "सन्दर्भ": "संदर्भ",
    "चन्दन": "चंदन",
    "भाईजान ,": "भाईजान,",
    "दृश्य श्रव्य": "दृश्य-श्रव्य",
    "ई. एम. आर. सी.": "ई.एम.आर.सी."
  };

  Object.keys(fixes).forEach(k=>{
    const r = new RegExp(k,"g");
    text = text.replace(r, fixes[k]);
  });

  // 5. broken lines join
  text = text.replace(/\n+/g,"\n");
  text = text.replace(/([क-ह])\n([क-ह])/g,"$1 $2");

  // 6. extra spaces
  text = text.replace(/[ ]{2,}/g," ");

  return text.trim();
}


/* ==========================================
   ULTRA HINDI NEWSPAPER PDF FIX (FINAL)
========================================== */
function fixHindiPDF(text){

  text = text.replace(/\u00A0/g," ");
  text = text.replace(/[ ]{2,}/g," ");

  // matra before letter fix
  text = text.replace(/ि\s*([क-ह])/g,"ि$1");
  text = text.replace(/े\s*([क-ह])/g,"े$1");
  text = text.replace(/ै\s*([क-ह])/g,"ै$1");
  text = text.replace(/ो\s*([क-ह])/g,"ो$1");
  text = text.replace(/ौ\s*([क-ह])/g,"ौ$1");

  // reverse matra order
  text = text.replace(/([क-ह])\s+ि/g,"ि$1");

  // half letter
  text = text.replace(/([\u0915-\u0939])\s+्\s*([\u0915-\u0939])/g,"$1्$2");

  // nukta
  text = text.replace(/([क-ह])\s+़/g,"$1़");


  // punctuation
  text = text.replace(/\s+([,:।])/g,"$1");
  text = text.replace(/([,:।])([^\s])/g,"$1 $2");

  return text.trim();
}
  

function krutiToUnicode(text){

  const replace = (from, to) => {
    const re = new RegExp(from, "g");
    text = text.replace(re, to);
  };

  // basic vowels
  replace("v","अ");
  replace("vk","आ");
  replace("b","इ");
  replace("bh","ई");
  replace("u","उ");
  replace("uw","ऊ");
  replace(",s","ए");
  replace(",","ए");
  replace(";","ओ");

  // consonants
  replace("d","क");
  replace("D","ख");
  replace("x","ग");
  replace("X","घ");
  replace("p","च");
  replace("P","छ");
  replace("t","ज");
  replace("T","झ");
  replace("N","ण");
  replace("n","न");
  replace("m","म");
  replace("y","य");
  replace("j","र");
  replace("l","ल");
  replace("L","ळ");
  replace("s","स");
  replace("S","श");
  replace("h","ह");

  // matras
  replace("k","ा");
  replace("f","ि");
  replace("h","ी");
  replace("q","ु");
  replace("w","ू");
  replace("ks","ो");
  replace("kS","ौ");
  replace("kZ","ं");

  // half
  replace("् ","्");

  // common fixes
  replace("हव","वि");
  replace("हह","हि");
  replace("हवद","विद");
  replace("हवश","विश");
  replace("हवद्य","विद्य");

  return text;
}


/* ===============================
   HINDI WORD SPACING FIX (FINAL)
================================ */
function fixHindiSpacing(text){

  const fixes = {

    // basic joins
    "ह में": "हमें",
    "इन के": "इनके",
    "इस के": "इसके",
    "उन के": "उनके",
    "उन से": "उनसे",
    "कर के": "करके",

    // press note joins
    "केकैरेक्टर": "के कैरेक्टर",
    "कैसेसमझ": "कैसे समझ",
    "जाननेके": "जानने के",
    "केबारे": "के बारे",
    "कोकुछ": "को कुछ",
    "केदौरान": "के दौरान",
    "सेकई": "से कई",
    "उन्होंनेदिए": "उन्होंने दिए",

    "तोहमें": "तो हमें",
    "कोकभी": "को कभी",
    "लगेरहोमुन्ना": "लगे रहो मुन्ना",
    "केछात्रों": "के छात्रों",
    "कोसंबोधित": "को संबोधित",
    "करतेहुए": "करते हुए",
    "उन्होंनेविद्यार्थियों": "उन्होंने विद्यार्थियों",
    "कोबताया": "को बताया",
    "किकैसे": "कि कैसे",
    "कोसमझना": "को समझना",
    "कोविकसित": "को विकसित",
    "केलिए": "के लिए",
    "बारेमें": "बारे में",
    "जाननेकेलिए": "जानने के लिए",
    "इनकेजवाब": "इनके जवाब",
    "ढूढ़नेचाहिए": "ढूढ़ने चाहिए",
    "पढ़तेरहना": "पढ़ते रहना",
    "सेशुरुआत": "से शुरुआत",
    "करकेफिर": "करके फिर",
    "पढ़नेचाहिए": "पढ़ने चाहिए",
    "जिससेहमारी": "जिससे हमारी",
    "सोचनेकी": "सोचने की",
    "शक्तिभी": "शक्ति भी",
    "कोक्रिएटिविटी": "को क्रिएटिविटी",
    "केबारेमें": "के बारे में",
    "बताईगई": "बताई गई",
    "कार्यक्रमकेदौरान": "कार्यक्रम के दौरान",
    "नेसेकई": "ने कई",
    "जिनकेजवाब": "जिनके जवाब",
    "नेकिया": "ने किया",
    "उनकेप्रति": "उनके प्रति" ,

      "कोसंवारा":"को संवारा",
    "सेशुरू":"से शुरू",
    "केजनक":"के जनक",
    "हैकितकनीक":"है कि तकनीक",
    "सबसेबड़ी":"सबसे बड़ी",
    "सबसेप्रभावशाली":"सबसे प्रभावशाली",
    "कोसीधेतौर":"को सीधे तौर",
    "मुनाफेसे":"मुनाफे से",
    "केदौर":"के दौर",
    "कर सकतेहैं":"कर सकते हैं",
    "पेश करतेहैं":"पेश करते हैं",
    "ऐसेप्लेटफॉर्म्स":"ऐसे प्लेटफॉर्म्स",
    "जिन्होंनेनागरिक":"जिन्होंने नागरिक",
    "सेलेकर":"से लेकर",
    "कोछुआ":"को छुआ",
    "वेदेश":"वे देश",
    "चर्चामें":"चर्चा में",
    "अपनेपरोपकार":"अपने परोपकार",
    "कोस्पष्ट":"को स्पष्ट",
    "कहतेहैं":"कहते हैं",
    "बननेके":"बनने के",
    "आपकोबस":"आपको बस",
    "देनेकेसार":"देने के सार",
    "लेना होगो":"लेना होगा",
    "इष्टिकोण हैजिसका":"इष्टिकोण है जिसका",
    "कोखोजना":"को खोजना",
    "उसेभरना":"उसे भरना",
    "बल्किनागरिक":"बल्कि नागरिक",
    "केतीन":"के तीन",
    "जोनागरिकों":"जो नागरिकों",
    "केबीच":"के बीच",
    "अपनेप्रियजनों":"अपने प्रियजनों",
    "निर्धारित करनेकी":"निर्धारित करने की",
    "अनुमतिदेता":"अनुमति देता",
    "सेजोड़ा":"से जोड़ा",
    "केमाध्यम":"के माध्यम",
    "करनेमें":"करने में",
    "कोसशक्त":"को सशक्त",
    "बनानेकी":"बनाने की",
    "जरूरतों कोध्यान":"जरूरतों को ध्यान",
    "कोस्वास्थ्य":"को स्वास्थ्य",
    "जातेहैं":"जाते हैं",
    "कोन केवल":"को न केवल",
    "रहनेमें":"रहने में",
    "अपनेभविष्य":"अपने भविष्य",
    "सेजुड़नेके":"से जुड़ने के",
    "मानना हैकि":"मानना है कि",
    "तोवह":"तो वह",
    "उन्नतिमें":"उन्नति में",
    "कोदूर":"को दूर",
    "जैसेरेस्तरां":"जैसे रेस्तरां",
    "सेजोड़ता":"से जोड़ता",
    "होनेसे":"होने से",
    "पीछेनहीं":"पीछे नहीं",
    "लॉकडाउनके":"लॉकडाउन के",
    "नेपर्यावरण":"ने पर्यावरण",
    "कोभी":"को भी",
    "शिक्षा केक्षेत्र":"शिक्षा के क्षेत्र",
    "सेअधिक":"से अधिक",
    "छात्रों केभविष्य":"छात्रों के भविष्य",
    "कोसंवारनेमें":"को संवारने में",
    "कोसुलभ":"को सुलभ",
    "पहुंचानेमें":"पहुँचाने में",
    "कोडिजिटल":"को डिजिटल",
    "सेबचनेके":"से बचने के",
    "केसफर":"के सफर",
    "नेखुद":"ने खुद",
    "केरूप":"के रूप",
    "मेंटर केरूप":"मेंटर के रूप",
    "करतेहैं":"करते हैं",
    "केनिर्माण":"के निर्माण",
    "केप्रतिजागरूक":"के प्रति जागरूक" 
  };

  Object.keys(fixes).forEach(k=>{
    const r = new RegExp(k,"g");
    text = text.replace(r, fixes[k]);
  });

  // generic smart spacing rules
  text = text.replace(/\b(इन|इस|उन)\s+(के|से|में)\b/g, "$1$2");
  text = text.replace(/\bकर\s+के\b/g,"करके");

  // remove double spaces
  text = text.replace(/[ ]{2,}/g," ");

  return text.trim();
}
