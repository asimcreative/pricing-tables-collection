import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { read, manifest, pages, tags, elements, textOf, ids, markupOnly, tableFiles } from './helpers.mjs';

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:)?\/\//i;

for (const { name, html } of pages()) {
  test(`${name}: document basics for SEO and accessibility`, () => {
    assert.match(html, /^<!DOCTYPE html>/);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta charset="utf-8">/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
    assert.match(html, /<title>[^<]{10,}<\/title>/, 'needs a descriptive <title>');
    const description = tags(html, 'meta').find((meta) => meta.attrs.name === 'description');
    assert.ok(description && description.attrs.content.length >= 70, 'needs a useful meta description');
    assert.equal(elements(html, 'h1').length, 1, 'needs exactly one h1');
    assert.ok(elements(html, 'main').length === 1, 'needs one <main>');
  });

  test(`${name}: makes no external requests`, () => {
    const loaders = ['link', 'script', 'img', 'iframe', 'source', 'use', 'audio', 'video', 'embed', 'object', 'track', 'image'];
    for (const tagName of loaders) {
      for (const tag of tags(html, tagName)) {
        if (tagName === 'link' && tag.attrs.rel === 'canonical') continue;
        for (const attr of ['src', 'href', 'srcset', 'data', 'xlink:href', 'poster']) {
          const value = tag.attrs[attr];
          if (value !== undefined) assert.doesNotMatch(value, EXTERNAL, `${tag.raw} loads a remote file`);
        }
      }
    }
    for (const form of tags(html, 'form')) {
      assert.doesNotMatch(form.attrs.action ?? '', EXTERNAL, 'forms must not post to another site');
    }
    assert.doesNotMatch(markupOnly(html), /style="[^"]*url\(/i, 'no background images in inline styles');
    assert.doesNotMatch(html, /@import/i);
  });

  test(`${name}: ids are unique and references point at real ids`, () => {
    const all = ids(html);
    const duplicates = all.filter((id, index) => all.indexOf(id) !== index);
    assert.deepEqual(duplicates, [], `duplicate ids: ${duplicates.join(', ')}`);

    const known = new Set(all);
    for (const tag of tags(html, '[a-z][a-z0-9-]*')) {
      for (const attr of ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls']) {
        if (tag.attrs[attr] === undefined) continue;
        for (const ref of tag.attrs[attr].split(/\s+/).filter(Boolean)) {
          assert.ok(known.has(ref), `${attr}="${ref}" has no matching id`);
        }
      }
      // Demo call-to-action links may point at placeholder anchors, but skip links must work.
      if (tag.attrs.class?.includes('skip')) {
        assert.ok(known.has(tag.attrs.href.slice(1)), 'skip link target missing');
      }
    }
  });

  test(`${name}: images, icons, links and buttons have text alternatives`, () => {
    for (const img of tags(html, 'img')) {
      assert.ok(img.attrs.alt !== undefined, `${img.raw} needs alt`);
    }

    for (const svg of elements(html, 'svg')) {
      const hidden = svg.attrs['aria-hidden'] === 'true';
      const named = svg.attrs.role === 'img' && (svg.attrs['aria-label'] || svg.attrs['aria-labelledby'] || /<title\b/.test(svg.inner));
      assert.ok(hidden || named, 'each <svg> must be aria-hidden="true" or role="img" with a name');
    }

    for (const link of elements(html, 'a')) {
      assert.ok(textOf(link.inner) || link.attrs['aria-label'], `link to ${link.attrs.href} has no text`);
    }

    for (const button of elements(html, 'button')) {
      assert.ok(textOf(button.inner) || button.attrs['aria-label'], 'button has no accessible name');
      assert.ok(button.attrs.type, 'buttons need an explicit type');
    }
  });

  test(`${name}: form controls are labelled and toggles expose state`, () => {
    const labelled = new Set(tags(html, 'label').map((label) => label.attrs.for));
    for (const control of [...tags(html, 'input'), ...tags(html, 'select'), ...tags(html, 'textarea')]) {
      if (control.attrs.type === 'hidden') continue;
      const named = labelled.has(control.attrs.id) || control.attrs['aria-label'] || control.attrs['aria-labelledby'];
      assert.ok(named, `${control.raw} needs a label`);
    }

    for (const fieldset of elements(html, 'fieldset')) {
      assert.match(fieldset.inner, /<legend\b/, 'radio groups need a <legend>');
    }

    for (const tag of tags(html, '[a-z][a-z0-9-]*')) {
      if (tag.attrs.role === 'switch') assert.ok(tag.attrs['aria-checked'], 'role="switch" needs aria-checked');
      if (tag.attrs.role === 'tab') assert.ok(tag.attrs['aria-selected'], 'role="tab" needs aria-selected');
    }

    for (const filter of tags(html, 'button').filter((button) => button.attrs.class?.includes('filter'))) {
      assert.match(filter.attrs['aria-pressed'] ?? '', /^(true|false)$/, 'filter buttons need aria-pressed');
    }
  });

  test(`${name}: data tables have a caption and scoped headers`, () => {
    for (const table of elements(html, 'table')) {
      assert.match(table.inner, /<caption\b[^>]*>[^<]{10,}/, 'table needs a caption');
      for (const th of tags(table.inner, 'th')) {
        assert.ok(['col', 'row', 'colgroup', 'rowgroup'].includes(th.attrs.scope), `${th.raw} needs scope`);
      }
    }
  });
}

