import { Business, AutomationRun, InboxThread, FollowUpItem, Invoice, ActivityEvent, PlatformSettings } from '../types.ts';

const geminiConfigured =
  (typeof process !== 'undefined' && !!process.env.GEMINI_API_KEY) ||
  (typeof import.meta !== 'undefined' &&
    !!import.meta.env &&
    !!(import.meta.env.VITE_GEMINI_CONFIGURED || import.meta.env.VITE_GEMINI_API_KEY));

export const initialSettings: PlatformSettings = {
  autonomyMode: 'CONTROLLED',
  defaultCurrency: 'PKR',
  defaultCountry: 'PK',
  geminiModel: 'gemini-3.8-flash',
  dailyFollowupTime: '09:00',
  announceVoice: false,
  agencyName: 'Gig Scout Digital Studio',
  agencyEmail: 'hello@gigscout.agency',
  apiKeys: {
    googlePlacesConfigured: true,
    geminiConfigured,
    resendConfigured: true,
    vercelConfigured: true,
  },
};

export const initialBusinesses: Business[] = [
  {
    id: 'biz-hidamari',
    name: 'Hidamari Matcha',
    category: 'Matcha & Gelato Bar',
    location: 'Las Vegas, NV, US',
    city: 'Las Vegas',
    country: 'US',
    status: 'OUTREACH_SENT',
    rating: 4.6,
    reviewCount: 106,
    hasWebsite: false,
    phone: '(702) 555-0142',
    email: 'hello@hidamarimatcha.example',
    address: '4280 S Spring Mountain Rd, Las Vegas, NV 89102',
    leadStream: 'NO_WEBSITE',
    opportunityScore: 94,
    scoreBreakdown: {
      websiteScore: 10,
      onlinePresenceScore: 88,
      contactConfidence: 95,
      buyingPotential: 92,
      rationale: 'High foot traffic cafe with rave Google reviews but zero dedicated web presence; missing online order pick-up revenue.',
      recommendedImprovements: [
        'Bespoke Japanese aesthetic website with bilingual touch',
        'Direct menu exploration with sweetness level guides',
        'Mobile pre-order click-to-WhatsApp'
      ]
    },
    research: {
      description: 'Artisanal ceremonial-grade matcha cafe and handcrafted Italian gelato bar in Chinatown Las Vegas.',
      services: ['Ceremonial Matcha Latte', 'Artisanal Gelato & Affogato', 'Ube Matcha Cold Foam', 'Bake-at-Home Matcha Treats'],
      priceRange: '$$ (Avg $7 - $12)',
      customerVibe: 'Calm, minimalist Japanese sanctuary away from the Strip bustle.',
      visualPalette: ['#2F4A24', '#F4F1EA', '#D4A373', '#1B2616'],
      hours: 'Open Daily · 10:00 AM – 11:00 PM',
      topReviews: [
        'The best matcha in Vegas! The mango jasmine cheese foam is unreal.',
        'Super cozy space with genuine ceremonial grade green tea.'
      ],
      brandTone: 'Zen, authentic, craft-first, peaceful'
    },
    website: {
      id: 'web-hidamari',
      title: 'Hidamari Matcha · Las Vegas',
      tagline: 'Where matcha meets calm.',
      theme: 'zen-editorial',
      slug: 'hidamari-matcha',
      deployedUrl: '/demo/hidamari-matcha',
      pages: ['Home', 'Menu', 'The Tea', 'Locations & Hours', 'Order Ahead'],
      primaryColor: '#2F4A24',
      secondaryColor: '#F4F1EA',
      accentColor: '#D4A373',
      sections: [
        {
          id: 'sec-hero',
          type: 'hero',
          title: 'Where matcha meets calm.',
          subtitle: 'やさしい甘さと、抹茶の余韻。',
          content: 'Premium Japanese matcha and artisanal gelato in Las Vegas. Every drink is made to order in an open kitchen, and sweetened exactly as much, or as little, as you like.',
          ctaText: 'See the menu',
          ctaLink: '#menu',
          images: [
            'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80'
          ]
        },
        {
          id: 'sec-signature',
          type: 'menu',
          title: 'Three to try first',
          subtitle: 'SIGNATURES',
          content: 'The drinks people keep posting about, each built on the same premium matcha and finished with something comforting on top: cream, cheese foam, crumble, or a scoop of gelato.',
          items: [
            { name: 'Double Matcha Latte', description: 'Rich single-origin ceremonial green tea, oat milk, slow-poured.', price: '$7.50', tag: 'Popular' },
            { name: 'Mango Jasmine Tea Cheese Foam', description: 'Fresh Taiwanese jasmine green tea with diced mango and Himalayan salt cloud foam.', price: '$8.25', tag: 'Staff Pick' },
            { name: 'Ube Matcha Latte', description: 'Purple yam reduction layer beneath velvety emerald matcha foam.', price: '$8.00' }
          ]
        },
        {
          id: 'sec-quote',
          type: 'about',
          title: 'The Philosophy',
          content: '"Not everything needs to be loud. Some things are meant to be grounded, bitter, and real."',
          subtitle: 'KIZUNAI MATCHA · THE WEEK BEFORE OPENING'
        },
        {
          id: 'sec-hours',
          type: 'hours',
          title: 'Visit Us',
          subtitle: '4280 S Spring Mountain Rd, Las Vegas · Open Daily 10AM - 11PM'
        }
      ],
      qualityScore: 98,
      qualityAudit: {
        score: 98,
        checks: [
          { name: 'Mobile Responsiveness', passed: true, detail: 'Tested on 375px viewport with zero overflow.' },
          { name: 'Contrast Ratio', passed: true, detail: 'WCAG AAA 7.2:1 contrast for matcha dark green on cream.' },
          { name: 'Typography Scale', passed: true, detail: 'Serif display font with balanced line wrapping.' },
          { name: 'Direct Call-to-Action', passed: true, detail: 'Click-to-call & Google Maps directions working.' }
        ],
        fixesApplied: ['Adjusted mobile padding on signature drinks', 'Verified image aspect ratios']
      },
      updatedAt: '2026-11-10T14:20:00Z'
    },
    pitch: {
      subject: 'A website for Hidamari Matcha',
      body: 'Hi Yuki,\n\nI came across Hidamari Matcha on Google Maps and noticed there’s no website, so I built you one: /demo/hidamari-matcha\n\nIt’s live. If you like the site, it’s yours, on your own domain.\n\nAnd one more thing you can try right now: call +1 (702) 555-0142 and it’ll answer as Hidamari Matcha, the way an AI receptionist would when you can’t get to the phone.\n\nSam · Gig Scout Digital Web Studio',
      previewUrl: '/demo/hidamari-matcha',
      status: 'SENT',
      sentAt: '2026-11-10T16:12:00Z'
    },
    notes: '4.6 stars from 106 reviews. Bilingual menu, English and Japanese. High engagement.',
    createdAt: '2026-11-10T10:00:00Z',
    updatedAt: '2026-11-10T16:12:00Z'
  },
  {
    id: 'biz-beckwith',
    name: 'Beckwith Aesthetics',
    category: 'Aesthetics Studio',
    location: 'Harrogate, North Yorkshire, UK',
    city: 'Harrogate',
    country: 'UK',
    status: 'RESPONDED',
    rating: 4.9,
    reviewCount: 88,
    hasWebsite: false,
    phone: '+44 1423 500192',
    email: 'hannah@beckwithaesthetics.co.uk',
    address: '14 Montpellier Parade, Harrogate HG1 2TG',
    leadStream: 'BOOKING_ONLY',
    opportunityScore: 96,
    scoreBreakdown: {
      websiteScore: 15,
      onlinePresenceScore: 92,
      contactConfidence: 98,
      buyingPotential: 95,
      rationale: 'Currently relies exclusively on Fresha booking widget with heavy commission fees; high value client conversions.',
      recommendedImprovements: ['Independent booking calendar', 'Before/After clinical gallery', 'Doctor credentials profile']
    },
    research: {
      description: 'Doctor-led aesthetic medicine and skin rejuvenation clinic offering bespoke facial contouring and medical-grade skincare.',
      services: ['Bespoke Facial Rejuvenation', 'Microneedling & Polynucleotides', 'Medical Grade Peels', 'Lip Contouring'],
      customerVibe: 'Clinical elegance, high trust, discreet luxury.',
      visualPalette: ['#1C1917', '#E7D8C9', '#B5838D'],
      hours: 'Mon-Sat · 09:30 AM – 06:00 PM',
      topReviews: ['Hannah is incredibly skilled and explains every step thoroughly. Wouldn\'t trust anyone else with my skin.']
    },
    website: {
      id: 'web-beckwith',
      title: 'Beckwith Aesthetics · Harrogate',
      tagline: 'Doctor-led facial aesthetics and skin health.',
      theme: 'sleek-luxury',
      slug: 'beckwith-aesthetics',
      deployedUrl: '/demo/beckwith-aesthetics',
      pages: ['Home', 'Treatments', 'Clinical Results', 'About Dr. Hannah', 'Book Consultation'],
      primaryColor: '#2B2625',
      secondaryColor: '#F7F5F2',
      accentColor: '#C49A76',
      sections: [
        {
          id: 'b-hero',
          type: 'hero',
          title: 'Quiet refinement in medical aesthetics.',
          subtitle: 'HARROGATE CLINIC · DOCTOR-LED',
          content: 'A doctor-led approach focused on natural facial harmony, restorative skin treatments, and conservative results that look effortlessly like you.',
          ctaText: 'Explore Treatments',
          ctaLink: '#treatments',
          images: [
            'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80',
            'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80'
          ]
        },
        {
          id: 'b-treatments',
          type: 'services',
          title: 'Specialized Clinical Focus',
          subtitle: 'DOCTOR-LED PROTOCOLS',
          items: [
            { name: 'Facial Balancing & Contouring', description: 'Subtle anatomical enhancement tailored to facial bone structure.', price: 'From £350', tag: 'Doctor Led' },
            { name: 'Regenerative Polynucleotides', description: 'Under-eye brightening and cellular skin repair therapy.', price: 'From £280', tag: 'Most Popular' },
            { name: 'Medical-Grade Microneedling', description: 'Collagen induction protocol with growth factor infusions.', price: 'From £195', tag: 'Skin Renewal' }
          ]
        },
        {
          id: 'b-hours',
          type: 'hours',
          title: 'Harrogate Clinic Hours',
          subtitle: '14 Montpellier Parade, Harrogate HG1 2TG · Mon-Sat 09:30 AM – 06:00 PM'
        }
      ],
      qualityScore: 97,
      updatedAt: '2026-11-10T12:00:00Z'
    },
    conversations: [
      {
        id: 'c-1',
        sender: 'agency',
        text: 'Hi Hannah,\n\nI came across Beckwith Aesthetics on Google Maps. Your reviews are lovely, but customers currently can\'t see your full clinical approach outside of Fresha, so I built you one: /demo/beckwith-aesthetics\n\nIt\'s live. If you like it, it\'s yours on your own domain.\n\nSam · Gig Scout Digital Web Studio',
        timestamp: '2026-11-10T09:00:00Z'
      },
      {
        id: 'c-2',
        sender: 'owner',
        text: 'This looks amazing! Can it take bookings too? We’re on Fresha at the moment and paying hefty percentages each month.',
        timestamp: '2026-11-11T00:30:00Z'
      }
    ],
    lastRepliedAt: '2h ago',
    needsAction: true,
    createdAt: '2026-11-09T08:00:00Z',
    updatedAt: '2026-11-11T00:30:00Z'
  },
  {
    id: 'biz-hartford',
    name: 'Hartford Electrical',
    category: 'Electrician & EV Charger Specialist',
    location: 'Cambridge, UK',
    city: 'Cambridge',
    country: 'UK',
    status: 'CONVERTED',
    rating: 5.0,
    reviewCount: 42,
    hasWebsite: true,
    existingWebsiteUrl: '/demo/hartford-electrical',
    phone: '+44 1223 982103',
    email: 'jack@hartfordelectrical.co.uk',
    address: '88 Milton Road, Cambridge CB4 1LA',
    leadStream: 'WEBSITE_RESCUE',
    opportunityScore: 89,
    scoreBreakdown: {
      websiteScore: 85,
      onlinePresenceScore: 90,
      contactConfidence: 100,
      buyingPotential: 96,
      rationale: 'Converted client! Replaced a broken 2014 WordPress site with a high speed booking platform.',
      recommendedImprovements: ['Integrated instant quote calculator', 'Live Google reviews badge', 'Emergency callout banner']
    },
    research: {
      description: 'NICEIC approved commercial and domestic electrical contractors specializing in EV charger installations and solar battery storage.',
      services: ['Home EV Charger Installation', 'Consumer Unit Upgrades', 'EICR Safety Certifications', 'Commercial Rewiring'],
      customerVibe: 'Clean, certified, punctual, responsive.',
      visualPalette: ['#0F172A', '#F8FAFC', '#E11D48'],
      hours: 'Mon-Fri 07:30 - 18:00 · 24/7 Emergency',
      topReviews: ['Jack arrived on time, completed the EV charger cleanly, and helped set up the app. Top notch.']
    },
    website: {
      id: 'web-hartford',
      title: 'Hartford Electrical · Cambridge',
      tagline: 'Certified EV installations & precision electrical engineering.',
      theme: 'minimal-modern',
      slug: 'hartford-electrical',
      deployedUrl: '/demo/hartford-electrical',
      pages: ['Home', 'Services', 'EV Charging', 'Get a Quote'],
      primaryColor: '#0F172A',
      secondaryColor: '#F8FAFC',
      accentColor: '#2563EB',
      sections: [
        {
          id: 'h-hero',
          type: 'hero',
          title: 'Sparks done right. Every circuit certified.',
          subtitle: 'CAMBRIDGE & SURROUNDING COUNTIES · NICEIC APPROVED',
          content: 'Fast, tidy, certified electrical solutions for Cambridge homeowners and businesses. EV chargers, fuseboard upgrades, and 24/7 emergency support with transparent quotes upfront.',
          ctaText: 'Get Instant Estimate',
          ctaLink: '#quote',
          images: [
            'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=80',
            'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=900&q=80'
          ]
        },
        {
          id: 'h-services',
          type: 'services',
          title: 'Certified Electrical & EV Services',
          subtitle: 'FIXED TRANSPARENT PRICING',
          items: [
            { name: '7kW Smart Home EV Charger Install', description: 'Complete supply, load-balancing CT clamp, surge protection, and app handover.', price: 'From £895', tag: 'Most Popular' },
            { name: '18th-Edition Consumer Unit Upgrade', description: 'Full RCBO metal fuseboard replacement with full circuit testing & certificate.', price: 'From £650', tag: 'NICEIC Certified' },
            { name: 'EICR Electrical Safety Certificate', description: 'Landlord & homeowner electrical installation condition report within 24 hours.', price: 'From £180', tag: 'Same-Week' }
          ]
        },
        {
          id: 'h-hours',
          type: 'hours',
          title: 'Cambridge Coverage & Hours',
          subtitle: '88 Milton Road, Cambridge CB4 1LA · Mon-Fri 07:30 – 18:00 · 24/7 Emergency'
        }
      ],
      qualityScore: 99,
      updatedAt: '2026-11-08T15:00:00Z'
    },
    clientProfile: {
      convertedAt: '2026-11-09T11:00:00Z',
      agreedPrice: 140000,
      currency: 'PKR',
      services: ['Custom Fast Website', 'Google Reviews Integration', '1 Year Managed Hosting', 'WhatsApp Quote Bot'],
      domain: 'hartford-electrical.co.uk',
      hosting: 'Cloudflare Edge',
      paymentStatus: 'PAID',
      invoices: ['INV-2026-001'],
      notes: 'Customer very satisfied. Wants to add a solar panel page next month.'
    },
    notes: 'Converted! Live on their own domain. Wants Google reviews on the site next.',
    createdAt: '2026-11-05T09:00:00Z',
    updatedAt: '2026-11-09T11:00:00Z'
  },
  {
    id: 'biz-larkspur',
    name: 'Larkspur Dog Grooming',
    category: 'Dog Groomer',
    location: 'Harrogate, UK',
    city: 'Harrogate',
    country: 'UK',
    status: 'RESPONDED',
    rating: 4.8,
    reviewCount: 64,
    hasWebsite: false,
    phone: '+44 1423 711204',
    email: 'hello@larkspurdoggrooming.example',
    address: '6 Devonshire Place, Harrogate HG1 4AA',
    leadStream: 'NO_WEBSITE',
    opportunityScore: 91,
    scoreBreakdown: {
      websiteScore: 12,
      onlinePresenceScore: 84,
      contactConfidence: 90,
      buyingPotential: 88,
      rationale: 'Fully booked via Instagram DMs; needs online booking system to avoid phone interruptions during grooming sessions.',
      recommendedImprovements: ['Online breed-based pricing calculator', 'Slot reservation engine', 'Breed photo gallery']
    },
    research: {
      description: 'One-to-one gentle dog grooming salon offering ultrasonic teeth cleaning and relaxing spa baths.',
      services: ['Full Breed Style Groom', 'Puppy Introduction Session', 'Ultrasonic Teeth Cleaning', 'De-shedding Spa Bath'],
      customerVibe: 'Kind, calm, dog-welfare focused.',
      visualPalette: ['#3A506B', '#F7F7F9', '#F4A261'],
      hours: 'Tue-Sat 08:30 - 17:00',
      topReviews: ['My nervous rescue pooch loves coming here. Gentle and patient staff.']
    },
    conversations: [
      {
        id: 'lg-1',
        sender: 'owner',
        text: 'Love it! Could we have a quick chat about it on Thursday? Would love to see if it syncs with Google Calendar.',
        timestamp: '2026-11-10T21:00:00Z'
      }
    ],
    lastRepliedAt: '5h ago',
    needsAction: true,
    createdAt: '2026-11-08T12:00:00Z',
    updatedAt: '2026-11-10T21:00:00Z'
  },
  {
    id: 'biz-mesaverde',
    name: 'Mesa Verde Auto Detailing',
    category: 'Car Detailing & Ceramic Coatings',
    location: 'Henderson, NV, US',
    city: 'Henderson',
    country: 'US',
    status: 'RESPONDED',
    rating: 4.7,
    reviewCount: 82,
    hasWebsite: false,
    phone: '(702) 555-8819',
    email: 'marcus@mesaverdedetailing.example',
    address: '1240 Warm Springs Rd, Henderson, NV 89014',
    leadStream: 'NO_WEBSITE',
    opportunityScore: 92,
    scoreBreakdown: {
      websiteScore: 10,
      onlinePresenceScore: 86,
      contactConfidence: 94,
      buyingPotential: 90,
      rationale: 'High ticket services ($400-$1800 ceramic packages) with no website to showcase paint correction portfolio.',
      recommendedImprovements: ['Vehicle class selection', 'Package comparison table', 'Instant booking deposit']
    },
    research: {
      description: 'High-end automotive studio specializing in multi-stage paint correction, ceramic coatings, and interior detailing.',
      services: ['5-Year Gtechniq Ceramic Coating', '2-Stage Paint Correction', 'Full Interior Steam & Leather Seal', 'Mobile Detailing'],
      customerVibe: 'Automotive precision, gloss obsession, track and exotic car friendly.',
      visualPalette: ['#111111', '#242424', '#DC2626'],
      hours: 'Mon-Sat 08:00 - 18:00',
      topReviews: ['Took my GT3 here after track day. Marcus made the paint look deeper than when it came off the showroom floor.']
    },
    conversations: [
      {
        id: 'mv-1',
        sender: 'owner',
        text: 'Looks great man. What would it take to keep it? Also can we link our square merchant for deposits?',
        timestamp: '2026-11-10T02:00:00Z'
      }
    ],
    lastRepliedAt: '1d ago',
    needsAction: true,
    createdAt: '2026-11-07T14:00:00Z',
    updatedAt: '2026-11-10T02:00:00Z'
  },
  {
    id: 'biz-pendleton-pk',
    name: 'Savour Artisan Bakery & Cafe',
    category: 'Artisan Bakery & Cafe',
    location: 'Rawalpindi, PK',
    city: 'Rawalpindi',
    country: 'PK',
    status: 'OUTREACH_SENT',
    rating: 4.8,
    reviewCount: 215,
    hasWebsite: false,
    phone: '+92 51 5567890',
    email: 'info@savourbakery.pk',
    address: 'Bank Road, Saddar, Rawalpindi, Punjab, Pakistan',
    leadStream: 'NO_WEBSITE',
    opportunityScore: 95,
    scoreBreakdown: {
      websiteScore: 8,
      onlinePresenceScore: 89,
      contactConfidence: 96,
      buyingPotential: 94,
      rationale: 'Iconic Rawalpindi bakery with hundreds of daily customers; relies entirely on walk-ins and phone calls. High opportunity for delivery & custom cake bookings.',
      recommendedImprovements: ['Custom birthday cake ordering form in PKR', 'WhatsApp direct order button', 'Sourdough & pastry daily fresh roster']
    },
    research: {
      description: 'Famous local European-style bakery producing sourdough loaves, French viennoiserie, traditional chai, and celebratory cakes in Saddar Rawalpindi.',
      services: ['Handcrafted Sourdough Bread', 'Custom Celebratory Cakes', 'Specialty Coffee & Karak Chai', 'Breakfast & Brunch Platters'],
      priceRange: 'PKR 450 - PKR 3,500',
      customerVibe: 'Warm, bustling, aromatic, heritage meets contemporary.',
      visualPalette: ['#2B1B17', '#FDF8F0', '#C68B59'],
      hours: 'Open Daily · 07:30 AM – 11:30 PM',
      topReviews: ['Their almond croissants and sourdough are unmatched in the twin cities. Authentic taste.']
    },
    website: {
      id: 'web-savour',
      title: 'Savour Artisan Bakery · Rawalpindi',
      tagline: 'Artisanal breads, celebratory cakes, and slow mornings.',
      theme: 'artisan-warm',
      slug: 'savour-bakery-rawalpindi',
      deployedUrl: '/demo/savour-bakery-rawalpindi',
      pages: ['Home', 'Bakery Menu', 'Custom Cakes', 'Visit Saddar'],
      primaryColor: '#36231C',
      secondaryColor: '#FFFBF5',
      accentColor: '#C4824C',
      sections: [
        {
          id: 'sb-hero',
          type: 'hero',
          title: 'Crafted with flour, water, salt, and patience.',
          subtitle: 'BANK ROAD, SADDAR · RAWALPINDI',
          content: 'Bringing slow-fermented sourdoughs, flaky French butter croissants, and bespoke celebration cakes to the heart of Rawalpindi. Baked fresh before dawn, every single morning.',
          ctaText: 'Explore Bakery Menu',
          ctaLink: '#menu',
          images: [
            'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
            'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80'
          ]
        },
        {
          id: 'sb-menu',
          type: 'menu',
          title: 'Fresh From Our Saddar Ovens',
          subtitle: 'DAILY ARTISAN BAKE',
          items: [
            { name: '36-Hour Country Sourdough Loaf', description: 'Naturally leavened heritage wheat boule with crisp crust and open airy crumb.', price: 'PKR 950', tag: 'Baked 6 AM' },
            { name: 'Twice-Baked Almond Croissant', description: 'Cultured butter French viennoiserie filled with roasted almond frangipane.', price: 'PKR 580', tag: 'Best Seller' },
            { name: 'Belgian Chocolate Celebration Cake', description: '2 lb dark chocolate ganache cake with custom message — same-day Saddar pickup.', price: 'PKR 3,400', tag: 'Custom Order' }
          ]
        },
        {
          id: 'sb-hours',
          type: 'hours',
          title: 'Visit Saddar Bakery',
          subtitle: 'Bank Road, Saddar, Rawalpindi · Open Daily 07:30 AM – 11:30 PM'
        }
      ],
      qualityScore: 96,
      updatedAt: '2026-11-10T16:00:00Z'
    },
    pitch: {
      subject: 'A modern website for Savour Bakery Saddar',
      body: 'As-salamu alaykum,\n\nI was looking at your bakery on Google Maps and noticed that customers in Rawalpindi and Islamabad currently have no way to view your cake catalogue or order fresh sourdough online.\n\nI built a fast, beautiful website concept for Savour Bakery: /demo/savour-bakery-rawalpindi\n\nIt connects directly to WhatsApp for easy customer orders. If you like it, it can go live on your own custom .pk domain in 24 hours.\n\nWarm regards,\nSam · Gig Scout Digital Web Studio\nWhatsApp: +92 300 1234567',
      previewUrl: '/demo/savour-bakery-rawalpindi',
      status: 'SENT',
      sentAt: '2026-11-10T17:00:00Z'
    },
    notes: 'Massive local brand in Rawalpindi. Pitch sent in bilingual English with Urdu warmth.',
    createdAt: '2026-11-09T14:00:00Z',
    updatedAt: '2026-11-10T17:00:00Z'
  },
  {
    id: 'biz-fewright',
    name: 'Fewright Plumbing & Heating',
    category: 'Plumber & Boiler Engineer',
    location: 'Harrogate, UK',
    city: 'Harrogate',
    country: 'UK',
    status: 'CONVERTED',
    rating: 4.9,
    reviewCount: 51,
    hasWebsite: true,
    existingWebsiteUrl: '/demo/fewright-plumbing-heating',
    phone: '+44 1423 881923',
    email: 'dave@fewrightplumbing.co.uk',
    address: '42 Skipton Road, Harrogate HG1 4LF',
    leadStream: 'WEBSITE_RESCUE',
    opportunityScore: 88,
    scoreBreakdown: {
      websiteScore: 88,
      onlinePresenceScore: 85,
      contactConfidence: 95,
      buyingPotential: 92,
      rationale: 'Gas Safe registered engineer; converted to modern site with emergency call booking.',
      recommendedImprovements: ['Emergency dispatch button', 'Boiler model selection']
    },
    research: {
      description: 'Gas Safe registered boiler installations, central heating diagnostics, and emergency plumbing services.',
      services: ['Gas Boiler Replacement', 'Emergency Burst Pipe Repair', 'Powerflushing Heating Systems', 'Bathroom Installation'],
      customerVibe: 'Reliable, straightforward, tidy.',
      visualPalette: ['#1E3A8A', '#F1F5F9', '#F59E0B'],
      hours: 'Mon-Sun 24 Hours Emergency',
      topReviews: ['Dave came out on a Sunday when our heat stopped. Fixed it in 45 mins. Lifesaver.']
    },
    clientProfile: {
      convertedAt: '2026-11-06T10:00:00Z',
      agreedPrice: 125000,
      currency: 'PKR',
      services: ['Emergency Plumbing Website', 'Google Maps Local SEO', 'Hosting'],
      domain: 'fewrightplumbing.co.uk',
      hosting: 'Vercel Pro',
      paymentStatus: 'PAID',
      invoices: ['INV-2026-002']
    },
    createdAt: '2026-11-04T08:00:00Z',
    updatedAt: '2026-11-06T10:00:00Z'
  },
  {
    id: 'biz-keatsol',
    name: 'Keatsol Window Cleaning',
    category: 'Commercial Window Cleaner',
    location: 'Harrogate, UK',
    city: 'Harrogate',
    country: 'UK',
    status: 'DEPLOYED',
    rating: 4.8,
    reviewCount: 39,
    hasWebsite: true,
    existingWebsiteUrl: '/demo/keatsol-window-cleaning',
    phone: '+44 1423 339012',
    email: 'team@keatsolwindows.co.uk',
    address: 'Unit 4 Stonefall Estate, Harrogate HG2 7HY',
    leadStream: 'NO_WEBSITE',
    opportunityScore: 85,
    scoreBreakdown: {
      websiteScore: 92,
      onlinePresenceScore: 78,
      contactConfidence: 88,
      buyingPotential: 82,
      rationale: 'Pure water reach-and-wash system for commercial buildings & residences.',
      recommendedImprovements: ['Residential round route map', 'Automated quote calculator']
    },
    research: {
      description: 'Pure water pole window cleaning, gutter vacuum clearing, and solar panel washing.',
      services: ['Pure Water Window Cleaning', 'Gutter Clearance', 'Solar Panel Maintenance', 'Conservatory Roof Restorations'],
      customerVibe: 'Crisp, streak-free, reliable.',
      visualPalette: ['#0284C7', '#F0F9FF', '#0F172A'],
      hours: 'Mon-Fri 08:00 - 17:00',
      topReviews: ['Spotless windows and they always text the day before arriving.']
    },
    createdAt: '2026-11-07T09:00:00Z',
    updatedAt: '2026-11-09T15:00:00Z'
  },
  {
    id: 'biz-chai-shai',
    name: 'Chai Shai Traditional Tea House',
    category: 'Tea Lounge & Street Food',
    location: 'Rawalpindi, PK',
    city: 'Rawalpindi',
    country: 'PK',
    status: 'GATHERED',
    rating: 4.7,
    reviewCount: 340,
    hasWebsite: false,
    phone: '+92 312 9876543',
    email: 'chaishai.rwp@gmail.com',
    address: 'Commercial Market, Satellite Town, Rawalpindi, Pakistan',
    leadStream: 'NO_WEBSITE',
    opportunityScore: 92,
    scoreBreakdown: {
      websiteScore: 5,
      onlinePresenceScore: 91,
      contactConfidence: 94,
      buyingPotential: 90,
      rationale: 'Beloved social gathering spot with over 300 Google reviews; customers want to see late night menu and outdoor seating reserve.',
      recommendedImprovements: ['Late night digital menu', 'Karak chai ordering for corporate deliveries', 'Instagram photo feed integration']
    },
    research: {
      description: 'Famous late-night chai lounge serving Matka Doodh Patti, Paratha rolls, Kashmiri chai, and grilled burgers in Satellite Town.',
      services: ['Authentic Matka Chai', 'Nutella & Cheese Parathas', 'Kashmiri Pink Tea', 'Outdoor Family Dining'],
      priceRange: 'PKR 120 - PKR 800',
      customerVibe: 'Lively, friendly, vibrant evening gatherings.',
      visualPalette: ['#8B4513', '#FFF8DC', '#D2691E'],
      hours: 'Open Daily · 04:00 PM – 03:00 AM',
      topReviews: ['Best doodh patti in Rawalpindi! Perfect place to hang out with friends until late.']
    },
    createdAt: '2026-11-10T11:00:00Z',
    updatedAt: '2026-11-10T11:30:00Z'
  },
  {
    id: 'biz-dental-isb',
    name: 'Islamabad Smile Suite',
    category: 'Dentist & Orthodontics',
    location: 'Islamabad, PK',
    city: 'Islamabad',
    country: 'PK',
    status: 'BUILT',
    rating: 4.9,
    reviewCount: 128,
    hasWebsite: false,
    phone: '+92 51 2289001',
    email: 'care@islamabadsmilesuite.pk',
    address: 'Sector F-7 Markaz, Islamabad, Pakistan',
    leadStream: 'NO_WEBSITE',
    opportunityScore: 97,
    scoreBreakdown: {
      websiteScore: 10,
      onlinePresenceScore: 95,
      contactConfidence: 98,
      buyingPotential: 98,
      rationale: 'High revenue dental clinic performing veneers and implants; patient inquiries currently lost to missed phone calls.',
      recommendedImprovements: ['Smile makeover before-after sliders', 'WhatsApp booking bot', 'Consultation deposit via JazzCash/Bank transfer']
    },
    research: {
      description: 'Premium cosmetic dental practice in F-7 Markaz offering porcelain veneers, invisible aligners, dental implants, and laser whitening.',
      services: ['Porcelain Veneers', 'Clear Aligner Orthodontics', 'Painless Dental Implants', 'Laser Teeth Whitening'],
      priceRange: 'PKR 5,000 - PKR 150,000',
      customerVibe: 'Swiss clinical standards, soothing ambiance, modern equipment.',
      visualPalette: ['#0A2540', '#F6F9FC', '#00D4B2'],
      hours: 'Mon-Sat 11:00 AM - 08:00 PM',
      topReviews: ['Dr. Bilal is world class. Got my aligners here and the treatment was completely seamless.']
    },
    website: {
      id: 'web-isb-dental',
      title: 'Islamabad Smile Suite · F-7 Markaz',
      tagline: 'Precision cosmetic dentistry & gentle oral health.',
      theme: 'minimal-modern',
      slug: 'islamabad-smile-suite',
      deployedUrl: '/demo/islamabad-smile-suite',
      pages: ['Home', 'Cosmetic Treatments', 'Our Doctors', 'Book Appointment'],
      primaryColor: '#0A2540',
      secondaryColor: '#F8FAFC',
      accentColor: '#00D4B2',
      sections: [
        {
          id: 'isb-hero',
          type: 'hero',
          title: 'The confidence of a timeless smile.',
          subtitle: 'SECTOR F-7 MARKAZ · ISLAMABAD',
          content: 'Modern cosmetic and restorative dentistry delivered with Swiss gentleness. Porcelain veneers, clear aligners, laser whitening, and painless dental implants.',
          ctaText: 'Book Consultation',
          ctaLink: '#book',
          images: [
            'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80',
            'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80'
          ]
        },
        {
          id: 'isb-treatments',
          type: 'services',
          title: 'Cosmetic & Restorative Dentistry',
          subtitle: 'SWISS CLINICAL STANDARDS',
          items: [
            { name: 'Porcelain Smile Veneers', description: 'Ultra-thin hand-layered ceramic veneers custom-shaded for natural translucency.', price: 'PKR 35,000 / tooth', tag: 'Smile Makeover' },
            { name: 'Clear Aligner Orthodontics', description: 'Virtually invisible removable aligners planned with 3D digital bite mapping.', price: 'PKR 145,000', tag: 'Most Popular' },
            { name: 'Painless Dental Implants', description: 'Swiss titanium implants with natural zirconia crown restoration.', price: 'PKR 85,000', tag: 'Lifetime Care' }
          ]
        },
        {
          id: 'isb-hours',
          type: 'hours',
          title: 'Clinic Hours & Location',
          subtitle: 'Sector F-7 Markaz, Islamabad · Mon-Sat 11:00 AM – 08:00 PM'
        }
      ],
      qualityScore: 98,
      updatedAt: '2026-11-10T18:00:00Z'
    },
    createdAt: '2026-11-10T12:00:00Z',
    updatedAt: '2026-11-10T18:00:00Z'
  }
];

