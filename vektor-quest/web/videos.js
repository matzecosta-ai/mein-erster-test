// Erklärvideos zu den Aufgabentypen: zuerst MathemaTrick (Susanne Scherer), dazu Mathe by Daniel Jung.
// Jede Zuordnung wurde geprüft (Kanal per oEmbed bestätigt). Fehlt ein Typ, gab es kein passendes Video.
(function (root) {
'use strict';
const Videos = { channels: ['MathemaTrick', 'Mathe by Daniel Jung'], byType: {
 "vek_ab": [
  {
   "id": "R4nJTT60zU8",
   "t": "Grundlagen VEKTOREN – Einstieg Vektorgeometrie einfach erklärt",
   "ch": "MathemaTrick",
   "len": "19:39"
  },
  {
   "id": "VqUCX1g2OTc",
   "t": "Ortsvektor, Richtungsvektor, Grundlagen, Basics, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "2:23"
  }
 ],
 "vek_betrag": [
  {
   "id": "R4nJTT60zU8",
   "t": "Grundlagen VEKTOREN – Einstieg Vektorgeometrie einfach erklärt",
   "ch": "MathemaTrick",
   "len": "19:39"
  },
  {
   "id": "yJLviEtfbFI",
   "t": "Länge (Betrag) eines Vektors, Abstand 2 Punkte, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "2:38"
  }
 ],
 "vek_mitte": [
  {
   "id": "63yukPX43tI",
   "t": "VEKTORRECHNUNG Mittelpunkt berechnen – Grundlagen, Mitte von zwei Vektoren",
   "ch": "MathemaTrick",
   "len": "14:47"
  },
  {
   "id": "JU7YspTgFew",
   "t": "Mittelpunkt bestimmen in der Vektorrechnung",
   "ch": "Mathe by Daniel Jung",
   "len": "2:38"
  }
 ],
 "vek_parallelogramm": [
  {
   "id": "R4nJTT60zU8",
   "t": "Grundlagen VEKTOREN – Einstieg Vektorgeometrie einfach erklärt",
   "ch": "MathemaTrick",
   "len": "19:39"
  },
  {
   "id": "Atcwy918urM",
   "t": "Vierten Punkt bestimmen um ein Viereck zu erhalten, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "2:41"
  }
 ],
 "vek_kollinear": [
  {
   "id": "FOomKtPgmgU",
   "t": "Liegen die drei Punkte auf einer Geraden, Vektoren",
   "ch": "MathemaTrick",
   "len": "6:26"
  },
  {
   "id": "pLkde--khqs",
   "t": "VEKTOREN linear abhängig und unabhängig prüfen – lineare Abhängigkeit Vektoren",
   "ch": "MathemaTrick",
   "len": "11:42"
  },
  {
   "id": "TfxWfMhWKxQ",
   "t": "Kollinear, Kollinearität, Komplanar, Komplanarität, Vektoren, linear abhängig, unabhängig Teil 1",
   "ch": "Mathe by Daniel Jung",
   "len": "2:28"
  }
 ],
 "skp_dot": [
  {
   "id": "41oLakIfgH0",
   "t": "Skalarprodukt berechnen – Vektorrechnung",
   "ch": "MathemaTrick",
   "len": "5:24"
  },
  {
   "id": "gzwfDNF26eA",
   "t": "Skalarprodukt von zwei Vektoren, Analytische Geometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "2:02"
  }
 ],
 "skp_orth": [
  {
   "id": "d4tQCYkYjjE",
   "t": "Orthogonale Vektoren, Skalarprodukt, Senkrechte Vektoren",
   "ch": "MathemaTrick",
   "len": "3:47"
  },
  {
   "id": "gzwfDNF26eA",
   "t": "Skalarprodukt von zwei Vektoren, Analytische Geometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "2:02"
  }
 ],
 "skp_fehlend": [
  {
   "id": "EOgFDl3QllA",
   "t": "ORTHOGONALE Vektoren bestimmen – Senkrechter Vektor im Raum, Skalarprodukt, Kreuzprodukt",
   "ch": "MathemaTrick",
   "len": "10:17"
  },
  {
   "id": "kPJdGnbf62s",
   "t": "Vektor bestimmen, der orthogonal (senkrecht) ist",
   "ch": "Mathe by Daniel Jung",
   "len": "4:18"
  }
 ],
 "skp_winkel": [
  {
   "id": "vB9yjxpbDQ4",
   "t": "Winkel zwischen zwei Vektoren – Vektorrechnung",
   "ch": "MathemaTrick",
   "len": "6:08"
  },
  {
   "id": "qaoRO95hH4c",
   "t": "Winkel zwischen 2 Vektoren",
   "ch": "Mathe by Daniel Jung",
   "len": "2:44"
  }
 ],
 "skp_rechterwinkel": [
  {
   "id": "d4tQCYkYjjE",
   "t": "Orthogonale Vektoren, Skalarprodukt, Senkrechte Vektoren",
   "ch": "MathemaTrick",
   "len": "3:47"
  },
  {
   "id": "GDShA2Rz0F8",
   "t": "Winkel zwischen Vektoren, Beispiel, Dreieck, Innenwinkel bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:37"
  }
 ],
 "ger_punktprobe": [
  {
   "id": "WcH_NZCZxz0",
   "t": "Liegt der Punkt auf der Geraden (Punktprobe mit Vektoren)",
   "ch": "MathemaTrick",
   "len": "3:02"
  },
  {
   "id": "zdTPO6BB-Og",
   "t": "Punktprobe Gerade, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "4:02"
  }
 ],
 "ger_param": [
  {
   "id": "WcH_NZCZxz0",
   "t": "Liegt der Punkt auf der Geraden (Punktprobe mit Vektoren)",
   "ch": "MathemaTrick",
   "len": "3:02"
  },
  {
   "id": "xzIC2Z72NYw",
   "t": "Punktprobe bei Geraden in der Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "1:30"
  }
 ],
 "ger_lage": [
  {
   "id": "S9m44EDVQ6M",
   "t": "LAGE VON GERADEN im Raum – Lagebeziehung, analytische Geometrie, Vektoren",
   "ch": "MathemaTrick",
   "len": "16:48"
  },
  {
   "id": "yNEbFalWKwM",
   "t": "Sind die Geraden parallel ODER identisch? – Vektoren einfach erklärt",
   "ch": "MathemaTrick",
   "len": "13:59"
  },
  {
   "id": "GYbf-kCRJJI",
   "t": "Lage von 2 Geraden, Vektorgeometrie, Parameterformen vergleichen, Ablauf",
   "ch": "Mathe by Daniel Jung",
   "len": "3:39"
  }
 ],
 "ger_schnitt": [
  {
   "id": "lvEPB6DtAuQ",
   "t": "Schnittpunkt Geraden im Raum – Vektorrechnung",
   "ch": "MathemaTrick",
   "len": "9:17"
  },
  {
   "id": "wcvJkQgCsqM",
   "t": "Schnittpunkt Gerade/Gerade | Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "4:54"
  }
 ],
 "abs_pp": [
  {
   "id": "R4nJTT60zU8",
   "t": "Grundlagen VEKTOREN – Einstieg Vektorgeometrie einfach erklärt",
   "ch": "MathemaTrick",
   "len": "19:39"
  },
  {
   "id": "gjtQcIG1B2c",
   "t": "Abstand Punkt zu Punkt, Vektorgeometrie, 2 Versionen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:06"
  }
 ],
 "lgs_2": [
  {
   "id": "TPOc0kgfkCU",
   "t": "ADDITIONSVERFAHREN mit 2 Variablen – lineare Gleichungssysteme lösen",
   "ch": "MathemaTrick",
   "len": "11:49"
  },
  {
   "id": "m9SPKwJFRCE",
   "t": "GLEICHUNGSSYSTEME lösen mit 2 Unbekannten – Einsetzungsverfahren",
   "ch": "MathemaTrick",
   "len": "8:28"
  },
  {
   "id": "TA6T-AMHu_I",
   "t": "LGS lösen mit 2 Unbekannten",
   "ch": "Mathe by Daniel Jung",
   "len": "5:33"
  }
 ],
 "lgs_3": [
  {
   "id": "vaahX3Wdxu8",
   "t": "GAUß ALGORITHMUS einfach erklärt – lineare Gleichungssysteme lösen",
   "ch": "MathemaTrick",
   "len": "16:13"
  },
  {
   "id": "nW59HgAf1-4",
   "t": "LGS lösen, Gauß-Verfahren, Gleichungssysteme lösen, 3x3",
   "ch": "MathemaTrick",
   "len": "10:44"
  },
  {
   "id": "8Uut7RAnqEI",
   "t": "Ablauf Gauß-Algorithmus, Lineares Gleichungssystem lösen",
   "ch": "Mathe by Daniel Jung",
   "len": "6:50"
  }
 ],
 "lgs_art": [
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
 "vek_linkomb": [
  {
   "id": "I5BCmdfO_So",
   "t": "Vektoren addieren, Vektorrechnung",
   "ch": "MathemaTrick",
   "len": "3:46"
  },
  {
   "id": "yT2G-t--ghU",
   "t": "Rechnen mit Vektoren Grundlagen",
   "ch": "Mathe by Daniel Jung",
   "len": "2:54"
  }
 ],
 "vek_faktor": [
  {
   "id": "pLkde--khqs",
   "t": "VEKTOREN linear abhängig und unabhängig prüfen – lineare Abhängigkeit Vektoren",
   "ch": "MathemaTrick",
   "len": "11:42"
  },
  {
   "id": "TfxWfMhWKxQ",
   "t": "Kollinear, Kollinearität, Komplanar, Komplanarität, Vektoren, linear abhängig, unabhängig Teil 1",
   "ch": "Mathe by Daniel Jung",
   "len": "2:28"
  }
 ],
 "skp_innenwinkel": [
  {
   "id": "vB9yjxpbDQ4",
   "t": "Winkel zwischen zwei Vektoren – Vektorrechnung",
   "ch": "MathemaTrick",
   "len": "6:08"
  },
  {
   "id": "GDShA2Rz0F8",
   "t": "Winkel zwischen Vektoren, Beispiel, Dreieck, Innenwinkel bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:37"
  }
 ],
 "ger_winkel": [
  {
   "id": "vB9yjxpbDQ4",
   "t": "Winkel zwischen zwei Vektoren – Vektorrechnung",
   "ch": "MathemaTrick",
   "len": "6:08"
  },
  {
   "id": "qaoRO95hH4c",
   "t": "Winkel zwischen 2 Vektoren",
   "ch": "Mathe by Daniel Jung",
   "len": "2:44"
  }
 ],
 "ebe_punkt": [
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "ch": "MathemaTrick",
   "len": "6:06"
  },
  {
   "id": "LV_i46yY2u4",
   "t": "Parameterform einer Ebene, Analytische Geometrie, Vektoren",
   "ch": "Mathe by Daniel Jung",
   "len": "3:41"
  }
 ],
 "ebe_rs": [
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "ch": "MathemaTrick",
   "len": "6:06"
  },
  {
   "id": "VWAtX33MoAM",
   "t": "Punktprobe mit Ebenen in Parameterform, Gleichsetzen und LGS lösen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:41"
  }
 ],
 "fig_dreieck": [
  {
   "id": "2Li1-0vcnQw",
   "t": "Ist das Dreieck GLEICHSCHENKLIG? – Vektoren, Vektorrechnung",
   "ch": "MathemaTrick",
   "len": "6:35"
  },
  {
   "id": "QgsouQZ5O_M",
   "t": "Gleichschenkliges Dreieck mit Vektoren",
   "ch": "MathemaTrick",
   "len": "3:16"
  },
  {
   "id": "ildyFeLNW3A",
   "t": "Vektorgeometrie Beispiel gleichschenkliges Dreieck",
   "ch": "Mathe by Daniel Jung",
   "len": "5:10"
  }
 ],
 "fig_rwdreieck": [
  {
   "id": "woKA-c22_9c",
   "t": "Flächeninhalt eines Dreiecks berechnen",
   "ch": "MathemaTrick",
   "len": "3:09"
  }
 ],
 "fig_umfang": [
  {
   "id": "2Li1-0vcnQw",
   "t": "Ist das Dreieck GLEICHSCHENKLIG? – Vektoren, Vektorrechnung",
   "ch": "MathemaTrick",
   "len": "6:35"
  },
  {
   "id": "yJLviEtfbFI",
   "t": "Länge (Betrag) eines Vektors, Abstand 2 Punkte, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "2:38"
  }
 ],
 "fig_pyramide": [
  {
   "id": "2dHN6l_WKPg",
   "t": "Volumen einer Pyramide berechnen, Vektoren",
   "ch": "MathemaTrick",
   "len": "5:27"
  },
  {
   "id": "0U6DsUbkNqE",
   "t": "Pyramide, Volumen, Oberfläche, Höhe, Pythagorasrechnungen, etc.",
   "ch": "Mathe by Daniel Jung",
   "len": "6:33"
  }
 ],
 "fig_kante": [
  {
   "id": "2dHN6l_WKPg",
   "t": "Volumen einer Pyramide berechnen, Vektoren",
   "ch": "MathemaTrick",
   "len": "5:27"
  },
  {
   "id": "XtQgQhRAGS8",
   "t": "Quadratische PYRAMIDE Seiten berechnen mit PYTHAGORAS – Seitenhöhe, Höhe, Seitenkante",
   "ch": "MathemaTrick",
   "len": "14:17"
  },
  {
   "id": "0U6DsUbkNqE",
   "t": "Pyramide, Volumen, Oberfläche, Höhe, Pythagorasrechnungen, etc.",
   "ch": "Mathe by Daniel Jung",
   "len": "6:33"
  }
 ],
 "ebe_pprobe": [
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "ch": "MathemaTrick",
   "len": "6:06"
  },
  {
   "id": "VWAtX33MoAM",
   "t": "Punktprobe mit Ebenen in Parameterform, Gleichsetzen und LGS lösen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:41"
  }
 ],
 "ebe_3p": [
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "ch": "MathemaTrick",
   "len": "6:06"
  },
  {
   "id": "Lp5PzviucQw",
   "t": "Ebenengleichung in Parameterform bestimmen mit 3 Punkten",
   "ch": "Mathe by Daniel Jung",
   "len": "2:02"
  }
 ],
 "ebe_np": [
  {
   "id": "mOFogw5ra7A",
   "t": "Ebene in Koordinatenform aufstellen – mit Normalenvektor",
   "ch": "MathemaTrick",
   "len": "5:14"
  },
  {
   "id": "CHn_yyU8yPY",
   "t": "Normalenvektor bei Ebenen",
   "ch": "Mathe by Daniel Jung",
   "len": "5:32"
  }
 ],
 "ebe_punktprobe": [
  {
   "id": "mOFogw5ra7A",
   "t": "Ebene in Koordinatenform aufstellen – mit Normalenvektor",
   "ch": "MathemaTrick",
   "len": "5:14"
  },
  {
   "id": "6WTiYADAka8",
   "t": "Punktprobe bei Ebenen in Koordinatenform, Parameterform",
   "ch": "Mathe by Daniel Jung",
   "len": "1:54"
  }
 ],
 "lag_ge_lage": [
  {
   "id": "leZv2uf63kM",
   "t": "Zeige, dass die Gerade g parallel zur Ebene e ist",
   "ch": "MathemaTrick",
   "len": "3:25"
  },
  {
   "id": "uiNqOnASUtE",
   "t": "Mathe ABITUR Aufgabe – Geraden und Ebenen (Analytische Geometrie, Vektoren)",
   "ch": "MathemaTrick",
   "len": "11:19"
  },
  {
   "id": "AmuKDpLfHQU",
   "t": "Lagebeziehung von Gerade & Ebene | Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "7:25"
  }
 ],
 "lag_ge_schnitt": [
  {
   "id": "uiNqOnASUtE",
   "t": "Mathe ABITUR Aufgabe – Geraden und Ebenen (Analytische Geometrie, Vektoren)",
   "ch": "MathemaTrick",
   "len": "11:19"
  },
  {
   "id": "IP7iNMrV5HY",
   "t": "Schnittpunkt Gerade & Ebene bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "2:41"
  }
 ],
 "lag_ee_lage": [
  {
   "id": "Zhnngn7HYrg",
   "t": "SCHNITTGERADE zweier Ebenen in Koordinatenform bestimmen – VEKTOREN",
   "ch": "MathemaTrick",
   "len": "9:23"
  },
  {
   "id": "YhQphAm9ci4",
   "t": "Lagebeziehung, Lage von 2 Ebenen in Koordinatenform, Beispiel Schnittgerade",
   "ch": "Mathe by Daniel Jung",
   "len": "3:37"
  }
 ],
 "lag_winkel_ge": [
  {
   "id": "R6CzF989qOo",
   "t": "Winkel zwischen Ebene und Gerade – Analytische Geometrie",
   "ch": "MathemaTrick",
   "len": "11:31"
  },
  {
   "id": "ptm0ZabQCN8",
   "t": "Schnittwinkel Gerade & Ebene",
   "ch": "Mathe by Daniel Jung",
   "len": "8:27"
  }
 ],
 "lag_winkel_ee": [
  {
   "id": "ZC0SHn5UK-Y",
   "t": "WINKEL zwischen 2 EBENEN berechnen – Formel Ebene, VEKTOREN, Normalenvektor bestimmen",
   "ch": "MathemaTrick",
   "len": "10:13"
  },
  {
   "id": "dzHsF8DIPbc",
   "t": "Winkel zwischen 2 Ebenen bestimmen Beispiel",
   "ch": "Mathe by Daniel Jung",
   "len": "3:01"
  }
 ],
 "abs_lotfuss": [
  {
   "id": "uiu5UQNFsQU",
   "t": "PUNKT an Ebene SPIEGELN – Hilfsgerade aufstellen, Lotpunkt, Spiegelpunkt, VEKTOREN",
   "ch": "MathemaTrick",
   "len": "10:40"
  },
  {
   "id": "fv5MbUragv4",
   "t": "Berechne den ABSTAND der Ebene zur Ebene – Lotfußpunktverfahren",
   "ch": "MathemaTrick",
   "len": "11:35"
  },
  {
   "id": "4z3L8Kw0ZYc",
   "t": "Abstand Punkt zu einer Ebene mit Lotfußpunktverfahren, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "3:44"
  }
 ],
 "abs_spiegel": [
  {
   "id": "uiu5UQNFsQU",
   "t": "PUNKT an Ebene SPIEGELN – Hilfsgerade aufstellen, Lotpunkt, Spiegelpunkt, VEKTOREN",
   "ch": "MathemaTrick",
   "len": "10:40"
  },
  {
   "id": "uGGGwCChnmI",
   "t": "Vektorgeometrie, Spiegeln, Punkte, Gerade, Ebene, Übersicht",
   "ch": "Mathe by Daniel Jung",
   "len": "5:54"
  }
 ],
 "ebe_normal": [
  {
   "id": "EOgFDl3QllA",
   "t": "ORTHOGONALE Vektoren bestimmen – Senkrechter Vektor im Raum, Skalarprodukt, Kreuzprodukt",
   "ch": "MathemaTrick",
   "len": "10:17"
  },
  {
   "id": "gptUT5L2-RY",
   "t": "n-Vektor bestimmen mit Skalarprodukt",
   "ch": "Mathe by Daniel Jung",
   "len": "4:09"
  }
 ],
 "ebe_param2koord": [
  {
   "id": "rGiMstNT7Tk",
   "t": "Ebene umwandeln – Parameterform in Koordinatenform",
   "ch": "MathemaTrick",
   "len": "7:48"
  },
  {
   "id": "yf21LpD32K4",
   "t": "Parameterform auf Koordinatenform bringen mit LGS (Gleichungssystem)",
   "ch": "Mathe by Daniel Jung",
   "len": "5:36"
  }
 ],
 "ebe_3p_koord": [
  {
   "id": "mOFogw5ra7A",
   "t": "Ebene in Koordinatenform aufstellen – mit Normalenvektor",
   "ch": "MathemaTrick",
   "len": "5:14"
  },
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "ch": "MathemaTrick",
   "len": "6:06"
  },
  {
   "id": "oqduocvHgX0",
   "t": "Koordinatenform aus 3 Punkten bestimmen",
   "ch": "Mathe by Daniel Jung",
   "len": "3:42"
  }
 ],
 "lag_schnittgerade": [
  {
   "id": "Zhnngn7HYrg",
   "t": "SCHNITTGERADE zweier Ebenen in Koordinatenform bestimmen – VEKTOREN",
   "ch": "MathemaTrick",
   "len": "9:23"
  },
  {
   "id": "PHUz2gxgwyA",
   "t": "Schnittgerade zweier Ebenen in Koordinatenform berechnen",
   "ch": "MathemaTrick",
   "len": "10:32"
  },
  {
   "id": "uUhSDFkNaAg",
   "t": "Schnittgerade bestimmen bei Lagevergleich von Ebenen",
   "ch": "Mathe by Daniel Jung",
   "len": "4:32"
  }
 ],
 "abs_pe": [
  {
   "id": "fv5MbUragv4",
   "t": "Berechne den ABSTAND der Ebene zur Ebene – Lotfußpunktverfahren",
   "ch": "MathemaTrick",
   "len": "11:35"
  },
  {
   "id": "bHL83CJmn64",
   "t": "Abstand Punkt Ebene mit Lotfußpunktverfahren",
   "ch": "Mathe by Daniel Jung",
   "len": "3:59"
  }
 ],
 "abs_ee": [
  {
   "id": "fv5MbUragv4",
   "t": "Berechne den ABSTAND der Ebene zur Ebene – Lotfußpunktverfahren",
   "ch": "MathemaTrick",
   "len": "11:35"
  },
  {
   "id": "4z3L8Kw0ZYc",
   "t": "Abstand Punkt zu einer Ebene mit Lotfußpunktverfahren, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "3:44"
  }
 ],
 "abs_ge": [
  {
   "id": "fv5MbUragv4",
   "t": "Berechne den ABSTAND der Ebene zur Ebene – Lotfußpunktverfahren",
   "ch": "MathemaTrick",
   "len": "11:35"
  },
  {
   "id": "4z3L8Kw0ZYc",
   "t": "Abstand Punkt zu einer Ebene mit Lotfußpunktverfahren, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "3:44"
  }
 ],
 "vek_einheit": [
  {
   "id": "_y4L_xpH2zk",
   "t": "Vektoren normieren einfach erklärt – Einheitsvektor berechnen",
   "ch": "MathemaTrick",
   "len": "7:43"
  },
  {
   "id": "seNKS6-m5Vg",
   "t": "Einheitsvektor, Vektorgeometrie, Vektor mit der Länge 1",
   "ch": "Mathe by Daniel Jung",
   "len": "2:43"
  }
 ],
 "vek_lk": [
  {
   "id": "SX5qPKltlrs",
   "t": "Linearkombination von Vektoren berechnen / darstellen (Teil 1)",
   "ch": "MathemaTrick",
   "len": "4:38"
  },
  {
   "id": "Ylh9CNQCjVw",
   "t": "VEKTOR als LINEARKOMBINATION von 3 Vektoren darstellen – lineare Abhängigkeit",
   "ch": "MathemaTrick",
   "len": "5:39"
  },
  {
   "id": "vrU2Q8Kma-I",
   "t": "Linearkombination, Beispiel, Vektoren, ohne Zahlen",
   "ch": "Mathe by Daniel Jung",
   "len": "5:25"
  }
 ],
 "fig_dreiecksflaeche": [
  {
   "id": "woKA-c22_9c",
   "t": "Flächeninhalt eines Dreiecks berechnen",
   "ch": "MathemaTrick",
   "len": "3:09"
  }
 ],
 "vek_schwerpunkt": [
  {
   "id": "g4KdVurVrvo",
   "t": "Schwerpunkt im Dreieck, Seitenhalbierende, Schnittpunkt",
   "ch": "Mathe by Daniel Jung",
   "len": "1:46"
  }
 ],
 "ger_punkt": [
  {
   "id": "YZ3Q7oRjDBw",
   "t": "Parameterform einer Geraden, Ortsvektor, Richtungsvektor, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "4:09"
  }
 ],
 "ger_zweipunkte": [
  {
   "id": "W2zKK0BMkwM",
   "t": "Parameterform einer Geraden bestimmen, Beispiel",
   "ch": "Mathe by Daniel Jung",
   "len": "3:08"
  }
 ],
 "ger_spur": [
  {
   "id": "G3AV9T1JPfI",
   "t": "Spurpunkte von Geraden mit den Koordinatenebenen, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "4:10"
  }
 ],
 "fig_viereck": [
  {
   "id": "Atcwy918urM",
   "t": "Vierten Punkt bestimmen um ein Viereck zu erhalten, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "2:41"
  }
 ],
 "fig_rechteck": [
  {
   "id": "yJLviEtfbFI",
   "t": "Länge (Betrag) eines Vektors, Abstand 2 Punkte, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "2:38"
  }
 ],
 "ebe_spur": [
  {
   "id": "VoFdURg_qqE",
   "t": "Spurpunkte einer Ebene, Vektorgeometrie, Schnitt mit Koordinatenachsen",
   "ch": "Mathe by Daniel Jung",
   "len": "4:06"
  }
 ],
 "vek_teil": [
  {
   "id": "16kokBrFWEQ",
   "t": "Punkte innerhalb einer Strecke bei Geraden und Ebenen, Vektorgeometrie",
   "ch": "Mathe by Daniel Jung",
   "len": "4:49"
  }
 ]
} };
if (typeof module !== 'undefined' && module.exports) module.exports = Videos;
else root.Videos = Videos;
})(typeof window !== 'undefined' ? window : globalThis);
