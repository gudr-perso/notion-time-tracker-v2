# CAP Temps - Notion Time Tracker — État du projet & comment continuer

> Point de reprise. Lis ce fichier en premier quand tu rouvres le projet.
> Dernière mise à jour : 2026-12-20.

**Version courante : `5.8.2`** — source de vérité = `manifest.json` (reflet ici, historique dans `docs/VERSIONS.md`).

---

## Où on en est

Extension **Chrome/Edge (Manifest V3)** de suivi du temps de travail, écrivant chaque session dans **Notion**.
JS vanilla + modules ES natifs, **zéro build**, **zéro dépendance runtime**. Recodage propre de la v1.

L'**itération 1** (Config + onglet Timer + service worker + thème + socle testé) est **livrée et poussée en v5.0.0**.
L'onglet **Stats** est **livré en v5.2.0**.

| Brique | État |
|---|---|
| **Config** (page en onglet, mapping des 2 bases, préférences, favoris) | ✅ v5.0.0 |
| **Onglet Timer** (start/pause/stop, stop-at, saisie manuelle, congés, favoris, récents) | ✅ |
| **Service worker** (badge + notifications via `chrome.alarms`) | ✅ |
| **Thème clair / sombre** (bascule persistée) | ✅ |
| **Socle `core/` testé** (`time`, `mapping`, `notion-api`, `storage`, `stats`, `schedule`, `fav-presets`, `fav-icons`, `schema-injection`, `config-io`, `tasks-query`, `changelog`, `stats-cache`) + garde CSS `[hidden]` | ✅ **207 tests verts** |
| **Onglet Stats** | ✅ v5.2.0 |
| **Favoris : couleur + picto** | ✅ v5.3.0 |
| **Export / import de la config** | ✅ v5.4.0 |
| **Filtre d'état : cases à cocher + erreurs Notion visibles** | ✅ v5.5.0 |
| **Saisie manuelle sur fond marine + liseré cyan** | ✅ v5.5.1 |
| **Stats Mois : plus de scrollbar horizontale (rythme quotidien)** | ✅ v5.5.3 |
| **Fond des cartes factorisé en variable `--card-bg` (doublon supprimé)** | ✅ v5.5.4 |
| **Stats : jour mixte travail+congés (barres empilées) + congés comptés en heures** | ✅ v5.5.5 |
| **Stats : objectif dérivé d'un planning hebdo + congés en jours + repère de cible par barre** | ✅ v5.6.0 |
| **Congés : saisie en demi-journées (plage + détailler, 1 ligne/demi-journée)** | ✅ v5.7.0 |
| **Scrollbar bleue thème navy (dérivée de `--cyan`, clair + sombre)** | ✅ v5.7.3 |
| **Popup à hauteur figée + `<main>` défilant (contenu toujours atteignable)** | ✅ v5.7.4 |
| **Saisie manuelle : la date de fin suit le jour de la date de début** | ✅ v5.7.5 |
| **Sessions récentes : commentaire affiché (italique, ligne d'horaire)** | ✅ v5.7.6 |
| **Saisie manuelle enchaînée : le début repart de la fin enregistrée** | ✅ v5.7.7 |
| **Config en 2 onglets + onglet « Mises à jour » (10 dernières versions, pastille)** | ✅ v5.8.0 |
| **Stats rafraîchissables : bouton ↻, cache à péremption, invalidation à l'écriture** | ✅ v5.8.1 |
| **Sécurité : planning importé validé + échappé ; garde globale `[hidden]` testée** | ✅ v5.8.2 |

**Tests** : `npm test` → `207 passed (13 files)`.

## Features / demandes — suivi

### ✅ Faites (outillage, hors release — 2026-12-20)
- **Dépendances de dev à jour** : `npm audit fix` (6 vulnérabilités dont 1 critique sur `vite`, toutes dans la
  chaîne de test, aucune dans l'extension livrée) + **Vitest 4.1.10 → 5.1.2** (vite 8.4.4). `npm audit` →
  0 vulnérabilité. Aucune adaptation de `vitest.config.js` nécessaire : **207 tests verts**. Pas de bump de
  version (rien ne change dans le paquet distribué).

### ✅ Faites (v5.8.2)
- **Sécurité — planning importé** (point ouvert [Bas] de `docs/SECURITY.md`, fermé) : `renderSchedule`
  échappe désormais les horaires (`esc()`), et `parseImport` les valide via le nouveau `sanitizeSchedule`
  (`core/schedule.js`, `HH:MM` strict, sinon `null`). +8 tests.
- **Garde globale contre le piège `[hidden]`** (idée tranchée le 2026-12-20 : oui) : règle
  `[hidden] { display:none !important; }` en tête de `popup.css` et `config.css`, exigée par le test statique
  `test/css-hidden.test.js` (+3 tests). Couvre d'un coup les ~26 classes « dormantes ». Cf. `docs/EVENEMENTS.md`.
- **Décisions du 2026-12-20** : favoris soumis au commentaire obligatoire comme le reste (un favori sert à ne
  pas chercher la tâche, pas à se passer du commentaire) ; plugin `security-guidance` **abandonné** (doublon
  avec S&R de CAP⁴), retiré de `.claude/settings.json` ; historique git public avec noms de projets internes :
  **risque accepté** ; bug « session restaurée sans `[projet]` » et étude Lucca laissés en l'état.

### ✅ Faites (v5.8.1)
- **Stats figées : le cache de période avait une seule sortie** — une session enregistrée pendant que le
  popup restait ouvert n'apparaissait pas dans l'onglet Stats, et reculer d'un jour pour revenir ne
  changeait rien (`‹ ›` et Jour/Semaine/Mois passent par le cache). `invalidateStats()` n'était appelée
  qu'au **clic sur l'onglet**. Trois sorties désormais : **péremption** 60 s (nouveau module pur
  `core/stats-cache.js`, horloge injectable), **bouton ↻** dans la barre de période, et **invalidation
  après chaque écriture** de session, branchée sur `helpers.reloadRecent` via
  `initTimer(config, { onSessionsReloaded })`. +10 tests (196 verts).
  Diagnostic — et surtout les trois pistes **écartées** — dans `docs/EVENEMENTS.md` (2026-12-11).

### ✅ Faites (v5.8.0)
- **Onglet « Mises à jour » dans la config** — la page passe en deux onglets (« Paramètres » /
  « Mises à jour »). Le second liste les **10 dernières versions** avec résumé et puces
  Ajouté / Modifié / Corrigé ; la version installée porte la mention « Installée ». Une **pastille**
  signale une version non lue et s'efface à la visite de l'onglet (`versionVue` en
  `chrome.storage.local`). Contenu **rédigé pour l'utilisateur final** dans le nouveau module pur
  `core/changelog.js` — duplication assumée avec `VERSIONS.md`, deux lecteurs différents.
  Un test lie la tête de `CHANGELOG` à `manifest.json` : **oublier l'entrée lors d'un bump fait
  rougir la suite**. Repris de `gmail-notion-extension-v2`.

### ✅ Faites (v5.7.7)
- **Saisie manuelle enchaînée** — après un enregistrement, **Début** reprend la **fin** de la ligne créée
  et **Fin** se pose une heure plus tard, au lieu de revenir à « il y a 1 h → maintenant ». Permet de
  rattraper plusieurs créneaux d'affilée sans retaper la date. Uniquement en saisie manuelle ; les congés
  (plage avec planning) gardent le préremplissage habituel. `core/time.js` (`manualRangeAfter`) +
  `timer-manual.js` (`prefillManual(chainFrom)`), +4 tests.

### ✅ Faites (v5.7.6)
- **Sessions récentes : commentaire affiché** — le commentaire de fin de session, déjà écrit dans
  Notion mais jamais relu par le popup, s'affiche désormais en italique sur la ligne d'horaire,
  tronqué à 70 caractères. `core/mapping.js` (`sessionFromPage`) + `timer-recent.js` + `popup.css`.

### ✅ Faites (v5.7.5)
- **Saisie manuelle : la date de fin suit le jour de la date de début** — en rattrapant une saisie d'un autre
  jour (début `23/07` → `22/07`), le **jour** de la fin est reporté automatiquement (heure de fin conservée). Une
  fin volontairement posée un autre jour (à cheval sur minuit) reste respectée. Correction d'un bug de la 1ʳᵉ
  version (report actif seulement au 1ᵉʳ changement : `23→22→21` restait bloqué sur `22`) : logique **sans
  historique** et idempotente. `core/time.js` + `timer-manual.js`. Diagnostic : `docs/EVENEMENTS.md`.

### ✅ Faites (v5.7.4)
- **Popup : contenu coupé/inatteignable corrigé** — la fenêtre défilait au niveau du document, dont la hauteur
  dépendait du contenu Notion async ; Chrome figeait la fenêtre trop court selon le timing → bas inaccessible sans
  recharger l'extension. Popup à **hauteur figée (600 px)**, en-tête/onglets figés, `<main>` = unique zone de
  défilement (barre bleue). `popup.css` seul. Diagnostic : `docs/EVENEMENTS.md`.

### ✅ Faites (v5.7.3)
- **Scrollbar bleue, thème navy** (reprise de planner-proto) — la barre de défilement, grise en natif, prend
  une teinte dérivée de `--cyan` via `color-mix` (bleue en sombre **et** clair). `::-webkit-scrollbar` habille
  document/modale/panneaux ; `scrollbar-color` (héritée) atteint en plus la liste `<select size="6">` du timer.
  `popup.css` + `config.css`, CSS pur, aucun test impacté (rendu vérifié au navigateur).

### ✅ Faites (v5.7.2)
- **Récap congés : message d'état vide clarifié** — au lieu de « Aucune demi-journée sélectionnée » (trompeur un
  jour non travaillé), on indique la cause : « Aucun jour travaillé sur cette période (voir le planning) » ou
  « Rien à poser (tout est sur « — ») ». `timer-manual.js` seul.

### ✅ Faites (v5.7.1)
- **Correctif : bloc congés affiché même décoché** — `#vac-range { display:flex }` battait le `[hidden]` du
  navigateur ; ajout des garde-fous `#vac-range[hidden]` / `#vac-detail[hidden]`. 3ᵉ occurrence du piège (après
  `.stats-custom`, `.fav-pop`). CSS seul. Détail : `docs/EVENEMENTS.md`.

### ✅ Faites (v5.7.0) — Phase 2 « congés / saisie »
- **Saisie des congés en demi-journées** : coche congés (avec planning) → **Du [date + matin/aprem/journée] → Au
  [date + …]**, récap live (jours + lignes), et lien **« Détailler les jours »** (liste éditable jour par jour,
  `—` pour sauter, jours non travaillés grisés). Enregistrement = **1 ligne Notion par demi-journée** aux horaires
  du planning (échec partiel signalé). Sans planning : ancienne saisie début/fin conservée.
- Nouvelles fonctions pures testées `segmentSpan` / `generateLeaveSpans` / `leaveDays` (`core/schedule.js`).
  `popup/timer-manual.js` + `popup.html`/`popup.css`. +11 tests (151 verts). Détail : `docs/VERSIONS.md`.
- **Feature congés terminée** (Phases 1 + 2). Spec : `docs/superpowers/specs/2026-07-18-conges-demi-journees-design.md`.

### ✅ Faites (v5.6.0) — Phase 1 « congés / planning »
- **Planning hebdomadaire en config** : grille 7 jours × horaires matin/après-midi, remplace « Heures/semaine » ;
  total hebdo dérivé et affiché en direct ; défaut pré-rempli (lun–jeu 8 h, ven 7 h → 39 h). Nouveau module pur
  testé `core/schedule.js`.
- **Objectif dérivé du planning** : objectif d'une période = somme des heures planifiées de ses jours (jour sans
  horaires = non travaillé) ; congés retranchés en heures réelles (plafonnées à la cible du jour). Rétro-compatible
  (sans planning, forfait `weeklyHours/5` d'avant).
- **Congés en jours** (badge `🌴 2,5 j`, `,0` masqué) et **repère de cible par barre** (cible du jour du planning,
  remplace la ligne globale). Restructuration `.day` → `.track` à hauteur fixe : corrige au passage le tassement
  des grandes barres (cf. EVENEMENTS). +15 tests (140 verts). Détail : `docs/VERSIONS.md`.
- **Reste à faire — Phase 2** : saisie des congés en **demi-journées** (matin/aprem/journée + plage, écriture
  1 ligne/demi-journée via les horaires du planning). Spec : `docs/superpowers/specs/2026-07-18-conges-demi-journees-design.md`.

### ✅ Faites (v5.5.5)
- **Jour mixte travail + congés dans « Rythme quotidien »** : un jour cumulant travail et congés (ex. 4 h + 4 h)
  était écrasé en **barre orange unique** dont la hauteur ne valait, en plus, que le temps *travaillé* — la durée
  de congé était **jetée** à l'agrégation. `aggregate` conserve maintenant `workMs` **et** `congeMs` par jour, et
  `renderDays` empile deux segments (bleu travail en base + orange congés). Un congé **plein jour** redevient une
  barre orange **pleine hauteur** (il tombait à un moignon de 2 px). Infobulle détaillée « 04:00 travaillé ·
  04:00 congés ».
- **Congés comptés en heures** (objectif + badge) : l'objectif retranche les **heures** de congé de chaque jour
  ouvré (plafonnées à une journée, ignorées le week-end) au lieu d'une journée entière par jour touché — une
  demi-journée de congé ne fausse plus l'anneau/Reste. Badge **Congés** affiché en heures (`🌴 20:00`).
  `core/stats.js` + `popup/stats.js` + `popup.css` ; +4 tests (125 verts). Détail : `docs/VERSIONS.md`.

### ✅ Faites (v5.5.4)
- **Fond des cartes factorisé en variable `--card-bg`** : la teinte de fond des cartes (dégradé marine en
  sombre, blanc en clair) était recopiée à l'identique sur la coche *Saisie manuelle* — un doublon qui aurait
  divergé à la moindre retouche du fond de carte. Désormais définie **une seule fois par thème** et référencée
  par `.card` et `.manual-toggle.card-lite` ; les deux surcharges de thème clair devenues redondantes sont
  supprimées. **Aucun changement visible** (rendu strictement identique en clair et en sombre). CSS seul
  (`src/popup/popup.css`), aucun test impacté. Détail : `docs/VERSIONS.md`.

### ✅ Faites (v5.5.3)
- **Scrollbar horizontale corrigée en vue Mois (Stats → Rythme quotidien)** : les 28–31 colonnes débordaient parce
  que chaque colonne (item flex) gardait `min-width:auto` et que le libellé d'heure « 07:30 » insécable imposait
  une largeur incompressible. Correctif `min-width:0` sur `.day` + masquage des étiquettes d'heure en vue Mois
  (illisibles à 31 colonnes), la durée passant en **infobulle** (`title`) de la barre. 🌴 congés et quantième
  conservés ; vues Jour/Semaine inchangées. `popup.css` + `stats.js`, aucun test impacté. Détail : `docs/VERSIONS.md`.
- **Routine « Rapport de fin de release » codifiée dans `CLAUDE.md`** : format imposé du bloc de synthèse (AVEC +
  D², règle « n/a », preuve de vérification, état commit) à produire à chaque release.

### ✅ Faites (v5.5.1)
- **Zone « saisie manuelle » sur fond marine + liseré cyan** : la coche *Saisie manuelle (oubli de timer)* et le
  bloc début/fin/commentaire abandonnent le fond bleu clair hérité de la v1 pour le **fond des cartes** (comme les
  widgets Stats), avec un **liseré cyan** comme repère. Champs, labels et coche « congés » suivent désormais le
  thème (clair/sombre) ; `color-scheme` des `datetime-local` aligné sur le thème pour garder le sélecteur natif
  lisible sur fond sombre. **CSS seul** (`src/popup/popup.css`), aucun test impacté. Détail : `docs/VERSIONS.md`.

### ✅ Faites (v5.5.0)
- **Filtre d'état par cases à cocher** : les statuts à exclure de la liste des tâches se cochent parmi les
  vraies valeurs de la propriété mappée (fini la saisie libre séparée par `;`, source de la panne « liste qui
  ne se charge plus » quand une virgule s'y glissait). Format stocké passé de `excludeValue` (chaîne) à
  `excludeValues` (tableau de noms exacts, sans séparateur en clair) ; anciennes configs encore lues. Un statut
  disparu de la base est affiché « (absent de la base) », jamais supprimé en silence.
- **Erreurs Notion visibles dans le popup** : `initTimer()` est enveloppé d'un `try/catch` qui affiche le
  message brut de Notion (token, base, propriété…) dans un bandeau, au lieu de le laisser filer en console.
- Nouveau module pur testé `core/tasks-query.js` (`buildStatusFilter` / `readExcludeValues`) ;
  `getDatabaseSchema` expose désormais les valeurs des propriétés `status` / `select`. Détail :
  `docs/VERSIONS.md`, méthode : `docs/EVENEMENTS.md`.

### ✅ Faites (v5.4.0)
- **Export / import de la configuration** depuis la page de réglages : un bouton télécharge un JSON
  (`notion-timer-config-AAAA-MM-JJ.json`, date locale) contenant bases, mapping, préférences, congés et
  favoris — **jamais le token Notion**. L'import valide le fichier (format, version, présence des deux bases),
  affiche une confirmation avec la date et la version d'origine, **conserve le token du poste** (jamais celui
  du fichier), écrit la config puis recharge la page ; le chargement habituel (`onLoadDb` → remap → favoris)
  re-sélectionne tout ensuite. Nouveau module pur testé `core/config-io.js` (`buildExport` / `parseImport` /
  `exportFileName`). Détail : `docs/VERSIONS.md`.

### ✅ Faites (v5.3.2)
- **Course au chargement des tâches** (`popup/timer.js`) — le bug pré-existant suivi ci-dessous, corrigé :
  taper dans la recherche pendant le chargement initial pouvait faire écraser la liste complète par les
  20 tâches du chargement léger, `allLoaded` restant vrai → tâches hors des 20 premières **introuvables**
  jusqu'à réouverture du popup. **Reproduit avant correction** sur le vrai module (harnais stubbant
  `document`/`chrome`/`fetch`). Trois défauts voisins trouvés au passage et corrigés : **3 frappes = 3 scans
  complets de la base** (→ 1 seul), rendu sur une saisie **périmée**, et écriture de `T.tasks` depuis une
  fonction async. Détail : `docs/VERSIONS.md`, méthode : `docs/EVENEMENTS.md`.

