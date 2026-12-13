# InnovativeApp.world

**SIMULATION DEMO ONLY — NOT LIVE MAINNET SETTLEMENT**

InnovativeApp.world is a static, browser-only fee and payload calculator for illustrative payment-flow blueprints. It is **100% owned by Innovative App World LLC**. The page renders without an external JavaScript dependency and does not initiate, settle, custody, or transmit payments.

The interface performs deterministic client-side fee, net-settlement, UTF-8 payload-size, and SHA-256 calculations from the current inputs. Standard non-RLUSD fees use `amount × 0.0033` (33 bps); the RLUSD-involved path charges zero. Payloads are limited to 1,024 UTF-8 bytes and hashed with Web Crypto SHA-256, with a local JavaScript fallback. Inputs are processed in the browser only; use synthetic text and never enter personal data.

## Operating boundaries

- **Simulation only:** all visitor-facing runs are local previews. No blockchain, wallet, signing service, or transaction-broadcast integration is included.
- **Independent and non-custodial:** InnovativeApp.world is not an official Ripple, XRPL Foundation (XRPLF), or Evernorth product. It never holds user private keys, funds, or raw PII.
- **Illustrative Reference Blueprints:** banking and retail corridor names are examples only, not claims of partnerships, live routes, or availability.
- **Privacy and payloads:** payload input is not sent or stored and is limited to **at most 1,024 UTF-8 bytes**. Common email and phone patterns are rejected, but that check is not a guarantee of PII detection; use synthetic, non-identifying text only.
- **Fees:** **0.00% (0 bps)** whenever RLUSD is involved or exchanged for RLUSD; otherwise the standard baseline is **0.33% (33 bps)**, routed to `raMQedfvpoGgi1bGjpYc94ka5NH4UA3H7c`. The demo never applies a 0.75% fee.
- **Testnet execution:** no live execution controls or signing/broadcast integration are available in this static calculator.
- **Genders Law & Legacy:** named in the interface for contextual reference only. The project claims no affiliation, endorsement, license, ownership, or right to reproduce third-party material. Applicable rights remain with their respective holders; no third-party source text is included as part of this simulation attribution.

## Brand system

The root `LOGOIAW.jpg` is used in the header, brand card, and browser favicon. Images preserve their aspect ratio; the header and brand card show a compact `IAW` fallback if the image cannot load. The interface uses midnight navy (`#0B1F3A`, `#0F2744`), ocean blue (`#0284C7`), electric cyan (`#00E5FF`), and crisp white/slate surfaces with system-font fallbacks.

## Run locally

Open `index.html` in a modern browser. Web Crypto SHA-256 is used when available; the built-in JavaScript fallback works without it. No build step, external script, or runtime dependency is required.

## Guided simulation modules

The page includes step-by-step sections for the calculator, presets and a 15-corridor math batch, local creator-profile JSON import/export, a reorderable custom rail, simulation-only compliance flags, an ITL™ certificate and MPT metadata preview, and a searchable in-memory marketplace. Results are illustrative and are neither submitted to a ledger nor uploaded to GitHub.

The Persona & Use-Case Simulator adds one-tap institutional compliance, XRPL/Xahau modular-rail, and RLUSD liquidity lenses. Each card updates local scenario state and preview outputs; institution and company names are illustrative references only and imply no affiliation.

The AI Agent Assistant is a deterministic offline guide, not a connected language model. It has no API key or external service. Contextual actions and prompt suggestions explain the fee rules, byte/PII checks, profile JSON workflow, path ordering, jurisdiction tags, certificates, and marketplace steps.

Profiles use `profiles/<slug>.json`; see [`profiles/README.md`](profiles/README.md) and [`profiles/demo-creator.json`](profiles/demo-creator.json). The static application only imports/exports local files. To publish changes, review the JSON and create a GitHub pull request or issue manually; never place GitHub write tokens or wallet secrets in public files.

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
