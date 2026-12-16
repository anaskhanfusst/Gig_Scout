import type { Business } from '../types/index.ts';
import type { LeadMeta } from '../services/mockDb.ts';

export interface GoogleBusinessPhoto {
  url: string;
  caption: string;
  source: 'Owner' | 'Google Maps' | 'Customer';
}

export interface GoogleBusinessReview {
  id: string;
  author: string;
  rating: number;
  relativeTime: string;
  text: string;
}

export interface GoogleBusinessProfileData {
  photos: GoogleBusinessPhoto[];
  description: string;
  hours: string;
  isOpenNow: boolean;
  priceRange: string;
  services: string[];
  highlights: string[];
  customerVibe: string;
  brandTone: string;
  reviews: GoogleBusinessReview[];
  googleMapsUrl: string;
  phone: string;
  email: string;
  address: string;
}

interface PhotoSet {
  keywords: RegExp;
  photos: Array<{ url: string; caption: string; source: 'Owner' | 'Google Maps' | 'Customer' }>;
  highlights: string[];
  defaultPrice: string;
  reviewers: string[];
}

const CATEGORY_PHOTO_SETS: PhotoSet[] = [
  {
    keywords: /matcha|tea|cafe|café|coffee|espresso|roast|gelato/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80', caption: 'Signature Beverages', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80', caption: 'Cafe Interior & Seating', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80', caption: 'Freshly Brewed Bar', source: 'Customer' },
      { url: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=900&q=80', caption: 'Storefront Ambiance', source: 'Owner' },
    ],
    highlights: ['Dine-in', 'Takeaway', 'Free Wi-Fi', 'Specialty Drinks'],
    defaultPrice: '$$ · Moderate',
    reviewers: ['Ayesha K.', 'Hamza R.', 'Sarah M.'],
  },
  {
    keywords: /bakery|cake|pastry|patisserie|bread|sweet/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80', caption: 'Artisan Fresh Bakes', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80', caption: 'Pastry Display Counter', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80', caption: 'Custom Celebration Cakes', source: 'Customer' },
      { url: 'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=900&q=80', caption: 'Bakery Interior', source: 'Owner' },
    ],
    highlights: ['Fresh Daily', 'Custom Orders', 'Takeaway', 'Gift Boxes'],
    defaultPrice: '$$ · Moderate',
    reviewers: ['Zainab A.', 'Bilal T.', 'Nadia H.'],
  },
  {
    keywords: /restaurant|karahi|bbq|grill|steak|dining|food|bistro|eatery|kitchen/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80', caption: 'Main Dining Room', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80', caption: 'Evening Seating & Ambiance', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80', caption: 'Signature Platter', source: 'Customer' },
      { url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80', caption: 'Chef Specialties', source: 'Owner' },
    ],
    highlights: ['Dine-in', 'Family Seating', 'Takeaway', 'Delivery Available'],
    defaultPrice: '$$ · Mid-Range',
    reviewers: ['Usman M.', 'Fatima S.', 'Ali R.'],
  },
  {
    keywords: /dent|orthodont|clinic|medical|health|doctor/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80', caption: 'Modern Treatment Suite', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80', caption: 'Dental Care Equipment', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80', caption: 'Patient Reception Area', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80', caption: 'Consultation Room', source: 'Customer' },
    ],
    highlights: ['Appointments Recommended', 'Sterilized Equipment', 'Specialist Doctors', 'Parking Available'],
    defaultPrice: '$$$ · Clinical',
    reviewers: ['Dr. Kamran I.', 'Hira N.', 'Omar F.'],
  },
  {
    keywords: /\bdogs?\b|\bpets?\b|\bcanine|\bpupp(y|ies)|\bvet\b|\bveterinar/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=80', caption: '1-to-1 Gentle Grooming', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80', caption: 'Happy Groomed Pups', source: 'Customer' },
      { url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80', caption: 'Calm Cage-Free Care', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a?auto=format&fit=crop&w=900&q=80', caption: 'Puppy Spa Bath', source: 'Owner' },
    ],
    highlights: ['Cage-Free Salon', 'One-to-One Care', 'Organic Shampoos', 'Canine First-Aid'],
    defaultPrice: '$$ · Per Breed',
    reviewers: ['Claire B.', 'Tom W.', 'Sophie H.'],
  },
  {
    keywords: /salon|spa|aesthetic|beauty|skin|hair|barber|blade|bridal/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80', caption: 'Studio Interior', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80', caption: 'Styling & Treatments', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=80', caption: 'Relaxation Lounge', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80', caption: 'Skincare & Spa', source: 'Customer' },
    ],
    highlights: ['By Appointment', 'Walk-ins Welcome', 'Certified Specialists', 'Private Rooms'],
    defaultPrice: '$$ · Premium',
    reviewers: ['Sana B.', 'Emily W.', 'Maham Z.'],
  },
  {
    keywords: /electric|plumb|boiler|heating|window\s*clean|hvac|solar|ev\s*charger/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80', caption: 'Certified Panel & Testing', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=900&q=80', caption: 'Home EV Charger Install', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80', caption: 'Precision Engineering', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=900&q=80', caption: 'On-Site Inspection', source: 'Customer' },
    ],
    highlights: ['Fully Certified', 'Upfront Fixed Quotes', '5-Year Warranty', '24/7 Emergency'],
    defaultPrice: '$$ · Fixed Quotes',
    reviewers: ['Oliver P.', 'Hannah M.', 'David K.'],
  },
  {
    keywords: /law\b|legal|attorney|chambers|advocate|tax\s*associates/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80', caption: 'Legal Chambers & Counsel', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80', caption: 'Client Conference Room', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80', caption: 'Corporate Documentation', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80', caption: 'Confidential Advisory', source: 'Customer' },
    ],
    highlights: ['Licensed Advocates', 'Strict Confidentiality', 'Corporate & Tax Law', 'By Appointment'],
    defaultPrice: '$$$ · Fixed Retainers',
    reviewers: ['Salman R.', 'Farah T.', 'Kamran A.'],
  },
  {
    keywords: /boutique|thread|pret|clothing|fashion|apparel/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80', caption: 'Boutique Showroom', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80', caption: 'Seasonal Ready-to-Wear', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80', caption: 'Tailored Collection', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80', caption: 'Custom Fittings', source: 'Customer' },
    ],
    highlights: ['Ready-to-Wear', 'Custom Tailoring', 'Nationwide COD', 'Pure Fabrics'],
    defaultPrice: '$$ · Seasonal Edit',
    reviewers: ['Maham Z.', 'Amina S.', 'Sana H.'],
  },
  {
    keywords: /gym|fitness|pilates|crossfit|workout|training/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80', caption: 'Main Training Floor', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=80', caption: 'Strength & Weights Zone', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=80', caption: 'Group Fitness Studio', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80', caption: 'Personal Coaching', source: 'Customer' },
    ],
    highlights: ['Personal Training', 'Locker Rooms', 'Modern Machines', 'Flexible Memberships'],
    defaultPrice: '$$ · Membership',
    reviewers: ['Saad Q.', 'Daniyal A.', 'Chris P.'],
  },
  {
    keywords: /auto|car|motor|mechanic|detailing|workshop|garage/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80', caption: 'Service Bay & Diagnostics', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80', caption: 'Detailing Finish', source: 'Customer' },
      { url: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80', caption: 'Mechanical Inspection', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80', caption: 'Customer Vehicles', source: 'Owner' },
    ],
    highlights: ['Computerized Diagnostics', 'Same-Day Service', 'Genuine Parts', 'Waiting Lounge'],
    defaultPrice: '$$ · Transparent Quotes',
    reviewers: ['Faisal K.', 'Tariq M.', 'James L.'],
  },
  {
    keywords: /real\s*estate|property|realty|law|attorney|legal|electr|plumb|home/i,
    photos: [
      { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80', caption: 'Client Office & Studio', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80', caption: 'Featured Showcase', source: 'Google Maps' },
      { url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80', caption: 'Consultation & Services', source: 'Owner' },
      { url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80', caption: 'Meeting Suite', source: 'Customer' },
    ],
    highlights: ['Licensed Professionals', 'Free Consultation', 'On-Site Support', 'Verified Listing'],
    defaultPrice: '$$ · Quote Based',
    reviewers: ['Adeel H.', 'Raza S.', 'Oliver G.'],
  },
];

const FALLBACK_SET: PhotoSet = {
  keywords: /.*/,
  photos: [
    { url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80', caption: 'Storefront & Interior', source: 'Owner' },
    { url: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=900&q=80', caption: 'Customer Experience', source: 'Google Maps' },
    { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80', caption: 'Workspace & Reception', source: 'Owner' },
    { url: 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=900&q=80', caption: 'Local Presence', source: 'Customer' },
  ],
  highlights: ['Verified Google Business', 'Walk-ins Welcome', 'High Local Rating', 'Phone Enquiries'],
  defaultPrice: '$$ · Standard',
  reviewers: ['Hassan A.', 'Maria K.', 'Imran S.'],
};

const RELATIVE_TIMES = ['1 week ago', '3 weeks ago', '1 month ago', '2 months ago'];

export function getGoogleBusinessProfile(business: Business, _meta?: LeadMeta): GoogleBusinessProfileData {
  const matchText = `${business.category} ${business.name}`;
  const matchedSet = CATEGORY_PHOTO_SETS.find((s) => s.keywords.test(matchText)) || FALLBACK_SET;

  // Merge any bespoke photos already attached to website sections or research
  const existingUrls: GoogleBusinessPhoto[] = [];
  if (business.website?.sections) {
    for (const sec of business.website.sections) {
      if (sec.images && sec.images.length > 0) {
        sec.images.forEach((url, idx) => {
          if (url && !existingUrls.some((p) => p.url === url)) {
            existingUrls.push({
              url,
              caption: sec.title || `Uploaded Photo ${idx + 1}`,
              source: 'Owner',
            });
          }
        });
      }
    }
  }

  const combinedPhotos: GoogleBusinessPhoto[] = [...existingUrls];
  for (const p of matchedSet.photos) {
    if (!combinedPhotos.some((x) => x.url === p.url)) {
      combinedPhotos.push(p);
    }
  }

  const rawReviews = business.research?.topReviews?.length
    ? business.research.topReviews
    : [
        `Excellent ${business.category.toLowerCase()} in ${business.city}! Staff is super friendly and service quality is top notch.`,
        `Clean environment, great attention to detail. Would be even easier if they had an online website for booking & menu.`,
      ];

  const reviews: GoogleBusinessReview[] = rawReviews.map((text, idx) => ({
    id: `rev-${business.id}-${idx}`,
    author: matchedSet.reviewers[idx % matchedSet.reviewers.length],
    rating: idx === 0 ? Math.min(5, Math.max(4, Math.round(business.rating))) : 5,
    relativeTime: RELATIVE_TIMES[idx % RELATIVE_TIMES.length],
    text,
  }));

  const mapsQuery = encodeURIComponent(`${business.name} ${business.address || business.location}`);

  return {
    photos: combinedPhotos.slice(0, 6),
    description:
      business.research?.description ||
      `${business.name} is a popular ${business.category.toLowerCase()} located in ${business.location}, rated ${business.rating.toFixed(1)}★ across ${business.reviewCount} Google reviews.`,
    hours: business.research?.hours || 'Open Daily · 10:00 AM – 10:00 PM',
    isOpenNow: true,
    priceRange: business.research?.priceRange || matchedSet.defaultPrice,
    services:
      business.research?.services?.length
        ? business.research.services
        : [business.category, 'Walk-in Service', 'Custom Consultation'],
    highlights: matchedSet.highlights,
    customerVibe: business.research?.customerVibe || 'Welcoming local spot with strong repeat customers.',
    brandTone: business.research?.brandTone || 'Warm, trustworthy, service-first',
    reviews,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
    phone: business.phone || 'Not listed',
    email: business.email || 'Not listed',
    address: business.address || business.location,
  };
}