### ✅ Faites (v5.3.1)
- **Sélecteur de dates « Perso » affiché en permanence (onglet Stats)** — bug **livré depuis la v5.2.0**, corrigé :
  `.stats-custom` posait `display:flex` sans garde `[hidden]`. **4ᵉ** occurrence du piège, celle que l'entrée
  `EVENEMENTS.md` du 2026-07-17 invitait à « suspecter ». **Reproduit avant correction** (mesuré : 668 × 44 px
  rendus alors que `hidden` était posé), puis **tout le CSS audité** empiriquement → **aucune autre occurrence
  réelle**. Détail : `docs/VERSIONS.md`, méthode et pièges dormants : `docs/EVENEMENTS.md`.

### ✅ Faites (v5.3.0)
- **Couleur et picto par favori** : liseret de 4 px + picto blanc sur fond bleu, palette **fermée de 10 couleurs**
  (mesurées : toutes ≥ 3:1 dans les deux thèmes) et **23 pictos** + « aucun », choisis dans la config. Aucune
  migration — `normalizeFavorite` applique les défauts à la lecture. Modules purs `core/fav-icons.js`,
  `core/fav-presets.js`, module partagé `src/fav-icon.js`. Détail : `docs/VERSIONS.md`.
  Spec : `docs/superpowers/specs/2026-07-17-favoris-couleur-picto-design.md`.
