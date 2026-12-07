# slotify-console

Console d'administration de Slotify, branchée sur `../slotify-api`.
Accès réservé aux comptes `admin`.

## Démarrer

```bash
mise install
pnpm install
mise dev   # http://localhost:5173, l'API doit tourner sur :3000
```

En dev, Vite proxifie `/api` vers `http://localhost:3000` (l'API n'a pas de CORS).

## Variables

| Variable        | Dev                                    | Rôle                                                        |
| --------------- | -------------------------------------- | ----------------------------------------------------------- |
| `VITE_API_URL`  | `/api/v1`                              | Préfixe des appels à l'API                                  |
| `VITE_SITE_URL` | `https://slotify-console.arekkusu.dev` | URL publique, pour l'image des aperçus de lien (`og:image`) |

## Routes

| Route         | Accès  | Contenu                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/login`      | public | Connexion (refusée aux comptes non admin)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `/`           | admin  | Tableau de bord du business : rendez-vous du jour, de la semaine et écart avec la précédente, chiffre estimé, taux d’occupation, charge par collaborateur, rendez-vous par jour sur 4 semaines, prestations phares                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `/business`   | admin  | Le business de l’instance (un seul par instance ; tant qu’il n’existe pas, chaque page propose de le créer), en onglets (`?tab=horaires\|prestations\|equipe\|clients\|parametres`) : horaires et pas des créneaux, prestations regroupées par catégories, réordonnables par glisser-déposer, archivées à la suppression si elles ont déjà été réservées (section « Archivés » pour les restaurer), collaborateurs (couleur, prestations, horaires propres ; supprimer un collaborateur l’archive s’il a déjà eu des rendez-vous, le supprime définitivement sinon, et est refusé tant qu’il a des rendez-vous à venir), clients ayant réservé (avec ou sans compte, recherche, nom et téléphone modifiables sur tous leurs rendez-vous), modification du nom et de la description |
| `/planning`   | admin  | Planning des collaborateurs (`?view=jour\|semaine&date=AAAA-MM-JJ&employees=[...]`) : une colonne par collaborateur, heures et jours non travaillés grisés, rendez-vous et indisponibilités ; un clic sur un créneau (ou « Ajouter ») crée un rendez-vous (relié ou non au compte d’un client qui a déjà réservé dans ce business, recherché par nom, e-mail ou téléphone), une pause ou bloque une plage de journées (congés), un clic sur une réservation l'affiche et permet de la modifier, de l'annuler ou d'encaisser un rendez-vous (montant prérempli avec le prix de la prestation, espèces, carte ou chèque)                                                                                                                                                             |
| `/accounting` | admin  | Comptabilité du business sur une année (`?year=AAAA`) : chiffre d'affaires encaissé, comparaison avec l'année précédente, panier moyen, répartition par moyen de paiement, détail mois par mois (par mois de la prestation), par collaborateur et par prestation, rendez-vous passés à encaisser, clôtures de caisse (Z numérotés et imprimables, qui figent les encaissements inclus)                                                                                                                                                                                                                                                                                                                                                                                             |
| `/settings`   | admin  | Paramètres du compte : changement d’adresse e-mail et de mot de passe (mot de passe actuel requis), liste, ajout, modification et suppression des administrateurs (un admin ne peut pas se supprimer lui-même, le dernier reste donc toujours)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

Le premier compte admin se crée en passant `role` à `admin` en base ; les suivants s’ajoutent depuis `/settings`.

Vérifications : `pnpm lint && pnpm typecheck && pnpm format:check && pnpm build`.

Identité visuelle : `../brand`. Conventions de code : voir [AGENTS.md](AGENTS.md).

## Docker

```bash
docker build -t slotify-console .
docker run -p 8080:8080 -e API_URL=https://api.example.com slotify-console
```

Le serveur (`src/server.ts`) fait le rendu SSR et relaie `/api` vers `API_URL`, comme le proxy Vite en dev. Pour pointer vers une autre API, change `API_URL` au lancement du conteneur, sans rebuild. Ne change pas `VITE_API_URL` : la valeur est figée dans le bundle au build, et une URL absolue ferait appeler l'API directement par le navigateur, ce que l'API refuse (pas de CORS).

La CI (`.github/workflows/docker.yml`) lance lint, format et typecheck, construit l'image à chaque PR et la pousse sur `ghcr.io` depuis `main` et les tags `v*`.
