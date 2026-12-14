export interface DemoTemplate {
  id: string;
  name: string;
  blurb: string;
  fits: string;
  blocks: string[];
}

export const DEMO_TEMPLATES: DemoTemplate[] = [
  {
    id: 'restaurant',
    name: 'Restaurant & Online Ordering',
    blurb: 'Menu, hours, and a WhatsApp order or table request.',
    fits: 'Restaurants, cafes, bakeries',
    blocks: ['Hero', 'Menu', 'Hours', 'WhatsApp order'],
  },
  {
    id: 'clinic',
    name: 'Clinic / Wellness Booking',
    blurb: 'Services, practitioners, and a booking note.',
    fits: 'Clinics, dental, salons, gyms',
    blocks: ['Hero', 'Services', 'Booking', 'Visit'],
  },
  {
    id: 'retail',
    name: 'Boutique & Retail Catalog',
    blurb: 'A short catalog with prices and a WhatsApp enquiry.',
    fits: 'Shops, tailors, opticians',
    blocks: ['Hero', 'Catalog', 'Lead times', 'Enquiry'],
  },
  {
    id: 'corporate',
    name: 'Corporate / Service Landing',
    blurb: 'One page for a practice or studio: offer, proof, contact.',
    fits: 'Legal, studios, agencies',
    blocks: ['Hero', 'Services', 'Proof', 'Contact'],
  },
];

export function suggestTemplate(category: string): string {
  if (/restaurant|cafe|bakery|food/i.test(category)) return 'restaurant';
  if (/dental|clinic|salon|wellness|gym|fitness|pet/i.test(category)) return 'clinic';
  if (/retail|boutique|optical|tailor|furniture|stationery/i.test(category)) return 'retail';
  return 'corporate';
}

export function templateName(id?: string): string {
  return DEMO_TEMPLATES.find((t) => t.id === id)?.name || 'No template';
}
