import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manifest, tableFolders, exists, read, tableFiles } from './helpers.mjs';
import { buildGallery, extractSnippet, dedent } from '../scripts/build.mjs';

test('manifest lists each table once with a title, description and tags', () => {
  const slugs = manifest.map((item) => item.slug);
  assert.equal(new Set(slugs).size, slugs.length, 'duplicate slug in collection.json');
  assert.equal(manifest.length, 10, 'expected ten designs');

  for (const item of manifest) {
    assert.match(item.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad slug ${item.slug}`);
    assert.ok(item.title && item.title.length > 3, `${item.slug} needs a title`);
    assert.ok(item.description && item.description.length > 40, `${item.slug} needs a real description`);
    assert.ok(Array.isArray(item.tags) && item.tags.length > 0, `${item.slug} needs tags`);
  }
});

test('every table folder is in the manifest and nothing is missing', () => {
  const folders = tableFolders().sort();
  const slugs = manifest.map((item) => item.slug).sort();
  assert.deepEqual(folders, slugs);
});

for (const { slug } of manifest) {
  test(`${slug}: has its HTML, CSS and one snippet block`, () => {
    assert.ok(exists('tables', slug, 'index.html'), 'index.html missing');
    assert.ok(exists('tables', slug, 'style.css'), 'style.css missing');

    const { html, css, js } = tableFiles(slug);
    assert.equal(html.split('<!-- snippet:start -->').length, 2, 'needs exactly one snippet:start marker');
    assert.equal(html.split('<!-- snippet:end -->').length, 2, 'needs exactly one snippet:end marker');
    assert.ok(html.indexOf('<!-- snippet:start -->') < html.indexOf('<!-- snippet:end -->'), 'markers out of order');

    const snippet = extractSnippet(html);
    assert.match(snippet, /^<section\b/, 'snippet should start with the <section>');
    assert.match(snippet, /<\/section>\n$/, 'snippet should end with </section>');
    assert.ok(css.trim().length > 500, 'style.css looks empty');

    // Self-contained: only its own stylesheet and script, nothing shared.
    assert.match(html, /<link rel="stylesheet" href="style\.css">/);
    assert.doesNotMatch(html, /href="\.\.\//, 'must not load files from outside its folder');
    const usesScript = /<script src="script\.js"><\/script>/.test(html);
    assert.equal(usesScript, js !== null, 'script.js and the <script> tag must go together');
  });
}

test('dedent and extractSnippet produce clean copyable code', () => {
  assert.equal(dedent('\n    <a>\n      <b></b>\n    </a>\n  '), '<a>\n  <b></b>\n</a>\n');
  const page = '<main>\n  <!-- snippet:start -->\n  <section>x</section>\n  <!-- snippet:end -->\n</main>';
  assert.equal(extractSnippet(page), '<section>x</section>\n');
  assert.equal(extractSnippet('<p>no markers</p>'), '<p>no markers</p>');
});

test('gallery page is current and embeds the source of every table', async () => {
  const built = await buildGallery();
  const current = read('index.html').replace(/\r\n/g, '\n');
  assert.equal(current, built, 'index.html is stale, run npm run build');

  const json = current.match(/<script type="application\/json" id="g-sources">([\s\S]*?)<\/script>/);
  assert.ok(json, 'sources block missing');
  assert.doesNotMatch(json[1], /</, 'raw "<" inside the JSON could close the script element');

  const sources = JSON.parse(json[1]);
  for (const { slug } of manifest) {
    const { html, css, js } = tableFiles(slug);
    assert.equal(sources[slug].html, extractSnippet(html));
    assert.equal(sources[slug].css, css.replace(/\r\n/g, '\n'));
    assert.equal(sources[slug].js ?? null, js === null ? null : js.replace(/\r\n/g, '\n'));
    assert.match(current, new RegExp(`src="tables/${slug}/index\\.html"`), `${slug} preview missing`);
    assert.match(current, new RegExp(`data-slug="${slug}" data-part="css"`), `${slug} Copy CSS button missing`);
    if (js !== null) {
      assert.match(current, new RegExp(`data-slug="${slug}" data-part="js"`), `${slug} Copy JS button missing`);
    }
  }
});
