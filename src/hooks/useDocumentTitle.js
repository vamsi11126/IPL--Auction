import { useEffect } from 'react';
import { buildCanonicalUrl, upsertLink, upsertMeta } from '../lib/seo';

const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const NOINDEX_ROBOTS = 'noindex, nofollow';

/**
 * Hook to manage document title, meta description, canonical URL,
 * Open Graph / Twitter tags, robots directives, and optional route JSON-LD.
 *
 * Helps maintain SEO integrity while preventing Google AdSense and search crawlers
 * from serving ads or indexing non-content screens (lobbies, live auction rooms, admin).
 */
export function useDocumentTitle(title, description, noIndex = false, options = {}) {
  const { canonicalPath, schema, ogType = 'website' } = options;
  const serializedSchema = schema ? JSON.stringify(schema) : '';

  useEffect(() => {
    if (title) {
      document.title = title;
      upsertMeta('property', 'og:title', title);
      upsertMeta('name', 'twitter:title', title);
    }

    if (description) {
      upsertMeta('name', 'description', description);
      upsertMeta('property', 'og:description', description);
      upsertMeta('name', 'twitter:description', description);
    }

    upsertMeta('name', 'robots', noIndex ? NOINDEX_ROBOTS : INDEX_ROBOTS);

    const activePath =
      canonicalPath ||
      (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalUrl = buildCanonicalUrl(activePath);

    if (!noIndex) {
      upsertLink('canonical', canonicalUrl);
    }
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:url', canonicalUrl);

    let scriptEl = null;
    if (serializedSchema && !noIndex) {
      scriptEl = document.querySelector('script[data-seo-route="true"]');
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.type = 'application/ld+json';
        scriptEl.setAttribute('data-seo-route', 'true');
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = serializedSchema;
    }

    return () => {
      if (scriptEl && scriptEl.parentNode) {
        scriptEl.parentNode.removeChild(scriptEl);
      }
    };
  }, [title, description, noIndex, canonicalPath, ogType, serializedSchema]);
}

export default useDocumentTitle;
