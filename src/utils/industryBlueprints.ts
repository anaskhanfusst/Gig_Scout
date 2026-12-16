import type { WebsiteData } from '../types/index.ts';

export type IndustryKey =
  | 'matcha'
  | 'bakery'
  | 'teahouse'
  | 'cafe'
  | 'restaurant'
  | 'dental'
  | 'aesthetics'
  | 'law'
  | 'trades'
  | 'auto_detailing'
  | 'car_showroom'
  | 'gym'
  | 'realestate'
  | 'petcare'
  | 'fashion'
  | 'ecommerce';

export type LayoutArchetype =
  | 'warm-artisan'
  | 'fullbleed-editorial'
  | 'clinical-split'
  | 'bold-dark-tech';

export interface BlueprintOffering {
  name: string;
  description: string;
  pricePKR: number;
  priceUSD: number;
  priceGBP: number;
  tag: string;
  image: string;
}

export interface BlueprintReview {
  quote: string;
  author: string;
  role: string;
  rating: number;
}

export interface IndustryBlueprint {
  key: IndustryKey;
  archetype: LayoutArchetype;
  theme: WebsiteData['theme'];
  badgeLabel: string;
  subtitleTag: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fontDisplay: string;
  pages: string[];
  heroPhoto: string;
  aboutPhoto: string;
  galleryPhotos: string[];
  heroCaptionTitle: string;
  heroCaptionSub: string;
  pillars: Array<{ stat: string; label: string }>;
  catalogHeading: string;
  catalogSub: string;
  actionButtonLabel: string;
  bookingTitle: string;
  bookingSubtitle: string;
  bookingSelectLabel: string;
  bookingOptions: string[];
  bookingSubmitLabel: string;
  aboutHeadlinePrefix: string;
  aboutStory: (businessName: string, city: string, description?: string) => string[];
  aboutQuote: string;
  defaultOfferings: BlueprintOffering[];
  defaultReviews: BlueprintReview[];
}