export const initialRuns: AutomationRun[] = [
  {
    id: 'run-01',
    name: 'Run Gig Scout ×2',
    type: 'PIPELINE_X2',
    status: 'COMPLETED',
    targetCount: 2,
    completedCount: 2,
    currentBusiness: 'Hidamari Matcha',
    currentStep: 'Pitch sent to Hidamari Matcha. Their site is live and email is on its way.',
    steps: [
      { stepNumber: 1, action: 'Read File', detail: 'Reading clients/hidamari-matcha/data/brief.md', timestamp: '14:22:10', status: 'done' },
      { stepNumber: 2, action: 'Read File', detail: 'Reading clients/hidamari-matcha/data/reviews.json (106 reviews evaluated)', timestamp: '14:22:15', status: 'done' },
      { stepNumber: 3, action: 'Synthesize Architecture', detail: 'Generating bespoke zen-editorial layout with Japanese bilingual accents', timestamp: '14:22:21', status: 'done' },
      { stepNumber: 4, action: 'Write File', detail: 'Writing clients/hidamari-matcha/site/app/page.tsx', timestamp: '14:22:35', status: 'done' },
      { stepNumber: 5, action: 'Quality Audit', detail: 'Automated mobile responsiveness & WCAG AA contrast check: passed (98/100)', timestamp: '14:22:42', status: 'done' },
      { stepNumber: 6, action: 'Deploy Edge', detail: 'Published live preview link: /demo/hidamari-matcha', timestamp: '14:22:50', status: 'done' },
      { stepNumber: 7, action: 'Draft Outreach', detail: 'Writing clients/hidamari-matcha/data/outreach-draft.md', timestamp: '14:23:02', status: 'done' },
      { stepNumber: 8, action: 'Send Pitch', detail: 'Pitch sent to hello@hidamarimatcha.example with live link and demo receptionist', timestamp: '14:23:14', status: 'done' }
    ],
    startedAt: '2026-11-10T14:22:00Z',
    finishedAt: '2026-11-10T14:23:15Z',
    location: 'Las Vegas, NV',
    category: 'cafes & matcha'
  }
];

