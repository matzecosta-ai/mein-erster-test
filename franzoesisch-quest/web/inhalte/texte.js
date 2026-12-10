// Prüfungsteil 1: unbekannte Textvorlage (max. 250 Wörter inkl. Einleitung) oder visuelles Material
// mit zwei Arbeitsaufträgen (AV Prüfungen, Anlage 1c, Nr. 3.1).
// Alle Texte wurden für diese App geschrieben (Übungstexte im Stil von Zeitungsartikeln und Zeugnissen).
//
// Aufbau Gesprächsfrage: { q: Frage der Prüferin, de: Übersetzungshilfe,
//   idees: [{ t: Kernidee (deutsch), kw: [Wortstämme ohne Akzente] }], modele: Musterantwort }
window.I = window.I || {};

I.TEXTE = [
  // ------------------------------------------------------------------ Q1
  {
    id: 't-q1-engages', theme: 'q1', art: 'Article de presse', titre: 'Engagés, mais autrement',
    intro: 'Dans cet article, un magazine pour les jeunes s\'intéresse aux nouvelles formes d\'engagement.',
    texte: `On dit souvent que les jeunes ne s'intéressent plus à la politique. Pourtant, ils n'ont jamais été aussi nombreux à signer des pétitions, à participer aux marches pour le climat ou à donner de leur temps à une association. Ce qui a changé, c'est la manière de s'engager.

Léa, 19 ans, étudiante à Lyon, n'est membre d'aucun parti. « Les partis, c'est trop loin de ma vie. Je préfère agir concrètement. » Deux soirs par semaine, elle aide des enfants à faire leurs devoirs dans un quartier populaire. Le week-end, elle partage sur Instagram des vidéos sur le gaspillage alimentaire.

Pour une sociologue interrogée par le magazine, les jeunes ne sont pas indifférents, ils sont « méfiants » envers les institutions. Ils choisissent des causes précises et veulent voir des résultats rapides.

Mais cette nouvelle forme d'engagement a aussi ses limites. Certains critiquent un « militantisme de clic » : il suffit d'un « like » pour avoir bonne conscience. « Partager une vidéo ne change pas le monde », reconnaît Léa. « Mais c'est souvent la première étape. »`,
    annot: [['le gaspillage alimentaire', 'die Lebensmittelverschwendung'], ['méfiant', 'misstrauisch'], ['avoir bonne conscience', 'ein gutes Gewissen haben']],
    consignes: [
      'Présentez les nouvelles formes d\'engagement des jeunes décrites dans le texte.',
      'Le « militantisme de clic » est-il un vrai engagement ? Donnez votre avis.'
    ],
    qcm: [
      { q: 'Pourquoi Léa ne s\'engage-t-elle pas dans un parti ?', o: ['Elle n\'a pas le temps.', 'Elle trouve les partis trop éloignés de sa vie.', 'Ses parents le lui interdisent.'], ok: 1 },
      { q: 'Que fait Léa deux soirs par semaine ?', o: ['Elle aide des enfants à faire leurs devoirs.', 'Elle manifeste pour le climat.', 'Elle travaille dans un supermarché.'], ok: 0 },
      { q: 'Selon la sociologue, les jeunes sont…', o: ['indifférents à la politique.', 'méfiants envers les institutions.', 'très fidèles aux partis.'], ok: 1 },
      { q: 'Qu\'est-ce que le « militantisme de clic » ?', o: ['Un engagement qui se limite souvent à un « like » ou un partage.', 'Une nouvelle application pour voter.', 'Un parti politique de jeunes.'], ok: 0 },
    ],
    vf: [
      { s: 'Les jeunes signent moins de pétitions qu\'avant.', ok: false, expl: '« ils n\'ont jamais été aussi nombreux à signer des pétitions »' },
      { s: 'Les jeunes veulent voir des résultats rapides.', ok: true, expl: '« veulent voir des résultats rapides »' },
      { s: 'Léa pense qu\'une vidéo partagée peut être un premier pas.', ok: true, expl: '« c\'est souvent la première étape »' },
    ],
    erwartung: [
      ['Einleitung: Magazinartikel über neue Formen des Engagements junger Menschen', 'Engagement ist nicht verschwunden, nur anders: Petitionen, Klimamärsche, Vereine', 'Beispiel Léa: kein Parteimitglied, konkrete Hilfe (Hausaufgabenhilfe), Aufklärung auf Instagram', 'Begründung: Misstrauen gegenüber Institutionen, konkrete Anliegen, schnelle Ergebnisse', 'Grenze: „militantisme de clic“'],
      ['Pro: Klicks erreichen viele Menschen, sensibilisieren, können erster Schritt sein (Beispiel: Fridays for Future, #MeToo)', 'Contra: bequem, keine Risiken, „gutes Gewissen“ ohne Handeln, Algorithmen/Filterblasen', 'Eigene Position mit Beispiel aus dem Unterricht (z. B. Beauvoir, Résistance: Engagement mit Risiko)', 'Nuanciertes Fazit: Online + Offline ergänzen sich']
    ],
    gespraech: [
      { q: 'Vous-même, est-ce que vous vous engagez pour une cause ?', de: 'Engagieren Sie sich selbst für etwas?',
        idees: [{ t: 'konkrete Aktivität nennen', kw: ['associat', 'benevol', 'club', 'aide', 'aider', 'manif', 'petition', 'sport', 'ecole'] }, { t: 'Begründung / Motivation', kw: ['parce que', 'car', 'important', 'injust', 'envie'] }, { t: 'Wirkung / persönlicher Gewinn', kw: ['appris', 'apprendre', 'utile', 'change', 'fier', 'experience'] }],
        modele: 'Oui, je m\'engage un peu. Je suis entraîneuse bénévole dans un club de basket pour enfants. Je le fais parce que je trouve important que tous les enfants puissent faire du sport, même si leurs parents n\'ont pas beaucoup d\'argent. En plus, j\'ai appris à prendre des responsabilités.' },
      { q: 'Pourquoi, à votre avis, les jeunes ont-ils perdu confiance dans les partis politiques ?', de: 'Warum haben junge Menschen Ihrer Meinung nach das Vertrauen in Parteien verloren?',
        idees: [{ t: 'Politik wirkt fern / abstrakt', kw: ['loin', 'eloign', 'abstrait', 'compliqu'] }, { t: 'Versprechen nicht gehalten / Skandale', kw: ['promess', 'scandal', 'mens', 'corrupt', 'decu'] }, { t: 'Langsamkeit / keine Ergebnisse', kw: ['lent', 'resultat', 'rien ne change', 'efficac'] }, { t: 'Jugend kaum vertreten', kw: ['vieux', 'age', 'represent', 'ecout'] }],
        modele: 'Je pense qu\'il y a plusieurs raisons. D\'abord, la politique semble souvent loin de leur quotidien, et beaucoup de jeunes ont l\'impression que les politiciens ne les écoutent pas. Ensuite, les décisions politiques prennent beaucoup de temps, alors que les jeunes veulent voir des résultats. Enfin, les promesses non tenues ont créé une certaine méfiance.' },
      { q: 'Est-ce qu\'il faut prendre des risques pour vraiment s\'engager ?', de: 'Muss man Risiken eingehen, um sich wirklich zu engagieren?',
        idees: [{ t: 'Beispiel mit Risiko (Résistance, Whistleblower, Beauvoir…)', kw: ['resistan', 'lanceu', 'alerte', 'beauvoir', 'prison', 'risque', 'snowden'] }, { t: 'Gegenargument: auch kleines Engagement zählt', kw: ['petit', 'quotidien', 'chacun', 'aussi', 'pas besoin'] }, { t: 'eigene Position / Abwägung', kw: ['je pense', 'a mon avis', 'selon moi', 'je trouve', 'cependant', 'pourtant'] }],
        modele: 'Pas forcément. Bien sûr, les résistants pendant la Seconde Guerre mondiale ou les lanceurs d\'alerte aujourd\'hui ont pris de grands risques, et c\'est admirable. Mais à mon avis, l\'engagement commence aussi par de petites actions au quotidien. Ce qui compte, c\'est d\'agir selon ses convictions.' }
    ]
  },
  {
    id: 't-q1-beauvoir', theme: 'q1', art: 'Portrait', titre: 'Simone de Beauvoir, une vie pour la liberté',
    intro: 'Ce portrait est paru dans une revue culturelle à l\'occasion d\'une exposition sur Simone de Beauvoir.',
    texte: `Née en 1908 à Paris dans une famille bourgeoise et catholique, Simone de Beauvoir aurait pu mener la vie traditionnelle qu'on attendait d'une jeune fille de son milieu : se marier, avoir des enfants, s'occuper de la maison. Elle a choisi une autre voie.

Brillante étudiante en philosophie, elle devient professeure, puis écrivaine. Avec Jean-Paul Sartre, elle forme un couple célèbre qui refuse le mariage et vit selon ses propres règles.

En 1949, elle publie Le Deuxième Sexe. Sa phrase « On ne naît pas femme : on le devient » fait scandale. Beauvoir y explique que les rôles des femmes ne sont pas naturels, mais imposés par la société et l'éducation. Le livre est critiqué, moqué, et même mis à l'index par l'Église catholique. Mais il est lu dans le monde entier et devient une référence pour le mouvement féministe.

Dans les années 1970, Beauvoir s'engage aux côtés des militantes qui se battent pour le droit à l'avortement. Jusqu'à sa mort, en 1986, elle restera fidèle à son idée : la liberté ne se reçoit pas, elle se conquiert.`,
    annot: [['mettre à l\'index', 'auf den Index (verbotener Bücher) setzen'], ['l\'avortement', 'die Abtreibung'], ['conquérir', 'erobern, erkämpfen']],
    consignes: [
      'Résumez les étapes de la vie de Simone de Beauvoir en montrant en quoi elle a « vécu pour une idée ».',
      'Selon vous, la phrase « On ne naît pas femme : on le devient » est-elle encore d\'actualité ? Justifiez.'
    ],
    qcm: [
      { q: 'Quelle vie attendait-on de Simone de Beauvoir ?', o: ['Une carrière de philosophe.', 'Une vie traditionnelle de mère et d\'épouse.', 'Une vie de religieuse.'], ok: 1 },
      { q: 'Quand paraît Le Deuxième Sexe ?', o: ['En 1908.', 'En 1949.', 'En 1986.'], ok: 1 },
      { q: 'Selon Beauvoir, les rôles des femmes sont…', o: ['naturels.', 'imposés par la société et l\'éducation.', 'choisis librement.'], ok: 1 },
      { q: 'Pour quoi s\'engage-t-elle dans les années 1970 ?', o: ['Pour le droit de vote des femmes.', 'Pour le droit à l\'avortement.', 'Pour le mariage religieux.'], ok: 1 },
    ],
    vf: [
      { s: 'Simone de Beauvoir a épousé Jean-Paul Sartre.', ok: false, expl: 'Le couple « refuse le mariage ».' },
      { s: 'Le livre a été bien accueilli par l\'Église catholique.', ok: false, expl: 'Il a été « mis à l\'index par l\'Église catholique ».' },
      { s: 'Le Deuxième Sexe est devenu une référence pour le féminisme.', ok: true, expl: '« devient une référence pour le mouvement féministe »' },
    ],
    erwartung: [
      ['Herkunft: bürgerlich-katholisch, traditionelle Rolle wäre vorgezeichnet', 'Bruch: Philosophiestudium, Lehrerin, Schriftstellerin, Beziehung mit Sartre ohne Ehe', '1949 „Le Deuxième Sexe“: Rollen sind gesellschaftlich gemacht → Skandal, aber Weltwirkung', '1970er: aktiver Einsatz für das Recht auf Abtreibung', 'Fazit: Leben im Einklang mit der Idee der Freiheit („la liberté se conquiert“)'],
      ['Ja: Rollenbilder in Erziehung, Werbung, Spielzeug; Lohnlücke; wenige Frauen in Führungspositionen', 'Fortschritte: Gleichstellungsgesetze, #MeToo, mehr Frauen im Studium', 'Erweiterung: Geschlechterrollen betreffen auch Männer; Debatte um Gender', 'Eigenes Urteil mit Beispiel']
    ],
    gespraech: [
      { q: 'Pouvez-vous donner un exemple de rôle que la société impose encore aujourd\'hui aux filles ou aux garçons ?', de: 'Können Sie ein Beispiel für eine Rolle nennen, die die Gesellschaft heute noch Mädchen oder Jungen aufzwingt?',
        idees: [{ t: 'konkretes Beispiel (Spielzeug, Farben, Berufe, Haushalt…)', kw: ['jouet', 'poupee', 'rose', 'bleu', 'metier', 'menage', 'maison', 'enfant', 'pleur', 'sport', 'math'] }, { t: 'Erklärung über Erziehung / Gesellschaft', kw: ['educat', 'parent', 'societe', 'publicit', 'medias', 'ecole'] }, { t: 'Folge für das Leben', kw: ['salaire', 'carriere', 'choix', 'limite', 'consequen'] }],
        modele: 'Oui, par exemple les jouets : on offre souvent des poupées aux filles et des voitures aux garçons. Dès l\'enfance, l\'éducation et la publicité montrent aux filles qu\'elles doivent s\'occuper des autres. Plus tard, cela a des conséquences sur le choix du métier : il y a encore peu de femmes ingénieures.' },
      { q: 'Simone de Beauvoir a refusé le mariage. Que pensez-vous de ce choix ?', de: 'Beauvoir hat die Ehe abgelehnt. Was halten Sie von dieser Entscheidung?',
        idees: [{ t: 'Kontext damals: Ehe = Abhängigkeit der Frau', kw: ['epoque', 'a l\'epoque', 'dependan', 'mari', 'droit', 'soumis'] }, { t: 'Ausdruck von Freiheit / Konsequenz', kw: ['liberte', 'libre', 'conviction', 'coheren', 'courag'] }, { t: 'heutige Sicht / eigene Meinung', kw: ['aujourd\'hui', 'je pense', 'a mon avis', 'personnellement', 'choix'] }],
        modele: 'Je trouve ce choix courageux et cohérent. À l\'époque, une femme mariée dépendait beaucoup de son mari. En refusant le mariage, Beauvoir est restée libre. Aujourd\'hui, la situation a changé : le mariage n\'empêche plus forcément l\'indépendance, c\'est un choix personnel.' },
      { q: 'Quelles autres personnes ont, selon vous, « vécu pour une idée » ?', de: 'Welche anderen Menschen haben Ihrer Meinung nach „für eine Idee gelebt“?',
        idees: [{ t: 'Person nennen', kw: ['moulin', 'resistan', 'mandela', 'luther king', 'greta', 'thunberg', 'sophie scholl', 'malala', 'gandhi', 'zola', 'hugo', 'veil', 'snowden'] }, { t: 'Idee / Ziel der Person', kw: ['pour', 'liberte', 'egalite', 'justice', 'droit', 'climat', 'paix'] }, { t: 'Risiko / Preis des Engagements', kw: ['prison', 'mort', 'risque', 'exil', 'sacrifi', 'critique', 'paye', 'blesse', 'danger', 'peur'] }],
        modele: 'Je pense par exemple à Sophie Scholl, qui a résisté contre le nazisme avec la Rose blanche et qui l\'a payé de sa vie. Plus récemment, Malala Yousafzai se bat pour le droit des filles à l\'éducation, même après avoir été gravement blessée. Ces personnes montrent qu\'une idée peut être plus forte que la peur.' }
    ]
  },
  // ------------------------------------------------------------------ Q2
  {
    id: 't-q2-yasmina', theme: 'q2', art: 'Témoignage', titre: '« Ici, je suis l\'Arabe. Là-bas, je suis la Française. »',
    intro: 'Dans ce témoignage recueilli par un journal régional, Yasmina, 24 ans, parle de son identité.',
    texte: `Je suis née à Vénissieux, dans la banlieue de Lyon. Mes parents sont venus d'Algérie dans les années 1990. Mon père travaillait sur les chantiers, ma mère faisait des ménages. Ils ont tout fait pour que mes frères et moi réussissions à l'école.

Pendant longtemps, j'ai eu l'impression de devoir choisir. À la maison, on parlait arabe, on mangeait couscous le vendredi, on regardait la télé algérienne. À l'école, on m'apprenait Victor Hugo et la Révolution française. Ici, pour certains, je reste « l'Arabe ». Mais quand je vais en Algérie pour les vacances, mes cousins m'appellent « la Française ».

Après mon master, j'ai envoyé plus de cinquante CV. Peu de réponses. Une amie qui s'appelle Claire, avec le même diplôme, a été invitée à trois entretiens en une semaine. Je ne peux pas le prouver, mais je suis sûre que mon nom a joué un rôle.

Aujourd'hui, je travaille dans une banque et je ne veux plus choisir. Je suis française et algérienne, lyonnaise et musulmane. Ce n'est pas un problème, c'est une richesse.`,
    annot: [['un chantier', 'eine Baustelle'], ['faire des ménages', 'putzen gehen'], ['un entretien', 'ein Vorstellungsgespräch']],
    consignes: [
      'Présentez les difficultés que Yasmina rencontre à cause de sa double appartenance.',
      'Yasmina dit : « Ce n\'est pas un problème, c\'est une richesse. » Partagez-vous ce point de vue ?'
    ],
    qcm: [
      { q: 'D\'où viennent les parents de Yasmina ?', o: ['Du Maroc.', 'D\'Algérie.', 'De Tunisie.'], ok: 1 },
      { q: 'Pourquoi Yasmina avait-elle l\'impression de devoir choisir ?', o: ['Elle vivait entre deux cultures différentes.', 'Ses parents voulaient retourner en Algérie.', 'Elle ne parlait pas français.'], ok: 0 },
      { q: 'Comment l\'appellent ses cousins en Algérie ?', o: ['« L\'Arabe ».', '« La Lyonnaise ».', '« La Française ».'], ok: 2 },
      { q: 'Que s\'est-il passé après son master ?', o: ['Elle a trouvé un travail tout de suite.', 'Elle a reçu peu de réponses à ses candidatures.', 'Elle est partie en Algérie.'], ok: 1 },
    ],
    vf: [
      { s: 'Les parents de Yasmina accordaient peu d\'importance à l\'école.', ok: false, expl: '« Ils ont tout fait pour que mes frères et moi réussissions à l\'école. »' },
      { s: 'Yasmina a la preuve qu\'elle a été discriminée.', ok: false, expl: '« Je ne peux pas le prouver »' },
      { s: 'Aujourd\'hui, Yasmina accepte ses deux identités.', ok: true, expl: '« je ne veux plus choisir »' },
    ],
    erwartung: [
      ['Einleitung: Zeugnis von Yasmina (24), Tochter algerischer Einwanderer, Banlieue von Lyon', 'Zerrissenheit zwischen zwei Kulturen: Sprache, Essen, Fernsehen zu Hause vs. Schule (Hugo, Revolution)', 'Doppelte Fremdheit: in Frankreich „die Araberin“, in Algerien „die Französin“', 'Vermutete Diskriminierung bei der Jobsuche (Vergleich mit Claire)', 'Lösung: Annahme beider Identitäten'],
      ['Pro: Mehrsprachigkeit, Offenheit, Brücke zwischen Kulturen, Vorteil im Beruf', 'Aber: Diskriminierung und Vorurteile machen die doppelte Identität oft schwer', 'Bezug: Maalouf „Les Identités meurtrières“, Debatte über Integration/Assimilation', 'Eigenes Fazit']
    ],
    gespraech: [
      { q: 'Que pourrait-on faire contre la discrimination à l\'embauche ?', de: 'Was könnte man gegen Diskriminierung bei der Einstellung tun?',
        idees: [{ t: 'anonymer Lebenslauf', kw: ['cv anonyme', 'anonym'] }, { t: 'Kontrollen / Strafen (testing)', kw: ['control', 'testing', 'sanction', 'punir', 'amende', 'loi'] }, { t: 'Sensibilisierung / Diversität in Firmen', kw: ['sensibilis', 'formation', 'diversit', 'quota', 'educat'] }],
        modele: 'On pourrait d\'abord introduire le CV anonyme, pour que les recruteurs ne voient ni le nom ni la photo. Ensuite, l\'État devrait faire plus de contrôles, par exemple avec la méthode du testing, et sanctionner les entreprises qui discriminent. Enfin, il faut sensibiliser les recruteurs à leurs propres préjugés.' },
      { q: 'Est-ce qu\'on peut se sentir chez soi dans deux pays à la fois ?', de: 'Kann man sich in zwei Ländern gleichzeitig zu Hause fühlen?',
        idees: [{ t: 'Ja: Identität ist vielfältig', kw: ['oui', 'plusieurs', 'multiple', 'richesse', 'deux', 'maalouf'] }, { t: 'Schwierigkeit: Blick der anderen', kw: ['regard', 'autres', 'etranger', 'prejuge', 'exclu'] }, { t: 'persönliches Beispiel / Beispiel aus dem Unterricht', kw: ['par exemple', 'moi', 'ami', 'famille', 'roman', 'film', 'texte'] }],
        modele: 'Oui, je pense que c\'est possible, comme le dit Amin Maalouf : l\'identité n\'est pas divisée en morceaux. Le problème, c\'est souvent le regard des autres, qui vous renvoie à une seule origine. Par exemple, une amie d\'origine turque se sent berlinoise, mais on lui demande toujours d\'où elle vient « vraiment ».' },
      { q: 'Comparez la situation en France avec celle en Allemagne.', de: 'Vergleichen Sie die Situation in Frankreich mit der in Deutschland.',
        idees: [{ t: 'Gemeinsamkeit: beide Einwanderungsländer', kw: ['les deux', 'comme', 'aussi', 'pays d\'immigration', 'pareil'] }, { t: 'Unterschied Herkunft (Maghreb/Kolonien vs. Türkei/Gastarbeiter, Syrien…)', kw: ['colon', 'algeri', 'maghreb', 'turc', 'turquie', 'syri', 'gastarbeit', 'travailleurs'] }, { t: 'Unterschied Modell (Laizität, Staatsangehörigkeit…)', kw: ['laicit', 'nationalit', 'droit du sol', 'assimil', 'modele'] }],
        modele: 'La France et l\'Allemagne sont toutes les deux des pays d\'immigration. Mais en France, beaucoup d\'immigrés viennent des anciennes colonies, comme l\'Algérie, et parlent déjà français. En Allemagne, on a fait venir des travailleurs turcs dans les années 1960, et plus récemment des réfugiés syriens. De plus, la France insiste beaucoup sur la laïcité.' }
    ]
  },
  {
    id: 't-q2-banlieue', theme: 'q2', art: 'Article de presse', titre: 'La banlieue, au-delà des clichés',
    intro: 'Un quotidien national publie un reportage sur la vie dans une cité de Seine-Saint-Denis.',
    texte: `Quand on parle de la banlieue à la télévision, ce sont souvent les mêmes images : des voitures qui brûlent, des tours grises, des jeunes qui « tiennent les murs ». À Clichy-sous-Bois, en Seine-Saint-Denis, beaucoup d'habitants en ont assez de cette image.

« Ici, il y a des problèmes, personne ne le nie », explique Moussa, 27 ans, éducateur sportif. « Le chômage est deux fois plus élevé que dans le reste du pays, les transports sont mauvais : il faut plus d'une heure pour aller à Paris, alors que c'est à quinze kilomètres. Mais il y a aussi une énergie incroyable. »

Cette énergie, on la voit dans les associations de quartier, dans l'atelier de théâtre ou dans le studio de musique où des adolescents enregistrent leurs premiers morceaux. Plusieurs jeunes de la cité ont créé leur entreprise.

Le vrai problème, selon Moussa, c'est l'isolement : « Les jeunes d'ici ne rencontrent jamais ceux du centre de Paris. Chacun reste chez soi. » Pour lui, la solution passe par l'école, les transports et la mixité sociale. « On ne demande pas la charité. On demande les mêmes chances. »`,
    annot: [['tenir les murs', 'herumhängen (an Hauswänden)'], ['nier', 'leugnen'], ['un morceau', 'ein Musikstück']],
    consignes: [
      'Présentez l\'image de la banlieue donnée par les médias et celle que donne Moussa.',
      'Moussa demande « les mêmes chances ». Que faudrait-il faire, selon vous, pour améliorer la situation dans les banlieues ?'
    ],
    qcm: [
      { q: 'Quelle image les médias donnent-ils souvent de la banlieue ?', o: ['Une image de violence et de grisaille.', 'Une image de quartiers riches.', 'Une image de villages tranquilles.'], ok: 0 },
      { q: 'Quel problème de transport Moussa mentionne-t-il ?', o: ['Il n\'y a pas de voitures.', 'Il faut plus d\'une heure pour aller à Paris.', 'Les transports sont trop chers.'], ok: 1 },
      { q: 'Où voit-on « l\'énergie » du quartier ?', o: ['Dans les centres commerciaux.', 'Dans les associations, le théâtre et la musique.', 'À la télévision.'], ok: 1 },
      { q: 'Quel est le vrai problème selon Moussa ?', o: ['La drogue.', 'L\'isolement des jeunes.', 'Le manque d\'écoles.'], ok: 1 },
    ],
    vf: [
      { s: 'Moussa affirme qu\'il n\'y a aucun problème en banlieue.', ok: false, expl: '« Ici, il y a des problèmes, personne ne le nie »' },
      { s: 'Le chômage y est deux fois plus élevé que la moyenne nationale.', ok: true, expl: '« deux fois plus élevé que dans le reste du pays »' },
      { s: 'Moussa demande de l\'aide financière pour les habitants.', ok: false, expl: '« On ne demande pas la charité. On demande les mêmes chances. »' },
    ],
    erwartung: [
      ['Einleitung: Reportage einer Tageszeitung über Clichy-sous-Bois (Seine-Saint-Denis)', 'Medienbild: brennende Autos, graue Hochhäuser, untätige Jugendliche', 'Moussa: Probleme existieren (Arbeitslosigkeit, schlechte Verkehrsanbindung)', 'Aber: Energie und Kreativität (Vereine, Theater, Musik, Firmengründungen)', 'Hauptproblem: Isolation, fehlende Begegnung → Forderung nach Chancengleichheit'],
      ['Bildung: mehr Lehrkräfte, kleinere Klassen, Förderung', 'Verkehr: bessere Anbindung (z. B. Grand Paris Express)', 'Soziale Durchmischung beim Wohnungsbau, Kampf gegen Diskriminierung', 'Medien: differenzierte Berichterstattung', 'Eigene Gewichtung begründen']
    ],
    gespraech: [
      { q: 'Pourquoi les médias montrent-ils surtout les aspects négatifs de la banlieue ?', de: 'Warum zeigen die Medien vor allem die negativen Seiten der Banlieue?',
        idees: [{ t: 'Sensationen verkaufen sich (Quote)', kw: ['audience', 'vend', 'spectacul', 'sensation', 'clic', 'choqu'] }, { t: 'Journalisten kennen die Viertel nicht', kw: ['connai', 'loin', 'exterieur', 'jamais'] }, { t: 'Folge: Vorurteile verstärkt', kw: ['prejuge', 'cliche', 'stereotyp', 'image', 'stigmat'] }],
        modele: 'D\'abord, les images spectaculaires font de l\'audience : une voiture qui brûle attire plus l\'attention qu\'un atelier de théâtre. Ensuite, beaucoup de journalistes ne vivent pas en banlieue et ne connaissent pas la réalité du quotidien. Le problème, c\'est que ces images renforcent les préjugés, par exemple chez les employeurs.' },
      { q: 'Connaissez-vous des quartiers comparables en Allemagne ou à Berlin ?', de: 'Kennen Sie vergleichbare Viertel in Deutschland oder Berlin?',
        idees: [{ t: 'Beispiel nennen', kw: ['neukolln', 'marzahn', 'gropius', 'wedding', 'hellersdorf', 'spandau', 'berlin', 'quartier'] }, { t: 'Gemeinsamkeiten', kw: ['comme', 'aussi', 'pareil', 'chomage', 'immigr', 'image', 'tour'] }, { t: 'Unterschiede', kw: ['mais', 'difference', 'contrairement', 'centre', 'transports', 'moins'] }],
        modele: 'Oui, à Berlin, on parle souvent de quartiers comme la Gropiusstadt ou Marzahn, avec de grands immeubles. Comme en banlieue, ils ont parfois une mauvaise image. Mais une différence importante, c\'est qu\'ils sont souvent mieux reliés au centre-ville par les transports, et que certains quartiers populaires, comme Neukölln, sont même au centre de la ville.' },
      { q: 'L\'école peut-elle vraiment donner « les mêmes chances » à tous ?', de: 'Kann die Schule wirklich allen „die gleichen Chancen“ geben?',
        idees: [{ t: 'Ja, Schule als Schlüssel (gratuit, républicaine)', kw: ['gratuit', 'republi', 'cle', 'diplome', 'tous', 'egalit'] }, { t: 'Aber: Herkunft entscheidet oft (Eltern, Geld, Nachhilfe)', kw: ['parent', 'origine', 'argent', 'cours particul', 'milieu', 'social'] }, { t: 'Lösungsvorschlag', kw: ['faudrait', 'il faut', 'devrait', 'plus de', 'profs', 'moyens', 'classe'] }],
        modele: 'En théorie oui, car l\'école est gratuite et la même pour tous. Mais en réalité, le milieu social joue encore un grand rôle : certains parents peuvent payer des cours particuliers, d\'autres non. Pour moi, il faudrait donner plus de moyens aux écoles des quartiers défavorisés, par exemple des classes plus petites.' }
    ]
  },
  // ------------------------------------------------------------------ Q3
  {
    id: 't-q3-afrique', theme: 'q3', art: 'Article de presse', titre: 'L\'avenir du français se joue en Afrique',
    intro: 'Dans cet article, un magazine international s\'interroge sur l\'avenir de la langue française.',
    texte: `Quelle est la plus grande ville francophone du monde ? Ce n'est pas Paris, mais Kinshasa, capitale de la République démocratique du Congo, avec plus de quinze millions d'habitants. Ce chiffre surprend souvent les Français. Pourtant, aujourd'hui déjà, la majorité des personnes qui parlent français au quotidien vivent en Afrique.

Avec la croissance démographique du continent, ce nombre pourrait encore augmenter fortement d'ici 2050. Pour beaucoup d'experts, l'avenir du français se joue donc à Abidjan, à Dakar ou à Kinshasa plutôt qu'à Paris.

Mais cette réalité est complexe. Le français est arrivé en Afrique avec la colonisation. Il reste souvent la langue de l'école, de l'administration et de la réussite sociale, alors que les enfants parlent wolof, lingala ou bambara à la maison. Beaucoup d'élèves apprennent donc à lire dans une langue qu'ils ne comprennent pas bien.

Les Africains ne se contentent pas de parler le français : ils le transforment. En Côte d'Ivoire, le nouchi mélange le français et des langues locales. Des écrivains comme l'Ivoirien Ahmadou Kourouma ont fait entrer dans leurs romans des expressions et des images venues du malinké. Le français n'appartient plus seulement à la France.`,
    annot: [['la croissance démographique', 'das Bevölkerungswachstum'], ['se jouer', 'sich entscheiden'], ['le wolof, le lingala, le bambara', 'afrikanische Sprachen (Senegal, Kongo, Mali)']],
    consignes: [
      'Résumez la situation du français en Afrique telle qu\'elle est présentée dans le texte.',
      'Le texte affirme que « le français n\'appartient plus seulement à la France ». Commentez cette affirmation.'
    ],
    qcm: [
      { q: 'Quelle est la plus grande ville francophone du monde selon le texte ?', o: ['Paris.', 'Montréal.', 'Kinshasa.'], ok: 2 },
      { q: 'Pourquoi le nombre de francophones pourrait-il augmenter ?', o: ['Grâce à la croissance démographique en Afrique.', 'Parce que les Français font plus d\'enfants.', 'Parce que l\'anglais disparaît.'], ok: 0 },
      { q: 'Quel problème scolaire le texte mentionne-t-il ?', o: ['Il n\'y a pas d\'écoles en Afrique.', 'Beaucoup d\'élèves apprennent dans une langue qu\'ils comprennent mal.', 'Les élèves refusent d\'apprendre le français.'], ok: 1 },
      { q: 'Qu\'est-ce que le nouchi ?', o: ['Un plat ivoirien.', 'Un mélange de français et de langues locales.', 'Une école de langue à Abidjan.'], ok: 1 },
    ],
    vf: [
      { s: 'La majorité des francophones vivent aujourd\'hui en Europe.', ok: false, expl: '« la majorité … vivent en Afrique »' },
      { s: 'Le français est arrivé en Afrique avec la colonisation.', ok: true, expl: '« Le français est arrivé en Afrique avec la colonisation. »' },
      { s: 'Ahmadou Kourouma a écrit dans un français « pur », sans influence africaine.', ok: false, expl: 'Il a fait entrer « des expressions et des images venues du malinké » dans ses romans.' },
    ],
    erwartung: [
      ['Einleitung: Magazinartikel über die Zukunft des Französischen', 'Fakten: Kinshasa größte frankophone Stadt, Mehrheit der Sprecher in Afrika, Wachstum bis 2050', 'Ambivalenz: koloniales Erbe, Sprache der Schule/Verwaltung/sozialen Aufstiegs', 'Problem: Kinder sprechen zu Hause andere Sprachen → Lernschwierigkeiten', 'Afrikaner verändern die Sprache (Nouchi, Literatur wie Kourouma mit Malinké-Ausdrücken)'],
      ['Zustimmung: Sprache gehört denen, die sie sprechen; Vielfalt der Varianten (Québec, Afrika, Belgien…)', 'Kulturelle Produktion: frankophone Literatur/Musik (z. B. Gaël Faye, Aya Nakamura)', 'Einschränkung: Normen werden weiterhin oft in Paris gemacht (Académie française)', 'Koloniale Vergangenheit: „butin de guerre“ (Kateb Yacine)', 'Fazit']
    ],
    gespraech: [
      { q: 'Faudrait-il enseigner dans les langues africaines plutôt qu\'en français ?', de: 'Sollte man eher in afrikanischen Sprachen unterrichten als auf Französisch?',
        idees: [{ t: 'Pro Muttersprache: Kinder verstehen besser', kw: ['comprend', 'maternel', 'mieux', 'apprendre', 'identit'] }, { t: 'Pro Französisch: internationale Sprache, Arbeit, Einheit bei vielen Sprachen', kw: ['international', 'travail', 'emploi', 'unit', 'beaucoup de langues', 'communiquer', 'universit'] }, { t: 'Kompromiss: zweisprachiger Unterricht', kw: ['bilingue', 'les deux', 'd\'abord', 'puis', 'compromis', 'combiner'] }],
        modele: 'À mon avis, la meilleure solution est un compromis. Les enfants devraient d\'abord apprendre à lire dans leur langue maternelle, parce qu\'ils comprennent mieux. Ensuite, on peut introduire le français, qui reste utile pour les études et le travail, et qui permet de communiquer dans des pays où on parle des dizaines de langues.' },
      { q: 'Pourquoi est-il intéressant pour un Allemand d\'apprendre le français aujourd\'hui ?', de: 'Warum ist es für Deutsche heute interessant, Französisch zu lernen?',
        idees: [{ t: 'Nachbarland, deutsch-französische Freundschaft, EU', kw: ['voisin', 'europ', 'amitie', 'franco-allemand', 'ue'] }, { t: 'Weltsprache / Afrika / Zukunft', kw: ['monde', 'afrique', 'million', 'avenir', 'internation'] }, { t: 'Beruf / Kultur / Reisen', kw: ['travail', 'metier', 'carriere', 'culture', 'film', 'musique', 'voyag', 'litterat'] }],
        modele: 'D\'abord, la France est notre plus grand voisin et un partenaire très important en Europe. Ensuite, le français est parlé sur cinq continents, et avec l\'Afrique, le nombre de francophones va encore augmenter. Enfin, c\'est un avantage pour trouver un travail, et cela donne accès à une culture riche : la littérature, le cinéma, la musique.' },
      { q: 'Quel souvenir de la colonisation reste-t-il dans les relations entre la France et l\'Afrique ?', de: 'Welche Spuren der Kolonisierung bleiben in den Beziehungen zwischen Frankreich und Afrika?',
        idees: [{ t: 'Sprache als Erbe', kw: ['langue', 'francais', 'heritage'] }, { t: 'Wirtschaftliche/politische Abhängigkeit, Kritik (Françafrique, Militär, Franc CFA)', kw: ['francafrique', 'cfa', 'militaire', 'armee', 'economi', 'dependan', 'influence'] }, { t: 'Erinnerung/Spannungen, Migration', kw: ['memoire', 'souvenir', 'tension', 'excuse', 'migration', 'guerre d\'algerie', 'critique'] }],
        modele: 'La colonisation a laissé la langue française, mais aussi beaucoup de tensions. Certains pays africains reprochent à la France de garder une influence politique et économique, on parle de « Françafrique ». Ces dernières années, plusieurs pays du Sahel ont demandé le départ des soldats français. La mémoire de la guerre d\'Algérie reste aussi un sujet sensible.' }
    ]
  },
  {
    id: 't-q3-quebec', theme: 'q3', art: 'Article de presse', titre: 'Au Québec, on ne « checke » pas ses « emails »',
    intro: 'Un journal français présente la politique linguistique du Québec.',
    texte: `À Montréal, on n'envoie pas d'« emails », mais des « courriels ». On ne fait pas de « shopping », on « magasine ». Et au panneau rouge, on ne lit pas « Stop », mais « Arrêt ». Pour beaucoup de Français, ces mots font sourire. Pour les Québécois, ils sont le symbole d'une lutte.

Entouré de plus de 300 millions d'anglophones en Amérique du Nord, le Québec compte environ huit millions d'habitants, dont une grande majorité de francophones. Pendant longtemps, l'anglais était la langue des affaires et de la réussite, et les francophones étaient souvent moins bien payés.

En 1977, le gouvernement adopte la Charte de la langue française, appelée « loi 101 ». Le français devient la seule langue officielle de la province. Les enfants d'immigrés doivent aller à l'école en français, et les entreprises doivent utiliser le français au travail. Un office veille au respect de la loi et propose des mots français pour remplacer les anglicismes.

Certains anglophones trouvent ces règles trop strictes. Mais pour la plupart des Québécois, la loi 101 a sauvé leur langue. Aujourd'hui, une nouvelle menace inquiète : les jeunes passent leurs soirées sur des séries et des réseaux sociaux… en anglais.`,
    annot: [['magasiner (québ.)', 'einkaufen gehen'], ['veiller à qc', 'auf etw. achten, über etw. wachen'], ['une menace', 'eine Bedrohung']],
    consignes: [
      'Expliquez pourquoi et comment le Québec protège la langue française.',
      'Faut-il, selon vous, protéger une langue par des lois ? Discutez en vous référant aussi à la situation en France ou en Allemagne.'
    ],
    qcm: [
      { q: 'Comment dit-on « email » au Québec ?', o: ['Un mail.', 'Un courriel.', 'Une lettre.'], ok: 1 },
      { q: 'Pourquoi le français est-il menacé au Québec ?', o: ['Le Québec est entouré d\'anglophones.', 'Les Québécois préfèrent l\'espagnol.', 'La France a interdit le français québécois.'], ok: 0 },
      { q: 'Que prévoit la loi 101 ?', o: ['L\'anglais devient langue officielle.', 'Le français devient la seule langue officielle.', 'Le Québec devient indépendant.'], ok: 1 },
      { q: 'Quelle nouvelle menace inquiète les Québécois ?', o: ['Les jeunes consomment beaucoup de contenus en anglais.', 'Les écoles ferment.', 'Les immigrés quittent le Québec.'], ok: 0 },
    ],
    vf: [
      { s: 'Autrefois, les francophones du Québec étaient souvent moins bien payés.', ok: true, expl: '« les francophones étaient souvent moins bien payés »' },
      { s: 'Avec la loi 101, les enfants d\'immigrés peuvent choisir une école anglaise.', ok: false, expl: 'Ils « doivent aller à l\'école en français ».' },
      { s: 'Tous les habitants du Québec approuvent la loi 101.', ok: false, expl: '« Certains anglophones trouvent ces règles trop strictes. »' },
    ],
    erwartung: [
      ['Einleitung: Zeitungsartikel über Sprachpolitik in Québec', 'Grund: Minderheit (8 Mio.) in anglophonem Umfeld (300 Mio.), Englisch war Sprache des Erfolgs', '1977 Loi 101: Französisch einzige Amtssprache, Schulpflicht auf Französisch für Einwandererkinder, Französisch im Betrieb', 'Behörde schlägt französische Ersatzwörter vor (courriel, magasiner, arrêt)', 'Kritik von Anglophonen; neue Bedrohung durch englische Medien'],
      ['Pro: Schutz von Minderheitensprachen, Identität, Kultur (Québec, Bretonisch, Sorbisch)', 'Contra: Sprache lebt und verändert sich, Zwang wirkt künstlich, Freiheit', 'Frankreich: Loi Toubon (1994), Académie française; Deutschland: keine vergleichbare Sprachpolizei, viele Anglizismen', 'Fazit: Schutz ja, aber eher durch Förderung als durch Verbote']
    ],
    gespraech: [
      { q: 'Que pensez-vous des anglicismes dans la langue allemande ?', de: 'Was halten Sie von Anglizismen im Deutschen?',
        idees: [{ t: 'Beispiele nennen', kw: ['meeting', 'handy', 'cool', 'download', 'job', 'team', 'update', 'chillen', 'exemple'] }, { t: 'normal / Sprache entwickelt sich', kw: ['normal', 'evolu', 'vivant', 'change', 'toujours'] }, { t: 'Kritik / Grenze', kw: ['trop', 'exager', 'perdre', 'comprend', 'personnes agees', 'mais'] }],
        modele: 'En allemand, on utilise énormément d\'anglicismes, comme « Meeting », « Team » ou « downloaden ». Je pense que c\'est normal, car une langue est vivante et évolue avec le monde. Mais parfois, c\'est exagéré, et certaines personnes âgées ne comprennent plus les publicités. Il ne faut pas oublier les mots allemands qui existent.' },
      { q: 'Est-ce que la langue fait partie de l\'identité d\'un peuple ?', de: 'Ist die Sprache Teil der Identität eines Volkes?',
        idees: [{ t: 'Ja: Sprache trägt Kultur, Geschichte, Denkweise', kw: ['culture', 'histoire', 'pensee', 'tradition', 'memoire', 'oui'] }, { t: 'Beispiel (Québec, Bretagne, Afrika, Sorben…)', kw: ['quebec', 'breton', 'basque', 'corse', 'sorab', 'afrique', 'suisse', 'belgique'] }, { t: 'Nuance: Identität hat viele Elemente / mehrsprachige Nationen', kw: ['mais', 'pas seulement', 'aussi', 'plusieurs langues', 'suisse', 'plurilingu'] }],
        modele: 'Oui, je pense que la langue est un élément central de l\'identité, car elle transmet une culture et une histoire. L\'exemple du Québec le montre bien : défendre le français, c\'est défendre son identité. Mais ce n\'est pas le seul élément : en Suisse, par exemple, on parle quatre langues et il y a quand même une identité commune.' },
      { q: 'Regardez-vous vous-même des séries en anglais ? Est-ce un danger pour les autres langues ?', de: 'Schauen Sie selbst Serien auf Englisch? Ist das eine Gefahr für andere Sprachen?',
        idees: [{ t: 'eigene Gewohnheit', kw: ['je regarde', 'moi', 'netflix', 'serie', 'souvent', 'parfois', 'jamais'] }, { t: 'Vorteil: Englisch lernen, Weltsprache', kw: ['apprendre', 'anglais', 'avantage', 'comprendre', 'international'] }, { t: 'Gefahr: Vorherrschaft einer Sprache, weniger Kulturproduktion', kw: ['domin', 'danger', 'disparai', 'uniform', 'diversit', 'menace'] }],
        modele: 'Oui, je regarde souvent des séries en anglais sur Netflix, c\'est un bon moyen d\'apprendre la langue. Mais je comprends l\'inquiétude des Québécois : si tout le monde ne consomme que des contenus en anglais, la diversité culturelle risque de disparaître. C\'est pourquoi il est important de soutenir aussi les films et la musique dans d\'autres langues.' }
    ]
  },
  // ------------------------------------------------------------------ Q4
  {
    id: 't-q4-teletravail', theme: 'q4', art: 'Article de presse', titre: 'Télétravail : la liberté… et la solitude',
    intro: 'Un magazine économique fait le bilan du télétravail plusieurs années après la crise du Covid.',
    texte: `Avant 2020, travailler depuis chez soi était une exception en France. Avec la crise du Covid, des millions de salariés ont découvert le télétravail du jour au lendemain. Aujourd'hui, environ un salarié sur quatre télétravaille au moins un jour par semaine, surtout les cadres.

Pour beaucoup, c'est une petite révolution. « Je gagne deux heures de transport par jour », raconte Julien, informaticien à Lille. « Je vois plus mes enfants, je suis moins stressé et, honnêtement, je travaille mieux. » Certaines entreprises y voient aussi un avantage : moins de bureaux à payer, des salariés plus motivés.

Mais le télétravail a aussi ses côtés sombres. Sarah, jeune graphiste, a commencé son premier emploi en télétravail complet. « Je ne connaissais pas mes collègues. Je n'osais pas poser de questions. Le soir, je n'arrivais plus à séparer travail et vie privée. » Les médecins constatent une hausse de l'isolement et des troubles du sommeil.

Il existe enfin une inégalité : une caissière, une infirmière ou un ouvrier ne peuvent pas travailler depuis leur canapé. Le télétravail reste un privilège.`,
    annot: [['du jour au lendemain', 'von heute auf morgen'], ['un cadre', 'eine Führungskraft, ein Angestellter in höherer Position'], ['les troubles du sommeil', 'die Schlafstörungen']],
    consignes: [
      'Présentez les avantages et les inconvénients du télétravail tels qu\'ils sont décrits dans le texte.',
      'Aimeriez-vous travailler plus tard en télétravail ? Justifiez votre réponse.'
    ],
    qcm: [
      { q: 'Qu\'est-ce qui a fait découvrir le télétravail à beaucoup de Français ?', o: ['Une nouvelle loi.', 'La crise du Covid.', 'Une grève des transports.'], ok: 1 },
      { q: 'Quel avantage Julien mentionne-t-il ?', o: ['Il gagne plus d\'argent.', 'Il gagne deux heures de transport par jour.', 'Il n\'a plus de chef.'], ok: 1 },
      { q: 'Quelle difficulté Sarah a-t-elle rencontrée ?', o: ['Elle ne connaissait pas ses collègues.', 'Son ordinateur ne marchait pas.', 'Elle devait aller au bureau tous les jours.'], ok: 0 },
      { q: 'Pourquoi le texte parle-t-il d\'un « privilège » ?', o: ['Parce que le télétravail coûte cher.', 'Parce que beaucoup de métiers ne permettent pas le télétravail.', 'Parce que seuls les chefs ont le droit de télétravailler.'], ok: 1 },
    ],
    vf: [
      { s: 'Avant 2020, le télétravail était déjà très répandu en France.', ok: false, expl: '« travailler depuis chez soi était une exception »' },
      { s: 'Les entreprises peuvent économiser de l\'argent grâce au télétravail.', ok: true, expl: '« moins de bureaux à payer »' },
      { s: 'Les médecins observent plus d\'isolement chez les télétravailleurs.', ok: true, expl: '« une hausse de l\'isolement et des troubles du sommeil »' },
    ],
    erwartung: [
      ['Einleitung: Bilanz eines Wirtschaftsmagazins, Telearbeit seit Covid verbreitet (ca. jede(r) Vierte)', 'Vorteile (Julien): Zeitgewinn, mehr Familie, weniger Stress, Produktivität; Firmen sparen Büros', 'Nachteile (Sarah): Isolation, Hemmungen, keine Trennung Arbeit/Privat; Ärzte: Schlafstörungen', 'Ungleichheit: viele Berufe ohne Homeoffice-Möglichkeit → Privileg'],
      ['Eigene Position mit Berufswunsch verknüpfen', 'Pro: Flexibilität, Umwelt (weniger Pendeln), Work-Life-Balance', 'Contra: Kontakte, Teamgeist, Lernen von Kollegen gerade beim Berufseinstieg', 'Kompromiss: hybrides Modell (2–3 Tage)']
    ],
    gespraech: [
      { q: 'Le télétravail est-il bon pour l\'environnement ?', de: 'Ist Homeoffice gut für die Umwelt?',
        idees: [{ t: 'weniger Pendeln/Verkehr/CO₂', kw: ['transport', 'voiture', 'trajet', 'co2', 'pollution', 'embouteill'] }, { t: 'Gegenargument: Heizung, Strom, größere Wohnung', kw: ['chauffage', 'electricit', 'energie', 'internet', 'logement'] }, { t: 'Abwägung', kw: ['mais', 'cependant', 'pourtant', 'globalement', 'a mon avis'] }],
        modele: 'En partie, oui. Si on ne va pas au bureau, on ne prend pas la voiture, et cela réduit la pollution et les embouteillages. Cependant, il faut aussi chauffer chaque appartement et utiliser plus d\'électricité. Globalement, je pense que le bilan est positif, surtout pour les gens qui habitent loin de leur travail.' },
      { q: 'Quel métier aimeriez-vous faire plus tard, et pourquoi ?', de: 'Welchen Beruf möchten Sie später ausüben und warum?',
        idees: [{ t: 'Beruf nennen', kw: ['devenir', 'medecin', 'ingenieur', 'professeur', 'avocat', 'journaliste', 'infirmi', 'informatic', 'architect', 'metier', 'etudier'] }, { t: 'Motivation (Sinn, Interesse, Geld…)', kw: ['parce que', 'car', 'interess', 'aider', 'sens', 'passion', 'salaire'] }, { t: 'Weg dorthin (Studium, Praktikum)', kw: ['etude', 'universit', 'stage', 'formation', 'apprentissage', 'master', 'annee'] }],
        modele: 'J\'aimerais devenir ingénieure dans le domaine des énergies renouvelables. Je m\'intéresse aux sciences, et je voudrais faire un métier qui a du sens, qui aide à lutter contre le changement climatique. Pour cela, je vais d\'abord faire des études à la TU de Berlin, et j\'espère faire un stage à l\'étranger, peut-être en France.' },
      { q: 'Comment les entreprises peuvent-elles éviter l\'isolement des salariés ?', de: 'Wie können Firmen die Isolation von Angestellten verhindern?',
        idees: [{ t: 'feste Präsenztage / hybrides Modell', kw: ['jour', 'bureau', 'hybride', 'present', 'semaine'] }, { t: 'Teamaktivitäten / Kommunikation', kw: ['equipe', 'reunion', 'evenement', 'communi', 'visio', 'contact', 'collegue'] }, { t: 'Mentoring für Neue, Recht auf Abschalten', kw: ['nouveau', 'tuteur', 'mentor', 'deconnex', 'horaire', 'soir'] }],
        modele: 'D\'abord, les entreprises peuvent proposer un modèle hybride avec deux ou trois jours obligatoires au bureau. Ensuite, il est important d\'organiser des moments d\'équipe, par exemple des déjeuners ou des sorties. Pour les nouveaux salariés comme Sarah, un tuteur serait utile. Enfin, il faut respecter le droit à la déconnexion le soir.' }
    ]
  },
  {
    id: 't-q4-ia', theme: 'q4', art: 'Article de presse', titre: 'L\'intelligence artificielle va-t-elle nous voler notre travail ?',
    intro: 'Un site d\'information pour lycéens présente le débat sur l\'intelligence artificielle et l\'emploi.',
    texte: `Écrire un article, traduire un contrat, créer une image, répondre aux clients : en quelques secondes, les programmes d'intelligence artificielle font aujourd'hui des tâches qui prenaient des heures. De quoi inquiéter beaucoup de salariés.

Les traducteurs, les comptables ou les employés des centres d'appels se sentent particulièrement menacés. Selon plusieurs études, une grande partie des métiers sera transformée par l'IA dans les prochaines années. Et pour la première fois, ce ne sont pas seulement les ouvriers qui sont concernés, mais aussi des métiers qualifiés.

Pourtant, les économistes rappellent que chaque révolution technologique a détruit des emplois… et en a créé d'autres. Personne, il y a trente ans, ne parlait de « développeur d'applications » ou de « community manager ». « L'IA ne va pas remplacer les humains, explique une chercheuse, mais elle va changer notre façon de travailler. Ceux qui sauront l'utiliser auront un avantage. »

La question décisive est donc celle de la formation. Les jeunes doivent apprendre à utiliser ces outils de façon critique, et les adultes devront se former tout au long de leur vie. Car une chose est sûre : la créativité, l'empathie et l'esprit critique resteront, pour longtemps encore, des compétences humaines.`,
    annot: [['un comptable', 'ein Buchhalter'], ['un centre d\'appels', 'ein Callcenter'], ['tout au long de la vie', 'lebenslang']],
    consignes: [
      'Présentez les craintes et les espoirs liés à l\'intelligence artificielle dans le monde du travail.',
      'L\'école vous prépare-t-elle suffisamment à un monde du travail transformé par l\'IA ? Donnez votre avis.'
    ],
    qcm: [
      { q: 'Quels métiers se sentent particulièrement menacés ?', o: ['Les traducteurs et les comptables.', 'Les boulangers et les jardiniers.', 'Les médecins et les pompiers.'], ok: 0 },
      { q: 'Qu\'est-ce qui est nouveau avec l\'IA ?', o: ['Seuls les ouvriers sont concernés.', 'Des métiers qualifiés sont aussi concernés.', 'Aucun métier n\'est concerné.'], ok: 1 },
      { q: 'Que rappellent les économistes ?', o: ['Les révolutions technologiques détruisent et créent des emplois.', 'L\'IA va être interdite.', 'Le chômage va disparaître.'], ok: 0 },
      { q: 'Quelles compétences resteront humaines selon le texte ?', o: ['Le calcul et la traduction.', 'La créativité, l\'empathie et l\'esprit critique.', 'La vitesse et la mémoire.'], ok: 1 },
    ],
    vf: [
      { s: 'Selon la chercheuse, l\'IA va remplacer complètement les humains.', ok: false, expl: '« L\'IA ne va pas remplacer les humains »' },
      { s: 'Le métier de « community manager » existait déjà il y a trente ans.', ok: false, expl: '« Personne, il y a trente ans, ne parlait de … community manager »' },
      { s: 'Le texte insiste sur l\'importance de la formation.', ok: true, expl: '« La question décisive est donc celle de la formation. »' },
    ],
    erwartung: [
      ['Einleitung: Artikel einer Infoseite für Schüler zum Thema KI und Arbeit', 'Ängste: KI erledigt Aufgaben in Sekunden; bedroht Übersetzer, Buchhalter, Callcenter; erstmals auch qualifizierte Berufe', 'Hoffnungen: Technikrevolutionen schaffen neue Berufe; KI verändert statt ersetzt; Vorteil für Kompetente', 'Schlüssel: Bildung und lebenslanges Lernen; menschliche Kompetenzen bleiben'],
      ['Schule: digitale Bildung oft lückenhaft (Ausstattung, Lehrkräfte), KI-Nutzung manchmal verboten statt gelehrt', 'Positiv: Projekte, Informatikunterricht, kritischer Umgang mit Quellen', 'Vorschläge: Medienkompetenz, kritisches Denken, Kreativität fördern', 'Eigenes Beispiel und Urteil']
    ],
    gespraech: [
      { q: 'Utilisez-vous vous-même l\'intelligence artificielle pour l\'école ?', de: 'Nutzen Sie selbst KI für die Schule?',
        idees: [{ t: 'konkrete Nutzung', kw: ['traduire', 'traduction', 'expliquer', 'reviser', 'idees', 'resum', 'devoir', 'exercice', 'chatgpt', 'oui', 'parfois'] }, { t: 'Grenzen / Fehler / kritisch prüfen', kw: ['erreur', 'faux', 'verifier', 'critique', 'attention', 'invent'] }, { t: 'Frage der Ehrlichkeit / eigenes Lernen', kw: ['tricher', 'apprendre', 'soi-meme', 'honnet', 'reflechir', 'paress'] }],
        modele: 'Oui, parfois. Je l\'utilise pour réviser, par exemple pour qu\'elle m\'explique une règle de grammaire ou pour me poser des questions avant un contrôle. Mais il faut faire attention, car l\'IA fait aussi des erreurs et invente parfois des informations. Et si on lui fait faire tous ses devoirs, on n\'apprend rien soi-même.' },
      { q: 'Quels métiers ne pourront jamais être remplacés par une machine ?', de: 'Welche Berufe können nie durch eine Maschine ersetzt werden?',
        idees: [{ t: 'Beispiele (Pflege, Erziehung, Handwerk, Kunst…)', kw: ['infirmi', 'medecin', 'professeur', 'educat', 'artiste', 'psycholog', 'artisan', 'plombier', 'aide-soignant'] }, { t: 'Begründung: Empathie, menschlicher Kontakt, Kreativität', kw: ['empathie', 'humain', 'contact', 'emotion', 'creativ', 'relation', 'confiance'] }, { t: 'Nuance: „jamais“ ist schwer vorherzusagen', kw: ['jamais', 'difficile', 'peut-etre', 'aussi', 'aider', 'mais'] }],
        modele: 'Je pense surtout aux métiers où le contact humain est essentiel, comme infirmière, éducateur ou psychologue. Une machine ne peut pas vraiment consoler un patient ou comprendre les émotions d\'un enfant. Mais « jamais », c\'est difficile à dire : l\'IA peut quand même aider ces professionnels, par exemple pour les tâches administratives.' },
      { q: 'Faut-il réglementer l\'intelligence artificielle ?', de: 'Muss man KI regulieren?',
        idees: [{ t: 'Ja: Risiken (Fake News, Datenschutz, Arbeitsplätze)', kw: ['fake', 'fausses informations', 'donnees', 'vie privee', 'danger', 'manipul', 'deepfake'] }, { t: 'Beispiel Regulierung (EU, Gesetze, Kennzeichnung)', kw: ['europ', 'loi', 'regle', 'ue', 'obliga', 'indiquer', 'transparen'] }, { t: 'Gefahr zu strenger Regeln (Innovation)', kw: ['innovation', 'progres', 'trop strict', 'concurren', 'mais', 'retard'] }],
        modele: 'Oui, je pense que c\'est nécessaire. L\'IA peut créer des fausses informations, des « deepfakes », et utiliser nos données personnelles. L\'Union européenne a d\'ailleurs adopté des règles, par exemple l\'obligation d\'indiquer quand un contenu a été créé par une IA. Mais il ne faut pas que les règles soient trop strictes, sinon l\'Europe risque de prendre du retard face aux États-Unis et à la Chine.' }
    ]
  },
];

