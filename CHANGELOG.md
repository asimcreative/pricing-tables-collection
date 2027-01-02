# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Fixed

- Feature comparison table: printing the page or saving it as PDF kept the on-screen scroll box, so rows and columns outside it were left out. In print the scroll limits, the minimum width and the sticky header are now switched off.

### Security

- The local preview server (`npm start`, `scripts/serve.mjs`) served hidden files such as `/.git/config` and `/.git/HEAD`, also when the dot was hidden behind an encoded backslash (`/%5C.git%5Cconfig`). Any path with a segment that starts with a dot now gets 404. The server already listened on 127.0.0.1 only, so this was reachable from the same machine, not the network.

## 1.0.1 - 2026-12-21

### Fixed

- Monthly / yearly toggle: the copy says yearly billing saves 20% on every plan, but Basic went from $12 to $10 a month, a 16.7% saving. Basic is now $15 monthly or $12 a month billed yearly ($144), and a test checks every plan against the advertised saving and yearly total.
- Billing toggle, currency switch, hourly estimator and the gallery's tag filter: the selected option looked the same as the others in Windows high contrast mode, which removes background colours. It now uses the system highlight colours there.
- Enterprise contact form: a name made of spaces only was accepted and answered with "Thanks , a specialist will reply". It is refused with a message now. The confirmation is also cleared when the visitor starts a new request, instead of staying next to an incomplete form.
- README screenshot retaken so it shows the corrected Basic price.

## 1.0.0 - 2026-12-16

First public release.

### Added

- **SaaS three-tier** pricing table with a highlighted *Most popular* plan and included / excluded features.
- **Monthly / yearly toggle** built on native radios, with prices from data attributes, a savings badge and screen reader announcements.
- **Feature comparison table** with caption, grouped rows, sticky header and feature column, and a keyboard-scrollable region.
- **PKR / USD currency switch** formatted with `Intl.NumberFormat` for Pakistan and the US.
- **Enterprise contact card** with a *Talk to sales* panel and an accessible demo form.
- **Dark glassmorphism** cards with backdrop blur, gradient blobs, a gradient border and a solid fallback.
- **Minimal typographic** table in serif type with hairline rules.
- **Agency packages** with deliverables and timeline bars.
- **Freelancer hourly rates** with an hours estimator using a range input and an `<output>` element.
- **Neo-brutalist** table with hard shadows, loud colours and a sticker badge.
- Gallery page with scaled live previews, a tag filter and Copy HTML / CSS / JS buttons that work on GitHub Pages and from disk.
- Build script for the gallery with a `--check` mode, and a local preview server (`npm start`).
- Test suite: html-validate (recommended preset) plus `node:test` checks for files and snippet markers, external requests, unique ids, ARIA references, text alternatives, form labels, table semantics, reduced motion and gallery SEO tags.