export const initialFollowUps: FollowUpItem[] = [
  {
    id: 'fol-1',
    businessId: 'biz-stonebridge',
    businessName: 'Stonebridge Joinery',
    industry: 'Joiner & Cabinet Maker',
    location: 'Ripon, North Yorkshire, UK',
    siteUrl: '/demo/hartford-electrical',
    touchNumber: 1,
    lastOutreachDaysAgo: 4,
    subject: 'Stonebridge Joinery site preview',
    body: 'Hi Tom, just making sure this reached you. I built Stonebridge Joinery a bespoke website concept and was not sure if it got through: /demo/hartford-electrical. No pressure at all.\n\nSam · Gig Scout Digital Web Studio',
    status: 'READY'
  },
  {
    id: 'fol-2',
    businessId: 'biz-bramley',
    businessName: 'Bramley Auto Bodyworks',
    industry: 'Car Body Repair',
    location: 'Leeds, UK',
    siteUrl: '/demo/mesa-verde-auto-detailing',
    touchNumber: 2,
    lastOutreachDaysAgo: 6,
    subject: 'Quick follow up regarding your auto body concept',
    body: 'Hi Gary, noticed your shop gets consistently strong 5-star Google ratings for bumper repairs. The concept site at /demo/mesa-verde-auto-detailing lets customers snap a damage photo and get an estimate right from their phone. Happy to transfer it to your domain whenever convenient.\n\nSam',
    status: 'READY'
  },
  {
    id: 'fol-3',
    businessId: 'biz-al-rehman',
    businessName: 'Al-Rehman Auto Garage',
    industry: 'Auto Repair & Tuning',
    location: 'Rawalpindi, PK',
    siteUrl: '/demo/mesa-verde-auto-detailing',
    touchNumber: 1,
    lastOutreachDaysAgo: 3,
    subject: 'Website concept for Al-Rehman Auto Saddar',
    body: 'As-salamu alaykum Bhai,\n\nJust wanted to follow up on the website we prepared for Al-Rehman Auto: /demo/mesa-verde-auto-detailing\n\nIt allows Rawalpindi customers to book periodic engine tune-ups and oil changes via WhatsApp instantly. Let me know if you would like any color or text changes.\n\nBest regards,\nSam · Gig Scout Digital',
    status: 'READY'
  },
  {
    id: 'fol-4',
    businessId: 'biz-ely-grooming',
    businessName: 'Pennyroyal Dog Spa',
    industry: 'Pet Grooming',
    location: 'Ely, Cambridgeshire, UK',
    siteUrl: '/demo/larkspur-dog-grooming',
    touchNumber: 2,
    lastOutreachDaysAgo: 5,
    subject: 'Pet booking site preview',
    body: 'Hi Sarah, following up on the grooming showcase website we made for Pennyroyal: /demo/larkspur-dog-grooming. It has automatic confirmation text templates ready for your clients. Would love 5 mins to show you how it stops phone tag during styling.\n\nSam',
    status: 'READY'
  }
];

