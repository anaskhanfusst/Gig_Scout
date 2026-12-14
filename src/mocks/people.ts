import type { User, FreelancerProfile, CustomerProfile } from '../types/index.ts';

// Demo password for every seed account (mock auth only).
export const DEMO_PASSWORD = 'demo123';

const d = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();

export const seedUsers: User[] = [
  { id: 'u-f1', role: 'FREELANCER', email: 'anas@gigscout.dev', password: DEMO_PASSWORD, name: 'Anas Khan', avatarColor: '#E07A5F', status: 'ACTIVE', createdAt: d(240) },
  { id: 'u-f2', role: 'FREELANCER', email: 'sara@gigscout.dev', password: DEMO_PASSWORD, name: 'Sara Ahmed', avatarColor: '#63B3ED', status: 'ACTIVE', createdAt: d(400) },
  { id: 'u-f3', role: 'FREELANCER', email: 'bilal@gigscout.dev', password: DEMO_PASSWORD, name: 'Bilal Raza', avatarColor: '#68D391', status: 'ACTIVE', createdAt: d(2) },
  { id: 'u-f4', role: 'FREELANCER', email: 'ayesha@gigscout.dev', password: DEMO_PASSWORD, name: 'Ayesha Malik', avatarColor: '#D4A373', status: 'ACTIVE', createdAt: d(700) },
  { id: 'u-f5', role: 'FREELANCER', email: 'usman@gigscout.dev', password: DEMO_PASSWORD, name: 'Usman Tariq', avatarColor: '#B794F4', status: 'ACTIVE', createdAt: d(150) },
  { id: 'u-f6', role: 'FREELANCER', email: 'zara@gigscout.dev', password: DEMO_PASSWORD, name: 'Zara Hussain', avatarColor: '#F6AD55', status: 'PENDING_VERIFICATION', createdAt: d(20) },
  { id: 'u-c1', role: 'CUSTOMER', email: 'hassan@lahorebites.pk', password: DEMO_PASSWORD, name: 'Hassan Ali', avatarColor: '#E07A5F', status: 'ACTIVE', createdAt: d(60) },
  { id: 'u-c2', role: 'CUSTOMER', email: 'new@customer.pk', password: DEMO_PASSWORD, name: 'Fatima Noor', avatarColor: '#63B3ED', status: 'ACTIVE', createdAt: d(1) },
  { id: 'u-c3', role: 'CUSTOMER', email: 'info@smiledental.pk', password: DEMO_PASSWORD, name: 'Dr. Omar Sheikh', avatarColor: '#68D391', status: 'ACTIVE', createdAt: d(300) },
  { id: 'u-c4', role: 'CUSTOMER', email: 'hina@saffronandsalt.pk', password: DEMO_PASSWORD, name: 'Hina Dar', avatarColor: '#C48A2A', status: 'ACTIVE', createdAt: d(40) },
  { id: 'u-c5', role: 'CUSTOMER', email: 'sara@margallatrail.pk', password: DEMO_PASSWORD, name: 'Sara Malik', avatarColor: '#7BA3C9', status: 'ACTIVE', createdAt: d(12) },
  { id: 'u-uniforms', role: 'CUSTOMER', email: 'shop@canttuniforms.pk', password: DEMO_PASSWORD, name: 'Imran Qureshi', avatarColor: '#8A6239', status: 'ACTIVE', createdAt: d(30) },
  { id: 'u-a1', role: 'ADMIN', email: 'admin@gigscout.dev', password: DEMO_PASSWORD, name: 'Platform Admin', avatarColor: '#C58940', status: 'ACTIVE', createdAt: d(900) },
];

