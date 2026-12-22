export const SITE_URL = 'https://sinhashailesh.github.io';
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * Prefix a root-relative path with the configured Astro base path.
 * External URLs, mailto links, hash anchors, and data URLs are returned unchanged.
 */
export function withBase(path?: string | null): string {
  if (!path) return BASE_PATH || '/';
  const trimmed = path.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (BASE_PATH && (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`))) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

/**
 * Build a full absolute URL (for canonical tags, Open Graph previews, share links, and RSS).
 */
export function absoluteUrl(path = '/'): string {
  return new URL(withBase(path), SITE_URL).toString();
}

export interface VideoEmbed {
  provider: 'youtube' | 'vimeo';
  embedUrl: string;
}

/**
 * Convert a YouTube or Vimeo link into a privacy-friendly embed URL with no autoplay.
 * Returns null if the link is unsupported or empty.
 */
export function parseVideoEmbed(url?: string | null): VideoEmbed | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube (youtube.com/watch?v=, youtu.be/, youtube.com/embed/, youtube.com/shorts/)
  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0];
    if (id && /^[\w-]{6,20}$/.test(id)) {
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      };
    }
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    let id: string | null = null;
    if (parsed.pathname === '/watch') {
      id = parsed.searchParams.get('v');
    } else if (parsed.pathname.startsWith('/embed/')) {
      id = parsed.pathname.split('/')[2] ?? null;
    } else if (parsed.pathname.startsWith('/shorts/')) {
      id = parsed.pathname.split('/')[2] ?? null;
    } else if (parsed.pathname.startsWith('/live/')) {
      id = parsed.pathname.split('/')[2] ?? null;
    }
    if (id && /^[\w-]{6,20}$/.test(id)) {
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      };
    }
  }

  // Vimeo (vimeo.com/123456789, player.vimeo.com/video/123456789)
  if (host === 'vimeo.com') {
    const id = parsed.pathname.split('/').filter(Boolean)[0];
    if (id && /^\d+$/.test(id)) {
      return {
        provider: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${id}?dnt=1`,
      };
    }
  }

  if (host === 'player.vimeo.com' && parsed.pathname.startsWith('/video/')) {
    const id = parsed.pathname.split('/')[2];
    if (id && /^\d+$/.test(id)) {
      return {
        provider: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${id}?dnt=1`,
      };
    }
  }

  return null;
}

/**
 * Determine whether draft items should be included in the build.
 * Disabled in all normal production builds; enabled locally with INCLUDE_DRAFTS=true.
 */
export function includeDrafts(): boolean {
  return process.env.INCLUDE_DRAFTS === 'true';
}
