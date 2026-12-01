// Erklärvideos zu den Aufgabentypen: zuerst MathemaTrick (Susanne Scherer), dazu Mathe by Daniel Jung.
// Jede Zuordnung wurde geprüft (Kanal per oEmbed bestätigt). Fehlt ein Typ, gab es kein passendes Video.
(function (root) {
'use strict';
const Videos = { channels: ['MathemaTrick', 'Mathe by Daniel Jung'], byType: {
 "fkt_pq": [
  {
   "id": "IM1WtnTYJK4",
   "t": "PQ-FORMEL anwenden – NULLSTELLEN berechnen, Lösungsformel, QUADRATISCHE Gleichungen lösen",
   "ch": "MathemaTrick",
   "len": "10:30"
  },
  {
   "id": "difR8pYGSeI",
   "t": "PQ Formel zum Lösen quadratischer Gleichungen, Nullstellen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:25"
  }
 ],
 "fkt_ausklammern": [
  {
   "id": "oywjcZxfwS4",
   "t": "NULLSTELLEN berechnen x hoch 3 – Ausklammern, Satz vom Nullprodukt",
   "ch": "MathemaTrick",
   "len": "5:34"
  },
  {
   "id": "z4BjIqYJCps",
   "t": "NULLSTELLEN durch Ausklammern und pq Formel bestimmen – Nullstellen berechnen Ausklammern",
   "ch": "MathemaTrick",
   "len": "6:01"
  },
  {
   "id": "1Kg7InEco6E",
   "t": "Nullstellen, Faktorisieren, Ausklammern",
   "ch": "Mathe by Daniel Jung",
   "len": "5:00"
  }
 ],
 "fkt_biquad": [
  {
   "id": "MWyih-7KIEA",
   "t": "BIQUADRATISCHE Gleichung lösen – x hoch 4, x hoch 2, SUBSTITUTION – Beispiel und Erklärung",
   "ch": "MathemaTrick",
   "len": "10:53"
  },
  {
   "id": "L15xOsiFAb0",
   "t": "Substitutionsmethode, Nullstellen bestimmen, biquadratische Gleichung lösen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:02"
  }
 ],
 "fkt_expgl": [
  {
   "id": "yu9AGvHD1y0",
   "t": "EXPONENTIALGLEICHUNGEN lösen mit LOGARITHMUS einfach erklärt",
   "ch": "MathemaTrick",
   "len": "9:56"
  },
  {
   "id": "puJwpgSmgg0",
   "t": "Gleichungen lösen bei e-Funktionen, Bastelei, Exponentialgleichungen",
   "ch": "Mathe by Daniel Jung",
   "len": "6:19"
  }
 ],
 "fkt_nullprodukt": [
  {
   "id": "yBi1p6-s-7s",
   "t": "NULLSTELLEN e Funktion berechnen – e-Funktion Satz vom Nullprodukt",
   "ch": "MathemaTrick",
   "len": "8:08"
  },
  {
   "id": "OjwbvsFeFr0",
   "t": "Satz vom Nullprodukt, Gleichungen lösen, Nullstellen bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:33"
  }
 ],
 "fkt_wurzel": [
  {
   "id": "GxPcgTgqeLo",
   "t": "WURZELGLEICHUNGEN lösen einfach erklärt – Gleichungen mit Wurzeln vereinfachen, viele Beispiele",
   "ch": "MathemaTrick",
   "len": "10:24"
  },
  {
   "id": "RcoLdKpBMdk",
   "t": "Wurzelgleichungen, lösen, Probe, Bedingungen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:47"
  }
 ],
 "fkt_symm": [
  {
   "id": "0tsv-OfsZNY",
   "t": "SYMMETRIE von Funktionen untersuchen – Achsensymmetrie und Punktsymmetrie berechnen",
   "ch": "MathemaTrick",
   "len": "10:43"
  },
  {
   "id": "78ZvTp4lVQs",
   "t": "Symmetrie, Funktionen, rechnerischer Ablauf, Punktsymmetrie, Achsensymmetrie",
   "ch": "Mathe by Daniel Jung",
   "len": "4:48"
  }
 ],
 "fkt_unendlich": [
  {
   "id": "sjhwB-MmghY",
   "t": "Verhalten im UNENDLICHEN – ganzrationale Funktionen, GRENZWERTE Polynomfunktion",
   "ch": "MathemaTrick",
   "len": "10:03"
  },
  {
   "id": "CVtT8TDCg8Y",
   "t": "GRENZWERT e Funktion berechnen – Grenzwerte von Funktionen bestimmen, Limes",
   "ch": "MathemaTrick",
   "len": "10:38"
  },
  {
   "id": "6V13YiuJ-nc",
   "t": "Grenzwert, Grenzverhalten bei ganzrationalen Funktionen, Limes",
   "ch": "Mathe by Daniel Jung",
   "len": "5:37"
  }
 ],
 "fkt_trafo": [
  {
   "id": "83IbesrxleM",
   "t": "PARABEL verschieben – Formel aufstellen, Gleichung, Vektor, Normalparabel x- und y-Achse",
   "ch": "MathemaTrick",
   "len": "11:46"
  },
  {
   "id": "ZiR8V75xBlU",
   "t": "Transformation von Funktionen, Entwicklung, Übersicht, Graphen verändern",
   "ch": "Mathe by Daniel Jung",
   "len": "5:28"
  }
 ],
 "fkt_trig": [
  {
   "id": "T7L-i_Th2Ew",
   "t": "SINUS Funktion strecken, stauchen und verschieben – Parameter",
   "ch": "MathemaTrick",
   "len": "10:52"
  },
  {
   "id": "d_u7yYf30yA",
   "t": "Sinus Funktion Transformation, Übersicht, Strecken, Stauchen, Verschieben",
   "ch": "Mathe by Daniel Jung",
   "len": "4:00"
  }
 ],
 "fkt_umkehr": [
  {
   "id": "e5-AJTBMHSQ",
   "t": "Umkehrfunktion einer linearen Funktion",
   "ch": "MathemaTrick",
   "len": "2:57"
  },
  {
   "id": "X8QDtWIWu6Q",
   "t": "Ablauf Umkehrfunktion bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "2:42"
  }
 ],
 "abl_poly": [
  {
   "id": "GtVWdeevZpw",
   "t": "ALLE Ableitungsregeln mit Beispielen – Übersicht Ableitungen von Funktionen bilden",
   "ch": "MathemaTrick",
   "len": "18:20"
  },
  {
   "id": "XLipzL1o1FQ",
   "t": "Ableitung, Ableiten mit Potenzregel, Grundlagen",
   "ch": "Mathe by Daniel Jung",
   "len": "1:30"
  }
 ],
 "abl_zweite": [
  {
   "id": "GtVWdeevZpw",
   "t": "ALLE Ableitungsregeln mit Beispielen – Übersicht Ableitungen von Funktionen bilden",
   "ch": "MathemaTrick",
   "len": "18:20"
  },
  {
   "id": "iHj95FLyEZM",
   "t": "Übersicht f f´ f´´, Zusammenhänge der Funktionen/Graphen, Ableitungsgraphen",
   "ch": "Mathe by Daniel Jung",
   "len": "5:12"
  }
 ],
 "abl_wert": [
  {
   "id": "wo1htpyG9w8",
   "t": "STEIGUNG in einem Punkt berechnen – Ableitung, Funktion ableiten",
   "ch": "MathemaTrick",
   "len": "12:01"
  },
  {
   "id": "uZ_KsEaryZI",
   "t": "Was ist eine Ableitung?",
   "ch": "Mathe by Daniel Jung",
   "len": "2:31"
  }
 ],
 "abl_potenz": [
  {
   "id": "y__6V_E8iNE",
   "t": "BRÜCHE ABLEITEN mit und ohne Quotientenregel – Bruch Regeln",
   "ch": "MathemaTrick",
   "len": "13:29"
  },
  {
   "id": "tGkfu_xutWs",
   "t": "Potenzen mit NEGATIVEN EXPONENTEN berechnen – Hochzahlen umschreiben, Bruch, Klammer",
   "ch": "MathemaTrick",
   "len": "9:20"
  },
  {
   "id": "KlCTnwlK0Bc",
   "t": "Ableiten, Ableitung mit Wurzel, Bruch durch Umschreiben, Übersicht",
   "ch": "Mathe by Daniel Jung",
   "len": "2:02"
  }
 ],
 "abl_kette": [
  {
   "id": "GEI1MGsn84E",
   "t": "Ableitung KETTENREGEL Beispiel – Klammer ableiten, innere Ableitung äußere Ableitung",
   "ch": "MathemaTrick",
   "len": "3:48"
  },
  {
   "id": "qGGJ7mw93xY",
   "t": "Innere und äußere Ableitung – Kettenregel ableiten",
   "ch": "MathemaTrick",
   "len": "9:03"
  },
  {
   "id": "5XTyvEe70Fs",
   "t": "Kettenregel zum Ableiten, Verkettungen, Ableitung, Funktionen",
   "ch": "Mathe by Daniel Jung",
   "len": "5:23"
  }
 ],
 "abl_produkt": [
  {
   "id": "piDLE7gFhHQ",
   "t": "ABLEITUNG Produktregel e Funktion – e-Funktion ableiten und zusammenfassen",
   "ch": "MathemaTrick",
   "len": "10:01"
  },
  {
   "id": "y3UI_omqB60",
   "t": "Ableitungsbeispiel e-Funktion mit Produktregel",
   "ch": "Mathe by Daniel Jung",
   "len": "3:47"
  }
 ],
 "abl_graph": [
  {
   "id": "izChmLKHNEI",
   "t": "ABLEITUNG zeichnen – Graphisches Ableiten, Ableitungsfunktion skizzieren",
   "ch": "MathemaTrick",
   "len": "8:49"
  },
  {
   "id": "TJqJ1rPJAiE",
   "t": "Graphisches Ableiten, Ableitungsgraph skizzieren",
   "ch": "Mathe by Daniel Jung",
   "len": "6:38"
  }
 ],
 "aen_mittel": [
  {
   "id": "sXxK-JATrc0",
   "t": "Durchschnittliche Änderungsrate berechnen im Intervall – Differenzenquotient, mittlere Steigung",
   "ch": "MathemaTrick",
   "len": "9:20"
  },
  {
   "id": "bd8Lao_ZWo8",
   "t": "Momentane, Durchschnittliche Änderungsrate",
   "ch": "Mathe by Daniel Jung",
   "len": "3:22"
  }
 ],
 "aen_tangente": [
  {
   "id": "fxz3Hdx4XpM",
   "t": "Gleichung einer TANGENTE bestimmen – Tangentengleichung aufstellen in einem Punkt",
   "ch": "MathemaTrick",
   "len": "6:15"
  },
  {
   "id": "PTiho260PC0",
   "t": "Tangentengleichung bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "5:39"
  }
 ],
 "aen_normale": [
  {
   "id": "RV557UlCkFk",
   "t": "Normalengleichung aufstellen",
   "ch": "MathemaTrick",
   "len": "5:44"
  },
  {
   "id": "PfW4epM0MFc",
   "t": "Tangente und Normale",
   "ch": "Mathe by Daniel Jung",
   "len": "3:51"
  }
 ],
 "aen_stelle": [
  {
   "id": "JAag3APL_J0",
   "t": "Waagerechte TANGENTE einer Funktion – Punkt bestimmen",
   "ch": "MathemaTrick",
   "len": "7:23"
  },
  {
   "id": "wo1htpyG9w8",
   "t": "STEIGUNG in einem Punkt berechnen – Ableitung, Funktion ableiten",
   "ch": "MathemaTrick",
   "len": "12:01"
  },
  {
   "id": "oUaRV2CAG7U",
   "t": "Steigung gegeben - Stelle dazu bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:46"
  }
 ],
 "aen_sach": [
  {
   "id": "wo1htpyG9w8",
   "t": "STEIGUNG in einem Punkt berechnen – Ableitung, Funktion ableiten",
   "ch": "MathemaTrick",
   "len": "12:01"
  },
  {
   "id": "bOYroVaQEc0",
   "t": "Momentane/Durchschnittliche Änderungsrate, Autofahrt Teil 1",
   "ch": "Mathe by Daniel Jung",
   "len": "6:30"
  }
 ],
 "kur_extrem": [
  {
   "id": "tFk_dKN6Szw",
   "t": "EXTREMPUNKTE berechnen für Anfänger – Ableitung ganzrationaler Funktionen bestimmen",
   "ch": "MathemaTrick",
   "len": "12:58"
  },
  {
   "id": "szcQ-IhSZd0",
   "t": "EXTREMPUNKTE berechnen 3. Grades – Extremstellen ganzrationale Funktionen",
   "ch": "MathemaTrick",
   "len": "10:27"
  },
  {
   "id": "EU8SQRA7Qjo",
   "t": "Extremstellen/Extrempunkte Teil 1, 1.Ableitung=0 und f´´(x) ungleich 0",
   "ch": "Mathe by Daniel Jung",
   "len": "3:38"
  }
 ],
 "kur_wende": [
  {
   "id": "MFE7ulj4TqQ",
   "t": "WENDEPUNKT berechnen – Wendestelle bestimmen",
   "ch": "MathemaTrick",
   "len": "10:50"
  },
  {
   "id": "nUlhKWC63sg",
   "t": "Wendestellen/Wendepunkte bestimmen Teil 1",
   "ch": "Mathe by Daniel Jung",
   "len": "3:11"
  }
 ],
 "kur_wendetangente": [
  {
   "id": "gcsEnaoFmGY",
   "t": "TANGENTENGLEICHUNG Wendepunkt – Wendetangente Gleichung bestimmen, Tangente bestimmen",
   "ch": "MathemaTrick",
   "len": "10:04"
  },
  {
   "id": "pOjYOryKcWk",
   "t": "Tangentengleichung aufstellen im Wendepunkt, Wendetangente",
   "ch": "Mathe by Daniel Jung",
   "len": "2:25"
  }
 ],
 "kur_monotonie": [
  {
   "id": "R0zBCociKiI",
   "t": "MONOTONIE berechnen Ableitung – Monotonieverhalten Mathe, Intervall",
   "ch": "MathemaTrick",
   "len": "13:35"
  },
  {
   "id": "DUduGskMh3Q",
   "t": "Monotonie, Monotonieverhalten einer Funktion, Steigung untersuchen",
   "ch": "Mathe by Daniel Jung",
   "len": "4:22"
  }
 ],
 "kur_art": [
  {
   "id": "bWCPa6TTDKI",
   "t": "EXTREMA Vorzeichenwechsel Kriterium – Hochpunkt Tiefpunkt berechnen",
   "ch": "MathemaTrick",
   "len": "11:41"
  },
  {
   "id": "dsXDfKFGFPw",
   "t": "Kurvendiskussion, Sattelpunkt, Terrassenpunkt",
   "ch": "Mathe by Daniel Jung",
   "len": "2:07"
  }
 ],
 "kur_eext": [
  {
   "id": "R7WfeMhgUPI",
   "t": "EXTREMSTELLEN berechnen einfach erklärt – e FUNKTION ableiten, Extrempunkte",
   "ch": "MathemaTrick",
   "len": "14:49"
  },
  {
   "id": "vU3UvtGDUVE",
   "t": "Extremwert bei e-funktion",
   "ch": "Mathe by Daniel Jung",
   "len": "4:13"
  }
 ],
 "mod_lgs": [
  {
   "id": "vaahX3Wdxu8",
   "t": "GAUß ALGORITHMUS einfach erklärt – lineare Gleichungssysteme lösen",
   "ch": "MathemaTrick",
   "len": "16:13"
  },
  {
   "id": "8Uut7RAnqEI",
   "t": "Ablauf Gauß-Algorithmus, Lineares Gleichungssystem lösen",
   "ch": "Mathe by Daniel Jung",
   "len": "6:50"
  }
 ],
 "mod_loesbar": [
  {
   "id": "euGSXN6ODqg",
   "t": "Gauß Algorithmus mit PARAMETER – Fallunterscheidung Gleichungssystem, LGS",
   "ch": "MathemaTrick",
   "len": "15:07"
  },
  {
   "id": "wTFa07-PBkE",
   "t": "Lösungsmenge beim Gleichungssystem in Abhängigkeit von t/r/s etc.",
   "ch": "Mathe by Daniel Jung",
   "len": "4:10"
  }
 ],
 "mod_steck2": [
  {
   "id": "MYQWlM098es",
   "t": "PARABEL durch 3 Punkte aufstellen – Funktionsgleichung bestimmen, quadratische Gleichung",
   "ch": "MathemaTrick",
   "len": "11:54"
  },
  {
   "id": "Taap7U4SkJI",
   "t": "Steckbriefaufgabe, Beispiel, Funktionen aufstellen, Rekonstruktion",
   "ch": "Mathe by Daniel Jung",
   "len": "4:23"
  }
 ],
 "mod_steck3": [
  {
   "id": "hxQHWL2_0Hw",
   "t": "STECKBRIEFAUFGABEN Mathe – Ganzrationale Funktionen bestimmen 3. Grades",
   "ch": "MathemaTrick",
   "len": "14:28"
  },
  {
   "id": "mZOnBubyqMg",
   "t": "STECKBRIEFAUFGABEN Symmetrie, Wendepunkt – LGS, Gleichungssystem lösen",
   "ch": "MathemaTrick",
   "len": "16:40"
  },
  {
   "id": "AaieWM_Wrl0",
   "t": "Rekonstruktion von Funktionen (Steckbriefaufgabe)",
   "ch": "Mathe by Daniel Jung",
   "len": "6:03"
  }
 ],
 "mod_rechteck": [
  {
   "id": "xfktNtpGDPQ",
   "t": "Extremwertaufgaben mit Funktionen – maximaler Flächeninhalt Rechteck unter Parabel",
   "ch": "MathemaTrick",
   "len": "15:48"
  },
  {
   "id": "phUf2zXXB9Y",
   "t": "Findest du das GRÖẞTE RECHTECK mit 100m Seil? – Extremwertaufgabe",
   "ch": "MathemaTrick",
   "len": "9:53"
  },
  {
   "id": "9V3H3ha-Cxo",
   "t": "Extremwertproblem, Ablauf, Optimierungsaufgabe, Extremalproblem",
   "ch": "Mathe by Daniel Jung",
   "len": "4:24"
  }
 ],
 "mod_schachtel": [
  {
   "id": "UIMQGWXz67Y",
   "t": "Wie groß ist das MAXIMALE Volumen? – Extremwertaufgaben Beispiele",
   "ch": "MathemaTrick",
   "len": "15:46"
  },
  {
   "id": "RTMjaFtAU7Q",
   "t": "Extremwertproblem, Quader, Volumen maximal, Teil 1",
   "ch": "Mathe by Daniel Jung",
   "len": "6:05"
  }
 ],
 "int_stamm_poly": [
  {
   "id": "mMO3EioOuOE",
   "t": "STAMMFUNKTION Polynomfunktion – Integral, Polynom, ganzrationale Funktionen integrieren",
   "ch": "MathemaTrick",
   "len": "7:19"
  },
  {
   "id": "hzN3JPCyStw",
   "t": "Stammfunktion bilden Basics | INTEGRALRECHNUNG",
   "ch": "Mathe by Daniel Jung",
   "len": "4:47"
  }
 ],
 "int_stamm_e": [
  {
   "id": "TUdRub9U7dA",
   "t": "Bestimmtes INTEGRAL berechnen SUBSTITUTION – Integration e Funktion",
   "ch": "MathemaTrick",
   "len": "4:55"
  },
  {
   "id": "5ZwOhWb1_to",
   "t": "Stammfunktion bilden bei e-Funktion, Grundlagen, Exponentialfunktion",
   "ch": "Mathe by Daniel Jung",
   "len": "4:19"
  }
 ],
 "int_stamm_potenz": [
  {
   "id": "j0DFFsqYRBA",
   "t": "INTEGRATION von BRÜCHEN – gebrochen rationale Funktionen, Bruch, Integral – STAMMFUNKTION bilden",
   "ch": "MathemaTrick",
   "len": "13:12"
  },
  {
   "id": "IyTu4iU-GyY",
   "t": "Stammfunktion bestimmen, Brüche dabei",
   "ch": "Mathe by Daniel Jung",
   "len": "5:19"
  }
 ],
 "int_bestimmt": [
  {
   "id": "0vdcvDg-Lkk",
   "t": "INTEGRALRECHNUNG einfach erklärt – Integrale bestimmen Einführung, Erklärung",
   "ch": "MathemaTrick",
   "len": "9:26"
  },
  {
   "id": "d_3fd4uPwH4",
   "t": "Bestimmtes und unbestimmtes Integral",
   "ch": "Mathe by Daniel Jung",
   "len": "2:34"
  }
 ],
 "int_best_e": [
  {
   "id": "TUdRub9U7dA",
   "t": "Bestimmtes INTEGRAL berechnen SUBSTITUTION – Integration e Funktion",
   "ch": "MathemaTrick",
   "len": "4:55"
  },
  {
   "id": "aUhrIRVVVog",
   "t": "e-Funktion Stammfunktion bilden, Beispiele",
   "ch": "Mathe by Daniel Jung",
   "len": "8:08"
  }
 ],
 "int_regeln": [
  {
   "id": "0vdcvDg-Lkk",
   "t": "INTEGRALRECHNUNG einfach erklärt – Integrale bestimmen Einführung, Erklärung",
   "ch": "MathemaTrick",
   "len": "9:26"
  },
  {
   "id": "q14cg0DysFE",
   "t": "Rechenregeln für Integrale",
   "ch": "Mathe by Daniel Jung",
   "len": "2:22"
  }
 ],
 "int_hauptsatz": [
  {
   "id": "0vdcvDg-Lkk",
   "t": "INTEGRALRECHNUNG einfach erklärt – Integrale bestimmen Einführung, Erklärung",
   "ch": "MathemaTrick",
   "len": "9:26"
  },
  {
   "id": "ARAzeSH9J9g",
   "t": "Integralrechnung Grundvokabel, Hauptsatz, Flächenberechnung",
   "ch": "Mathe by Daniel Jung",
   "len": "2:58"
  }
 ],
 "fla_xachse": [
  {
   "id": "BsI9LD3IQvo",
   "t": "FLÄCHE berechnen INTEGRAL – Integralrechnung Flächenberechnung",
   "ch": "MathemaTrick",
   "len": "12:13"
  },
  {
   "id": "JlM20Bwq4Zs",
   "t": "Fläche zwischen Graph x-Achse | Integralrechnung",
   "ch": "Mathe by Daniel Jung",
   "len": "6:29"
  }
 ],
 "fla_mehr": [
  {
   "id": "BsI9LD3IQvo",
   "t": "FLÄCHE berechnen INTEGRAL – Integralrechnung Flächenberechnung",
   "ch": "MathemaTrick",
   "len": "12:13"
  },
  {
   "id": "V8JHEDfJABM",
   "t": "Integralrechnung, Fläche bestimmen, Nullstelle im Intervall",
   "ch": "Mathe by Daniel Jung",
   "len": "4:49"
  }
 ],
 "fla_zwei": [
  {
   "id": "qT39IQ1l-cU",
   "t": "FLÄCHE zwischen 2 Graphen berechnen – Integral zwischen zwei Funktionen, Kurven",
   "ch": "MathemaTrick",
   "len": "10:01"
  },
  {
   "id": "XONmXtVVcr4",
   "t": "Fläche zwischen Graphen, Kurven, Funktionen, Integralrechnung",
   "ch": "Mathe by Daniel Jung",
   "len": "6:06"
  }
 ],
 "fla_achsen": [
  {
   "id": "BsI9LD3IQvo",
   "t": "FLÄCHE berechnen INTEGRAL – Integralrechnung Flächenberechnung",
   "ch": "MathemaTrick",
   "len": "12:13"
  },
  {
   "id": "3gutX2WI2WQ",
   "t": "Integralwert & Flächenwert Unterschied",
   "ch": "Mathe by Daniel Jung",
   "len": "3:06"
  }
 ],
 "aen_winkel": [
  {
   "id": "SKP5mhjsBs0",
   "t": "Schnittwinkel zwischen 2 Funktionen, Analysis",
   "ch": "Mathe by Daniel Jung",
   "len": "1:54"
  },
  {
   "id": "shbuYs9z2kQ",
   "t": "Schnittwinkel von Funktionen mit der x-Achse, Formel tan(alpha)=m",
   "ch": "Mathe by Daniel Jung",
   "len": "4:11"
  }
 ],
 "kur_rand": [
  {
   "id": "uSFOYxSLUjM",
   "t": "Randwerte, Randextrema, Überprüfung bei HOP/TIP/WEP",
   "ch": "Mathe by Daniel Jung",
   "len": "4:27"
  }
 ],
 "int_punkt": [
  {
   "id": "jYUvyVWy2MQ",
   "t": "Stammfunktion + C, Bestand aus einer Änderungsrate ermitteln",
   "ch": "Mathe by Daniel Jung",
   "len": "4:03"
  }
 ],
 "fla_bestand": [
  {
   "id": "jYUvyVWy2MQ",
   "t": "Stammfunktion + C, Bestand aus einer Änderungsrate ermitteln",
   "ch": "Mathe by Daniel Jung",
   "len": "4:03"
  }
 ],
 "fla_deutung": [
  {
   "id": "SjKd-bOYcWg",
   "t": "Integrale, Integralwert, Flächenwert im Sachzusammenhang",
   "ch": "Mathe by Daniel Jung",
   "len": "2:44"
  }
 ]
} };
if (typeof module !== 'undefined' && module.exports) module.exports = Videos;
else root.Videos = Videos;
})(typeof window !== 'undefined' ? window : globalThis);