export const seedFreelancers: FreelancerProfile[] = [
  {
    id: 'fp-1', userId: 'u-f1', username: 'anas-khan', headline: 'Full-stack web developer for local businesses',
    bio: 'I build fast, conversion-focused websites for restaurants, clinics and retail stores across Pakistan. React, Node and WordPress.',
    skills: ['React', 'Node.js', 'Tailwind CSS', 'WordPress', 'SEO'], yearsExperience: 5, hourlyRate: 3500, currency: 'PKR',
    availability: 'AVAILABLE', location: 'Rawalpindi', country: 'Pakistan', qualifications: ['BS Computer Science — NUST', 'Google UX Certificate'],
    experience: [
      { id: 'ex-1', role: 'Frontend Engineer', company: 'Systems Ltd', from: '2020', to: '2023', description: 'Built dashboards for banking clients.' },
      { id: 'ex-2', role: 'Freelance Web Developer', company: 'Self-employed', from: '2023', description: '40+ websites for SMEs.' },
    ],
    portfolio: [
      { id: 'pf-1', title: 'Saffron & Sage Restaurant', description: 'Online menu with WhatsApp ordering.', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80', tags: ['Restaurant', 'React'] },
      { id: 'pf-2', title: 'Premier Dental Clinic', description: 'Appointment booking site.', imageUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80', tags: ['Clinic', 'Booking'] },
    ],
    verified: true, rankBoost: 0, completedProjects: 3, joinedAt: d(240),
  },
  {
    id: 'fp-2', userId: 'u-f2', username: 'sara-ahmed', headline: 'E-commerce & Shopify specialist',
    bio: 'Shopify and Next.js stores that sell. 7 years helping brands launch online.',
    skills: ['Shopify', 'Next.js', 'React', 'Figma', 'E-commerce'], yearsExperience: 7, hourlyRate: 7000, currency: 'PKR',
    availability: 'LIMITED', location: 'Lahore', country: 'Pakistan', qualifications: ['BSc Software Engineering — UET'],
    experience: [{ id: 'ex-3', role: 'Lead Developer', company: 'Arbisoft', from: '2017', to: '2022', description: 'E-commerce platforms.' }],
    portfolio: [
      { id: 'pf-3', title: 'Fashion Store', description: 'Shopify theme with custom checkout.', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80', tags: ['E-commerce', 'Shopify'] },
    ],
    verified: true, rankBoost: 0, completedProjects: 12, joinedAt: d(400),
  },
  {
    id: 'fp-3', userId: 'u-f3', username: 'bilal-raza', headline: 'Junior web developer',
    bio: '', skills: ['HTML', 'CSS', 'JavaScript'], yearsExperience: 1, hourlyRate: 1500, currency: 'PKR',
    availability: 'AVAILABLE', location: 'Karachi', country: 'Pakistan', qualifications: [], experience: [], portfolio: [],
    verified: false, rankBoost: 0, completedProjects: 0, joinedAt: d(2),
  },
  {
    id: 'fp-4', userId: 'u-f4', username: 'ayesha-malik', headline: 'UI/UX designer & WordPress developer',
    bio: 'Beautiful, accessible WordPress sites for clinics, schools and NGOs.',
    skills: ['WordPress', 'UI/UX', 'Figma', 'PHP', 'SEO'], yearsExperience: 9, hourlyRate: 4500, currency: 'PKR',
    availability: 'AVAILABLE', location: 'Islamabad', country: 'Pakistan', qualifications: ['MS HCI — FAST'],
    experience: [{ id: 'ex-4', role: 'Senior Designer', company: 'Netsol', from: '2015', to: '2021', description: 'Design systems.' }],
    portfolio: [
      { id: 'pf-4', title: 'City School Portal', description: 'Admissions and events site.', imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80', tags: ['Education', 'WordPress'] },
    ],
    verified: true, rankBoost: 0, completedProjects: 21, joinedAt: d(700),
  },
  {
    id: 'fp-5', userId: 'u-f5', username: 'usman-tariq', headline: 'React & mobile-first landing pages',
    bio: 'Landing pages that load in under a second.',
    skills: ['React', 'Vue', 'Tailwind CSS', 'Performance'], yearsExperience: 3, hourlyRate: 4000, currency: 'PKR',
    availability: 'UNAVAILABLE', location: 'Peshawar', country: 'Pakistan', qualifications: [],
    experience: [], portfolio: [], verified: true, rankBoost: 0, completedProjects: 6, joinedAt: d(150),
  },
  {
    id: 'fp-6', userId: 'u-f6', username: 'zara-hussain', headline: 'Webflow & no-code websites',
    bio: 'Quick, elegant Webflow sites for startups.', skills: ['Webflow', 'Figma', 'Framer'], yearsExperience: 2, hourlyRate: 2500, currency: 'PKR',
    availability: 'AVAILABLE', location: 'Lahore', country: 'Pakistan', qualifications: [], experience: [], portfolio: [],
    verified: false, rankBoost: 0, completedProjects: 1, joinedAt: d(20),
  },
];

export const seedCustomers: CustomerProfile[] = [
  { id: 'cp-1', userId: 'u-c1', companyName: 'Lahore Bites', industry: 'Restaurant', location: 'DHA, Lahore', phone: '+92 300 1112233', about: 'Family restaurant chain with 3 branches.' },
  { id: 'cp-2', userId: 'u-c2', companyName: '', industry: '', location: 'Karachi' },
  { id: 'cp-3', userId: 'u-c3', companyName: 'Smile Dental Care', industry: 'Healthcare', location: 'Clifton, Karachi', about: 'Dental clinic with 2 branches.' },
  { id: 'cp-saffron', userId: 'u-c4', companyName: 'Saffron & Salt', industry: 'Bakery', location: 'E-11, Islamabad', phone: '+92 51 843 2201', about: 'Morning bakery. Hired Anas after approving a demo.' },
  { id: 'cp-margalla', userId: 'u-c5', companyName: 'Margalla Trail Cafe', industry: 'Cafe', location: 'F-6 Super, Islamabad', phone: '+92 51 111 9088', about: '28-seat cafe. Needs reservations on a real site.' },
  { id: 'cp-uniforms', userId: 'u-uniforms', companyName: 'Cantt Uniforms', industry: 'Retail', location: 'Bank Road, Rawalpindi Cantt', phone: '+92 51 551 2094', about: 'School and office uniforms. Catalog still lives on Facebook.' },
];
