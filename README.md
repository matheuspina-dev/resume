# Matheus Pina — Resume / Portfolio

A small, fast, dependency-free personal website built to stand out when applying for
software engineering **internships**. Plain HTML, CSS, and vanilla JavaScript — no build
step, no framework, deploys anywhere static.

## Featured projects

| Project | What it is | Stack |
| --- | --- | --- |
| [Tanager Invoicing](https://github.com/matheuspina-dev/tanager-invoicing) | Multi-tenant invoicing & job-management SaaS with automated PDF billing | Next.js 16, TypeScript, PostgreSQL, Prisma |
| [Task Manager Dashboard](https://github.com/matheuspina-dev/task-manager-fullstack) | Full-stack task dashboard with auth and stats | React 19, Express, MongoDB, Docker |
| [COBOL Payment System](https://github.com/matheuspina-dev/cobol-payment-system) | Batch engine reconciling transactions against a ledger | COBOL (GnuCOBOL), Shell |

## Features that differentiate

- **Multilingual** — switch between American English, Brazilian Portuguese, and Spanish from the header (`🌐`). Choice is remembered (`localStorage`) and defaults to the browser language. All prose, the typing animation, and the copy toast are translated. Strings live in `i18n.js`.
- **Dark / light theme** toggle, remembered across visits (`localStorage`) and respects OS preference.
- **One-click "Resume ↓"** — a print stylesheet turns the page into a clean, one-column PDF/printout.
- **Interactive project filtering** by technology (Full-stack, TypeScript, React, COBOL).
- **Typing animation** and animated stat counters in the hero.
- **Copy-email** button with toast confirmation.
- **Scroll-reveal** animations via `IntersectionObserver`.
- **Accessible**: skip link, semantic landmarks, `prefers-reduced-motion` support, keyboard-friendly.
- **Responsive** from mobile to desktop.

## Run locally

It's a static site — just open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Structure

```
index.html   markup & content
styles.css   theme tokens, layout, print styles
i18n.js      translation strings (en / pt-BR / es)
script.js    language, theme, typing, filtering, counters, copy, reveal
```
