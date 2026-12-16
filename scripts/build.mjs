#!/usr/bin/env node
// Builds the gallery page (index.html) from gallery/template.html, collection.json
// and the files inside tables/<slug>/.
//
//   npm run build            write index.html
//   node scripts/build.mjs --check   exit 1 if index.html is out of date
//
// The source code of every table is embedded in the page so the Copy buttons
// work on GitHub Pages and when index.html is opened straight from disk.

import { readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const SNIPPET_START = '<!-- snippet:start -->';
const SNIPPET_END = '<!-- snippet:end -->';

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Remove the common leading indentation so copied code starts at column 0.
export function dedent(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const indents = lines.filter((line) => line.trim()).map((line) => line.match(/^ */)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((line) => line.slice(cut)).join('\n') + '\n';
}

// The part of a page people copy: the markup between the snippet markers,
// or the whole file when there are no markers.
export function extractSnippet(html) {
  const start = html.indexOf(SNIPPET_START);
  const end = html.indexOf(SNIPPET_END);
  if (start === -1 || end === -1 || end < start) return html.replace(/\r\n/g, '\n');
  return dedent(html.slice(start + SNIPPET_START.length, end));
}

const exists = (file) => access(file).then(() => true, () => false);

export async function loadCollection() {
  const items = JSON.parse(await readFile(join(root, 'collection.json'), 'utf8'));
  return Promise.all(
    items.map(async (item) => {
      const dir = join(root, 'tables', item.slug);
      const html = await readFile(join(dir, 'index.html'), 'utf8');
      const css = await readFile(join(dir, 'style.css'), 'utf8');
      const hasJs = await exists(join(dir, 'script.js'));
      const js = hasJs ? await readFile(join(dir, 'script.js'), 'utf8') : null;
      return {
        ...item,
        sources: {
          html: extractSnippet(html),
          css: css.replace(/\r\n/g, '\n'),
          ...(js ? { js: js.replace(/\r\n/g, '\n') } : {}),
        },
      };
    }),
  );
}

function card(item) {
  const { slug, title, description, tags, sources } = item;
  const name = escapeHtml(title);
  const page = `tables/${slug}/index.html`;
  const copyButton = (part, label) =>
    `            <button type="button" class="g-copy" data-slug="${slug}" data-part="${part}">${label}<span class="g-sr"> for ${name}</span></button>`;

  return [
    `      <li class="g-card" data-tags="${escapeHtml(tags.join('|'))}">`,
    `        <article aria-labelledby="g-title-${slug}">`,
    `          <div class="g-frame">`,
    `            <iframe src="${page}" title="Live preview of the ${name} pricing table" loading="lazy" tabindex="-1"></iframe>`,
    `          </div>`,
    `          <div class="g-body">`,
    `            <h3 id="g-title-${slug}" class="g-name">${name}</h3>`,
    `            <p class="g-desc">${escapeHtml(description)}</p>`,
    `            <ul class="g-tags" aria-label="Tags">`,
    ...tags.map((tag) => `              <li>${escapeHtml(tag)}</li>`),
    `            </ul>`,
    `          </div>`,
    `          <div class="g-actions">`,
    `            <a class="g-open" href="${page}">Open full page<span class="g-sr">: ${name}</span></a>`,
    copyButton('html', 'Copy HTML'),
    copyButton('css', 'Copy CSS'),
    ...(sources.js ? [copyButton('js', 'Copy JS')] : []),
    `          </div>`,
    `        </article>`,
    `      </li>`,
  ].join('\n');
}

export async function buildGallery() {
  const items = await loadCollection();
  const template = await readFile(join(root, 'gallery', 'template.html'), 'utf8');
  const tags = [...new Set(items.flatMap((item) => item.tags))].sort();

  const sources = Object.fromEntries(items.map((item) => [item.slug, item.sources]));
  // Escape "<" so the JSON can never close the surrounding script element.
  const json = JSON.stringify(sources)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  const filters = tags
    .map((tag) => `        <button type="button" class="g-filter" data-tag="${escapeHtml(tag)}" aria-pressed="false">${escapeHtml(tag)}</button>`)
    .join('\n');

  const values = {
    COUNT: String(items.length),
    FILTERS: filters,
    CARDS: items.map(card).join('\n'),
    SOURCES: json,
  };
  // A replacer function keeps "$" in prices from being read as a pattern.
  return template.replace(/\r\n/g, '\n').replace(/\{\{(\w+)\}\}/g, (match, key) => values[key] ?? match);
}

async function main() {
  const output = await buildGallery();
  const target = join(root, 'index.html');

  if (process.argv.includes('--check')) {
    const current = (await exists(target)) ? (await readFile(target, 'utf8')).replace(/\r\n/g, '\n') : '';
    if (current !== output) {
      console.error('index.html is out of date. Run: npm run build');
      process.exit(1);
    }
    console.log('index.html is up to date.');
    return;
  }

  await writeFile(target, output);
  console.log('Wrote index.html');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
