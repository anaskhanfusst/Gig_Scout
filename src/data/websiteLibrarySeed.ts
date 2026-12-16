import { LibraryWebsite, ReusableComponent, DesignSystem, KnowledgeItem } from '../types.ts';

export const initialDesignSystems: DesignSystem[] = [
  {
    id: 'ds-zen-editorial',
    name: 'Zen Editorial Green',
    themeStyle: 'zen-editorial',
    colorPalette: {
      primary: '#2F4A24',
      secondary: '#F4F1EA',
      accent: '#D4A373',
      background: '#F9F7F2',
      text: '#1C2618',
    },
    fontPairing: {
      display: 'Playfair Display',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono',
    },
    radiusScale: 'rounded-2xl',
    headerStyle: 'Minimalist Transparent Float',
    footerStyle: 'Dark Forest Deep Footer',
    buttonVariant: 'Pill Soft Glow',
  },
  {
    id: 'ds-sleek-luxury',
    name: 'Luxury Obsidian & Champagne',
    themeStyle: 'sleek-luxury',
    colorPalette: {
      primary: '#1A1613',
      secondary: '#F7F5F0',
      accent: '#C59B27',
      background: '#12100E',
      text: '#F4EBD9',
    },
    fontPairing: {
      display: 'Playfair Display',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono',
    },
    radiusScale: 'rounded-xl',
    headerStyle: 'Obsidian Blur Glassmorphic',
    footerStyle: 'Monolithic Charcoal Grid',
    buttonVariant: 'Refined Metallic Champagne',
  },
  {
    id: 'ds-high-tech-carbon',
    name: 'High-Tech Carbon & Cobalt',
    themeStyle: 'minimal-modern',
    colorPalette: {
      primary: '#0B0F19',
      secondary: '#F8FAFC',
      accent: '#3B82F6',
      background: '#07090E',
      text: '#F1F5F9',
    },
    fontPairing: {
      display: 'Plus Jakarta Sans',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono',
    },
    radiusScale: 'rounded-lg',
    headerStyle: 'Precision Borderline Grid',
    footerStyle: 'Telemetry Tech Matrix',
    buttonVariant: 'Sharp Chamfered Cobalt',
  },
  {
    id: 'ds-artisan-warm',
    name: 'Artisan Terracotta & Vanilla',
    themeStyle: 'artisan-warm',
    colorPalette: {
      primary: '#36231C',
      secondary: '#FFFBF5',
      accent: '#C4824C',
      background: '#FAF6F0',
      text: '#2B1B17',
    },
    fontPairing: {
      display: 'Playfair Display',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono',
    },
    radiusScale: 'rounded-xl',
    headerStyle: 'Warm Vanilla Classic',
    footerStyle: 'Earthy Espresso Woodcut',
    buttonVariant: 'Warm Amber Textured',
  },
  {
    id: 'ds-clinical-teal',
    name: 'Clinical Minimalist Teal',
    themeStyle: 'minimal-modern',
    colorPalette: {
      primary: '#0A2540',
      secondary: '#F6F9FC',
      accent: '#00D4B2',
      background: '#FFFFFF',
      text: '#0A2540',
    },
    fontPairing: {
      display: 'Plus Jakarta Sans',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono',
    },
    radiusScale: 'rounded-xl',
    headerStyle: 'Sanitary White Floating',
    footerStyle: 'Deep Navy Medical Grid',
    buttonVariant: 'Clean Teal Radiance',
  }
];

