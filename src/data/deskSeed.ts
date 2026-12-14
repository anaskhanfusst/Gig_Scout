import type { CustomerProfile, Invoice, Requirement } from '../types/index.ts';
import type { PointEvent } from '../services/pointTypes.ts';
import type { PortfolioPiece, ScoutChat } from '../services/deskTypes.ts';

const ago = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
const day = (daysFromNow: number) => new Date(Date.now() + daysFromNow * 86400000).toISOString().split('T')[0];

export const directoryCustomers: CustomerProfile[] = [
  { id: 'cp-flora', userId: 'u-dir', companyName: 'Flora Desk', industry: 'Retail', location: 'F-10 Markaz, Islamabad', phone: '+92 51 211 4402' },
  { id: 'cp-atelier', userId: 'u-dir', companyName: 'Atelier North', industry: 'Architecture', location: 'F-7, Islamabad', phone: '+92 51 265 8801' },
  { id: 'cp-roots', userId: 'u-dir', companyName: 'Roots Annex', industry: 'Education', location: 'Westridge, Rawalpindi', phone: '+92 51 546 1104' },
  { id: 'cp-hale', userId: 'u-dir', companyName: 'Hale Family Clinic', industry: 'Clinic', location: 'Blue Area, Islamabad', phone: '+92 51 282 0091' },
  { id: 'cp-clerk', userId: 'u-dir', companyName: 'Clerk & Co.', industry: 'Legal', location: 'Beverly Centre, Blue Area', phone: '+92 51 287 4410' },
  { id: 'cp-loft', userId: 'u-dir', companyName: 'Enclave Loft', industry: 'Fitness', location: 'Bahria Enclave, Islamabad', phone: '+92 345 800 1190' },
  { id: 'cp-daig', userId: 'u-dir', companyName: 'Daig House Pindi', industry: 'Restaurant', location: 'Committee Chowk, Rawalpindi', phone: '+92 333 555 4410' },
  { id: 'cp-loom', userId: 'u-dir', companyName: 'Loom & Line', industry: 'Retail', location: 'Commercial Market, Rawalpindi', phone: '+92 333 820 2290' },
  { id: 'cp-kiosk', userId: 'u-dir', companyName: 'Kiosk Coffee', industry: 'Cafe', location: 'G-9 Markaz, Islamabad', phone: '+92 300 412 7788' },
];

