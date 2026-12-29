# Texte pour le portfolio

Projet personnel. Le commerce est inventé, aucun client ne l'utilise, et la page en ligne (https://kwin-lari.guillaumejuste.com) est une démonstration : à garder clair partout où ce texte est repris.

Une version courte de ce texte est publiée dans le portfolio (`ProjectSeeder`), avec un lien vers ce dépôt.

## Français

**Résumé.** Une page de commande qui finit dans WhatsApp, pour un petit snack mauricien.

**Le besoin.** Un petit commerce qui prend ses commandes par WhatsApp reçoit des messages incomplets : il manque la taille, l'heure ou l'adresse. Je voulais une page qui règle cela sans lui imposer une plateforme de livraison ni un nouvel outil à surveiller. Kwin Lari est un snack inventé, pour la démonstration.

**Ce que j'ai fait.** Tout, du dessin au code. Le client compose son panier d'une main, en français ou en anglais, puis le panier se transforme en message WhatsApp prêt à envoyer. Le commerçant a son espace pour les prix, les photos, les horaires, et pour marquer un plat « épuisé » en un geste. Aucune donnée client n'est enregistrée sur le serveur.

**Le résultat.** Une démonstration complète, avec son code sur GitHub. Le total est toujours recalculé par le serveur, et des tests automatiques couvrent les prix, les horaires et le texte du message. Lighthouse sur téléphone : 97 en performance, 100 en accessibilité.

**Technique.** Laravel, Inertia, React, TypeScript, Tailwind, PostgreSQL.

## English

**Summary.** An ordering page that ends in WhatsApp, for a small Mauritian snack shop.

**Context.** A small food shop that takes orders on WhatsApp gets incomplete messages: no size, no time, no address. I wanted a page that fixes this without pushing the shop onto a delivery platform or giving it one more tool to watch. Kwin Lari is an invented shop, made for this demo.

**Role.** Everything, from the design to the code. Customers fill their cart with one hand, in French or English, and the cart turns into a WhatsApp message ready to send. The shop has its own area for prices, photos and opening hours, and marks a dish as sold out in one tap. No customer data is stored on the server.

**Outcome.** A complete demo, with its code on GitHub. The server always works out the total again, and automated tests cover prices, opening hours and the text of the message. Lighthouse on a phone: 97 for performance, 100 for accessibility.

**Built with.** Laravel, Inertia, React, TypeScript, Tailwind, PostgreSQL.

## Images

Les captures client sont en anglais, celle de l'espace commerçant en français, sa seule langue.

| Fichier | Taille | Usage proposé |
| --- | --- | --- |
| `ordinateur-menu.png` | 2400 × 1650 | Image principale du portfolio |
| `telephones.png` | 2400 × 1650 | Menu, panier et message côte à côte |
| `ordinateur-message.png` | 2400 × 1650 | Le message prêt, sur ordinateur |
| `telephone-*.png` | 900 × 1800 | Menu, options, panier, message, espace commerçant |