export const initialReusableComponents: ReusableComponent[] = [
  {
    id: 'comp-zen-hero',
    name: 'Zen Editorial Hero with Japanese Accents',
    category: 'Hero Banners',
    industry: 'Cafes & Tea Bars',
    componentType: 'Hero Section',
    description: 'Split layout with bilingual typography, circular ceremonial badge, and direct call-to-action.',
    previewSnippet: 'Where matcha meets calm · やさしい甘さと、抹茶の余韻。',
    timesReused: 8,
    rating: 4.9,
    tags: ['Hero', 'Minimal', 'Bilingual', 'Food & Drink'],
  },
  {
    id: 'comp-vehicle-spec-grid',
    name: 'Supercar Vehicle Spec Showcase Card',
    category: 'Vehicle Showcase',
    industry: 'Car Showrooms & Automotive',
    componentType: 'Product Card',
    description: 'Displays automotive performance metrics: Horsepower, 0-60mph, Engine displacement, with instant test drive booking.',
    previewSnippet: '710 HP · 0-60 in 2.8s · V8 Twin-Turbo · Schedule Private Viewing',
    timesReused: 12,
    rating: 4.8,
    tags: ['Automotive', 'Inventory', 'Specs', 'High-Ticket'],
  },
  {
    id: 'comp-fresha-killer-booking',
    name: '0% Commission Aesthetic Booking Calendar',
    category: 'Booking & Reservations',
    industry: 'Salons & Medical Aesthetics',
    componentType: 'Booking Widget',
    description: 'Replaces Fresha/Treatwell with an independent doctor-led reservation system syncing with Google Calendar.',
    previewSnippet: 'Select Treatment → Select Doctor → Instant Confirmation via WhatsApp/SMS',
    timesReused: 15,
    rating: 5.0,
    tags: ['Booking', 'Calendar', 'No-Commission', 'Healthcare'],
  },
  {
    id: 'comp-ecom-quick-cart',
    name: 'E-commerce Quick-Add Catalog with Floating Cart',
    category: 'Product Grids',
    industry: 'E-commerce & Retail',
    componentType: 'Product Catalog',
    description: 'Fast shopping catalog with PKR/USD currency support, variant switcher, and slide-over mini cart.',
    previewSnippet: 'Product Grid · 1-Click Add to Cart · WhatsApp Checkout Trigger',
    timesReused: 11,
    rating: 4.9,
    tags: ['E-commerce', 'Shopping Cart', 'Retail', 'Multi-Currency'],
  },
  {
    id: 'comp-tasting-menu-card',
    name: 'Signature Tasting Course Menu Card',
    category: 'Menus & Catalogs',
    industry: 'Restaurants & Fine Dining',
    componentType: 'Menu Section',
    description: 'Multi-course menu presentation with wine pairing suggestions, dietary tags, and chef notes.',
    previewSnippet: 'Course 01: Hokkaido Scallop Ceviche · Course 02: Wagyu A5 Truffle Glaze',
    timesReused: 9,
    rating: 4.9,
    tags: ['Menu', 'Fine Dining', 'Gastronomy'],
  },
  {
    id: 'comp-emergency-dispatch',
    name: 'Emergency 24/7 Trade Dispatch Hotline Bar',
    category: 'Contact & WhatsApp',
    industry: 'Electricians & Plumbers',
    componentType: 'Callout Banner',
    description: 'High visibility emergency telephone and WhatsApp tap bar for rapid on-site trades callouts.',
    previewSnippet: '24/7 Emergency Dispatch · Cambridge & Surrounding · 45 Min Avg Response',
    timesReused: 7,
    rating: 4.7,
    tags: ['Emergency', 'Callout', 'Trades', 'Click-to-Call'],
  },
  {
    id: 'comp-dentist-smile-slider',
    name: 'Cosmetic Before & After Smile Transformation Slider',
    category: 'Social Proof & Reviews',
    industry: 'Dental Clinics',
    componentType: 'Interactive Comparison',
    description: 'Interactive before/after porcelain veneer transformation with patient testimonial.',
    previewSnippet: 'Porcelain Veneers · 8 Units · Natural Shade BL2 · Dr. Bilal Tariq',
    timesReused: 6,
    rating: 4.8,
    tags: ['Before/After', 'Dental', 'Cosmetic', 'Social Proof'],
  }
];

export const initialKnowledgeItems: KnowledgeItem[] = [
  {
    id: 'kn-rest-whatsapp',
    title: 'Restaurant WhatsApp Direct Order Conversion Pattern',
    category: 'Restaurants & Cafes',
    description: 'Placing a sticky WhatsApp order button alongside the food gallery lifts mobile order inquiries by 42% in Pakistan and regional markets.',
    insight: 'Customers in Rawalpindi, Islamabad, and international tourist hubs prefer chatting directly over complex checkout forms. Ensure WhatsApp pre-populates with item names.',
    sourceWebsiteId: 'lib-saffron-sage',
    sourceWebsiteName: 'Saffron & Sage Fine Dining',
    recommendedFor: ['Restaurants', 'Artisan Bakeries', 'Takeaway Cafes'],
    tags: ['WhatsApp', 'Conversion', 'Mobile-First'],
    reusabilityScore: 98,
  },
  {
    id: 'kn-auto-specs',
    title: 'Automotive Performance Metrics Hierarchy',
    category: 'Car Showrooms',
    description: 'Displaying exact horsepower, 0-60 acceleration, and transmission specs in a compact horizontal strip triggers 28% higher test-drive bookings than generic prose.',
    insight: 'Exotic and luxury car buyers scan for mechanical credentials first. Keep visual contrast high and pair with a prominent WhatsApp VIP inspection button.',
    sourceWebsiteId: 'lib-apex-motors',
    sourceWebsiteName: 'Apex Velocity Motors',
    recommendedFor: ['Car Showrooms', 'Auto Detailing', 'Tuning Garages'],
    tags: ['Specs', 'High-Ticket', 'Automotive'],
    reusabilityScore: 95,
  },
  {
    id: 'kn-aesthetics-trust',
    title: 'Doctor-Led Aesthetics Credentialing Pattern',
    category: 'Medical & Salons',
    description: 'Medical and aesthetic clinics convert 3.2x better when the doctor qualification, GMC/PMC registration, and clinic safety certifications sit directly beneath the hero headline.',
    insight: 'Never hide doctor credentials in the footer. Patients booking high-value facial balancing need immediate safety validation.',
    sourceWebsiteId: 'lib-luxe-bloom',
    sourceWebsiteName: 'Luxe & Bloom Aesthetics',
    recommendedFor: ['Aesthetic Studios', 'Dental Clinics', 'Medical Practices'],
    tags: ['Trust', 'Doctor-Led', 'Healthcare'],
    reusabilityScore: 97,
  },
  {
    id: 'kn-ecom-currency',
    title: 'Dual Currency Fast Shopping Engine',
    category: 'E-commerce',
    description: 'Providing a 1-click toggle between PKR (₨) and USD ($) with local bank transfer (JazzCash/Easypaisa/Bank Alfalah) alongside standard card processing reduces cart abandonment by 35%.',
    insight: 'Local e-commerce customers in Pakistan frequently abandon carts if forced into international USD Stripe forms. Offer localized payment guidelines.',
    sourceWebsiteId: 'lib-velour-oak',
    sourceWebsiteName: 'Velour & Oak Modern Living',
    recommendedFor: ['Clothing Stores', 'Furniture Stores', 'Electronics Retail'],
    tags: ['E-commerce', 'PKR', 'Payment Methods'],
    reusabilityScore: 96,
  }
];

