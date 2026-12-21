# Pricing Tables Collection: 10 free HTML and CSS pricing table templates

Pricing Tables Collection is a free, open-source set of ten responsive, accessible **pricing table designs** in plain HTML, modern CSS and a few lines of vanilla JavaScript where a toggle or calculator needs it. No frameworks, no CDN, no web fonts, no build step to use them. Preview each design live, press **Copy HTML**, **Copy CSS** (and **Copy JS**) and paste it into your project. Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

**Live demo:** <https://asimcreative.github.io/pricing-tables-collection/>

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen.svg)
![HTML and CSS](https://img.shields.io/badge/made%20with-HTML%20%2B%20CSS-orange.svg)
[![CI](https://github.com/asimcreative/pricing-tables-collection/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/pricing-tables-collection/actions/workflows/ci.yml)

```bash
git clone https://github.com/asimcreative/pricing-tables-collection.git
```

![Pricing Tables Collection gallery showing live previews of the SaaS three-tier and monthly/yearly toggle pricing tables with copy buttons](docs/screenshot.png)

Each design has its own look (palette, type, layout and details), not one card recoloured ten times. Icons and illustrations are inline SVG drawn for this project, so there are no images to license.

## The designs

| Design | What makes it useful | Demo |
| --- | --- | --- |
| **SaaS three-tier** (`tables/saas-three-tier/`) | Starter / Pro / Business cards, a raised *Most popular* plan, included and excluded features | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/saas-three-tier/) |
| **Monthly / yearly toggle** (`tables/billing-toggle/`) | Segmented switch built on native radios, prices swap from data attributes, the change is announced, *Save 20%* badge | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/billing-toggle/) |
| **Feature comparison table** (`tables/feature-comparison/`) | Real `<table>` with caption, grouped rows, sticky plan header and sticky feature column, keyboard-scrollable region | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/feature-comparison/) |
| **PKR / USD currency switch** (`tables/currency-switch/`) | Rupees or dollars, formatted with `Intl.NumberFormat` (`en-PK` and `en-US`), example exchange values | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/currency-switch/) |
| **Enterprise contact card** (`tables/enterprise-contact/`) | Self-serve plans plus a custom Enterprise card that leads to a *Talk to sales* panel with a labelled demo form | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/enterprise-contact/) |
| **Dark glassmorphism** (`tables/glassmorphism-dark/`) | Frosted cards with `backdrop-filter`, drifting CSS gradient blobs, glowing gradient border, solid fallback | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/glassmorphism-dark/) |
| **Minimal typographic** (`tables/minimal-typographic/`) | Serif type, hairline rules and whitespace in a row layout that stacks on phones | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/minimal-typographic/) |
| **Agency packages** (`tables/agency-packages/`) | Fixed-price Starter / Growth / Scale project packages with deliverables and timeline bars | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/agency-packages/) |
| **Freelancer hourly rates** (`tables/freelancer-hourly/`) | Hourly rate cards and an estimator: pick a rate, drag the hours slider, read the total in an `<output>` | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/freelancer-hourly/) |
| **Neo-brutalist** (`tables/neo-brutalist/`) | Thick borders, hard offset shadows, loud colours, a sticker badge and press-down buttons | [Open](https://asimcreative.github.io/pricing-tables-collection/tables/neo-brutalist/) |

Every design:

- Lives in its own folder (`index.html` + `style.css`, plus `script.js` only when it needs one) and shares nothing with the others.
- Uses semantic markup: a `<section>` with a heading, one `<article>` or list item per plan, real lists for features and a real `<table>` for comparisons.
- Gives icons a text alternative (*Not included:* before crossed-out features) and hides purely decorative SVG from screen readers.
- Has visible `:focus-visible` styles, AA colour contrast and a `prefers-reduced-motion` override for every transition and animation. The selected option of each switch stays visible in Windows high contrast mode (`forced-colors`).
- Works without JavaScript: the default prices are in the markup and JS-only controls stay hidden until the script runs.
- Uses class names with a short prefix (`pt-saas__`, `pt-bill__` ...) so it will not clash with your existing CSS.

## How to use

### Copy from the gallery

1. Open the [live gallery](https://asimcreative.github.io/pricing-tables-collection/).
2. Press **Copy HTML** on a design and paste it where the pricing section should go.
3. Press **Copy CSS** and add it to your stylesheet (or save it as its own file).
4. If the design has a **Copy JS** button, add that script just before `</body>`.

**Copy HTML** copies only the `<section>` between the `<!-- snippet:start -->` and `<!-- snippet:end -->` markers. The CSS file also contains a small `body` rule for the demo page; drop it if your site already styles `body`.

### Or copy the folder

Each folder under `tables/` is a complete page. Copy the folder, open `index.html` in a browser and edit.

### Change prices, colours and currencies

- **Colours:** each design defines custom properties at the top of its root class, for example `.pt-saas { --pt-accent: #4f46e5; }`.
- **Monthly / yearly:** every element with both `data-monthly` and `data-yearly` gets its text swapped. Put the monthly value in the markup too, so it shows without JS:

  ```html
  <span class="pt-bill__amount" data-monthly="$24" data-yearly="$19">$24</span>
  ```

- **PKR / USD:** prices are plain numbers in `data-pkr` and `data-usd`; `script.js` formats them with `Intl.NumberFormat`. The USD values are example conversions, so set your own. To add a currency, add a radio button, a `data-*` attribute and an entry in the `formats` object.

  ```html
  <span class="pt-cur__amount" data-pkr="12999" data-usd="46">Rs 12,999</span>
  ```

- **Freelancer estimator:** each rate is a radio button whose `value` is the hourly price; `data-min-hours` sets a minimum (the retainer starts at 40 hours). The slider range comes from the `min`, `max` and `step` attributes.
- **Enterprise form:** the demo script only shows a thank-you message. Point the form at your own endpoint or replace the submit handler.

## Local development

```bash
npm install     # installs html-validate (the only dev dependency)
npm start       # preview at http://127.0.0.1:8080/
npm run build   # rebuild index.html after changing a table or collection.json
npm test        # validate HTML, check the gallery is current, run the tests
```

The gallery (`index.html`) is built by `scripts/build.mjs` from `gallery/template.html`, `collection.json` and the files in `tables/`. It embeds the source of every design so the copy buttons work on GitHub Pages and when the file is opened straight from disk.

`npm test` runs:

- **html-validate** on the gallery and every table page.
- A freshness check that fails if `index.html` was not rebuilt.
- Node's built-in test runner (`test/*.test.mjs`): every design has its HTML, CSS and snippet markers; no external requests (remote scripts, styles, images, fonts, `@import`, `fetch`); unique ids and valid `for` / `aria-*` references; alt text, SVG names, link and button names; labelled form controls and legends; captions and scoped headers in tables; focus styles and reduced-motion overrides; and the gallery's SEO tags.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari (desktop and mobile). Newer CSS is used with fallbacks:

- `backdrop-filter` sits inside `@supports`; without it the glass cards become solid dark cards.
- CSS `content` alt text (`content: "\2713" / ""`) falls back to the plain declaration in older browsers.
- `position: sticky` in the comparison table degrades to a normal scrolling table.

## FAQ

### Are these pricing tables free to use?

Yes. The collection is MIT licensed, so you can use the designs in personal and commercial projects.

### Do I need a framework, CDN or build step?

No. Each design is plain HTML and CSS, with a few lines of vanilla JavaScript only where a toggle, form or estimator needs it. There are no CDNs, web fonts or runtime dependencies.

### Do the pricing tables work without JavaScript?

Yes. The default prices are in the markup, and controls that need JavaScript stay hidden until the script runs.

### How do I add a pricing table to my website?

Press **Copy HTML** in the gallery and paste the section where your pricing should go, press **Copy CSS** and add it to your stylesheet, and if the design has a **Copy JS** button, add that script just before `</body>`.

### Can I show prices in Pakistani rupees?

Yes. The PKR / USD currency switch formats plain numbers with `Intl.NumberFormat` for `en-PK` and `en-US`. The dollar values are example conversions, so set your own.

### Does the enterprise contact form send data?

No. The demo script only shows a thank-you message. Point the form at your own endpoint or replace the submit handler.

## Contributing

Ideas and fixes are welcome.

1. Fork the repository and create a branch.
2. Add a new design as `tables/<slug>/index.html` and `tables/<slug>/style.css` (plus `script.js` if needed), wrap the copyable `<section>` in snippet markers, and add an entry to `collection.json`.
3. Run `npm run build` and `npm test`.
4. Open a pull request with a screenshot of the design on desktop and on a phone.

Please keep designs self-contained, dependency free and accessible.

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem. Use the designs in personal and commercial projects.

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).
