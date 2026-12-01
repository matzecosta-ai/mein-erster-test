// Erklärvideos zu den Aufgabentypen: zuerst MathemaTrick (Susanne Scherer), dazu Mathe by Daniel Jung.
// Jede Zuordnung wurde geprüft (Kanal per oEmbed bestätigt). Fehlt ein Typ, gab es kein passendes Video.
(function (root) {
'use strict';
const Videos = { channels: ['MathemaTrick', 'Mathe by Daniel Jung'], byType: {
 "grd_wuerfel": [
  {
   "id": "jaYVM45wG7M",
   "t": "Ereignismenge bei 2 x würfeln, Augensumme (Teil 1)",
   "ch": "MathemaTrick",
   "len": "5:35"
  },
  {
   "id": "ZkfSvfOfOfk",
   "t": "Laplace, Laplaceversuch, Laplaceexperiment",
   "ch": "Mathe by Daniel Jung",
   "len": "2:54"
  }
 ],
 "grd_gegen": [
  {
   "id": "HG9tCAeZY3Y",
   "t": "Wahrscheinlichkeit würfeln, mindestens eine 6, Wahrscheinlichkeitsrechnung mehrere Würfel",
   "ch": "MathemaTrick",
   "len": "3:46"
  },
  {
   "id": "NDGzi0INL1E",
   "t": "GEGENEREIGNIS formulieren – Mindestens 1 Pilz ist giftig, Wahrscheinlichkeit, Stochastik",
   "ch": "MathemaTrick",
   "len": "9:29"
  },
  {
   "id": "zJaYWT-IYsA",
   "t": "Höchstens-Mindestens-Aufgabe, Wahrscheinlichkeitsrechnung",
   "ch": "Mathe by Daniel Jung",
   "len": "2:11"
  }
 ],
 "grd_mengen": [
  {
   "id": "vJ-lU69hyhI",
   "t": "Schnittmenge",
   "ch": "MathemaTrick",
   "len": "2:32"
  },
  {
   "id": "Y-v4UkhCuO0",
   "t": "Vereinigungsmenge",
   "ch": "MathemaTrick",
   "len": "1:47"
  },
  {
   "id": "C1234OLa_u0",
   "t": "Schnittmenge & Vereinigungsmenge plus Venn Diagramm",
   "ch": "Mathe by Daniel Jung",
   "len": "2:54"
  }
 ],
 "grd_symbol": [
  {
   "id": "NDGzi0INL1E",
   "t": "GEGENEREIGNIS formulieren – Mindestens 1 Pilz ist giftig, Wahrscheinlichkeit, Stochastik",
   "ch": "MathemaTrick",
   "len": "9:29"
  },
  {
   "id": "ed_z1CWEZg8",
   "t": "Mengen zeichnen – Venn Diagramme",
   "ch": "MathemaTrick",
   "len": "5:38"
  },
  {
   "id": "lmJFEh72TT0",
   "t": "Übersicht Mengen, Schnitt, Differenz, Vereinigung, Komplementär, Disjunkt, Teilmenge | Daniel Jung",
   "ch": "Mathe by Daniel Jung",
   "len": "6:01"
  }
 ],
 "grd_haeufig": [
  {
   "id": "rXRMLZtkoUA",
   "t": "Absolute Häufigkeiten und relative Häufigkeiten",
   "ch": "MathemaTrick",
   "len": "4:31"
  },
  {
   "id": "kIZ9-mGbuN8",
   "t": "Absolute und relative Häufigkeit, Statistik",
   "ch": "Mathe by Daniel Jung",
   "len": "1:48"
  }
 ],
 "kom_zaehlen": [
  {
   "id": "wKfOBPmd-44",
   "t": "Möglichkeiten bei einem 3-stelligen Zahlenschloss berechnen, Fahrradschloss, Code",
   "ch": "MathemaTrick",
   "len": "4:42"
  },
  {
   "id": "XsL0DAbC4gs",
   "t": "Wie viele Passwörter sind möglich? 🤔 – Kombinatorik",
   "ch": "MathemaTrick",
   "len": "6:46"
  },
  {
   "id": "aHeqPnTyMI0",
   "t": "Kombinatorik, Permutation, Variation, Kombination, Beispiele, Abzählverfahren",
   "ch": "Mathe by Daniel Jung",
   "len": "2:27"
  }
 ],
 "kom_mit": [
  {
   "id": "IkAZPaNlemI",
   "t": "Wahrscheinlichkeit Glücksrad – Baumdiagramm",
   "ch": "MathemaTrick",
   "len": "6:29"
  },
  {
   "id": "1Yu13t3wVRc",
   "t": "Ziehen Mit Zurücklegen - Wahrscheinlichkeiten bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "4:39"
  }
 ],
 "kom_ohne": [
  {
   "id": "TsiAKQtwY8Y",
   "t": "Wahrscheinlichkeitsrechnung – Kugeln ziehen OHNE Zurücklegen einfach erklärt",
   "ch": "MathemaTrick",
   "len": "21:29"
  },
  {
   "id": "rhfcHlaDzOE",
   "t": "BAUMDIAGRAMM erstellen einfach erklärt – ohne Zurücklegen",
   "ch": "MathemaTrick",
   "len": "10:43"
  },
  {
   "id": "wO4xpxvqnIM",
   "t": "Urnenmodell Ziehen ohne Zurücklegen, Beispiel, Kugeln, Stochastik",
   "ch": "Mathe by Daniel Jung",
   "len": "5:31"
  }
 ],
 "kom_mindestens": [
  {
   "id": "TsiAKQtwY8Y",
   "t": "Wahrscheinlichkeitsrechnung – Kugeln ziehen OHNE Zurücklegen einfach erklärt",
   "ch": "MathemaTrick",
   "len": "21:29"
  },
  {
   "id": "ZjEjYIqd8bo",
   "t": "Baumdiagramm, ohne Zurücklegen, Wahrscheinlichkeit",
   "ch": "Mathe by Daniel Jung",
   "len": "3:21"
  }
 ],
 "bau_pfad": [
  {
   "id": "rhfcHlaDzOE",
   "t": "BAUMDIAGRAMM erstellen einfach erklärt – ohne Zurücklegen",
   "ch": "MathemaTrick",
   "len": "10:43"
  },
  {
   "id": "IkAZPaNlemI",
   "t": "Wahrscheinlichkeit Glücksrad – Baumdiagramm",
   "ch": "MathemaTrick",
   "len": "6:29"
  },
  {
   "id": "gw0AaVLkRE0",
   "t": "1. & 2. Pfadregel in der Wahrscheinlichkeitsrechnung",
   "ch": "Mathe by Daniel Jung",
   "len": "4:15"
  }
 ],
 "bau_drei": [
  {
   "id": "spxGV7XqP44",
   "t": "3 Mal WÜRFELN mindestens eine 6 – WAHRSCHEINLICHKEIT Würfel berechnen, mehrere Würfe",
   "ch": "MathemaTrick",
   "len": "10:38"
  },
  {
   "id": "7B0rKLTUPZ0",
   "t": "Baumdiagramm und Pfadregeln",
   "ch": "Mathe by Daniel Jung",
   "len": "4:19"
  }
 ],
 "bau_vft": [
  {
   "id": "DkC6FLraUpQ",
   "t": "BAUMDIAGRAMM in VIERFELDERTAFEL übersetzen – Wahrscheinlichkeit einfach erklärt",
   "ch": "MathemaTrick",
   "len": "6:08"
  },
  {
   "id": "xslCG8xjGjI",
   "t": "4-Felder-Tafel in der Stochastik",
   "ch": "Mathe by Daniel Jung",
   "len": "5:05"
  }
 ],
 "bau_total": [
  {
   "id": "yMTOeJeUeFs",
   "t": "Bedingte Wahrscheinlichkeit TEXTAUFGABE – Test Krankheit",
   "ch": "MathemaTrick",
   "len": "10:02"
  },
  {
   "id": "JChKeuwoE9g",
   "t": "A priori, a posteriori, bedingte+totale Wahrscheinlichkeit, Bayes Statistik",
   "ch": "Mathe by Daniel Jung",
   "len": "3:51"
  }
 ],
 "bed_vft": [
  {
   "id": "D8CmUA9x4Hw",
   "t": "Bedingte Wahrscheinlichkeit",
   "ch": "MathemaTrick",
   "len": "5:24"
  },
  {
   "id": "DkC6FLraUpQ",
   "t": "BAUMDIAGRAMM in VIERFELDERTAFEL übersetzen – Wahrscheinlichkeit einfach erklärt",
   "ch": "MathemaTrick",
   "len": "6:08"
  },
  {
   "id": "nCXYm2BOdrA",
   "t": "4-Felder-Tafel bei der \"Bedingten Wahrscheinlichkeit\"",
   "ch": "Mathe by Daniel Jung",
   "len": "2:52"
  }
 ],
 "bed_bayes": [
  {
   "id": "yMTOeJeUeFs",
   "t": "Bedingte Wahrscheinlichkeit TEXTAUFGABE – Test Krankheit",
   "ch": "MathemaTrick",
   "len": "10:02"
  },
  {
   "id": "WrFSX8VhHf8",
   "t": "Satz von Bayes Anwendungsbeispiel | Verständnis bedingter Wahrscheinlichkeit",
   "ch": "Mathe by Daniel Jung",
   "len": "4:53"
  }
 ],
 "bed_formel": [
  {
   "id": "D8CmUA9x4Hw",
   "t": "Bedingte Wahrscheinlichkeit",
   "ch": "MathemaTrick",
   "len": "5:24"
  },
  {
   "id": "IRaR3wxRKjg",
   "t": "Bedingte Wahrscheinlichkeit Beispiel",
   "ch": "Mathe by Daniel Jung",
   "len": "6:08"
  }
 ],
 "bed_symbol": [
  {
   "id": "D8CmUA9x4Hw",
   "t": "Bedingte Wahrscheinlichkeit",
   "ch": "MathemaTrick",
   "len": "5:24"
  },
  {
   "id": "0FBv25QmEME",
   "t": "Bedingte Wahrscheinlichkeit, Beispiel, Mathe mögen",
   "ch": "Mathe by Daniel Jung",
   "len": "4:28"
  }
 ],
 "zgr_erwartung": [
  {
   "id": "2YlN7GP80ng",
   "t": "Erwartungswert bei Gewinnspiel",
   "ch": "MathemaTrick",
   "len": "2:57"
  },
  {
   "id": "2pMwpt1-TMc",
   "t": "Zufallsgröße, erwarteter Gewinn, Erwartungswert",
   "ch": "Mathe by Daniel Jung",
   "len": "3:30"
  }
 ],
 "zgr_fehlend": [
  {
   "id": "q6Rk3xD0xNQ",
   "t": "GLÜCKSRAD Wahrscheinlichkeitsverteilung – Tabelle erstellen, Wahrscheinlichkeit berechnen",
   "ch": "MathemaTrick",
   "len": "10:22"
  },
  {
   "id": "unwJSkloq8M",
   "t": "Zufallsgröße und Wahrscheinlichkeitsverteilung, Grundlagen mit Beispiel",
   "ch": "Mathe by Daniel Jung",
   "len": "4:04"
  }
 ],
 "zgr_fair": [
  {
   "id": "2YlN7GP80ng",
   "t": "Erwartungswert bei Gewinnspiel",
   "ch": "MathemaTrick",
   "len": "2:57"
  },
  {
   "id": "h6oLhYTGCs0",
   "t": "Faires Spiel, Zufallsgröße, Erwartungswert | Stochastik",
   "ch": "Mathe by Daniel Jung",
   "len": "5:31"
  }
 ],
 "zgr_vert": [
  {
   "id": "q6Rk3xD0xNQ",
   "t": "GLÜCKSRAD Wahrscheinlichkeitsverteilung – Tabelle erstellen, Wahrscheinlichkeit berechnen",
   "ch": "MathemaTrick",
   "len": "10:22"
  },
  {
   "id": "unwJSkloq8M",
   "t": "Zufallsgröße und Wahrscheinlichkeitsverteilung, Grundlagen mit Beispiel",
   "ch": "Mathe by Daniel Jung",
   "len": "4:04"
  }
 ],
 "sta_mittel": [
  {
   "id": "DZxhmvpFnqA",
   "t": "MITTELWERT berechnen – Notendurchschnitt, arithmetisches Mittel, Durchschnitt",
   "ch": "MathemaTrick",
   "len": "5:13"
  },
  {
   "id": "B7Ac8UEb7Hc",
   "t": "Mittelwert, arithmetisches Mittel, Urliste, Rangliste, Statistik",
   "ch": "Mathe by Daniel Jung",
   "len": "2:35"
  }
 ],
 "sta_median": [
  {
   "id": "-zOaiuB6RVs",
   "t": "Median berechnen – Zentralwert einfach erklärt",
   "ch": "MathemaTrick",
   "len": "3:27"
  },
  {
   "id": "P8Vk8eLZ_3g",
   "t": "Zentralwert, Median, Wert in der Mitte, Statistik, Daten",
   "ch": "Mathe by Daniel Jung",
   "len": "4:54"
  }
 ],
 "bin_erkennen": [
  {
   "id": "P7bYN2s-px0",
   "t": "Bernoulli-Kette, Binomialkoeffizient, Bernoulli-Experiment, Formel, Gleichung, Erklärung",
   "ch": "MathemaTrick",
   "len": "3:49"
  },
  {
   "id": "qRkUCU7oJ34",
   "t": "Binomialverteilung, Formel von Bernoulli, Stochastik, Bernoulli-Formel",
   "ch": "Mathe by Daniel Jung",
   "len": "6:42"
  }
 ],
 "bin_punkt": [
  {
   "id": "YmUF2lY_Rrw",
   "t": "Bernoulli Formel einfach erklärt – Schritt für Schritt",
   "ch": "MathemaTrick",
   "len": "12:33"
  },
  {
   "id": "QrfETC99a9Y",
   "t": "Formel von Bernoulli, Binomialverteilung",
   "ch": "Mathe by Daniel Jung",
   "len": "6:08"
  }
 ],
 "bin_formel": [
  {
   "id": "YmUF2lY_Rrw",
   "t": "Bernoulli Formel einfach erklärt – Schritt für Schritt",
   "ch": "MathemaTrick",
   "len": "12:33"
  },
  {
   "id": "Xmw4fRLkFfs",
   "t": "Binomialverteilung, Formel von Bernoulli, Stochastik",
   "ch": "Mathe by Daniel Jung",
   "len": "4:57"
  }
 ],
 "grd_add": [
  {
   "id": "8Wr4nL_RcUU",
   "t": "Summenregel, Additionsregel, Oder-Ereignis, Verknüpfte Ereignisse",
   "ch": "Mathe by Daniel Jung",
   "len": "3:01"
  }
 ],
 "kom_lotto": [
  {
   "id": "IcoKI2AsPr0",
   "t": "Wahrscheinlichkeit für Lottogewinn 6 aus 49 plus Superzahl inkl. Version 10er Voll-System",
   "ch": "Mathe by Daniel Jung",
   "len": "4:09"
  }
 ],
 "bed_unabh": [
  {
   "id": "vfBMGefSNvA",
   "t": "Stochastische Unabhängigkeit prüfen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:08"
  }
 ],
 "zgr_varianz": [
  {
   "id": "2hK6MuUY5lM",
   "t": "Standardabweichung, Erwartungswert bei Zufallsgrößen",
   "ch": "Mathe by Daniel Jung",
   "len": "4:41"
  }
 ],
 "sta_modal": [
  {
   "id": "OM90fGYTj_w",
   "t": "Mittelwert, Median, Modalwert | Statistik",
   "ch": "Mathe by Daniel Jung",
   "len": "7:30"
  }
 ],
 "sta_streu": [
  {
   "id": "JXfEsb-HKcs",
   "t": "Mittlere lineare Abweichung vom Mittelwert, Statistik",
   "ch": "Mathe by Daniel Jung",
   "len": "2:06"
  },
  {
   "id": "OIgMLdeSUPE",
   "t": "Mittlere quadratische Abweichung  vom Mittelwert",
   "ch": "Mathe by Daniel Jung",
   "len": "2:32"
  }
 ],
 "bin_kumul": [
  {
   "id": "ouBhOUMsVUo",
   "t": "Binomialverteilung | Ablesen von der Tabelle",
   "ch": "Mathe by Daniel Jung",
   "len": "5:05"
  }
 ],
 "bin_kenn": [
  {
   "id": "ZUIRzVONaH8",
   "t": "Standardabweichung um den Erwartungswert, Binomialverteilung, Aufgabenbeispiel",
   "ch": "Mathe by Daniel Jung",
   "len": "4:13"
  }
 ],
 "bin_mindestens": [
  {
   "id": "At8Pdh-JUho",
   "t": "3 mal Mindestens Aufgabe in langsam:), Stochastik, n gesucht",
   "ch": "Mathe by Daniel Jung",
   "len": "6:03"
  }
 ],
 "bin_modus": [
  {
   "id": "sTVbck2opLs",
   "t": "Binomialverteilung, Schaubild, Histogramm",
   "ch": "Mathe by Daniel Jung",
   "len": "4:20"
  }
 ]
} };
if (typeof module !== 'undefined' && module.exports) module.exports = Videos;
else root.Videos = Videos;
})(typeof window !== 'undefined' ? window : globalThis);
