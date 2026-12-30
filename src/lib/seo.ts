import {
  buildWaUrl,
  displayPrice,
  type ArticleRow,
  type ProductRow,
  type SiteSettings,
} from './db';

export interface ProductSchemaDecision {
  type: 'Product' | 'WebPage';
  reason: string;
  eligibleForRichResult: boolean;
}

/**
 * Mirrors paketumrahku.biz.id's strict V7.3 schema guard:
 * Never emit @type=Product without a real numeric price & offer in strict mode,
 * preventing Search Console structured-data errors on consultation-only listings.
 */
export function decideProductSchema(product: ProductRow, settings: SiteSettings): ProductSchemaDecision {
  const hasFixedPrice =
    product.price_mode === 'fixed' && typeof product.price_amount === 'number' && product.price_amount > 0;
  if (settings.seo_strict_mode === 'strict') {
    if (hasFixedPrice) {
      return {
        type: 'Product',
        reason: 'Harga numerik tersedia (eligible Product + Offer)',
        eligibleForRichResult: true,
      };
    }
    return {
      type: 'WebPage',
      reason: 'Mode konsultasi tanpa harga numerik — diturunkan ke WebPage agar bebas error Offer di Search Console',
      eligibleForRichResult: false,
    };
  }
  return {
    type: 'Product',
    reason: 'Mode permissive aktif',
    eligibleForRichResult: hasFixedPrice,
  };
}

