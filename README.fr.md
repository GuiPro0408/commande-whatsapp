# Commande WhatsApp

[English](README.md)

Une page de commande pour un petit commerce de bouche à Maurice. Le client choisit dans le menu, la page écrit la commande, et il l'envoie lui-même par WhatsApp. Le commerçant répond dans la conversation, comme il le fait déjà.

**[Essayer la démonstration](https://kwin-lari.guillaumejuste.com/fr)**

![Le menu, le panier et le message prêt, sur téléphone](docs/portfolio/telephones-fr.png)

> **Démonstration.** « Kwin Lari » est un commerce inventé. Ses prix, ses horaires et ses zones de livraison aussi. Le bandeau en haut du menu et la première ligne du message le rappellent.

## Ce que fait la page

**Pour le client, en anglais sur `/` et en français sur `/fr`**

- menu par catégorie, options, quantités, panier toujours sous le pouce ;
- retrait ou livraison, heure souhaitée, prénom, note ;
- message WhatsApp lisible, avec un bouton pour le copier ;
- commande bloquée, avec une explication, quand le commerce est fermé.

**Pour le commerçant, sur `/gestion`, en français**

- produits, options, photos, catégories ;
- « Épuisé » en un geste ;
- nom, numéro WhatsApp, horaires, zones et frais de livraison.

**Volontairement absent :** paiement en ligne, comptes clients, suivi de commande, plusieurs boutiques, statistiques.

## Les règles du projet

- **Aucune donnée client sur le serveur.** Le panier, le prénom, l'adresse et la note restent dans le navigateur. Le menu n'utilise ni session ni cookie.
- **Les prix viennent du serveur.** Le navigateur envoie des identifiants et des quantités, jamais un montant. Le total est recalculé avant d'écrire le message.
- **Les montants sont des entiers**, en roupies.
- **Rien n'est « confirmé » par la page.** Seul le commerçant confirme, dans la conversation.
- **Les horaires sont ceux de Maurice** (`Indian/Mauritius`), quel que soit le fuseau du serveur ou du téléphone.

## Installation

Il faut PHP 8.3 avec `gd`, `exif`, `intl` et `pdo_pgsql`, Composer, Node 22.12 ou plus récent, et PostgreSQL. Le projet a été développé avec PostgreSQL 16 et Node 24.

Créer d'abord deux bases vides : `commande_whatsapp`, et `commande_whatsapp_test` pour les tests. Puis :

```bash
composer install
cp .env.example .env        # puis y renseigner la connexion à la base
php artisan key:generate
php artisan migrate --seed  # tables et commerce de démonstration
php artisan storage:link    # sans ce lien, les images ne s'affichent pas
npm ci
npm run build
```

Pour voir le site :

```bash
php artisan inertia:start-ssr   # dans un premier terminal
php artisan serve               # dans un second
```

Le menu s'affiche aussi sans le premier processus, mais plus tard : la page attend alors le JavaScript. Pour développer, `composer run dev` recharge la page à chaque modification.

### Créer le compte du commerçant

```bash
php artisan shop:owner
```

La commande demande un e-mail et un mot de passe d'au moins 12 caractères. Il n'y a ni inscription publique ni e-mail « mot de passe oublié » : relancer la commande change l'un et l'autre.

## Réglages

| Variable | Rôle |
| --- | --- |
| `SHOP_DEMO` | `true` affiche le bandeau de démonstration, marque les messages comme fictifs et demande aux moteurs de recherche d'ignorer la page. `false` par défaut. |
| `SHOP_DEMO_WHATSAPP` | Numéro utilisé en démonstration si le commerçant n'en a pas réglé. Vide, WhatsApp laisse choisir le destinataire. |
| `INERTIA_SSR_URL` | Adresse du rendu côté serveur. À mettre à `http://127.0.0.1:13720`, le port fixé dans `vite.config.js`. |
| `SESSION_SECURE_COOKIE` | À mettre à `true` en production. |

**Le numéro WhatsApp est visible par tous les visiteurs**, puisqu'il figure dans le lien d'envoi. N'utiliser qu'un numéro dont le propriétaire est d'accord.

## Mettre en ligne

La démonstration est en ligne : [kwin-lari.guillaumejuste.com](https://kwin-lari.guillaumejuste.com). Pour mettre en ligne son propre commerce :

- `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` en `https`, `SESSION_SECURE_COOKIE=true` ;
- pour un vrai commerce, `SHOP_DEMO=false` et une base créée **sans** `--seed`. `php artisan shop:owner` crée alors un commerce vide, à remplir dans l'espace commerçant ;
- compression gzip ou brotli sur le serveur web, et cache long sur `/build` ;
- `php artisan inertia:start-ssr` gardé actif par un superviseur, et relancé après chaque `npm run build` ;
- derrière un proxy ou un CDN, régler `TRUSTED_PROXIES` : ses adresses, ou `*` si lui seul peut joindre le serveur ;
- `upload_max_filesize` à 8 Mo dans PHP. Les photos sont réduites dans le navigateur avant l'envoi, c'est une marge ;
- sauvegarder la base et `storage/app/public`.

## Tests

```bash
php artisan test   # prix, options, livraison, horaires, épuisé, espace commerçant
npm test           # panier, texte du message, accents et caractères spéciaux
npm run types
```

Les tests PHP utilisent la base `commande_whatsapp_test`, jamais celle du site.

### Mesures du 29 décembre 2026

En local, avec le menu de démonstration et la compression activée :

| Lighthouse | Performance | Accessibilité | Bonnes pratiques |
| --- | --- | --- | --- |
| Téléphone | 97 | 100 | 100 |
| Ordinateur | 100 | 100 | 100 |

Le référencement est à 66 en démonstration, parce que la page demande à ne pas être indexée, et à 100 avec `SHOP_DEMO=false`.

En 3G lente avec un processeur ralenti quatre fois, le menu est lisible après 2,3 s et les boutons répondent après 7,1 s. Un appui fait entre les deux est gardé, puis exécuté.

## Où trouver quoi

| Dossier | Contenu |
| --- | --- |
| `app/Support` | Calcul de la commande, horaires, menu public, photos |
| `resources/js/lib` | Panier, texte du message, animation, langues |
| `resources/js/pages/menu.tsx` | La page client |
| `resources/js/pages/merchant` | L'espace commerçant |
| `database/seeders/DemoSeeder.php` | Le commerce inventé |
| `maquettes` | Les deux directions visuelles du départ |
| `docs/portfolio` | Captures et texte de présentation |

## Images et polices

- Les 13 illustrations de plats (`database/demo`) ont été dessinées pour ce projet. Aucune photo extérieure n'est utilisée.
- Ubuntu Sans et Montserrat sont servies par le site. Leurs licences sont dans `resources/fonts`.

## Licence

Le code est sous [licence MIT](LICENSE). Les deux polices gardent leurs propres licences.
