import { VolunteerCategory } from '@/types/portfolio';

export const VOLUNTEER_CATEGORIES: VolunteerCategory[] = [
  'IEEE',
  'ZeroPlastic',
  'University',
  'Other',
];

export const VOLUNTEER_CATEGORY_META: Record<
  VolunteerCategory,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  IEEE: {
    label: 'IEEE Volunteering',
    shortLabel: 'IEEE',
    description: 'IEEE Student Branch initiatives, technical workshops, and member outreach.',
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/25',
    dotClass: 'bg-blue-400',
  },
  ZeroPlastic: {
    label: 'ZeroPlastic Volunteering',
    shortLabel: 'ZeroPlastic',
    description: 'Grassroots environmental drives, cleanups, and sustainability advocacy.',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    dotClass: 'bg-emerald-400',
  },
  University: {
    label: 'University Volunteering',
    shortLabel: 'University',
    description: 'Campus open days, faculty committees, and student mentorship programs.',
    badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/25',
    dotClass: 'bg-purple-400',
  },
  Other: {
    label: 'Other Organizations',
    shortLabel: 'Other',
    description: 'External NGOs, community initiatives, and independent volunteering.',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
    dotClass: 'bg-amber-400',
  },
};

/**
 * Resolves a volunteer activity category from an explicit value or infers it
 * from the organization name when the database record predates the category column.
 */
export function resolveVolunteerCategory(
  organization: string,
  explicit?: string | null
): VolunteerCategory {
  if (
    explicit === 'IEEE' ||
    explicit === 'ZeroPlastic' ||
    explicit === 'University' ||
    explicit === 'Other'
  ) {
    return explicit;
  }

  const org = organization.toLowerCase();
  if (org.includes('zeroplastic') || org.includes('zero plastic')) return 'ZeroPlastic';
  if (org.includes('ieee')) return 'IEEE';
  if (
    org.includes('university') ||
    org.includes('wusl') ||
    org.includes('wayamba') ||
    org.includes('campus') ||
    org.includes('faculty') ||
    org.includes('department')
  ) {
    return 'University';
  }
  return 'Other';
}
