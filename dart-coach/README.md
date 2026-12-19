# Dart-Coach

Zählt Punkte beim Steeldart, sagt sie an, führt Statistik und hat Trainingsspiele. Das ist das **Grundprogramm**: Eingabe per Touch oder Sprache. Die Kamera-Erkennung kommt später dazu und nutzt dieselbe Eingabe-Schnittstelle.

## Was die App kann

- 🎯 **X01**: 301, 501, 701 (auch 170/121 als Checkout-Übung), Single-/Double-/Master-In, Double-/Master-/Single-Out, „First to“ mehrere Legs mit wechselndem Anwurf, Bust-Regel, **Checkout-Vorschläge** für den Rest mit den verbleibenden Darts.
- 🏏 **Cricket**: Standard und Cut-Throat, optional mit Rundenlimit und mehreren Legs. Tafel mit Marks (/, ✕, Ⓧ) und Eingabe mit einem Tipp pro Wurf (z. B. T20).
- 🕐 **Around the Clock** (Training): 1 bis 20, optional Bull, optional springen Doppel/Triple weiter.
- 🎯 **Bob's 27** (Doppel-Training): Doppel 1 bis Bull, Start mit 27, optional Ausscheiden bei 0.
- 👥 **Mehrere Spieler** (auch allein), Reihenfolge wählen oder mischen, Revanche mit wechselndem Anwurf.
- 🔊 **Sprachausgabe (Caller)**: „Einhundertachtzig!“, „Überworfen!“, „Anna, du brauchst 121. Triple 19, Triple 16, Doppel 8.“, „Game Shot, und das Spiel!“. Rest-Ansage und Checkout-Weg einstellbar, Tempo und Stimme wählbar.
- 🎤 **Spracheingabe**: Mikrofon antippen und sagen: „Triple zwanzig, zwanzig, fünf“, „Doppel 16“, „Bull“, „Single Bull“, „daneben“, „zurück“, „weiter“. Versteht auch „T20“, „treble twenty“ oder „3 x 20“.
- 📊 **Statistik pro Spieler**: 3-Dart-Schnitt, First 9, Checkout-Quote, höchster Checkout, bestes Leg, 180er/140+/100+, Cricket-MPR, Bestwerte im Training, Verlauf über die letzten Spiele, **Heatmap**, wohin die Darts gehen, Liste der letzten Spiele.
- ↶ **Rückgängig** über Aufnahmen und Legs hinweg, sogar nach dem Game Shot. Ein unterbrochenes Spiel wird gespeichert und kann fortgesetzt werden.
- 💾 Alles bleibt **nur auf dem Gerät**. Über eine Sicherung (Text zum Kopieren/Teilen) lassen sich Spieler und Statistik auf ein anderes Gerät übertragen.
- Hoch- und Querformat (Tablet: Tafel links, Tastatur rechts), Bildschirm bleibt beim Spielen an.

## Installieren

- **Android:** `Dart-Coach.apk` (in diesem Ordner) aufs Handy laden und installieren (Installation aus unbekannten Quellen erlauben). Die Sprachausgabe nutzt die Android-Stimme (Deutsch muss unter „Text-in-Sprache“ installiert sein), die Spracheingabe die Google-Spracheingabe.
- **iPhone/iPad:** https://matzecosta-ai.github.io/mein-erster-test/dart-coach/web/ in Safari öffnen → Teilen → „Zum Home-Bildschirm“. Funktioniert danach auch offline. Spracheingabe braucht iOS 14.5 oder neuer und die Erlaubnis fürs Mikrofon. (Die Adresse funktioniert, sobald der Stand im Haupt-Branch ist.)
- **Browser am Computer/Tablet:** dieselbe Adresse, am besten Chrome oder Edge (dort klappt die Spracheingabe).

## Aufbau

```
web/logik/      Spielregeln, reines JavaScript ohne Oberfläche (getestet)
  basis.js        Dart = { s: Segment 0–20 / 25, m: Faktor 1–3 }
  x01.js, cricket.js, training.js   die Spielmodi
  spiel.js        Spiel = Modus + Optionen + Spieler + Liste aller Darts; Stand wird daraus berechnet
  checkout.js     Checkout-Wege
  sprachparser.js gesprochene Würfe verstehen
  ansage.js       Text für den Caller
  statistik.js    Auswertung über alle Spiele
web/app.js      Oberfläche; wirf(dart, quelle) ist die zentrale Eingabe für Touch, Sprache und später Kamera
web/board.js    Dartboard als SVG (Heatmap, später Kamera-Kalibrierung)
web/sprache.js  Sprachausgabe/-eingabe (Browser oder Android-Brücke)
android/        WebView-Hülle mit Brücke für deutsche Sprachausgabe, Spracheingabe und Teilen
```

Jeder Dart kann neben Segment und Faktor auch eine Quelle (`q`) und Koordinaten (`x`, `y`) tragen. Genau dort docken später Kamera und LED-Ring an, und die Heatmap wird dann millimetergenau.

## Entwickeln

- Logik-Tests: `node test/logik.test.js` (X01 inkl. Bust/Double-In/Legs/Undo, alle Checkout-Wege 2–170, Cricket, Training, Spracheingabe, Ansagen, Statistik)
- Oberflächen-Test mit Playwright: `node test/ui.test.js [ordner-für-screenshots]`
- APK bauen (JDK 17+ und Android SDK): `cd android && ./gradlew assembleDebug` → `app/build/outputs/apk/debug/app-debug.apk`

## Nächste Schritte

1. Kamera-Machbarkeitstest (Board kalibrieren, Dart vorher/nachher erkennen, Lernmodus: Eingaben per Touch/Sprache werden zu Trainingsdaten)
2. Weitere Trainings (Checkout-Training, 121, Doppel-Runde, Scoring-Training) und Bot-Gegner
3. Freihändige Spracheingabe (dauerhaft zuhören statt Taste)
4. LED-Ring mit Kameras
