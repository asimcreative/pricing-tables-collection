# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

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
