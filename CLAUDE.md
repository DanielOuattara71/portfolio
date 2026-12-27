# CLAUDE.md

Les règles du dépôt (commandes, données, sécurité) sont dans `AGENTS.md`. Ce fichier note la direction visuelle du site public.

## Direction visuelle : « ONDYX, côté donnée » (choisie le 27 décembre 2026)

Le style d'origine est gardé et amélioré, pas remplacé. Deux identités différentes ont été proposées et refusées : ne pas en proposer d'autres.

**Gardé** : crème, encre et orange (tokens partagés avec l'admin, ne pas les modifier pour le site seul), Poppins, logo ON + ONDYX, menu en pilule, titres `/EN ROUTE`, pastilles, pile de cartes, boutons à texte roulant, accordéon des services, bandeau orange, pied sombre, thème sombre, recherche et filtres.

**Signature**
1. Transition : rideau ONDYX qui monte du bas, seulement vers une étude de cas (carte ou « projet suivant »), 0,9 s. Partout ailleurs, un fondu très court. Rien au retour arrière.
2. Couleur : orange `--marker`.
3. Police de titre : Poppins 800.
4. Moment fort : le nom en pleine largeur, dont la fin se décompose en points de donnée.
5. Rythme : `--duration-base` (0,45 s) pour les gestes, `--duration-slow` (0,8 s) pour les titres.

**Schémas de flux** : un projet sans image montre un schéma, jamais un cadre vide. Les schémas dessinés à la main sont dans `apps/web/app/utils/flows.ts` et ne reprennent que des faits publiés. Tout autre projet reçoit un schéma automatique « technologies, projet, domaines », calculé depuis l'admin.

**Retiré volontairement** : intro avec compteur, mots fantômes, curseur « voir », ruban de logos, silhouette de portrait, cadres hachurés, texte sous 12 px.

## Règles

- Tout le contenu vient de l'administration : aucun texte de projet dans le code, sauf les schémas.
- Animer `transform`, `opacity`, `clip-path` ou un masque. Contenu visible sans JavaScript, `prefers-reduced-motion` respecté.
- Une entrée de menu mène à une page, jamais à une ancre (D4, `docs/06-architecture.md`).
- Valeurs propres au site public : `apps/web/app/assets/styles/theme.css`.
- Pas de `scroll-behavior: smooth` dans le CSS : ScrollTrigger le réactive partout et le retour arrière glisse depuis le haut. Le défilement doux est réservé aux ancres (`plugins/motion.client.ts`).
- `data-motion` n'existe que si le visiteur accepte les animations : toute animation CSS doit être placée sous `html[data-motion]`.
