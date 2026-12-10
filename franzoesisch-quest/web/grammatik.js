// Grammatik-Check für gesprochene/getippte Antworten.
// 1) App-eigene Regeln für typische Fehler deutschsprachiger Lernender (offline, Erklärungen auf Deutsch)
// 2) LanguageTool (api.languagetool.org, kostenlos, ohne Schlüssel) – nur wenn online und in den Einstellungen erlaubt.
(function () {
'use strict';
const SUBJ = 'soit|soient|sois|soyons|soyez|aie|aies|ait|aient|ayons|ayez|fasse|fasses|fassent|puisse|puisses|puissent|aille|ailles|aillent|veuille|veuillent|sache|sachent|vienne|viennent|prenne|prennent|doive|doivent';
const IND = 'est|sont|es|suis|a|as|ai|ont|avons|avez|va|vas|vais|vont|peut|peux|peuvent|fait|fais|font|veut|veux|veulent|doit|dois|sait|sais|savent|vient|viennent|prend|prennent|sera|seront|aura|auront';
// Subjekt + Leerzeichen (bzw. j'/c' ohne Leerzeichen), damit danach ein ganzes Verb folgen muss
const PRON = "(?:(?:je|tu|il|elle|on|nous|vous|ils|elles|ce|cela|ça|les\\s+\\S+|la\\s+\\S+|le\\s+\\S+|l['’]\\S+)\\s+|j['’]|c['’])";
const COND = 'aurais|aurait|aurions|auriez|auraient|serais|serait|serions|seriez|seraient|pourrais|pourrait|pourrions|pourriez|pourraient|voudrais|voudrait|ferais|ferait|irais|irait|devrais|devrait|saurais|saurait|aimerais|aimerait|aurions|viendrais|viendrait';
const FUT = 'aurai|auras|aura|aurons|aurez|auront|serai|seras|sera|serons|serez|seront|pourrai|pourra|ferai|fera|irai|ira|trouverai|trouvera|aurons|devrai|devra|voudrai|voudra|viendrai|viendra';
// nur Verben, die nie transitiv mit „avoir“ stehen (also nicht sortir, monter … : „elle a sorti le chien“ ist richtig)
const ETRE_VERBEN = 'allé|allée|allés|allées|venu|venue|venus|venues|parti|partie|partis|resté|restée|restés|arrivé|arrivée|arrivés|né|née|nés|mort|morte|morts|tombé|tombée|tombés|devenu|devenue|devenus';

// [Muster, Erklärung, Vorschlag, (optional) Ausschluss: Muster für die ~30 Zeichen davor, (optional) true = hört man nicht]
const REGELN = [
  [`\\b(je|tu|il|elle|on|nous|vous|ils|elles)\\s+(pense|penses|pensons|pensez|pensent|crois|croit|croyons|croyez|croient|trouve|trouves|trouvons|trouvez|trouvent)\\s+qu(?:e\\s+|['’])(?:\\S+\\s+){0,2}?(${SUBJ})\\b`, 'Nach bejahtem „je pense / crois / trouve que“ steht der Indikativ, nicht der Subjonctif.', 'je pense que c\'est …'],
  [`\\bne\\s+(pense|penses|pensons|pensez|pensent|crois|croit|croyons|croyez|croient|trouve|trouves|trouvent)\\s+pas\\s+qu(?:e\\s+|['’])(?:c['’]est|${PRON}(?:${IND}))\\b`, 'Nach verneintem „je ne pense / crois pas que“ steht der Subjonctif.', 'je ne pense pas que ce soit …'],
  [`\\b(bien que|bien qu['’]|pour que|pour qu['’]|avant que|avant qu['’]|sans que|sans qu['’]|à condition que|à condition qu['’])\\s*${PRON}?(${IND})\\b`, 'Nach „bien que, pour que, avant que, sans que, à condition que“ steht der Subjonctif.', 'bien qu\'il soit …'],
  [`\\bil faut qu(?:e\\s+|['’])${PRON}(${IND})\\b`, 'Nach „il faut que“ steht der Subjonctif.', 'il faut que les jeunes fassent / soient …'],
  [`\\b(?:si\\s+(?:je|tu|il|elle|on|nous|vous|ils|elles)|si\\s+j['’]|s['’]ils?)\\s*(?:\\S+\\s+)?(${COND})\\b`, 'Nach „si“ (wenn) steht nie das Conditionnel. Richtig: si + Imparfait → Conditionnel.', 'si j\'avais le temps, je …', /(demand|sai[st]|savoir|savons|savez|ignor|voir|vois|comprend|dire|dis|question)\S*(\s+pas)?\s*$/i],
  [`\\b(?:si\\s+(?:je|tu|il|elle|on|nous|vous|ils|elles)|si\\s+j['’]|s['’]ils?)\\s*(${FUT})\\b`, 'Nach „si“ (wenn) steht kein Futur. Richtig: si + Präsens → Futur.', 'si je trouve un stage, je serai …', /(demand|sai[st]|savoir|savons|savez|ignor|voir|vois|comprend|dire|dis|question)\S*(\s+pas)?\s*$/i],
  [`\\b(?:[mts]['’]|nous\\s+|vous\\s+)int[ée]ress\\w*\\s+pour\\b`, '„s\'intéresser à qc“, nicht „pour“ (deutsch: sich interessieren für).', 's\'intéresser à'],
  [`\\bd[ée]pend\\w*\\s+sur\\b`, '„dépendre de“, nicht „sur“.', 'cela dépend de …'],
  [`\\b(j['’]ai|tu as|il a|elle a|on a|nous avons|vous avez|ils ont|elles ont)\\s+d['’]accord\\b`, '„être d\'accord“, nicht „avoir d\'accord“.', 'je suis d\'accord'],
  [`\\b(je suis|tu es|il est|elle est|nous sommes|vous êtes|ils sont|elles sont)\\s+(?:\\d+|[a-zéè-]+)\\s+ans\\b`, 'Alter mit „avoir“: j\'ai 18 ans.', 'j\'ai … ans'],
  [`\\bbeaucoup des\\b`, '„beaucoup de“ + Nomen ohne Artikel.', 'beaucoup de'],
  [`\\b(trop|peu|assez)\\s+des\\s+(?!autres)`, 'Mengenangabe + „de“ ohne Artikel.', 'trop de / peu de …'],
  [`\\bpr[ée]f[èée]r\\w*\\s+(?:le|la|les|l['’])\\s*\\S+\\s+que\\s+(?:le|la|les|l['’])`, '„préférer A à B“, nicht „que“.', 'je préfère le train à la voiture'],
  [`\\baprès\\s+(lire|faire|voir|regarder|écouter|parler|finir|lu|fait)\\b`, '„après“ + Infinitiv der Vergangenheit: après avoir lu, après avoir fait …', 'après avoir lu le texte'],
  [`\\bavant\\s+(lire|faire|répondre|parler|commencer|partir|finir|dire|conclure)\\b`, '„avant de“ + Infinitiv.', 'avant de répondre'],
  [`\\b(c['’]est|j['’]ai|je sais|il y a|y a|ça marche|je crois|je pense)\\s+pas\\b`, 'Im mündlichen Abitur die Verneinung vollständig: „ne … pas“.', 'ce n\'est pas / je n\'ai pas …', /n['’]\s*$/i],
  [`\\bles gens\\s+(est|a|fait|va|pense|veut|peut|doit)\\b`, '„les gens“ ist Plural: les gens sont / ont / font …', 'les gens sont …'],
  [`\\bla plupart des\\s+\\S+\\s+(est|a|fait|va|pense|veut|peut|doit|utilise|travaille|trouve|préfère|aime)\\b`, 'Nach „la plupart des …“ steht das Verb im Plural.', 'la plupart des jeunes utilisent …'],
  [`\\b(les gens|la personne|les personnes|le livre|le texte|le film|la question|les choses|les jeunes|l['’]homme|la femme|le problème|le pays|la ville|le roman|le métier|les élèves|l['’]auteur|une personne|un livre|un film)\\s+qui\\s+(j['’]|je\\s|tu\\s|nous\\s|vous\\s|on\\s)`, 'Ist das Relativpronomen Objekt des Satzes, heißt es „que“: les gens que j\'ai rencontrés.', 'les gens que j\'ai …'],
  [`\\b(parce|lors|puis)?que\\s+(il|elle|ils|elles|on)\\b`, 'Vor Vokal wird „que“ zu „qu\'“: parce qu\'il, qu\'elle …', 'qu\'il / qu\'elle'],
  [`\\b(me|te|se|nous|vous)\\s+souvien\\w*\\s+(le|la|les|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos)\\b`, '„se souvenir de qc“.', 'je me souviens de mon stage'],
  [`\\b(j['’]ai|tu as|il a|elle a|on a|nous avons|vous avez|ils ont|elles ont)\\s+(${ETRE_VERBEN})\\b`, 'Verben der Bewegung / Zustandsänderung bilden das Passé composé mit „être“.', 'je suis allé(e) / elle est venue'],
  [`\\b(?:as|a|avons|avez|ont)\\s+(${ETRE_VERBEN})\\b`, 'Verben der Bewegung / Zustandsänderung bilden das Passé composé mit „être“.', 'elles sont venues'],
  [`\\b(montre|montrent|dit|disent|affirme|affirment|explique|expliquent|prouve|prouvent|constate|constatent|sait|savent)\\s+qu(?:e\\s+|['’])(?:\\S+\\s+){0,3}?(${SUBJ})\\b`, 'Nach „montrer / dire / affirmer / expliquer que“ steht der Indikativ.', 'l\'auteur montre que la situation est …'],
  [`\\bque\\s+(?:m['’]|t['’]|me\\s+|te\\s+|nous\\s+|vous\\s+)(int[ée]ress|pla[iî]|concern|touch|parl)\\S*`, 'Ist das Relativpronomen Subjekt (wer/was tut etwas?), heißt es „qui“: une question qui m\'intéresse.', 'qui m\'intéresse'],
  [`\\b(?:le|la|les|l['’]|un|une)\\s*\\S+\\s+que\\s+(?:je|j['’]|tu|il|elle|on|nous|vous|ils|elles)\\s*(parle|parles|parlons|parlez|parlent|ai besoin|as besoin|a besoin|me souviens|rêve)\\b`, '„parler de / avoir besoin de / se souvenir de“ → Relativpronomen „dont“.', 'le problème dont je parle'],
  [`\\b(?:se\\s+|s['’])\\S+\\s+pas\\b`, 'Im mündlichen Abitur die Verneinung vollständig: „ne … pas“.', 'ils ne s\'engagent pas', /\bne\s*$/i],
  [`\\b(?:ils|elles|les\\s+(?:jeunes|gens|élèves|femmes|hommes|enfants|immigrés|travailleurs|francophones|citoyens|parents|salariés|personnes))\\s+(doit|peut|veut|fait|a|est|va|sait|prend|vient|devient|part|sera|aura|pourra|devrait|pourrait)\\b`, 'Subjekt im Plural → Verb im Plural (ils doivent, peuvent, veulent, font, ont, sont, vont …).', 'les jeunes doivent'],
  [`\\ble gens\\b`, '„les gens“ ist immer Plural.', 'les gens'],
  [`\\bleur\\s+(devoirs|enfants|parents|amis|idées|droits|valeurs|racines|rêves|opinions|problèmes|études|vies)\\b`, 'Vor einem Nomen im Plural: „leurs“ (hört man nicht, aber schriftlich wichtig).', 'leurs devoirs', null, true],
  [`\\b(?:sont|sommes|êtes)\\s+(venu|allé|parti|arrivé|né|tombé|resté|devenu|mort|rentré|sorti|entré)\\b`, 'Bei „être“ wird das Partizip an das Subjekt angeglichen (Plural: -s, weiblich: -e). Hört man meist nicht.', 'elles sont venues', null, true],
  [`\\bça fait sens\\b`, 'Anglizismus („it makes sense“). Besser: „ça a du sens“ oder „c\'est logique“.', 'cela a du sens'],
  [`\\bmalgré que\\b`, 'Gilt als falsch. Besser: „bien que“ + Subjonctif oder „malgré“ + Nomen.', 'bien que …'],
  [`\\bje suis fini\\b`, '„je suis fini“ heißt „ich bin am Ende“. Gemeint ist meist: „j\'ai fini“.', 'j\'ai fini'],
  [`\\b(a|en)\\s+mon avis\\b`, 'Es heißt „à mon avis“ (mit Akzent, à = Präposition).', 'à mon avis'],
  [`\\bselon\\s+(je|j['’])\\b`, '„selon moi“ (betontes Pronomen).', 'selon moi'],
  [`\\b(il est|c['’]est)\\s+(important|nécessaire|essentiel|difficile|possible|facile|utile)\\s+que\\s+${PRON}(${IND})\\b`, 'Nach „il est important / nécessaire / possible que“ steht der Subjonctif.', 'il est important que chacun puisse …'],
];
// Wortgrenze, die auch Buchstaben mit Akzent kennt (\b in JavaScript tut das nicht); Fallback für alte Browser
const B = '(?:(?<![\\p{L}\\p{N}])(?=[\\p{L}\\p{N}])|(?<=[\\p{L}\\p{N}])(?![\\p{L}\\p{N}]))';
const COMPILED = REGELN.map(([re, msg, fix, aus, stumm]) => {
  let rx; try { rx = new RegExp(re.replace(/\\b/g, B), 'giu'); } catch (e) { rx = new RegExp(re, 'gi'); }
  return [rx, msg, fix, aus, !!stumm];
});

function lokal(text) {
  const out = [];
  for (const [re, msg, fix, aus, stumm] of COMPILED) {
    re.lastIndex = 0; let m;
    while ((m = re.exec(text))) {
      if (m[0].length === 0) { re.lastIndex++; continue; }
      if (aus && aus.test(text.slice(Math.max(0, m.index - 30), m.index))) continue;
      out.push({ offset: m.index, length: m[0].length, msg, fix, quelle: 'regel', hoerbar: !stumm, stumm });
    }
  }
  return out;
}

// LanguageTool-Treffer filtern und einordnen
const SKIP_CAT = ['CASING', 'TYPOGRAPHY', 'PUNCTUATION', 'TYPOS_WHITESPACE'];
const SKIP_ISSUE = ['typographical', 'whitespace'];
const STUMM = /^(AUX_AVOIR|ETRE_VPPA_OU_ADJ|AGREEMENT|ACCORD|PP_|D_N|A_INFINITIF)|grammalecte_g\d__(conf_|gn_|ppas_|sgpl_|infi_)|SON_SONT|CONFUSION|_PPA/i;
function ltFilter(matches) {
  const out = [];
  for (const m of matches) {
    const r = m.rule || {}, cat = (r.category || {}).id || '';
    if (SKIP_CAT.includes(cat) || SKIP_ISSUE.includes(r.issueType) || /UPPERCASE|WHITESPACE|APOS|QUOTE|PUNCT|COMMA|ESPACE|DOUBLE_PUNCT|FRENCH_WORD_REPEAT/i.test(r.id || '')) continue;
    const stil = r.issueType === 'style' || cat === 'STYLE' || cat === 'REDUNDANCY';
    const stumm = r.issueType === 'misspelling' || cat === 'TYPOS' || STUMM.test(r.id || '');
    out.push({ offset: m.offset, length: m.length, msg: m.message, fix: (m.replacements || []).slice(0, 2).map(x => x.value).join(' / '),
      quelle: 'lt', hoerbar: !stumm && !stil, stil, stumm });
  }
  return out;
}

const cache = new Map();
async function languageTool(text) {
  if (cache.has(text)) return cache.get(text);
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const t = setTimeout(() => ctl && ctl.abort(), 10000);
  try {
    const body = new URLSearchParams({ text, language: 'fr', motherTongue: 'de', level: 'default' });
    const res = await fetch('https://api.languagetool.org/v2/check', { method: 'POST', body, signal: ctl ? ctl.signal : undefined });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    const r = ltFilter(json.matches || []);
    cache.set(text, r); return r;
  } finally { clearTimeout(t); }
}

// Überlappende Treffer zusammenführen: eigene Regeln (deutsche Erklärung) haben Vorrang
function merge(a, b) {
  const res = a.slice();
  for (const x of b) if (!res.some(y => x.offset < y.offset + y.length && y.offset < x.offset + x.length)) res.push(x);
  return res.sort((p, q) => p.offset - q.offset);
}

// Prüft einen Text. online=false → nur eigene Regeln. Ergebnis: { fehler, online, problem }
async function pruefen(text, online) {
  const eigene = lokal(text);
  if (!online || !text.trim()) return { fehler: eigene, online: false };
  try { return { fehler: merge(eigene, await languageTool(text)), online: true }; }
  catch (e) { return { fehler: eigene, online: false, problem: true }; }
}

window.Grammatik = { lokal, pruefen, ltFilter, REGELN };
if (typeof module !== 'undefined') module.exports = window.Grammatik;
})();
