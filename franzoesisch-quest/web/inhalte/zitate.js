// Prüfungsteil 2: kurze, pointierte Aussage bzw. Zitat mit einem Arbeitsauftrag zum zweiten Prüfungsthema
// (AV Prüfungen, Anlage 1c, Nr. 3.1 Abs. 3). Ohne „auteur“ = pointierte Aussage, für die App formuliert.
window.I = window.I || {};

I.ZITATE = [
  // ------------------------------------------------------------------ Q1
  {
    id: 'z-q1-beauvoir', theme: 'q1', zitat: 'On ne naît pas femme : on le devient.', auteur: 'Simone de Beauvoir, Le Deuxième Sexe (1949)',
    consigne: 'Expliquez cette citation et discutez si elle est encore valable aujourd\'hui.',
    ideen: ['Bedeutung: Weiblichkeit/Rollen sind nicht biologisch, sondern durch Erziehung und Gesellschaft geprägt', 'Kontext: Frankreich 1949 – Frauenwahlrecht erst 1944, Abhängigkeit von Ehemann', 'Heute: Fortschritte (Bildung, Gesetze), aber Rollenbilder bleiben (Spielzeug, Werbung, Care-Arbeit, Lohnlücke)', 'Erweiterung: gilt auch für Männer („on ne naît pas homme“)', 'Eigene Stellungnahme'],
    gespraech: [
      { q: 'Quels progrès les femmes ont-elles faits depuis 1949 ?', de: 'Welche Fortschritte haben Frauen seit 1949 gemacht?',
        idees: [{ t: 'Rechte (Abtreibung, Arbeit ohne Erlaubnis des Mannes…)', kw: ['avortement', 'droit', 'loi', 'veil', 'contracep', 'compte bancaire', 'mari'] }, { t: 'Bildung / Beruf', kw: ['etud', 'universit', 'travail', 'metier', 'diplome', 'politique'] }, { t: 'Grenzen: noch keine echte Gleichheit', kw: ['salaire', 'encore', 'toujours', 'violence', 'inegal', 'mais'] }],
        modele: 'Il y a eu de grands progrès. En France, la loi Veil a autorisé l\'avortement en 1975, et les femmes n\'ont plus besoin de l\'autorisation de leur mari pour travailler. Aujourd\'hui, il y a plus de femmes que d\'hommes à l\'université. Mais l\'égalité n\'est pas encore atteinte : les salaires restent plus bas et les violences contre les femmes existent toujours.' },
      { q: 'Et les hommes ? Est-ce qu\'on « devient » aussi homme ?', de: 'Und die Männer? „Wird“ man auch ein Mann?',
        idees: [{ t: 'Ja: auch Männer haben Rollenzwänge', kw: ['oui', 'aussi', 'egalement', 'role', 'pression'] }, { t: 'Beispiele (stark sein, nicht weinen, Geld verdienen)', kw: ['fort', 'pleur', 'emotion', 'argent', 'sport', 'viril'] }, { t: 'Folgen (Gesundheit, Vaterrolle)', kw: ['sante', 'pere', 'enfant', 'conge', 'psych', 'consequen'] }],
        modele: 'Oui, je pense que la phrase vaut aussi pour les hommes. Dès l\'enfance, on dit aux garçons qu\'ils doivent être forts et qu\'ils ne doivent pas pleurer. Plus tard, on attend d\'eux qu\'ils gagnent de l\'argent. Ces rôles peuvent aussi être une pression, par exemple pour les pères qui voudraient prendre un congé parental.' }
    ]
  },
  {
    id: 'z-q1-camus', theme: 'q1', zitat: 'Je me révolte, donc nous sommes.', auteur: 'Albert Camus, L\'Homme révolté (1951)',
    consigne: 'Commentez cette citation en vous référant à des exemples d\'engagement que vous connaissez.',
    ideen: ['Anspielung auf Descartes „Je pense, donc je suis“: aus dem Ich wird ein Wir', 'Revolte = Nein zur Ungerechtigkeit, schafft Solidarität und Gemeinschaft', 'Beispiele: Résistance, Fridays for Future, #MeToo, Bürgerrechtsbewegung', 'Kritische Frage: Grenzen der Revolte (Gewalt, Gesetz)', 'Eigene Meinung'],
    gespraech: [
      { q: 'Pourquoi Camus écrit-il « nous sommes » et pas « je suis » ?', de: 'Warum schreibt Camus „wir sind“ und nicht „ich bin“?',
        idees: [{ t: 'Bezug zu Descartes', kw: ['descartes', 'je pense'] }, { t: 'Revolte verbindet Menschen / Solidarität', kw: ['solidar', 'ensemble', 'collectif', 'autres', 'communaut', 'nous'] }, { t: 'Revolte für andere, nicht nur für sich', kw: ['pour les autres', 'injustice', 'tous', 'humanit'] }],
        modele: 'Camus reprend la célèbre phrase de Descartes, « Je pense, donc je suis ». Mais pour lui, la révolte n\'est pas individuelle : quand on se révolte contre une injustice, on le fait au nom de tous les êtres humains. La révolte crée donc une solidarité, un « nous ».' },
      { q: 'La révolte peut-elle justifier la violence ?', de: 'Kann Revolte Gewalt rechtfertigen?',
        idees: [{ t: 'Gewaltfreiheit als Prinzip', kw: ['non-violen', 'pacifi', 'gandhi', 'luther king', 'jamais'] }, { t: 'Ausnahme: Widerstand gegen Diktatur (Résistance)', kw: ['resistan', 'dictature', 'nazi', 'occupation', 'exception', 'guerre'] }, { t: 'Demokratie: legale Mittel', kw: ['democrat', 'loi', 'vote', 'legal', 'manif'] }],
        modele: 'En démocratie, je pense que non : on a des moyens légaux comme les manifestations ou le vote, et des mouvements non violents, comme celui de Martin Luther King, ont réussi. Mais sous une dictature, la situation est différente : la Résistance contre l\'occupation nazie a parfois utilisé la violence, et aujourd\'hui on la considère comme légitime.' }
    ]
  },
  {
    id: 'z-q1-like', theme: 'q1', zitat: 'Liker une cause sur Internet, ce n\'est pas s\'engager.', auteur: '',
    consigne: 'Discutez cette affirmation.',
    ideen: ['These erklären: Klick = geringer Aufwand, kein Risiko, „gutes Gewissen“', 'Pro These: keine echte Veränderung, Algorithmen, Empörung verfliegt schnell', 'Contra: Reichweite, Mobilisierung (Arabischer Frühling, #MeToo, Klimastreiks), Spenden/Petitionen online', 'Synthese: Online als Einstieg, Offline-Handeln nötig'],
    gespraech: [
      { q: 'Pouvez-vous citer un mouvement né sur les réseaux sociaux ?', de: 'Können Sie eine Bewegung nennen, die in sozialen Netzwerken entstanden ist?',
        idees: [{ t: 'Beispiel', kw: ['metoo', 'balancetonporc', 'fridays', 'greta', 'black lives', 'gilets jaunes', 'printemps arabe', 'ice bucket'] }, { t: 'Was hat die Bewegung erreicht?', kw: ['loi', 'change', 'parler', 'conscience', 'manif', 'million', 'monde'] }, { t: 'Rolle des Netzes (schnell, weltweit)', kw: ['rapide', 'partag', 'hashtag', 'monde', 'viral'] }],
        modele: 'Oui, par exemple le mouvement #MeToo, qui s\'appelait #BalanceTonPorc en France. Grâce au hashtag, des millions de femmes ont pu raconter les violences qu\'elles avaient subies. Le mouvement s\'est répandu très vite dans le monde entier, et il a changé le débat public sur le harcèlement sexuel.' },
      { q: 'Quels sont les dangers des réseaux sociaux pour le débat démocratique ?', de: 'Welche Gefahren bergen soziale Netzwerke für die demokratische Debatte?',
        idees: [{ t: 'Fake News / Desinformation', kw: ['fake', 'fausses', 'desinform', 'rumeur', 'manipul'] }, { t: 'Filterblasen / Algorithmen', kw: ['bulle', 'algorithm', 'meme opinion', 'polaris'] }, { t: 'Hass / Belästigung', kw: ['haine', 'harcel', 'insulte', 'violence', 'anonym'] }],
        modele: 'Il y a plusieurs dangers. D\'abord, les fausses informations se répandent très vite. Ensuite, à cause des algorithmes, on ne voit souvent que des opinions qui ressemblent aux nôtres : on vit dans une bulle. Enfin, les discours de haine et le harcèlement poussent certaines personnes à ne plus participer au débat.' }
    ]
  },
  // ------------------------------------------------------------------ Q2
  {
    id: 'z-q2-maalouf', theme: 'q2', zitat: 'L\'identité ne se compartimente pas, elle ne se répartit ni par moitiés, ni par tiers, ni par plages cloisonnées.', auteur: 'Amin Maalouf, Les Identités meurtrières (1998)',
    consigne: 'Expliquez la conception de l\'identité exprimée dans cette citation et commentez-la.',
    ideen: ['Maalouf (Libanese in Frankreich): Identität ist eine Einheit aus vielen Zugehörigkeiten, nicht in Teile zerlegbar', 'Gegen die Frage „Fühlst du dich eher als … oder als …?“', 'Bezug: Zeugnisse von Jugendlichen mit Migrationshintergrund (Zerrissenheit, doppelte Fremdheit)', 'Gefahr: Reduktion auf eine Zugehörigkeit → „identités meurtrières“ (Gewalt, Ausgrenzung)', 'Eigene Stellungnahme'],
    gespraech: [
      { q: 'Pourquoi Maalouf parle-t-il d\'identités « meurtrières » ?', de: 'Warum spricht Maalouf von „mörderischen“ Identitäten?',
        idees: [{ t: 'Reduktion auf eine Zugehörigkeit', kw: ['une seule', 'reduire', 'unique', 'appartenance'] }, { t: 'führt zu Hass, Gewalt, Krieg', kw: ['guerre', 'violence', 'haine', 'tuer', 'conflit', 'liban', 'yougoslav'] }, { t: 'Gegenmodell: vielfältige Identität', kw: ['plusieurs', 'multiple', 'ouvert', 'richesse', 'tolerance'] }],
        modele: 'Pour Maalouf, l\'identité devient dangereuse quand on réduit une personne à une seule appartenance, par exemple sa religion ou son origine. Cela peut mener à la haine et à la violence, comme pendant la guerre civile au Liban, son pays d\'origine. Au contraire, accepter ses multiples appartenances rend plus tolérant.' },
      { q: 'Et vous, comment décririez-vous votre propre identité ?', de: 'Und Sie, wie würden Sie Ihre eigene Identität beschreiben?',
        idees: [{ t: 'mehrere Zugehörigkeiten nennen', kw: ['berlin', 'allemand', 'europe', 'origine', 'famille', 'langue', 'je suis'] }, { t: 'Werte / Interessen / Gruppen', kw: ['sport', 'musique', 'ami', 'valeur', 'genera', 'jeune', 'eleve'] }, { t: 'Bezug zu Maalouf', kw: ['maalouf', 'comme', 'tout a la fois', 'en meme temps', 'pas choisir'] }],
        modele: 'Comme le dit Maalouf, je ne peux pas me réduire à une seule chose. Je suis berlinoise, mais aussi européenne ; ma mère vient de Pologne, donc j\'ai des racines polonaises. Je suis aussi lycéenne, footballeuse et passionnée de musique. Toutes ces appartenances forment ensemble mon identité.' }
    ]
  },
  {
    id: 'z-q2-integration', theme: 'q2', zitat: 'L\'intégration, c\'est l\'affaire de tous, pas seulement des immigrés.', auteur: '',
    consigne: 'Discutez cette affirmation.',
    ideen: ['Erklärung: Integration als zweiseitiger Prozess (Einwanderer + Aufnahmegesellschaft)', 'Pflichten der Einwanderer: Sprache, Gesetze, Werte (z. B. Laizität)', 'Verantwortung der Gesellschaft: Chancengleichheit, Kampf gegen Diskriminierung, Begegnung (Schule, Verein, Wohnen)', 'Beispiele aus Texten (Banlieue, CV anonyme)', 'Fazit'],
    gespraech: [
      { q: 'Est-ce qu\'il faut obliger les immigrés à apprendre la langue du pays ?', de: 'Muss man Einwanderer verpflichten, die Landessprache zu lernen?',
        idees: [{ t: 'Sprache = Schlüssel zu Arbeit, Schule, Kontakt', kw: ['cle', 'travail', 'emploi', 'communiqu', 'ecole', 'indispens', 'important'] }, { t: 'Statt Zwang: kostenlose Kurse anbieten', kw: ['cours', 'gratuit', 'propos', 'aider', 'offrir', 'moyens'] }, { t: 'Herkunftssprache nicht verlieren', kw: ['langue maternelle', 'origine', 'perdre', 'garder', 'bilingue', 'richesse'] }],
        modele: 'La langue est la clé de l\'intégration : sans elle, il est très difficile de trouver un travail ou d\'aider ses enfants à l\'école. Mais plutôt que d\'obliger, l\'État devrait proposer des cours gratuits et de qualité, avec une garde d\'enfants par exemple. Et il ne faut pas oublier que la langue d\'origine est aussi une richesse.' },
      { q: 'Que pensez-vous du principe de laïcité en France ?', de: 'Was halten Sie vom Prinzip der Laizität in Frankreich?',
        idees: [{ t: 'Erklärung: Trennung Staat/Religion (1905), Neutralität', kw: ['separation', 'etat', 'religion', '1905', 'neutr'] }, { t: 'Beispiel: keine sichtbaren religiösen Zeichen in Schulen', kw: ['voile', 'ecole', 'signe', 'foulard', 'croix', 'interdi', 'abaya'] }, { t: 'Bewertung: schützt vs. schließt aus', kw: ['proteg', 'liberte', 'egalit', 'exclu', 'discrimin', 'musulman', 'je pense'] }],
        modele: 'La laïcité, c\'est la séparation de l\'État et des religions, inscrite dans la loi de 1905. Par exemple, les élèves ne peuvent pas porter de signes religieux visibles à l\'école publique. D\'un côté, elle protège la liberté de chacun et l\'égalité. De l\'autre, beaucoup de musulmanes se sentent visées par ces règles. En Allemagne, le système est différent : il y a des cours de religion à l\'école.' }
    ]
  },
  {
    id: 'z-q2-naitre', theme: 'q2', zitat: 'On ne choisit pas où l\'on naît, mais on devrait pouvoir choisir où l\'on vit.', auteur: '',
    consigne: 'Prenez position sur cette affirmation.',
    ideen: ['Erklärung: Zufall der Geburt bestimmt Chancen (Wohlstand, Sicherheit, Rechte)', 'Pro: Menschenrecht auf Mobilität, Flucht vor Krieg/Armut/Klima, Europäer reisen frei', 'Contra/Einschränkung: Staaten regeln Einwanderung, Integration braucht Ressourcen', 'Beispiele: Sans-papiers, Mittelmeer, Fachkräfteeinwanderung', 'Eigene Position'],
    gespraech: [
      { q: 'Qui sont les « sans-papiers » et pourquoi leur situation est-elle difficile ?', de: 'Wer sind die „Sans-papiers“ und warum ist ihre Lage schwierig?',
        idees: [{ t: 'Definition: ohne gültige Aufenthaltserlaubnis', kw: ['titre de sejour', 'papiers', 'illegal', 'autorisation', 'sans document'] }, { t: 'Folgen: Angst, Schwarzarbeit, Ausbeutung, kein Zugang zu Rechten', kw: ['peur', 'expuls', 'travail au noir', 'exploit', 'droit', 'logement', 'police'] }, { t: 'Debatte: Legalisierung (régularisation)', kw: ['regularis', 'legalis', 'travaill', 'metier', 'manque', 'restaurant', 'chantier'] }],
        modele: 'Les sans-papiers sont des personnes qui vivent dans un pays sans titre de séjour valable. Leur vie est très difficile : ils ont peur d\'être expulsés, ils travaillent souvent au noir et sont exploités. Pourtant, beaucoup travaillent dans des secteurs où on manque de personnel, comme la restauration ou le bâtiment. C\'est pourquoi certains demandent leur régularisation.' },
      { q: 'L\'Europe doit-elle accueillir plus de réfugiés ?', de: 'Muss Europa mehr Flüchtlinge aufnehmen?',
        idees: [{ t: 'Humanitäre Pflicht / Menschenrechte', kw: ['devoir', 'droits de l\'homme', 'humanit', 'guerre', 'mediterran', 'mort', 'asile'] }, { t: 'Solidarität zwischen EU-Ländern / Organisation', kw: ['solidar', 'pays', 'repartir', 'europ', 'ensemble', 'organis'] }, { t: 'Grenzen / Herausforderungen', kw: ['limite', 'capacit', 'logement', 'integrat', 'mais', 'difficile'] }],
        modele: 'À mon avis, l\'Europe a un devoir humanitaire : des milliers de personnes meurent chaque année en Méditerranée. Mais l\'accueil doit être mieux organisé, avec une vraie solidarité entre les pays européens, car l\'Italie ou la Grèce ne peuvent pas tout faire seules. Il faut aussi des moyens pour l\'intégration, sinon l\'accueil échoue.' }
    ]
  },
  // ------------------------------------------------------------------ Q3
  {
    id: 'z-q3-kateb', theme: 'q3', zitat: 'Le français est un butin de guerre.', auteur: 'Kateb Yacine, écrivain algérien',
    consigne: 'Expliquez cette citation et commentez-la en vous référant à l\'histoire de la francophonie.',
    ideen: ['Kateb Yacine: algerischer Schriftsteller, schrieb auf Französisch', 'Bedeutung: Französisch als Sprache der Kolonialmacht – aber erobert und für eigene Zwecke genutzt (Kritik, Literatur, Freiheit)', 'Kontext: Kolonialisierung Algeriens 1830–1962, Algerienkrieg', 'Ambivalenz: Sprache der Unterdrückung und der Befreiung', 'Heute: frankophone Autoren aus Afrika/Maghreb (Gaël Faye, Leïla Slimani, Kamel Daoud…)'],
    gespraech: [
      { q: 'Pourquoi des écrivains anciennement colonisés écrivent-ils en français ?', de: 'Warum schreiben Schriftsteller aus ehemaligen Kolonien auf Französisch?',
        idees: [{ t: 'Schulsprache / Sprache der Bildung', kw: ['ecole', 'appris', 'educat', 'enseign'] }, { t: 'Größeres Publikum, Verlage', kw: ['public', 'lecteur', 'edit', 'monde', 'internation', 'prix'] }, { t: 'Sprache „zurückerobern“ / gegen Kolonialmacht schreiben', kw: ['butin', 'arme', 'critiquer', 'denonc', 'resist', 'approprier'] }],
        modele: 'D\'abord, beaucoup d\'entre eux ont appris à écrire en français à l\'école. Ensuite, le français leur permet de toucher un public international et d\'être publiés. Enfin, comme le dit Kateb Yacine, ils s\'approprient la langue de l\'ancien colonisateur pour dénoncer la colonisation elle-même. C\'est une arme.' },
      { q: 'Connaissez-vous une œuvre francophone hors de France ?', de: 'Kennen Sie ein frankophones Werk außerhalb Frankreichs?',
        idees: [{ t: 'Werk und Autor nennen', kw: ['petit pays', 'faye', 'tout doit disparaitre', 'slimani', 'daoud', 'senghor', 'cesaire', 'stromae', 'film', 'roman', 'chanson'] }, { t: 'Inhalt kurz', kw: ['raconte', 'histoire', 'parle', 'enfant', 'guerre', 'genocide', 'burundi', 'rwanda'] }, { t: 'Bedeutung / persönliche Meinung', kw: ['montre', 'aime', 'touch', 'interess', 'important', 'emouv'] }],
        modele: 'Oui, en cours, nous avons lu Petit pays de Gaël Faye. Le narrateur, Gabriel, raconte son enfance heureuse au Burundi, puis la guerre civile et le génocide des Tutsi au Rwanda voisin. J\'ai trouvé le roman très émouvant, parce qu\'on voit la guerre à travers les yeux d\'un enfant.' }
    ]
  },
  {
    id: 'z-q3-avenir', theme: 'q3', zitat: 'Dans cinquante ans, le français sera surtout une langue africaine.', auteur: '',
    consigne: 'Discutez cette affirmation.',
    ideen: ['Demografie: schon heute Mehrheit der Sprecher in Afrika, starkes Bevölkerungswachstum', 'Aber: Französisch oft Zweitsprache, Konkurrenz durch lokale Sprachen und Englisch (z. B. Ruanda wechselte zu Englisch)', 'Folgen: neue Normen, Wörter, Kultur; Rolle Frankreichs', 'Fazit: wahrscheinlich, aber kein Automatismus – hängt von Bildung ab'],
    gespraech: [
      { q: 'Pourquoi certains pays africains se détournent-ils du français ?', de: 'Warum wenden sich manche afrikanische Länder vom Französischen ab?',
        idees: [{ t: 'Kritik an Frankreich / koloniales Erbe', kw: ['colon', 'critique', 'france', 'politique', 'militaire', 'domination'] }, { t: 'Englisch für Wirtschaft / Region', kw: ['anglais', 'economi', 'commonwealth', 'voisin', 'rwanda', 'business'] }, { t: 'Aufwertung eigener Sprachen', kw: ['langues locales', 'national', 'swahili', 'wolof', 'identit', 'propre'] }],
        modele: 'Il y a plusieurs raisons. Certains pays critiquent la politique de la France et veulent prendre leurs distances avec l\'ancienne puissance coloniale. D\'autres choisissent l\'anglais pour des raisons économiques : le Rwanda, par exemple, a remplacé le français par l\'anglais à l\'école. Enfin, beaucoup veulent valoriser leurs propres langues nationales.' },
      { q: 'Quel rôle joue l\'Organisation internationale de la Francophonie ?', de: 'Welche Rolle spielt die OIF?',
        idees: [{ t: 'Zusammenschluss von Staaten (ca. 90 Mitglieder/Beobachter)', kw: ['pays', 'etats', 'membres', 'organisation', 'sommet'] }, { t: 'Ziele: Sprache, Kultur, Bildung fördern', kw: ['langue', 'promouv', 'culture', 'educat', 'diversit'] }, { t: 'Demokratie, Frieden, Menschenrechte, Kritik', kw: ['democrat', 'paix', 'droits', 'cooper', 'critique', 'influence'] }],
        modele: 'L\'OIF réunit des dizaines d\'États et de gouvernements qui ont le français en partage. Elle veut promouvoir la langue française et la diversité culturelle, soutenir l\'éducation, mais aussi la démocratie, la paix et les droits de l\'homme. Certains critiquent pourtant le fait que la France y garde une grande influence.' }
    ]
  },
  {
    id: 'z-q3-proteger', theme: 'q3', zitat: 'Protéger une langue, c\'est protéger une culture.', auteur: '',
    consigne: 'Commentez cette affirmation en prenant des exemples du monde francophone.',
    ideen: ['Sprache trägt Weltsicht, Literatur, Lieder, Witze, Geschichte', 'Beispiele: Québec (Loi 101), Regionalsprachen in Frankreich (Bretonisch, Okzitanisch, Kreolisch), afrikanische Sprachen', 'Sprachensterben weltweit (Tausende bedrohte Sprachen)', 'Grenzen: Schutz darf nicht zu Abschottung führen; Kultur lebt auch von Austausch'],
    gespraech: [
      { q: 'Est-ce qu\'il existe des langues régionales en France ou en Allemagne ?', de: 'Gibt es Regionalsprachen in Frankreich oder Deutschland?',
        idees: [{ t: 'Frankreich: Beispiele', kw: ['breton', 'basque', 'corse', 'alsacien', 'occitan', 'catalan', 'creole', 'provencal'] }, { t: 'Deutschland: Beispiele', kw: ['sorabe', 'sorbe', 'frison', 'bas allemand', 'plattdeutsch', 'danois', 'romani', 'bavarois'] }, { t: 'Situation (bedroht, Schulen, Gesetze)', kw: ['menac', 'ecole', 'diwan', 'parlent', 'disparai', 'proteg', 'jeunes', 'peu'] }],
        modele: 'Oui, en France il y a par exemple le breton, le basque, le corse ou l\'alsacien, et le créole dans les territoires d\'outre-mer. Longtemps, ces langues ont été interdites à l\'école. En Allemagne, il y a le sorabe près de Berlin, en Lusace, ou le frison dans le nord. Beaucoup de ces langues sont menacées parce que les jeunes les parlent peu.' },
      { q: 'Faut-il parler plusieurs langues pour comprendre le monde ?', de: 'Muss man mehrere Sprachen sprechen, um die Welt zu verstehen?',
        idees: [{ t: 'Ja: andere Perspektiven, Kulturen, Denkweisen', kw: ['perspective', 'culture', 'pensee', 'comprendre', 'autres', 'ouvert'] }, { t: 'Beispiel (Reisen, Austausch, Wörter ohne Übersetzung)', kw: ['voyage', 'echange', 'mot', 'traduire', 'traduction', 'film', 'correspond'] }, { t: 'Nuance: Übersetzungen helfen auch', kw: ['traduction', 'mais', 'pas forcement', 'aussi', 'ia'] }],
        modele: 'Je pense que cela aide beaucoup. Chaque langue a des mots qui n\'existent pas dans les autres et une façon particulière de voir le monde. Quand j\'ai fait un échange à Lyon, j\'ai compris des choses sur la France que je n\'avais pas lues dans les livres. Bien sûr, les traductions sont utiles, mais elles ne remplacent pas l\'expérience directe.' }
    ]
  },
  // ------------------------------------------------------------------ Q4
  {
    id: 'z-q4-sante', theme: 'q4', zitat: 'Le travail, c\'est la santé.', auteur: 'Dicton populaire (repris par Henri Salvador dans une chanson de 1965)',
    consigne: 'Commentez ce dicton en vous référant au monde du travail d\'aujourd\'hui.',
    ideen: ['Positive Seite: Struktur, soziale Kontakte, Anerkennung, Unabhängigkeit; Arbeitslosigkeit macht krank', 'Negative Seite: Stress, Burn-out, körperlich harte Berufe, Unfälle', 'Ironie: Salvador ergänzt „rien faire, c\'est la conserver“', 'Heute: Debatten um Work-Life-Balance, 4-Tage-Woche, Rente', 'Eigenes Urteil: hängt von den Arbeitsbedingungen ab'],
    gespraech: [
      { q: 'Que pensez-vous de la semaine de quatre jours ?', de: 'Was halten Sie von der Vier-Tage-Woche?',
        idees: [{ t: 'Vorteile (Erholung, Motivation, Familie)', kw: ['repos', 'motiv', 'famille', 'temps libre', 'productiv', 'sante', 'stress'] }, { t: 'Nachteile (nicht in allen Berufen, Kosten, längere Tage)', kw: ['hopital', 'tous les metiers', 'cout', 'journee', 'longue', 'difficile', 'organis'] }, { t: 'Eigene Meinung / Beispiel', kw: ['je pense', 'a mon avis', 'essai', 'exemple', 'entreprise', 'pays'] }],
        modele: 'Je trouve l\'idée intéressante. Plusieurs essais ont montré que les salariés sont moins stressés et plus motivés, et qu\'ils travaillent parfois de manière plus efficace. Mais ce n\'est pas possible dans tous les métiers : dans un hôpital, il faut du personnel tous les jours. Il faudrait donc des solutions adaptées à chaque secteur.' },
      { q: 'Le chômage a-t-il des conséquences sur la santé ?', de: 'Hat Arbeitslosigkeit Folgen für die Gesundheit?',
        idees: [{ t: 'Psychische Folgen (Selbstwert, Depression, Scham)', kw: ['confiance', 'depress', 'honte', 'inutile', 'moral', 'psych'] }, { t: 'Soziale Folgen (Isolation, Geldsorgen)', kw: ['isol', 'argent', 'pauvr', 'contacts', 'seul'] }, { t: 'Bezug zum Dicton', kw: ['dicton', 'sante', 'donc', 'ainsi', 'raison'] }],
        modele: 'Oui, souvent. Quand on perd son emploi, on perd aussi des contacts sociaux et une partie de sa confiance en soi. Beaucoup de chômeurs se sentent inutiles, et certains tombent en dépression. En plus, les soucis d\'argent créent du stress. Dans ce sens, le dicton a une part de vérité.' }
    ]
  },
  {
    id: 'z-q4-ia', theme: 'q4', zitat: 'L\'IA ne remplacera pas les humains, mais les humains qui utilisent l\'IA remplaceront ceux qui ne l\'utilisent pas.', auteur: '',
    consigne: 'Discutez cette affirmation.',
    ideen: ['Erklärung: KI als Werkzeug; Konkurrenz entsteht zwischen Menschen mit und ohne KI-Kompetenz', 'Pro: Produktivität, neue Aufgaben, Beispiele (Übersetzung, Programmierung, Medizin)', 'Contra: Manche Jobs fallen wirklich weg (Callcenter); Ungleichheit (Zugang, Alter, Bildung)', 'Konsequenz: Bildung, Weiterbildung, kritischer Umgang', 'Fazit'],
    gespraech: [
      { q: 'Qui risque d\'être perdant dans cette transformation ?', de: 'Wer könnte bei diesem Wandel verlieren?',
        idees: [{ t: 'ältere Beschäftigte / wenig Qualifizierte', kw: ['age', 'vieux', 'senior', 'peu qualifi', 'sans diplome', 'formation'] }, { t: 'Berufe mit Routineaufgaben', kw: ['routine', 'repetit', 'traduct', 'comptab', 'centre d\'appel', 'administratif', 'caissi'] }, { t: 'Lösung: Weiterbildung, soziale Absicherung', kw: ['former', 'formation', 'aider', 'etat', 'protection', 'accompagn'] }],
        modele: 'Ceux qui risquent d\'être perdants, ce sont surtout les personnes dont le travail est répétitif, par exemple dans l\'administration ou les centres d\'appels, et les salariés plus âgés qui n\'ont pas appris à utiliser ces outils. C\'est pourquoi l\'État et les entreprises doivent proposer des formations, pour que personne ne reste en dehors.' },
      { q: 'Faut-il apprendre à utiliser l\'IA à l\'école ?', de: 'Sollte man an der Schule lernen, KI zu nutzen?',
        idees: [{ t: 'Ja: Kompetenz für Zukunft/Beruf', kw: ['oui', 'avenir', 'metier', 'travail', 'competence', 'utile'] }, { t: 'Kritisch: Fehler, Quellen, Datenschutz', kw: ['critique', 'erreur', 'verifier', 'source', 'donnees', 'danger'] }, { t: 'Grenze: Grundlagen selbst lernen', kw: ['base', 'soi-meme', 'reflechir', 'ecrire', 'paress', 'mais'] }],
        modele: 'Oui, absolument. Ces outils feront partie de notre vie professionnelle, donc l\'école doit nous apprendre à les utiliser de façon critique : vérifier les sources, reconnaître les erreurs, protéger ses données. Mais il faut quand même apprendre les bases soi-même, comme écrire un texte ou réfléchir, sinon on devient dépendant.' }
    ]
  },
  {
    id: 'z-q4-vivre', theme: 'q4', zitat: 'Il faut travailler pour vivre, et non vivre pour travailler.', auteur: '',
    consigne: 'Prenez position sur cette affirmation.',
    ideen: ['Erklärung: Arbeit als Mittel (Geld, Sicherheit), nicht als Lebensinhalt', 'Pro: Gesundheit, Familie, Freizeit, Burn-out vermeiden, neue Werte junger Menschen', 'Contra: Arbeit kann Leidenschaft, Selbstverwirklichung, Sinn sein (Künstler, Ärzte, Gründer)', 'Bezug: Umfrage zu Erwartungen, Homeoffice, Sinnsuche', 'Persönliches Fazit'],
    gespraech: [
      { q: 'Le travail peut-il aussi être une passion ?', de: 'Kann Arbeit auch eine Leidenschaft sein?',
        idees: [{ t: 'Ja, Beispiele (Künstler, Sportler, Ärzte…)', kw: ['artiste', 'musicien', 'medecin', 'sport', 'passion', 'cuisin', 'chercheu', 'exemple'] }, { t: 'Selbstverwirklichung / Sinn', kw: ['epanou', 'sens', 'plaisir', 'realis', 'aimer'] }, { t: 'Risiko: Selbstausbeutung', kw: ['trop', 'burn', 'limite', 'risque', 'oublier', 'mais'] }],
        modele: 'Oui, bien sûr. Pour certaines personnes, comme les artistes, les chercheurs ou certains médecins, le travail est une passion et une façon de s\'épanouir. Mais il y a un risque : quand on aime trop son travail, on oublie parfois de se reposer, et on peut finir en burn-out.' },
      { q: 'Comment imaginez-vous votre vie dans quinze ans ?', de: 'Wie stellen Sie sich Ihr Leben in 15 Jahren vor?',
        idees: [{ t: 'Beruf (Futur / Konditional)', kw: ['travaillerai', 'serai', 'aimerais', 'voudrais', 'metier', 'profession', 'je vais'] }, { t: 'Privatleben (Wohnort, Familie)', kw: ['famille', 'enfant', 'habiter', 'habiterai', 'ville', 'pays', 'maison', 'appartement'] }, { t: 'Werte / Balance', kw: ['equilibre', 'temps', 'heureu', 'important', 'libre', 'sens'] }],
        modele: 'Dans quinze ans, j\'aurai trente-trois ans. J\'espère que je travaillerai comme architecte, peut-être à temps partiel, pour avoir du temps pour ma famille. J\'aimerais habiter à Berlin ou dans une ville en France. Ce qui sera le plus important pour moi, c\'est l\'équilibre entre le travail et la vie privée.' }
    ]
  },
];