export const initialInvoices: Invoice[] = [
  {
    id: 'inv-001',
    invoiceNumber: 'INV-2026-001',
    businessId: 'biz-hartford',
    clientName: 'Hartford Electrical (Jack Hartford)',
    clientEmail: 'jack@hartfordelectrical.co.uk',
    clientAddress: '88 Milton Road, Cambridge CB4 1LA, UK',
    date: '2026-11-09',
    dueDate: '2026-11-23',
    items: [
      { description: 'Bespoke Responsive Website Design & Edge Deployment', quantity: 1, unitPrice: 100000, amount: 100000 },
      { description: 'Google Reviews Live Sync & Custom Quote Engine', quantity: 1, unitPrice: 25000, amount: 25000 },
      { description: '12 Months Managed Cloudflare Hosting & SSL', quantity: 1, unitPrice: 15000, amount: 15000 }
    ],
    subtotal: 140000,
    tax: 0,
    total: 140000,
    currency: 'PKR',
    status: 'PAID',
    notes: 'Paid via direct wire transfer. Thank you for your partnership!'
  },
  {
    id: 'inv-002',
    invoiceNumber: 'INV-2026-002',
    businessId: 'biz-fewright',
    clientName: 'Fewright Plumbing & Heating (Dave Fewright)',
    clientEmail: 'dave@fewrightplumbing.co.uk',
    clientAddress: '42 Skipton Road, Harrogate HG1 4LF, UK',
    date: '2026-11-06',
    dueDate: '2026-11-20',
    items: [
      { description: 'Emergency Plumbing Website + Dispatch Click-to-Call', quantity: 1, unitPrice: 95000, amount: 95000 },
      { description: 'Local Google Search Optimization Setup', quantity: 1, unitPrice: 30000, amount: 30000 }
    ],
    subtotal: 125000,
    tax: 0,
    total: 125000,
    currency: 'PKR',
    status: 'PAID',
    notes: 'Paid in full on project handover.'
  }
];

