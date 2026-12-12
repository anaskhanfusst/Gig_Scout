import type { User, FreelancerProfile, CustomerProfile, SkillCategory, ScoringWeights } from '../types/index.ts';

const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();

// Demo credentials (mock only). All seed users share the password "demo123".
export const seedUsers: User[] = [
  { id: 'u-sam', role: 'FREELANCER', email: 'sam@gigscout.dev', password: 'demo123', name: 'Sam Rehman', avatarColor: '#E07A5F', status: 'ACTIVE', createdAt: iso(320) },
  { id: 'u-ayesha', role: 'FREELANCER', email: 'ayesha@gigscout.dev', password: 'demo123', name: 'Ayesha Khan', avatarColor: '#63B3ED', status: 'ACTIVE', createdAt: iso(210) },
  { id: 'u-bilal', role: 'FREELANCER', email: 'bilal@gigscout.dev', password: 'demo123', name: 'Bilal Ahmed', avatarColor: '#68D391', status: 'ACTIVE', createdAt: iso(150) },
  { id: 'u-zara', role: 'FREELANCER', email: 'zara@gigscout.dev', password: 'demo123', name: 'Zara Malik', avatarColor: '#D4A373', status: 'PENDING_VERIFICATION', createdAt: iso(2) },
  { id: 'u-hamza', role: 'CUSTOMER', email: 'hamza@client.dev', password: 'demo123', name: 'Hamza Qureshi', avatarColor: '#C58940', status: 'ACTIVE', createdAt: iso(90) },
  { id: 'u-sana', role: 'CUSTOMER', email: 'sana@client.dev', password: 'demo123', name: 'Sana Iqbal', avatarColor: '#9F7AEA', status: 'ACTIVE', createdAt: iso(1) },
  { id: 'u-admin', role: 'ADMIN', email: 'admin@gigscout.dev', password: 'demo123', name: 'Platform Admin', avatarColor: '#F4EBD9', status: 'ACTIVE', createdAt: iso(400) },
];

export const seedFreelancers: FreelancerProfile[] = [
  {
    id: 'f-sam', userId: 'u-sam', username: 'sam-rehman',
    headline: 'Full-stack web developer for local businesses',
    bio: 'I build fast, mobile-first websites for restaurants, clinics and retail shops across Pakistan. 6+ years shipping React and WordPress sites with WhatsApp ordering and booking flows.',
    skills: ['React', 'Tailwind CSS', 'Node.js', 'WordPress', 'SEO'],
    yearsExperience: 6, hourlyRate: 3500, currency: 'PKR', availability: 'AVAILABLE',
    location: 'Lahore', country: 'Pakistan',
    qualifications: ['BS Computer Science — FAST NUCES', 'Google UX Design Certificate'],
    experience: [
      { id: 'ex-1', role: 'Senior Frontend Engineer', company: 'Arbisoft', from: '2020', to: '2023', description: 'Led a team building e-commerce storefronts.' },
      { id: 'ex-2', role: 'Freelance Web Developer', company: 'Self-employed', from: '2023', description: 'Websites for 40+ local businesses.' },
    ],
    portfolio: [
      { id: 'pf-1', title: 'Saffron & Sage Restaurant', description: 'Menu, reservations and WhatsApp ordering.', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80', tags: ['Restaurant', 'React'] },
      { id: 'pf-2', title: 'Smile Dental Clinic', description: 'Appointment booking and doctor profiles.', imageUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80', tags: ['Clinic', 'Booking'] },
    ],
    verified: true, rankBoost: 0, completedProjects: 42, joinedAt: iso(320),
  },
  {
    id: 'f-ayesha', userId: 'u-ayesha', username: 'ayesha-khan',
    headline: 'UI/UX designer & Shopify developer',
    bio: 'Design-led developer focused on conversion. I help boutiques and beauty brands sell online with Shopify and custom landing pages.',
    skills: ['Shopify', 'Figma', 'UI/UX', 'Tailwind CSS', 'E-commerce'],
    yearsExperience: 4, hourlyRate: 25, currency: 'USD', availability: 'LIMITED',
    location: 'Karachi', country: 'Pakistan',
    qualifications: ['BDes — Indus Valley School of Art'],
    experience: [{ id: 'ex-3', role: 'Product Designer', company: 'Bykea', from: '2021', to: '2024', description: 'Designed rider and merchant apps.' }],
    portfolio: [
      { id: 'pf-3', title: 'Noor Boutique Store', description: 'Shopify store with 300+ products.', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80', tags: ['Shopify', 'Fashion'] },
    ],
    verified: true, rankBoost: 0, completedProjects: 18, joinedAt: iso(210),
  },
  {
    id: 'f-bilal', userId: 'u-bilal', username: 'bilal-ahmed',
    headline: 'Laravel & Next.js developer for startups',
    bio: 'Backend-heavy developer building dashboards, booking systems and APIs.',
    skills: ['Laravel', 'Next.js', 'PostgreSQL', 'React', 'APIs'],
    yearsExperience: 8, hourlyRate: 40, currency: 'USD', availability: 'AVAILABLE',
    location: 'Islamabad', country: 'Pakistan',
    qualifications: ['MS Software Engineering — NUST'],
    experience: [{ id: 'ex-4', role: 'Tech Lead', company: 'Systems Ltd', from: '2017', to: '2022', description: 'Enterprise web platforms.' }],
    portfolio: [
      { id: 'pf-4', title: 'GymFlow Booking Platform', description: 'Class booking and membership billing.', imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80', tags: ['SaaS', 'Next.js'] },
    ],
    verified: true, rankBoost: 0, completedProjects: 27, joinedAt: iso(150),
  },
  {
    id: 'f-zara', userId: 'u-zara', username: 'zara-malik',
    headline: 'Junior web developer',
    bio: '',
    skills: ['HTML', 'CSS', 'JavaScript'],
    yearsExperience: 1, hourlyRate: 1500, currency: 'PKR', availability: 'AVAILABLE',
    location: 'Rawalpindi', country: 'Pakistan',
    qualifications: [], experience: [], portfolio: [],
    verified: false, rankBoost: 0, completedProjects: 0, joinedAt: iso(2),
  },
];

export const seedCustomers: CustomerProfile[] = [
  { id: 'c-hamza', userId: 'u-hamza', companyName: 'Qureshi Foods', industry: 'Restaurant', location: 'Lahore', phone: '+92 300 1112233', about: 'Family-run restaurant chain with 3 branches.' },
  { id: 'c-sana', userId: 'u-sana', companyName: 'Sana Skin Studio', industry: 'Beauty & Wellness', location: 'Karachi' },
];

export const seedSkillCategories: SkillCategory[] = [
  ...['React', 'Next.js', 'Node.js', 'Laravel', 'WordPress', 'Shopify', 'Tailwind CSS', 'UI/UX', 'Figma', 'SEO', 'E-commerce', 'PostgreSQL', 'APIs', 'HTML', 'CSS', 'JavaScript'].map((n, i) => ({ id: 'sk-' + i, name: n, type: 'SKILL' as const })),
  ...['Restaurants', 'Cafes', 'Dental Clinics', 'Salons', 'Gyms', 'Real Estate', 'Retail Shops', 'Car Dealers', 'Bakeries', 'Law Firms'].map((n, i) => ({ id: 'bc-' + i, name: n, type: 'BUSINESS_CATEGORY' as const })),
];

export const defaultScoringWeights: ScoringWeights = {
  noWebsite: 35,
  brokenWebsite: 25,
  rating: 15,
  reviews: 10,
  socialPresence: 5,
  photos: 5,
  completeness: 5,
};
