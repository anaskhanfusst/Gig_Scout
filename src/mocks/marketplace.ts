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
  {
    id: 'req-5', customerId: 'cp-margalla', title: 'Booking site for Margalla Trail Cafe',
    description: 'We have 28 seats above F-6 Super Market. Instagram is active and we have no website. I need the current menu, a table reservation form, a map pin, and hours that match what is on the door (8am–11pm). Guests keep calling to ask if we take reservations on Fridays.',
    category: 'Cafe', skills: ['React', 'SEO'], budgetMin: 70000, budgetMax: 110000, currency: 'PKR',
    deadline: day(21), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: d(1),
  },
  {
    id: 'req-6', customerId: 'cp-uniforms', title: 'Catalog for Cantt Uniforms',
    description: 'We stitch school and office uniforms on Bank Road, Rawalpindi Cantt. I need a catalog with sizes, cloth lead times, a WhatsApp order button, and branch hours. The Facebook page is not enough when a school sends a parent list.',
    category: 'Retail', skills: ['React', 'Tailwind CSS'], budgetMin: 60000, budgetMax: 90000, currency: 'PKR',
    deadline: day(28), visibility: 'PUBLIC', invitedFreelancerIds: ['fp-1'], status: 'OPEN', createdAt: d(2),
  },
  {
    id: 'req-out-biz-saffron', customerId: 'cp-saffron', title: 'Saffron & Salt — bakery website',
    description: 'Bilingual menu (Urdu and English), WhatsApp preorders, an Eid biscuit banner that stays up through Chaand Raat, and a parking note for Street 12, E-11/2. Hina approved the demo before hiring.',
    category: 'Bakery', skills: ['React', 'SEO'], budgetMin: 75000, budgetMax: 95000, currency: 'PKR',
    deadline: day(12), visibility: 'INVITED', invitedFreelancerIds: ['fp-1'], status: 'IN_PROGRESS', createdAt: d(8),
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
  {
    id: 'prop-saffron', requirementId: 'req-out-biz-saffron', freelancerId: 'fp-1',
    coverLetter: 'Demo approved on WhatsApp. Building the bilingual menu, WhatsApp preorders, and the Eid banner.',
    price: 85000, timelineDays: 18,
    milestones: [
      { title: 'Menu structure', amount: 25000, dueInDays: 5 },
      { title: 'Build and WhatsApp orders', amount: 45000, dueInDays: 14 },
      { title: 'Domain launch', amount: 15000, dueInDays: 18 },
    ],
    status: 'ACCEPTED', negotiation: [], awaiting: 'CUSTOMER', createdAt: d(8), updatedAt: d(4),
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
    id: 'proj-saffron', proposalId: 'prop-saffron', requirementId: 'req-out-biz-saffron', customerId: 'cp-saffron', freelancerId: 'fp-1',
    title: 'Saffron & Salt — bakery website', price: 85000, currency: 'PKR', status: 'ACTIVE', startedAt: d(8),
    milestones: [
      { id: 'ms-saf-1', title: 'Menu structure', amount: 25000, dueDate: day(-2), status: 'APPROVED' },
      { id: 'ms-saf-2', title: 'Build and WhatsApp orders', amount: 45000, dueDate: day(6), status: 'IN_PROGRESS' },
      { id: 'ms-saf-3', title: 'Domain launch', amount: 15000, dueDate: day(12), status: 'PENDING' },
    ],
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
  { id: 'conv-saffron', customerId: 'cp-saffron', freelancerId: 'fp-1', subject: 'Saffron & Salt — bakery website', contextType: 'PROJECT', contextId: 'proj-saffron', updatedAt: d(1) },
];

export const seedMessages: Message[] = [
  { id: 'm-1', conversationId: 'conv-1', senderUserId: 'u-c1', text: 'Design looks great! When can we expect the build?', createdAt: d(2), readBy: ['u-c1', 'u-f1'] },
  { id: 'm-2', conversationId: 'conv-1', senderUserId: 'u-f1', text: 'Thanks! The build will be ready for review in 3–4 days.', createdAt: d(1), readBy: ['u-f1'] },
  { id: 'm-3', conversationId: 'conv-2', senderUserId: 'u-f2', text: 'Hi Hassan, I sent my proposal. Happy to answer any questions.', createdAt: d(2), readBy: ['u-f2'] },
  { id: 'm-saf-1', conversationId: 'conv-saffron', senderUserId: 'u-c4', text: 'Please keep the Eid preorder banner up through Chaand Raat, and add the parking note for Street 12. The kulafi photo can wait.', createdAt: d(1), readBy: ['u-c4'] },
];

export const seedNotifications: AppNotification[] = [
  { id: 'n-1', userId: 'u-c1', text: 'Sara Ahmed sent a proposal for "Online ordering website for Lahore Bites"', link: '/c/proposals', read: false, createdAt: d(2) },
  { id: 'n-2', userId: 'u-f4', text: 'Hassan Ali sent a counter-offer (PKR 130,000)', link: '/f/marketplace', read: false, createdAt: d(1) },
  { id: 'n-3', userId: 'u-c3', text: 'Your project "Dental clinic website with booking" was completed.', link: '/c/projects', read: true, createdAt: d(50) },
  { id: 'n-4', userId: 'u-f1', text: 'Sara Malik posted a request: Booking site for Margalla Trail Cafe', link: '/f/work?request=req-5', read: false, createdAt: d(1) },
  { id: 'n-5', userId: 'u-f1', text: 'Hina Dar wrote on Saffron & Salt about the Eid banner and parking note.', link: '/f/work?project=proj-saffron', read: false, createdAt: d(1) },
  { id: 'n-6', userId: 'u-f1', text: 'Chai Khana Archive replied to the demo and wants a Friday booking block.', link: '/f/outreach?lead=biz-chai', read: false, createdAt: d(2) },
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
