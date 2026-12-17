import type {
  Requirement, Proposal, Project, Review, Conversation, Message, AppNotification, Dispute, SkillCategory, ScoringWeights,
} from '../types/index.ts';

const d = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();
const day = (daysFromNow: number) => new Date(Date.now() + daysFromNow * 86400000).toISOString().split('T')[0];

export const seedRequirements: Requirement[] = [
  {
    id: 'req-1', customerId: 'cp-1', title: 'Online ordering website for Lahore Bites',
    description: 'We need a mobile-friendly website with our full menu, online ordering via WhatsApp, branch locations and a catering enquiry form.',
    category: 'Restaurant Website', skills: ['React', 'WordPress', 'SEO'], budgetMin: 80000, budgetMax: 150000, currency: 'PKR',
    deadline: day(30), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: d(3),
  },
  {
    id: 'req-5', customerId: 'cp-3', title: 'Patient appointment portal & doctor directory',
    description: 'Looking for a fast clinic web app with specialist profiles, slot booking, WhatsApp reminders, and Google Maps branch locator for Clifton & DHA.',
    category: 'Clinic Website', skills: ['React', 'Tailwind CSS', 'Node.js', 'SEO'], budgetMin: 110000, budgetMax: 190000, currency: 'PKR',
    deadline: day(24), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: d(2),
  },
  {
    id: 'req-6', customerId: 'cp-1', title: 'Shopify storefront & brand lookbook for spice line',
    description: 'Launching our packaged masala & spice range online. Need Shopify storefront with COD checkout, product bundles, and Instagram gallery.',
    category: 'E-Commerce Store', skills: ['Shopify', 'E-commerce', 'Figma', 'UI/UX'], budgetMin: 130000, budgetMax: 220000, currency: 'PKR',
    deadline: day(35), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: d(1),
  },
  {
    id: 'req-7', customerId: 'cp-3', title: 'Direct invite: Smile Dental Ramadan campaign landing page',
    description: 'Hi Anas, we loved your dental clinic portfolio! Could you build a high-converting campaign landing page with WhatsApp booking for our Ramadan smile makeover offer?',
    category: 'Landing Page', skills: ['React', 'Tailwind CSS', 'SEO'], budgetMin: 55000, budgetMax: 85000, currency: 'PKR',
    deadline: day(12), visibility: 'INVITED', invitedFreelancerIds: ['fp-1'], status: 'OPEN', createdAt: d(1),
  },
  {
    id: 'req-8', customerId: 'cp-1', title: 'Direct invite: DHA branch table reservation & QR menu',
    description: 'Anas, since you are already building our catering page, we want you to create a QR dine-in menu & VIP table booking page for our new DHA Phase 6 branch.',
    category: 'Restaurant Website', skills: ['React', 'Node.js', 'Tailwind CSS'], budgetMin: 70000, budgetMax: 115000, currency: 'PKR',
    deadline: day(18), visibility: 'INVITED', invitedFreelancerIds: ['fp-1'], status: 'OPEN', createdAt: d(2),
  },
  {
    id: 'req-2', customerId: 'cp-1', title: 'Catering landing page',
    description: 'A single landing page for corporate catering packages with an enquiry form.',
    category: 'Landing Page', skills: ['React', 'Tailwind CSS'], budgetMin: 40000, budgetMax: 60000, currency: 'PKR',
    deadline: day(10), visibility: 'INVITED', invitedFreelancerIds: ['fp-1'], status: 'IN_PROGRESS', createdAt: d(20),
  },
  {
    id: 'req-3', customerId: 'cp-1', title: 'Menu page redesign',
    description: 'Redesign our digital menu page.', category: 'Redesign', skills: ['UI/UX'], budgetMin: 20000, budgetMax: 30000, currency: 'PKR',
    deadline: day(-20), visibility: 'INVITED', invitedFreelancerIds: ['fp-1'], status: 'CLOSED', createdAt: d(60),
  },
  {
    id: 'req-4', customerId: 'cp-3', title: 'Dental clinic website with booking',
    description: 'Website for 2 branches with doctor profiles and online appointment booking.', category: 'Clinic Website',
    skills: ['WordPress', 'UI/UX'], budgetMin: 100000, budgetMax: 180000, currency: 'PKR', deadline: day(-40), visibility: 'PUBLIC',
    invitedFreelancerIds: [], status: 'CLOSED', createdAt: d(90),
  },
];

