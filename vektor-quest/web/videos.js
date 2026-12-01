// Erklärvideos vom YouTube-Kanal MathemaTrick (Susanne Scherer), passend zu den Aufgabentypen.
// Jede Zuordnung wurde geprüft (Kanal per oEmbed bestätigt). Fehlt ein Typ, gab es kein passendes Video.
(function (root) {
'use strict';
const Videos = { channel: 'MathemaTrick', channelUrl: 'https://www.youtube.com/@MathemaTrick', byType: {
 "vek_ab": [
  {
   "id": "R4nJTT60zU8",
   "t": "Grundlagen VEKTOREN – Einstieg Vektorgeometrie einfach erklärt",
   "len": "19:39"
  }
 ],
 "vek_betrag": [
  {
   "id": "R4nJTT60zU8",
   "t": "Grundlagen VEKTOREN – Einstieg Vektorgeometrie einfach erklärt",
   "len": "19:39"
  }
 ],
 "vek_mitte": [
  {
   "id": "63yukPX43tI",
   "t": "VEKTORRECHNUNG Mittelpunkt berechnen – Grundlagen, Mitte von zwei Vektoren",
   "len": "14:47"
  }
 ],
 "vek_parallelogramm": [
  {
   "id": "R4nJTT60zU8",
   "t": "Grundlagen VEKTOREN – Einstieg Vektorgeometrie einfach erklärt",
   "len": "19:39"
  }
 ],
 "vek_kollinear": [
  {
   "id": "FOomKtPgmgU",
   "t": "Liegen die drei Punkte auf einer Geraden, Vektoren",
   "len": "6:26"
  },
  {
   "id": "pLkde--khqs",
   "t": "VEKTOREN linear abhängig und unabhängig prüfen – lineare Abhängigkeit Vektoren",
   "len": "11:42"
  }
 ],
 "skp_dot": [
  {
   "id": "41oLakIfgH0",
   "t": "Skalarprodukt berechnen – Vektorrechnung",
   "len": "5:24"
  }
 ],
 "skp_orth": [
  {
   "id": "d4tQCYkYjjE",
   "t": "Orthogonale Vektoren, Skalarprodukt, Senkrechte Vektoren",
   "len": "3:47"
  }
 ],
 "skp_fehlend": [
  {
   "id": "EOgFDl3QllA",
   "t": "ORTHOGONALE Vektoren bestimmen – Senkrechter Vektor im Raum, Skalarprodukt, Kreuzprodukt",
   "len": "10:17"
  }
 ],
 "skp_winkel": [
  {
   "id": "vB9yjxpbDQ4",
   "t": "Winkel zwischen zwei Vektoren – Vektorrechnung",
   "len": "6:08"
  }
 ],
 "skp_rechterwinkel": [
  {
   "id": "d4tQCYkYjjE",
   "t": "Orthogonale Vektoren, Skalarprodukt, Senkrechte Vektoren",
   "len": "3:47"
  }
 ],
 "ger_punktprobe": [
  {
   "id": "WcH_NZCZxz0",
   "t": "Liegt der Punkt auf der Geraden (Punktprobe mit Vektoren)",
   "len": "3:02"
  }
 ],
 "ger_param": [
  {
   "id": "WcH_NZCZxz0",
   "t": "Liegt der Punkt auf der Geraden (Punktprobe mit Vektoren)",
   "len": "3:02"
  }
 ],
 "ger_lage": [
  {
   "id": "S9m44EDVQ6M",
   "t": "LAGE VON GERADEN im Raum – Lagebeziehung, analytische Geometrie, Vektoren",
   "len": "16:48"
  },
  {
   "id": "yNEbFalWKwM",
   "t": "Sind die Geraden parallel ODER identisch? – Vektoren einfach erklärt",
   "len": "13:59"
  }
 ],
 "ger_schnitt": [
  {
   "id": "lvEPB6DtAuQ",
   "t": "Schnittpunkt Geraden im Raum – Vektorrechnung",
   "len": "9:17"
  }
 ],
 "abs_pp": [
  {
   "id": "R4nJTT60zU8",
   "t": "Grundlagen VEKTOREN – Einstieg Vektorgeometrie einfach erklärt",
   "len": "19:39"
  }
 ],
 "lgs_2": [
  {
   "id": "TPOc0kgfkCU",
   "t": "ADDITIONSVERFAHREN mit 2 Variablen – lineare Gleichungssysteme lösen",
   "len": "11:49"
  },
  {
   "id": "m9SPKwJFRCE",
   "t": "GLEICHUNGSSYSTEME lösen mit 2 Unbekannten – Einsetzungsverfahren",
   "len": "8:28"
  }
 ],
 "lgs_3": [
  {
   "id": "vaahX3Wdxu8",
   "t": "GAUß ALGORITHMUS einfach erklärt – lineare Gleichungssysteme lösen",
   "len": "16:13"
  },
  {
   "id": "nW59HgAf1-4",
   "t": "LGS lösen, Gauß-Verfahren, Gleichungssysteme lösen, 3x3",
   "len": "10:44"
  }
 ],
 "lgs_art": [
  {
   "id": "euGSXN6ODqg",
   "t": "Gauß Algorithmus mit PARAMETER – Fallunterscheidung Gleichungssystem, LGS",
   "len": "15:07"
  }
 ],
 "vek_linkomb": [
  {
   "id": "I5BCmdfO_So",
   "t": "Vektoren addieren, Vektorrechnung",
   "len": "3:46"
  }
 ],
 "vek_faktor": [
  {
   "id": "pLkde--khqs",
   "t": "VEKTOREN linear abhängig und unabhängig prüfen – lineare Abhängigkeit Vektoren",
   "len": "11:42"
  }
 ],
 "skp_innenwinkel": [
  {
   "id": "vB9yjxpbDQ4",
   "t": "Winkel zwischen zwei Vektoren – Vektorrechnung",
   "len": "6:08"
  }
 ],
 "ger_winkel": [
  {
   "id": "vB9yjxpbDQ4",
   "t": "Winkel zwischen zwei Vektoren – Vektorrechnung",
   "len": "6:08"
  }
 ],
 "ebe_punkt": [
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "len": "6:06"
  }
 ],
 "ebe_rs": [
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "len": "6:06"
  }
 ],
 "fig_dreieck": [
  {
   "id": "2Li1-0vcnQw",
   "t": "Ist das Dreieck GLEICHSCHENKLIG? – Vektoren, Vektorrechnung",
   "len": "6:35"
  },
  {
   "id": "QgsouQZ5O_M",
   "t": "Gleichschenkliges Dreieck mit Vektoren",
   "len": "3:16"
  }
 ],
 "fig_rwdreieck": [
  {
   "id": "woKA-c22_9c",
   "t": "Flächeninhalt eines Dreiecks berechnen",
   "len": "3:09"
  }
 ],
 "fig_umfang": [
  {
   "id": "2Li1-0vcnQw",
   "t": "Ist das Dreieck GLEICHSCHENKLIG? – Vektoren, Vektorrechnung",
   "len": "6:35"
  }
 ],
 "fig_pyramide": [
  {
   "id": "2dHN6l_WKPg",
   "t": "Volumen einer Pyramide berechnen, Vektoren",
   "len": "5:27"
  }
 ],
 "fig_kante": [
  {
   "id": "2dHN6l_WKPg",
   "t": "Volumen einer Pyramide berechnen, Vektoren",
   "len": "5:27"
  },
  {
   "id": "XtQgQhRAGS8",
   "t": "Quadratische PYRAMIDE Seiten berechnen mit PYTHAGORAS – Seitenhöhe, Höhe, Seitenkante",
   "len": "14:17"
  }
 ],
 "ebe_pprobe": [
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "len": "6:06"
  }
 ],
 "ebe_3p": [
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "len": "6:06"
  }
 ],
 "ebe_np": [
  {
   "id": "mOFogw5ra7A",
   "t": "Ebene in Koordinatenform aufstellen – mit Normalenvektor",
   "len": "5:14"
  }
 ],
 "ebe_punktprobe": [
  {
   "id": "mOFogw5ra7A",
   "t": "Ebene in Koordinatenform aufstellen – mit Normalenvektor",
   "len": "5:14"
  }
 ],
 "lag_ge_lage": [
  {
   "id": "leZv2uf63kM",
   "t": "Zeige, dass die Gerade g parallel zur Ebene e ist",
   "len": "3:25"
  },
  {
   "id": "uiNqOnASUtE",
   "t": "Mathe ABITUR Aufgabe – Geraden und Ebenen (Analytische Geometrie, Vektoren)",
   "len": "11:19"
  }
 ],
 "lag_ge_schnitt": [
  {
   "id": "uiNqOnASUtE",
   "t": "Mathe ABITUR Aufgabe – Geraden und Ebenen (Analytische Geometrie, Vektoren)",
   "len": "11:19"
  }
 ],
 "lag_ee_lage": [
  {
   "id": "Zhnngn7HYrg",
   "t": "SCHNITTGERADE zweier Ebenen in Koordinatenform bestimmen – VEKTOREN",
   "len": "9:23"
  }
 ],
 "lag_winkel_ge": [
  {
   "id": "R6CzF989qOo",
   "t": "Winkel zwischen Ebene und Gerade – Analytische Geometrie",
   "len": "11:31"
  }
 ],
 "lag_winkel_ee": [
  {
   "id": "ZC0SHn5UK-Y",
   "t": "WINKEL zwischen 2 EBENEN berechnen – Formel Ebene, VEKTOREN, Normalenvektor bestimmen",
   "len": "10:13"
  }
 ],
 "abs_lotfuss": [
  {
   "id": "uiu5UQNFsQU",
   "t": "PUNKT an Ebene SPIEGELN – Hilfsgerade aufstellen, Lotpunkt, Spiegelpunkt, VEKTOREN",
   "len": "10:40"
  },
  {
   "id": "fv5MbUragv4",
   "t": "Berechne den ABSTAND der Ebene zur Ebene – Lotfußpunktverfahren",
   "len": "11:35"
  }
 ],
 "abs_spiegel": [
  {
   "id": "uiu5UQNFsQU",
   "t": "PUNKT an Ebene SPIEGELN – Hilfsgerade aufstellen, Lotpunkt, Spiegelpunkt, VEKTOREN",
   "len": "10:40"
  }
 ],
 "ebe_normal": [
  {
   "id": "EOgFDl3QllA",
   "t": "ORTHOGONALE Vektoren bestimmen – Senkrechter Vektor im Raum, Skalarprodukt, Kreuzprodukt",
   "len": "10:17"
  }
 ],
 "ebe_param2koord": [
  {
   "id": "rGiMstNT7Tk",
   "t": "Ebene umwandeln – Parameterform in Koordinatenform",
   "len": "7:48"
  }
 ],
 "ebe_3p_koord": [
  {
   "id": "mOFogw5ra7A",
   "t": "Ebene in Koordinatenform aufstellen – mit Normalenvektor",
   "len": "5:14"
  },
  {
   "id": "dAXNbSf317c",
   "t": "EBENE aufstellen durch 3 Punkte – Parameterform",
   "len": "6:06"
  }
 ],
 "lag_schnittgerade": [
  {
   "id": "Zhnngn7HYrg",
   "t": "SCHNITTGERADE zweier Ebenen in Koordinatenform bestimmen – VEKTOREN",
   "len": "9:23"
  },
  {
   "id": "PHUz2gxgwyA",
   "t": "Schnittgerade zweier Ebenen in Koordinatenform berechnen",
   "len": "10:32"
  }
 ],
 "abs_pe": [
  {
   "id": "fv5MbUragv4",
   "t": "Berechne den ABSTAND der Ebene zur Ebene – Lotfußpunktverfahren",
   "len": "11:35"
  }
 ],
 "abs_ee": [
  {
   "id": "fv5MbUragv4",
   "t": "Berechne den ABSTAND der Ebene zur Ebene – Lotfußpunktverfahren",
   "len": "11:35"
  }
 ],
 "abs_ge": [
  {
   "id": "fv5MbUragv4",
   "t": "Berechne den ABSTAND der Ebene zur Ebene – Lotfußpunktverfahren",
   "len": "11:35"
  }
 ],
 "vek_einheit": [
  {
   "id": "_y4L_xpH2zk",
   "t": "Vektoren normieren einfach erklärt – Einheitsvektor berechnen",
   "len": "7:43"
  }
 ],
 "vek_lk": [
  {
   "id": "SX5qPKltlrs",
   "t": "Linearkombination von Vektoren berechnen / darstellen (Teil 1)",
   "len": "4:38"
  },
  {
   "id": "Ylh9CNQCjVw",
   "t": "VEKTOR als LINEARKOMBINATION von 3 Vektoren darstellen – lineare Abhängigkeit",
   "len": "5:39"
  }
 ],
 "fig_dreiecksflaeche": [
  {
   "id": "woKA-c22_9c",
   "t": "Flächeninhalt eines Dreiecks berechnen",
   "len": "3:09"
  }
 ]
} };
if (typeof module !== 'undefined' && module.exports) module.exports = Videos;
else root.Videos = Videos;
})(typeof window !== 'undefined' ? window : globalThis);
