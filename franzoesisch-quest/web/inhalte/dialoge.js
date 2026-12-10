// Dialog-Duell, Redemittel und typische Fehler im mündlichen Französisch.
window.I = window.I || {};

// Dialog-Duell: Die Prüferin fragt, welche Antwort ist die beste?
// a: [Antwort, richtig?, Begründung (deutsch)]
I.DIALOGE = [
  // ---------- Gesprächsstrategien (alle Themen)
  { theme: 'allg', q: 'Vous pouvez commencer quand vous voulez.', a: [
    ['Alors… euh… le texte, il parle de… voilà.', false, 'Kein strukturierter Einstieg, viele Füllwörter.'],
    ['Merci. Je vais d\'abord présenter le document, puis je répondrai aux deux questions. Il s\'agit d\'un article paru dans…', true, 'Perfekt: Dank, Ankündigung der Gliederung, sofortiger Einstieg ins Material.'],
    ['Merci. Je commence par donner mon avis sur le texte, il est nul.', false, 'Meinung gehört nicht an den Anfang, und „nul“ ist zu umgangssprachlich und unbegründet.'],
  ] },
  { theme: 'allg', q: 'Pourriez-vous préciser ce que vous entendez par « intégration » ?', a: [
    ['Oui, bien sûr. Par « intégration », j\'entends le fait de participer pleinement à la vie de la société : parler la langue, travailler, avoir des amis…', true, 'Begriff wird definiert und mit Beispielen konkretisiert.'],
    ['Ben, l\'intégration, c\'est l\'intégration.', false, 'Tautologie – keine Erklärung.'],
    ['Je ne sais pas, c\'est le mot du texte.', false, 'Man sollte nie einen Begriff benutzen, den man nicht erklären kann.'],
  ] },
  { theme: 'allg', q: '(Die Prüferin stellt eine Frage, die Sie akustisch nicht verstanden haben.)', a: [
    ['Hein ? Quoi ?', false, 'Zu umgangssprachlich und unhöflich.'],
    ['(Sie schweigen und warten.)', false, 'Schweigen kostet Zeit und Punkte. Nachfragen ist erlaubt!'],
    ['Pardon, pourriez-vous répéter la question, s\'il vous plaît ?', true, 'Höflich und völlig legitim – Nachfragen ist Teil der Gesprächskompetenz.'],
  ] },
  { theme: 'allg', q: 'Vous avez dit que le télétravail est « bien ». Pouvez-vous développer ?', a: [
    ['Oui, c\'est bien, parce que c\'est bien.', false, 'Keine Vertiefung, Wortschatz zu einfach.'],
    ['Volontiers. Je voulais dire que le télétravail présente plusieurs avantages : d\'une part, on gagne du temps de transport ; d\'autre part, on peut mieux concilier travail et famille.', true, 'Präzisierung mit Struktur (d\'une part… d\'autre part) und genauerem Wortschatz.'],
    ['En fait, je ne sais plus.', false, 'Auch wenn man unsicher ist: Zeit gewinnen („Laissez-moi réfléchir…“) und dann erklären.'],
  ] },
  { theme: 'allg', q: 'Je ne suis pas tout à fait d\'accord avec vous. Les réseaux sociaux n\'ont-ils pas aussi des avantages ?', a: [
    ['Si, vous avez raison, il y a aussi des avantages. Par exemple, ils permettent de mobiliser beaucoup de gens rapidement. Mais je maintiens que…', true, 'Einwand annehmen („Si“ auf verneinte Frage!), Beispiel geben, eigene Position nuanciert halten.'],
    ['Oui.', false, 'Viel zu kurz. Und auf eine verneinte Frage antwortet man mit „si“.'],
    ['Non, vous avez tort, ils sont seulement dangereux.', false, 'Unflexibel und unhöflich – Einwände sind eine Chance, zu nuancieren.'],
  ] },
  { theme: 'allg', q: 'Pour conclure, que retenez-vous de ce thème ?', a: [
    ['Pour conclure, je dirais que ce thème m\'a montré que… En résumé, … C\'est pourquoi je pense que…', true, 'Klare Schlussformel, Zusammenfassung und persönliches Fazit.'],
    ['C\'est tout.', false, 'Kein Fazit – verschenkt die Chance auf einen guten letzten Eindruck.'],
    ['Je retiens que j\'ai beaucoup de travaille à faire.', false, 'Off-topic und Fehler: „du travail“ (le travail, nicht „travaille“).'],
  ] },
  // ---------- Q1
  { theme: 'q1', q: 'Pourquoi Simone de Beauvoir est-elle importante aujourd\'hui encore ?', a: [
    ['Parce que elle a écrit un livre qui est très important pour les femmes et c\'est très important.', false, 'Elision fehlt („parce qu\'elle“), Wiederholung von „important“, wenig Inhalt.'],
    ['Elle a montré que les rôles des femmes ne sont pas naturels, mais construits par la société. Cette idée reste actuelle, par exemple quand on parle des inégalités de salaire.', true, 'Kernidee von Beauvoir korrekt + Aktualitätsbezug mit Beispiel.'],
    ['Elle était la femme de Sartre.', false, 'Sachlich falsch (nicht verheiratet) und reduziert sie auf einen Mann.'],
  ] },
  { theme: 'q1', q: 'Est-ce que vous seriez prêt à désobéir à une loi pour défendre vos idées ?', a: [
    ['Ça dépend. Dans une démocratie, je préfère les moyens légaux. Mais si une loi était profondément injuste, comme les lois racistes aux États-Unis dans les années 1950, la désobéissance civile pourrait être justifiée.', true, 'Nuanciert, Konditionalsatz korrekt (si + imparfait → conditionnel), historisches Beispiel.'],
    ['Oui, si je veux, je fais ce que je veux.', false, 'Keine Begründung, kein Bezug zur Idee des Engagements.'],
    ['Si j\'aurais une mauvaise loi, je désobéirai.', false, 'Typischer Fehler: nach „si“ kein Konditional → „Si une loi était injuste, je désobéirais.“'],
  ] },
  { theme: 'q1', q: 'Que pensez-vous des activistes pour le climat qui bloquent les routes ?', a: [
    ['Je les déteste.', false, 'Reine Gefühlsäußerung ohne Argument.'],
    ['Je comprends leur colère, car la situation climatique est urgente. Cependant, je doute que bloquer des routes soit efficace : cela énerve surtout les gens qui vont au travail.', true, 'Verständnis + Einwand; „je doute que“ korrekt mit Subjonctif (soit).'],
    ['Je pense qu\'ils ont raison mais je pense que c\'est pas bien mais je pense que…', false, 'Widersprüchlich, kein Konnektor, Verneinung unvollständig („ce n\'est pas“).'],
  ] },
  { theme: 'q1', q: 'Qu\'est-ce qu\'un lanceur d\'alerte ?', a: [
    ['C\'est une personne qui révèle des informations sur des pratiques illégales ou dangereuses, souvent dans son entreprise ou son administration, et qui prend ainsi des risques. Edward Snowden en est un exemple célèbre.', true, 'Definition + Risiko + bekanntes Beispiel.'],
    ['C\'est quelqu\'un qui lance des alertes.', false, 'Wiederholt nur das Wort, erklärt nichts.'],
    ['C\'est un pompier.', false, 'Inhaltlich falsch.'],
  ] },
  // ---------- Q2
  { theme: 'q2', q: 'Que signifie « être issu de l\'immigration » ?', a: [
    ['Cela signifie qu\'au moins un parent ou un grand-parent est venu d\'un autre pays. Beaucoup de ces personnes sont nées en France et sont françaises.', true, 'Präzise Definition und wichtige Nuance (oft selbst Franzosen).'],
    ['C\'est les étrangers.', false, 'Falsch: Viele sind französische Staatsbürger. Außerdem: „ce sont les…“.'],
    ['Être issu, c\'est quand on sort.', false, 'Wort missverstanden.'],
  ] },
  { theme: 'q2', q: 'Pensez-vous que la banlieue soit un lieu d\'exclusion ?', a: [
    ['Oui, la banlieue est nulle.', false, 'Pauschal, umgangssprachlich, ohne Argument.'],
    ['En partie. Il y a de vrais problèmes, comme le chômage ou le manque de transports, qui isolent les habitants. Mais il ne faut pas oublier les initiatives positives, par exemple les associations de quartier.', true, 'Nuanciert mit Argumenten und Beispielen – genau das wird erwartet.'],
    ['Je pense que la banlieue soit un problème.', false, 'Nach „je pense que“ (bejaht) steht der Indikativ: „je pense que c\'est…“.'],
  ] },
  { theme: 'q2', q: 'Comment la France a-t-elle accueilli les immigrés dans les années 1960 ?', a: [
    ['La France a fait venir beaucoup de travailleurs, surtout du Maghreb, pour reconstruire le pays et travailler dans l\'industrie. Mais ils vivaient souvent dans de mauvaises conditions, par exemple dans des bidonvilles ou des foyers.', true, 'Historischer Kontext + kritischer Aspekt mit Fachwortschatz (bidonvilles, foyers).'],
    ['Très bien, tout le monde était content.', false, 'Historisch falsch und unkritisch.'],
    ['Ils sont venu pour le travaille.', false, 'Fehler: „venus“ (Angleichung bei être), „le travail“.'],
  ] },
  { theme: 'q2', q: 'Est-ce que le CV anonyme est une bonne idée ?', a: [
    ['Le CV anonyme peut réduire les discriminations au premier tri, car le recruteur ne voit ni le nom ni la photo. Toutefois, la discrimination peut réapparaître lors de l\'entretien. Il faut donc d\'autres mesures.', true, 'Vorteil + Grenze + Schlussfolgerung (donc).'],
    ['Oui c\'est bien parce que c\'est anonyme.', false, 'Zirkelschluss, keine Begründung.'],
    ['Non, parce que les entreprises doivent savoir qui sont les gens qui ils embauchent.', false, 'Fehler: „que“ statt „qui“ (Objekt: les gens qu\'ils embauchent).'],
  ] },
  // ---------- Q3
  { theme: 'q3', q: 'Qu\'est-ce que la francophonie ?', a: [
    ['C\'est la France et ses amis.', false, 'Zu vage und klingt nach Dominanz Frankreichs.'],
    ['La francophonie désigne l\'ensemble des personnes et des pays qui utilisent le français. Avec une majuscule, la Francophonie est aussi une organisation internationale, l\'OIF, qui réunit des dizaines d\'États.', true, 'Unterscheidet beide Bedeutungen (klein/groß geschrieben) – stark!'],
    ['C\'est un téléphone français.', false, 'Witzig, aber falsch 😉'],
  ] },
  { theme: 'q3', q: 'De quoi parle le roman Petit pays de Gaël Faye ?', a: [
    ['Le narrateur, Gabriel, raconte son enfance au Burundi, puis la guerre civile et le génocide des Tutsi au Rwanda. On voit comment la violence détruit son « petit pays » et son innocence.', true, 'Erzähler, Ort, historischer Kontext und zentrales Thema.'],
    ['Il parle d\'un petit pays.', false, 'Wiederholt nur den Titel.'],
    ['C\'est l\'histoire d\'un garçon qui habite en France et qui est content.', false, 'Inhaltlich falsch.'],
  ] },
  { theme: 'q3', q: 'Pourquoi parle-t-on français au Québec ?', a: [
    ['Parce que le Québec était une colonie française, la Nouvelle-France, avant d\'être conquis par les Britanniques en 1763. Les colons francophones sont restés et ont défendu leur langue.', true, 'Historische Erklärung mit Fachbegriff (Nouvelle-France).'],
    ['Parce qu\'ils aiment la France.', false, 'Keine historische Begründung.'],
    ['Parce que c\'est près de la France.', false, 'Geografisch falsch.'],
  ] },
  { theme: 'q3', q: 'Selon vous, le français est-il menacé par l\'anglais ?', a: [
    ['D\'un côté, l\'anglais domine sur Internet et dans les sciences. De l\'autre, le nombre de francophones augmente grâce à l\'Afrique. Je dirais donc que le français n\'est pas menacé, mais qu\'il doit trouver sa place.', true, 'Abwägung mit d\'un côté / de l\'autre und klares Fazit.'],
    ['Oui, tout le monde parle anglais, c\'est fini.', false, 'Übertrieben und ohne Belege.'],
    ['Je ne crois pas que le français est menacé.', false, 'Nach „je ne crois pas que“ folgt der Subjonctif: „soit menacé“.'],
  ] },
  // ---------- Q4
  { theme: 'q4', q: 'Quels sont les avantages d\'un stage ?', a: [
    ['Un stage permet de découvrir un métier de l\'intérieur, de mettre en pratique ce qu\'on a appris et de se faire un réseau. Par exemple, pendant mon stage dans un cabinet d\'architectes, j\'ai compris que…', true, 'Drei Vorteile + persönliches Beispiel.'],
    ['On gagne beaucoup d\'argent.', false, 'Meist falsch – Praktika sind oft schlecht oder gar nicht bezahlt.'],
    ['Le stage, il est bien pour les jeunes qui cherche un travail.', false, 'Fehler: „qui cherchent“ (Plural); doppeltes Subjekt „le stage, il“ ist umgangssprachlich.'],
  ] },
  { theme: 'q4', q: 'Pourquoi les femmes gagnent-elles encore moins que les hommes ?', a: [
    ['Il y a plusieurs raisons : les femmes travaillent plus souvent à temps partiel, elles sont nombreuses dans des métiers mal payés comme le soin, et il existe aussi une part de discrimination.', true, 'Mehrere Ursachen, sachlich korrekt.'],
    ['Parce qu\'elles travaillent moins bien.', false, 'Sexistisches Vorurteil ohne Grundlage.'],
    ['C\'est pas vrai, c\'est pareil maintenant.', false, 'Sachlich falsch – es gibt weiterhin eine Lohnlücke.'],
  ] },
  { theme: 'q4', q: 'Vous préférez faire des études ou un apprentissage ?', a: [
    ['Je préférerais faire des études, parce que je voudrais devenir médecin. Mais je trouve que l\'apprentissage est sous-estimé : en Allemagne, la formation en alternance a une très bonne réputation.', true, 'Persönliche Antwort mit Konditional, Begründung und Vergleich Deutschland/Frankreich.'],
    ['Études.', false, 'Ein Wort ist keine Antwort.'],
    ['Je préfère les études que l\'apprentissage parce que c\'est mieux.', false, 'Fehler: „préférer A à B“; Begründung fehlt.'],
  ] },
  { theme: 'q4', q: 'Que pensez-vous de l\'idée d\'un revenu universel ?', a: [
    ['C\'est une question difficile. L\'avantage serait de lutter contre la pauvreté et de permettre à chacun de choisir son travail. Mais on peut se demander comment on le financerait et si certaines personnes ne travailleraient plus.', true, 'Zeit gewinnen + Pro + Contra im Konditional.'],
    ['C\'est quoi ?', false, 'Wenn man einen Begriff nicht kennt: höflich nachfragen („Pourriez-vous m\'expliquer ce que vous entendez par…?“).'],
    ['Je suis pour parce que j\'aime l\'argent.', false, 'Unernst, keine sachliche Begründung.'],
  ] },
];

