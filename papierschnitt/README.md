# Papierschnitt (Arbeitstitel)

Klickbarer Entwurf für ein Windows-Programm von [Paper Orbit Studio](https://paperorbit.studio):
Rohmaterial sichten, transkribieren, durchsuchen und daraus einen Schnittplan mit Timecodes schreiben.
`index.html` im Browser öffnen. Material und Personen sind erfunden, der Player simuliert Video ohne Ton.

## Festgelegt im Konzept
- Produkt zum Verkauf. Rollen: Ingest, Redaktion, Schnitt.
- Eine Stelle ist immer Bandname + Timecode. Namen kommen von Kamera oder Ingest, das Programm prüft sie auf Dopplungen.
- Originaldateien werden nie umbenannt.
- Bausteine im Schnittplan: Sprechertext mit Bildhinweis, O-Ton, Situation, Musik.
- Player: bildgenau vor und zurück, rückwärts abspielen, J/K/L bis 8-fach.
- Übergabe an Avid, Premiere und Resolve. Word-Pläne lassen sich einlesen und ausgeben.

## Simuliert oder offen
- Keine echte Videowiedergabe, Transkription oder Bedeutungssuche.
- EDL und ALE werden aus dem Plan erzeugt, sind aber noch in keinem Schnittprogramm getestet.
- XML und AAF fehlen, ebenso frei andockbare Fenster und ein zweiter Monitor.
