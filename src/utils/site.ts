import rawSettings from '../data/settings.json';

export interface SiteSettings {
  name: string;
  siteTitle: string;
  bio: string;
  email: string;
  xUrl: string;
  linkedinUrl: string;
}

export interface ContactLink {
  label: string;
  href: string;
  external: boolean;
}

export const siteSettings: SiteSettings = {
  name: rawSettings.name?.trim() || '',
  siteTitle: rawSettings.siteTitle?.trim() || rawSettings.name?.trim() || '',
  bio: rawSettings.bio?.trim() || '',
  email: rawSettings.email?.trim() || '',
  xUrl: rawSettings.xUrl?.trim() || '',
  linkedinUrl: rawSettings.linkedinUrl?.trim() || '',
};

/**
 * Return configured contact links in display order, hiding any that are empty.
 */
export function getContactLinks(): ContactLink[] {
  const links: ContactLink[] = [];

  if (siteSettings.xUrl) {
    links.push({
      label: 'X',
      href: siteSettings.xUrl,
      external: true,
    });
  }

  if (siteSettings.email) {
    const href = siteSettings.email.startsWith('mailto:')
      ? siteSettings.email
      : `mailto:${siteSettings.email}`;
    links.push({
      label: 'Email',
      href,
      external: false,
    });
  }

  if (siteSettings.linkedinUrl) {
    links.push({
      label: 'LinkedIn',
      href: siteSettings.linkedinUrl,
      external: true,
    });
  }

  return links;
}

export const TOPICS = [
  'Business and economy',
  'AI and tech',
  'Policy',
  'Geopolitics',
] as const;

export type Topic = (typeof TOPICS)[number];

export const POST_TYPES = ['essay', 'research', 'opinion'] as const;
export type PostType = (typeof POST_TYPES)[number];

export const POST_TYPE_LABELS: Record<PostType, string> = {
  essay: 'Essay',
  research: 'Research',
  opinion: 'Opinion',
};
