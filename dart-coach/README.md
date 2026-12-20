# Dart-Coach

Zählt Punkte beim Steeldart, sagt sie an, führt Statistik und hat Trainingsspiele. Eingabe per Touch, Sprache oder (Beta) Kamera.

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
- 📷 **Kamera-Test (Beta)**: Darts per Handykamera erkennen und die Trefferquote an deinem Board messen (siehe unten).
- 📷 **Kamera im Spiel (Beta)**: Mit dem Kamera-Knopf oben rechts im Spiel trägt die Kamera jeden Dart selbst ein und sagt ihn an. Falsch erkannt? Den Dart in der Leiste antippen und korrigieren. Werden die Darts gezogen, zählen fehlende Darts der Aufnahme als „daneben“, und der nächste Spieler ist dran.
- 🔄 **Querformat**: Handy quer halten – links die Dartscheibe (Kamerabild oder gezeichnet, mit den Darts der Aufnahme), rechts das Scoreboard. Wer dran ist, steht groß oben, darunter die anderen in Wurfreihenfolge. Bei Cricket ohne Kamera steht links die Cricket-Tabelle.

## Kamera-Test (Beta)

Misst, wie gut eine einzelne Handykamera die Darts erkennt. Noch ohne KI, mit klassischer Bildverarbeitung:

1. **Handy fest montieren** (Halterung neben/über dem Board, Lichtring an). Es darf sich danach nicht bewegen.
2. **Bild einstellen (Zoom):** Heranzoomen, bis das Board das Bild füllt: mit zwei Fingern im Bild (wie bei Fotos) oder mit dem Regler; mit einem Finger das Bild verschieben. Bietet das Handy einen echten Kamera-Zoom an und setzt ihn auch wirklich um, wird der genutzt; sonst zoomt die App digital in das Full-HD-Bild. Nach dem Kalibrieren wertet die Erkennung automatisch nur den Board-Bereich in voller Auflösung aus.
3. **Kalibrieren:** Im Kamerabild die Mitte von **D20, D6, D3 und D11** antippen. Die App legt ein grünes Gitter über das Board; Punkte lassen sich verschieben (mit Lupe), bis die Drähte passen. Die Kalibrierung wird gespeichert.
4. **Werfen:** Die App wartet, bis nach einer Bewegung wieder Ruhe ist, vergleicht mit dem Bild davor und findet den neuen Dart. Aus der Kalibrierung berechnet sie, wie die Kamera zum Board steht, und weiß so, welches Ende des Darts die Spitze ist. Nur die Spitze steckt in der Board-Ebene und wird in ein Feld umgerechnet.
5. **Bewerten:** „Richtig“ oder „Falsch“ (dann das echte Feld wählen) tippen. Die App zählt die Trefferquote. Werden die Darts gezogen, erkennt sie das leere Board und beginnt eine neue Runde.
6. **Foto speichern** legt ein Bild vom Board ab (Android: Bilder/Dart-Coach), z. B. um es zur Verbesserung der Erkennung weiterzugeben.

Feineinstellung: Empfindlichkeit, Unterschiede rot anzeigen (was die Kamera als „neu“ sieht), Ansage des erkannten Feldes.

Mit künstlichen 3D-Bildern (echte Dart-Maße, Kamera über bzw. neben dem Board) erkennt die App 97–100 % der Darts, die Spitze liegt im Schnitt 1–1,5 Pixel daneben. Echte Fotos sind schwieriger (Schatten, Glanz, Belichtung, Darts verdecken sich). Wie gut es wirklich klappt, zeigt erst der Test an deinem Board.

### Board automatisch finden

Antippen ist nicht nötig: Kamera aufs Board richten (hoch oder quer), die App sucht es selbst (`web/vision/finden.js`). Doppel-, Triple-Ring und Bull sind rot/grün; die größten rot/grünen Flächen ergeben eine Ellipse (Lage, Größe, Neigung). Die Drehung folgt aus dem Rot-Grün-Wechsel der Segmente (die 20 ist rot und liegt oben). Danach wird ein künstliches Board (Helligkeit und Rot-Grün an rund 6500 Punkten) genau auf das Bild gelegt, das gleicht auch die Perspektive aus. In Tests mit künstlichen Bildern liegt das Gitter danach unter 1 Pixel genau. „Punkte selbst setzen“ bleibt als Notlösung.

### Hoch- und Querformat

Die Kalibrierung wird je Ausrichtung gespeichert. Gibt es für die aktuelle Haltung noch keine, rechnet die App sie aus der anderen um (das Bild dreht sich um die Bildmitte). Beim Kalibrieren merkt sie sich außerdem, wie das leere Board aussieht (in Board-Koordinaten, also unabhängig von Format und Zoom). Bei jedem Kamerastart und nach dem Drehen schiebt sie die vier Kalibrierpunkte so, dass das Bild wieder genau dazu passt (`web/vision/ausrichten.js`). Das gleicht auch aus, dass die Linse nicht im Drehpunkt der Halterung sitzt, und kleine Verschiebungen des Handys. Findet sie das Board nicht wieder, bittet sie um neues Kalibrieren.

### Kamera im Spiel

Im Spiel auf 📷 tippen, mit **leerem** Board. Gibt es noch keine Kalibrierung, sucht die App das Board selbst. Die Zahlentastatur ist dann eingeklappt („⌨ Eingabe“ klappt sie auf), z. B. für Darts, die herausgefallen sind. Korrekturen werden gezählt (Quote im Kamera-Test) und mit Position gespeichert, damit die Erkennung später daraus lernen kann.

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
web/board.js    Dartboard als SVG (Heatmap)
web/vision/     Kamera: geometrie.js (Homographie, Feld aus Punkt, Kamera-Lage), erkennung.js (Dart finden), ausrichten.js (Kalibrierung nachführen), finden.js (Board automatisch finden)
web/kamera.js   Kamera: Test (Kalibrieren, Erkennen, Bewerten) und Kamera im Spiel
web/sprache.js  Sprachausgabe/-eingabe (Browser oder Android-Brücke)
android/        WebView-Hülle mit Brücke für deutsche Sprachausgabe, Spracheingabe und Teilen
```

Jeder Dart kann neben Segment und Faktor auch eine Quelle (`q`) und Koordinaten (`x`, `y`) tragen. Genau dort docken später Kamera und LED-Ring an, und die Heatmap wird dann millimetergenau.

## Entwickeln

- Logik-Tests: `node test/logik.test.js` (X01 inkl. Bust/Double-In/Legs/Undo, alle Checkout-Wege 2–170, Cricket, Training, Spracheingabe, Ansagen, Statistik)
- Oberflächen-Test mit Playwright: `node test/ui.test.js [ordner-für-screenshots]`
- Kamera-Erkennung mit künstlichen 3D-Bildern: `node test/vision.test.js`
- Automatische Board-Suche in der App mit künstlicher Farbkamera: `node test/finden.test.js [ordner]`
- Kamera-Test der App mit künstlicher Kamera (erzeugt ein Video und spielt es Chromium als Kamera vor): `node test/kamera.test.js [ordner]`
- APK bauen (JDK 17+ und Android SDK): `cd android && ./gradlew assembleDebug` → `app/build/outputs/apk/debug/app-debug.apk`

## Nächste Schritte

1. Kamera an echten Boards testen und verbessern; Lernmodus (gesammelte Korrekturen als Trainingsdaten, später KI-Modell)
2. Weitere Trainings (Checkout-Training, 121, Doppel-Runde, Scoring-Training) und Bot-Gegner
3. Freihändige Spracheingabe (dauerhaft zuhören statt Taste)
4. LED-Ring mit Kameras