export const seedProposals: Proposal[] = [
  {
    id: 'prop-1', requirementId: 'req-1', freelancerId: 'fp-2',
    coverLetter: 'I have built 12 food & retail stores. I can deliver the full ordering site in 3 weeks with WhatsApp checkout.',
    price: 140000, timelineDays: 21,
    milestones: [
      { title: 'Design & menu structure', amount: 40000, dueInDays: 7 },
      { title: 'Development & ordering', amount: 70000, dueInDays: 16 },
      { title: 'Launch & training', amount: 30000, dueInDays: 21 },
    ],
    status: 'SUBMITTED', negotiation: [], awaiting: 'CUSTOMER', createdAt: d(2), updatedAt: d(2),
  },
  {
    id: 'prop-2', requirementId: 'req-1', freelancerId: 'fp-4',
    coverLetter: 'WordPress + WooCommerce solution, easy for your staff to update menu prices.',
    price: 160000, timelineDays: 25,
    milestones: [
      { title: 'Design', amount: 50000, dueInDays: 8 },
      { title: 'Build', amount: 80000, dueInDays: 20 },
      { title: 'Launch', amount: 30000, dueInDays: 25 },
    ],
    status: 'COUNTERED',
    negotiation: [{ id: 'neg-1', by: 'CUSTOMER', price: 130000, timelineDays: 25, note: 'Can you do it for 130k?', createdAt: d(1) }],
    awaiting: 'FREELANCER', createdAt: d(2), updatedAt: d(1),
  },
  {
    id: 'prop-3', requirementId: 'req-2', freelancerId: 'fp-1', coverLetter: 'Happy to build this quickly.', price: 50000, timelineDays: 10,
    milestones: [{ title: 'Design', amount: 20000, dueInDays: 4 }, { title: 'Build & launch', amount: 30000, dueInDays: 10 }],
    status: 'ACCEPTED', negotiation: [], awaiting: 'CUSTOMER', createdAt: d(18), updatedAt: d(16),
  },
  {
    id: 'prop-4', requirementId: 'req-3', freelancerId: 'fp-1', coverLetter: 'Menu redesign in a week.', price: 25000, timelineDays: 7,
    milestones: [{ title: 'Redesign', amount: 25000, dueInDays: 7 }],
    status: 'ACCEPTED', negotiation: [], awaiting: 'CUSTOMER', createdAt: d(58), updatedAt: d(57),
  },
  {
    id: 'prop-5', requirementId: 'req-4', freelancerId: 'fp-4', coverLetter: 'Clinic sites are my specialty.', price: 150000, timelineDays: 30,
    milestones: [{ title: 'Design', amount: 50000, dueInDays: 10 }, { title: 'Build', amount: 100000, dueInDays: 30 }],
    status: 'ACCEPTED', negotiation: [], awaiting: 'CUSTOMER', createdAt: d(88), updatedAt: d(86),
  },
];

export const seedProjects: Project[] = [
  {
    id: 'proj-1', proposalId: 'prop-3', requirementId: 'req-2', customerId: 'cp-1', freelancerId: 'fp-1', title: 'Catering landing page',
    price: 50000, currency: 'PKR', status: 'ACTIVE', startedAt: d(16),
    milestones: [
      { id: 'ms-1', title: 'Design', amount: 20000, dueDate: day(-10), status: 'APPROVED' },
      { id: 'ms-2', title: 'Build & launch', amount: 30000, dueDate: day(4), status: 'IN_PROGRESS' },
    ],
  },
  {
    id: 'proj-2', proposalId: 'prop-4', requirementId: 'req-3', customerId: 'cp-1', freelancerId: 'fp-1', title: 'Menu page redesign',
    price: 25000, currency: 'PKR', status: 'COMPLETED', startedAt: d(57), completedAt: d(45),
    milestones: [{ id: 'ms-3', title: 'Redesign', amount: 25000, dueDate: day(-50), status: 'APPROVED' }],
  },
  {
    id: 'proj-3', proposalId: 'prop-5', requirementId: 'req-4', customerId: 'cp-3', freelancerId: 'fp-4', title: 'Dental clinic website with booking',
    price: 150000, currency: 'PKR', status: 'COMPLETED', startedAt: d(86), completedAt: d(50),
    milestones: [
      { id: 'ms-4', title: 'Design', amount: 50000, dueDate: day(-75), status: 'APPROVED' },
      { id: 'ms-5', title: 'Build', amount: 100000, dueDate: day(-55), status: 'APPROVED' },
    ],
  },
];

