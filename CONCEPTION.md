# Plateforme EMI cycle 4 : conception et état du chantier

Ce fichier garde les décisions prises pendant la refonte des modules, pour que le travail
ne dépende d'aucune conversation. À lire avant de toucher à un module. Dernière mise à jour :
15 novembre 2026.

## 1. Le projet

- **But.** Permettre à des élèves de 5e, 4e et 3e de se former en autonomie à l'éducation aux
  médias et à l'information. La plateforme est destinée à être vendue.
- **Contenu.** 30 modules H5P : 27 livres interactifs (9 par niveau, trois domaines) et 3 Game Maps.
- **Fil narratif.** Le journal du collège, *Le Tilleul*, et ses rédacteurs : Inès, Sami, Yanis.
- **Deux lecteurs.** `module.html` (plateforme, progression dans le navigateur) et
  `lumi/module.html` (Lümi : comptes enseignants et classes, en mode démonstration, base non branchée).
- **Référence.** La revue critique des 30 modules est un document Claude à part
  (« Plateforme EMI cycle 4 : revue critique des 30 modules »).

## 2. Les six règles de conception

Fixées par M. Pempie. Elles s'appliquent à toute activité.

0. **Des distracteurs qui ont du sens**, dont la correction détrompe. **Varier la réponse la
   plus longue** : sinon l'élève devine la bonne réponse à sa forme.
1. **Zéro faux négatif.** Accepter toutes les réponses plausibles : synonymes, fautes
   d'orthographe, mots-indices raisonnables.
2. **Les mots des élèves, pas les nôtres.** Faire relire une consigne par un élève.
3. **La question avant l'aide.** Tableau, accordéon ou carte viennent en « coup de pouce »,
   après la question. Sinon l'élève recopie au lieu de chercher.
4. **Un retour qui explique** pourquoi c'est faux, pas seulement « faux ».
5. **L'interactivité doit avoir un sens.** Un clic qui fait réfléchir vaut mieux qu'une suite
   de glisser-déposer. Varier les types dans un même livre.
6. **Une tâche finale faisable.**

Contrôle : `scripts/audit-reponses.py` du skill `h5p-lumi` doit sortir **0 ligne « LONGUE »**
sur le `content.json` d'un module. Seule exception : une série qui réutilise les mêmes étiquettes
courtes d'une question à l'autre (les quatre familles de genres, par exemple).

**Pas de mots croisés** (M. Pempie, 29 octobre 2026). Dans une Game Map, le défi final devient un
choix rapide (Single Choice Set) : une définition, trois mots. Il n'en reste plus
dans aucun module (15 novembre 2026).

## 3. Le plan d'un livre

1. **Introduction** : la situation, « À la fin de ce livre, tu sauras… », et la **promesse**
   (« Pour le prouver, tu… »).
2. **Chapitres** : un par notion. Activité d'abord, coup de pouce ensuite.
3. **« À toi »** : la tâche finale.
4. **« Tout relier »** : la carte du livre à reconstituer.
5. **« Ma trace écrite »** : dernier chapitre.

## 4. La tâche finale

**Principe (M. Pempie).** Lancer l'élève, instruit par le reste du module, sur une **tâche
complexe réalisable en autonomie**. Elle répond à la **promesse** du module et **valide que
l'élève est capable**. C'est le lieu de l'inventivité pédagogique : on ne lésine pas.

**Ce qui a été écarté**

- **Le Documentation Tool comme tâche finale** : une fiche de 6 à 13 champs, non corrigée,
  dont l'export ne sert à rien. Rappel de M. Pempie (15 novembre 2026) : **aucun Documentation
  Tool en dehors de la trace écrite**, même en attendant mieux. Quand on refond un livre, on le
  retire dans la même demande de fusion.
- **Une simple série de questions** : ce n'est pas une tâche complexe.
- **Des tampons à poser sur un document inventé** (essayé sur les 5.6 et 5.8) : jugé trop
  artificiel et trop simple.

