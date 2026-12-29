# WhatsApp ordering page

[Français](README.fr.md)

An ordering page for a small food shop in Mauritius. Customers pick from the menu, the page writes the order, and they send it themselves on WhatsApp. The shop replies in the chat, as it already does.

**[Try the demo](https://kwin-lari.guillaumejuste.com)**

![The menu, the cart and the message ready to send, on a phone](docs/portfolio/telephones.png)

> **This is a demo.** "Kwin Lari" is an invented shop, and so are its prices, opening hours and delivery areas. The banner above the menu and the first line of the message say so.

## What it does

**For customers, in English at `/` and in French at `/fr`**

- menu by category, options, quantities, and a cart that stays within reach of the thumb;
- pickup or delivery, preferred time, first name, note;
- a readable WhatsApp message, with a button to copy it;
- ordering is blocked, with an explanation, when the shop is closed.

**For the shop, at `/gestion`, in French**

- products, options, photos, categories;
- "sold out" in one tap;
- name, WhatsApp number, opening hours, delivery areas and fees.

**Left out on purpose:** online payment, customer accounts, order tracking, multiple shops, statistics.

## Project rules

- **No customer data on the server.** The cart, name, address and note stay in the browser. The menu uses no session and no cookie.
- **Prices come from the server.** The browser sends ids and quantities, never an amount. The total is worked out again before the message is written.
- **Amounts are whole numbers**, in rupees.
- **The page never says an order is "confirmed".** Only the shop confirms, in the chat.
- **Opening hours follow Mauritius time** (`Indian/Mauritius`), whatever the time zone of the server or the phone.

## Installation

You need PHP 8.3 with `gd`, `exif`, `intl` and `pdo_pgsql`, Composer, Node 22.12 or later, and PostgreSQL. The project was developed with PostgreSQL 16 and Node 24.

First create two empty databases: `commande_whatsapp`, and `commande_whatsapp_test` for the tests. Then:

```bash
composer install
cp .env.example .env        # then fill in the database connection
php artisan key:generate
php artisan migrate --seed  # tables and demo shop
php artisan storage:link    # without this link, images do not show
npm ci
npm run build
```

To see the site:

```bash
php artisan inertia:start-ssr   # in a first terminal
php artisan serve               # in a second one
```

The menu also works without the first process, but shows up later: the page then waits for the JavaScript. For development, `composer run dev` reloads the page on every change.

### Create the shop account

```bash
php artisan shop:owner
```

The command asks for an email and a password of at least 12 characters. There is no public sign-up and no "forgot password" email: run the command again to change either one.

## Settings

| Variable | Purpose |
| --- | --- |
| `SHOP_DEMO` | `true` shows the demo banner, marks messages as not real and asks search engines to skip the page. `false` by default. |
| `SHOP_DEMO_WHATSAPP` | Number used in the demo when the shop has not set one. If empty, WhatsApp lets the visitor choose who receives the message. |
| `INERTIA_SSR_URL` | Address of the server-side renderer. Set it to `http://127.0.0.1:13720`, the port fixed in `vite.config.js`. |
| `SESSION_SECURE_COOKIE` | Set to `true` in production. |

**Every visitor can see the WhatsApp number**, since it is part of the send link. Only use a number whose owner has agreed.

## Going live

The demo is online at [kwin-lari.guillaumejuste.com](https://kwin-lari.guillaumejuste.com). To put your own shop online:

- `APP_ENV=production`, `APP_DEBUG=false`, an `https` `APP_URL`, `SESSION_SECURE_COOKIE=true`;
- for a real shop, `SHOP_DEMO=false` and a database created **without** `--seed`. `php artisan shop:owner` then creates an empty shop, to be filled in from the shop area;
- gzip or brotli compression on the web server, and long caching on `/build`;
- `php artisan inertia:start-ssr` kept running by a supervisor, and restarted after each `npm run build`;
- behind a proxy or a CDN, set `TRUSTED_PROXIES`: its addresses, or `*` when nothing else can reach the server;
- `upload_max_filesize` at 8 MB in PHP. Photos are reduced in the browser before upload, so this is a safety margin;
- back up the database and `storage/app/public`.

## Tests

```bash
php artisan test   # prices, options, delivery, opening hours, sold out, shop area
npm test           # cart, message text, accents and special characters
npm run types
```

The PHP tests use the `commande_whatsapp_test` database, never the site's own.

### Measured on 29 December 2026

Run locally, with the demo menu and compression turned on:

| Lighthouse | Performance | Accessibility | Best practices |
| --- | --- | --- | --- |
| Phone | 97 | 100 | 100 |
| Desktop | 100 | 100 | 100 |

SEO is 66 in the demo, because the page asks not to be indexed, and 100 with `SHOP_DEMO=false`.

On slow 3G with the processor slowed down four times, the menu can be read after 2.3 s and the buttons respond after 7.1 s. A tap made in between is kept, then carried out.

## Where things are

| Folder | Contents |
| --- | --- |
| `app/Support` | Order calculation, opening hours, public menu, photos |
| `resources/js/lib` | Cart, message text, animation, languages |
| `resources/js/pages/menu.tsx` | The customer page |
| `resources/js/pages/merchant` | The shop area |
| `database/seeders/DemoSeeder.php` | The invented shop |
| `maquettes` | The two visual directions from the start |
| `docs/portfolio` | Screenshots and presentation text |

Code comments and commit messages are in French.

## Images and fonts

- The 13 dish illustrations (`database/demo`) were drawn for this project. No outside photo is used.
- Ubuntu Sans and Montserrat are served by the site. Their licences are in `resources/fonts`.

## Licence

The code is under the [MIT licence](LICENSE). The two fonts keep their own licences.