export const seedReviews: Review[] = [
  { id: 'rev-1', projectId: 'proj-2', customerId: 'cp-1', freelancerId: 'fp-1', rating: 5, text: 'Anas delivered ahead of time and the new menu looks fantastic on phones.', hidden: false, createdAt: d(44) },
  { id: 'rev-2', projectId: 'proj-3', customerId: 'cp-3', freelancerId: 'fp-4', rating: 5, text: 'Ayesha understood exactly what our patients need. Bookings went up 40%.', hidden: false, createdAt: d(49) },
];

export const seedConversations: Conversation[] = [
  { id: 'conv-1', customerId: 'cp-1', freelancerId: 'fp-1', subject: 'Catering landing page', contextType: 'PROJECT', contextId: 'proj-1', updatedAt: d(1) },
  { id: 'conv-2', customerId: 'cp-1', freelancerId: 'fp-2', subject: 'Online ordering website for Lahore Bites', contextType: 'REQUIREMENT', contextId: 'req-1', updatedAt: d(2) },
];

export const seedMessages: Message[] = [
  { id: 'm-1', conversationId: 'conv-1', senderUserId: 'u-c1', text: 'Design looks great! When can we expect the build?', createdAt: d(2), readBy: ['u-c1', 'u-f1'] },
  { id: 'm-2', conversationId: 'conv-1', senderUserId: 'u-f1', text: 'Thanks! The build will be ready for review in 3–4 days.', createdAt: d(1), readBy: ['u-f1'] },
  { id: 'm-3', conversationId: 'conv-2', senderUserId: 'u-f2', text: 'Hi Hassan, I sent my proposal. Happy to answer any questions.', createdAt: d(2), readBy: ['u-f2'] },
];

export const seedNotifications: AppNotification[] = [
  { id: 'n-1', userId: 'u-c1', text: 'Sara Ahmed sent a proposal for "Online ordering website for Lahore Bites"', link: '/c/proposals', read: false, createdAt: d(2) },
  { id: 'n-2', userId: 'u-f4', text: 'Hassan Ali sent a counter-offer (PKR 130,000)', link: '/f/marketplace', read: false, createdAt: d(1) },
  { id: 'n-3', userId: 'u-c3', text: 'Your project "Dental clinic website with booking" was completed.', link: '/c/projects', read: true, createdAt: d(50) },
];

export const seedDisputes: Dispute[] = [];

export const seedCategories: SkillCategory[] = [
  ...['React', 'Next.js', 'Node.js', 'WordPress', 'Shopify', 'Webflow', 'Tailwind CSS', 'UI/UX', 'Figma', 'SEO', 'PHP', 'Vue', 'E-commerce', 'HTML', 'CSS', 'JavaScript', 'Performance', 'Framer']
    .map((name, i) => ({ id: 'sk-' + i, name, type: 'SKILL' as const })),
  ...['Restaurants', 'Cafes', 'Dental Clinic', 'Salon & Spa', 'Gym & Fitness', 'Real Estate', 'Retail Store', 'Bakery', 'Auto Repair', 'Law Firm']
    .map((name, i) => ({ id: 'bc-' + i, name, type: 'BUSINESS_CATEGORY' as const })),
];

export const defaultScoringWeights: ScoringWeights = {
  noWebsite: 35, brokenWebsite: 25, rating: 15, reviews: 10, socialPresence: 5, photos: 5, completeness: 5,
};
