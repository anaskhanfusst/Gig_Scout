import type { Business, BusinessStatus, LeadStream, ScoringWeights } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso, type LeadMeta, type WebsiteStatus } from './mockDb.ts';
import { withDelay } from './delay.ts';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface DiscoveryFilters {
  country: string;
  city: string;
  area?: string;
  category: string;
  radiusKm?: number;
  stream?: LeadStream;
}

export interface MapRadiusFilters {
  center: LatLng;
  radiusKm: number;
  category: string;
  areaLabel?: string;
  country?: string;
  city?: string;
}

export interface MapTwoPointFilters {
  pointA: LatLng;
  pointB: LatLng;
  mode: 'CORRIDOR' | 'BOX';
  corridorKm: number;
  category: string;
  areaLabel?: string;
  country?: string;
  city?: string;
}

export interface AiParsedIntent {
  country: string;
  city: string;
  area: string;
  category: string;
  radiusKm: number;
  topN: number;
  websiteFilter: 'ANY' | 'NO_WEBSITE' | 'NEEDS_WEBSITE' | 'BROKEN_OR_OUTDATED';
  minRating?: number;
  minReviews?: number;
  sortBy: 'score' | 'rating' | 'reviews' | 'distance';
  saveAll?: boolean;
  isUrduStyle?: boolean;
}

export interface AiDiscoveryResult {
  reply: string;
  intent: AiParsedIntent;
  leads: EnrichedLead[];
  followUpSuggestions: string[];
  savedCount?: number;
}

export interface EnrichedLead {
  business: Business;
  meta: LeadMeta;
  computedScore: number;
}

export interface GeoPreset {
  id: string;
  label: string;
  country: string;
  city: string;
  area: string;
  lat: number;
  lng: number;
}

