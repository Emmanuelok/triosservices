import { SERVICES, CONTACT } from './catalog';

export const groups = [
  { id: 'winter', label: 'Snow & ice', icon: 'snow', ids: ['snow', 'walkways', 'ice', 'windrow'] },
  { id: 'garden', label: 'Lawn & garden', icon: 'leaf', ids: ['lawn', 'garden', 'hedges', 'aeration'] },
  { id: 'cleanup', label: 'Seasonal cleanup', icon: 'wind', ids: ['spring', 'fall', 'hauling', 'gutters'] },
  { id: 'move', label: 'Moving services', icon: 'truck', ids: ['moving'] },
  { id: 'clean', label: 'Cleaning & exteriors', icon: 'sparkles', ids: ['cleaning', 'washing', 'windows'] },
  { id: 'home', label: 'Everyday home help', icon: 'home', ids: ['bins', 'furniture'] },
];

export const servicePath = (id: string) => id === 'moving' ? '/moving' : '/services/' + id;

const synonyms: Record<string, string> = {
  snow: 'snow removal driveway shovelling shoveling plowing ploughing snowblower',
  lawn: 'cut grass cutting lawncare gardening', garden: 'weeds flowers weeding',
  walkways: 'shovel stairs pathways sidewalks', ice: 'salt icy driveway deicing',
  windrow: 'plough snowbank plow snow removal', moving: 'movers move truck relocation boxes furniture movers transport packing',
  spring: 'clean up debris', fall: 'clean up autumn rake leaves', hauling: 'debris disposal pickup',
  furniture: 'patio chairs storage', bins: 'garbage recycling trash', cleaning: 'housekeeping rental home turnover maid',
  washing: 'power wash deck driveway', hedges: 'trimming pruning bushes', aeration: 'seeding grass',
};
const words = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function findServices(query: string) {
  const terms = words(query).split(/ +/);
  return SERVICES.filter(s => {
    const corpus = words([s.name, s.category, s.description, ...s.includes, synonyms[s.id]].join(' '));
    return terms.every(term => corpus.includes(term));
  });
}

export function cleanSelection(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((v): v is string => SERVICES.some(s => s.id === v)))] : [];
}

export function quoteURL(ids: string[], area?: string) {
  const valid = cleanSelection(ids);
  const q = new URLSearchParams();
  if (valid.length) q.set('services', valid.join(','));
  if (area) q.set('area', area);
  return '/book' + (q.size ? '?' + q.toString() : '');
}

// Long mailto URIs can be silently cut off by mobile mail apps. Never send a partial inventory.
export function draftLink(subject: string, message: string) {
  const encode = (text: string) => encodeURIComponent(text.toWellFormed().replace(/\r?\n/g, '\r\n'));
  const base = 'mailto:' + CONTACT.email + '?subject=' + encode(subject.replace(/[\r\n]/g, ' ')) + '&body=';
  const full = base + encode(message);
  const long = full.length > 1800;
  return { long, href: long ? base + encode('Hello Trios,\n\nPlease review my enquiry below or in the attached text file.\n\n[Paste the details here or attach the downloaded file before sending.]') : full };
}
