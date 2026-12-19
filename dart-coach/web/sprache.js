// Sprachausgabe (Caller) und Spracheingabe (Würfe ansagen) auf Deutsch.
// Browser: Web Speech API. Android-App: Brücke „AndroidSpeech“ zu TextToSpeech und Spracheingabe.
(function () {
'use strict';
const A = window.AndroidSpeech || null;
let stimmeName = '', tempo = 1.0, voice = null;

function waehleStimme() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang));
  voice = vs.find(v => v.name === stimmeName) || vs.find(v => /google|anna|petra|markus|yannick|helena/i.test(v.name)) || vs[0] || null;
}
if ('speechSynthesis' in window) { waehleStimme(); speechSynthesis.onvoiceschanged = waehleStimme; }

const Sprache = {
  kannSprechen: () => !!A || 'speechSynthesis' in window,
  stimmen: () => ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)).map(v => v.name) : [],
  einstellen(o) { tempo = o.tempo || 1; stimmeName = o.stimme || ''; waehleStimme(); },

  sprich(text) {
    if (!text) return;
    if (A) { try { A.speak(text, tempo, 'de-DE'); } catch (e) { /* egal */ } return; }
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    if (!voice) waehleStimme();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.rate = tempo; if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  },
  stopp() {
    if (A) { try { A.stop(); } catch (e) { /* egal */ } return; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  },

  kannHoeren: () => !!(A && A.canListen && A.canListen()) || !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  // Hört einmal zu und ruft fertig(text) auf (leerer Text = nichts verstanden)
  hoere(fertig) {
    Sprache.stopp();
    if (A && A.canListen && A.canListen()) {
      window.__sttResult = t => { window.__sttResult = null; fertig(t || ''); };
      window.__sttEnd = () => { if (window.__sttResult) { window.__sttResult = null; fertig(''); } };
      A.listen('de-DE');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { fertig(''); return; }
    const r = new SR();
    let erledigt = false;
    const ende = t => { if (!erledigt) { erledigt = true; fertig(t); } };
    r.lang = 'de-DE'; r.continuous = false; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = e => ende(Array.from(e.results).map(x => x[0].transcript).join(' '));
    r.onerror = () => ende('');
    r.onend = () => ende('');
    try { r.start(); } catch (e) { ende(''); }
  }
};
window.Sprache = Sprache;
})();
