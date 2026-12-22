export interface LinkPreviewData {
  url: string;
  hostname: string;
  siteName: string;
  title: string;
  description: string | null;
  image: string | null;
  isLinkedIn: boolean;
}

const PRIVATE_HOST_REGEX =
  /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|::1|\[::1\])/i;

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMetaContent(html: string, key: string): string | null {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["'][^>]*>`,
      'i'
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`,
      'i'
    ),
  ];

  for (const regex of patterns) {
    const match = html.match(regex);
    if (match?.[1]) {
      return decodeHtmlEntities(match[1]);
    }
  }
  return null;
}

function extractTitleTag(html: string): string | null {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match?.[1] ? decodeHtmlEntities(match[1]) : null;
}

function resolveImageUrl(rawImage: string | null, baseUrl: string): string | null {
  if (!rawImage) return null;
  try {
    const resolved = new URL(rawImage, baseUrl);
    if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
      return resolved.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function buildFallbackPreview(url: string): LinkPreviewData {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./i, '');
    const isLinkedIn = hostname === 'linkedin.com' || hostname.endsWith('.linkedin.com');
    return {
      url,
      hostname,
      siteName: isLinkedIn ? 'LinkedIn' : hostname,
      title: isLinkedIn ? 'View Post on LinkedIn' : hostname,
      description: isLinkedIn
        ? 'Open this post on LinkedIn to view the full update, photos, and engagement.'
        : url,
      image: null,
      isLinkedIn,
    };
  } catch {
    return {
      url,
      hostname: 'external-link',
      siteName: 'External Link',
      title: 'Related Link',
      description: url,
      image: null,
      isLinkedIn: false,
    };
  }
}

export async function fetchLinkPreview(url: string): Promise<LinkPreviewData> {
  const fallback = buildFallbackPreview(url);

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return fallback;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return fallback;
  }

  if (PRIVATE_HOST_REGEX.test(parsed.hostname)) {
    return fallback;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioPreviewBot/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return fallback;
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      return fallback;
    }

    const html = (await res.text()).slice(0, 120_000);
    const ogTitle = extractMetaContent(html, 'og:title') || extractTitleTag(html);
    const ogDescription =
      extractMetaContent(html, 'og:description') ||
      extractMetaContent(html, 'description');
    const ogImage = resolveImageUrl(
      extractMetaContent(html, 'og:image') || extractMetaContent(html, 'twitter:image'),
      parsed.toString()
    );
    const ogSiteName = extractMetaContent(html, 'og:site_name');

    return {
      ...fallback,
      siteName: ogSiteName || fallback.siteName,
      title: ogTitle || fallback.title,
      description: ogDescription || fallback.description,
      image: ogImage,
    };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getLinkPreviewsMap(
  urls: string[]
): Promise<Record<string, LinkPreviewData>> {
  const uniqueUrls = Array.from(new Set(urls.map((u) => u.trim()).filter(Boolean)));
  if (uniqueUrls.length === 0) return {};

  const results = await Promise.allSettled(uniqueUrls.map((u) => fetchLinkPreview(u)));
  const map: Record<string, LinkPreviewData> = {};

  results.forEach((result, idx) => {
    const url = uniqueUrls[idx];
    if (result.status === 'fulfilled') {
      map[url] = result.value;
    } else {
      map[url] = buildFallbackPreview(url);
    }
  });

  return map;
}