export const GEO_PRESETS: GeoPreset[] = [
  { id: 'lhr-dha', label: 'Lahore — DHA', country: 'Pakistan', city: 'Lahore', area: 'DHA', lat: 31.4697, lng: 74.3762 },
  { id: 'lhr-gulberg', label: 'Lahore — Gulberg', country: 'Pakistan', city: 'Lahore', area: 'Gulberg', lat: 31.5104, lng: 74.3487 },
  { id: 'lhr-johar', label: 'Lahore — Johar Town', country: 'Pakistan', city: 'Lahore', area: 'Johar Town', lat: 31.4697, lng: 74.2728 },
  { id: 'lhr-model', label: 'Lahore — Model Town', country: 'Pakistan', city: 'Lahore', area: 'Model Town', lat: 31.4839, lng: 74.3257 },
  { id: 'lhr-bahria', label: 'Lahore — Bahria Town', country: 'Pakistan', city: 'Lahore', area: 'Bahria Town', lat: 31.3679, lng: 74.1844 },
  { id: 'isb-f7', label: 'Islamabad — F-7 Markaz', country: 'Pakistan', city: 'Islamabad', area: 'F-7', lat: 33.7215, lng: 73.0561 },
  { id: 'isb-f6', label: 'Islamabad — F-6 Super Market', country: 'Pakistan', city: 'Islamabad', area: 'F-6', lat: 33.7297, lng: 73.0746 },
  { id: 'isb-blue', label: 'Islamabad — Blue Area', country: 'Pakistan', city: 'Islamabad', area: 'Blue Area', lat: 33.7138, lng: 73.0653 },
  { id: 'isb-f10', label: 'Islamabad — F-10 Markaz', country: 'Pakistan', city: 'Islamabad', area: 'F-10', lat: 33.6942, lng: 73.0119 },
  { id: 'rwp-saddar', label: 'Rawalpindi — Saddar', country: 'Pakistan', city: 'Rawalpindi', area: 'Saddar', lat: 33.5985, lng: 73.0528 },
  { id: 'rwp-bahria', label: 'Rawalpindi — Bahria Town', country: 'Pakistan', city: 'Rawalpindi', area: 'Bahria Town', lat: 33.5227, lng: 73.1165 },
  { id: 'khi-clifton', label: 'Karachi — Clifton', country: 'Pakistan', city: 'Karachi', area: 'Clifton', lat: 24.8138, lng: 67.0300 },
  { id: 'khi-dha', label: 'Karachi — DHA Phase 6', country: 'Pakistan', city: 'Karachi', area: 'DHA', lat: 24.7937, lng: 67.0645 },
  { id: 'khi-pechs', label: 'Karachi — PECHS', country: 'Pakistan', city: 'Karachi', area: 'PECHS', lat: 24.8719, lng: 67.0592 },
  { id: 'psh-hayatabad', label: 'Peshawar — Hayatabad', country: 'Pakistan', city: 'Peshawar', area: 'Hayatabad', lat: 33.9936, lng: 71.4488 },
  { id: 'uk-london', label: 'London — Soho', country: 'United Kingdom', city: 'London', area: 'Soho', lat: 51.5136, lng: -0.1365 },
  { id: 'uk-manchester', label: 'Manchester — Northern Quarter', country: 'United Kingdom', city: 'Manchester', area: 'Northern Quarter', lat: 53.4839, lng: -2.2368 },
  { id: 'us-austin', label: 'Austin — Downtown', country: 'United States', city: 'Austin', area: 'Downtown', lat: 30.2672, lng: -97.7431 },
  { id: 'us-vegas', label: 'Las Vegas — Arts District', country: 'United States', city: 'Las Vegas', area: 'Arts District', lat: 36.1580, lng: -115.1536 },
];

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function distanceToSegmentKm(p: LatLng, a: LatLng, b: LatLng): number {
  // Equirectangular projection around midpoint (accurate for city-scale corridors)
  const midLatRad = (((a.lat + b.lat) / 2) * Math.PI) / 180;
  const cosLat = Math.cos(midLatRad);
  const kx = 111.32 * cosLat;
  const ky = 110.574;

  const ax = a.lng * kx;
  const ay = a.lat * ky;
  const bx = b.lng * kx;
  const by = b.lat * ky;
  const px = p.lng * kx;
  const py = p.lat * ky;

  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  let t = ((px - ax) * vx + (py - ay) * vy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = ax + t * vx;
  const projY = ay + t * vy;
  return Math.hypot(px - projX, py - projY);
}

export function resolveGeoCenter(country: string, city: string, area?: string): GeoPreset {
  const cLower = (city || '').trim().toLowerCase();
  const aLower = (area || '').trim().toLowerCase();

  // Exact city + area match
  const exact = GEO_PRESETS.find(
    (p) =>
      p.city.toLowerCase() === cLower &&
      aLower &&
      (p.area.toLowerCase().includes(aLower) || aLower.includes(p.area.toLowerCase()))
  );
  if (exact) return exact;

  // City match
  const byCity = GEO_PRESETS.find((p) => p.city.toLowerCase() === cLower);
  if (byCity) {
    if (!aLower) return byCity;
    // Slight deterministic offset for custom neighborhood within the same city
    const hash = Array.from(aLower).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const latOffset = (((hash % 21) - 10) / 10) * 0.025;
    const lngOffset = ((((hash * 7) % 21) - 10) / 10) * 0.025;
    return {
      ...byCity,
      id: `custom-${cLower}-${aLower}`,
      area: area!.trim(),
      label: `${byCity.city} — ${area!.trim()}`,
      lat: Number((byCity.lat + latOffset).toFixed(5)),
      lng: Number((byCity.lng + lngOffset).toFixed(5)),
    };
  }

  // Country fallback
  const byCountry = GEO_PRESETS.find((p) => p.country.toLowerCase() === (country || '').toLowerCase());
  const fallback = byCountry || GEO_PRESETS[0];
  return {
    ...fallback,
    city: city?.trim() || fallback.city,
    area: area?.trim() || fallback.area,
    label: `${city?.trim() || fallback.city}${area?.trim() ? ` — ${area.trim()}` : ''}`,
  };
}

export function inferNearestPreset(point: LatLng): GeoPreset {
  let best = GEO_PRESETS[0];
  let bestDist = Infinity;
  for (const p of GEO_PRESETS) {
    const d = haversineKm(point, { lat: p.lat, lng: p.lng });
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

export function computeOpportunityScore(
  b: Business,
  meta: LeadMeta,
  weights: ScoringWeights
): { total: number; factors: Array<{ label: string; points: number; max: number; note: string }> } {
  const maxTotal =
    weights.noWebsite +
    weights.rating +
    weights.reviews +
    weights.socialPresence +
    weights.photos +
    weights.completeness;

  const websitePoints =
    meta.websiteStatus === 'NONE'
      ? weights.noWebsite
      : meta.websiteStatus === 'BROKEN' || meta.websiteStatus === 'UNDER_CONSTRUCTION'
      ? weights.brokenWebsite
      : meta.websiteStatus === 'OUTDATED'
      ? Math.round(weights.brokenWebsite * 0.7)
      : 0;

  const ratingPoints = b.rating >= 4.5 ? weights.rating : b.rating >= 4.0 ? Math.round(weights.rating * 0.75) : Math.round(weights.rating * 0.4);
  const reviewPoints = b.reviewCount >= 100 ? weights.reviews : b.reviewCount >= 40 ? Math.round(weights.reviews * 0.7) : Math.round(weights.reviews * 0.4);
  const socialPoints = meta.hasSocial ? Math.round(weights.socialPresence * 0.4) : weights.socialPresence;
  const photoPoints = meta.hasPhotos ? Math.round(weights.photos * 0.5) : weights.photos;
  const completenessPoints = b.phone && b.address ? weights.completeness : Math.round(weights.completeness * 0.5);

  const raw = websitePoints + ratingPoints + reviewPoints + socialPoints + photoPoints + completenessPoints;
  const total = maxTotal > 0 ? Math.min(100, Math.round((raw / maxTotal) * 100)) : b.opportunityScore;

  return {
    total,
    factors: [
      {
        label: 'Website',
        points: websitePoints,
        max: weights.noWebsite,
        note: b.hasWebsite && meta.websiteStatus !== 'NONE' ? 'Has Website' : 'No Website — highest priority',
      },
      { label: 'Google rating', points: ratingPoints, max: weights.rating, note: `${b.rating.toFixed(1)}★ rating` },
      { label: 'Review activity', points: reviewPoints, max: weights.reviews, note: `${b.reviewCount} reviews` },
      { label: 'Social presence', points: socialPoints, max: weights.socialPresence, note: meta.hasSocial ? 'Active social links' : 'Missing social profiles' },
      { label: 'Google photos', points: photoPoints, max: weights.photos, note: meta.hasPhotos ? 'Photos available' : 'Limited photos' },
      { label: 'Profile completeness', points: completenessPoints, max: weights.completeness, note: b.phone ? 'Contact details available' : 'Missing phone' },
    ],
  };
}

interface DiscoveryTemplate {
  suffix: string;
  cat: string;
  rating: number;
  reviews: number;
  ws: WebsiteStatus;
  social: boolean;
  photos: boolean;
  phoneSuffix: string;
  /** Default radial distance in KM from area center (0.4 km to 22 km) */
  baseDistKm: number;
  /** Bearing angle in degrees (0-360) */
  bearingDeg: number;
  vibe: string;
  services: string[];
}

const DISCOVERY_POOL: DiscoveryTemplate[] = [
  // Restaurants
  { suffix: 'Royal Karahi & Grill', cat: 'Restaurants', rating: 4.8, reviews: 248, ws: 'NONE', social: true, photos: true, phoneSuffix: '4129801', baseDistKm: 0.7, bearingDeg: 28, vibe: 'Family dining & smoky charcoal BBQ', services: ['Dine-in', 'Takeaway', 'Catering', 'WhatsApp Table Booking'] },
  { suffix: 'Saffron Courtyard Kitchen', cat: 'Restaurants', rating: 4.9, reviews: 342, ws: 'OUTDATED', social: true, photos: true, phoneSuffix: '4182290', baseDistKm: 1.9, bearingDeg: 112, vibe: 'Upscale contemporary fusion dining', services: ['Fine Dining', 'Private Events', 'Chef Tasting Menu', 'Online Reservations'] },
  { suffix: 'Spice Route Bistro', cat: 'Restaurants', rating: 4.6, reviews: 129, ws: 'NONE', social: false, photos: true, phoneSuffix: '4198702', baseDistKm: 3.6, bearingDeg: 215, vibe: 'Busy neighborhood dinner spot', services: ['Desi Cuisine', 'Family Platters', 'Home Delivery', 'Event Catering'] },
  { suffix: 'Ember & Flame Steakhouse', cat: 'Restaurants', rating: 4.7, reviews: 196, ws: 'BROKEN', social: true, photos: true, phoneSuffix: '4223104', baseDistKm: 6.4, bearingDeg: 305, vibe: 'Wood-fired steaks and gourmet burgers', services: ['Steakhouse Menu', 'VIP Booths', 'Weekend Brunch', 'Direct Orders'] },
  { suffix: 'Zaiqa Heritage Dining', cat: 'Restaurants', rating: 4.5, reviews: 95, ws: 'NONE', social: true, photos: false, phoneSuffix: '4287712', baseDistKm: 11.2, bearingDeg: 68, vibe: 'Traditional slow-cooked specialties', services: ['Traditional Menu', 'Group Bookings', 'Takeaway', 'WhatsApp Menu'] },

  // Cafes
  { suffix: 'Artisan Roast House', cat: 'Cafes', rating: 4.8, reviews: 184, ws: 'NONE', social: true, photos: true, phoneSuffix: '9045123', baseDistKm: 0.9, bearingDeg: 145, vibe: 'Specialty pour-over & coworking cafe', services: ['Specialty Coffee', 'Fresh Pastries', 'All-Day Breakfast', 'Loyalty Club'] },
  { suffix: 'Velvet Bean Espresso Bar', cat: 'Cafes', rating: 4.9, reviews: 267, ws: 'UNDER_CONSTRUCTION', social: true, photos: true, phoneSuffix: '9088432', baseDistKm: 2.5, bearingDeg: 260, vibe: 'Minimalist espresso bar & matcha lounge', services: ['Artisan Espresso', 'Matcha & Cold Brew', 'Dessert Bar', 'Pre-Order Pickup'] },
  { suffix: 'Copper Kettle Coffee Co.', cat: 'Cafes', rating: 4.5, reviews: 76, ws: 'NONE', social: false, photos: true, phoneSuffix: '9112054', baseDistKm: 5.2, bearingDeg: 35, vibe: 'Cozy neighborhood coffee & sandwiches', services: ['Fresh Brews', 'Artisan Sandwiches', 'Outdoor Patio', 'Event Coffee Cart'] },
  { suffix: 'Brew & Bloom Terrace', cat: 'Cafes', rating: 4.7, reviews: 145, ws: 'OUTDATED', social: true, photos: true, phoneSuffix: '9156601', baseDistKm: 9.4, bearingDeg: 192, vibe: 'Garden rooftop cafe popular with students', services: ['Rooftop Seating', 'Signature Shakes', 'Desserts', 'Table Reservations'] },

  // Dental Clinic
  { suffix: 'Apex Dental Studio', cat: 'Dental Clinic', rating: 4.9, reviews: 142, ws: 'NONE', social: false, photos: true, phoneSuffix: '7710293', baseDistKm: 1.1, bearingDeg: 75, vibe: 'Modern cosmetic & implant dentistry', services: ['Teeth Whitening', 'Dental Implants', 'Invisalign Aligners', 'Emergency Care'] },
  { suffix: 'Pearl Smile Orthodontics', cat: 'Dental Clinic', rating: 4.8, reviews: 118, ws: 'BROKEN', social: true, photos: true, phoneSuffix: '7745902', baseDistKm: 3.1, bearingDeg: 170, vibe: 'Family-friendly dental & braces clinic', services: ['Braces & Orthodontics', 'Root Canal', 'Pediatric Dental', 'Online Appointment'] },
  { suffix: 'Lumina Care Dental', cat: 'Dental Clinic', rating: 4.7, reviews: 88, ws: 'OUTDATED', social: false, photos: false, phoneSuffix: '7791120', baseDistKm: 7.5, bearingDeg: 290, vibe: 'High-trust specialist dental practice', services: ['Scaling & Polishing', 'Smile Makeover', 'Crowns & Veneers', 'Consultation'] },

  // Salon & Spa
  { suffix: 'Glow Aesthetics & Spa', cat: 'Salon & Spa', rating: 4.8, reviews: 215, ws: 'NONE', social: true, photos: true, phoneSuffix: '6123980', baseDistKm: 1.3, bearingDeg: 330, vibe: 'Luxury bridal studio & hydra-facial lounge', services: ['Bridal Packages', 'HydraFacial', 'Hair Styling', 'WhatsApp Slot Booking'] },
  { suffix: 'Velour Skin & Beauty Lounge', cat: 'Salon & Spa', rating: 4.9, reviews: 174, ws: 'BROKEN', social: true, photos: true, phoneSuffix: '6167241', baseDistKm: 2.8, bearingDeg: 52, vibe: 'Aesthetic dermatology & organic spa', services: ['Laser Skincare', 'Keratin Treatments', 'Aromatherapy Spa', 'Membership Plans'] },
  { suffix: 'Crown & Blade Grooming', cat: 'Salon & Spa', rating: 4.6, reviews: 98, ws: 'NONE', social: false, photos: true, phoneSuffix: '6199403', baseDistKm: 5.9, bearingDeg: 242, vibe: 'Executive men’s grooming & barbershop', services: ['Executive Haircut', 'Beard Styling', 'Facial Care', 'Online Booking'] },

  // Gym & Fitness
  { suffix: 'IronCore Fitness Club', cat: 'Gym & Fitness', rating: 4.7, reviews: 164, ws: 'UNDER_CONSTRUCTION', social: true, photos: true, phoneSuffix: '8894321', baseDistKm: 1.5, bearingDeg: 198, vibe: 'Strength training & personal coaching hub', services: ['Strength & Conditioning', 'Personal Training', 'Nutrition Plans', 'Free Trial Pass'] },
  { suffix: 'Pulse Athletic & Pilates', cat: 'Gym & Fitness', rating: 4.9, reviews: 132, ws: 'NONE', social: true, photos: true, phoneSuffix: '8823019', baseDistKm: 4.2, bearingDeg: 14, vibe: 'Boutique HIIT, Pilates & recovery studio', services: ['Reformer Pilates', 'HIIT Classes', 'Ladies-Only Hours', 'Class Schedule'] },
  { suffix: 'Titan Performance Arena', cat: 'Gym & Fitness', rating: 4.5, reviews: 79, ws: 'OUTDATED', social: false, photos: false, phoneSuffix: '8851290', baseDistKm: 8.6, bearingDeg: 128, vibe: '24/7 commercial gym & CrossFit zone', services: ['24/7 Gym Access', 'CrossFit Turf', 'Body Composition Scan', 'Monthly Packages'] },

  // Bakery
  { suffix: 'Cornerstone Artisan Bakery', cat: 'Bakery', rating: 4.9, reviews: 318, ws: 'NONE', social: true, photos: true, phoneSuffix: '5521094', baseDistKm: 0.6, bearingDeg: 280, vibe: 'Sourdough loaves, croissants & custom cakes', services: ['Custom Celebration Cakes', 'Sourdough Breads', 'Gift Hampers', 'Same-Day Delivery'] },
  { suffix: 'Golden Crumb Patisserie', cat: 'Bakery', rating: 4.7, reviews: 152, ws: 'OUTDATED', social: true, photos: true, phoneSuffix: '5568910', baseDistKm: 3.4, bearingDeg: 95, vibe: 'French pastries & wedding dessert tables', services: ['French Pastries', 'Wedding Cakes', 'Corporate Boxes', 'WhatsApp Pre-Order'] },

  // Real Estate
  { suffix: 'Summit Horizon Realty', cat: 'Real Estate', rating: 4.7, reviews: 112, ws: 'OUTDATED', social: true, photos: true, phoneSuffix: '3349012', baseDistKm: 2.1, bearingDeg: 162, vibe: 'Residential plots & luxury home advisory', services: ['Buy & Sell Homes', 'Commercial Plots', 'Rental Management', 'Site Visit Booking'] },
  { suffix: 'Prime Estate Consultants', cat: 'Real Estate', rating: 4.8, reviews: 84, ws: 'NONE', social: false, photos: true, phoneSuffix: '3391287', baseDistKm: 6.9, bearingDeg: 348, vibe: 'Verified society files & investment guidance', services: ['Property Valuation', 'Investment Advisory', 'DHA & Bahria Specialists', 'WhatsApp Listings'] },

  // Auto Repair
  { suffix: 'Precision Auto Detailing & Care', cat: 'Auto Repair', rating: 4.8, reviews: 168, ws: 'NONE', social: true, photos: true, phoneSuffix: '2219044', baseDistKm: 2.4, bearingDeg: 225, vibe: 'Ceramic coating, PPF & hybrid diagnostics', services: ['Ceramic Coating', 'PPF Installation', 'Computer Diagnostics', 'Periodic Service'] },
  { suffix: 'TurboFix Motors Workshop', cat: 'Auto Repair', rating: 4.6, reviews: 109, ws: 'BROKEN', social: false, photos: false, phoneSuffix: '2267183', baseDistKm: 7.8, bearingDeg: 42, vibe: 'Japanese & German car maintenance center', services: ['Engine Tuning', 'Brake & Suspension', 'AC Service', 'Pickup & Drop'] },

  // Retail Store
  { suffix: 'Noir & Thread Boutique', cat: 'Retail Store', rating: 4.8, reviews: 141, ws: 'NONE', social: true, photos: true, phoneSuffix: '1189023', baseDistKm: 1.7, bearingDeg: 312, vibe: 'Contemporary pret wear & seasonal collections', services: ['Ready-to-Wear', 'Custom Tailoring', 'Nationwide COD', 'WhatsApp Catalog'] },
  { suffix: 'Hearth & Home Living Store', cat: 'Retail Store', rating: 4.6, reviews: 92, ws: 'OUTDATED', social: true, photos: true, phoneSuffix: '1145670', baseDistKm: 4.9, bearingDeg: 138, vibe: 'Modern decor, lighting & minimalist furniture', services: ['Home Decor', 'Accent Furniture', 'Interior Styling', 'Online Catalog'] },

  // Law Firm
  { suffix: 'Aegis Legal & Tax Associates', cat: 'Law Firm', rating: 4.9, reviews: 74, ws: 'NONE', social: false, photos: true, phoneSuffix: '9912340', baseDistKm: 2.9, bearingDeg: 82, vibe: 'Corporate registration, IP & property law', services: ['Company Registration', 'Tax Filing', 'Property Documentation', 'Case Consultation'] },
  { suffix: 'Meridian Chambers Law', cat: 'Law Firm', rating: 4.7, reviews: 61, ws: 'OUTDATED', social: false, photos: false, phoneSuffix: '9956712', baseDistKm: 13.5, bearingDeg: 265, vibe: 'Civil litigation & commercial contracts', services: ['Commercial Contracts', 'Family & Civil Law', 'Legal Advisory', 'Book Consultation'] },
];

function offsetLatLng(origin: LatLng, distanceKm: number, bearingDeg: number): LatLng {
  const rad = (bearingDeg * Math.PI) / 180;
  const dLat = (distanceKm * Math.cos(rad)) / 110.574;
  const dLng = (distanceKm * Math.sin(rad)) / (111.32 * Math.cos((origin.lat * Math.PI) / 180));
  return {
    lat: Number((origin.lat + dLat).toFixed(6)),
    lng: Number((origin.lng + dLng).toFixed(6)),
  };
}

function formatPhone(countryCode: string, suffix: string): string {
  if (countryCode === 'UK') return `+44 20 ${suffix.slice(0, 4)} ${suffix.slice(4)}`;
  if (countryCode === 'US') return `+1 (512) ${suffix.slice(0, 3)}-${suffix.slice(3)}`;
  return `+92 300 ${suffix}`;
}

function buildBusinessFromTemplate(params: {
  tpl: DiscoveryTemplate;
  index: number;
  freelancerId: string;
  areaLabel: string;
  city: string;
  countryCode: string;
  overrideCategory?: string;
  coords: LatLng;
  distanceKm: number;
  discoveryMethod: LeadMeta['discoveryMethod'];
  aiReason?: string;
  weights: ScoringWeights;
}): { business: Business; meta: LeadMeta } {
  const {
    tpl,
    index,
    freelancerId,
    areaLabel,
    city,
    countryCode,
    overrideCategory,
    coords,
    distanceKm,
    discoveryMethod,
    aiReason,
    weights,
  } = params;

  const shortArea = areaLabel.split(',')[0].trim() || city;
  const name = `${shortArea} ${tpl.suffix}`;
  const id = uid('biz');
  const hasWebsite = tpl.ws !== 'NONE';
  const category = overrideCategory && overrideCategory !== 'All' ? overrideCategory : tpl.cat;
  const roundedDist = Number(distanceKm.toFixed(1));

  const business: Business = {
    id,
    name,
    category,
    location: `${areaLabel}, ${countryCode}`,
    city,
    country: countryCode,
    status: 'FOUND',
    rating: tpl.rating,
    reviewCount: tpl.reviews,
    hasWebsite,
    existingWebsiteUrl: hasWebsite ? `/demo/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}` : undefined,
    phone: formatPhone(countryCode, tpl.phoneSuffix),
    email: `hello@${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.example`,
    address: `Main Boulevard (${roundedDist} km), ${areaLabel}`,
    leadStream: tpl.ws === 'NONE' ? 'NO_WEBSITE' : 'WEBSITE_RESCUE',
    opportunityScore: 0,
    scoreBreakdown: {
      websiteScore: tpl.ws === 'NONE' ? 10 : 40,
      onlinePresenceScore: tpl.social ? 85 : 55,
      contactConfidence: 90,
      buyingPotential: 88,
      rationale:
        aiReason ||
        (tpl.ws === 'NONE'
          ? `High-potential local lead (${roundedDist} km away) with ${tpl.rating}★ rating, ${tpl.reviews} reviews, and no website.`
          : `Located ${roundedDist} km away with ${tpl.rating}★ rating; existing website detected as ${tpl.ws}.`),
      recommendedImprovements: [
        'Mobile-first bespoke website',
        'Click-to-WhatsApp enquiry / booking',
        'Structured local SEO & Google Maps integration',
      ],
    },
    research: {
      description: `${tpl.vibe} serving ${areaLabel} with strong customer engagement (${roundedDist} km from target zone).`,
      services: tpl.services,
      priceRange: countryCode === 'PK' ? 'PKR 1,500 – 8,000' : countryCode === 'UK' ? '£25 – £140' : '$30 – $150',
      customerVibe: tpl.vibe,
      visualPalette: ['#1E1B18', '#F6F3EE', index % 2 === 0 ? '#E07A5F' : '#C58940'],
      hours: 'Open Daily · 10:00 AM – 10:00 PM',
      topReviews: ['Great service and responsive staff. Would love to book online!'],
    },
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const meta: LeadMeta = {
    freelancerId,
    websiteStatus: tpl.ws,
    hasSocial: tpl.social,
    hasPhotos: tpl.photos,
    saved: false,
    searchArea: areaLabel,
    lat: coords.lat,
    lng: coords.lng,
    distanceKm: roundedDist,
    discoveryMethod,
    aiReason,
  };

  business.opportunityScore = computeOpportunityScore(business, meta, weights).total;
  return { business, meta };
}

function selectTemplatesForCategory(category: string): DiscoveryTemplate[] {
  if (!category || category === 'All') return DISCOVERY_POOL;
  const catLower = category.toLowerCase();
  const exact = DISCOVERY_POOL.filter((t) => t.cat.toLowerCase() === catLower);
  if (exact.length > 0) return exact;
  const fuzzy = DISCOVERY_POOL.filter(
    (t) => t.cat.toLowerCase().includes(catLower) || catLower.includes(t.cat.toLowerCase().split(' ')[0])
  );
  return fuzzy.length > 0 ? fuzzy : DISCOVERY_POOL.slice(0, 6);
}

function upsertAndEnrich(
  freelancerId: string,
  candidates: Array<{ business: Business; meta: LeadMeta }>
): EnrichedLead[] {
  const db = getDb();
  const toInsertBiz: Business[] = [];
  const toInsertMeta: Record<string, LeadMeta> = {};
  const resultIds: string[] = [];

  for (const { business, meta } of candidates) {
    const existing = db.businesses.find(
      (b) =>
        b.name.toLowerCase() === business.name.toLowerCase() &&
        (db.leadMeta[b.id]?.freelancerId ?? 'fp-1') === freelancerId
    );
    if (existing) {
      // Update distance/coordinates/discovery info on existing match so map/radius stays accurate
      updateDb((draft) => {
        if (draft.leadMeta[existing.id]) {
          draft.leadMeta[existing.id] = {
            ...draft.leadMeta[existing.id],
            lat: meta.lat,
            lng: meta.lng,
            distanceKm: meta.distanceKm,
            discoveryMethod: meta.discoveryMethod,
            aiReason: meta.aiReason || draft.leadMeta[existing.id].aiReason,
          };
        }
      });
      resultIds.push(existing.id);
    } else {
      toInsertBiz.push(business);
      toInsertMeta[business.id] = meta;
      resultIds.push(business.id);
    }
  }

  if (toInsertBiz.length > 0) {
    updateDb((draft) => {
      draft.businesses.unshift(...toInsertBiz);
      Object.assign(draft.leadMeta, toInsertMeta);
    });
  }

  const all = leadService.listForFreelancer(freelancerId);
  const byId = new Map(all.map((l) => [l.business.id, l]));
  return resultIds.map((id) => byId.get(id)).filter(Boolean) as EnrichedLead[];
}

export function parseAiLeadPrompt(prompt: string, prev?: AiParsedIntent): AiParsedIntent {
  const lower = prompt.toLowerCase();
  const isUrduStyle = /\b(karo|dikhao|dhondo|mujhe|bina|sirf|chahiye|mein|wale|wali|k|sy|ka|ki|hai|hain|best|top)\b/i.test(lower) &&
    /\b(karo|dikhao|dhondo|mujhe|bina|sirf|chahiye|mein|wale|wali|sy)\b/i.test(lower);

  // Detect city/area
  let country = prev?.country || 'Pakistan';
  let city = prev?.city || 'Lahore';
  let area = prev?.area || 'DHA';

  const locationChecks: Array<{ regex: RegExp; country: string; city: string; area: string }> = [
    { regex: /\bdha\b.*\bkarachi\b|\bkarachi\b.*\bdha\b/, country: 'Pakistan', city: 'Karachi', area: 'DHA' },
    { regex: /\bclifton\b/, country: 'Pakistan', city: 'Karachi', area: 'Clifton' },
    { regex: /\bpechs\b/, country: 'Pakistan', city: 'Karachi', area: 'PECHS' },
    { regex: /\bkarachi\b/, country: 'Pakistan', city: 'Karachi', area: 'Clifton' },
    { regex: /\bgulberg\b/, country: 'Pakistan', city: 'Lahore', area: 'Gulberg' },
    { regex: /\bjohar\s*town\b/, country: 'Pakistan', city: 'Lahore', area: 'Johar Town' },
    { regex: /\bmodel\s*town\b/, country: 'Pakistan', city: 'Lahore', area: 'Model Town' },
    { regex: /\bbahria\b.*\brawalpindi\b|\brawalpindi\b.*\bbahria\b/, country: 'Pakistan', city: 'Rawalpindi', area: 'Bahria Town' },
    { regex: /\bbahria\b/, country: 'Pakistan', city: 'Lahore', area: 'Bahria Town' },
    { regex: /\bdha\b/, country: 'Pakistan', city: 'Lahore', area: 'DHA' },
    { regex: /\blahore\b/, country: 'Pakistan', city: 'Lahore', area: 'DHA' },
    { regex: /\bf-?7\b/, country: 'Pakistan', city: 'Islamabad', area: 'F-7' },
    { regex: /\bf-?6\b/, country: 'Pakistan', city: 'Islamabad', area: 'F-6' },
    { regex: /\bf-?10\b/, country: 'Pakistan', city: 'Islamabad', area: 'F-10' },
    { regex: /\bblue\s*area\b/, country: 'Pakistan', city: 'Islamabad', area: 'Blue Area' },
    { regex: /\bislamabad\b|\bisb\b/, country: 'Pakistan', city: 'Islamabad', area: 'F-7' },
    { regex: /\bsaddar\b/, country: 'Pakistan', city: 'Rawalpindi', area: 'Saddar' },
    { regex: /\brawalpindi\b|\bpindi\b/, country: 'Pakistan', city: 'Rawalpindi', area: 'Saddar' },
    { regex: /\bpeshawar\b|\bhayatabad\b/, country: 'Pakistan', city: 'Peshawar', area: 'Hayatabad' },
    { regex: /\blondon\b|\bsoho\b/, country: 'United Kingdom', city: 'London', area: 'Soho' },
    { regex: /\bmanchester\b/, country: 'United Kingdom', city: 'Manchester', area: 'Northern Quarter' },
    { regex: /\baustin\b/, country: 'United States', city: 'Austin', area: 'Downtown' },
    { regex: /\blas\s*vegas\b|\bvegas\b/, country: 'United States', city: 'Las Vegas', area: 'Arts District' },
  ];

  for (const loc of locationChecks) {
    if (loc.regex.test(lower)) {
      country = loc.country;
      city = loc.city;
      area = loc.area;
      break;
    }
  }

  // Detect category
  let category = prev?.category || 'All';
  const catChecks: Array<{ regex: RegExp; cat: string }> = [
    { regex: /\brestaurant|food|karahi|bbq|steak|dining|eatery|hotel/, cat: 'Restaurants' },
    { regex: /\bcafe|café|coffee|espresso|tea|matcha/, cat: 'Cafes' },
    { regex: /\bdental|dentist|orthodont|clinic|doctor|medical/, cat: 'Dental Clinic' },
    { regex: /\bsalon|spa|beauty|aesthetic|parlour|parlor|barber|grooming/, cat: 'Salon & Spa' },
    { regex: /\bgym|fitness|pilates|crossfit|workout|club/, cat: 'Gym & Fitness' },
    { regex: /\bbakery|cake|pastry|patisserie|sourdough|sweet/, cat: 'Bakery' },
    { regex: /\breal\s*estate|property|realty|housing|plot/, cat: 'Real Estate' },
    { regex: /\bauto|car|motor|mechanic|detailing|workshop|garage/, cat: 'Auto Repair' },
    { regex: /\bretail|boutique|shop|store|clothing|fashion|furniture/, cat: 'Retail Store' },
    { regex: /\blaw|lawyer|attorney|legal|tax\s*consultant/, cat: 'Law Firm' },
    { regex: /\ball\s+categor|any\s+business|har\s+type|sab\s+business/, cat: 'All' },
  ];
  for (const c of catChecks) {
    if (c.regex.test(lower)) {
      category = c.cat;
      break;
    }
  }

  // Detect radius in KM
  let radiusKm = prev?.radiusKm ?? 10;
  const kmMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:km|kilometer|kilometre)/);
  if (kmMatch) {
    radiusKm = Math.max(0.5, Math.min(50, parseFloat(kmMatch[1])));
  }

  // Detect Top N
  let topN = prev?.topN ?? 5;
  const topMatch = lower.match(/\b(?:top|best|first|sirf|only|show)\s*(\d{1,2})\b/);
  if (topMatch) {
    topN = Math.max(1, Math.min(12, parseInt(topMatch[1], 10)));
  }

  // Detect website status filter
  let websiteFilter: AiParsedIntent['websiteFilter'] = prev?.websiteFilter ?? 'ANY';
  if (/\bno\s*website|without\s*(?:a\s*)?website|missing\s*website|bina\s*website|baghair\s*website|website\s*nahi/.test(lower)) {
    websiteFilter = 'NO_WEBSITE';
  } else if (/\bbroken|outdated|old\s*site|redesign|under\s*construction|kharab|purani/.test(lower)) {
    websiteFilter = 'BROKEN_OR_OUTDATED';
  } else if (/\bneed(?:s|ing)?\s*(?:a\s*)?(?:new\s*|modern\s*)?website/.test(lower)) {
    websiteFilter = 'NEEDS_WEBSITE';
  } else if (/\ball\s*website|any\s*website/.test(lower)) {
    websiteFilter = 'ANY';
  }

  // Detect min rating / min reviews
  let minRating = prev?.minRating;
  const ratingMatch = lower.match(/(\d(?:\.\d)?)\s*\+?\s*(?:star|★|rating)/);
  if (ratingMatch) minRating = parseFloat(ratingMatch[1]);

  let minReviews = prev?.minReviews;
  const revMatch = lower.match(/(\d{2,4})\s*\+?\s*review/);
  if (revMatch) minReviews = parseInt(revMatch[1], 10);

  // Detect sort preference
  let sortBy: AiParsedIntent['sortBy'] = prev?.sortBy ?? 'score';
  if (/\bhighest\s*rated|top\s*rated|best\s*rating/.test(lower)) sortBy = 'rating';
  else if (/\bmost\s*review|popular|busy/.test(lower)) sortBy = 'reviews';
  else if (/\bnearest|closest|qareeb|nazdeek/.test(lower)) sortBy = 'distance';
  else if (/\bopportunity|high\s*value|best\s*lead|top/.test(lower)) sortBy = 'score';

  const saveAll = /\bsave\s*(all|them|these|kar\s*do|kr\s*do)|sab\s*(ko\s*)?save/.test(lower);

  return {
    country,
    city,
    area,
    category,
    radiusKm,
    topN,
    websiteFilter,
    minRating,
    minReviews,
    sortBy,
    saveAll,
    isUrduStyle,
  };
}

export const leadService = {
  listForFreelancer(freelancerId: string): EnrichedLead[] {
    const db = getDb();
    return db.businesses
      .filter((b) => (db.leadMeta[b.id]?.freelancerId ?? 'fp-1') === freelancerId)
      .map((b) => {
        const meta: LeadMeta = db.leadMeta[b.id] ?? {
          freelancerId,
          websiteStatus: b.hasWebsite ? 'WORKING' : 'NONE',
          hasSocial: true,
          hasPhotos: true,
          saved: true,
        };
        const { total } = computeOpportunityScore(b, meta, db.scoringWeights);
        return { business: b, meta, computedScore: total };
      });
  },

  listSaved(freelancerId: string): EnrichedLead[] {
    return this.listForFreelancer(freelancerId).filter((l) => l.meta.saved);
  },

  getById(businessId: string): EnrichedLead | null {
    const db = getDb();
    const b = db.businesses.find((x) => x.id === businessId);
    if (!b) return null;
    const meta: LeadMeta = db.leadMeta[b.id] ?? {
      freelancerId: 'fp-1',
      websiteStatus: b.hasWebsite ? 'WORKING' : 'NONE',
      hasSocial: true,
      hasPhotos: true,
      saved: true,
    };
    return { business: b, meta, computedScore: computeOpportunityScore(b, meta, db.scoringWeights).total };
  },

  /** Filter + KM Radius Search */
  async searchBusinesses(
    freelancerId: string,
    filters: DiscoveryFilters
  ): Promise<{ leads: EnrichedLead[]; center: LatLng; radiusKm: number }> {
    return withDelay(() => {
      const db = getDb();
      const radiusKm = filters.radiusKm && filters.radiusKm > 0 ? filters.radiusKm : 5;
      const preset = resolveGeoCenter(filters.country, filters.city, filters.area);
      const center: LatLng = { lat: preset.lat, lng: preset.lng };
      const areaLabel = filters.area ? `${filters.area}, ${filters.city}` : filters.city || preset.city;
      const countryCode = /pak/i.test(filters.country) ? 'PK' : filters.country === 'United Kingdom' ? 'UK' : 'US';

      const pool = selectTemplatesForCategory(filters.category);
      // Scale/select items that genuinely fall inside the chosen KM range
      const candidates: Array<{ business: Business; meta: LeadMeta }> = [];

      pool.forEach((tpl, i) => {
        // Use natural distance; if radius is tight, ensure close businesses exist while strictly respecting <= radiusKm
        let distKm = tpl.baseDistKm;
        if (distKm > radiusKm) {
          // Only include a deterministic subset if the category has very few naturally close items
          if (i < 2 && radiusKm >= 0.5) {
            distKm = Number((radiusKm * (0.35 + i * 0.35)).toFixed(2));
          } else {
            return;
          }
        }
        const coords = offsetLatLng(center, distKm, tpl.bearingDeg);
        const exactDist = haversineKm(center, coords);
        if (exactDist > radiusKm + 0.05) return;

        candidates.push(
          buildBusinessFromTemplate({
            tpl,
            index: i,
            freelancerId,
            areaLabel,
            city: filters.city || preset.city,
            countryCode,
            overrideCategory: filters.category,
            coords,
            distanceKm: exactDist,
            discoveryMethod: 'FILTER',
            weights: db.scoringWeights,
          })
        );
      });

      const leads = upsertAndEnrich(freelancerId, candidates).filter(
        (l) => !filters.stream || l.business.leadStream === filters.stream
      );
      return { leads, center, radiusKm };
    }, 380);
  },

  /** Interactive Map — Radius Circle Search */
  async searchByMapRadius(
    freelancerId: string,
    filters: MapRadiusFilters
  ): Promise<{ leads: EnrichedLead[]; center: LatLng; radiusKm: number; areaLabel: string }> {
    return withDelay(() => {
      const db = getDb();
      const nearest = inferNearestPreset(filters.center);
      const areaLabel = filters.areaLabel || `${nearest.area}, ${nearest.city}`;
      const country = filters.country || nearest.country;
      const city = filters.city || nearest.city;
      const countryCode = /pak/i.test(country) ? 'PK' : country === 'United Kingdom' ? 'UK' : 'US';

      const pool = selectTemplatesForCategory(filters.category);
      const candidates: Array<{ business: Business; meta: LeadMeta }> = [];

      pool.forEach((tpl, i) => {
        // Place businesses naturally within the radius circle, filtering out those beyond radiusKm
        let distKm = tpl.baseDistKm;
        if (distKm > filters.radiusKm) {
          if (i < 3) {
            distKm = Number((filters.radiusKm * (0.22 + i * 0.28)).toFixed(2));
          } else {
            return;
          }
        }
        const coords = offsetLatLng(filters.center, distKm, (tpl.bearingDeg + i * 19) % 360);
        const exactDist = haversineKm(filters.center, coords);
        if (exactDist > filters.radiusKm + 0.05) return;

        candidates.push(
          buildBusinessFromTemplate({
            tpl,
            index: i,
            freelancerId,
            areaLabel,
            city,
            countryCode,
            overrideCategory: filters.category,
            coords,
            distanceKm: exactDist,
            discoveryMethod: 'MAP_RADIUS',
            weights: db.scoringWeights,
          })
        );
      });

      const leads = upsertAndEnrich(freelancerId, candidates);
      return { leads, center: filters.center, radiusKm: filters.radiusKm, areaLabel };
    }, 400);
  },

  /** Interactive Map — 2-Point Corridor / Area Box Search (Point A -> Point B) */
  async searchByMapTwoPoints(
    freelancerId: string,
    filters: MapTwoPointFilters
  ): Promise<{ leads: EnrichedLead[]; spanKm: number; areaLabel: string }> {
    return withDelay(() => {
      const db = getDb();
      const { pointA, pointB, mode, corridorKm } = filters;
      const midPoint: LatLng = {
        lat: (pointA.lat + pointB.lat) / 2,
        lng: (pointA.lng + pointB.lng) / 2,
      };
      const nearestA = inferNearestPreset(pointA);
      const nearestB = inferNearestPreset(pointB);
      const areaLabel =
        filters.areaLabel ||
        (nearestA.area === nearestB.area
          ? `${nearestA.area} Zone, ${nearestA.city}`
          : `${nearestA.area} to ${nearestB.area}, ${nearestA.city}`);
      const country = filters.country || nearestA.country;
      const city = filters.city || nearestA.city;
      const countryCode = /pak/i.test(country) ? 'PK' : country === 'United Kingdom' ? 'UK' : 'US';
      const spanKm = Number(haversineKm(pointA, pointB).toFixed(2));

      const minLat = Math.min(pointA.lat, pointB.lat);
      const maxLat = Math.max(pointA.lat, pointB.lat);
      const minLng = Math.min(pointA.lng, pointB.lng);
      const maxLng = Math.max(pointA.lng, pointB.lng);

      const pool = selectTemplatesForCategory(filters.category);
      const maxResults = Math.min(pool.length, Math.max(4, Math.min(12, Math.ceil(spanKm * 1.5) + 3)));
      const candidates: Array<{ business: Business; meta: LeadMeta }> = [];

      pool.slice(0, maxResults).forEach((tpl, i) => {
        let coords: LatLng;
        if (mode === 'BOX' && Math.abs(maxLat - minLat) > 0.0005 && Math.abs(maxLng - minLng) > 0.0005) {
          // Deterministic scatter inside the A-B bounding box
          const u = ((i * 37 + 17) % 80 + 10) / 100; // 0.10..0.90
          const v = ((i * 53 + 29) % 80 + 10) / 100;
          coords = {
            lat: Number((minLat + u * (maxLat - minLat)).toFixed(6)),
            lng: Number((minLng + v * (maxLng - minLng)).toFixed(6)),
          };
        } else {
          // Deterministic placement along the corridor between Point A and Point B
          const t = (i + 0.5) / maxResults;
          const baseLat = pointA.lat + t * (pointB.lat - pointA.lat);
          const baseLng = pointA.lng + t * (pointB.lng - pointA.lng);
          const side = i % 2 === 0 ? 1 : -1;
          const lateralKm = Math.min(corridorKm * 0.72, 0.2 + ((i * 0.31) % Math.max(0.4, corridorKm * 0.65)));
          // Perpendicular bearing
          const segAngle = (Math.atan2(pointB.lng - pointA.lng, pointB.lat - pointA.lat) * 180) / Math.PI;
          coords = offsetLatLng({ lat: baseLat, lng: baseLng }, lateralKm, segAngle + side * 90);
        }

        // Verify point is genuinely in region
        const distFromA = haversineKm(pointA, coords);
        const distFromLine = distanceToSegmentKm(coords, pointA, pointB);
        if (mode === 'CORRIDOR' && distFromLine > corridorKm + 0.15) return;

        candidates.push(
          buildBusinessFromTemplate({
            tpl,
            index: i,
            freelancerId,
            areaLabel,
            city,
            countryCode,
            overrideCategory: filters.category,
            coords,
            distanceKm: mode === 'CORRIDOR' ? distFromA : haversineKm(midPoint, coords),
            discoveryMethod: 'MAP_TWO_POINT',
            aiReason:
              mode === 'CORRIDOR'
                ? `Located ${distFromA.toFixed(1)} km from Point A along the ${spanKm} km corridor.`
                : `Located inside your selected A ↔ B area box (${spanKm} km diagonal).`,
            weights: db.scoringWeights,
          })
        );
      });

      const leads = upsertAndEnrich(freelancerId, candidates);
      return { leads, spanKm, areaLabel };
    }, 420);
  },

  /** Conversational AI Lead Finder */
  async aiDiscoverBusinesses(
    freelancerId: string,
    prompt: string,
    prevIntent?: AiParsedIntent,
    lastLeadIds?: string[]
  ): Promise<AiDiscoveryResult> {
    const parsed = parseAiLeadPrompt(prompt, prevIntent);

    // Handle quick "save all" command in chat
    if (parsed.saveAll && lastLeadIds && lastLeadIds.length > 0) {
      await this.saveSelectedLeads(lastLeadIds);
      const savedLeads = lastLeadIds
        .map((id) => this.getById(id))
        .filter(Boolean) as EnrichedLead[];
      return {
        reply: parsed.isUrduStyle
          ? `Done! Maine pichlay ${savedLeads.length} top businesses ko aapke **My Leads** list mein save kar diya hai. Ab aap unke liye Demo Studio ya Outreach start kar sakte hain.`
          : `Done! I've saved all ${savedLeads.length} recommended businesses to your **My Leads** list so you can jump straight into Demo Studio or Outreach.`,
        intent: parsed,
        leads: savedLeads,
        savedCount: savedLeads.length,
        followUpSuggestions: [
          `Find ${parsed.category === 'Restaurants' ? 'Cafes' : 'Restaurants'} in ${parsed.city} within 5 km`,
          'Show top dental clinics with broken websites',
          'Find salons & spas in Gulberg Lahore',
        ],
      };
    }

    const db = getDb();
    const preset = resolveGeoCenter(parsed.country, parsed.city, parsed.area);
    const center: LatLng = { lat: preset.lat, lng: preset.lng };
    const areaLabel = parsed.area ? `${parsed.area}, ${parsed.city}` : parsed.city;
    const countryCode = /pak/i.test(parsed.country) ? 'PK' : parsed.country === 'United Kingdom' ? 'UK' : 'US';

    let pool = selectTemplatesForCategory(parsed.category);

    // Apply website filter
    if (parsed.websiteFilter === 'NO_WEBSITE') {
      const filtered = pool.filter((t) => t.ws === 'NONE');
      if (filtered.length > 0) pool = filtered;
    } else if (parsed.websiteFilter === 'BROKEN_OR_OUTDATED') {
      const filtered = pool.filter((t) => t.ws === 'BROKEN' || t.ws === 'OUTDATED' || t.ws === 'UNDER_CONSTRUCTION');
      if (filtered.length > 0) pool = filtered;
    } else if (parsed.websiteFilter === 'NEEDS_WEBSITE') {
      const filtered = pool.filter((t) => t.ws !== 'WORKING');
      if (filtered.length > 0) pool = filtered;
    }

    if (parsed.minRating) {
      const filtered = pool.filter((t) => t.rating >= parsed.minRating!);
      if (filtered.length > 0) pool = filtered;
    }
    if (parsed.minReviews) {
      const filtered = pool.filter((t) => t.reviews >= parsed.minReviews!);
      if (filtered.length > 0) pool = filtered;
    }

    const candidates: Array<{ business: Business; meta: LeadMeta }> = [];
    pool.forEach((tpl, i) => {
      let distKm = tpl.baseDistKm;
      if (distKm > parsed.radiusKm) {
        if (i < parsed.topN) {
          distKm = Number((parsed.radiusKm * (0.2 + (i / Math.max(1, parsed.topN)) * 0.72)).toFixed(2));
        } else {
          return;
        }
      }
      const coords = offsetLatLng(center, distKm, tpl.bearingDeg);
      const exactDist = haversineKm(center, coords);

      const wsReason =
        tpl.ws === 'NONE'
          ? 'No website yet (highest conversion chance)'
          : tpl.ws === 'BROKEN'
          ? 'Existing website is broken — strong redesign pitch'
          : tpl.ws === 'UNDER_CONSTRUCTION'
          ? 'Site stuck under construction — ready for fast delivery'
          : 'Outdated web presence — easy upgrade opportunity';

      const aiReason = `${tpl.rating.toFixed(1)}★ (${tpl.reviews} reviews) · ${exactDist.toFixed(1)} km away · ${wsReason}.`;

      candidates.push(
        buildBusinessFromTemplate({
          tpl,
          index: i,
          freelancerId,
          areaLabel,
          city: parsed.city,
          countryCode,
          overrideCategory: parsed.category === 'All' ? undefined : parsed.category,
          coords,
          distanceKm: exactDist,
          discoveryMethod: 'AI_CHAT',
          aiReason,
          weights: db.scoringWeights,
        })
      );
    });

    let enriched = upsertAndEnrich(freelancerId, candidates);

    // Sort according to user request
    enriched = [...enriched].sort((a, b) => {
      if (parsed.sortBy === 'rating') return b.business.rating - a.business.rating || b.business.reviewCount - a.business.reviewCount;
      if (parsed.sortBy === 'reviews') return b.business.reviewCount - a.business.reviewCount;
      if (parsed.sortBy === 'distance') return (a.meta.distanceKm ?? 99) - (b.meta.distanceKm ?? 99);
      return b.computedScore - a.computedScore || b.business.rating - a.business.rating;
    });

    const topLeads = enriched.slice(0, parsed.topN);

    // Try backend AI summarizer (uses Gemini if configured, graceful fallback otherwise)
    let aiReply = '';
    try {
      const resp = await fetch('/api/ai/discover-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          intent: parsed,
          leads: topLeads.map((l) => ({
            name: l.business.name,
            category: l.business.category,
            rating: l.business.rating,
            reviews: l.business.reviewCount,
            websiteStatus: l.meta.websiteStatus,
            score: l.computedScore,
            distanceKm: l.meta.distanceKm,
          })),
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.success && data?.reply) {
          aiReply = data.reply;
        }
      }
    } catch {
      // Fallback below
    }

    if (!aiReply) {
      const filterDesc =
        parsed.websiteFilter === 'NO_WEBSITE'
          ? 'without a website'
          : parsed.websiteFilter === 'BROKEN_OR_OUTDATED'
          ? 'with broken/outdated websites'
          : 'with high digital opportunity';
      const catLabel = parsed.category === 'All' ? 'businesses' : parsed.category.toLowerCase();

      if (parsed.isUrduStyle) {
        aiReply = `Maine **${areaLabel}** ke **${parsed.radiusKm} km** range mein top **${topLeads.length} ${catLabel}** (${filterDesc}) find aur rank kar diye hain. Sabse strong match **${topLeads[0]?.business.name || 'top lead'}** hai (Score: ${topLeads[0]?.computedScore ?? 90}/100, ${topLeads[0]?.business.rating.toFixed(1) ?? '4.8'}★). Kisi bhi business card par click karein uski Google photos, details, aur Demo builder open karne ke liye.`;
      } else {
        aiReply = `I found and ranked the top **${topLeads.length} ${catLabel}** in **${areaLabel}** within **${parsed.radiusKm} km** (${filterDesc}). Your strongest opportunity is **${topLeads[0]?.business.name || 'top lead'}** with a **${topLeads[0]?.computedScore ?? 90}/100** score and **${topLeads[0]?.business.rating.toFixed(1) ?? '4.8'}★** rating. Click any business card to inspect its Google photos, details, and build a demo.`;
      }
    }

    const followUpSuggestions: string[] = [];
    if (parsed.websiteFilter !== 'NO_WEBSITE') {
      followUpSuggestions.push(parsed.isUrduStyle ? 'Sirf bina website wale dikhao' : 'Filter to no-website only');
    }
    if (parsed.radiusKm > 3) {
      followUpSuggestions.push(parsed.isUrduStyle ? 'Range 3 km kar do' : 'Narrow range to 3 km');
    } else {
      followUpSuggestions.push(parsed.isUrduStyle ? 'Range 10 km tak barhao' : 'Expand radius to 10 km');
    }
    if (parsed.topN !== 3) {
      followUpSuggestions.push(parsed.isUrduStyle ? 'Sirf top 3 dikhao' : 'Show top 3 only');
    }
    followUpSuggestions.push(parsed.isUrduStyle ? 'Top rated businesses dikhao' : 'Sort by highest rated');

    return {
      reply: aiReply,
      intent: parsed,
      leads: topLeads,
      followUpSuggestions: followUpSuggestions.slice(0, 4),
    };
  },

  async saveSelectedLeads(businessIds: string[]): Promise<number> {
    return withDelay(() => {
      updateDb((draft) => {
        businessIds.forEach((id) => {
          if (draft.leadMeta[id]) draft.leadMeta[id].saved = true;
          const b = draft.businesses.find((x) => x.id === id);
          if (b && b.status === 'FOUND') {
            b.status = 'GATHERED';
            b.updatedAt = nowIso();
          }
        });
      });
      return businessIds.length;
    }, 200);
  },

  async updateStatus(businessId: string, status: BusinessStatus): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        const b = draft.businesses.find((x) => x.id === businessId);
        if (b) {
          b.status = status;
          b.updatedAt = nowIso();
        }
        if (draft.leadMeta[businessId]) draft.leadMeta[businessId].saved = true;
      });
    }, 150);
  },

  async bulkUpdateStatus(businessIds: string[], status: BusinessStatus): Promise<void> {
    return withDelay(() => {
      updateDb((draft) => {
        businessIds.forEach((id) => {
          const b = draft.businesses.find((x) => x.id === id);
          if (b) {
            b.status = status;
            b.updatedAt = nowIso();
          }
        });
      });
    }, 200);
  },

  updateNotes(businessId: string, notes: string) {
    updateDb((draft) => {
      const b = draft.businesses.find((x) => x.id === businessId);
      if (b) {
        b.notes = notes;
        b.updatedAt = nowIso();
      }
    });
  },

  unsaveLead(businessId: string) {
    updateDb((draft) => {
      if (draft.leadMeta[businessId]) {
        draft.leadMeta[businessId].saved = false;
      }
    });
  },
};
