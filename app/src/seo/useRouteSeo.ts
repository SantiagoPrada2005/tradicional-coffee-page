import { useEffect } from 'react';
import { getRouteMeta } from './route-meta';

/**
 * Sincroniza los metadatos del <head> estático con la ruta activa durante la
 * navegación del lado del cliente. Actualiza las etiquetas existentes (las que
 * genera el build) en lugar de crear duplicados.
 */
const setMeta = (selector: string, attr: 'content' | 'href', value: string) => {
  document.head.querySelector(selector)?.setAttribute(attr, value);
};

export function useRouteSeo(pathname: string): void {
  useEffect(() => {
    const meta = getRouteMeta(pathname);

    document.title = meta.title;
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('link[rel="canonical"]', 'href', meta.canonical);
    setMeta('meta[property="og:url"]', 'content', meta.canonical);
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[name="twitter:title"]', 'content', meta.title);
    setMeta('meta[name="twitter:description"]', 'content', meta.description);
    setMeta(
      'meta[name="robots"]',
      'content',
      meta.indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
    );
  }, [pathname]);
}