export const INDUSTRY_BLUEPRINTS: Record<IndustryKey, IndustryBlueprint> = {
  matcha: {
    key: 'matcha',
    archetype: 'warm-artisan',
    theme: 'zen-editorial',
    badgeLabel: 'CEREMONIAL MATCHA & GELATO BAR',
    subtitleTag: 'Single-Origin Uji Matcha · Made to Order',
    palette: { primary: '#2F4A24', secondary: '#F4F1EA', accent: '#C49A6C', background: '#F9F7F2', text: '#1C2618' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Menu', 'About', 'Gallery', 'Visit & Hours'],
    heroPhoto: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Stone-Milled Ceremonial Harvest',
    heroCaptionSub: 'Whisked to order in an open tea bar.',
    pillars: [
      { stat: '1st Harvest', label: 'Uji Ceremonial Grade' },
      { stat: '0%–100%', label: 'Custom Sweetness Levels' },
      { stat: 'Daily', label: 'Small-Batch Gelato' },
      { stat: '5 Mins', label: 'Express Pick-Up' },
    ],
    catalogHeading: 'Signature Drinks & Gelato',
    catalogSub: 'Crafted fresh with stone-milled green tea and house-made foams.',
    actionButtonLabel: 'Order Pick-Up',
    bookingTitle: 'Pre-Order & Tasting Table',
    bookingSubtitle: 'Reserve a quiet bar seat or pre-order ceremonial drinks for pick-up.',
    bookingSelectLabel: 'Order / Seating Type',
    bookingOptions: ['Express Pick-Up Order', 'Bar Seating (1–2 Guests)', 'Matcha Tasting Flight (2–4 Guests)', 'Private Tea Session'],
    bookingSubmitLabel: 'Confirm Bar Reservation',
    aboutHeadlinePrefix: 'Craft & Calm at',
    aboutStory: (name, city, desc) => [
      desc || `${name} brings slow-whisked ceremonial Japanese matcha and small-batch gelato to ${city}. Every bowl is whisked fresh by hand using bamboo chasen.`,
      `We source single-cultivar Uji leaves directly from family farms and pair them with silky oat milk, fresh fruit reductions, and house-spun gelato.`,
    ],
    aboutQuote: 'Not everything needs to be loud. Some things are meant to be grounded, earthy, and real.',
    defaultOfferings: [
      { name: 'Double Ceremonial Matcha Latte', description: 'Rich single-origin Uji green tea over velvety oat milk, whisked to order.', pricePKR: 1250, priceUSD: 7.5, priceGBP: 5.8, tag: 'Best Seller', image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=700&q=80' },
      { name: 'Mango Jasmine Cheese Foam', description: 'Cold-brewed Taiwanese jasmine tea layered with fresh mango and sea-salt cloud foam.', pricePKR: 1350, priceUSD: 8.25, priceGBP: 6.2, tag: 'Staff Pick', image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=700&q=80' },
      { name: 'Ube & Matcha Affogato', description: 'Purple yam cream beneath emerald matcha pour-over and house vanilla gelato.', pricePKR: 1450, priceUSD: 8.5, priceGBP: 6.5, tag: 'Signature', image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'The best ceremonial matcha in town! Smooth, never bitter, and the gelato pairing is unreal.', author: 'Kenji T.', role: 'Local Guide', rating: 5 },
      { quote: 'Such a peaceful interior and you can pick your exact sweetness level.', author: 'Maya L.', role: 'Verified Guest', rating: 5 },
      { quote: 'Loved the Mango Jasmine Cheese Foam — easily my new weekend ritual.', author: 'Daniel R.', role: 'Regular Customer', rating: 5 },
    ],
  },

  bakery: {
    key: 'bakery',
    archetype: 'warm-artisan',
    theme: 'artisan-warm',
    badgeLabel: 'ARTISAN BAKERY & PATISSERIE',
    subtitleTag: 'Baked Before Dawn · Sourdough & Celebration Cakes',
    palette: { primary: '#3A2318', secondary: '#FFFBF5', accent: '#C67D3B', background: '#FBF7F0', text: '#2D1C14' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Bakery Menu', 'Custom Cakes', 'About', 'Visit Us'],
    heroPhoto: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: '36-Hour Fermented Sourdough & Pastries',
    heroCaptionSub: 'Warm from our stone deck ovens every morning.',
    pillars: [
      { stat: '5:00 AM', label: 'Baked Fresh Daily' },
      { stat: '100%', label: 'Real Butter Viennoiserie' },
      { stat: 'Same-Day', label: 'Custom Cake Pickup' },
      { stat: 'WhatsApp', label: 'Direct Fresh Orders' },
    ],
    catalogHeading: 'Fresh From Our Ovens',
    catalogSub: 'Hand-laminated pastries, country sourdough loaves, and bespoke celebration cakes.',
    actionButtonLabel: 'Order Fresh',
    bookingTitle: 'Order a Custom Celebration Cake',
    bookingSubtitle: 'Pick your flavor, weight, and pickup date — confirmed directly on WhatsApp.',
    bookingSelectLabel: 'Cake / Box Selection',
    bookingOptions: ['2 lb Belgian Chocolate Truffle Cake', '3 lb Custom Birthday Tier Cake', 'Morning Pastry Assortment Box (6 pcs)', 'Fresh Sourdough & Brunch Box'],
    bookingSubmitLabel: 'Reserve Fresh Order',
    aboutHeadlinePrefix: 'Flour, Butter & Craft at',
    aboutStory: (name, city, desc) => [
      desc || `${name} is a neighborhood artisan bakery in ${city} dedicated to slow-fermented sourdoughs, flaky French pastries, and bespoke celebration cakes.`,
      `Our bakers begin before sunrise every morning using cultured butter, stone-ground flour, and Belgian chocolate — zero preservatives, always oven-warm.`,
    ],
    aboutQuote: 'Good bread cannot be rushed — it takes flour, water, wild starter, and honest patience.',
    defaultOfferings: [
      { name: 'Country Sourdough Boule', description: '36-hour naturally leavened loaf with blistered golden crust and airy open crumb.', pricePKR: 950, priceUSD: 8.5, priceGBP: 6.5, tag: 'Daily Bake', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80' },
      { name: 'Twice-Baked Almond Croissant', description: 'Flaky French butter croissant filled with toasted almond frangipane and flaked almonds.', pricePKR: 580, priceUSD: 5.5, priceGBP: 4.2, tag: 'Morning Favorite', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=80' },
      { name: 'Belgian Dark Chocolate Cake', description: 'Rich dark ganache sponge finished with cocoa nibs — custom birthday inscriptions available.', pricePKR: 3400, priceUSD: 42, priceGBP: 34, tag: 'Custom Order', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Their almond croissants and crusty sourdough are unbeatable. Always warm and fresh!', author: 'Zainab A.', role: 'Local Guide', rating: 5 },
      { quote: 'Ordered a custom anniversary cake via WhatsApp — looked stunning and tasted heavenly.', author: 'Bilal T.', role: 'Verified Buyer', rating: 5 },
      { quote: 'Best coffee and pastry stop in town. Friendly staff and cozy aroma the moment you walk in.', author: 'Nadia H.', role: 'Regular Guest', rating: 5 },
    ],
  },

  teahouse: {
    key: 'teahouse',
    archetype: 'warm-artisan',
    theme: 'artisan-warm',
    badgeLabel: 'TRADITIONAL CHAI LOUNGE & EATERY',
    subtitleTag: 'Matka Doodh Patti · Crispy Parathas · Late Night Hangout',
    palette: { primary: '#4A2511', secondary: '#FFF9EE', accent: '#D97706', background: '#FBF5E9', text: '#2C1608' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Chai & Paratha Menu', 'Group Seating', 'About', 'Location & Hours'],
    heroPhoto: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Slow-Simmered Matka Chai Until 3 AM',
    heroCaptionSub: 'Outdoor courtyard seating, crispy parathas & fresh karak brews.',
    pillars: [
      { stat: '3:00 AM', label: 'Open Late Every Night' },
      { stat: 'Matka', label: 'Clay-Pot Simmered Chai' },
      { stat: 'Outdoor', label: 'Family & Friends Lawn' },
      { stat: 'Corporate', label: 'Office Chai Flask Delivery' },
    ],
    catalogHeading: 'Chai, Parathas & Late-Night Bites',
    catalogSub: 'Brewed fresh in clay pots with cardamom, paired with tawa-hot parathas.',
    actionButtonLabel: 'Order Now',
    bookingTitle: 'Reserve Outdoor Group Seating',
    bookingSubtitle: 'Hold a family table or friends corner for tonight — instant WhatsApp confirmation.',
    bookingSelectLabel: 'Seating Area',
    bookingOptions: ['2–4 Guests (Courtyard Table)', '6–8 Guests (Friends Corner)', 'Family Lounge Table', 'Corporate Chai Flask Order'],
    bookingSubmitLabel: 'Hold Our Table',
    aboutHeadlinePrefix: 'Late-Night Warmth at',
    aboutStory: (name, city, desc) => [
      desc || `${name} is ${city}'s favorite evening chai house — bringing together friends, families, and night owls over bubbling clay-pot doodh patti and hot tawa parathas.`,
      `From aromatic Kashmiri pink chai topped with pistachios to stuffed cheese & Nutella parathas, every cup and plate is made fresh to order.`,
    ],
    aboutQuote: 'Every great conversation in the city starts with a steaming cup of karak chai.',
    defaultOfferings: [
      { name: 'Signature Matka Doodh Patti', description: 'Slow-reduced buffalo milk tea brewed with green cardamom in a smoked clay pot.', pricePKR: 260, priceUSD: 3.5, priceGBP: 2.8, tag: 'House Legend', image: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=700&q=80' },
      { name: 'Chicken Cheese Tawa Paratha', description: 'Crispy layered paratha stuffed with smoky tikka strips, melted cheddar, and mint chutney.', pricePKR: 520, priceUSD: 6.5, priceGBP: 5.0, tag: 'Best Seller', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=80' },
      { name: 'Kashmiri Pistachio Pink Chai', description: 'Velvety slow-aerated gulabi chai finished with crushed almonds and green pistachios.', pricePKR: 320, priceUSD: 4.0, priceGBP: 3.2, tag: 'Evening Hit', image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Hands down the best doodh patti and cheese paratha in the city. Great vibe after 11 PM!', author: 'Hamza S.', role: 'Local Guide', rating: 5 },
      { quote: 'Family-friendly outdoor seating and super fast service even on weekends.', author: 'Ayesha K.', role: 'Verified Guest', rating: 5 },
      { quote: 'Their Kashmiri pink tea is authentic and rich — never powdery.', author: 'Saad M.', role: 'Regular', rating: 5 },
    ],
  },

  restaurant: {
    key: 'restaurant',
    archetype: 'fullbleed-editorial',
    theme: 'sleek-luxury',
    badgeLabel: 'DINING & CULINARY KITCHEN',
    subtitleTag: 'Fresh Ingredients · Wood-Fire Grill & Chef Specialties',
    palette: { primary: '#1E1916', secondary: '#FAF6F0', accent: '#C87D4B', background: '#FAF7F2', text: '#1E1916' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Menu', 'Reservations', 'About', 'Gallery', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1100&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Fire-Kissed Flavors & Warm Hospitality',
    heroCaptionSub: 'Dine-in reservations, family platters & direct takeaway.',
    pillars: [
      { stat: 'Fresh', label: 'Daily Market Ingredients' },
      { stat: 'Live Grill', label: 'Charcoal & Wood-Fire' },
      { stat: '0% Fee', label: 'Direct Table Booking' },
      { stat: 'Private', label: 'Family Dining Rooms' },
    ],
    catalogHeading: 'Signature Dishes & Specialties',
    catalogSub: 'Prepared fresh to order by our kitchen team using heritage spice blends.',
    actionButtonLabel: 'Add to Order',
    bookingTitle: 'Reserve Your Table',
    bookingSubtitle: 'Zero booking fees — instant SMS & WhatsApp confirmation from our host desk.',
    bookingSelectLabel: 'Party Size',
    bookingOptions: ['2 Guests (Standard Table)', '4 Guests (Corner Booth)', '6–8 Guests (Family Dining)', '10+ Guests (Private Room)'],
    bookingSubmitLabel: 'Confirm Table Reservation',
    aboutHeadlinePrefix: 'The Kitchen Behind',
    aboutStory: (name, city, desc) => [
      desc || `${name} brings memorable dining to ${city}, pairing bold fire-grilled recipes with attentive hospitality in a warm contemporary dining room.`,
      `Every sauce, marinade, and bread is prepared in-house daily so guests enjoy consistent flavor whether dining in with family or ordering direct takeaway.`,
    ],
    aboutQuote: 'Great dining is about honest ingredients, lively fire, and a table you never want to leave.',
    defaultOfferings: [
      { name: 'Charcoal Grill Mixed Platter', description: 'Live-fire grilled meats, smoky seekh kebabs, charred peppers, garlic naan, and house chutneys.', pricePKR: 3450, priceUSD: 28, priceGBP: 22, tag: 'Chef Signature', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80' },
      { name: 'Signature House Karahi / Roast', description: 'Slow-simmered in vine tomatoes, fresh ginger, cracked coriander, and mountain butter.', pricePKR: 2850, priceUSD: 24, priceGBP: 19, tag: 'Most Ordered', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=80' },
      { name: 'Artisanal Dessert & Espresso', description: 'Warm caramelized dessert finished with toasted nuts and freshly pulled espresso.', pricePKR: 1150, priceUSD: 11, priceGBP: 8.5, tag: 'Sweet Finish', image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Incredible flavors and generous portions. The live charcoal platter is a must-try!', author: 'Usman M.', role: 'Local Guide', rating: 5 },
      { quote: 'Warm lighting, attentive waiters, and zero wait time when we booked directly.', author: 'Fatima S.', role: 'Verified Diner', rating: 5 },
      { quote: 'Consistent quality every single visit — our go-to spot for family dinners.', author: 'Ali R.', role: 'Regular Guest', rating: 5 },
    ],
  },

  dental: {
    key: 'dental',
    archetype: 'clinical-split',
    theme: 'minimal-modern',
    badgeLabel: 'COSMETIC & RESTORATIVE DENTISTRY',
    subtitleTag: 'Gentle Specialist Care · Digital 3D Smile Design',
    palette: { primary: '#0A2540', secondary: '#F8FAFC', accent: '#0D9488', background: '#FFFFFF', text: '#0F172A' },
    fontDisplay: 'Plus Jakarta Sans',
    pages: ['Home', 'Treatments', 'Book Appointment', 'Our Clinic', 'Gallery', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Anxiety-Free Digital Dentistry Suite',
    heroCaptionSub: 'Hospital-grade sterilization & painless treatment protocols.',
    pillars: [
      { stat: 'PMC / GDC', label: 'Board-Certified Specialists' },
      { stat: '3D Scan', label: 'Digital Smile Preview' },
      { stat: 'Painless', label: 'Gentle Sedation Protocol' },
      { stat: 'Same-Day', label: 'Emergency Tooth Care' },
    ],
    catalogHeading: 'Dental & Cosmetic Procedures',
    catalogSub: 'Transparent treatment plans using Swiss ceramics and digital intraoral scanning.',
    actionButtonLabel: 'Book Treatment',
    bookingTitle: 'Book Your Dental Consultation',
    bookingSubtitle: 'Choose your treatment and preferred time slot — instant clinic confirmation via WhatsApp.',
    bookingSelectLabel: 'Treatment / Consultation Type',
    bookingOptions: ['Smile Assessment & 3D Scan', 'Porcelain Veneers Consultation', 'Clear Aligner Orthodontics', 'Laser Teeth Whitening', 'Urgent Dental Pain Visit'],
    bookingSubmitLabel: 'Confirm Clinic Appointment',
    aboutHeadlinePrefix: 'Clinical Excellence at',
    aboutStory: (name, city, desc) => [
      desc || `${name} delivers calm, specialist-led cosmetic and restorative dentistry in ${city}. Every suite is equipped with low-radiation digital imaging and painless anesthesia systems.`,
      `Whether you visit for routine preventive care, invisible aligners, or a full porcelain veneer transformation, our doctors walk you through transparent options with zero pressure.`,
    ],
    aboutQuote: 'Every smile deserves unhurried precision, gentle hands, and clinical transparency.',
    defaultOfferings: [
      { name: 'Porcelain Smile Veneers', description: 'Ultra-thin hand-layered ceramic veneers custom-shaded for natural translucency.', pricePKR: 35000, priceUSD: 650, priceGBP: 520, tag: 'Cosmetic Favorite', image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=700&q=80' },
      { name: 'Clear Aligner Orthodontics', description: 'Discreet removable aligners mapped with 3D digital bite simulation.', pricePKR: 145000, priceUSD: 2400, priceGBP: 1950, tag: 'Invisible Fit', image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=700&q=80' },
      { name: 'In-Clinic Laser Whitening', description: 'Single-visit enamel-safe whitening lifting up to 6 shades with zero sensitivity.', pricePKR: 22000, priceUSD: 290, priceGBP: 240, tag: '45 Mins', image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Completely painless root canal and whitening. Spotless clinic and very reassuring doctors.', author: 'Dr. Kamran I.', role: 'Verified Patient', rating: 5 },
      { quote: 'Got my clear aligners here — the 3D scan showed my final smile before we even started!', author: 'Hira N.', role: 'Local Guide', rating: 5 },
      { quote: 'Modern equipment, zero waiting time, and honest pricing upfront.', author: 'Omar F.', role: 'Verified Patient', rating: 5 },
    ],
  },

  aesthetics: {
    key: 'aesthetics',
    archetype: 'fullbleed-editorial',
    theme: 'sleek-luxury',
    badgeLabel: 'MEDICAL AESTHETICS & SKIN STUDIO',
    subtitleTag: 'Doctor-Led Treatments · Natural Facial Harmony',
    palette: { primary: '#26201E', secondary: '#FAF7F4', accent: '#B88968', background: '#FAF7F4', text: '#26201E' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Treatments', 'Book Consultation', 'About Us', 'Gallery', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1487412912498-0447578fcca8?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Subtle, Undetectable Clinical Artistry',
    heroCaptionSub: 'Private consultation suites · Direct 0% commission booking.',
    pillars: [
      { stat: 'Doctor-Led', label: 'Registered Medical Practitioners' },
      { stat: '0% Markup', label: 'Direct Clinic Booking' },
      { stat: 'Bespoke', label: 'Skin Health Protocols' },
      { stat: 'Private', label: 'Discreet Treatment Suites' },
    ],
    catalogHeading: 'Signature Clinical & Beauty Treatments',
    catalogSub: 'Evidence-backed rejuvenation tailored conservatively to your natural features.',
    actionButtonLabel: 'Book Treatment',
    bookingTitle: 'Book a Private Consultation',
    bookingSubtitle: 'Direct appointment scheduling with zero third-party platform fees.',
    bookingSelectLabel: 'Treatment Interest',
    bookingOptions: ['Skin Health Assessment & Plan', 'Facial Balancing & Contouring', 'Regenerative Polynucleotides', 'Medical-Grade Microneedling', 'Signature Hydra-Glow Facial'],
    bookingSubmitLabel: 'Request Private Appointment',
    aboutHeadlinePrefix: 'Refined Care at',
    aboutStory: (name, city, desc) => [
      desc || `${name} is a calm, practitioner-led skin and aesthetics studio in ${city} dedicated to conservative, natural-looking results and long-term skin vitality.`,
      `Every client begins with an unhurried facial assessment so treatments enhance your natural structure rather than altering how you look.`,
    ],
    aboutQuote: 'The finest aesthetic work is never noticed as a procedure — only as rested, luminous skin.',
    defaultOfferings: [
      { name: 'Facial Balancing & Contouring', description: 'Conservative anatomical harmonization tailored to individual facial proportions.', pricePKR: 48000, priceUSD: 420, priceGBP: 350, tag: 'Specialist Led', image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=700&q=80' },
      { name: 'Regenerative Polynucleotides', description: 'Under-eye brightening and cellular collagen restoration with minimal downtime.', pricePKR: 38000, priceUSD: 340, priceGBP: 280, tag: 'Most Requested', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=700&q=80' },
      { name: 'Medical Microneedling + Peels', description: 'Collagen induction paired with pharmaceutical-grade serums for texture renewal.', pricePKR: 24000, priceUSD: 240, priceGBP: 195, tag: 'Glow Protocol', image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'She explains every single step and never oversells. My skin has never looked healthier.', author: 'Emily W.', role: 'Verified Client', rating: 5 },
      { quote: 'Discreet, calming studio and super natural results — everyone asked if I came back from holiday!', author: 'Sana B.', role: 'Local Guide', rating: 5 },
      { quote: 'Booking directly on the site saved me hassle and confirmation came within minutes.', author: 'Charlotte D.', role: 'Regular Client', rating: 5 },
    ],
  },

  trades: {
    key: 'trades',
    archetype: 'bold-dark-tech',
    theme: 'minimal-modern',
    badgeLabel: 'CERTIFIED ENGINEERS & HOME SERVICES',
    subtitleTag: 'Fully Insured · Transparent Quotes · Rapid Callout',
    palette: { primary: '#0F172A', secondary: '#F8FAFC', accent: '#2563EB', background: '#F8FAFC', text: '#0F172A' },
    fontDisplay: 'Plus Jakarta Sans',
    pages: ['Home', 'Services', 'Get a Quote', 'Certifications', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Certified Installations & 24/7 Emergency Support',
    heroCaptionSub: 'Clean workmanship, upfront fixed pricing, zero hidden callout fees.',
    pillars: [
      { stat: 'Certified', label: 'NICEIC / Gas Safe Registered' },
      { stat: '45 Mins', label: 'Avg Emergency Response' },
      { stat: '5-Year', label: 'Workmanship Warranty' },
      { stat: 'Fixed', label: 'Upfront Written Quotes' },
    ],
    catalogHeading: 'Core Technical & Trade Services',
    catalogSub: 'Certified domestic & commercial installations completed neatly on schedule.',
    actionButtonLabel: 'Request Quote',
    bookingTitle: 'Request a Fast Fixed Quote',
    bookingSubtitle: 'Tell us what you need installed or repaired — get a written estimate via WhatsApp or phone.',
    bookingSelectLabel: 'Service Needed',
    bookingOptions: ['Home EV Charger Installation', 'Fuseboard / Consumer Unit Upgrade', 'Safety Inspection & Certificate (EICR)', 'Boiler / Heating Repair', 'Urgent Same-Day Callout'],
    bookingSubmitLabel: 'Get Free Estimate',
    aboutHeadlinePrefix: 'Trusted Engineers at',
    aboutStory: (name, city, desc) => [
      desc || `${name} provides accredited, tidy, and dependable residential and commercial engineering across ${city} and surrounding areas.`,
      `Every engineer arrives on time in a fully stocked van, protects your floors, tests every circuit or valve to current regulations, and issues digital safety certificates on completion.`,
    ],
    aboutQuote: 'Turn up on time, leave the property cleaner than you found it, and certify every job properly.',
    defaultOfferings: [
      { name: '7kW Smart Home EV Charger', description: 'Complete supply, surge protection, neat cabling, and mobile app commissioning.', pricePKR: 165000, priceUSD: 1150, priceGBP: 895, tag: 'Most Popular', image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=700&q=80' },
      { name: 'Consumer Unit / Panel Upgrade', description: '18th-Edition RCBO metal board upgrade with full circuit testing & certificate.', pricePKR: 120000, priceUSD: 820, priceGBP: 650, tag: 'Certified', image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=700&q=80' },
      { name: 'Safety Inspection & Diagnostics', description: 'Comprehensive landlord & homeowner safety report with clear fault remediation.', pricePKR: 32000, priceUSD: 240, priceGBP: 185, tag: 'Same-Week', image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Arrived right on schedule, installed the EV charger neatly, and walked me through the app.', author: 'Oliver P.', role: 'Homeowner', rating: 5 },
      { quote: 'Transparent quote, zero mess left behind, and certificate emailed the same afternoon.', author: 'Hannah M.', role: 'Verified Client', rating: 5 },
      { quote: 'Called on a Sunday evening for an emergency fault — fixed within the hour. Lifesaver!', author: 'David K.', role: 'Local Guide', rating: 5 },
    ],
  },

  auto_detailing: {
    key: 'auto_detailing',
    archetype: 'bold-dark-tech',
    theme: 'sleek-luxury',
    badgeLabel: 'AUTOMOTIVE DETAILING & CERAMIC STUDIO',
    subtitleTag: 'Paint Correction · 5-Year Ceramic Coatings · Studio Precision',
    palette: { primary: '#111111', secondary: '#F8F8F8', accent: '#DC2626', background: '#F4F4F5', text: '#111111' },
    fontDisplay: 'Plus Jakarta Sans',
    pages: ['Home', 'Detailing Packages', 'Book Bay', 'Our Studio', 'Gallery', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Mirror-Depth Paint Correction & Ceramic Shield',
    heroCaptionSub: 'Climate-controlled detailing bays · Insured exotic & daily care.',
    pillars: [
      { stat: '5-Year', label: 'Ceramic Coating Warranty' },
      { stat: '95%+', label: 'Swirl & Defect Removal' },
      { stat: 'Certified', label: 'Gtechniq Accredited Bay' },
      { stat: 'Insured', label: 'Exotic & Daily Vehicles' },
    ],
    catalogHeading: 'Paint Correction & Coating Packages',
    catalogSub: 'Precision machine polishing, ceramic protection, and deep interior restoration.',
    actionButtonLabel: 'Select Package',
    bookingTitle: 'Book Your Detailing Bay Slot',
    bookingSubtitle: 'Select your package and vehicle type — confirm your appointment directly on WhatsApp.',
    bookingSelectLabel: 'Detailing Package',
    bookingOptions: ['5-Year Ceramic Coating Package', '2-Stage Machine Paint Correction', 'Full Interior Steam & Leather Seal', 'Maintenance Wash & Sealant', 'Pre-Sale Showroom Detail'],
    bookingSubmitLabel: 'Reserve Studio Slot',
    aboutHeadlinePrefix: 'Obsessive Gloss at',
    aboutStory: (name, city, desc) => [
      desc || `${name} is a dedicated automotive care and protection studio in ${city}, trusted by daily drivers and weekend supercar owners alike.`,
      `We inspect every panel under color-matched Scangrip lighting, measure clear-coat depth digitally, and use pH-neutral chemistry for safe, showroom-deep finishes.`,
    ],
    aboutQuote: 'True gloss comes from disciplined paint preparation long before the coating bottle is opened.',
    defaultOfferings: [
      { name: '5-Year Ceramic Coating', description: 'Full decontamination, 1-stage gloss enhancement, and 9H hydrophobic ceramic armor.', pricePKR: 85000, priceUSD: 995, priceGBP: 790, tag: 'Flagship', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=700&q=80' },
      { name: '2-Stage Paint Correction', description: 'Heavy swirl, oxidation, and wash-mark removal restoring mirror-like clarity.', pricePKR: 55000, priceUSD: 680, priceGBP: 540, tag: 'Enthusiast', image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=700&q=80' },
      { name: 'Full Interior Steam & Leather Care', description: 'Dry-vapor sanitization, Alcantara refresh, and matte UV leather conditioning.', pricePKR: 22000, priceUSD: 275, priceGBP: 210, tag: 'Deep Reset', image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Paint looks deeper than the day it left the factory. Zero swirl marks even in direct sun.', author: 'Marcus V.', role: 'Porsche Owner', rating: 5 },
      { quote: 'Water literally sheets right off after the 5-year ceramic coat. Worth every penny.', author: 'Faisal K.', role: 'Local Guide', rating: 5 },
      { quote: 'Spotless studio and super honest advice on what my car actually needed.', author: 'James L.', role: 'Verified Client', rating: 5 },
    ],
  },

  car_showroom: {
    key: 'car_showroom',
    archetype: 'bold-dark-tech',
    theme: 'minimal-modern',
    badgeLabel: 'EXOTIC & PERFORMANCE SHOWROOM',
    subtitleTag: 'Curated Supercars · Consignment · Tailored Financing',
    palette: { primary: '#0B0F19', secondary: '#F8FAFC', accent: '#3B82F6', background: '#F1F5F9', text: '#0B0F19' },
    fontDisplay: 'Plus Jakarta Sans',
    pages: ['Home', 'Showroom Inventory', 'Schedule Test Drive', 'About Showroom', 'Gallery', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Collector-Grade Performance Inventory',
    heroCaptionSub: 'Full service provenance · Enclosed nationwide delivery.',
    pillars: [
      { stat: '150-Pt', label: 'Master Tech Inspection' },
      { stat: 'Clean', label: 'Verified Provenance' },
      { stat: 'Flexible', label: 'Tailored Lease & Finance' },
      { stat: 'VIP', label: 'Private Viewing Lounge' },
    ],
    catalogHeading: 'Current Showroom Inventory',
    catalogSub: 'Hand-selected low-mileage performance vehicles inspected to factory specification.',
    actionButtonLabel: 'Inquire Vehicle',
    bookingTitle: 'Schedule Private Viewing & Financing',
    bookingSubtitle: 'Reserve a private showroom walkthrough or estimate monthly financing below.',
    bookingSelectLabel: 'Vehicle of Interest',
    bookingOptions: ['Porsche 911 GT3 RS (992)', 'Ferrari F8 Tributo V8', 'McLaren 720S Spider', 'Mercedes-AMG GT Black Series'],
    bookingSubmitLabel: 'Book VIP Viewing',
    aboutHeadlinePrefix: 'Curated Provenance at',
    aboutStory: (name, city, desc) => [
      desc || `${name} curates rare, low-mileage exotic and performance automobiles in ${city} with complete factory history and paint-meter verification.`,
      `Our private concierge handles trade-ins, bespoke financing, and enclosed climate-controlled delivery straight to your garage.`,
    ],
    aboutQuote: 'Every vehicle in our showroom is chosen as if it were entering our own private collection.',
    defaultOfferings: [
      { name: 'Porsche 911 GT3 RS (992)', description: '518 HP · 4.0L Naturally Aspirated Flat-6 · Weissach Carbon Package · 1,400 miles.', pricePKR: 78500000, priceUSD: 275000, priceGBP: 225000, tag: 'In Showroom', image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=700&q=80' },
      { name: 'Ferrari F8 Tributo V8', description: '710 HP Twin-Turbo · 0–60 in 2.9s · Rosso Corsa · Carbon Racing Seats.', pricePKR: 92000000, priceUSD: 320000, priceGBP: 260000, tag: 'Collector Spec', image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=700&q=80' },
      { name: 'McLaren 720S Spider', description: '710 HP · Electrochromic Glass Roof · MSO Carbon Exterior Pack.', pricePKR: 88000000, priceUSD: 310000, priceGBP: 248000, tag: 'Low Mileage', image: 'https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Seamless acquisition from inspection to enclosed delivery. Every document verified.', author: 'Tariq A.', role: 'Collector', rating: 5 },
      { quote: 'Zero dealership games — pure enthusiast showroom with pristine inventory.', author: 'Ryan S.', role: 'Verified Buyer', rating: 5 },
      { quote: 'Private viewing lounge and financing approval wrapped up in one afternoon.', author: 'Alex M.', role: 'Repeat Client', rating: 5 },
    ],
  },

  gym: {
    key: 'gym',
    archetype: 'bold-dark-tech',
    theme: 'minimal-modern',
    badgeLabel: 'STRENGTH & PERFORMANCE CLUB',
    subtitleTag: 'Olympic Platforms · Personal Coaching · Recovery Zone',
    palette: { primary: '#111827', secondary: '#F9FAFB', accent: '#EA580C', background: '#F8FAFC', text: '#111827' },
    fontDisplay: 'Plus Jakarta Sans',
    pages: ['Home', 'Membership & Classes', 'Claim Free Pass', 'About Club', 'Gallery', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Competition-Grade Training Floor',
    heroCaptionSub: 'Open 6 AM – 11 PM · Certified strength & conditioning coaches.',
    pillars: [
      { stat: 'Eleiko', label: 'Pro Lifting Platforms' },
      { stat: '40+', label: 'Weekly Group Classes' },
      { stat: '1-on-1', label: 'Certified Coaches' },
      { stat: 'Sauna', label: 'Recovery & Ice Bath' },
    ],
    catalogHeading: 'Memberships & Coaching Programs',
    catalogSub: 'Flexible monthly memberships, small-group conditioning, and 1-on-1 transformation plans.',
    actionButtonLabel: 'Select Plan',
    bookingTitle: 'Claim Your Free 1-Day VIP Trial Pass',
    bookingSubtitle: 'Experience the training floor, sauna, and a complimentary coach intro session.',
    bookingSelectLabel: 'Training Focus',
    bookingOptions: ['Free 1-Day Gym Trial Pass', '1-on-1 Personal Training Intro', 'Strength & Conditioning Class', 'Pilates & Mobility Session'],
    bookingSubmitLabel: 'Activate Free Trial Pass',
    aboutHeadlinePrefix: 'Built For Progress at',
    aboutStory: (name, city, desc) => [
      desc || `${name} is ${city}'s premier strength, conditioning, and recovery club — built with commercial racks, turf lanes, and spotless locker rooms.`,
      `Whether you are starting your first fitness routine or preparing for competition, our coaches track your form, programming, and nutrition every step of the way.`,
    ],
    aboutQuote: 'Discipline beats motivation — give yourself an environment built for real results.',
    defaultOfferings: [
      { name: 'All-Access Monthly Membership', description: 'Unlimited strength floor, conditioning turf, locker suites, and recovery sauna access.', pricePKR: 12000, priceUSD: 79, priceGBP: 65, tag: 'Most Popular', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=700&q=80' },
      { name: '1-on-1 Personal Coaching (12 Sessions)', description: 'Custom workout programming, macro guidance, and bi-weekly body composition scans.', pricePKR: 35000, priceUSD: 340, priceGBP: 280, tag: 'Transformation', image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80' },
      { name: 'Group HIIT & Mobility Pass', description: 'Coach-led small-group athletic conditioning and core mobility classes.', pricePKR: 9500, priceUSD: 59, priceGBP: 48, tag: 'Group Energy', image: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Cleanest gym floor, real competition bars, and coaches who actually care about form.', author: 'Saad Q.', role: 'Member · 2 yrs', rating: 5 },
      { quote: 'Lost 9 kg in 12 weeks with their 1-on-1 coaching plan. Super welcoming community.', author: 'Daniyal A.', role: 'Verified Member', rating: 5 },
      { quote: 'Never overcrowded even at 7 PM and the sauna recovery room is a game changer.', author: 'Chris P.', role: 'Local Guide', rating: 5 },
    ],
  },

  realestate: {
    key: 'realestate',
    archetype: 'fullbleed-editorial',
    theme: 'sleek-luxury',
    badgeLabel: 'REAL ESTATE & ARCHITECTURAL DEVELOPMENTS',
    subtitleTag: 'Luxury Residences · Commercial Advisory · Verified Listings',
    palette: { primary: '#18181B', secondary: '#FAFAF9', accent: '#B45309', background: '#FAFAF9', text: '#18181B' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Featured Properties', 'Schedule Private Tour', 'About Agency', 'Gallery', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Architectural Homes & Prime Investments',
    heroCaptionSub: 'Private viewings · Verified titles · Dedicated senior advisors.',
    pillars: [
      { stat: '100%', label: 'Title-Verified Properties' },
      { stat: '3D Tour', label: 'Virtual Walkthroughs' },
      { stat: 'Private', label: 'Off-Market Listings' },
      { stat: 'Direct', label: 'Senior Advisor Desk' },
    ],
    catalogHeading: 'Featured Residences & Developments',
    catalogSub: 'Hand-picked villas, penthouses, and high-yield commercial spaces.',
    actionButtonLabel: 'Request Floorplan',
    bookingTitle: 'Schedule a Private Property Tour',
    bookingSubtitle: 'Book an in-person walkthrough or live video tour with our senior property advisor.',
    bookingSelectLabel: 'Property Category',
    bookingOptions: ['5-Bed Architectural Villa', 'Panoramic Penthouse Suite', 'Commercial Investment Plot', 'Property Valuation & Selling'],
    bookingSubmitLabel: 'Book Private Viewing',
    aboutHeadlinePrefix: 'Advisory & Integrity at',
    aboutStory: (name, city, desc) => [
      desc || `${name} represents discerning homebuyers, investors, and architectural developments across ${city} with complete transparency and legal due diligence.`,
      `From private off-market estates to prime commercial portfolios, our advisors negotiate discreetly and manage every step through closing.`,
    ],
    aboutQuote: 'Real estate is not just square footage — it is how light, location, and permanence come together.',
    defaultOfferings: [
      { name: 'The Crestline 5-Bed Villa', description: '5,400 sq ft · Designer kitchen, landscaped courtyard, smart home automation.', pricePKR: 145000000, priceUSD: 890000, priceGBP: 720000, tag: 'Exclusive', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80' },
      { name: 'Skyline Terrace Penthouse', description: '3,600 sq ft · 360° skyline views, private elevator lobby, dual outdoor decks.', pricePKR: 98000000, priceUSD: 620000, priceGBP: 495000, tag: 'Penthouse', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=700&q=80' },
      { name: 'Corner Commercial Flagship', description: 'High-footfall main boulevard frontage with strong rental yield potential.', pricePKR: 115000000, priceUSD: 710000, priceGBP: 575000, tag: 'High Yield', image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Zero time wasted — they showed us 3 verified villas and handled all paperwork cleanly.', author: 'Adeel H.', role: 'Homebuyer', rating: 5 },
      { quote: 'Honest market valuations and effortless negotiation from start to keys.', author: 'Raza S.', role: 'Investor', rating: 5 },
      { quote: 'Booked a live WhatsApp video walkthrough from overseas and closed smoothly.', author: 'Sarah K.', role: 'Verified Client', rating: 5 },
    ],
  },

  petcare: {
    key: 'petcare',
    archetype: 'clinical-split',
    theme: 'vibrant-fresh',
    badgeLabel: 'GENTLE 1-TO-1 DOG GROOMING SPA',
    subtitleTag: 'Calm Cage-Free Salon · Breed Styling · Ultrasonic Care',
    palette: { primary: '#2C4257', secondary: '#FAF9F6', accent: '#E07A5F', background: '#FAF9F6', text: '#1E293B' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Grooming Menu', 'Book Grooming', 'Our Salon', 'Gallery', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Calm, Cage-Free One-to-One Grooming',
    heroCaptionSub: 'Gentle handling for puppies, rescues & nervous dogs.',
    pillars: [
      { stat: '1-to-1', label: 'Calm Cage-Free Sessions' },
      { stat: 'Organic', label: 'Hypoallergenic Shampoos' },
      { stat: 'Certified', label: 'Canine First-Aid Trained' },
      { stat: 'Online', label: 'Easy Slot Booking' },
    ],
    catalogHeading: 'Breed Grooming & Spa Packages',
    catalogSub: 'Unhurried styling, warm hydro-baths, and gentle ultrasonic dental care.',
    actionButtonLabel: 'Book Slot',
    bookingTitle: 'Book a Dog Grooming Session',
    bookingSubtitle: 'Pick your dog’s package and preferred day — we’ll confirm your 1-to-1 slot right away.',
    bookingSelectLabel: 'Grooming Package',
    bookingOptions: ['Full Breed Style Groom (Small/Medium)', 'Full Breed Style Groom (Large)', 'Puppy First Introduction Spa', 'De-Shedding Bath & Blowdry', 'Ultrasonic Teeth Cleaning'],
    bookingSubmitLabel: 'Request Grooming Slot',
    aboutHeadlinePrefix: 'Welfare-First Care at',
    aboutStory: (name, city, desc) => [
      desc || `${name} is a peaceful, cage-free grooming studio in ${city} focused on patient, one-to-one care so every dog leaves wagging their tail.`,
      `We never rush appointments or use drying cabinets — instead we work at your dog's pace with natural coat-safe shampoos and gentle hand drying.`,
    ],
    aboutQuote: 'Kindness and patience come first — a happy dog always makes the finest groom.',
    defaultOfferings: [
      { name: 'Full Breed Style Groom', description: 'Warm blueberry facial bath, blow-dry, breed-standard styling, nail trim & ear clean.', pricePKR: 9500, priceUSD: 75, priceGBP: 58, tag: 'Most Popular', image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=700&q=80' },
      { name: 'Puppy Introduction Session', description: 'Gentle bath, face & paw tidy, and positive sound familiarization for pups under 6 months.', pricePKR: 5500, priceUSD: 40, priceGBP: 30, tag: 'Gentle Intro', image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=700&q=80' },
      { name: 'Ultrasonic Teeth Cleaning', description: 'Silent, vibration-free Emmi-Pet dental session lifting plaque gently without stress.', pricePKR: 6500, priceUSD: 50, priceGBP: 38, tag: 'Wellness', image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'My nervous rescue dog actually pulls me to the door now! So gentle and patient.', author: 'Claire B.', role: 'Dog Mum', rating: 5 },
      { quote: 'Best cockapoo cut we have ever had, and smells lovely for weeks.', author: 'Tom W.', role: 'Local Guide', rating: 5 },
      { quote: 'Zero cages, spotless salon, and easy WhatsApp booking reminders.', author: 'Sophie H.', role: 'Regular Client', rating: 5 },
    ],
  },

  cafe: {
    key: 'cafe',
    archetype: 'warm-artisan',
    theme: 'artisan-warm',
    badgeLabel: 'SPECIALTY COFFEE & ESPRESSO BAR',
    subtitleTag: 'Single-Origin Roasts · Hand-Poured Espresso · All-Day Cafe',
    palette: { primary: '#2C1E17', secondary: '#FAF6F0', accent: '#B45309', background: '#FAF7F2', text: '#261A14' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Coffee Menu', 'Pre-Order Pickup', 'Our Roastery', 'Gallery', 'Visit Us'],
    heroPhoto: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Small-Batch Roasted Specialty Coffee',
    heroCaptionSub: 'Dialed-in espresso, pour-overs, and warm coworking booths.',
    pillars: [
      { stat: '100%', label: 'Arabica Single-Origin' },
      { stat: 'Fresh', label: 'Roasted Weekly In-House' },
      { stat: 'Fast Wi-Fi', label: 'Work-Friendly Seating' },
      { stat: 'Pickup', label: 'Skip-the-Line Orders' },
    ],
    catalogHeading: 'Espresso, Pour-Overs & Cafe Bites',
    catalogSub: 'Brewed fresh to order using specialty micro-lot beans and organic milk.',
    actionButtonLabel: 'Order Coffee',
    bookingTitle: 'Pre-Order Coffee or Reserve a Table',
    bookingSubtitle: 'Skip the morning queue or hold a cozy work table — confirmed on WhatsApp.',
    bookingSelectLabel: 'Cafe Request',
    bookingOptions: ['Express Coffee Pickup', 'Window Table (1–2 Guests)', 'Group Study / Meeting Table (4–6)', 'Office Coffee Box Order'],
    bookingSubmitLabel: 'Confirm Cafe Order',
    aboutHeadlinePrefix: 'Roast & Craft at',
    aboutStory: (name, city, desc) => [
      desc || `${name} is a specialty espresso bar and neighborhood cafe in ${city}, serving thoughtfully roasted coffee alongside freshly baked pastries and all-day brunch.`,
      `Every shot is weighed, timed, and pulled by trained baristas so your latte or pour-over tastes balanced every single morning.`,
    ],
    aboutQuote: 'Great coffee slows the morning down just enough to enjoy it.',
    defaultOfferings: [
      { name: 'Spanish Cortado / Flat White', description: 'Double ristretto pulled from medium-roast Ethiopian beans with silky micro-foam.', pricePKR: 720, priceUSD: 5.5, priceGBP: 4.2, tag: 'Barista Pick', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80' },
      { name: 'V60 Single-Origin Pour Over', description: 'Hand-poured floral filter brew highlighting bright citrus and dark cocoa notes.', pricePKR: 850, priceUSD: 6.2, priceGBP: 4.8, tag: 'Micro-Lot', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80' },
      { name: 'Iced Caramel Cold Brew + Croissant', description: '18-hour cold-steeped brew paired with a flaky warm butter croissant.', pricePKR: 1150, priceUSD: 9.5, priceGBP: 7.4, tag: 'Morning Combo', image: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Best flat white in the neighborhood and genuinely fast Wi-Fi for remote work.', author: 'Bilal M.', role: 'Local Guide', rating: 5 },
      { quote: 'The baristas know their beans — super smooth cold brew, never burnt.', author: 'Hina S.', role: 'Regular Guest', rating: 5 },
      { quote: 'Love the warm minimalist vibe and fresh pastries every morning.', author: 'Zara K.', role: 'Verified Guest', rating: 5 },
    ],
  },

  law: {
    key: 'law',
    archetype: 'clinical-split',
    theme: 'minimal-modern',
    badgeLabel: 'LEGAL ADVISORY & CORPORATE COUNSEL',
    subtitleTag: 'Confidential Consultations · Corporate, Tax & Property Law',
    palette: { primary: '#111C2D', secondary: '#F8FAFC', accent: '#B4833E', background: '#FFFFFF', text: '#111C2D' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Practice Areas', 'Book Consultation', 'Our Partners', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Strategic Counsel & Clear Legal Protection',
    heroCaptionSub: 'High-Court advocates & corporate tax advisors.',
    pillars: [
      { stat: '15+ Yrs', label: 'Bar & Corporate Practice' },
      { stat: '100%', label: 'Strict Confidentiality' },
      { stat: 'Fixed Fee', label: 'Transparent Retainers' },
      { stat: '24-Hr', label: 'Case Review Response' },
    ],
    catalogHeading: 'Core Legal Practice Areas',
    catalogSub: 'Practical representation for businesses, founders, families, and property owners.',
    actionButtonLabel: 'Book Consultation',
    bookingTitle: 'Schedule a Confidential Case Review',
    bookingSubtitle: 'Speak directly with a senior advocate in-office or via private video call.',
    bookingSelectLabel: 'Legal Matter',
    bookingOptions: ['Company Registration & Corporate Law', 'Tax Advisory & Filing', 'Property Title & Real Estate Law', 'Commercial Contracts & Disputes', 'Family & Civil Representation'],
    bookingSubmitLabel: 'Request Private Consultation',
    aboutHeadlinePrefix: 'Principled Representation at',
    aboutStory: (name, city, desc) => [
      desc || `${name} advises businesses, investors, and individuals across ${city} on corporate structuring, tax compliance, commercial contracts, and litigation.`,
      `We focus on clear, jargon-free legal strategy with written fee estimates upfront so you always know where your matter stands.`,
    ],
    aboutQuote: 'Strong legal counsel prevents costly disputes long before they reach a courtroom.',
    defaultOfferings: [
      { name: 'Corporate & Company Registration', description: 'End-to-end incorporation, shareholder agreements, SECP compliance, and licensing.', pricePKR: 45000, priceUSD: 650, priceGBP: 520, tag: 'Corporate', image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=700&q=80' },
      { name: 'Property Verification & Conveyancing', description: 'Title due diligence, sale deed drafting, and dispute-free transfer documentation.', pricePKR: 35000, priceUSD: 480, priceGBP: 390, tag: 'Real Estate Law', image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=700&q=80' },
      { name: 'Tax Advisory & Commercial Contracts', description: 'Annual tax strategy, vendor/client MSAs, IP protection, and regulatory filings.', pricePKR: 30000, priceUSD: 420, priceGBP: 340, tag: 'Advisory', image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Handled our company incorporation and investor agreements cleanly and ahead of schedule.', author: 'Salman R.', role: 'Founder', rating: 5 },
      { quote: 'Clear advice, no surprise legal bills, and very responsive over WhatsApp.', author: 'Farah T.', role: 'Verified Client', rating: 5 },
      { quote: 'Saved us from a risky property title issue during due diligence. Highly recommended.', author: 'Kamran A.', role: 'Investor', rating: 5 },
    ],
  },

  fashion: {
    key: 'fashion',
    archetype: 'fullbleed-editorial',
    theme: 'sleek-luxury',
    badgeLabel: 'CONTEMPORARY PRET & FASHION BOUTIQUE',
    subtitleTag: 'Ready-to-Wear · Custom Tailoring · Nationwide Delivery',
    palette: { primary: '#1C1917', secondary: '#FAF8F5', accent: '#B24115', background: '#FAF8F5', text: '#1C1917' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'New Collection', 'Custom Fitting', 'Lookbook', 'About', 'Contact'],
    heroPhoto: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Seasonal Pret & Bespoke Tailoring',
    heroCaptionSub: 'Natural breathable fabrics · Direct WhatsApp sizing & COD.',
    pillars: [
      { stat: 'Pure', label: 'Natural Cotton & Silk' },
      { stat: 'Custom', label: 'Made-to-Measure Fit' },
      { stat: 'COD', label: 'Express Nationwide Delivery' },
      { stat: '7-Day', label: 'Easy Size Exchange' },
    ],
    catalogHeading: 'Seasonal Ready-to-Wear Edit',
    catalogSub: 'Small-batch silhouettes cut in breathable fabrics with hand-finished details.',
    actionButtonLabel: 'Add to Bag',
    bookingTitle: 'Book a Boutique Fitting or Custom Order',
    bookingSubtitle: 'Reserve a private styling appointment or submit custom measurements via WhatsApp.',
    bookingSelectLabel: 'Appointment Type',
    bookingOptions: ['In-Store Styling Visit', 'Custom Tailoring Measurements', 'Festive / Formal Order Consultation', 'WhatsApp Size Assistance'],
    bookingSubmitLabel: 'Book Boutique Visit',
    aboutHeadlinePrefix: 'Tailored Simplicity at',
    aboutStory: (name, city, desc) => [
      desc || `${name} is a contemporary fashion boutique in ${city} crafting refined ready-to-wear ensembles and tailored seasonal edits.`,
      `Each piece is stitched in small batches using pure linens, raw silk, and soft cottons so it drapes effortlessly from day to evening.`,
    ],
    aboutQuote: 'Effortless style comes from honest fabric, clean tailoring, and timeless restraint.',
    defaultOfferings: [
      { name: 'Ivory Raw-Silk Embroidered Set', description: 'Tailored two-piece ensemble with subtle tonal threadwork and breathable lining.', pricePKR: 14500, priceUSD: 95, priceGBP: 76, tag: 'New Season', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80' },
      { name: 'Tailored Linen Co-Ord Suit', description: 'Relaxed structured cut in 100% breathable European linen — custom sizing available.', pricePKR: 9800, priceUSD: 68, priceGBP: 54, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=700&q=80' },
      { name: 'Evening Drape Wrap & Tunic', description: 'Fluid drape silhouette crafted for formal dinners and seasonal celebrations.', pricePKR: 18500, priceUSD: 120, priceGBP: 95, tag: 'Limited Edit', image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'Stitching quality is immaculate and fabric feels super breathable even in summer.', author: 'Maham Z.', role: 'Verified Buyer', rating: 5 },
      { quote: 'Ordered custom sizing via WhatsApp and it fit perfectly on the first try!', author: 'Amina S.', role: 'Regular Client', rating: 5 },
      { quote: 'Love the minimalist aesthetic — arrived beautifully packaged in 48 hours.', author: 'Sana H.', role: 'Local Guide', rating: 5 },
    ],
  },

  ecommerce: {
    key: 'ecommerce',
    archetype: 'warm-artisan',
    theme: 'artisan-warm',
    badgeLabel: 'CURATED LIVING & RETAIL STORE',
    subtitleTag: 'Handcrafted Pieces · Fast Delivery · WhatsApp Checkout',
    palette: { primary: '#2B211A', secondary: '#FAF6F0', accent: '#B24115', background: '#FAF8F5', text: '#2B211A' },
    fontDisplay: 'Playfair Display',
    pages: ['Home', 'Shop Catalog', 'About Brand', 'Gallery', 'Customer Support'],
    heroPhoto: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80',
    aboutPhoto: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    ],
    heroCaptionTitle: 'Heirloom Materials & Thoughtful Form',
    heroCaptionSub: 'Direct nationwide shipping & 1-click WhatsApp checkout.',
    pillars: [
      { stat: 'Handcrafted', label: 'Small-Batch Quality' },
      { stat: '48-Hr', label: 'Tracked Dispatch' },
      { stat: 'COD / Card', label: 'Easy Payment Options' },
      { stat: '14-Day', label: 'Hassle-Free Returns' },
    ],
    catalogHeading: 'Featured Collection',
    catalogSub: 'Thoughtfully crafted everyday pieces designed to age beautifully in your space.',
    actionButtonLabel: 'Add to Bag',
    bookingTitle: 'Book a Showroom Styling Visit',
    bookingSubtitle: 'Schedule a private walkthrough or custom order consultation with our design team.',
    bookingSelectLabel: 'Consultation Type',
    bookingOptions: ['Showroom Visit', 'Custom Dimensions Order', 'Interior Styling Consultation', 'Wholesale / Trade Inquiry'],
    bookingSubmitLabel: 'Schedule Visit',
    aboutHeadlinePrefix: 'Design & Materials at',
    aboutStory: (name, city, desc) => [
      desc || `${name} creates timeless furnishings, home accents, and curated retail pieces in ${city} using solid hardwoods, natural linens, and honest finishes.`,
      `Every product is quality-checked before dispatch and backed by personal WhatsApp customer care.`,
    ],
    aboutQuote: 'Surround yourself with fewer, better things crafted to last for decades.',
    defaultOfferings: [
      { name: 'Sculpted Oak Lounge Chair', description: 'Kiln-dried solid oak frame with boucle linen cushion and hand-rubbed matte oil finish.', pricePKR: 48500, priceUSD: 320, priceGBP: 255, tag: 'Bestseller', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=700&q=80' },
      { name: 'Minimalist Boucle 3-Seater Sofa', description: 'Deep feather-wrapped seating on a solid walnut plinth — custom fabric swatches available.', pricePKR: 135000, priceUSD: 890, priceGBP: 720, tag: 'Made to Order', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80' },
      { name: 'Brushed Brass Pendant Lamp', description: 'Warm diffused architectural lighting spun from brushed brass and opal glass.', pricePKR: 18500, priceUSD: 145, priceGBP: 115, tag: 'New Arrival', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=80' },
    ],
    defaultReviews: [
      { quote: 'The oak finish looks even better in person than in photos. Packed securely and arrived in 2 days.', author: 'Maria K.', role: 'Verified Buyer', rating: 5 },
      { quote: 'Loved ordering via WhatsApp with custom fabric advice from the team!', author: 'Hassan A.', role: 'Homeowner', rating: 5 },
      { quote: 'True heirloom craftsmanship without luxury showroom markups.', author: 'Imran S.', role: 'Interior Designer', rating: 5 },
    ],
  },
};

/**
 * Deterministically resolve the exact IndustryBlueprint for any business or library template.
 * Order matters: specific niches (matcha, bakery, teahouse, dental, aesthetics, petcare, detailing)
 * are checked BEFORE broader categories (restaurant, showroom, ecommerce) so a Pakistani Bakery
 * never gets Japanese Matcha styling and a Detailing shop never gets Exotic Supercar inventory!
 */
export function resolveIndustryBlueprint(name = '', industry = ''): IndustryBlueprint {
  const text = `${name} ${industry}`.toLowerCase();

  // 1. Specific food/drink niches first
  if (/matcha/.test(text)) return INDUSTRY_BLUEPRINTS.matcha;
  if (/(bakery|bakeries|patisserie|cake|pastry|pastries|sourdough|crumb|bake)/.test(text)) return INDUSTRY_BLUEPRINTS.bakery;
  if (/(chai|tea\s*house|tea\s*lounge|doodh\s*patti)/.test(text)) return INDUSTRY_BLUEPRINTS.teahouse;

  // 2. Medical / Dental clinics (matches dentist, dental, orthodontics, smile, clinic, medical, doctor)
  if (/(dent|orthodont|smile|clinic|medical|doctor|health)/.test(text)) return INDUSTRY_BLUEPRINTS.dental;

  // 3. Pet care (use leading \b so "velvet" never matches "vet" and "carpet" never matches "pet"!)
  if (/(\bdogs?\b|\bpets?\b|\bcanine|\bpupp(y|ies)|\bvet\b|\bveterinar)/.test(text)) return INDUSTRY_BLUEPRINTS.petcare;

  // 4. Aesthetics, Salons, Spas, Beauty, Barbershops (handles plurals like "aesthetics", "salons")
  if (/(\baesthetic|\bsalon|\bspas?\b|\bbeauty|\bskin|\bhair|\bbarber|\bbridal|\bblade|\bfacial|luxe\s*&\s*bloom)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.aesthetics;
  }

  // 5. Law Firms & Legal Counsel
  if (/(\blaw\b|\blaws\b|\blegal|\battorney|\bchambers|\badvocate|\blitigation|tax\s*associates)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.law;
  }

  // 6. Trades, Electricians, Plumbers, Window Cleaning, Home Engineering
  if (/(electric|plumb|boiler|heating|window\s*clean|hvac|solar|ev\s*charger|handyman|trades|contractor)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.trades;
  }

  // 7. Auto Detailing & Auto Repair Workshops (checked BEFORE exotic car showrooms!)
  if (/(detailing|ceramic|auto\s*repair|mechanic|workshop|garage|paint\s*correction|turbofix|car\s*care)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.auto_detailing;
  }

  // 8. Exotic & Luxury Car Showrooms
  if (/(showroom|supercar|exotic|dealership|car\s*sales|apex\s*velocity)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.car_showroom;
  }

  // 9. Gyms, Fitness, Pilates, Athletics
  if (/(gym|fitness|athletic|pilates|crossfit|workout|training|ironforge|ironcore|performance\s*arena)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.gym;
  }

  // 10. Real Estate & Property Advisory
  if (/(real\s*estate|estate|propert|realty|villa|penthouse|development|skyline)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.realestate;
  }

  // 11. Specialty Cafes & Coffee Bars
  if (/(cafe|coffee|espresso|roast|kettle|brew\s*&)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.cafe;
  }

  // 12. Restaurants, Fine Dining, BBQ, Karahi, Bistros
  if (/(restaurant|dining|karahi|bbq|grill|steak|bistro|eatery|food|kitchen|zaiqa|saffron|spice)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.restaurant;
  }

  // 13. Fashion & Clothing Boutiques
  if (/(boutique|thread|pret|clothing|fashion|apparel|tailor|wear)/.test(text)) {
    return INDUSTRY_BLUEPRINTS.fashion;
  }

  // 14. Furniture, Home Decor & General E-Commerce
  return INDUSTRY_BLUEPRINTS.ecommerce;
}
