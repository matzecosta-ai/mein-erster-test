// Sprachausgabe (die „Prüferin“ spricht Französisch) und Spracherkennung (Antworten einsprechen).
// Browser: Web Speech API. Android-App: Brücke „AndroidSpeech“ zu TextToSpeech und RecognizerIntent.
(function () {
'use strict';
const A = window.AndroidSpeech || null;
let voice = null, rate = 0.95;

function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find(v => v.lang === 'fr-FR' && /google|amelie|amélie|thomas|audrey|marie/i.test(v.name))
    || vs.find(v => v.lang === 'fr-FR') || vs.find(v => /^fr/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

// Text für die Sprachausgabe säubern (Regieanweisungen in Klammern, Guillemets)
const clean = t => String(t).replace(/\([^)]*\)/g, ' ').replace(/[«»“”]/g, '').replace(/\s+/g, ' ').trim();

let onDone = null;
window.__ttsDone = function () { const f = onDone; onDone = null; if (f) f(); };

const Sprache = {
  canSpeak: () => !!A || 'speechSynthesis' in window,
  setRate(r) { rate = r; },
  speak(text, done) {
    Sprache.stop();
    const t = clean(text); if (!t) { if (done) done(); return; }
    if (A) { onDone = done || null; A.speak(t, rate); return; }
    if (!('speechSynthesis' in window)) { if (done) done(); return; }
    if (!voice) pickVoice();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'fr-FR'; u.rate = rate; if (voice) u.voice = voice;
    if (done) { u.onend = done; u.onerror = done; }
    speechSynthesis.speak(u);
  },
  stop() {
    onDone = null;
    if (A) { try { A.stop(); } catch (e) { /* egal */ } return; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  },

  // ---------- Spracherkennung ----------
  canListen: () => !!(A && A.canListen && A.canListen()) || !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  // cb: { onText(fertigerText, vorläufig), onEnd() } – gibt eine Stopp-Funktion zurück
  listen(cb) {
    Sprache.stop();
    if (A && A.canListen && A.canListen()) {
      window.__sttResult = txt => { cb.onText(txt || '', ''); };
      window.__sttEnd = () => { window.__sttResult = null; cb.onEnd && cb.onEnd(); };
      A.listen('fr-FR');
      return () => {};
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    let active = true, finalText = '';
    const start = () => {
      const r = new SR();
      r.lang = 'fr-FR'; r.continuous = true; r.interimResults = true;
      r.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) finalText += (finalText ? ' ' : '') + res[0].transcript.trim();
          else interim += res[0].transcript;
        }
        cb.onText(finalText, interim);
      };
      r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { active = false; cb.onError && cb.onError(e.error); } };
      // Chrome beendet die Erkennung nach Pausen: solange aktiv, neu starten
      r.onend = () => { if (active) { try { start(); } catch (err) { active = false; cb.onEnd && cb.onEnd(); } } else cb.onEnd && cb.onEnd(); };
      try { r.start(); } catch (err) { active = false; cb.onEnd && cb.onEnd(); }
      Sprache._rec = r;
    };
    start();
    return () => { active = false; try { Sprache._rec && Sprache._rec.stop(); } catch (e) { /* egal */ } };
  }
};
window.Sprache = Sprache;
})();