// Redemittel: [französisch, deutsch]
I.PHRASEN = [
  { kat: 'Einstieg & Material vorstellen', ico: '🎬', liste: [
    ['Il s\'agit d\'un article paru dans… en…', 'Es handelt sich um einen Artikel, erschienen in … im Jahr …'],
    ['Le document que j\'ai choisi / qu\'on m\'a donné traite de…', 'Das Dokument behandelt …'],
    ['Ce texte aborde le thème de…', 'Dieser Text behandelt das Thema …'],
    ['Dans cet extrait, l\'auteur(e) raconte / décrit…', 'In diesem Auszug erzählt / beschreibt der Autor …'],
    ['Je vais d\'abord résumer le texte, puis je donnerai mon avis.', 'Ich fasse erst den Text zusammen, dann sage ich meine Meinung.'],
  ] },
  { kat: 'Statistik & Bild beschreiben', ico: '📊', liste: [
    ['Ce graphique montre / représente…', 'Diese Grafik zeigt …'],
    ['Les chiffres proviennent de… / La source est…', 'Die Zahlen stammen von …'],
    ['La majorité des personnes interrogées…', 'Die Mehrheit der Befragten …'],
    ['… arrive en tête avec 46 %.', '… liegt mit 46 % an der Spitze.'],
    ['Seulement 4 % des jeunes…', 'Nur 4 % der Jugendlichen …'],
    ['près de la moitié / plus d\'un tiers / un quart', 'fast die Hälfte / mehr als ein Drittel / ein Viertel'],
    ['Le nombre de… a augmenté / a baissé.', 'Die Zahl der … ist gestiegen / gesunken.'],
    ['Au premier plan / À l\'arrière-plan, on voit…', 'Im Vordergrund / Im Hintergrund sieht man …'],
    ['Le dessinateur critique…', 'Der Karikaturist kritisiert …'],
  ] },
  { kat: 'Gliedern & verbinden', ico: '🧱', liste: [
    ['D\'abord… ensuite… enfin…', 'Zuerst … dann … schließlich …'],
    ['D\'une part… d\'autre part…', 'Einerseits … andererseits …'],
    ['D\'un côté… de l\'autre…', 'Auf der einen Seite … auf der anderen …'],
    ['De plus / En outre…', 'Außerdem …'],
    ['Par conséquent / C\'est pourquoi…', 'Folglich / Deshalb …'],
    ['En ce qui concerne…', 'Was … betrifft …'],
    ['Passons maintenant à la deuxième question.', 'Kommen wir jetzt zur zweiten Frage.'],
  ] },
  { kat: 'Meinung äußern', ico: '💬', liste: [
    ['À mon avis / Selon moi / Pour moi…', 'Meiner Meinung nach …'],
    ['Je pense que / Je trouve que + indicatif', 'Ich denke / finde, dass …'],
    ['Je ne pense pas que + subjonctif', 'Ich denke nicht, dass …'],
    ['Je suis convaincu(e) que…', 'Ich bin überzeugt, dass …'],
    ['Je suis tout à fait d\'accord avec…', 'Ich stimme … völlig zu.'],
    ['Je ne partage pas ce point de vue, car…', 'Ich teile diesen Standpunkt nicht, weil …'],
    ['Il me semble que…', 'Es scheint mir, dass …'],
  ] },
  { kat: 'Argumentieren & nuancieren', ico: '⚖️', liste: [
    ['Il est vrai que… mais…', 'Es stimmt zwar, dass … aber …'],
    ['Certes… cependant…', 'Zwar … jedoch …'],
    ['Bien que + subjonctif', 'Obwohl …'],
    ['On pourrait objecter que…', 'Man könnte einwenden, dass …'],
    ['Cela dépend de…', 'Das hängt von … ab.'],
    ['Il ne faut pas oublier que…', 'Man darf nicht vergessen, dass …'],
    ['Prenons l\'exemple de…', 'Nehmen wir das Beispiel …'],
    ['C\'est le cas de… / Comme le montre…', 'Das ist der Fall bei … / Wie … zeigt …'],
  ] },
  { kat: 'Zeit gewinnen & nachfragen', ico: '⏳', liste: [
    ['C\'est une question intéressante / difficile.', 'Das ist eine interessante / schwierige Frage.'],
    ['Laissez-moi réfléchir un instant.', 'Lassen Sie mich kurz nachdenken.'],
    ['Comment dire… / Je cherche le mot…', 'Wie soll ich sagen … / Ich suche das Wort …'],
    ['Pardon, pourriez-vous répéter la question ?', 'Entschuldigung, könnten Sie die Frage wiederholen?'],
    ['Si j\'ai bien compris, vous voulez savoir si…', 'Wenn ich richtig verstanden habe, möchten Sie wissen, ob …'],
    ['Je voulais dire que…', 'Ich wollte sagen, dass …'],
    ['Autrement dit…', 'Mit anderen Worten …'],
  ] },
  { kat: 'Schluss', ico: '🏁', liste: [
    ['Pour conclure / En conclusion…', 'Zum Schluss …'],
    ['En résumé / Bref…', 'Zusammengefasst / Kurz gesagt …'],
    ['Finalement, je dirais que…', 'Letztendlich würde ich sagen, dass …'],
    ['C\'est pourquoi je reste convaincu(e) que…', 'Deshalb bin ich weiterhin überzeugt, dass …'],
  ] },
];