- **Corrigé en route** : les favoris affichaient « Favori » au lieu du nom de leur tâche (bug **livré depuis la
  v5.0.0** — rendu avant le chargement des tâches). Cf. `docs/EVENEMENTS.md`.

### ✅ Faites (v5.2.0)
- **Onglet Stats** : objectif hebdomadaire (anneau de progression travaillé/objectif), rythme quotidien
  (barres par jour, congés en doré), bilan par projet, périodes Jour/Semaine/Mois/Perso avec navigation
  précédent/suivant, objectif ajusté aux congés. Nouveau module pur testé `core/stats.js`. Détail :
  `docs/VERSIONS.md`.

### ✅ Faites (v5.1.0)
- **Injection automatique des champs Notion** : deux boutons dans la config créent les propriétés
  manquantes des bases Temps et Tâches (bons types, relations `dual_property`), avec aperçu +
  confirmation, sélecteur « Base Projets » optionnel, et auto-mapping après coup. Additif/idempotent.
  Nouveau module pur testé `core/schema-injection.js` + `addDatabaseProperties`. Détail : `docs/VERSIONS.md`.
  Spec : `docs/superpowers/specs/2026-07-16-injection-champs-notion-design.md`.

### ✅ Faites (v5.0.1)
- **Enregistrement rapide** : gel des boutons pendant la sauvegarde + « ⏳ … » sur le bouton déclencheur
  (favori cliqué **ou** bouton bleu « Enregistrer »), et **toast « ✅ Ligne créée dans Notion »** (favori et saisie manuelle).

