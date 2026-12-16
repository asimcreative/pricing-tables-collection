// Small, dependency-free helpers for reading the pages in tests.
// The markup in this repo is hand written and well formed, so a few careful
// regular expressions are enough; html-validate covers full HTML parsing.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));

export const read = (...parts) => readFileSync(join(root, ...parts), 'utf8');
export const exists = (...parts) => existsSync(join(root, ...parts));

export const manifest = JSON.parse(read('collection.json'));

export function tableFolders() {
  return readdirSync(join(root, 'tables')).filter((name) => statSync(join(root, 'tables', name)).isDirectory());
}

// Every HTML page that ships: the gallery plus each table.
export function pages() {
  return [
    { name: 'index.html', html: read('index.html') },
    ...manifest.map((item) => ({
      name: `tables/${item.slug}/index.html`,
      html: read('tables', item.slug, 'index.html'),
    })),
  ];
}

// Drop comments and the contents of script/style elements so their text is not
// mistaken for markup.
export function markupOnly(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, '$1$2')
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, '$1$2');
}

export function parseAttributes(source) {
  const attributes = {};
  const pattern = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = pattern.exec(source))) {
    attributes[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attributes;
}

// All opening tags of a given name, with parsed attributes.
export function tags(html, name) {
  const pattern = new RegExp(`<${name}\\b([^>]*)>`, 'gi');
  return [...markupOnly(html).matchAll(pattern)].map((match) => ({
    raw: match[0],
    attrs: parseAttributes(match[1]),
  }));
}

// Elements with their inner HTML (does not handle nesting of the same tag).
export function elements(html, name) {
  const pattern = new RegExp(`<${name}\\b([^>]*)>([\\s\\S]*?)</${name}>`, 'gi');
  return [...markupOnly(html).matchAll(pattern)].map((match) => ({
    attrs: parseAttributes(match[1]),
    inner: match[2],
  }));
}

export const textOf = (inner) =>
  inner
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/gi, ' x ')
    .replace(/\s+/g, ' ')
    .trim();

export function ids(html) {
  return tags(html, '[a-z][a-z0-9-]*')
    .map((tag) => tag.attrs.id)
    .filter((id) => id !== undefined);
}

export function tableFiles(slug) {
  const dir = join('tables', slug);
  return {
    html: read(dir, 'index.html'),
    css: read(dir, 'style.css'),
    js: exists(dir, 'script.js') ? read(dir, 'script.js') : null,
  };
}