**Varier les formes** (M. Pempie, 15 novembre 2026) : « Je suis pas pour que les tâches finales
soient très souvent des dossiers documentaires. Il faut varier. » Le dossier de vrais documents
reste une forme possible, pas la règle. D'un livre à l'autre, la tâche finale change de forme
(dossier, scénario à choix, une à composer, écriture longue, oral enregistré, plan à construire…),
et la forme retenue pour chaque livre est proposée à M. Pempie avant d'être construite.

**Une forme parmi d'autres : le dossier de vrais documents** (livre 5.6, « Le dossier du Tilleul »)

1. Une question d'actualité réelle, posée au *Tilleul*.
2. Un dossier de cinq documents **réels**, de fiabilité inégale. Pour chacun : une courte
   citation exacte, un résumé fidèle, et le lien vers la page d'origine (nouvel onglet).
   L'élève peut sortir du module.
3. Le dossier passé au crible : des affirmations à confirmer ou non en recoupant les documents.
4. Une production écrite (l'encadré du *Tilleul*), validée par critères, puis comparée à une
   réponse possible.

Modèle validé par M. Pempie le 15 novembre 2026 au matin, puis **limité le soir même** : « Tu m'as
mis des dossiers documentaires partout. […] On va faire un par un. » Un dossier ne se construit
plus que si M. Pempie l'a choisi pour ce livre. Marche à suivre dans ce cas : proposer d'abord le
sujet et les documents réels (liens ouverts, citations exactes), attendre son accord, puis construire.

**La tâche finale reprend le but du livre** (M. Pempie, 15 novembre 2026, à propos du 5.1) : « Il
faut vraiment que ça reprenne le but. Identifier comment et pourquoi je m'informe. […] C'est pas
les genres. Les genres, c'était juste pour l'aparté. » On part du titre du livre et de ses
objectifs, jamais d'un aparté ni d'un seul chapitre.

**Autre forme : le portrait** (livre 5.1, « Mon portrait d'information », choisi par M. Pempie)

1. Un cas neuf : le carnet d'une journée (le samedi de Sami), dessiné et raconté.
2. Le cas passé au crible avec les notions du livre : information cherchée ou reçue, besoin, qui
   parle et ce qu'il veut.
3. Le même travail sur soi : l'élève écrit son propre portrait, validé par critères, puis relu.

**Autre forme : le scénario à choix** (livre 5.2, « Rédacteur en chef d'un jour », choisi par M. Pempie)

1. Un événement neuf au collège (l'orage, le hall inondé), dessiné, et un rôle : diriger la
   rédaction du *Tilleul* pendant une journée.
2. Cinq décisions, chacune avec sa conséquence : quel média pour aller vite, qui part sur le
   terrain, que faire d'un chiffre qui circule, quel média pour la voix, quel média pour expliquer.
   Le scénario est un module compagnon (`5e-redacteur-en-chef-d-un-jour`), affiché sous le livre.
3. Dans le livre, le bilan de la journée : une production écrite validée par critères, puis relue.

**Contraintes à connaître**

- Mots-clés d'une production écrite : la tolérance aux fautes rapproche les mots courts
  (« peur » est reconnu dans « peux »). Préférer des expressions (« a peur », « la loi ») et
  essayer une bonne réponse d'élève et une mauvaise avant de livrer.
- La machine ne valide que ce que l'élève assemble. Une production libre se valide par
  critères (mots-clés larges, avec jokers) et par une réponse possible. Les mots-clés peuvent
  manquer une bonne réponse formulée autrement.
- Droit d'auteur : une seule courte citation exacte par document, le reste en résumé, avec le
  lien. Les textes de loi peuvent être cités en entier.
- Une page web peut changer ou disparaître : le résumé doit suffire, et une note le dit à l'élève.

## 5. La trace écrite

Décision : le **Documentation Tool sert de trace écrite**, préparée par tout le reste du module.

- Une page, **quatre phrases à terminer** (amorces), toutes obligatoires.
- Sous chaque phrase, un **coup de pouce** : où relire, ce que la phrase doit contenir, une
  phrase pour comparer. L'élève écrit d'abord, vérifie ensuite.
- Le « À retenir » quitte « Tout relier » et devient la **dernière vérification**.
- L'export ne reprend que les consignes des champs et les réponses : les amorces portent donc
  la leçon. Le titre de page est tronqué au-delà de 57 caractères : rester sous 50.
- Limite : les phrases ne sont pas corrigées par la machine, et le professeur ne reçoit pas
  la trace. À traiter dans Lümi quand la base sera branchée.

## 6. Notes techniques

- **Types acceptés dans un livre** (H5P.Column 1.18) : 34 types seulement. Les types
  « exotiques » (scénario à embranchements, onglets…) passent par un **module compagnon** :
  champ `compagnon` dans `modules.json`, affiché sous le livre.
- **`h5p-emi.css`** : retouches chargées dans le cadre H5P par les deux lecteurs (`customCss`).
- **Glisser-déposer** : `x` et `y` en pourcentage, largeur et hauteur en **em** (16 px pour
  une toile de 860 px).
- **« Trouve la zone »** : l'image s'affiche à sa taille réelle au plus. Pour une image en
  hauteur, fournir un fichier plus petit plutôt qu'une règle CSS.
- **Texte à trous** : `acceptSpellingErrors` à vrai, et variantes séparées par `/`.
- **Réponses de QCM** : écrire de vrais espaces insécables, pas `&nbsp;` (l'audit compte les caractères).
- **Production écrite (Essay)** : un mot-clé ne compte que s'il est **isolé**, entre des espaces ou
  les signes `. ? ! , ; ' "`. L'apostrophe courbe des tablettes (’) n'en fait pas partie : « l’angle »
  n'était pas reconnu pour « angle ». `redaction()` ajoute donc à chaque critère une expression
  régulière qui attrape le mot après l', d', j', qu'… ; `outils/elision.py` l'applique aux livres
  déjà construits (sans effet si on le relance). Une expression régulière écrite à la main doit elle
  aussi attraper le mot **entier** (`r[ée]cent[a-z]*`, pas `r[ée]cent`). Les productions écrites
  des livres de 3e sont écrites avec des expressions régulières de la forme `/(?:a|b|c)[a-zà-ÿœ]*/` :
  `outils/elision.py` leur ajoute l'élision facultative en tête (fait pour les neuf livres le
  15 novembre 2026).
- **Bibliothèques ajoutées** : H5P.BranchingScenario 1.8, H5P.BranchingQuestion 1.0.
- **Page embarquée par iframe** (H5P.IFrameEmbed 1.0, accepté dans un livre) : pour ce que H5P ne
  sait pas faire dans un livre, comme le test de personnalité du 4.1. La page est un fichier HTML
  autonome rangé dans `embarques/<nom>/index.html`, hors du module (un fichier .html dans
  `content/` ferait refuser le paquet .h5p). Le champ `source` porte l'**adresse complète** du site
  (`https://absconses.github.io/emi-cycle4/embarques/…`) : un chemin relatif ne marche pas, les
  lecteurs le résolvent mal. Réglages : `width` 100 %, `resizeSupported` à faux ; la page règle
  elle-même la hauteur de son cadre et prévient le livre (`H5P.instances[…].trigger('resize')`),
  ce qui n'est possible que sur le site lui-même. Ailleurs (essai en local, Lumi, Moodle), le cadre
  garde sa hauteur et la page défile à l'intérieur. Pour l'essayer en local dans les mêmes
  conditions qu'en ligne, rediriger l'adresse du site vers le serveur local (Playwright, `route`).
  Si le dépôt change de nom ou d'adresse, corriger le champ `source`.
- **Vidéo d'Arte dans un livre** : la vidéo interactive H5P ne lit que YouTube et les fichiers. Une
  vidéo d'Arte s'affiche donc par H5P.IFrameEmbed, `source` = `https://www.arte.tv/embeds/fr/<id>?autoplay=false`,
  `width` 100 %, `height` 360 px, `resizeSupported` à faux ; `h5p-emi.css` lui donne le format 16/9.
  Les questions se posent sous la vidéo. La fiche d'un programme (durée, fin des droits, intégration
  autorisée) se lit sur `https://api.arte.tv/api/player/v2/config/fr/<id>`.

## 7. Images

- **Une image = un module.** Varier aussi les sujets.
- Doublons connus au 15 novembre 2026 : le kiosque d'Athènes (4 modules), l'interview et la
  salle informatique du collège de Baozhong, le carnet aux crayons, les collégiens reporters
  d'East Joplin, l'activité de club du Tamil Nadu, et quelques images en 4e et en 3e.
  Les lister : `python scripts/registre-images.py modules` (skill `h5p-lumi`, demande de fusion n° 35).
- Le skill s'ouvre à d'autres banques que Wikimedia (même demande de fusion).
- Accès vérifié le 15 novembre 2026 depuis une session en ligne : Wikimedia Commons, **Pixabay**
  (par son API, clé dans la variable `PIXABAY` ; appeler avec `curl`, la bibliothèque Python est
  refusée) et la recherche Flickr répondent. Unsplash et Pexels demandent une clé. Openverse,
  Library of Congress, Europeana, Gallica et Légifrance refusent l'accès.
- Crédit d'une photo Pixabay : « Sujet — auteur, Pixabay (licence Pixabay) », avec le lien vers
  la page de la photo.
- Éviter les élèves reconnaissables dans un produit vendu.
- **Esquisses.** Un récit gagne à être dessiné, même à gros traits (demande de M. Pempie,
  15 novembre 2026, pour la frise « L'histoire d'une photo » du 5.9). Dessins faits maison avec
  `outils/esquisses/` (trait à main levée, 800 × 500, PNG 48 couleurs, 25 à 35 ko pièce).
  Dans une frise (Timeline), le dessin va dans `asset.media` de chaque date, sous la forme
  `data:image/png;base64,…` : ce champ n'accepte qu'une adresse, pas un fichier du module.
  `h5p-emi.css` place alors le dessin au-dessus du texte ; régler `height` à 720.
  Personnages inventés, traits simples, peu de mots dans l'image : le texte reste dans la frise.

## 8. État d'avancement (15 novembre 2026)

| Livre | QCM, aides, variété | Trace écrite | Tâche finale |
|---|---|---|---|
| 5.1 Comment et pourquoi je m'informe | fait | faite | **refaite une seconde fois, forme choisie par M. Pempie** : « Mon portrait d'information ». Le carnet du samedi de Sami (dessiné), cherchée ou reçue, quel besoin, qui veut le faire agir, puis le portrait de l'élève, validé par six critères. Le dossier sur les jouets est retiré |
| 5.2 Les médias et ceux qui font l'information | fait | faite | refaite (15 novembre, soir) : scénario « Rédacteur en chef d'un jour » (module compagnon, cinq décisions pour couvrir l'inondation du hall), puis bilan écrit validé par critères ; le dossier de l'éclipse est retiré |
| 5.3 Langages, faits et opinions | fait | faite | gardée : chronique enregistrée |
| 5.4 Choisir le bon outil | fait | faite | refaite : dossier réel « pourquoi les abeilles disparaissent-elles ? », quelle page pour quel besoin, crible, fiche de la page à citer |
| 5.5 Chercher avec méthode | fait | faite | refaite : dossier réel « écrans et sommeil des ados » (quatre documents), crible, ligne du document de collecte |
| 5.6 Évaluer une source | fait | faite | refaite : dossier de vrais documents (le modèle) |
| 5.7 Mettre en valeur une information | fait | faite | refaite : dossier de vrais documents « portable en pause », crible, brève, choix du format |
| 5.8 Publier de façon éthique | fait | faite | refaite : l'article de Yanis relu avec un dossier réel (CNIL, service-public, CLEMI), crible, mot du rédacteur en chef ; le scénario reste au chapitre 4 |
| 5.9 Mes traces, mes réactions | fait ; frise illustrée | faite | refaite : dossier réel « le courrier du Tilleul » (une photo circule sans accord), crible, réponse à Noa |
| Game Map 5e | fait | sans objet | sans objet ; le défi final est un choix rapide (les mots croisés sont retirés) |
| 4.1 Prendre du recul sur mes usages | fait (vidéo rééquilibrée ; chapitre 3 : la question avant l'écran de Swipo ; chapitre 1 : le questionnaire est remplacé par un **test de personnalité embarqué par iframe**, « Quel usager des écrans es-tu ? », demande de M. Pempie du 15/11/2026) | faite | fait : **analyse d'un épisode** (« Dopamine », épisode « Tiktok », Arte 2023, 7 min 23, lecteur d'Arte embarqué par iframe, droits jusqu'au 29/05/2027), crible de huit affirmations, question de recul sur l'épisode, puis essai « Qu'est-ce qui empêche TikTok d'être un espace informationnel satisfaisant ? » (sujet et forme donnés par M. Pempie le 15/11/2026), six critères. Remplace le dossier « TikTok, 60 minutes » et la lettre à soi-même. La lecture de la vidéo n'a pas pu être essayée (Arte bloque hors de France) |
| 4.2 Qui paie l'information | fait (vidéo rééquilibrée ; chapitre 4 : les questions avant les volets de l'ARCOM, le glisser-déposer d'ordre remplacé par deux QCM) | faite | provisoire : proposition à la rédaction pour financer le *Tilleul* papier, production écrite validée par critères ; forme définitive à proposer (varier, pas forcément un dossier) |
| 4.3 La ligne éditoriale | fait (vidéo rééquilibrée ; anatomie de la une : des retours qui expliquent ; la conférence de rédaction devient un choix de manchette ; « informer ou donner son avis » : un clic par article, le rappel de 5e en coup de pouce) | faite | provisoire : réponse à Yanis et Inès sur les deux unes, production écrite validée par critères ; forme définitive à proposer (varier, pas forcément un dossier) |
| 4.4 Chercher avec les bons outils | fait (vidéo et séries rééquilibrées ; chapitre 4 : « qu'est-ce qui ne va pas ? » avant l'explication, les ingrédients du prompt en coup de pouce, le glisser-déposer d'ordre remplacé par un QCM) | faite | provisoire : dossier de recherche de Yanis, production écrite validée par cinq critères ; forme définitive à proposer (varier, pas forcément un dossier) |
| 4.5 Organiser sa recherche | fait (vidéo et série rééquilibrées ; chapitre 2 : l'ordre des étapes, déjà demandé par la carte de « Tout relier », remplacé par un choix de mots-clés) | faite | provisoire : plan de recherche sur un **nouveau** sujet (« Nos cartables sont-ils trop lourds ? »), production écrite validée par six critères ; forme définitive à proposer (varier, pas forcément un dossier) |
| 4.6 Information ou désinformation | fait (vidéo et enquête rééquilibrées : 9 QCM) | faite | provisoire : article de vérification du *Tilleul* après l'enquête guidée, production écrite validée par cinq critères ; forme définitive à proposer (varier, pas forcément un dossier). Le cas de la rumeur (téléphone interdit « même éteint dans le sac ») est à revoir depuis « Portable en pause » : voir le dossier du 5.7 |
| 4.7 Créer un contenu original | fait (vidéo, QCM et séries rééquilibrés : 10 QCM ; chapitre 4 : la consigne ne donne plus l'ordre du plan) | faite | provisoire : l'éditorial du *Tilleul* écrit avec le dossier d'Inès, production écrite validée par cinq critères ; forme définitive à proposer (varier, pas forcément un dossier) |
| 4.8 Publier dans les règles | fait (vidéo, QCM et séries rééquilibrés : 8 QCM ; chapitres 2 et 4 : l'avis ou les cas d'abord, les règles ensuite ; chapitre 3 : la remise en ordre devient un QCM à cocher) | faite | provisoire : les quatre décisions de publication de Yanis, production écrite validée par six critères ; forme définitive à proposer (varier, pas forcément un dossier) |
| 4.9 Face aux rumeurs | fait (vidéo et diaporama rééquilibrés : 7 QCM ; chapitre 1 : la remise en ordre devient un QCM à cocher ; chapitres 3 et 4 : l'avis d'abord, la leçon ensuite) | faite | provisoire : la fiche « Face à une rumeur », production écrite validée par cinq critères ; forme définitive à proposer (varier, pas forcément un dossier) |
| Game Map 4e | fait (3 QCM rééquilibrés) | sans objet | sans objet ; le défi final est un choix rapide, un mot par livre (les mots croisés sont retirés) |
| 3.1 Repérer ce qui filtre son information | fait (vidéo rééquilibrée : 4 QCM ; chapitre 3 : la remise en ordre accepte tous les ordres plausibles) | faite | provisoire : « L'analyse de mes influences », production écrite validée par huit critères, avec un contre-fil de deux sources ; forme définitive à proposer |
| 3.2 Distinguer les acteurs de l'information et leur rôle | fait (vidéo rééquilibrée : 4 QCM ; chapitre 4 : les deux définitions passent après le tri « Critiquer ou dénigrer ? ») | faite | provisoire : « Le portrait d'Irène Frachon », production écrite validée par huit critères, sur le dossier réel de six documents déjà en place, avec un fait vérifié par l'élève ; forme définitive à proposer |
| 3.3 Comparer comment les médias traitent un fait | fait (vidéo rééquilibrée : 3 QCM) | faite | provisoire : « L'analyse comparée » (huit critères) puis « Ma capsule sourcée » (six critères), deux productions écrites sur les trois versions du chapitre 2 ; forme définitive à proposer |
| 3.4 Comprendre et comparer moteur et IA générative | fait (vidéo rééquilibrée : 4 QCM) | faite | provisoire : « Deux moteurs comparés » (six critères, devant deux vrais moteurs) puis « Mon plan de recherche et de veille » (neuf critères) ; forme définitive à proposer |
| 3.5 Mener une recherche et en faire une synthèse | fait (vidéo rééquilibrée : 6 QCM) | faite | provisoire : « Le dossier de stage de Yanis » (huit critères) puis « La candidature et les sources » (sept critères) ; forme définitive à proposer (piste : le courriel de candidature) |
| 3.6 Vérifier une image avant d'y croire | fait (vidéo rééquilibrée : 5 QCM ; série « solide ou fallacieux ? » : 3 questions) | faite | provisoire : « L'enquête sur la photo de la cour » (huit critères) puis « Mon rectificatif » (cinq critères, cinq lignes) ; forme définitive à proposer |
| 3.7 Débattre avec des sources | fait (vidéo rééquilibrée : 5 QCM ; QCM du dessin de Daumier et de la campagne) | faite | provisoire : « Ma carte et mon avis » (neuf critères, avec une source trouvée par l'élève) puis « Mon dessin et ma publication » (six critères) ; forme définitive à proposer |
| 3.8 Produire avec l'IA, en responsable | fait (vidéo rééquilibrée : 5 QCM) | faite | provisoire : « La charte IA du Tilleul », production écrite validée par huit critères ; forme définitive à proposer |
| 3.9 Construire et protéger son identité numérique | fait (vidéo rééquilibrée : 5 QCM) | faite | provisoire : « La campagne du Tilleul » (six critères) puis « Je défends ma campagne » (sept critères), après le rapport pour la CPE déjà en place ; forme définitive à proposer |
| Game Map 3e | fait (15 QCM rééquilibrés ; les deux séries à étiquettes fixes, 3.1 et 3.9, relèvent de l'exception) | sans objet | sans objet ; le défi final est un choix rapide, dix mots du cycle (les mots croisés sont retirés) |

Les neuf livres de 3e ont leur trace écrite, et plus aucun Documentation Tool hors de cette trace
(15 novembre 2026). Leur tâche finale reste **provisoire** : une ou deux productions écrites validées
par critères, reprises de l'ancien document à remplir. La forme définitive est à proposer à M. Pempie,
livre par livre, en variant les formes comme pour la 4e.

Les neuf livres de 5e ont leur tâche finale (15 novembre 2026). Les six dossiers construits ce
jour-là ont été validés par M. Pempie avant construction ; leurs documents, citations et liens
sont dans `outils/dossier.py` côté forme et dans chaque `content.json` côté fond. Chaque dossier
suit le même déroulé : lire, situer les documents (glisser-déposer `associer()`), crible de huit
affirmations (quatre vraies, quatre fausses), production courte validée par critères, relecture.
À vérifier de temps en temps : les liens (pages vivantes ; le document D du 5.4 est une page
d'accueil). Le 5.5 n'a que quatre documents : un cinquième (un vendeur de lunettes « anti-lumière
bleue ») reste à trouver.

**Révision en cours (15 novembre 2026, soir).** M. Pempie trouve qu'il y a trop de dossiers en 5e :
on reprend les tâches finales **une par une**, dans l'ordre, en lui proposant chaque fois une forme
qui reprend le but du livre. Fait : 5.1 (portrait d'information), 5.2 (scénario « Rédacteur en
chef d'un jour »). Le 5.3 garde sa chronique enregistrée, qui n'est pas un dossier. À proposer
ensuite, un par un : 5.4, 5.5, 5.6, 5.7, 5.8, 5.9.

## 9. Chantiers ouverts

- **« Et toi ? »** : 25 de ces questions donnent un point dès l'ouverture du livre, d'où un score affiché avant tout travail.
- Le score d'un module compagnon n'apparaît pas dans le tableau de l'enseignant.
- Lümi : base Supabase non branchée ; le nom « Lümi » est aussi celui d'un éditeur H5P.
- Vidéos : hébergées sur YouTube, jamais visionnées pendant la refonte (les questions gardent
  le sens des anciennes bonnes réponses).
- Aucun essai avec des élèves ; Firefox, Safari et les postes du CDI non testés.
- Demande de fusion n° 7, obsolète, toujours ouverte.
- **« Explique à Noa » (prototype, 18 décembre 2026, demande de M. Pempie)** : en fin de livre, l'élève
  explique la leçon avec ses mots à Noa, un élève de 6e joué par une IA (Mistral) qui relance sans donner
  la réponse ; grille par critères en direct, bilan imprimable. Page `embarques/5-1-explique-a-noa/`
  (mode démonstration sans IA tant que `RELAIS` est vide), relais `relais-ia/` à héberger sur Vercel
  (clé dans une variable d'environnement, mode d'emploi dans `relais-ia/LISEZMOI.md`). Intégré au livre 5.1
  le 18 décembre 2026 (demande de M. Pempie) : chapitre 8 « Explique à Noa » (IFrameEmbed, voir §6), avant
  « Ma trace écrite » (devenue chapitre 9). L'IA est Gemini (clé gratuite d'AI Studio) : l'API de Mistral
  n'est plus gratuite depuis fin novembre 2026.

## 10. Façon de travailler

- Chaque changement passe par une branche et une demande de fusion.
- Sur ce dépôt, la fusion est **automatique** après vérification dans un navigateur (décision
  du 14 novembre 2026). Sur le skill `h5p-lumi`, on ne fusionne pas sans accord.
- Après fusion, vérifier le déploiement (Actions : « pages build and deployment ») et donner
  le lien en ligne.
- Dire ce qui est vérifié et ce qui ne l'est pas.

## 11. Outils (`outils/`)

| Fichier | Rôle |
|---|---|
| `livre.py` | Fabrication : trace écrite (`ajoute_trace`), QCM, coups de pouce, séries de questions |
| `documents.py` | Document dessiné en HTML puis rendu en image, glisser-déposer sur image, production écrite validée par critères |
| `elision.py` | Ajoute aux productions écrites la variante « apostrophe courbe » de chaque mot-clé : `python3 outils/elision.py` |
| `dossier.py` | Tâche finale sur dossier réel : fiche d'un document, accordéon du dossier, glisser-déposer de mots (`associer`), textes fixes, encadré de relecture |
| `verifier-livre.py` | Ouvre un livre dans Chromium, parcourt chaque chapitre, relève les erreurs |
| `extraire.py` | Sort le contenu d'un module en texte lisible : `python3 outils/extraire.py <id>` |
| `pol2.py` | Sert les polices en local pendant les tests sans réseau |
| `esquisses/` | Dessins à main levée (rough.js) : une page HTML par série, `rendre.py` en fait des PNG |
| `exemples/` | Deux transformations déjà appliquées, à prendre comme modèles |

Pour tester : `python3 -m http.server 8766` à la racine, puis
`python3 outils/verifier-livre.py <id du module>`. Il faut Python, Playwright et Chromium.

Dans une session en ligne : `pip install playwright==<version du Playwright déjà installé>` (la
même que celle de Node, pour retrouver son Chromium), puis installer les polices avec la commande
`npm` indiquée en tête de `pol2.py` et donner leur dossier dans la variable `POLICES`. Sans les
polices, la page ne finit pas de charger.