### ✅ Faites (v5.0.0)
Voir le détail dans `docs/VERSIONS.md`. En résumé : config en onglet plein écran, popup 700 px,
favoris 8 (4×2), filtre statuts multi-valeurs, saisie manuelle au fond clair + champs début/fin côte à côte,
libellé commentaire adaptatif + validation, chargement auto des bases, param « Saisie manuelle par défaut »,
corrections de layout (débordements, modale, largeur) et thème clair lisible.

### 🟡 Idées échangées, non tranchées
- **Hook de rappel des routines projet** : gardé **en réserve** (cf. « Automatisation » dans `CLAUDE.md`).
  À activer seulement si je constate des oublis de mise à jour EVENEMENTS/VERSIONS/AVANCEMENT.
- **Largeur popup ajustable** : 700 px choisi, ajustable si besoin (max 800 px pour un popup Chrome).

### ⬜ Tâches créées et non faites
**Bug pré-existant** repéré en relisant le code pendant la v5.3.2, **aucune tâche lancée** à ce jour :
- **Session restaurée affichée sans son projet** (`popup/timer-actions.js:169`) : à l'ouverture du popup,
  `getCurrentSession().then(...)` cherche la tâche dans `T.tasks` **au câblage**, quand la liste est encore
  vide. `enterRunning` retombe donc sur son repli : nom sans le suffixe `[projet]`, et URL Notion reconstruite
  à la main au lieu de `task.notionUrl`. **Bénin** (repli en place, rien ne plante) — d'où le report.
  **Troisième cas de la même famille** après les libellés de favoris (v5.3.0) et la course (v5.3.2) : *du code
  qui lit `T.tasks` avant qu'elle soit chargée, et qui n'est jamais rejoué ensuite*. La v5.3.2 a créé le point
  d'accroche qui manquait — `publishTasks()`, rejoué à chaque publication de la liste — donc le correctif tient
  probablement en une ligne. À confirmer : redonner un nom à une session déjà restaurée pendant qu'elle tourne
  demande de vérifier qu'on ne réécrit pas l'affichage d'un chronomètre en cours.

