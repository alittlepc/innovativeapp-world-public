# InnovativeApp.world

**SIMULATION DEMO ONLY — NOT LIVE MAINNET SETTLEMENT**

InnovativeApp.world is a static, browser-only simulation of a 15-corridor control plane. It is **100% owned by Innovative App World LLC**. The app demonstrates illustrative payment-flow blueprints; it does not initiate, settle, custody, or transmit payments.

## Operating boundaries

- **Simulation only:** all visitor-facing runs are local previews. No blockchain, wallet, signing service, or transaction-broadcast integration is included.
- **Independent and non-custodial:** InnovativeApp.world is not an official Ripple, XRPL Foundation (XRPLF), or Evernorth product. It never holds user private keys, funds, or raw PII.
- **Illustrative Reference Blueprints:** banking and retail corridor names are examples only, not claims of partnerships, live routes, or availability.
- **Privacy and payloads:** on-ledger `ITL/ANCHOR` memo examples contain no raw PII and are limited to **at most 1,024 UTF-8 bytes**. The demo hashes an opaque, synthetic reference in the browser with Web Crypto SHA-256; it does not put the reference itself in the payload.
- **Fees:** **0.00% (0 bps)** whenever RLUSD is involved or exchanged for RLUSD; otherwise the standard baseline is **0.33% (33 bps)**, routed to `raMQedfvpoGgi1bGjpYc94ka5NH4UA3H7c`. The demo never applies a 0.75% fee.
- **Admin-only testnet UI:** testnet controls are hidden by default. Unlocking the UI does not enable a transaction: no signing or broadcast adapter is present. Replace the placeholder SHA-256 passphrase hash in `index.html` before configuring any testnet integration. The unlock stores only `iaw_admin_unlocked = "1"` in the current tab's `sessionStorage`.

The supplied `LOGOIAW.jpg` is included at the repository root and displayed in the header.

## Run locally

Open `index.html` in a modern browser. Web Crypto SHA-256 requires a secure context; GitHub Pages supplies HTTPS. No build step or external runtime dependency is required. Google Fonts are optional visual enhancements; the page falls back to system fonts.

## Deployment checklist

### GitHub Pages

- [ ] In **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**.
- [ ] In the Pages settings **Custom domain** field, enter `innovativeapp.world` and save.
- [ ] Wait for DNS verification, then enable **Enforce HTTPS**.
- [ ] In **Settings → Actions → General → Workflow permissions**, leave the default read-only setting; the workflow grants only the permissions it needs (`pages: write` and `id-token: write`).
- [ ] Confirm the `main` branch contains `CNAME`, `index.html`, and `.github/workflows/pages.yml`; each push to `main` deploys the static site.

### GoDaddy DNS

- [ ] In GoDaddy, open **Domains → innovativeapp.world → DNS → Add New Record**.
- [ ] Add four **A** records with **Host** `@`, **TTL** default, and these **Points to** values: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`.
- [ ] For `www.innovativeapp.world`, add a **CNAME** record with **Host** `www` and **Points to** `alittlepc.github.io` (TTL default). The apex domain remains `innovativeapp.world`.
- [ ] Remove conflicting existing apex A/AAAA records and conflicting `www` records; do not remove unrelated mail or verification records.
- [ ] Allow DNS propagation, verify the custom domain in **Settings → Pages**, and enable **Enforce HTTPS** when GitHub makes it available.

The `CNAME` file in the repository must contain exactly `innovativeapp.world`. GitHub Pages serves the apex domain; the `www` record is an additional alias and may redirect after the custom domain is configured.
