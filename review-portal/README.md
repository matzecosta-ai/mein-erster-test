# Review-Portal (Filme freigeben und kommentieren)

Ein eigenes, schlankes Frame.io für dein Strato-Webhosting. Kunden öffnen einen geheimen Link (optional mit Passwort), schauen den Film an, spulen frame-genau und kommentieren direkt an der Stelle im Film. Auf Wunsch zeichnen sie dabei auch ins Bild.

## Funktionen

**Für deine Kunden**
- Player mit Timecode (HH:MM:SS:FF), Framerate und Start-Timecode wie im Schnitt
- Spulen: 1 Frame und 10 Frames vor/zurück, 1 Sekunde (J/L), Anfang/Ende, Timeline zum Ziehen
- Geschwindigkeit 0,25× bis 2×, Schleife, Lautstärke, Vollbild
- Kommentare an einem bestimmten Frame, als Marker auf der Timeline (orange = offen, grün = erledigt)
- Zeichnen im Bild: Freihand, Pfeil und Rechteck in 5 Farben
- Antworten auf Kommentare, „erledigt“ abhaken, eigene Kommentare bearbeiten oder löschen
- Versionen (v1, v2, …) per Auswahlliste, jede mit eigenen Kommentaren; beim Wechseln bleibt die Position erhalten
- Download-Knopf (die Abspieldatei, eine Master-Datei oder ein HiDrive-Freigabelink)
- Funktioniert auch auf Handy und Tablet; Tastenkürzel mit `?`

**Für dich (Admin)**
- Projekte anlegen, archivieren und löschen
- Geheimen Link kopieren oder neu erzeugen; Passwort setzen oder entfernen; Download erlauben oder sperren
- Versionen hochladen, direkt im Browser in Stücken (umgeht Stratos Upload-Grenze) oder per FTP
- Übersicht der offenen Kommentare pro Projekt und Version
- **E-Mail bei neuen Kommentaren**: gesammelt statt einzeln, global und pro Projekt abschaltbar
- Export pro Version als **CSV** (Excel), als **EDL mit Markern** für DaVinci Resolve oder als **Avid-Marker-Datei** für Media Composer

## Voraussetzungen