*(Les deux bugs pré-existants repérés pendant la v5.3.0 sont traités : `.stats-custom` en **v5.3.1**, la
course `loadAllTasks` / `loadLightTasks` en **v5.3.2** — cf. plus haut.)*

**Cosmétiques congés (v5.7.0)** repérés en revue finale, **non bloquants** (la donnée écrite reste correcte) :
- **Segmenté matin/aprem non reflété par un override** : quand « Détailler les jours » pose un type différent sur
  un jour-borne (Du/Au), le contrôle segmenté garde son ancienne sélection en surbrillance (`syncHalfButtons` ne lit
  que `VAC.fromHalf`/`toHalf`, pas `VAC.overrides`). Purement visuel.
- **Vider entièrement « Au »** : `renderVacDetail` blanchit la liste (`!to`) alors que le récap/`generateLeaveSpans`
  retombent sur un jour unique (`toDate || fromDate`) → petite incohérence liste ⇄ récap dans un cas rare.
- *Rappel (déjà documenté, pas un cosmétique)* : réenregistrer la même plage après un **échec partiel** recrée les
  demi-journées déjà posées (pas de reprise automatique).

## Prochaine action

1. **Vérifier la v5.8.2 au navigateur** : recharger l'extension, ouvrir la config (grille du planning,
   import d'un export existant) et le popup (saisie manuelle, congés, Stats Perso), pour confirmer que la garde
   `[hidden]` globale ne masque rien d'attendu.