for (const { slug } of manifest) {
  test(`${slug}: CSS and JS stay local, focus is visible, motion is optional`, () => {
    const { html, css, js } = tableFiles(slug);

    assert.doesNotMatch(css, /@import/i, 'no @import');
    for (const [, url] of css.matchAll(/url\(\s*['"]?([^'")]+)/gi)) {
      assert.ok(url.startsWith('data:') || !EXTERNAL.test(url), `remote url() in CSS: ${url}`);
    }
    assert.doesNotMatch(css, /@font-face/i, 'use system fonts only');
    assert.match(css, /:focus-visible/, 'needs visible focus styles');
    if (/\b(transition|animation)\s*:/.test(css)) {
      assert.match(css, /@media \(prefers-reduced-motion: reduce\)/, 'motion needs a reduced-motion override');
    }
    if (/:checked\s*\+/.test(css)) {
      // The radio itself is visually hidden, and high contrast mode drops the label's background.
      assert.match(css, /@media \(forced-colors: active\) \{\s*[^{}]*:checked \+ [^{}]*\{[^}]*Highlight;/, 'the selected option needs a forced-colors style');
    }

    if (js !== null) {
      assert.doesNotMatch(js, /\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket|\beval\s*\(/, 'no network calls or eval');
      assert.doesNotMatch(js, /https?:\/\//, 'no remote URLs in scripts');
    }

    // Interactive designs must be usable before (or without) JavaScript:
    // controls that need JS start hidden and the default prices are in the markup.
    if (js !== null && /data-(billing|currency)/.test(html)) {
      assert.match(html, /<fieldset[^>]*\bhidden\b/, 'JS-only switch should start hidden');
      const priced = elements(html, 'span').filter((span) => span.attrs['data-monthly'] || span.attrs['data-pkr']);
      assert.ok(priced.length >= 3, 'expected switchable prices');
      for (const span of priced) {
        const shown = textOf(span.inner);
        if (span.attrs['data-monthly']) assert.equal(shown, span.attrs['data-monthly'], 'markup must show the monthly price');
        if (span.attrs['data-pkr']) assert.equal(shown, 'Rs ' + Number(span.attrs['data-pkr']).toLocaleString('en-US'), 'markup must show the PKR price');
      }
      assert.match(html, /aria-live="polite"/, 'price changes must be announced');
    }
  });
}

test('gallery: SEO tags, canonical URL and credit', () => {
  const [gallery] = pages();
  const html = gallery.html;
  const canonical = 'https://asimcreative.github.io/pricing-tables-collection/';
  assert.match(html, new RegExp(`<link rel="canonical" href="${canonical}">`));
  for (const property of ['og:title', 'og:description', 'og:type']) {
    assert.match(html, new RegExp(`<meta property="${property}" content="[^"]{4,}">`), `${property} missing`);
  }
  assert.match(html, new RegExp(`<meta property="og:url" content="${canonical}">`));
  assert.match(html, /<meta name="twitter:card" content="summary(_large_image)?">/);
  assert.match(html, /Built by <a href="https:\/\/www\.asimsaleem\.dev">Muhammad Asim Saleem<\/a>/);
  assert.equal(elements(html, 'h2').length >= 1, true, 'needs section headings');
  assert.match(html, /class="g-skip" href="#designs"/, 'needs a skip link');
});

test('billing-toggle: every plan really saves the advertised 20% when billed yearly', () => {
  const html = pages().find((page) => page.name === 'tables/billing-toggle/index.html').html;
  assert.match(html, /save 20% on every plan/);
  const money = (text) => Number(text.replace(/[^\d.]/g, ''));
  const amounts = [...html.matchAll(/class="pt-bill__amount" data-monthly="([^"]+)" data-yearly="([^"]+)"/g)];
  const totals = [...html.matchAll(/data-yearly="Billed ([^"]+) once a year"/g)].map((m) => money(m[1]));
  assert.ok(amounts.length >= 2, 'expected plan prices');
  assert.equal(totals.length, amounts.length);
  amounts.forEach(([, monthly, yearly], index) => {
    const saving = 1 - money(yearly) / money(monthly);
    assert.ok(saving >= 0.2 - 1e-9, `${monthly} -> ${yearly} saves only ${(saving * 100).toFixed(1)}%`);
    assert.equal(totals[index], money(yearly) * 12, `yearly total for ${yearly} per month`);
  });
});

test('enterprise-contact: a name of spaces is refused and an old confirmation is cleared', () => {
  const listeners = {};
  const status = { textContent: '' };
  const nameField = { value: '', error: '', setCustomValidity(message) { this.error = message; } };
  const form = {
    elements: { name: nameField },
    querySelector: () => status,
    addEventListener: (type, handler) => { listeners[type] = handler; },
    checkValidity: () => nameField.value !== '' && nameField.error === '',
    reportValidity() {},
    reset: () => { nameField.value = ''; },
  };
  runInNewContext(read('tables', 'enterprise-contact', 'script.js'), { document: { querySelectorAll: () => [form] } });
  const type = (value) => { nameField.value = value; listeners.input(); };
  const submit = () => listeners.submit({ preventDefault() {} });

  type('   ');
  submit();
  assert.equal(nameField.error, 'Enter your full name.');
  assert.equal(status.textContent, '');

  type(' Sana  Khan ');
  submit();
  assert.match(status.textContent, /^Thanks Sana, /);

  type('B');
  assert.equal(status.textContent, '', 'the confirmation belongs to the request already sent');
});

test('feature comparison: the scroll region is released for printing', () => {
  const css = read('tables/feature-comparison/style.css').replace(/\r\n/g, '\n');
  const print = css.slice(css.indexOf('@media print'));
  assert.ok(css.includes('@media print'), 'needs print styles');
  assert.match(print, /\.pt-cmp__scroll \{[^}]*max-height: none;[^}]*overflow: visible;/);
  assert.match(print, /\.pt-cmp__table \{[^}]*min-width: 0;/);
  assert.match(print, /thead th\.pt-cmp__corner \{[^}]*position: static;/);
});
