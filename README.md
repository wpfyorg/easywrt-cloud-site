# EasyWRT Cloud — website + console demo

Public marketing site and interactive product demo for **EasyWRT Cloud**, the optional hosted companion for EasyWRT routers.

**Live preview:** https://wpfyorg.github.io/easywrt-cloud-site/

## What this is

- A complete marketing site: homepage, community testing, launch pricing preview, self-hosting, security, FAQ, terms.
- An interactive console demo: overview, routers, DNS history, encrypted backups, alerts, billing preview and account/workspace controls.
- A magic-link sign-up / sign-in flow and a three-step router pairing flow.

This is a **front-end demo**. There is no live cloud service, email sender, payment processor or real router pairing behind it. Form submissions, workspace changes and sessions live in this browser (local storage/session storage); exports are local downloads. Prices are a launch preview only — no checkout, no card collected.

## Open it

Open `index.html` directly, or serve the folder:

```sh
python3 -m http.server 8000
# visit http://localhost:8000/#/
```

On the sign-in page choose **Use demo account** to enter the console with the seeded workspace.

## Routes

| Route | Page |
| --- | --- |
| `#/` | Homepage |
| `#/community` | Community testing and Premium free for life |
| `#/pricing` | Launch pricing preview |
| `#/self-host` | Self-hosting guide |
| `#/security` | Security and privacy |
| `#/faq` | FAQ |
| `#/terms` | Community-testing terms |
| `#/signup`, `#/login` | Sign-up and magic-link sign-in |
| `#/pair` | Router pairing |
| `#/app/overview` | Dashboard overview |
| `#/app/routers`, `#/app/routers/:id` | Routers and router detail |
| `#/app/logs/dns` | DNS history |
| `#/app/backups` | Backups |
| `#/app/alerts` | Alerts and channels |
| `#/app/billing` | Billing and plan |
| `#/app/account` | Account, terms, export and reset |

## Files

- `index.html` — single entry document (scripts load with `defer`)
- `styles.css` — base visual system
- `cloud.css` — EasyWRT Cloud additions on top of the base
- `js/core.js` — helpers, state, sample workspace, charts
- `js/marketing.js` — public pages
- `js/auth.js` — sign-up, magic-link sign-in, pairing
- `js/console.js` — console pages
- `js/app.js` — routing, dialogs, forms, downloads
- `assets/router/` — real captures from EasyWRT at `10.1.1.1`: dashboard, clients, Wi-Fi, protection, topology, logs, login, plus `manifest.json`
- `assets/brand/logo.svg`, `assets/fonts/GoogleSans-Latin.woff2` (license in `assets/fonts/OFL.txt`)

## Notes

- Assets are local; the site makes no network requests at runtime.
- The previous single-file prototype is replaced by the modular files above.
- Product repositories: [wpfyorg/easywrt-cloud](https://github.com/wpfyorg/easywrt-cloud) and [wpfyorg/EasyWRT](https://github.com/wpfyorg/EasyWRT).