export const initialActivities: ActivityEvent[] = [
  { id: 'act-1', type: 'CLIENT_CONVERTED', businessName: 'Hartford Electrical', description: 'Jack agreed to custom domain deployment and paid PKR 140,000 invoice.', timestamp: 'Yesterday' },
  { id: 'act-2', type: 'REPLY_RECEIVED', businessName: 'Beckwith Aesthetics', description: 'Hannah replied: "This looks amazing! Can it take bookings too?"', timestamp: '2 hours ago' },
  { id: 'act-3', type: 'REPLY_RECEIVED', businessName: 'Larkspur Dog Grooming', description: 'Owner requested a quick call on Thursday.', timestamp: '5 hours ago' },
  { id: 'act-4', type: 'OUTREACH_SENT', businessName: 'Hidamari Matcha', description: 'Personalized pitch email sent with preview link.', timestamp: 'Yesterday' },
  { id: 'act-5', type: 'WEBSITE_BUILT', businessName: 'Islamabad Smile Suite', description: 'Cosmetic clinic website generated and passed quality audit (98/100).', timestamp: '1 day ago' },
  { id: 'act-6', type: 'DISCOVERED', businessName: 'Chai Shai Traditional Cafe', description: 'Discovered high-engagement tea lounge in Rawalpindi with no website.', timestamp: '1 day ago' }
];