export const directoryRequirements: Requirement[] = [
  {
    id: 'req-7', customerId: 'cp-flora', title: 'Catalog for Flora Desk',
    description: 'A flower shop on F-10. We need a short catalog of weekly bunches, same-day delivery areas, and a WhatsApp order button. Instagram is the only shopfront.',
    category: 'Retail', skills: ['React'], budgetMin: 45000, budgetMax: 75000, currency: 'PKR',
    deadline: day(8), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: ago(1),
  },
  {
    id: 'req-8', customerId: 'cp-atelier', title: 'Project index for Atelier North',
    description: 'An architecture studio in F-7. One landing page with six projects, a services list, and a consultation form. The current PDF deck is what clients receive.',
    category: 'Corporate', skills: ['React', 'UI/UX'], budgetMin: 160000, budgetMax: 240000, currency: 'PKR',
    deadline: day(40), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: ago(4),
  },
  {
    id: 'req-9', customerId: 'cp-roots', title: 'Admissions page for Roots Annex',
    description: 'After-school campus in Westridge. Parents need term dates, fees, and an enquiry form without opening a Facebook album.',
    category: 'Education', skills: ['React', 'SEO'], budgetMin: 110000, budgetMax: 160000, currency: 'PKR',
    deadline: day(18), visibility: 'PUBLIC', invitedFreelancerIds: ['fp-1'], status: 'OPEN', createdAt: ago(3),
  },
  {
    id: 'req-10', customerId: 'cp-hale', title: 'Booking page for Hale Family Clinic',
    description: 'GP clinic in Blue Area. Two doctors, a fee list, and a same-week appointment note. The Google site crops on a phone.',
    category: 'Clinic', skills: ['WordPress'], budgetMin: 90000, budgetMax: 140000, currency: 'PKR',
    deadline: day(12), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: ago(2),
  },
  {
    id: 'req-11', customerId: 'cp-clerk', title: 'Chambers page for Clerk & Co.',
    description: 'A three-person practice. We need a restrained page: matters we take, a clerk’s phone, and an address. No stock photography.',
    category: 'Legal', skills: ['React'], budgetMin: 80000, budgetMax: 120000, currency: 'PKR',
    deadline: day(25), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: ago(6),
  },
  {
    id: 'req-12', customerId: 'cp-loft', title: 'Timetable for Enclave Loft',
    description: 'Neighbourhood gym. Membership price, ladies’ morning hours, and a join button. The timetable currently lives in a story highlight.',
    category: 'Fitness', skills: ['React'], budgetMin: 35000, budgetMax: 55000, currency: 'PKR',
    deadline: day(6), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: ago(1),
  },
  {
    id: 'req-13', customerId: 'cp-daig', title: 'Daig orders for Daig House Pindi',
    description: 'Party daigs from Committee Chowk. A page with sizes, a lead time, and WhatsApp checkout. Nearly all orders arrive after 9pm.',
    category: 'Restaurant', skills: ['React'], budgetMin: 70000, budgetMax: 100000, currency: 'PKR',
    deadline: day(16), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: ago(5),
  },
  {
    id: 'req-14', customerId: 'cp-loom', title: 'Lookbook for Loom & Line',
    description: 'A cloth shop in Commercial Market. Twelve fabrics, stitch lead times, and a WhatsApp button. Facebook is not enough when a school sends a list.',
    category: 'Retail', skills: ['Tailwind CSS'], budgetMin: 55000, budgetMax: 85000, currency: 'PKR',
    deadline: day(22), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: ago(7),
  },
  {
    id: 'req-15', customerId: 'cp-kiosk', title: 'One-pager for Kiosk Coffee',
    description: 'A six-seat counter in G-9. Menu, hours, and a map pin. We close when the urn is empty, which the page should say.',
    category: 'Cafe', skills: ['React'], budgetMin: 40000, budgetMax: 60000, currency: 'PKR',
    deadline: day(9), visibility: 'PUBLIC', invitedFreelancerIds: [], status: 'OPEN', createdAt: ago(2),
  },
];

export const seedChats: ScoutChat[] = [
  {
    id: 'chat-chai',
    freelancerId: 'fp-1',
    channel: 'EMAIL',
    mode: 'ATTENTION',
    unread: true,
    title: 'Chai Khana Archive',
    party: 'Owner',
    businessId: 'biz-chai',
    demoId: 'demo-biz-chai',
    templateId: 'restaurant',
    updatedAt: ago(2),
    messages: [
      { id: 'cm-chai-1', sender: 'ai', text: 'Email sent with the Saidpur demo. I asked them to open it on a phone and said the Friday seating could be added.', createdAt: ago(6) },
      { id: 'cm-chai-2', sender: 'client', text: 'This is close. Can you add a Friday dastarkhwan booking and keep the kulhar photo? We can talk money this week.', createdAt: ago(2) },
    ],
  },
  {
    id: 'chat-paper',
    freelancerId: 'fp-1',
    channel: 'EMAIL',
    mode: 'AI',
    unread: false,
    title: 'Paper & Pine',
    party: 'Counter',
    businessId: 'biz-paper',
    demoId: 'demo-biz-paper',
    templateId: 'retail',
    updatedAt: ago(4),
    messages: [
      { id: 'cm-paper-1', sender: 'ai', text: 'Catalog email sent to orders@paperandpine.pk. No reply yet. I will nudge on day five unless you take the thread.', createdAt: ago(4) },
    ],
  },
  {
    id: 'chat-saffron',
    freelancerId: 'fp-1',
    channel: 'WHATSAPP',
    mode: 'ATTENTION',
    unread: true,
    title: 'Saffron & Salt',
    party: 'Hina Dar',
    businessId: 'biz-saffron',
    customerId: 'cp-saffron',
    projectId: 'proj-saffron',
    demoId: 'demo-biz-saffron',
    templateId: 'restaurant',
    updatedAt: ago(1),
    messages: [
      { id: 'cm-saf-1', sender: 'ai', text: 'WhatsApp sent with the bakery demo. Hina approved it and the build is open.', createdAt: ago(11) },
      { id: 'cm-saf-2', sender: 'client', text: 'Please keep the Eid preorder banner up through Chaand Raat, and add the parking note for Street 12.', createdAt: ago(1) },
    ],
  },
];

