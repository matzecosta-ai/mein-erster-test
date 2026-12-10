# mein-erster-test

**Neu: Abi-Lern-Apps Mathematik (Berliner Grundkurs)**, alle mit Abi-Training, Hinweisen und Lösungswegen (Android-APK, iPhone/iPad über Safari, Web-App):

- [Vektor-Quest](vektor-quest/): Analytische Geometrie
- [Kurven-Quest](analysis-quest/): Analysis
- [Zufalls-Quest](stochastik-quest/): Stochastik

**Neu: [Parole-Quest](franzoesisch-quest/)** für die mündliche Abiturprüfung Französisch (Berlin): Prüfungs-Simulation mit Sprachausgabe, Dialog-Duell, Sprech-Training mit Spracherkennung und Grammatik-Check, Texte, Zitate, Redemittel und Vokabeln zu allen vier Kurshalbjahren.

Zu jedem Aufgabentyp gibt es Erklärvideos auf YouTube (MathemaTrick und Mathe by Daniel Jung), Übersicht: [ERKLAERVIDEOS.md](ERKLAERVIDEOS.md).

---

BVG-Abfahrten in meiner Nähe, per GPS.

- **Web-App** (`index.html`, `manifest.webmanifest`, `sw.js`, `icons/`): läuft im Browser, installierbar als PWA.
- **Android-Widget** (`android/`): echte App mit Startbildschirm-Widget. Tippen auf das Widget holt Standort und Abfahrten, die Titelzeile öffnet die Einstellungen (Haltestellen, Linien und Richtungen, Ziel für Verbindungen).
- **iPhone-Widget** (`ios/`): Skript für die App Scriptable mit denselben Funktionen, siehe `ios/README.md`.

APK bauen (JDK 17+ und Android SDK nötig):

```
cd android
./gradlew assembleDebug
# -> app/build/outputs/apk/debug/app-debug.apk
```

Daten: [v6.bvg.transport.rest](https://v6.bvg.transport.rest)