export const initialLibraryWebsites: LibraryWebsite[] = [
  {
    id: 'lib-saffron-sage',
    name: 'Saffron & Sage Fine Dining',
    businessName: 'Saffron & Sage Restaurant',
    industry: 'Restaurants',
    subcategory: 'Fine Dining & Gastronomy',
    type: 'STARTER_TEMPLATE',
    status: 'RECOMMENDED',
    version: '1.2',
    createdAt: '2026-11-01T10:00:00Z',
    updatedAt: '2026-11-10T14:30:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/saffron-sage',
    liveUrl: '/demo/saffron-sage',
    qualityScore: 99,
    qualityProfile: {
      overallScore: 99,
      visualQuality: 100,
      mobileResponsiveness: 98,
      performance: 99,
      accessibility: 98,
      seoStructure: 100,
      reusabilityScore: 96,
      auditChecks: [
        { name: 'Mobile Responsiveness', passed: true, detail: 'Tested across 375px, 768px, and 1440px with zero overflow.' },
        { name: 'Reservation Engine', passed: true, detail: 'Integrated interactive table booking and WhatsApp table reservation.' },
        { name: 'Color Contrast', passed: true, detail: 'WCAG AAA 7.8:1 contrast on deep charcoal canvas.' }
      ]
    },
    designSystem: initialDesignSystems[1], // Luxury Obsidian & Champagne
    pages: ['Home', 'Tasting Menus', 'Wine Cellar', 'Chef & Story', 'Private Dining & Reservations'],
    features: ['Multi-Course Tasting Menu', 'Interactive Table Booking', 'WhatsApp Direct VIP Concierge', 'Chef Heritage Story', 'Food & Ambiance Gallery'],
    sections: [
      {
        id: 'ss-hero',
        type: 'hero',
        title: 'An Epicurean Sanctuary of Fire and Season.',
        subtitle: 'MODERN GASTRONOMY · SADDAR & BLUE AREA',
        content: 'Rooted in heritage spice routes, elevated through contemporary French techniques. Experience our seasonal 7-course tasting journey.',
        ctaText: 'Reserve a Table',
        ctaLink: '#reserve'
      },
      {
        id: 'ss-tasting',
        type: 'menu',
        title: 'Autumn Tasting Menu',
        subtitle: 'SEVEN COURSES · PKR 12,500 ($45)',
        content: 'Carefully curated seasonal ingredients cooked over mountain fruitwood and slow charcoal embers.',
        items: [
          { name: 'Hokkaido Scallop Crudo', description: 'Kashmiri saffron emulsion, pickled persimmon, compressed cucumber.', tag: 'First' },
          { name: 'Dry-Aged Duck Breast', description: 'Wild mountain honey glaze, charred leek puree, pomegranate reduction.', tag: 'Mains' },
          { name: 'Cardamom Smoked Gelato', description: 'Crisp tuile, single-origin dark chocolate soil, edible 24k gold leaf.', tag: 'Dessert' }
        ]
      }
    ],
    extractedComponents: [
      initialReusableComponents[4] // Tasting menu card
    ],
    tags: ['Restaurant', 'Fine Dining', 'Luxury', 'Tasting Menu', 'Wine', 'Reservations'],
    isFavorite: true,
    timesUsed: 14,
    revisionHistory: [
      { version: '1.0', date: '2026-11-01', changes: 'Initial starter template creation with luxury theme', author: 'Gig Scout Studio' },
      { version: '1.2', date: '2026-11-10', changes: 'Added WhatsApp table concierge button & optimized mobile menu', author: 'Gig Scout Studio' }
    ]
  },
  {
    id: 'lib-hidamari-matcha',
    name: 'Hidamari Matcha & Artisanal Gelato',
    businessName: 'Hidamari Matcha Bar',
    industry: 'Cafes',
    subcategory: 'Matcha & Specialty Beverages',
    type: 'STARTER_TEMPLATE',
    status: 'RECOMMENDED',
    version: '1.1',
    createdAt: '2026-11-05T12:00:00Z',
    updatedAt: '2026-11-10T16:20:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/hidamari-matcha',
    liveUrl: '/demo/hidamari-matcha',
    qualityScore: 98,
    qualityProfile: {
      overallScore: 98,
      visualQuality: 99,
      mobileResponsiveness: 98,
      performance: 97,
      accessibility: 98,
      seoStructure: 98,
      reusabilityScore: 97,
      auditChecks: [
        { name: 'Japanese Typography Scale', passed: true, detail: 'Bilingual Japanese characters rendered with crisp optical compensation.' },
        { name: 'Image Scrim Contrast', passed: true, detail: 'Compliant contrast on signature drinks overlay.' }
      ]
    },
    designSystem: initialDesignSystems[0], // Zen Editorial Green
    pages: ['Home', 'The Tea', 'Signatures', 'Menu', 'Gelato', 'Visit & Hours'],
    features: ['Bilingual Japanese Typography', 'Sweetness Level Guide', 'Mobile Order Pickup', 'Whisk Ceremony Guide', 'Google Reviews Badge'],
    sections: [
      {
        id: 'hm-hero',
        type: 'hero',
        title: 'Where matcha meets calm.',
        subtitle: 'やさしい甘さと、抹茶の余韻。',
        content: 'Premium Japanese matcha and artisanal gelato in Las Vegas. Every drink is made to order in an open kitchen, and sweetened exactly as much, or as little, as you like.',
        ctaText: 'See the menu',
        ctaLink: '#menu',
        images: ['https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=1000&q=80']
      },
      {
        id: 'hm-menu',
        type: 'menu',
        title: 'Signature Ceremonial Drinks',
        items: [
          { name: 'Double Matcha Latte', description: 'Rich single-origin Uji ceremonial green tea over silky oat milk.', price: '$7.50', tag: 'Popular' },
          { name: 'Mango Jasmine Cheese Foam', description: 'Taiwanese jasmine green tea layered with mango and sea-salt foam.', price: '$8.25', tag: 'Staff Pick' },
          { name: 'Ube Matcha Affogato', description: 'Velvety purple yam cream with emerald matcha and house gelato.', price: '$8.50', tag: 'Signature' }
        ]
      }
    ],
    extractedComponents: [
      initialReusableComponents[0] // Zen hero banner
    ],
    tags: ['Cafe', 'Matcha', 'Zen', 'Japanese', 'Gelato', 'Specialty Tea'],
    isFavorite: true,
    timesUsed: 18,
    revisionHistory: [
      { version: '1.0', date: '2026-11-05', changes: 'Bespoke design for matcha cafe showcase', author: 'Gig Scout Studio' }
    ]
  },
  {
    id: 'lib-apex-motors',
    name: 'Apex Velocity Motors & Exotic Showroom',
    businessName: 'Apex Velocity Exotic Showroom',
    industry: 'Car Showrooms',
    subcategory: 'Exotic & Luxury Dealership',
    type: 'STARTER_TEMPLATE',
    status: 'RECOMMENDED',
    version: '1.0',
    createdAt: '2026-11-06T09:00:00Z',
    updatedAt: '2026-11-10T11:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/apex-velocity',
    liveUrl: '/demo/apex-velocity',
    qualityScore: 98,
    qualityProfile: {
      overallScore: 98,
      visualQuality: 98,
      mobileResponsiveness: 97,
      performance: 98,
      accessibility: 96,
      seoStructure: 99,
      reusabilityScore: 94,
      auditChecks: [
        { name: 'Vehicle Inventory Grid', passed: true, detail: 'Filter by make (Porsche, Ferrari, McLaren), horsepower, and price.' },
        { name: 'Financing Calculator', passed: true, detail: 'Live monthly lease estimation tool integrated.' }
      ]
    },
    designSystem: initialDesignSystems[2], // High-Tech Carbon & Cobalt
    pages: ['Home', 'Showroom Inventory', 'Private Consignment', 'Financing & Lease', 'About VIP Lounge', 'Schedule Test Drive'],
    features: ['Dynamic Vehicle Specs Strip (HP, 0-60, Engine)', 'Consignment Valuation Form', 'Test Drive Schedule Bot', 'High-Res 360 Gallery', 'WhatsApp Car Inquiries'],
    sections: [
      {
        id: 'av-hero',
        type: 'hero',
        title: 'Precision Engineering. Unrivaled Performance.',
        subtitle: 'EXOTIC & PERFORMANCE AUTOMOBILES · VIP SHOWROOM',
        content: 'Curated collection of world-class supercars, limited-production GTs, and historic motorsports vehicles.',
        ctaText: 'View Current Inventory',
        ctaLink: '#inventory',
        images: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80']
      },
      {
        id: 'av-inv',
        type: 'services',
        title: 'Featured Showroom Inventory',
        items: [
          { name: 'Porsche 911 GT3 RS (992)', description: '518 HP · 4.0L Flat-6 · Weissach Carbon Package · 1,400 miles.', price: '$275,000', tag: 'In Showroom' },
          { name: 'Ferrari F8 Tributo V8', description: '710 HP Twin-Turbo · Rosso Corsa · Carbon Racing Seats.', price: '$320,000', tag: 'Collector Spec' },
          { name: 'McLaren 720S Spider', description: '710 HP · Electrochromic Glass Roof · MSO Carbon Exterior.', price: '$310,000', tag: 'Low Mileage' }
        ]
      }
    ],
    extractedComponents: [
      initialReusableComponents[1] // Supercar spec card
    ],
    tags: ['Automotive', 'Car Showroom', 'Exotic Cars', 'Dealership', 'Luxury Vehicles', 'Inventory'],
    isFavorite: true,
    timesUsed: 9,
    revisionHistory: [
      { version: '1.0', date: '2026-11-06', changes: 'Initial supercar showroom template with inventory filter', author: 'Gig Scout Studio' }
    ]
  },
  {
    id: 'lib-luxe-bloom',
    name: 'Luxe & Bloom Medical Aesthetics',
    businessName: 'Luxe & Bloom Aesthetics',
    industry: 'Salons and Beauty Businesses',
    subcategory: 'Medical Aesthetics & Skin Clinic',
    type: 'STARTER_TEMPLATE',
    status: 'RECOMMENDED',
    version: '1.1',
    createdAt: '2026-11-07T11:00:00Z',
    updatedAt: '2026-11-10T15:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/luxe-bloom',
    liveUrl: '/demo/luxe-bloom',
    qualityScore: 99,
    qualityProfile: {
      overallScore: 99,
      visualQuality: 100,
      mobileResponsiveness: 99,
      performance: 98,
      accessibility: 99,
      seoStructure: 100,
      reusabilityScore: 98,
      auditChecks: [
        { name: '0% Commission Booking Engine', passed: true, detail: 'Direct calendar integration eliminating third-party commission fees.' },
        { name: 'Doctor Credentials Verification', passed: true, detail: 'GMC/PMC registration numbers and clinical before/after sliders.' }
      ]
    },
    designSystem: initialDesignSystems[1], // Luxury Obsidian
    pages: ['Home', 'Clinical Treatments', 'Doctor Profile', 'Before & After Gallery', 'Pricing Guide', 'Book Consultation'],
    features: ['Direct 0% Commission Booking', 'Before/After Transformation Slider', 'Doctor Credential Trust Banner', 'VIP Bridal Party Packages', 'Treatment Cost Estimator'],
    sections: [
      {
        id: 'lb-hero',
        type: 'hero',
        title: 'The Art of Subtle Anatomical Rejuvenation.',
        subtitle: 'DOCTOR-LED MEDICAL AESTHETICS & SKIN HEALTH',
        content: 'Specializing in undetectable facial balancing, restorative collagen induction, and medical-grade skin therapy.',
        ctaText: 'Book VIP Consultation',
        ctaLink: '#book',
        images: ['https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80']
      },
      {
        id: 'lb-services',
        type: 'services',
        title: 'Clinical Skin & Aesthetic Treatments',
        items: [
          { name: 'Facial Balancing & Contouring', description: 'Conservative anatomical enhancement tailored to your natural structure.', price: '£350', tag: 'Doctor Led' },
          { name: 'Regenerative Polynucleotides', description: 'Cellular under-eye brightening and deep skin restoration.', price: '£280', tag: 'Most Popular' },
          { name: 'Medical Microneedling & Peels', description: 'Collagen induction protocol with clinical growth factors.', price: '£195', tag: 'Skin Glow' }
        ]
      }
    ],
    extractedComponents: [
      initialReusableComponents[2] // 0% commission booking
    ],
    tags: ['Aesthetics', 'Salon', 'Beauty', 'Skin Clinic', 'Booking', 'Before & After'],
    isFavorite: true,
    timesUsed: 16,
    revisionHistory: [
      { version: '1.0', date: '2026-11-07', changes: 'Created doctor-led aesthetic clinic template', author: 'Gig Scout Studio' }
    ]
  },
  {
    id: 'lib-velour-oak',
    name: 'Velour & Oak Modern Living',
    businessName: 'Velour & Oak Home',
    industry: 'E-commerce',
    subcategory: 'Furniture, Lighting & Decor',
    type: 'STARTER_TEMPLATE',
    status: 'RECOMMENDED',
    version: '1.3',
    createdAt: '2026-11-04T14:00:00Z',
    updatedAt: '2026-11-10T18:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/velour-oak',
    liveUrl: '/demo/velour-oak',
    qualityScore: 97,
    qualityProfile: {
      overallScore: 97,
      visualQuality: 98,
      mobileResponsiveness: 97,
      performance: 96,
      accessibility: 98,
      seoStructure: 99,
      reusabilityScore: 95,
      auditChecks: [
        { name: 'Interactive Cart System', passed: true, detail: 'Slide-over cart drawer with real-time subtotal in PKR and USD.' },
        { name: '1-Click WhatsApp Checkout', passed: true, detail: 'Orders route instantly to merchant WhatsApp with cart item details.' }
      ]
    },
    designSystem: initialDesignSystems[3], // Artisan Terracotta & Vanilla
    pages: ['Home', 'Living Room', 'Dining', 'Lighting & Accents', 'Lookbook', 'Cart', 'Customer Support'],
    features: ['Slide-Over Shopping Cart', 'Multi-Currency (PKR ₨ / USD $)', 'WhatsApp 1-Click Order Dispatch', 'Room Visualizer Lookbook', 'Customer Reviews Badge'],
    sections: [
      {
        id: 'vo-hero',
        type: 'hero',
        title: 'Timeless Furnishings for the Mindful Home.',
        subtitle: 'SOLID HARDWOODS · NATURAL TEXTILES · ARCHITECTURAL LIGHTING',
        content: 'Crafted in collaboration with master woodworkers and ceramicists. Sustainable heirloom pieces delivered across Pakistan and worldwide.',
        ctaText: 'Explore Collection',
        ctaLink: '#shop',
        images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80']
      },
      {
        id: 'vo-catalog',
        type: 'services',
        title: 'Signature Living Pieces',
        items: [
          { name: 'Sculpted Solid Oak Lounge Chair', description: 'Kiln-dried oak frame with boucle linen cushion and matte oil finish.', price: 'PKR 48,500', tag: 'Bestseller' },
          { name: 'Minimalist Boucle 3-Seater Sofa', description: 'Deep feather-wrapped seating on a solid walnut plinth.', price: 'PKR 135,000', tag: 'Made to Order' },
          { name: 'Brushed Brass Pendant Lamp', description: 'Warm architectural lighting spun from solid brass and opal glass.', price: 'PKR 18,500', tag: 'New Arrival' }
        ]
      }
    ],
    extractedComponents: [
      initialReusableComponents[3] // Ecom quick cart
    ],
    tags: ['E-commerce', 'Shopping', 'Furniture', 'Home Decor', 'Cart', 'Multi-Currency'],
    isFavorite: true,
    timesUsed: 12,
    revisionHistory: [
      { version: '1.0', date: '2026-11-04', changes: 'Initial e-commerce template with cart drawer', author: 'Gig Scout Studio' },
      { version: '1.3', date: '2026-11-10', changes: 'Added PKR / USD dual pricing toggle & WhatsApp checkout', author: 'Gig Scout Studio' }
    ]
  },
  {
    id: 'lib-smile-suite',
    name: 'Apex Smile & Dental Specialists',
    businessName: 'Apex Smile Suite',
    industry: 'Medical Clinics',
    subcategory: 'Dental & Orthodontics',
    type: 'STARTER_TEMPLATE',
    status: 'APPROVED',
    version: '1.0',
    createdAt: '2026-11-08T10:00:00Z',
    updatedAt: '2026-11-10T12:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/apex-smile',
    liveUrl: '/demo/apex-smile',
    qualityScore: 98,
    qualityProfile: {
      overallScore: 98,
      visualQuality: 98,
      mobileResponsiveness: 99,
      performance: 98,
      accessibility: 98,
      seoStructure: 99,
      reusabilityScore: 96,
      auditChecks: [
        { name: 'Emergency Hotline', passed: true, detail: 'Sticky 24/7 dental emergency button with click-to-dial.' },
        { name: 'Veneers Before/After', passed: true, detail: 'Porcelain veneers and aligners case studies with interactive comparisons.' }
      ]
    },
    designSystem: initialDesignSystems[4], // Clinical Minimalist Teal
    pages: ['Home', 'Cosmetic Veneers', 'Invisible Aligners', 'Dental Implants', 'Our Doctors', 'Emergency Care', 'Book Visit'],
    features: ['Emergency Dental Hotline', 'Smile Makeover Slider', 'Online Appointment Scheduling', 'Transparent Procedure Pricing in PKR/USD'],
    sections: [
      {
        id: 'as-hero',
        type: 'hero',
        title: 'World-Class Cosmetic Dentistry & Gentle Care.',
        subtitle: 'F-7 MARKAZ ISLAMABAD & HARROGATE CLINICS',
        content: 'From porcelain veneers to painless dental implants, experience Swiss precision delivered in a calming, anxiety-free sanctuary.',
        ctaText: 'Schedule Smile Assessment',
        ctaLink: '#book',
        images: ['https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80']
      },
      {
        id: 'as-services',
        type: 'services',
        title: 'Cosmetic & Orthodontic Procedures',
        items: [
          { name: 'Porcelain Smile Veneers', description: 'Hand-layered ceramic veneers custom-shaded for natural radiance.', price: 'PKR 35,000', tag: 'Cosmetic' },
          { name: 'Clear Aligner Orthodontics', description: 'Discreet removable aligners mapped with 3D digital bite scans.', price: 'PKR 145,000', tag: 'Most Popular' },
          { name: 'In-Clinic Laser Whitening', description: 'Enamel-safe single-visit brightening up to 6 shades.', price: 'PKR 22,000', tag: '45 Mins' }
        ]
      }
    ],
    extractedComponents: [
      initialReusableComponents[6] // Dentist smile slider
    ],
    tags: ['Dental', 'Clinic', 'Medical', 'Veneers', 'Orthodontics', 'Healthcare'],
    isFavorite: false,
    timesUsed: 7,
    revisionHistory: [
      { version: '1.0', date: '2026-11-08', changes: 'Dental clinic starter template with before/after comparison', author: 'Gig Scout Studio' }
    ]
  },
  {
    id: 'lib-ironforge-gym',
    name: 'IronForge Athletics & Training Club',
    businessName: 'IronForge Athletics Club',
    industry: 'Gyms and Fitness Centers',
    subcategory: 'Strength & Performance Gym',
    type: 'STARTER_TEMPLATE',
    status: 'APPROVED',
    version: '1.0',
    createdAt: '2026-11-09T08:00:00Z',
    updatedAt: '2026-11-10T10:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/ironforge',
    liveUrl: '/demo/ironforge',
    qualityScore: 97,
    qualityProfile: {
      overallScore: 97,
      visualQuality: 98,
      mobileResponsiveness: 97,
      performance: 98,
      accessibility: 96,
      seoStructure: 97,
      reusabilityScore: 94,
      auditChecks: [
        { name: 'Class Schedule Filter', passed: true, detail: 'Weekly timetable filterable by coach and workout style.' },
        { name: 'Free Pass Claim', passed: true, detail: '1-day VIP trial pass generator with SMS verification.' }
      ]
    },
    designSystem: initialDesignSystems[2], // High-Tech Carbon
    pages: ['Home', 'Facilities & Equipment', 'Class Schedule', 'Coaches', 'Membership Tiers', 'Claim Free Day Pass'],
    features: ['Interactive Class Timetable', '1-Day Free Trial Pass Form', 'Trainer Bio & Specialty Cards', 'Membership Pricing Comparison in PKR/USD'],
    sections: [
      {
        id: 'if-hero',
        type: 'hero',
        title: 'Where Discipline Forges Iron Will.',
        subtitle: 'ELEIKO CERTIFIED TRAINING FACILITY · OPEN 24/7',
        content: 'World-standard Olympic lifting platforms, functional conditioning turf, and recovery saunas designed for serious athletes.',
        ctaText: 'Claim Free 1-Day Pass',
        ctaLink: '#pass',
        images: ['https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80']
      },
      {
        id: 'if-plans',
        type: 'services',
        title: 'Memberships & Coaching',
        items: [
          { name: 'All-Access Strength Membership', description: '24/7 Olympic platforms, turf conditioning zone, and recovery sauna.', price: 'PKR 12,000 / mo', tag: 'Most Popular' },
          { name: '1-on-1 Performance Coaching', description: '12 private sessions with programming, macros, and InBody tracking.', price: 'PKR 35,000', tag: 'Pro Coach' },
          { name: 'Group HIIT & Mobility Pass', description: 'Unlimited coach-led athletic conditioning and mobility classes.', price: 'PKR 9,500 / mo', tag: 'Community' }
        ]
      }
    ],
    extractedComponents: [],
    tags: ['Fitness', 'Gym', 'Crossfit', 'Strength', 'Athletics', 'Memberships'],
    isFavorite: false,
    timesUsed: 5,
    revisionHistory: [
      { version: '1.0', date: '2026-11-09', changes: 'Initial fitness and gym template with schedule calendar', author: 'Gig Scout Studio' }
    ]
  },
  {
    id: 'lib-skyline-estates',
    name: 'Skyline Prime Estates & Developments',
    businessName: 'Skyline Prime Real Estate',
    industry: 'Real Estate Agencies',
    subcategory: 'Luxury Residences & Commercial',
    type: 'STARTER_TEMPLATE',
    status: 'APPROVED',
    version: '1.0',
    createdAt: '2026-11-08T15:00:00Z',
    updatedAt: '2026-11-10T14:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/skyline-estates',
    liveUrl: '/demo/skyline-estates',
    qualityScore: 98,
    qualityProfile: {
      overallScore: 98,
      visualQuality: 99,
      mobileResponsiveness: 98,
      performance: 97,
      accessibility: 98,
      seoStructure: 99,
      reusabilityScore: 95,
      auditChecks: [
        { name: 'Property Listings Filter', passed: true, detail: 'Filter by bedrooms, square footage, neighborhood, and price.' },
        { name: 'Virtual Tour Request', passed: true, detail: 'Direct calendar booking for 3D walkthrough and private showing.' }
      ]
    },
    designSystem: initialDesignSystems[1], // Luxury Obsidian
    pages: ['Home', 'Featured Developments', 'Penthouses & Villas', 'Neighborhood Insights', 'Private Consignment', 'Schedule Private Tour'],
    features: ['Property Search by Suburb & Sq Ft', 'Private VIP Showing Request', 'Interactive Floorplan Viewer', 'Agent Direct WhatsApp Connect'],
    sections: [
      {
        id: 'se-hero',
        type: 'hero',
        title: 'Architectural Landmarks. Exceptional Living.',
        subtitle: 'ISLAMABAD SECTOR E-7 · LAS VEGAS · LONDON MAYFAIR',
        content: 'Representing prestigious estates, panoramic skyline penthouses, and bespoke custom residential developments.',
        ctaText: 'Browse Developments',
        ctaLink: '#listings',
        images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80']
      },
      {
        id: 'se-listings',
        type: 'services',
        title: 'Featured Signature Properties',
        items: [
          { name: 'The Crestline 5-Bed Villa', description: '5,400 sq ft · Landscaped courtyard, smart home automation, private pool.', price: '$890,000', tag: 'Exclusive' },
          { name: 'Skyline Terrace Penthouse', description: '3,600 sq ft · 360° city views, private elevator lobby, dual sky decks.', price: '$620,000', tag: 'Penthouse' },
          { name: 'Boulevard Commercial Flagship', description: 'Prime corner frontage with strong long-term corporate tenant yield.', price: '$710,000', tag: 'Investment' }
        ]
      }
    ],
    extractedComponents: [],
    tags: ['Real Estate', 'Luxury Villas', 'Penthouses', 'Property', 'Developments'],
    isFavorite: false,
    timesUsed: 6,
    revisionHistory: [
      { version: '1.0', date: '2026-11-08', changes: 'Luxury real estate template with property cards', author: 'Gig Scout Studio' }
    ]
  },
  {
    id: 'lib-client-hartford',
    name: 'Hartford Electrical & EV Engineering',
    businessName: 'Hartford Electrical',
    industry: 'Professional Services',
    subcategory: 'Electricians & EV Chargers',
    type: 'CLIENT_WEBSITE',
    status: 'APPROVED',
    version: '2.1',
    createdAt: '2026-11-05T09:00:00Z',
    updatedAt: '2026-11-09T11:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
    previewUrl: '/demo/hartford-electrical',
    liveUrl: '/demo/hartford-electrical',
    qualityScore: 99,
    qualityProfile: {
      overallScore: 99,
      visualQuality: 98,
      mobileResponsiveness: 100,
      performance: 100,
      accessibility: 99,
      seoStructure: 100,
      reusabilityScore: 92,
      auditChecks: [
        { name: 'Google Reviews Live Sync', passed: true, detail: '5.0-star rating verified from Cambridge commercial clients.' },
        { name: 'EV Instant Estimator', passed: true, detail: 'Calculates home charger installation cost based on consumer unit.' }
      ]
    },
    designSystem: initialDesignSystems[2], // High-Tech Carbon
    pages: ['Home', 'Services', 'EV Charging', 'Safety Certifications', 'Get a Quote'],
    features: ['EV Charger Instant Quote Calculator', 'Live Google Reviews Badge', 'Emergency 24/7 Hotline Bar', 'WhatsApp Quote Dispatch'],
    sections: [
      {
        id: 'he-hero',
        type: 'hero',
        title: 'Sparks done right. Every circuit certified.',
        subtitle: 'CAMBRIDGE & SURROUNDING COUNTIES · NICEIC APPROVED',
        content: 'Fast, tidy, certified electrical solutions for Cambridge homeowners and businesses. Fully insured with transparent quotes upfront.',
        ctaText: 'Get Instant Estimate',
        ctaLink: '#quote',
        images: ['https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=80']
      },
      {
        id: 'he-services',
        type: 'services',
        title: 'Electrical & EV Installations',
        items: [
          { name: '7kW Smart Home EV Charger', description: 'Complete supply, surge protection, neat cabling, and mobile app setup.', price: '£895', tag: 'Most Popular' },
          { name: 'Consumer Unit Upgrade', description: '18th-Edition RCBO metal fuseboard replacement with full certification.', price: '£650', tag: 'NICEIC Certified' },
          { name: 'EICR Safety Certificate', description: 'Full residential or landlord electrical safety report within 24 hours.', price: '£180', tag: 'Same-Week' }
        ]
      }
    ],
    extractedComponents: [
      initialReusableComponents[5] // Emergency dispatch
    ],
    tags: ['Electrician', 'EV Charger', 'Trades', 'Client Website', 'Converted'],
    isFavorite: false,
    timesUsed: 4,
    clientNotes: 'Client converted for PKR 140,000 / $500. Requested Google reviews sync on site.',
    clientFeedback: [
      {
        id: 'fb-1',
        date: '2026-11-08',
        feedback: 'Can you make sure our NICEIC badge and 5-star Google rating appear right under the header?',
        status: 'APPLIED',
        proposedFix: 'Added trust credentials strip with live review badge.',
        appliedInVersion: '2.0'
      }
    ],
    revisionHistory: [
      { version: '1.0', date: '2026-11-05', changes: 'Initial bespoke generation from brief', author: 'Gig Scout Studio' },
      { version: '2.0', date: '2026-11-08', changes: 'Added live reviews and EV quote calculator', author: 'Gig Scout Studio' },
      { version: '2.1', date: '2026-11-09', changes: 'Deployed to client custom domain hartford-electrical.co.uk', author: 'Gig Scout Studio' }
    ]
  }
];