// Visuelles Material (Diagramme). Die Zahlen sind für die Übung gerundet bzw. vereinfacht.
I.GRAFIKEN = [
  {
    id: 'g-q1-engagement', theme: 'q1', titre: 'Comment les 18–30 ans s\'engagent-ils ?',
    untertitre: 'Réponses à la question : « Au cours des douze derniers mois, avez-vous… ? » (plusieurs réponses possibles)',
    quelle: 'Übungsdaten, angelehnt an Jugendbefragungen in Frankreich; Zahlen vereinfacht',
    einheit: '%', daten: [['signé une pétition en ligne', 46], ['fait un don à une association', 34], ['fait du bénévolat', 27], ['participé à une manifestation', 17], ['milité dans un parti politique', 4]],
    consignes: ['Décrivez le graphique et dégagez-en les informations principales.', 'Comment expliquez-vous que si peu de jeunes s\'engagent dans un parti politique ?'],
    qcm: [
      { q: 'Quelle forme d\'engagement est la plus fréquente ?', o: ['Le bénévolat.', 'La pétition en ligne.', 'La manifestation.'], ok: 1 },
      { q: 'Quelle part des jeunes milite dans un parti ?', o: ['4 %.', '17 %.', '27 %.'], ok: 0 },
      { q: 'Que peut-on conclure ?', o: ['Les jeunes préfèrent les formes d\'engagement faciles et ponctuelles.', 'Les jeunes ne s\'engagent pas du tout.', 'Les partis attirent beaucoup de jeunes.'], ok: 0 },
    ],
    erwartung: [['Art des Materials, Thema, Befragte, Mehrfachnennung', 'Spitzenreiter: Online-Petition (46 %), dann Spenden (34 %), Ehrenamt (27 %)', 'Demonstration 17 %, Partei nur 4 %', 'Tendenz: je niedriger der Aufwand, desto höher die Beteiligung'], ['Misstrauen gegenüber Parteien, Politik wirkt fern', 'Langfristige Bindung vs. Wunsch nach flexiblem, konkretem Engagement', 'Bezug zum Unterricht (militantisme de clic, Beauvoir: Engagement als Lebensentscheidung)']],
    gespraech: [
      { q: 'Est-ce que ces chiffres vous surprennent ?', de: 'Überraschen Sie diese Zahlen?',
        idees: [{ t: 'Reaktion äußern', kw: ['surpri', 'etonn', 'attendu', 'logique', 'normal'] }, { t: 'Zahl aufgreifen', kw: ['pour cent', '%', '46', '34', '27', '17', '4', 'quart', 'moitie', 'tiers'] }, { t: 'Begründung', kw: ['parce que', 'car', 'puisque', 'en effet'] }],
        modele: 'Pas vraiment. Je m\'attendais à ce que la pétition en ligne soit en tête, parce que c\'est rapide et gratuit. En revanche, je suis un peu surprise que plus d\'un quart des jeunes fassent du bénévolat. Cela montre qu\'ils sont plus engagés qu\'on ne le dit.' },
      { q: 'Est-ce que le vote est une forme d\'engagement suffisante ?', de: 'Ist Wählen eine ausreichende Form des Engagements?',
        idees: [{ t: 'Bedeutung des Wählens (Demokratie, Pflicht)', kw: ['democrat', 'devoir', 'droit', 'important', 'choisir'] }, { t: 'Aber: nur alle paar Jahre / zu wenig', kw: ['tous les', 'ans', 'pas assez', 'insuffisant', 'seulement'] }, { t: 'Ergänzungen (Vereine, Demonstrationen…)', kw: ['associat', 'manif', 'benevol', 'quotidien', 'aussi'] }],
        modele: 'Voter est très important, c\'est la base de la démocratie, et beaucoup de gens se sont battus pour ce droit. Mais on ne vote que tous les quatre ou cinq ans. Pour moi, ce n\'est donc pas suffisant : on peut aussi s\'engager au quotidien, dans une association ou dans son quartier.' }
    ]
  },
  {
    id: 'g-q2-titres', theme: 'q2', titre: 'Pourquoi vient-on vivre en France ?',
    untertitre: 'Premiers titres de séjour délivrés en un an selon le motif',
    quelle: 'Übungsdaten, angelehnt an Statistiken des französischen Innenministeriums; Anteile gerundet',
    einheit: '%', daten: [['études', 31], ['famille', 28], ['raisons économiques (travail)', 18], ['raisons humanitaires (asile…)', 14], ['autres', 9]],
    consignes: ['Présentez les informations principales du graphique.', 'Ces chiffres correspondent-ils à l\'image de l\'immigration que l\'on a souvent dans les médias ? Commentez.'],
    qcm: [
      { q: 'Quel est le motif le plus fréquent ?', o: ['Le travail.', 'Les études.', 'L\'asile.'], ok: 1 },
      { q: 'Quelle part concerne les raisons humanitaires ?', o: ['14 %.', '28 %.', '31 %.'], ok: 0 },
      { q: 'Ensemble, études et famille représentent…', o: ['environ un tiers.', 'environ la moitié.', 'plus de la moitié.'], ok: 2 },
    ],
    erwartung: [['Art des Materials, Thema: erste Aufenthaltstitel nach Grund', 'Studium (31 %) und Familie (28 %) zusammen fast 60 %', 'Arbeit 18 %, humanitäre Gründe 14 %, Sonstiges 9 %'], ['Medienbild: Flucht, „illegale“ Einwanderung, Boote im Mittelmeer', 'Realität: viele Studierende und Familiennachzug, Einwanderung ist vielfältig', 'Folgerung: Vorurteile durch Zahlen relativieren; Bezug zu Texten/Zeugnissen aus dem Unterricht']],
    gespraech: [
      { q: 'Pourquoi la France attire-t-elle autant d\'étudiants étrangers ?', de: 'Warum zieht Frankreich so viele ausländische Studierende an?',
        idees: [{ t: 'Sprache / frankophone Länder', kw: ['langue', 'francophon', 'afrique', 'maghreb', 'parlent'] }, { t: 'Studiengebühren niedrig / Universitäten bekannt', kw: ['frais', 'pas cher', 'gratuit', 'universit', 'reput', 'grandes ecoles', 'qualit'] }, { t: 'Kultur / Paris / Zukunftschancen', kw: ['culture', 'paris', 'avenir', 'travail', 'diplome', 'carriere'] }],
        modele: 'D\'abord, beaucoup d\'étudiants viennent de pays francophones, par exemple du Maroc ou du Sénégal, et parlent déjà la langue. Ensuite, les universités publiques coûtent beaucoup moins cher qu\'aux États-Unis ou en Angleterre. Enfin, un diplôme français peut ouvrir des portes pour la carrière.' },
      { q: 'L\'immigration est-elle une chance pour un pays ?', de: 'Ist Einwanderung eine Chance für ein Land?',
        idees: [{ t: 'Wirtschaft / Fachkräftemangel / Demografie', kw: ['economi', 'travail', 'main-d\'oeuvre', 'manque', 'vieilliss', 'retraite', 'demograph'] }, { t: 'Kulturelle Bereicherung', kw: ['richesse', 'culture', 'cuisine', 'musique', 'diversit', 'ouvert'] }, { t: 'Herausforderungen (Integration, Wohnraum, Diskriminierung)', kw: ['defi', 'integrat', 'logement', 'difficult', 'tension', 'mais'] }],
        modele: 'Oui, je pense que c\'est une chance. Nos sociétés vieillissent et il manque déjà de la main-d\'œuvre, par exemple dans les hôpitaux. L\'immigration apporte aussi une grande richesse culturelle. Mais pour que ce soit une réussite, il faut investir dans l\'intégration : les cours de langue, le logement et la lutte contre les discriminations.' }
    ]
  },
  {
    id: 'g-q3-francophones', theme: 'q3', titre: 'Où vivent les francophones ?',
    untertitre: 'Répartition des personnes parlant français dans le monde (environ 320 millions)',
    quelle: 'Gerundet, angelehnt an Angaben der Organisation internationale de la Francophonie (2022)',
    einheit: '%', daten: [['Afrique', 62], ['Europe', 33], ['Amériques et Caraïbes', 4], ['Asie et Océanie', 1]],
    consignes: ['Décrivez le graphique et résumez ce qu\'il montre.', 'Quelles conséquences ces chiffres peuvent-ils avoir pour l\'avenir de la langue française ?'],
    qcm: [
      { q: 'Où vivent la plupart des francophones ?', o: ['En Europe.', 'En Afrique.', 'En Amérique.'], ok: 1 },
      { q: 'Quelle part des francophones vit en Europe ?', o: ['Environ un tiers.', 'Environ la moitié.', 'Environ deux tiers.'], ok: 0 },
      { q: 'Combien de personnes parlent français dans le monde selon le graphique ?', o: ['Environ 32 millions.', 'Environ 320 millions.', 'Environ 3,2 milliards.'], ok: 1 },
    ],
    erwartung: [['Art des Materials, Quelle (OIF), Thema: Verteilung der ca. 320 Mio. Frankophonen', 'Afrika: fast zwei Drittel (62 %)', 'Europa: ein Drittel (33 %)', 'Amerika (Québec, Haiti…) 4 %, Asien/Ozeanien 1 %'], ['Schwerpunkt verlagert sich nach Afrika (Bevölkerungswachstum)', 'Sprache wird afrikanischer: neue Wörter, Literatur, Musik', 'Herausforderungen: Bildung, Konkurrenz durch Englisch und lokale Sprachen', 'Bedeutung für Frankreich: Partnerschaft statt Dominanz']],
    gespraech: [
      { q: 'Quels pays francophones connaissez-vous en dehors de la France ?', de: 'Welche frankophonen Länder kennen Sie außer Frankreich?',
        idees: [{ t: 'Europa (Belgien, Schweiz, Luxemburg)', kw: ['belgique', 'suisse', 'luxembourg', 'monaco'] }, { t: 'Afrika', kw: ['senegal', 'cote d\'ivoire', 'congo', 'maroc', 'algerie', 'tunisie', 'mali', 'cameroun', 'burundi', 'rwanda', 'madagascar'] }, { t: 'Amerika / Übersee', kw: ['quebec', 'canada', 'haiti', 'martinique', 'guadeloupe', 'reunion', 'guyane'] }],
        modele: 'En Europe, il y a la Belgique, la Suisse et le Luxembourg. En Afrique, on parle français dans beaucoup de pays, par exemple au Sénégal, en Côte d\'Ivoire, au Cameroun ou au Burundi, le pays du roman Petit pays de Gaël Faye. En Amérique, il y a le Québec et Haïti.' },
      { q: 'L\'anglais va-t-il remplacer le français comme langue internationale ?', de: 'Wird Englisch das Französische als internationale Sprache ersetzen?',
        idees: [{ t: 'Englisch dominiert (Internet, Wirtschaft, Wissenschaft)', kw: ['anglais', 'domin', 'internet', 'science', 'economi', 'business'] }, { t: 'Französisch bleibt wichtig (Afrika, Diplomatie, UNO, Olympia)', kw: ['afrique', 'diplomat', 'onu', 'olymp', 'officiel', 'croissance', 'nombre'] }, { t: 'Mehrsprachigkeit statt Ersetzung', kw: ['plusieurs', 'plurilingu', 'les deux', 'cohabit', 'pas remplacer'] }],
        modele: 'Je ne pense pas. Bien sûr, l\'anglais domine sur Internet et dans les affaires. Mais le français reste une langue officielle de l\'ONU et des Jeux olympiques, et le nombre de francophones augmente grâce à l\'Afrique. À mon avis, l\'avenir est plurilingue : on aura besoin de plusieurs langues.' }
    ]
  },
  {
    id: 'g-q4-emploi', theme: 'q4', titre: 'Qu\'est-ce qui compte le plus dans un emploi ?',
    untertitre: 'Réponse principale des 18–25 ans (une seule réponse possible)',
    quelle: 'Übungsdaten, angelehnt an Umfragen zu Erwartungen junger Menschen an den Beruf; Zahlen vereinfacht',
    einheit: '%', daten: [['le salaire', 38], ['une bonne ambiance au travail', 22], ['un travail utile, qui a du sens', 18], ['l\'équilibre avec la vie privée', 16], ['les possibilités de carrière', 6]],
    consignes: ['Présentez les résultats de ce sondage.', 'Pour vous, qu\'est-ce qui est le plus important dans un emploi ? Justifiez votre choix.'],
    qcm: [
      { q: 'Quel critère arrive en première position ?', o: ['L\'ambiance.', 'Le salaire.', 'La carrière.'], ok: 1 },
      { q: 'Quel critère est le moins cité ?', o: ['Les possibilités de carrière.', 'Le sens du travail.', 'L\'équilibre avec la vie privée.'], ok: 0 },
      { q: 'Ensemble, l\'ambiance, le sens et l\'équilibre représentent…', o: ['moins que le salaire.', 'plus de la moitié des réponses.', 'exactement un tiers.'], ok: 1 },
    ],
    erwartung: [['Art: Umfrage unter 18- bis 25-Jährigen, nur eine Antwort', 'Gehalt an erster Stelle (38 %)', 'Arbeitsklima 22 %, Sinn 18 %, Work-Life-Balance 16 %', 'Karriere nur 6 %', 'Deutung: materielle Sicherheit wichtig, aber „weiche“ Faktoren zusammen > 50 %'], ['Eigene Priorität mit Begründung', 'Bezug: Sinnsuche, „grande démission“, Homeoffice-Text, Inflation/Wohnkosten', 'Nuance: Kriterien hängen von Lebenssituation ab']],
    gespraech: [
      { q: 'Pourquoi la carrière semble-t-elle si peu importante pour les jeunes ?', de: 'Warum scheint Karriere für junge Menschen so unwichtig?',
        idees: [{ t: 'Wertewandel: Freizeit, Sinn, Gesundheit (Burn-out)', kw: ['sens', 'temps libre', 'sante', 'burn', 'stress', 'valeur', 'vie privee'] }, { t: 'Unsicherheit / man wechselt öfter den Job', kw: ['change', 'precaire', 'incertain', 'avenir', 'crise', 'plusieurs emplois'] }, { t: 'Vorbild Eltern / Generationenunterschied', kw: ['parent', 'generation', 'avant', 'vu'] }],
        modele: 'Je pense que les valeurs ont changé. Beaucoup de jeunes ont vu leurs parents travailler énormément, parfois jusqu\'au burn-out, et ils ne veulent pas la même chose. De plus, avec les crises, l\'avenir semble incertain : on ne reste plus toute sa vie dans la même entreprise, alors on pense moins à la carrière à long terme.' },
      { q: 'Seriez-vous prêt(e) à gagner moins pour faire un travail qui a du sens ?', de: 'Wären Sie bereit, weniger zu verdienen, um eine sinnvolle Arbeit zu machen?',
        idees: [{ t: 'klare Position', kw: ['oui', 'non', 'pret', 'je serais', 'depend'] }, { t: 'Begründung mit Beispiel', kw: ['par exemple', 'association', 'ong', 'hopital', 'enseign', 'environnement', 'aider'] }, { t: 'Grenze: genug zum Leben (Miete etc.)', kw: ['loyer', 'vivre', 'famille', 'minimum', 'assez', 'mais', 'cher'] }],
        modele: 'Oui, jusqu\'à un certain point. Je préférerais travailler pour une ONG ou dans l\'enseignement plutôt que dans une entreprise qui ne m\'intéresse pas. Mais il faut quand même gagner assez pour payer son loyer, et à Berlin, les loyers sont devenus très chers. Le sens est important, mais la sécurité aussi.' }
    ]
  },
];