2. Rien d'autre en attente côté feuille de route : bugs connus listés ci-dessus (bénins, laissés en l'état).

## Carte du code

→ **Structure du code : voir `CLAUDE.md` § « Structure des fichiers »** (source unique, ne pas dupliquer ici).

## Décisions verrouillées

Le cadrage complet est dans **`CLAUDE.md`**. Rappels clés :
- **FR uniquement**, **zéro build**, **zéro dépendance runtime** ; tests Vitest en devDependency (TDD sur `core/`).
- **Deux bases Notion mappables** : `timeDb` (écriture) + `tasksDb` (lecture) — aucun ID/nom en dur.
- Dates Notion en **ISO avec offset local** (`toNotionDate`), **jamais `Z`** (dette v1).
- Service worker : **`chrome.alarms`**, jamais `setInterval`. Backoff/retry sur 429.
- Popup **~700 px** ; config **en onglet plein écran**.

## Environnement & reprise (checklist)

1. Ouvrir le dossier (déjà synchronisé) et lire ce fichier.
   ⚠️ **pCloud ne synchronise pas `.git`** : sur une machine neuve, le dossier arrive **sans historique**.
   Cloner le remote à côté et déplacer son `.git` dans le dossier, ou repartir d'un clone. Cf. `docs/EVENEMENTS.md`
   (2026-07-17). Vérifier **dans les deux sens** si le local est en retard **ou en avance** sur le remote.
