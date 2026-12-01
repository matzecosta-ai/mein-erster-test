// Erklärvideos vom YouTube-Kanal MathemaTrick (Susanne Scherer), passend zu den Aufgabentypen.
// Jede Zuordnung wurde geprüft (Kanal per oEmbed bestätigt). Fehlt ein Typ, gab es kein passendes Video.
(function (root) {
'use strict';
const Videos = { channel: 'MathemaTrick', channelUrl: 'https://www.youtube.com/@MathemaTrick', byType: {
 "grd_wuerfel": [
  {
   "id": "jaYVM45wG7M",
   "t": "Ereignismenge bei 2 x würfeln, Augensumme (Teil 1)",
   "len": "5:35"
  }
 ],
 "grd_gegen": [
  {
   "id": "HG9tCAeZY3Y",
   "t": "Wahrscheinlichkeit würfeln, mindestens eine 6, Wahrscheinlichkeitsrechnung mehrere Würfel",
   "len": "3:46"
  },
  {
   "id": "NDGzi0INL1E",
   "t": "GEGENEREIGNIS formulieren – Mindestens 1 Pilz ist giftig, Wahrscheinlichkeit, Stochastik",
   "len": "9:29"
  }
 ],
 "grd_mengen": [
  {
   "id": "vJ-lU69hyhI",
   "t": "Schnittmenge",
   "len": "2:32"
  },
  {
   "id": "Y-v4UkhCuO0",
   "t": "Vereinigungsmenge",
   "len": "1:47"
  }
 ],
 "grd_symbol": [
  {
   "id": "NDGzi0INL1E",
   "t": "GEGENEREIGNIS formulieren – Mindestens 1 Pilz ist giftig, Wahrscheinlichkeit, Stochastik",
   "len": "9:29"
  },
  {
   "id": "ed_z1CWEZg8",
   "t": "Mengen zeichnen – Venn Diagramme",
   "len": "5:38"
  }
 ],
 "grd_haeufig": [
  {
   "id": "rXRMLZtkoUA",
   "t": "Absolute Häufigkeiten und relative Häufigkeiten",
   "len": "4:31"
  }
 ],
 "kom_zaehlen": [
  {
   "id": "wKfOBPmd-44",
   "t": "Möglichkeiten bei einem 3-stelligen Zahlenschloss berechnen, Fahrradschloss, Code",
   "len": "4:42"
  },
  {
   "id": "XsL0DAbC4gs",
   "t": "Wie viele Passwörter sind möglich? 🤔 – Kombinatorik",
   "len": "6:46"
  }
 ],
 "kom_mit": [
  {
   "id": "IkAZPaNlemI",
   "t": "Wahrscheinlichkeit Glücksrad – Baumdiagramm",
   "len": "6:29"
  }
 ],
 "kom_ohne": [
  {
   "id": "TsiAKQtwY8Y",
   "t": "Wahrscheinlichkeitsrechnung – Kugeln ziehen OHNE Zurücklegen einfach erklärt",
   "len": "21:29"
  },
  {
   "id": "rhfcHlaDzOE",
   "t": "BAUMDIAGRAMM erstellen einfach erklärt – ohne Zurücklegen",
   "len": "10:43"
  }
 ],
 "kom_mindestens": [
  {
   "id": "TsiAKQtwY8Y",
   "t": "Wahrscheinlichkeitsrechnung – Kugeln ziehen OHNE Zurücklegen einfach erklärt",
   "len": "21:29"
  }
 ],
 "bau_pfad": [
  {
   "id": "rhfcHlaDzOE",
   "t": "BAUMDIAGRAMM erstellen einfach erklärt – ohne Zurücklegen",
   "len": "10:43"
  },
  {
   "id": "IkAZPaNlemI",
   "t": "Wahrscheinlichkeit Glücksrad – Baumdiagramm",
   "len": "6:29"
  }
 ],
 "bau_drei": [
  {
   "id": "spxGV7XqP44",
   "t": "3 Mal WÜRFELN mindestens eine 6 – WAHRSCHEINLICHKEIT Würfel berechnen, mehrere Würfe",
   "len": "10:38"
  }
 ],
 "bau_vft": [
  {
   "id": "DkC6FLraUpQ",
   "t": "BAUMDIAGRAMM in VIERFELDERTAFEL übersetzen – Wahrscheinlichkeit einfach erklärt",
   "len": "6:08"
  }
 ],
 "bau_total": [
  {
   "id": "yMTOeJeUeFs",
   "t": "Bedingte Wahrscheinlichkeit TEXTAUFGABE – Test Krankheit",
   "len": "10:02"
  }
 ],
 "bed_vft": [
  {
   "id": "D8CmUA9x4Hw",
   "t": "Bedingte Wahrscheinlichkeit",
   "len": "5:24"
  },
  {
   "id": "DkC6FLraUpQ",
   "t": "BAUMDIAGRAMM in VIERFELDERTAFEL übersetzen – Wahrscheinlichkeit einfach erklärt",
   "len": "6:08"
  }
 ],
 "bed_bayes": [
  {
   "id": "yMTOeJeUeFs",
   "t": "Bedingte Wahrscheinlichkeit TEXTAUFGABE – Test Krankheit",
   "len": "10:02"
  }
 ],
 "bed_formel": [
  {
   "id": "D8CmUA9x4Hw",
   "t": "Bedingte Wahrscheinlichkeit",
   "len": "5:24"
  }
 ],
 "bed_symbol": [
  {
   "id": "D8CmUA9x4Hw",
   "t": "Bedingte Wahrscheinlichkeit",
   "len": "5:24"
  }
 ],
 "zgr_erwartung": [
  {
   "id": "2YlN7GP80ng",
   "t": "Erwartungswert bei Gewinnspiel",
   "len": "2:57"
  }
 ],
 "zgr_fehlend": [
  {
   "id": "q6Rk3xD0xNQ",
   "t": "GLÜCKSRAD Wahrscheinlichkeitsverteilung – Tabelle erstellen, Wahrscheinlichkeit berechnen",
   "len": "10:22"
  }
 ],
 "zgr_fair": [
  {
   "id": "2YlN7GP80ng",
   "t": "Erwartungswert bei Gewinnspiel",
   "len": "2:57"
  }
 ],
 "zgr_vert": [
  {
   "id": "q6Rk3xD0xNQ",
   "t": "GLÜCKSRAD Wahrscheinlichkeitsverteilung – Tabelle erstellen, Wahrscheinlichkeit berechnen",
   "len": "10:22"
  }
 ],
 "sta_mittel": [
  {
   "id": "DZxhmvpFnqA",
   "t": "MITTELWERT berechnen – Notendurchschnitt, arithmetisches Mittel, Durchschnitt",
   "len": "5:13"
  }
 ],
 "sta_median": [
  {
   "id": "-zOaiuB6RVs",
   "t": "Median berechnen – Zentralwert einfach erklärt",
   "len": "3:27"
  }
 ],
 "bin_erkennen": [
  {
   "id": "P7bYN2s-px0",
   "t": "Bernoulli-Kette, Binomialkoeffizient, Bernoulli-Experiment, Formel, Gleichung, Erklärung",
   "len": "3:49"
  }
 ],
 "bin_punkt": [
  {
   "id": "YmUF2lY_Rrw",
   "t": "Bernoulli Formel einfach erklärt – Schritt für Schritt",
   "len": "12:33"
  }
 ],
 "bin_formel": [
  {
   "id": "YmUF2lY_Rrw",
   "t": "Bernoulli Formel einfach erklärt – Schritt für Schritt",
   "len": "12:33"
  }
 ]
} };
if (typeof module !== 'undefined' && module.exports) module.exports = Videos;
else root.Videos = Videos;
})(typeof window !== 'undefined' ? window : globalThis);
