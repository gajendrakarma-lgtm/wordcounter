/**
 * voice-to-text.js  —  Wordcnt.com
 * Uses Web Speech API (Chrome only). No external dependencies.
 * All element IDs prefixed with "vtt" to avoid conflicts.
 */

(function () {
  'use strict';

  /* ── DOM ─────────────────────────────────────────────────── */
  var micBtn     = document.getElementById('vttMicBtn');
  var micLabel   = document.getElementById('vttMicLabel');
  var micZone    = document.getElementById('vttMicZone');
  var output     = document.getElementById('vttOutput');
  var interim    = document.getElementById('vttInterim');
  var status     = document.getElementById('vttStatus');
  var statusText = document.getElementById('vttStatusText');
  var words      = document.getElementById('vttWords');
  var chars      = document.getElementById('vttChars');
  var readTime   = document.getElementById('vttRead');
  var alert      = document.getElementById('vttAlert');
  var navToggle  = document.getElementById('vttNavToggle');
  var nav        = document.getElementById('vttNav');
  var toast      = document.getElementById('vttToast');
  var copyBtn    = document.getElementById('vttCopy');
  var dlBtn      = document.getElementById('vttDownload');
  var clearBtn   = document.getElementById('vttClear');
  var wcBtn      = document.getElementById('vttWC');
  var undoBtn    = document.getElementById('vttUndo');

  /* ── State ───────────────────────────────────────────────── */
  var recognition    = null;
  var isRecording    = false;
  var finalText      = '';
  var undoStack      = [];
  var selectedLang   = 'hi-IN';
  var toastTimer     = null;

  /* ── Mobile Nav ──────────────────────────────────────────── */
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('vtt-nav-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('.vtt-nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('vtt-nav-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ── Language Buttons ────────────────────────────────────── */
  document.querySelectorAll('.vtt-lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.vtt-lang-btn').forEach(function (b) {
        b.classList.remove('vtt-lang-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('vtt-lang-active');
      btn.setAttribute('aria-pressed', 'true');
      selectedLang = btn.dataset.lang;
      if (isRecording) { stopRec(); setTimeout(startRec, 300); }
    });
  });

  /* ── Browser Check ───────────────────────────────────────── */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SR) {
    if (alert) alert.classList.add('vtt-show');
    if (micBtn) { micBtn.disabled = true; micBtn.style.opacity = '0.4'; micBtn.style.cursor = 'not-allowed'; }
    setStatus('err', '⚠️ Chrome browser required');
  } else {
    initSR();
  }

  /* ── Speech Recognition ──────────────────────────────────── */
  function initSR() {
    recognition = new SR();
    recognition.continuous     = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = function () {
      isRecording = true;
      micBtn.classList.add('vtt-on');
      micBtn.setAttribute('aria-pressed', 'true');
      micBtn.setAttribute('aria-label', 'Stop voice recording');
      micZone.classList.add('vtt-listening');
      micLabel.textContent = 'Stop';
      setStatus('live', '🔴 Listening… bolte rahein');
    };

    recognition.onresult = function (e) {
      var itm = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var t = e.results[i][0].transcript;
        if (e.results[i].isFinal) {
          undoStack.push(finalText);
          if (undoStack.length > 60) undoStack.shift();
          finalText += t + ' ';
        } else {
          itm = t;
        }
      }
      output.value = finalText;
      interim.textContent = itm ? '…' + itm : '';
      updateCounts();
      output.scrollTop = output.scrollHeight;
    };

    recognition.onerror = function (e) {
      if (e.error === 'no-speech') return;
      if (e.error === 'not-allowed') {
        setStatus('err', '❌ Microphone permission denied');
        showToast('❌ Mic permission allow karein');
        stopRec(); return;
      }
      setStatus('err', 'Error: ' + e.error);
    };

    recognition.onend = function () {
      if (isRecording) {
        try { recognition.lang = selectedLang; recognition.start(); } catch (e) {}
      } else {
        resetMicUI();
      }
    };
  }

  /* ── Mic Button ──────────────────────────────────────────── */
  if (micBtn) {
    micBtn.addEventListener('click', function () {
      if (!recognition) return;
      if (isRecording) stopRec(); else startRec();
    });
  }

  function startRec() {
    finalText = output.value || '';
    recognition.lang = selectedLang;
    try { recognition.start(); } catch (e) {}
  }

  function stopRec() {
    isRecording = false;
    try { recognition.stop(); } catch (e) {}
    resetMicUI();
  }

  function resetMicUI() {
    micBtn.classList.remove('vtt-on');
    micBtn.setAttribute('aria-pressed', 'false');
    micBtn.setAttribute('aria-label', 'Start voice recording');
    micZone.classList.remove('vtt-listening');
    micLabel.textContent = 'Start';
    interim.textContent = '';
    setStatus('idle', 'Mic click karein aur bolna shuru karein');
  }

  /* ── Status ──────────────────────────────────────────────── */
  function setStatus(state, msg) {
    if (!status || !statusText) return;
    status.classList.remove('vtt-live', 'vtt-err');
    if (state === 'live') status.classList.add('vtt-live');
    if (state === 'err')  status.classList.add('vtt-err');
    statusText.textContent = msg;
  }

  /* ── Counts ──────────────────────────────────────────────── */
  function updateCounts() {
    var txt   = output.value.trim();
    var wc    = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
    var cc    = output.value.length;
    var mins  = wc > 0 ? Math.ceil(wc / 200) : 0;
    if (words)   words.textContent   = wc;
    if (chars)   chars.textContent   = cc;
    if (readTime) readTime.textContent = mins > 0 ? mins + ' min read' : '0 min read';
  }

  if (output) {
    output.addEventListener('input', function () {
      finalText = output.value;
      updateCounts();
    });
  }

  /* ── Undo ────────────────────────────────────────────────── */
  if (undoBtn) {
    undoBtn.addEventListener('click', function () {
      if (!undoStack.length) { showToast('Nothing to undo'); return; }
      finalText = undoStack.pop();
      output.value = finalText;
      interim.textContent = '';
      updateCounts();
      showToast('↩ Undo done');
    });
  }

  /* ── Copy ────────────────────────────────────────────────── */
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!output.value.trim()) { showToast('⚠️ Kuch text nahi hai'); return; }
      navigator.clipboard.writeText(output.value)
        .then(function ()  { showToast('✅ Text copied!'); })
        .catch(function () { output.select(); document.execCommand('copy'); showToast('✅ Copied!'); });
    });
  }

  /* ── Download ────────────────────────────────────────────── */
  if (dlBtn) {
    dlBtn.addEventListener('click', function () {
      if (!output.value.trim()) { showToast('⚠️ Kuch text nahi hai'); return; }
      var blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
      var url  = URL.createObjectURL(blob);
      var a    = document.createElement('a');
      a.href = url;
      a.download = 'wordcnt-voice-' + new Date().toISOString().slice(0,10) + '.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('⬇️ File downloaded!');
    });
  }

  /* ── Word Count → wordcnt.com ────────────────────────────── */
  if (wcBtn) {
    wcBtn.addEventListener('click', function () {
      if (!output.value.trim()) { showToast('⚠️ Kuch text nahi hai'); return; }
      try { sessionStorage.setItem('wc_paste', output.value); } catch (e) {}
      window.open('https://wordcnt.com/', '_blank');
      showToast('🔢 Wordcnt.com open hua!');
    });
  }

  /* ── Clear ───────────────────────────────────────────────── */
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (!output.value.trim()) { showToast('Already empty!'); return; }
      if (isRecording) stopRec();
      undoStack.push(finalText);
      finalText = '';
      output.value = '';
      interim.textContent = '';
      updateCounts();
      showToast('🗑 Cleared!');
    });
  }

  /* ── Keyboard shortcuts ──────────────────────────────────── */
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'M') {
      e.preventDefault();
      if (micBtn && !micBtn.disabled) micBtn.click();
    }
    if (e.key === 'Escape' && isRecording) stopRec();
  });

  /* ── Toast ───────────────────────────────────────────────── */
  function showToast(msg, dur) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('vtt-toast-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('vtt-toast-show'); }, dur || 2400);
  }

  /* ── FAQ Schema (SEO) ────────────────────────────────────── */
  var faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "Kya ye tool bilkul free hai?", "acceptedAnswer": { "@type": "Answer", "text": "Haan. Wordcnt ka Voice to Text tool poori tarah free hai. Koi subscription, koi hidden charge nahi." }},
      { "@type": "Question", "name": "Kya mere voice data safe hai?", "acceptedAnswer": { "@type": "Answer", "text": "100% safe. Ye tool browser ke andar hi kaam karta hai. Koi bhi data hamare ya kisi server pe nahi jaata." }},
      { "@type": "Question", "name": "Kaun se browser mein kaam karta hai?", "acceptedAnswer": { "@type": "Answer", "text": "Google Chrome mein best results milte hain. Edge mein bhi kaam karta hai. Firefox aur Safari support nahi karte." }},
      { "@type": "Question", "name": "Hindi voice typing accurate hai?", "acceptedAnswer": { "@type": "Answer", "text": "Haan. Google ka Speech API Hindi ke liye bahut accurate hai. Clearly bolne pe 90%+ accuracy milti hai." }}
    ]
  };
  var s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(faqSchema);
  document.head.appendChild(s);

  /* ── Init ────────────────────────────────────────────────── */
  updateCounts();

})();