2. Node.js requis (non fourni par la synchro). `npm install` (deps = Vitest en devDependency ; `node_modules/`
   git-ignored — il peut arriver par pCloud, mais reste inutilisable sans Node).
3. `npm test` → doit afficher `207 passed` (13 fichiers).
4. **Charger l'extension** : `chrome://extensions` → mode développeur → « Charger l'extension non empaquetée »
   → sélectionner le **dossier racine** (celui du `manifest.json`). Recharger avec ↻ après chaque modif ;
   console du service worker via son lien dédié.

## Git / remote

- Remote : `https://github.com/gudr-perso/notion-time-tracker-v2.git`, branche `main`. **v5.8.0 poussée**
  (2026-10-23) ; dernier commit distant : `docs:` lien de la doc utilisateur Notion dans `CLAUDE.md` (2026-11-26).
- **Identité git locale** = `gudr-perso` (email noreply GitHub) — à reconfigurer sur nouveau clone (cf. `docs/EVENEMENTS.md`).
- **Pousser à chaque release** : pCloud sauvegarde les fichiers, **pas l'historique** — seul GitHub fait office de
  sauvegarde. Une version « livrée » mais non poussée meurt avec la machine (cf. `docs/EVENEMENTS.md` 2026-07-17).
- **Release** : bumper `manifest.json` + `package.json` + `package-lock.json`, mettre à jour `VERSIONS.md` et la
  version reflétée ci-dessus, commit `release: vX.Y.Z`.
