// Prüft die App-eigenen Grammatikregeln: node test/grammatik.test.js
// - typische Fehler müssen erkannt werden
// - korrekte Sätze (inkl. aller Musterantworten und Texte der App) dürfen keinen Treffer auslösen
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
global.window = {};
const G = require('../web/grammatik.js');
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['texte', 'zitate', 'dialoge']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../web/inhalte', f + '.js'), 'utf8').replace(/^window\.I = window\.I \|\| \{\};/m, 'var I = window.I = window.I || {};'), ctx);
const I = ctx.window.I;

let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('✗ ' + m); } };

const FALSCH = [
  'Je pense que ce soit important.', 'Je crois que les jeunes fassent beaucoup.', 'Je ne pense pas que c\'est juste.', 'Je ne crois pas que le français est menacé.',
  'Bien qu\'il est riche, il n\'est pas heureux.', 'Il faut que les jeunes sont engagés.', 'Il faut que tu fais tes devoirs.', 'Si j\'aurais le temps, je m\'engagerais.',
  'Si je trouverai un stage, je serai content.', 'S\'il aurait de l\'argent, il voyagerait.', 'Je m\'intéresse pour la politique.', 'Cela dépend sur la situation.',
  'J\'ai d\'accord avec toi.', 'Je suis dix-huit ans.', 'Il y a beaucoup des problèmes.', 'Il y a trop des voitures.', 'Je préfère le train que la voiture.',
  'Après lire le texte, j\'ai compris.', 'Avant répondre, je voudrais dire merci.', 'C\'est pas facile.', 'Je sais pas.', 'Les gens est différents.',
  'La plupart des jeunes utilise Internet.', 'Les gens qui j\'ai rencontrés étaient sympas.', 'Je pense que il a raison.', 'Je me souviens mon stage.',
  'J\'ai allé à Paris.', 'Elle a venu en France.', 'Ça fait sens.', 'Malgré que ce soit difficile.', 'A mon avis, c\'est vrai.', 'Selon je, c\'est faux.',
  'Il est important que les jeunes ont un travail.', 'Pour qu\'il peut réussir, il faut travailler.',
  'Je pense que les jeunes doit voter.', 'Ils a beaucoup de chance.', 'Les femmes ont venu en France.', 'Le problème que je parle est grave.',
  'C\'est une question que m\'intéresse beaucoup.', 'L\'auteur montre que la situation soit difficile.', 'Ils s\'engagent pas.',
];
const RICHTIG = [
  'Les jeunes doivent voter.', 'Ils ont beaucoup de chance.', 'Les femmes sont venues en France.', 'Le problème dont je parle est grave.', 'Une question qui m\'intéresse.', 'L\'auteur montre que la situation est difficile.', 'Ils ne s\'engagent pas.', 'Les gens disent que la vie est chère.', 'Je ne sais pas si les jeunes peuvent changer le monde.',
  'Je pense que c\'est important.', 'Je ne pense pas que ce soit juste.', 'Il n\'y a pas de problème.', 'Je ne sais pas.', 'Il y a plus des deux tiers des élèves.',
  'Je me demande s\'il serait d\'accord.', 'Je ne sais pas si je pourrai venir.', 'Elle a sorti le chien.', 'Il a monté les escaliers.', 'Je suis d\'accord.',
  'J\'ai dix-huit ans.', 'Bien qu\'il soit riche, il n\'est pas heureux.', 'Si j\'avais le temps, je m\'engagerais.', 'Je suis allée à Paris.',
  'Les gens qu\'il a rencontrés.', 'Je préfère que tu viennes.', 'Après avoir lu le texte.', 'Avant de répondre.', 'La personne qui parle est ma prof.',
  'Je ne sais pas qui il est.', 'À mon avis, c\'est vrai.', 'Cela dépend de la situation.', 'Il faut que les jeunes s\'engagent.', 'Selon moi, oui.',
  'Je pense qu\'il faut que je fasse plus de sport.', 'Beaucoup de jeunes cherchent du travail.', 'Ce n\'est pas facile.', 'Ça a du sens.',
];
for (const s of FALSCH) ok(G.lokal(s).length > 0, `Fehler nicht erkannt: „${s}“`);
for (const s of RICHTIG) { const r = G.lokal(s); ok(r.length === 0, `Fehlalarm bei „${s}“: ${r.map(x => x.msg).join(' | ')}`); }

// Keine Fehlalarme in den Inhalten der App (Musterantworten, Texte, gute Dialog-Antworten, richtige Sätze der Fehler-Jagd)
const korrekt = [];
for (const m of [...I.TEXTE, ...I.GRAFIKEN, ...I.ZITATE]) { for (const g of m.gespraech) korrekt.push(g.modele); if (m.texte) korrekt.push(m.texte); }
for (const d of I.DIALOGE) for (const a of d.a) if (a[1]) korrekt.push(a[0]);
for (const f of I.FEHLER) korrekt.push(f.o[f.ok]);
for (const s of korrekt) { const r = G.lokal(s); ok(r.length === 0, `Fehlalarm in App-Text: „${r.map(x => s.substr(x.offset, x.length)).join('“, „')}“ → ${r.map(x => x.msg).join(' | ')}`); }

// Wie viele der falschen Sätze der Fehler-Jagd erkennt die App selbst?
const fj = I.FEHLER.flatMap(f => f.o.filter((x, i) => i !== f.ok));
const erkannt = fj.filter(s => G.lokal(s).length).length;

// LanguageTool-Filter: Groß-/Kleinschreibung fliegt raus, Angleichung gilt als „nicht hörbar“
const lt = G.ltFilter([
  { offset: 0, length: 2, message: 'Majuscule', replacements: [], rule: { id: 'UPPERCASE_SENTENCE_START', issueType: 'typographical', category: { id: 'CASING' } } },
  { offset: 5, length: 4, message: 'Vérifiez l’accord.', replacements: [{ value: 'venus' }], rule: { id: 'ETRE_VPPA_OU_ADJ', issueType: 'uncategorized', category: { id: 'CAT_GRAMMAIRE' } } },
  { offset: 9, length: 4, message: 'Si + présent', replacements: [{ value: 'avais' }], rule: { id: 'SI', issueType: 'uncategorized', category: { id: 'CAT_GRAMMAIRE' } } },
]);
ok(lt.length === 2 && !lt[0].hoerbar && lt[1].hoerbar, 'LanguageTool-Filter ordnet richtig ein');

console.log(`${G.REGELN.length} Regeln · ${FALSCH.length} Fehlersätze · ${RICHTIG.length + korrekt.length} korrekte Sätze geprüft · Fehler-Jagd: ${erkannt}/${fj.length} falsche Sätze erkennt die App selbst`);
console.log(fails ? `❌ ${fails} von ${checks} Prüfungen fehlgeschlagen` : `✅ alle ${checks} Prüfungen bestanden`);
process.exit(fails ? 1 : 0);
