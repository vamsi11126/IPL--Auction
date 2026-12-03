export const SITE_URL = 'https://cricker-auction.vercel.app';
export const SITE_NAME = 'CrickAuction';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

/**
 * Normalize a route path into a canonical production URL.
 * Strips trailing slashes for non-root paths and omits query/hash params.
 */
export function buildCanonicalUrl(path = '/') {
  const raw = typeof path === 'string' && path.trim() ? path.trim() : '/';
  const cleanPath = raw.split('?')[0].split('#')[0];
  if (cleanPath === '/' || cleanPath === '') {
    return `${SITE_URL}/`;
  }
  const normalized = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return `${SITE_URL}${normalized.replace(/\/+$/, '')}`;
}

/**
 * Build a Schema.org BreadcrumbList JSON-LD object.
 */
export function buildBreadcrumbSchema(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

/**
 * Update or insert a <meta> tag in document.head.
 */
export function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Update or insert a <link> tag in document.head.
 */
export function upsertLink(rel, href) {
  if (!href) return;
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}