- Strato-Webhosting mit **PHP 8.0 oder neuer** (im Strato-Kundenlogin unter *Einstellungen > PHP-Version* einstellen)
- **SQLite** (bei Strato normalerweise aktiv) oder eine Strato-**MySQL**-Datenbank
- **SSL** für die Domain (bei Strato inklusive, im Kundenlogin aktivieren)
- Ein FTP-Programm, z. B. [FileZilla](https://filezilla-project.org); die Zugangsdaten stehen im Kundenlogin unter *SFTP/SSH*
- Genug Webspace für die Videos

## Auf dem eigenen Rechner testen

So kannst du alles ausprobieren, bevor es auf den Webspace geht. Nötig ist nur PHP 8.

**Mac**
1. Einmalig PHP installieren: [Homebrew](https://brew.sh) einrichten, dann im Terminal `brew install php` eingeben.
2. Im Ordner des Portals **`start-mac.command`** doppelklicken. Meldet macOS „nicht verifizierter Entwickler“: Rechtsklick > *Öffnen* > *Öffnen*.
   Alternativ im Terminal: `cd` in den Ordner, dann `php -S localhost:8000 dev-router.php`
3. Der Browser öffnet `http://localhost:8000/install.php`. Dort einrichten wie unten beschrieben.

**Windows**
1. Einmalig PHP holen: auf [windows.php.net/download](https://windows.php.net/download/) das Zip „VS16/VS17 x64 **Thread Safe**“ der aktuellen PHP-8-Version laden und nach **`C:\php`** entpacken (so, dass `C:\php\php.exe` existiert).
2. Im Ordner des Portals **`start-windows.bat`** doppelklicken. Fragt die Windows-Firewall nach, „Zulassen“ wählen.
3. Der Browser öffnet `http://localhost:8000/install.php`.

**Hinweise zum lokalen Test**
- Das Fenster mit dem Server offen lassen; Schließen beendet das Portal.
- Kunden-Links funktionieren nur auf deinem Rechner (`localhost`). Zum Ausprobieren der Kundensicht den Link einfach in einem privaten Browserfenster öffnen.
- E-Mails werden lokal in der Regel nicht verschickt. Das geht erst auf dem Webspace.
- Lokale Projekte und Videos werden beim Hochladen auf Strato **nicht** mitgenommen, solange du die Ordner `data` und `media` sowie `config.php` nicht mit hochlädst. Für einen sauberen Start auf dem Server lädst du das frische Paket hoch.
- `dev-router.php` und die Start-Dateien sind nur für den lokalen Test. Auf dem Server stören sie nicht und sind dort gesperrt.

## Installation bei Strato

1. **Hochladen:** Lade den kompletten Ordner `review-portal` per (S)FTP in deinen Webspace, z. B. nach `/review`.
2. Optional eine **Subdomain** anlegen (z. B. `review.deinefirma.de`) und im Kundenlogin auf den Ordner `/review` zeigen lassen.
3. Im Browser `https://review.deinefirma.de/install.php` aufrufen (bzw. `https://deinefirma.de/review/install.php`).
4. Die Prüfliste muss grün sein, bis auf „PDO MySQL“, wenn du SQLite nimmst. Wenn „beschreibbar“ rot ist: im FTP-Programm für die Ordner `data`, `media`, `media/incoming` und den Programmordner die Rechte auf **755** setzen (notfalls 775).
5. Admin-Passwort vergeben, **SQLite** wählen (einfachste Variante) und auf „Einrichten“ klicken.
6. Danach landest du im Admin-Bereich unter `/admin/`.

> Die Datei `config.php` wird automatisch erzeugt. Zum kompletten Neu-Einrichten `config.php` per FTP löschen.
> Admin-Passwort vergessen? `config.php` herunterladen, die Zeile `admin_password_hash` leeren, wieder hochladen und `install.php` erneut aufrufen. Projekte bleiben erhalten.

## Arbeitsablauf

1. Im Admin **neues Projekt** anlegen (Name, Kunde, optional Passwort).
2. **Version hochladen:** Abspieldatei auswählen, Framerate und Start-Timecode einstellen und festlegen, was der Kunde herunterladen darf.
3. **Link kopieren** und an den Kunden schicken, bei Passwort das Passwort am besten auf einem anderen Weg.
4. Kommentare erscheinen beim Kunden und bei dir. Offene Kommentare zählt die Projektliste.
5. Für Änderungen eine **neue Version** hochladen. Der Kunde sieht automatisch die neueste und kann über die Auswahlliste ältere Versionen samt Kommentaren aufrufen.
6. Kommentare als Marker in den Schnitt holen:
   - *Avid Media Composer:* bei der Version auf **„Avid-Marker“** klicken. Dann in Avid die Sequenz öffnen, *Tools > Markers*, im Marker-Fenster rechte Maustaste > **Import Markers** und die .txt-Datei wählen.
     Offene Kommentare werden rot, erledigte grün, alle liegen auf Spur V1. Antworten stehen im Markertext, und mehrere Kommentare auf demselben Frame werden zu einem Marker zusammengefasst (Avid erlaubt nur einen Marker pro Frame).
     Wichtig: Die Sequenz braucht dieselbe Framerate und denselben Start-Timecode wie bei der Version eingetragen, sonst landen die Marker an der falschen Stelle oder gar nicht.
   - *DaVinci Resolve:* **„EDL (Resolve)“** exportieren, dann Media Pool > Timeline rechtsklicken > *Timelines > Import > Timeline Markers from EDL*
   - *Premiere Pro:* die CSV nutzen (z. B. mit einem Marker-Import-Skript oder -Plugin)

## E-Mail bei neuen Kommentaren

Im Admin unter **Einstellungen**:
1. „Benachrichtigungen per E-Mail einschalten“ anhaken.
2. **Empfänger** ist deine Adresse. Als **Absender** eine Adresse deiner Strato-Domain eintragen (z. B. `review@deinefirma.de`), sonst lehnt Strato den Versand ab oder die Mail landet im Spam.
3. Wählen, **wann** geschickt wird: sofort oder gesammelt nach 5, 15 oder 30 Minuten Ruhe. Bei „5 Minuten“ kommt eine Mail mit allen Kommentaren, sobald der Kunde 5 Minuten lang nichts Neues geschrieben hat (spätestens 30 Minuten nach dem ersten).
4. Mit „Test-Mail schicken“ prüfen, ob alles ankommt. Bitte auch im Spam-Ordner nachsehen.

- **Abwählen:** global über den Haken in den Einstellungen oder nur für einzelne Projekte unter *Projekt-Einstellungen > „E-Mail an mich bei neuen Kommentaren“*. Solche Projekte tragen in der Liste das Zeichen „🔕 keine Mail“.
- Jeder Kommentar in der Mail hat einen Link, der direkt an die Stelle im Film springt. Wenn du im Admin angemeldet bist, brauchst du dabei kein Passwort.
- Deine eigenen Kommentare und Antworten als Admin lösen keine Mail aus.
- Einen Cronjob braucht es nicht. Fällige Mails gehen beim nächsten Seitenaufruf raus, und solange der Kunde den Player offen hat, fragt dieser alle 20 Sekunden nach. Schließt der Kunde den Browser direkt nach dem letzten Kommentar und ruft danach niemand eine Seite auf, kommt die Mail erst beim nächsten Aufruf (spätestens, wenn du den Admin öffnest). Wer das vermeiden will, stellt „sofort“ ein.

## Große Dateien

- **Im Browser:** Uploads laufen in Stücken. Dauer und Fortschritt werden angezeigt, Abbrüche werden automatisch wiederholt. Das Fenster bis zum Ende offen lassen.
- **Per FTP (für sehr große Master):** Datei in den Ordner `media/incoming` laden. Sie erscheint dann im Admin in der Auswahlliste.
- **Über HiDrive:** Master-Datei auf HiDrive lassen, dort einen Freigabelink erstellen und den Link bei der Version als „Externer Link“ eintragen.

## Export-Einstellungen für die Abspieldatei

Damit der Film in jedem Browser läuft und die Frame-Schritte exakt sind:

| Einstellung | Wert |
|---|---|
| Format | MP4 (H.264), Audio AAC |
| Auflösung | 1920×1080 (oder 1280×720 für schnelle Leitungen) |
| Bitrate | 8–12 Mbit/s für 1080p |
| Keyframe-Abstand | 1 Sekunde (z. B. 25 bei 25 fps) – für schnelles, genaues Springen |
| Framerate | gleich wie im Projekt, konstant (CFR) |
| Fast Start / „Für Web optimieren“ | **an** (sonst startet das Video erst nach komplettem Laden) |

- *Premiere / Media Encoder:* Preset „H.264 – Match Source – High bitrate“, unter Video > Erweitert „Keyframe-Abstand“ setzen.
- *DaVinci Resolve:* Deliver > MP4, H.264, Keyframes „Every 25 frames“.
- *ffmpeg:* `ffmpeg -i master.mov -c:v libx264 -crf 20 -pix_fmt yuv420p -g 25 -c:a aac -b:a 192k -movflags +faststart review.mp4`

ProRes, DNxHD oder MXF können Browser nicht abspielen. Solche Dateien eignen sich aber gut als Download-Datei.

## Sicherheit

- Jeder Projektlink enthält einen zufälligen 32-stelligen Schlüssel. Ohne den Link findet niemand das Projekt.
- Mit Passwort sehen Unbefugte auch mit Link nichts. Die Videodateien haben zusätzlich zufällige, nicht erratbare Namen.
- „Neuen geheimen Link erzeugen“ macht den alten Link sofort ungültig.
- Die Ordner `data`, `inc` und `media/incoming` sind per `.htaccess` gesperrt, und im Ordner `media` werden keine Skripte ausgeführt.
- Hinweis: Wer eine Videodatei-Adresse einmal hat (z. B. weil der Kunde sie weitergibt), kann diese eine Datei auch ohne Passwort laden. Das ist bei Frame.io-Freigabelinks genauso.

## Datensicherung

Sichere regelmäßig per FTP den Ordner `data` (Kommentare und Projekte) und die Datei `config.php`. Die Videos liegen in `media`.

## Ordnerübersicht

```
review-portal/
├── install.php        Einrichtung
├── review.php         Seite für Kunden (Player)
├── api.php            Kommentare speichern und laden
├── admin/             Admin-Bereich (Projekte, Versionen, Upload, Export)
├── assets/            Gestaltung und Player-Logik
├── inc/               interne Programmteile (gesperrt)
├── data/              Datenbank (gesperrt)
└── media/             Videos (incoming = FTP-Eingang, gesperrt)
```
