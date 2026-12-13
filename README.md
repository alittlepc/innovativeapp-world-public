# InnovativeApp.world

**SIMULATION DEMO ONLY — NOT LIVE MAINNET SETTLEMENT**

InnovativeApp.world is a static, browser-only simulation of a 15-corridor control plane. It is **100% owned by Innovative App World LLC**. The app demonstrates illustrative payment-flow blueprints; it does not initiate, settle, custody, or transmit payments.

The interface performs deterministic client-side fee, net-settlement, UTF-8 payload-size, and SHA-256 calculations from the current inputs. **Run All 15 Corridors** recalculates and displays each corridor's fee, net, payload size, gate outcome, and aggregate totals. Standard fees use `amount × 0.0033` (33 bps); the RLUSD-involved path charges zero. Fee/net calculations and payload values use up to six decimal places; the gross input is limited to cents. The simulation target accepts a syntactically valid XRPL/Xahau classic account address; the standard-fee destination remains fixed by policy. The receipt payload is capped at 1,024 UTF-8 bytes.

## Operating boundaries

- **Simulation only:** all visitor-facing runs are local previews. No blockchain, wallet, signing service, or transaction-broadcast integration is included.
- **Independent and non-custodial:** InnovativeApp.world is not an official Ripple, XRPL Foundation (XRPLF), or Evernorth product. It never holds user private keys, funds, or raw PII.
- **Illustrative Reference Blueprints:** banking and retail corridor names are examples only, not claims of partnerships, live routes, or availability.
- **Privacy and payloads:** on-ledger `ITL/ANCHOR` memo examples contain no raw PII and are limited to **at most 1,024 UTF-8 bytes**. The demo hashes an opaque, synthetic reference in the browser with Web Crypto SHA-256; it does not put the reference itself in the payload.
- **Fees:** **0.00% (0 bps)** whenever RLUSD is involved or exchanged for RLUSD; otherwise the standard baseline is **0.33% (33 bps)**, routed to `raMQedfvpoGgi1bGjpYc94ka5NH4UA3H7c`. The demo never applies a 0.75% fee.
- **Admin-only testnet UI:** testnet controls are hidden by default. Unlocking the UI does not enable a transaction: no signing or broadcast adapter is present. Replace the placeholder SHA-256 passphrase hash in `app.js` before configuring any testnet integration. The unlock stores only `iaw_admin_unlocked = "1"` in the current tab's `sessionStorage`.
- **Genders Law & Legacy:** named in the interface for contextual reference only. The project claims no affiliation, endorsement, license, ownership, or right to reproduce third-party material. Applicable rights remain with their respective holders; no third-party source text is included as part of this simulation attribution.

## Brand system

The root `LOGOIAW.jpg` is used in the linked header, hero identity card, footer badge, and browser favicon. Content images use their natural aspect ratio with `object-fit: contain`; the header and footer show a compact `IAW` fallback if the image cannot load. The interface palette follows the logo's midnight navy (`#0B1F3A`, `#0F2744`), ocean blue (`#0284C7`), electric cyan (`#00E5FF`), crisp white/slate surfaces, and emerald/amber/red policy states. Inter and JetBrains Mono lead the font stacks where installed, with system monospace/sans-serif fallbacks; no remote font request is required.

## Run locally

Open `index.html` in a modern browser. Web Crypto SHA-256 requires a secure context; GitHub Pages supplies HTTPS. No build step or JavaScript runtime dependency is required.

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
