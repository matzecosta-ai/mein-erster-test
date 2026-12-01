// Erklärvideos vom YouTube-Kanal MathemaTrick (Susanne Scherer), passend zu den Aufgabentypen.
// Jede Zuordnung wurde geprüft (Kanal per oEmbed bestätigt). Fehlt ein Typ, gab es kein passendes Video.
(function (root) {
'use strict';
const Videos = { channel: 'MathemaTrick', channelUrl: 'https://www.youtube.com/@MathemaTrick', byType: {
 "fkt_pq": [
  {
   "id": "IM1WtnTYJK4",
   "t": "PQ-FORMEL anwenden – NULLSTELLEN berechnen, Lösungsformel, QUADRATISCHE Gleichungen lösen",
   "len": "10:30"
  }
 ],
 "fkt_ausklammern": [
  {
   "id": "oywjcZxfwS4",
   "t": "NULLSTELLEN berechnen x hoch 3 – Ausklammern, Satz vom Nullprodukt",
   "len": "5:34"
  },
  {
   "id": "z4BjIqYJCps",
   "t": "NULLSTELLEN durch Ausklammern und pq Formel bestimmen – Nullstellen berechnen Ausklammern",
   "len": "6:01"
  }
 ],
 "fkt_biquad": [
  {
   "id": "MWyih-7KIEA",
   "t": "BIQUADRATISCHE Gleichung lösen – x hoch 4, x hoch 2, SUBSTITUTION – Beispiel und Erklärung",
   "len": "10:53"
  }
 ],
 "fkt_expgl": [
  {
   "id": "yu9AGvHD1y0",
   "t": "EXPONENTIALGLEICHUNGEN lösen mit LOGARITHMUS einfach erklärt",
   "len": "9:56"
  }
 ],
 "fkt_nullprodukt": [
  {
   "id": "yBi1p6-s-7s",
   "t": "NULLSTELLEN e Funktion berechnen – e-Funktion Satz vom Nullprodukt",
   "len": "8:08"
  }
 ],
 "fkt_wurzel": [
  {
   "id": "GxPcgTgqeLo",
   "t": "WURZELGLEICHUNGEN lösen einfach erklärt – Gleichungen mit Wurzeln vereinfachen, viele Beispiele",
   "len": "10:24"
  }
 ],
 "fkt_symm": [
  {
   "id": "0tsv-OfsZNY",
   "t": "SYMMETRIE von Funktionen untersuchen – Achsensymmetrie und Punktsymmetrie berechnen",
   "len": "10:43"
  }
 ],
 "fkt_unendlich": [
  {
   "id": "sjhwB-MmghY",
   "t": "Verhalten im UNENDLICHEN – ganzrationale Funktionen, GRENZWERTE Polynomfunktion",
   "len": "10:03"
  },
  {
   "id": "CVtT8TDCg8Y",
   "t": "GRENZWERT e Funktion berechnen – Grenzwerte von Funktionen bestimmen, Limes",
   "len": "10:38"
  }
 ],
 "fkt_trafo": [
  {
   "id": "83IbesrxleM",
   "t": "PARABEL verschieben – Formel aufstellen, Gleichung, Vektor, Normalparabel x- und y-Achse",
   "len": "11:46"
  }
 ],
 "fkt_trig": [
  {
   "id": "T7L-i_Th2Ew",
   "t": "SINUS Funktion strecken, stauchen und verschieben – Parameter",
   "len": "10:52"
  }
 ],
 "fkt_umkehr": [
  {
   "id": "e5-AJTBMHSQ",
   "t": "Umkehrfunktion einer linearen Funktion",
   "len": "2:57"
  }
 ],
 "abl_poly": [
  {
   "id": "GtVWdeevZpw",
   "t": "ALLE Ableitungsregeln mit Beispielen – Übersicht Ableitungen von Funktionen bilden",
   "len": "18:20"
  }
 ],
 "abl_zweite": [
  {
   "id": "GtVWdeevZpw",
   "t": "ALLE Ableitungsregeln mit Beispielen – Übersicht Ableitungen von Funktionen bilden",
   "len": "18:20"
  }
 ],
 "abl_wert": [
  {
   "id": "wo1htpyG9w8",
   "t": "STEIGUNG in einem Punkt berechnen – Ableitung, Funktion ableiten",
   "len": "12:01"
  }
 ],
 "abl_potenz": [
  {
   "id": "y__6V_E8iNE",
   "t": "BRÜCHE ABLEITEN mit und ohne Quotientenregel – Bruch Regeln",
   "len": "13:29"
  },
  {
   "id": "tGkfu_xutWs",
   "t": "Potenzen mit NEGATIVEN EXPONENTEN berechnen – Hochzahlen umschreiben, Bruch, Klammer",
   "len": "9:20"
  }
 ],
 "abl_kette": [
  {
   "id": "GEI1MGsn84E",
   "t": "Ableitung KETTENREGEL Beispiel – Klammer ableiten, innere Ableitung äußere Ableitung",
   "len": "3:48"
  },
  {
   "id": "qGGJ7mw93xY",
   "t": "Innere und äußere Ableitung – Kettenregel ableiten",
   "len": "9:03"
  }
 ],
 "abl_produkt": [
  {
   "id": "piDLE7gFhHQ",
   "t": "ABLEITUNG Produktregel e Funktion – e-Funktion ableiten und zusammenfassen",
   "len": "10:01"
  }
 ],
 "abl_graph": [
  {
   "id": "izChmLKHNEI",
   "t": "ABLEITUNG zeichnen – Graphisches Ableiten, Ableitungsfunktion skizzieren",
   "len": "8:49"
  }
 ],
 "aen_mittel": [
  {
   "id": "sXxK-JATrc0",
   "t": "Durchschnittliche Änderungsrate berechnen im Intervall – Differenzenquotient, mittlere Steigung",
   "len": "9:20"
  }
 ],
 "aen_tangente": [
  {
   "id": "fxz3Hdx4XpM",
   "t": "Gleichung einer TANGENTE bestimmen – Tangentengleichung aufstellen in einem Punkt",
   "len": "6:15"
  }
 ],
 "aen_normale": [
  {
   "id": "RV557UlCkFk",
   "t": "Normalengleichung aufstellen",
   "len": "5:44"
  }
 ],
 "aen_stelle": [
  {
   "id": "JAag3APL_J0",
   "t": "Waagerechte TANGENTE einer Funktion – Punkt bestimmen",
   "len": "7:23"
  },
  {
   "id": "wo1htpyG9w8",
   "t": "STEIGUNG in einem Punkt berechnen – Ableitung, Funktion ableiten",
   "len": "12:01"
  }
 ],
 "aen_sach": [
  {
   "id": "wo1htpyG9w8",
   "t": "STEIGUNG in einem Punkt berechnen – Ableitung, Funktion ableiten",
   "len": "12:01"
  }
 ],
 "kur_extrem": [
  {
   "id": "tFk_dKN6Szw",
   "t": "EXTREMPUNKTE berechnen für Anfänger – Ableitung ganzrationaler Funktionen bestimmen",
   "len": "12:58"
  },
  {
   "id": "szcQ-IhSZd0",
   "t": "EXTREMPUNKTE berechnen 3. Grades – Extremstellen ganzrationale Funktionen",
   "len": "10:27"
  }
 ],
 "kur_wende": [
  {
   "id": "MFE7ulj4TqQ",
   "t": "WENDEPUNKT berechnen – Wendestelle bestimmen",
   "len": "10:50"
  }
 ],
 "kur_wendetangente": [
  {
   "id": "gcsEnaoFmGY",
   "t": "TANGENTENGLEICHUNG Wendepunkt – Wendetangente Gleichung bestimmen, Tangente bestimmen",
   "len": "10:04"
  }
 ],
 "kur_monotonie": [
  {
   "id": "R0zBCociKiI",
   "t": "MONOTONIE berechnen Ableitung – Monotonieverhalten Mathe, Intervall",
   "len": "13:35"
  }
 ],
 "kur_art": [
  {
   "id": "bWCPa6TTDKI",
   "t": "EXTREMA Vorzeichenwechsel Kriterium – Hochpunkt Tiefpunkt berechnen",
   "len": "11:41"
  }
 ],
 "kur_eext": [
  {
   "id": "R7WfeMhgUPI",
   "t": "EXTREMSTELLEN berechnen einfach erklärt – e FUNKTION ableiten, Extrempunkte",
   "len": "14:49"
  }
 ],
 "mod_lgs": [
  {
   "id": "vaahX3Wdxu8",
   "t": "GAUß ALGORITHMUS einfach erklärt – lineare Gleichungssysteme lösen",
   "len": "16:13"
  }
 ],
 "mod_loesbar": [
  {
   "id": "euGSXN6ODqg",
   "t": "Gauß Algorithmus mit PARAMETER – Fallunterscheidung Gleichungssystem, LGS",
   "len": "15:07"
  }
 ],
 "mod_steck2": [
  {
   "id": "MYQWlM098es",
   "t": "PARABEL durch 3 Punkte aufstellen – Funktionsgleichung bestimmen, quadratische Gleichung",
   "len": "11:54"
  }
 ],
 "mod_steck3": [
  {
   "id": "hxQHWL2_0Hw",
   "t": "STECKBRIEFAUFGABEN Mathe – Ganzrationale Funktionen bestimmen 3. Grades",
   "len": "14:28"
  },
  {
   "id": "mZOnBubyqMg",
   "t": "STECKBRIEFAUFGABEN Symmetrie, Wendepunkt – LGS, Gleichungssystem lösen",
   "len": "16:40"
  }
 ],
 "mod_rechteck": [
  {
   "id": "xfktNtpGDPQ",
   "t": "Extremwertaufgaben mit Funktionen – maximaler Flächeninhalt Rechteck unter Parabel",
   "len": "15:48"
  },
  {
   "id": "phUf2zXXB9Y",
   "t": "Findest du das GRÖẞTE RECHTECK mit 100m Seil? – Extremwertaufgabe",
   "len": "9:53"
  }
 ],
 "mod_schachtel": [
  {
   "id": "UIMQGWXz67Y",
   "t": "Wie groß ist das MAXIMALE Volumen? – Extremwertaufgaben Beispiele",
   "len": "15:46"
  }
 ],
 "int_stamm_poly": [
  {
   "id": "mMO3EioOuOE",
   "t": "STAMMFUNKTION Polynomfunktion – Integral, Polynom, ganzrationale Funktionen integrieren",
   "len": "7:19"
  }
 ],
 "int_stamm_e": [
  {
   "id": "TUdRub9U7dA",
   "t": "Bestimmtes INTEGRAL berechnen SUBSTITUTION – Integration e Funktion",
   "len": "4:55"
  }
 ],
 "int_stamm_potenz": [
  {
   "id": "j0DFFsqYRBA",
   "t": "INTEGRATION von BRÜCHEN – gebrochen rationale Funktionen, Bruch, Integral – STAMMFUNKTION bilden",
   "len": "13:12"
  }
 ],
 "int_bestimmt": [
  {
   "id": "0vdcvDg-Lkk",
   "t": "INTEGRALRECHNUNG einfach erklärt – Integrale bestimmen Einführung, Erklärung",
   "len": "9:26"
  }
 ],
 "int_best_e": [
  {
   "id": "TUdRub9U7dA",
   "t": "Bestimmtes INTEGRAL berechnen SUBSTITUTION – Integration e Funktion",
   "len": "4:55"
  }
 ],
 "int_regeln": [
  {
   "id": "0vdcvDg-Lkk",
   "t": "INTEGRALRECHNUNG einfach erklärt – Integrale bestimmen Einführung, Erklärung",
   "len": "9:26"
  }
 ],
 "int_hauptsatz": [
  {
   "id": "0vdcvDg-Lkk",
   "t": "INTEGRALRECHNUNG einfach erklärt – Integrale bestimmen Einführung, Erklärung",
   "len": "9:26"
  }
 ],
 "fla_xachse": [
  {
   "id": "BsI9LD3IQvo",
   "t": "FLÄCHE berechnen INTEGRAL – Integralrechnung Flächenberechnung",
   "len": "12:13"
  }
 ],
 "fla_mehr": [
  {
   "id": "BsI9LD3IQvo",
   "t": "FLÄCHE berechnen INTEGRAL – Integralrechnung Flächenberechnung",
   "len": "12:13"
  }
 ],
 "fla_zwei": [
  {
   "id": "qT39IQ1l-cU",
   "t": "FLÄCHE zwischen 2 Graphen berechnen – Integral zwischen zwei Funktionen, Kurven",
   "len": "10:01"
  }
 ],
 "fla_achsen": [
  {
   "id": "BsI9LD3IQvo",
   "t": "FLÄCHE berechnen INTEGRAL – Integralrechnung Flächenberechnung",
   "len": "12:13"
  }
 ]
} };
if (typeof module !== 'undefined' && module.exports) module.exports = Videos;
else root.Videos = Videos;
})(typeof window !== 'undefined' ? window : globalThis);