export function absUrl(settings: SiteSettings, pathOrUrl: string): string {
  const base = (settings.site_url || 'http://localhost:4321').replace(/\/+$/, '');
  if (!pathOrUrl) return `${base}/`;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl;
  const p = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${p}`;
}

export function baseGraph(settings: SiteSettings) {
  const base = (settings.site_url || 'http://localhost:4321').replace(/\/+$/, '');
  const orgId = `${base}/#organization`;
  const siteId = `${base}/#website`;
  const sameAs = (settings.schema_same_as || '')
    .split(/\r?\n/)
    .map((u) => u.trim())
    .filter((u) => u.startsWith('https://') || u.startsWith('http://'));
  const org: Record<string, unknown> = {
    '@type': settings.schema_org_type === 'LocalBusiness' ? 'LocalBusiness' : 'Organization',
    '@id': orgId,
    name: settings.brand,
    url: base,
  };
  if (settings.schema_legal_name?.trim()) org.legalName = settings.schema_legal_name.trim();
  if (settings.email?.trim()) org.email = settings.email.trim();
  if (settings.address?.trim()) org.address = settings.address.trim();
  if (sameAs.length > 0) org.sameAs = sameAs;
  if (settings.whatsapp_number) {
    org.contactPoint = {
      '@type': 'ContactPoint',
      telephone: `+${settings.whatsapp_number.replace(/\D/g, '')}`,
      contactType: settings.schema_contact_type?.trim() || 'sales',
      areaServed: settings.schema_area_served?.trim() || 'ID',
      availableLanguage: ['Indonesian'],
    };
  }
  return {
    base,
    orgId,
    siteId,
    nodes: [
      org,
      {
        '@type': 'WebSite',
        '@id': siteId,
        url: `${base}/`,
        name: settings.brand,
        publisher: { '@id': orgId },
        inLanguage: 'id-ID',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${base}/cari?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export function buildProductJsonLd(
  product: ProductRow,
  related: ProductRow[],
  settings: SiteSettings,
  canonicalUrl: string,
): Record<string, unknown> {
  const { orgId, siteId, nodes } = baseGraph(settings);
  const decision = decideProductSchema(product, settings);
  const imageUrl = absUrl(settings, product.image);
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;
  const primaryImageId = `${canonicalUrl}#primaryimage`;
  const relatedId = `${canonicalUrl}#related-products`;

  const graph: Record<string, unknown>[] = [...nodes];

  if (related.length > 0) {
    graph.push({
      '@type': 'ItemList',
      '@id': relatedId,
      numberOfItems: related.length,
      itemListElement: related.map((r, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: r.title,
        url: absUrl(settings, `/produk/${r.slug}`),
      })),
    });
  }

  graph.push({
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: absUrl(settings, '/') },
      { '@type': 'ListItem', position: 2, name: 'Produk', item: absUrl(settings, '/produk') },
      ...(product.category_slug && product.category_name
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: product.category_name,
              item: absUrl(settings, `/kategori/${product.category_slug}`),
            },
            { '@type': 'ListItem', position: 4, name: product.title, item: canonicalUrl },
          ]
        : [{ '@type': 'ListItem', position: 3, name: product.title, item: canonicalUrl }]),
    ],
  });

  graph.push({
    '@type': 'ImageObject',
    '@id': primaryImageId,
    contentUrl: imageUrl,
  });

  if (decision.type === 'Product') {
    const productNode: Record<string, unknown> = {
      '@type': 'Product',
      '@id': `${canonicalUrl}#product`,
      name: product.title,
      description: product.seo_description || product.summary,
      image: [imageUrl],
      category: product.category_name || undefined,
      url: canonicalUrl,
      brand: { '@type': 'Brand', name: settings.brand },
    };
    if (product.price_mode === 'fixed' && product.price_amount && product.price_amount > 0) {
      productNode.offers = {
        '@type': 'Offer',
        priceCurrency: settings.schema_price_currency?.trim() || 'IDR',
        price: product.price_amount,
        availability: 'https://schema.org/InStock',
        url: canonicalUrl,
        seller: { '@id': orgId },
      };
    }
    graph.push(productNode);
    graph.push({
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: product.seo_title || `${product.title} - ${settings.brand}`,
      description: product.seo_description || product.summary,
      isPartOf: { '@id': siteId },
      mainEntity: { '@id': `${canonicalUrl}#product` },
      breadcrumb: { '@id': breadcrumbId },
      primaryImageOfPage: { '@id': primaryImageId },
      publisher: { '@id': orgId },
      inLanguage: 'id-ID',
    });
  } else {
    graph.push({
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: product.seo_title || `${product.title} - ${settings.brand}`,
      description: product.seo_description || product.summary,
      isPartOf: { '@id': siteId },
      inLanguage: 'id-ID',
      publisher: { '@id': orgId },
      breadcrumb: { '@id': breadcrumbId },
      primaryImageOfPage: { '@id': primaryImageId },
      ...(related.length > 0 ? { mentions: [{ '@id': relatedId }] } : {}),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildArticleJsonLd(
  article: ArticleRow,
  settings: SiteSettings,
  canonicalUrl: string,
): Record<string, unknown> {
  const { orgId, siteId, nodes } = baseGraph(settings);
  const imageUrl = absUrl(settings, article.image);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...nodes,
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: absUrl(settings, '/') },
          { '@type': 'ListItem', position: 2, name: 'Panduan', item: absUrl(settings, '/artikel') },
          { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl },
        ],
      },
      {
        '@type': 'Article',
        '@id': `${canonicalUrl}#article`,
        headline: article.title,
        description: article.seo_description || article.excerpt,
        image: [imageUrl],
        datePublished: article.created_at,
        dateModified: article.updated_at,
        author: { '@id': orgId },
        publisher: { '@id': orgId },
        isPartOf: { '@id': siteId },
        inLanguage: 'id-ID',
      },
    ],
  };
}

export function defaultWaMessage(product: ProductRow, settings: SiteSettings): string {
  if (product.wa_message?.trim()) return product.wa_message.trim();
  const priceText = displayPrice(product);
  return `Halo ${settings.brand}, saya ingin konsultasi ${product.title} (lokasi ${product.location}). Mohon info ketersediaan, spesifikasi teknis, dan penawaran (${priceText}).`;
}

export function productWaHref(product: ProductRow, settings: SiteSettings): string {
  return buildWaUrl(settings, defaultWaMessage(product, settings));
}

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function safeJsonLdString(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