export const seedPortfolio: PortfolioPiece[] = [
  {
    id: 'port-menu',
    freelancerId: 'fp-1',
    title: 'Menu page redesign',
    client: 'Lahore Bites',
    category: 'Restaurant',
    summary: 'A phone menu that replaced a photographed PDF.',
    liveUrl: 'https://menu.lahorebites.pk',
    templateId: 'restaurant',
    stack: ['React', 'Tailwind CSS'],
    beforeNote: 'The old menu was a PDF photographed off the wall.',
    featured: true,
    hidden: false,
    order: 0,
    projectId: 'proj-2',
    publishedAt: ago(40),
  },
  {
    id: 'port-dental',
    freelancerId: 'fp-1',
    title: 'Premier Dental booking',
    client: 'Premier Dental',
    category: 'Clinic',
    summary: 'Two branches, doctor list, and a same-week booking note.',
    liveUrl: 'https://premierdental.pk',
    templateId: 'clinic',
    stack: ['WordPress'],
    beforeNote: 'Appointments were a missed-call log.',
    featured: false,
    hidden: false,
    order: 1,
    publishedAt: ago(80),
  },
];

export const deskInvoices: Invoice[] = [
  {
    id: 'inv-menu',
    invoiceNumber: 'INV-2026-008',
    businessId: 'biz-paper',
    clientName: 'Lahore Bites',
    clientEmail: 'hassan@lahorebites.pk',
    clientAddress: 'DHA, Lahore',
    date: ago(50).split('T')[0],
    dueDate: ago(36).split('T')[0],
    items: [{ description: 'Menu page redesign', quantity: 1, unitPrice: 25000, amount: 25000 }],
    subtotal: 25000, tax: 0, total: 25000, currency: 'PKR', status: 'PAID',
    notes: 'Paid on handover.',
    freelancerId: 'fp-1',
    projectId: 'proj-2',
  },
  {
    id: 'inv-saffron',
    invoiceNumber: 'INV-2026-014',
    businessId: 'biz-saffron',
    clientName: 'Saffron & Salt',
    clientEmail: 'hina@saffronandsalt.pk',
    clientAddress: 'Street 12, E-11/2, Islamabad',
    date: ago(5).split('T')[0],
    dueDate: day(6),
    items: [{ description: 'Menu structure milestone', quantity: 1, unitPrice: 25000, amount: 25000 }],
    subtotal: 25000, tax: 0, total: 25000, currency: 'PKR', status: 'SENT',
    notes: 'Due after the menu milestone.',
    freelancerId: 'fp-1',
    projectId: 'proj-saffron',
  },
  {
    id: 'inv-host',
    invoiceNumber: 'INV-2026-011',
    businessId: 'biz-saffron',
    clientName: 'Saffron & Salt',
    clientEmail: 'hina@saffronandsalt.pk',
    clientAddress: 'Street 12, E-11/2, Islamabad',
    date: ago(20).split('T')[0],
    dueDate: ago(4).split('T')[0],
    items: [{ description: 'Domain and first year of hosting', quantity: 1, unitPrice: 8000, amount: 8000 }],
    subtotal: 8000, tax: 0, total: 8000, currency: 'PKR', status: 'OVERDUE',
    notes: 'Domain year, separate from the build.',
    freelancerId: 'fp-1',
    projectId: 'proj-saffron',
  },
];

export const extraPointEvents: PointEvent[] = [
  { id: 'pe-port', freelancerId: 'fp-1', reason: 'PUBLISH_PORTFOLIO', points: 15, label: 'Published Menu page redesign', refId: 'port:port-menu', createdAt: ago(40) },
  { id: 'pe-paid', freelancerId: 'fp-1', reason: 'INVOICE_PAID', points: 25, label: 'Lahore Bites paid INV-2026-008', refId: 'paid:inv-menu', createdAt: ago(44) },
  { id: 'pe-done', freelancerId: 'fp-1', reason: 'COMPLETE_PROJECT', points: 35, label: 'Completed Menu page redesign', refId: 'done:proj-2', createdAt: ago(45) },
];