// Typische Fehler: o = Satzvarianten, ok = Index der richtigen, regel = Erklärung
I.FEHLER = [
  { o: ['Je pense que c\'est important.', 'Je pense que ce soit important.'], ok: 0, regel: '„Je pense que“ (bejaht) + Indikativ.' },
  { o: ['Je ne pense pas que c\'est juste.', 'Je ne pense pas que ce soit juste.'], ok: 1, regel: 'Verneintes „penser / croire“ + Subjonctif.' },
  { o: ['Il faut que les jeunes s\'engagent.', 'Il faut que les jeunes s\'engagent pas.', 'Il faut que les jeunes engagent.'], ok: 0, regel: '„Il faut que“ + Subjonctif; s\'engager ist reflexiv.' },
  { o: ['Bien qu\'il est riche, il n\'est pas heureux.', 'Bien qu\'il soit riche, il n\'est pas heureux.'], ok: 1, regel: '„Bien que“ + Subjonctif.' },
  { o: ['Si j\'avais le temps, je m\'engagerais.', 'Si j\'aurais le temps, je m\'engagerais.'], ok: 0, regel: 'Nach „si“ nie Konditional: si + Imparfait → Conditionnel.' },
  { o: ['Si je trouve un stage, je serai content.', 'Si je trouverai un stage, je serai content.'], ok: 0, regel: 'Nach „si“ kein Futur: si + Présent → Futur.' },
  { o: ['Les gens qui j\'ai rencontrés…', 'Les gens que j\'ai rencontrés…'], ok: 1, regel: '„que“ = Objekt, „qui“ = Subjekt des Relativsatzes.' },
  { o: ['Le problème dont je parle est grave.', 'Le problème que je parle est grave.'], ok: 0, regel: '„parler de qc“ → Relativpronomen „dont“.' },
  { o: ['C\'est une question qui m\'intéresse beaucoup.', 'C\'est une question que m\'intéresse beaucoup.'], ok: 0, regel: 'Subjekt des Relativsatzes → „qui“.' },
  { o: ['Les jeunes s\'intéressent à la politique.', 'Les jeunes s\'intéressent pour la politique.'], ok: 0, regel: '„s\'intéresser à qc“ (nicht „für“ wie im Deutschen).' },
  { o: ['Cela dépend de la situation.', 'Cela dépend sur la situation.'], ok: 0, regel: '„dépendre de“ – nicht „auf“ wie im Deutschen/Englischen.' },
  { o: ['Je suis d\'accord avec toi.', 'J\'ai d\'accord avec toi.'], ok: 0, regel: '„être d\'accord“.' },
  { o: ['J\'ai 18 ans.', 'Je suis 18 ans.'], ok: 0, regel: 'Alter: „avoir … ans“.' },
  { o: ['Les femmes sont venues en France.', 'Les femmes sont venu en France.', 'Les femmes ont venu en France.'], ok: 0, regel: 'Verben der Bewegung mit „être“ – Partizip wird angeglichen.' },
  { o: ['Beaucoup de jeunes cherchent du travail.', 'Beaucoup des jeunes cherchent du travail.'], ok: 0, regel: 'Mengenangabe + „de“ ohne Artikel.' },
  { o: ['La plupart des jeunes utilise Internet.', 'La plupart des jeunes utilisent Internet.'], ok: 1, regel: 'Nach „la plupart des“ steht das Verb im Plural.' },
  { o: ['Il y a beaucoup des problèmes.', 'Il y a beaucoup de problèmes.'], ok: 1, regel: '„beaucoup de“ + Nomen ohne Artikel.' },
  { o: ['Ce n\'est pas facile.', 'C\'est pas facile.'], ok: 0, regel: 'In der Prüfung die Verneinung vollständig: „ne … pas“.' },
  { o: ['Les gens sont différents.', 'Les gens est différent.', 'Le gens sont différents.'], ok: 0, regel: '„les gens“ ist Plural.' },
  { o: ['Je préfère le train à la voiture.', 'Je préfère le train que la voiture.'], ok: 0, regel: '„préférer A à B“.' },
  { o: ['L\'auteur montre que la situation est difficile.', 'L\'auteur montre que la situation soit difficile.'], ok: 0, regel: '„montrer que“ + Indikativ.' },
  { o: ['Il est possible que la situation change.', 'Il est possible que la situation va changer.'], ok: 0, regel: '„Il est possible que“ + Subjonctif, nicht Indikativ/Futur composé.' },
  { o: ['Après avoir lu le texte, j\'ai compris…', 'Après lire le texte, j\'ai compris…'], ok: 0, regel: '„après“ + Infinitiv der Vergangenheit (après avoir lu).' },
  { o: ['Avant de répondre, je voudrais…', 'Avant répondre, je voudrais…'], ok: 0, regel: '„avant de“ + Infinitiv.' },
  { o: ['Les jeunes d\'aujourd\'hui sont plus engagés qu\'on ne le pense.', 'Les jeunes d\'aujourd\'hui sont plus engagés que on pense.'], ok: 0, regel: 'Elision „qu\'on“; elegant: „qu\'on ne le pense“.' },
  { o: ['C\'est le travail le plus intéressant que je connaisse.', 'C\'est le travail le plus intéressant que je connais.'], ok: 0, regel: 'Nach Superlativ + que meist Subjonctif.' },
  { o: ['Les élèves doivent faire leurs devoirs.', 'Les élèves doivent faire leur devoirs.'], ok: 0, regel: '„leurs“ vor Plural-Nomen.' },
  { o: ['Je me souviens de mon stage.', 'Je me souviens mon stage.'], ok: 0, regel: '„se souvenir de qc“.' },
  { o: ['Il a besoin d\'aide.', 'Il a besoin de l\'aide.'], ok: 0, regel: '„avoir besoin de“ + Nomen ohne Teilungsartikel.' },
];

// Zufällige Konnektoren, die im Sprech-Training erkannt werden (ohne Akzente, klein).
I.KONNEKTOREN = ['d\'abord', 'tout d\'abord', 'ensuite', 'puis', 'enfin', 'de plus', 'en outre', 'par ailleurs', 'cependant', 'pourtant', 'toutefois', 'neanmoins', 'mais', 'en revanche', 'au contraire', 'd\'une part', 'd\'autre part', 'd\'un cote', 'de l\'autre', 'par consequent', 'c\'est pourquoi', 'donc', 'ainsi', 'alors', 'car', 'parce que', 'puisque', 'en effet', 'par exemple', 'comme', 'bien que', 'meme si', 'certes', 'il est vrai que', 'a mon avis', 'selon moi', 'je pense que', 'je trouve que', 'pour conclure', 'en conclusion', 'en resume', 'finalement', 'autrement dit'];
