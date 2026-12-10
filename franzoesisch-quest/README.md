# Parole-Quest

Lern-App für die **mündliche Abiturprüfung Französisch in Berlin** (4. Prüfungsfach, Grund- und Leistungskurs, Abitur 2027/2028). Gleiches Spielprinzip wie die Mathe-Apps: XP, Level, Serien, Sterne und Erfolge.

## So läuft die echte Prüfung (Berlin)

Grundlage: AV Prüfungen, Anlage 1c Nr. 3, und Fachbrief Moderne Fremdsprachen Nr. 14 (Kapitel 5).

- **20 Minuten Vorbereitung** unter Aufsicht, ein- und zweisprachiges Wörterbuch werden gestellt.
- **20 Minuten Prüfung** auf Französisch, zwei Teile mit je ca. 10 Minuten. In jedem Teil erst ein **Vortrag**, nach etwa der Hälfte ein **Prüfungsgespräch**.
- **Teil 1:** unbekanntes Material (Text mit max. 250 Wörtern, Hör-/Hörsehtext von 3–5 Minuten oder Bild/Cartoon/Statistik) mit **zwei Arbeitsaufträgen**.
- **Teil 2:** kurze pointierte Aussage oder Zitat mit **einem Arbeitsauftrag**.
- Themen: das **4. Kurshalbjahr** und **ein weiteres, selbst gewähltes**. Keine Wahlaufgaben.
- Bewertung pro Teil: **60 % Sprache, 40 % Inhalt**. Beide Teile zählen je 50 %.

Kurshalbjahre laut Prüfungsschwerpunkten 2027/2028: *Vivre pour une idée* · *Immigration et vie dans une société multiculturelle* · *La francophonie* · *Le monde du travail*.

## Was die App kann

- 🎤 **Prüfungs-Simulation** im echten Ablauf: Aufgaben ziehen (4. KHJ + Wahl-KHJ), Vorbereitungszeit mit Notizen und Wörterbuch, Vortrag, Prüfungsgespräch (die Prüferin stellt die Fragen per Sprachausgabe), am Ende Erwartungshorizont, Musterantworten und Selbsteinschätzung nach der offiziellen 60/40-Gewichtung mit Notenpunkten.
- 💬 **Dialog-Duell**: Die Prüferin fragt, du wählst die beste von drei Antworten und erfährst, warum die anderen schlechter sind (zu kurz, Grammatikfehler, ohne Argument …).
- 🗣️ **Sprech-Training**: 56 Gesprächsfragen. Antwort per Mikrofon einsprechen (oder tippen). Die App erkennt Kernideen und Konnektoren, zählt Wörter, vergibt Sterne und zeigt eine Musterantwort zum Anhören.
- ✍️ **Sprachcheck (Grammatik)**: Gesprochene oder getippte Antworten werden auf Grammatikfehler geprüft, im Sprech-Training, beim Vortrag, in der Simulation und im Werkzeug **Satz-Check**. Zwei Stufen: 37 App-eigene Regeln für typische Fehler deutschsprachiger Lernender (Subjonctif nach *il faut que*, *si* + Conditionnel, *s'intéresser à*, *dont*, *beaucoup de* …) mit deutschen Erklärungen, die auch offline funktionieren, plus [LanguageTool](https://languagetool.org) online. Fehler, die man beim Sprechen nicht hört (Angleichung, Schreibweise), werden getrennt angezeigt und nicht gezählt. Fehlerfreie, ausführliche Antworten bringen Bonus-XP.
  *Datenschutz:* Beim Online-Check wird der Text an die Server von LanguageTool geschickt. Das lässt sich unter 🎖️ Erfolge → Einstellungen ausschalten; dann prüfen nur die App-Regeln. Der Check findet nicht jeden Fehler, und die Spracherkennung kann selbst Fehler einbauen oder glätten.
- 📰 **8 Texte und 4 Statistiken** im Prüfungsformat, mit Verständnis-Check, **Hörtext-Modus** (Text wird verdeckt und vorgelesen), Vortragsübung mit Stoppuhr und Erwartungshorizont.
- 💭 **12 Zitate und Thesen** für Prüfungsteil 2 (z. B. Beauvoir, Camus, Maalouf, Kateb Yacine).
- 🧰 Redemittel mit Sprachausgabe, 🕵️ Fehler-Jagd (Subjonctif, si-Sätze, Relativpronomen …), 🔤 Wortschatz zu allen Kurshalbjahren, 🏆 Tages-Challenge, ⚡ Blitzrunde.

Alle Texte sind für die App geschriebene Übungstexte. Zahlen in den Statistiken sind gerundet bzw. vereinfacht.

## Installieren

- **iPhone/iPad:** https://matzecosta-ai.github.io/mein-erster-test/franzoesisch-quest/web/ in Safari öffnen → Teilen → „Zum Home-Bildschirm“. Sprachausgabe und Spracherkennung laufen über Safari (Spracherkennung braucht Internet und die Erlaubnis fürs Mikrofon).
- **Android:** `Parole-Quest.apk` (in diesem Ordner) aufs Handy laden und installieren (Installation aus unbekannten Quellen erlauben). Die App nutzt die Android-Sprachausgabe (Französisch muss unter „Text-in-Sprache“ verfügbar sein) und die Google-Spracheingabe.
- **Browser am Computer:** dieselbe Web-Adresse, am besten in Chrome oder Edge (dort funktioniert die Spracherkennung).

## Entwickeln

- `web/`: die App (HTML/CSS/JS ohne Abhängigkeiten). `inhalte/` enthält alle Texte, Zitate, Fragen und Vokabeln, `sprache.js` die Sprachausgabe/-erkennung, `grammatik.js` den Sprachcheck (eigene Regeln + LanguageTool), `app.js` Oberfläche und Spielmechanik.
- `test/inhalte.test.js`: prüft alle Inhalte (z. B. Texte ≤ 250 Wörter, genau eine richtige Antwort, jede Musterantwort trifft alle Kernideen der automatischen Auswertung): `node test/inhalte.test.js`
- `test/grammatik.test.js`: typische Fehlersätze müssen erkannt werden; alle korrekten Sätze der App (Musterantworten, Texte, Dialoge) dürfen keinen Fehlalarm auslösen: `node test/grammatik.test.js`
- `test/ui.test.js`: klickt mit Playwright die ganze App durch (alle Themen, Materialien, Modi, Satz-Check und eine komplette Simulation; LanguageTool wird dabei simuliert): `node test/ui.test.js`
- `android/`: WebView-Hülle mit Sprachbrücke (`AndroidSpeech`), packt `web/` als Assets ein: `cd android && ./gradlew assembleDebug`
