import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_URL, buildCanonicalUrl, buildBreadcrumbSchema } from '../src/lib/seo.js';

test('buildCanonicalUrl normalizes root, trailing slashes, and query params', () => {
  assert.equal(buildCanonicalUrl('/'), `${SITE_URL}/`);
  assert.equal(buildCanonicalUrl(''), `${SITE_URL}/`);
  assert.equal(buildCanonicalUrl('/guide'), `${SITE_URL}/guide`);
  assert.equal(buildCanonicalUrl('/guide/'), `${SITE_URL}/guide`);
  assert.equal(buildCanonicalUrl('/rooms?tab=new#top'), `${SITE_URL}/rooms`);
  assert.equal(buildCanonicalUrl('about'), `${SITE_URL}/about`);
});

test('buildBreadcrumbSchema produces valid Schema.org BreadcrumbList items', () => {
  const schema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Game Guide', path: '/guide' },
  ]);

  assert.equal(schema['@type'], 'BreadcrumbList');
  assert.equal(schema.itemListElement.length, 2);
  assert.deepEqual(schema.itemListElement[0], {
    '@type': 'ListItem',
    position: 1,
    name: 'Home',
    item: `${SITE_URL}/`,
  });
  assert.deepEqual(schema.itemListElement[1], {
    '@type': 'ListItem',
    position: 2,
    name: 'Game Guide',
    item: `${SITE_URL}/guide`,
  });
});
