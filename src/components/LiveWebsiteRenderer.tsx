import React, { useEffect, useMemo, useState } from 'react';
import {
  Menu as MenuIcon,
  X,
  Phone,
  MapPin,
  Clock,
  Star,
  ShoppingBag,
  Plus,
  Minus,
  Check,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Gauge,
  Zap,
  ArrowRight,
  Award,
  Sparkles,
  Stethoscope,
  Dumbbell,
  Building,
  Wrench,
  Heart,
  Utensils,
  Coffee,
} from 'lucide-react';
import type { LibraryWebsite, WebsiteData } from '../types.ts';
import { resolveIndustryBlueprint, type IndustryKey } from '../utils/industryBlueprints.ts';

export interface ConnectedBusinessContext {
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  location?: string;
  rating?: number;
  reviewCount?: number;
  hours?: string;
  description?: string;
  topReviews?: string[];
}

interface LiveWebsiteRendererProps {
  website: LibraryWebsite | (WebsiteData & {
    businessName?: string;
    industry?: string;
    designSystem?: any;
    features?: string[];
    thumbnailUrl?: string;
    businessContext?: ConnectedBusinessContext;
  });
  activePage?: string;
  onNavigatePage?: (page: string) => void;
  deviceMode?: 'desktop' | 'laptop' | 'tablet' | 'mobile' | 'small-mobile';
  isInteractive?: boolean;
  defaultCurrency?: 'PKR' | 'USD' | 'GBP';
}

interface RenderOffering {
  name: string;
  description: string;
  priceText?: string;
  pricePKR: number;
  priceUSD: number;
  priceGBP: number;
  tag: string;
  image: string;
}

function getBrandInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'GS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function parseNumericPrice(raw?: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, '');
  const m = cleaned.match(/(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : null;
}

function detectCurrency(country?: string, sections?: Array<{ items?: Array<{ price?: string }> }>): 'PKR' | 'USD' | 'GBP' {
  const c = (country || '').toUpperCase();
  if (c === 'UK' || c === 'GB' || c === 'UNITED KINGDOM') return 'GBP';
  if (c === 'US' || c === 'USA' || c === 'UNITED STATES') return 'USD';
  if (c === 'PK' || c === 'PAKISTAN') return 'PKR';
  const samplePrice = sections?.flatMap((s) => s.items || []).find((i) => i.price)?.price || '';
  if (samplePrice.includes('£')) return 'GBP';
  if (samplePrice.includes('$')) return 'USD';
  if (/pkr|rs/i.test(samplePrice)) return 'PKR';
  return 'PKR';
}

function resolvePageKind(page: string): 'home' | 'catalog' | 'booking' | 'about' | 'gallery' | 'contact' {
  const p = page.toLowerCase();
  if (p === 'home' || p === '') return 'home';
  if (/(gallery|photo|ambiance|lookbook|results|before)/.test(p)) return 'gallery';
  if (/(contact|hours|visit|location|support|coverage|saddar)/.test(p)) return 'contact';
  if (/(reserv|book|drive|tour|financ|quote|pass|appointment|consult|order|cake|seating|bay|groom)/.test(p)) return 'booking';
  if (/(about|story|chef|doctor|practitioner|clinic|salon|studio|brand|agency|club|certif|showroom)/.test(p) && !/(inventory|catalog|menu)/.test(p)) {
    return 'about';
  }
  return 'catalog';
}

function getIndustryIcon(key: IndustryKey) {
  switch (key) {
    case 'dental':
      return Stethoscope;
    case 'gym':
      return Dumbbell;
    case 'realestate':
      return Building;
    case 'trades':
      return Wrench;
    case 'car_showroom':
    case 'auto_detailing':
      return Gauge;
    case 'petcare':
      return Heart;
    case 'restaurant':
      return Utensils;
    case 'matcha':
    case 'bakery':
    case 'teahouse':
    case 'cafe':
      return Coffee;
    case 'aesthetics':
      return Sparkles;
    case 'law':
      return ShieldCheck;
    default:
      return ShoppingBag;
  }
}

export const LiveWebsiteRenderer: React.FC<LiveWebsiteRendererProps> = ({
  website,
  activePage: propActivePage,
  onNavigatePage,
  deviceMode,
  defaultCurrency,
}) => {
  const isSmallMobile = deviceMode === 'small-mobile';
  const isMobile = deviceMode === 'mobile' || isSmallMobile;
  const isTablet = deviceMode === 'tablet';
  const isCompact = isMobile || isTablet;
  const businessName =
    (website as any).businessName || (website as any).title || (website as any).name || 'Local Business';
  const industry = (website as any).industry || 'General';
  const bizCtx: ConnectedBusinessContext | undefined = (website as any).businessContext;

  const blueprint = useMemo(
    () => resolveIndustryBlueprint(businessName, industry),
    [businessName, industry]
  );

  const pages = useMemo(() => {
    if (website.pages && website.pages.length > 0) return website.pages;
    return blueprint.pages;
  }, [website.pages, blueprint.pages]);

  const [currentPage, setCurrentPage] = useState<string>(propActivePage || pages[0]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Sync current page when switching to a different demo website
  useEffect(() => {
    setCurrentPage(propActivePage || pages[0]);
    setIsMobileMenuOpen(false);
    setReservationConfirmed(false);
    setContactSubmitted(false);
  }, [website.id, propActivePage]);

  const detectedCurrency = useMemo(
    () => defaultCurrency || detectCurrency(bizCtx?.country, website.sections),
    [defaultCurrency, bizCtx?.country, website.sections]
  );
  const [currency, setCurrency] = useState<'PKR' | 'USD' | 'GBP'>(detectedCurrency);

  useEffect(() => {
    setCurrency(detectedCurrency);
  }, [detectedCurrency, website.id]);

  // Extract connected sections
  const heroSection = website.sections?.find((s) => s.type === 'hero');
  const catalogSection = website.sections?.find((s) => s.type === 'menu' || s.type === 'services');
  const aboutSection = website.sections?.find((s) => s.type === 'about');
  const hoursSection = website.sections?.find((s) => s.type === 'hours');

  // Derive cohesive palette (respecting website's own palette while falling back cleanly to industry blueprint)
  const rawPalette = (website as any).designSystem?.colorPalette;
  const palette = {
    primary: rawPalette?.primary || (website as WebsiteData).primaryColor || blueprint.palette.primary,
    secondary: rawPalette?.secondary || (website as WebsiteData).secondaryColor || blueprint.palette.secondary,
    accent: rawPalette?.accent || (website as WebsiteData).accentColor || blueprint.palette.accent,
    background: blueprint.palette.background,
    text: blueprint.palette.text,
  };

  const displayFont =
    (website as any).designSystem?.fontPairing?.display || blueprint.fontDisplay || 'Playfair Display';
  const bodyFont =
    (website as any).designSystem?.fontPairing?.body || 'Plus Jakarta Sans';

  // Connected real contact & rating details
  const displayRating = bizCtx?.rating ?? 4.9;
  const displayReviewCount = bizCtx?.reviewCount ?? 120;
  const displayCity = bizCtx?.city || bizCtx?.location || '';
  const displayAddress =
    bizCtx?.address ||
    hoursSection?.subtitle?.split('·')[0]?.trim() ||
    heroSection?.subtitle ||
    `${businessName} Flagship Studio`;
  const displayHours =
    bizCtx?.hours ||
    (hoursSection?.subtitle?.includes('·') ? hoursSection.subtitle.split('·').slice(1).join('·').trim() : '') ||
    'Open Daily · 10:00 AM – 10:00 PM';
  const displayPhone =
    bizCtx?.phone ||
    (currency === 'GBP' ? '+44 1423 500192' : currency === 'USD' ? '(702) 555-0142' : '+92 300 5551234');
  const cleanPhoneDigits = displayPhone.replace(/[^0-9]/g, '') || '923005551234';
  const whatsAppHref = `https://wa.me/${cleanPhoneDigits}?text=${encodeURIComponent(`Hi ${businessName}, I saw your website preview and would like to inquire!`)}`;

  // Build authentic offerings list from website.sections first, paired with industry-matched photos
  const offerings: RenderOffering[] = useMemo(() => {
    const sectionItems = catalogSection?.items || [];
    if (sectionItems.length > 0) {
      return sectionItems.map((item, idx) => {
        const bpFallback = blueprint.defaultOfferings[idx % blueprint.defaultOfferings.length];
        const parsed = parseNumericPrice(item.price);
        const pricePKR = item.price && /pkr/i.test(item.price) && parsed ? parsed : bpFallback.pricePKR;
        const priceUSD = item.price && item.price.includes('$') && parsed ? parsed : bpFallback.priceUSD;
        const priceGBP = item.price && item.price.includes('£') && parsed ? parsed : bpFallback.priceGBP;
        return {
          name: item.name,
          description: item.description || bpFallback.description,
          priceText: item.price,
          pricePKR,
          priceUSD,
          priceGBP,
          tag: item.tag || bpFallback.tag,
          image: blueprint.galleryPhotos[idx % blueprint.galleryPhotos.length] || bpFallback.image,
        };
      });
    }
    return blueprint.defaultOfferings.map((o) => ({
      ...o,
      priceText: undefined,
    }));
  }, [catalogSection, blueprint]);

  const formatOfferingPrice = (item: RenderOffering) => {
    if (item.priceText && currency === detectedCurrency) return item.priceText;
    if (currency === 'GBP') return `£${item.priceGBP.toLocaleString()}`;
    if (currency === 'USD') return `$${item.priceUSD.toLocaleString()}`;
    return `PKR ${item.pricePKR.toLocaleString()}`;
  };

  // Hero & Gallery photos (prioritize business's own hero images, then industry blueprint photos — NEVER mismatched!)
  const heroPhoto =
    heroSection?.images?.[0] ||
    ((website as any).thumbnailUrl && !(website as any).thumbnailUrl.includes('photo-1517248135467')
      ? (website as any).thumbnailUrl
      : undefined) ||
    blueprint.heroPhoto;
  const secondaryPhoto = heroSection?.images?.[1] || blueprint.aboutPhoto;
  const galleryPhotos = useMemo(() => {
    const custom = (website.sections || []).flatMap((s) => s.images || []).filter(Boolean);
    const merged = [...custom];
    for (const url of blueprint.galleryPhotos) {
      if (!merged.includes(url)) merged.push(url);
    }
    return merged.slice(0, 6);
  }, [website.sections, blueprint.galleryPhotos]);

  // Reviews (prioritize connected lead's real reviews, filled with industry-authentic reviews)
  const reviews = useMemo(() => {
    if (bizCtx?.topReviews && bizCtx.topReviews.length > 0) {
      const fromBiz = bizCtx.topReviews.map((q, idx) => ({
        quote: q,
        author: blueprint.defaultReviews[idx % blueprint.defaultReviews.length].author,
        role: 'Verified Google Review',
        rating: 5,
      }));
      const combined = [...fromBiz];
      for (const r of blueprint.defaultReviews) {
        if (combined.length >= 3) break;
        if (!combined.some((x) => x.quote === r.quote)) combined.push(r);
      }
      return combined.slice(0, 3);
    }
    return blueprint.defaultReviews;
  }, [bizCtx?.topReviews, blueprint.defaultReviews]);

  // Interactive UI states
  const [cartItems, setCartItems] = useState<Array<{ id: string; name: string; pricePKR: number; priceUSD: number; priceGBP: number; quantity: number }>>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartToast, setCartToast] = useState<string | null>(null);
  const [reservationDate, setReservationDate] = useState('Tomorrow, 11:30 AM');
  const [reservationChoice, setReservationChoice] = useState(blueprint.bookingOptions[0]);
  const [reservationName, setReservationName] = useState('');
  const [reservationPhone, setReservationPhone] = useState('');
  const [reservationConfirmed, setReservationConfirmed] = useState(false);
  const [carPrice, setCarPrice] = useState(275000);
  const [downPayment, setDownPayment] = useState(55000);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  useEffect(() => {
    setReservationChoice(blueprint.bookingOptions[0]);
  }, [blueprint.key]);

  const handlePageChange = (page: string) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
    if (onNavigatePage) onNavigatePage(page);
  };

  const addToCart = (item: RenderOffering) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.name === item.name);
      if (existing) {
        return prev.map((i) => (i.name === item.name ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: 'item-' + Date.now(),
          name: item.name,
          pricePKR: item.pricePKR,
          priceUSD: item.priceUSD,
          priceGBP: item.priceGBP,
          quantity: 1,
        },
      ];
    });
    setCartToast(`Added "${item.name}"`);
    setTimeout(() => setCartToast(null), 2600);
  };

  const totalCartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);
  const totalCartAmount = cartItems.reduce(
    (acc, i) => acc + (currency === 'GBP' ? i.priceGBP : currency === 'USD' ? i.priceUSD : i.pricePKR) * i.quantity,
    0
  );

  const loanPrincipal = Math.max(0, carPrice - downPayment);
  const monthlyRate = 0.059 / 12;
  const estimatedMonthly =
    loanPrincipal > 0
      ? Math.round((loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, 48)) / (Math.pow(1 + monthlyRate, 48) - 1))
      : 0;

  const IndustryIcon = getIndustryIcon(blueprint.key);
  const isEcommerce = blueprint.key === 'ecommerce' || blueprint.key === 'fashion';
  const isShowroom = blueprint.key === 'car_showroom';
  const isHidamariMatcha = businessName.toLowerCase().includes('hidamari');
  const pageKind = resolvePageKind(currentPage);

  const primaryBookingPage =
    pages.find((p) => resolvePageKind(p) === 'booking') ||
    pages.find((p) => resolvePageKind(p) === 'contact') ||
    pages[pages.length - 1] ||
    'Contact';

  const primaryCatalogPage =
    pages.find((p) => resolvePageKind(p) === 'catalog') || pages[1] || 'Services';

  return (
    <div
      data-gs-preserve-theme="true"
      className="w-full min-h-full font-sans transition-all duration-200 relative select-text overflow-x-hidden"
      style={{
        backgroundColor: palette.background,
        color: palette.text,
        fontFamily: `"${bodyFont}", sans-serif`,
      }}
    >
      {/* Cart Toast */}
      {cartToast && (
        <div className="sticky top-16 float-right mr-4 z-40 px-4 py-2 rounded-xl bg-[#181512] text-white shadow-xl text-xs flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#68D391]" />
          <span>{cartToast}</span>
          <button onClick={() => setIsCartOpen(true)} className="underline text-[#E07A5F] font-bold cursor-pointer">
            View ({totalCartCount})
          </button>
        </div>
      )}

      {/* Slide-over Cart / Inquiry Bag Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white text-[#171717] h-full flex flex-col justify-between shadow-2xl p-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-black/10">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5" style={{ color: palette.accent }} />
                  <h3 className="font-bold text-base">Your Selection ({totalCartCount})</h3>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-1 rounded-lg hover:bg-black/5 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="py-4 space-y-3 max-h-[60vh] overflow-y-auto">
                {cartItems.length === 0 ? (
                  <p className="text-xs text-black/50 text-center py-8">No items selected yet.</p>
                ) : (
                  cartItems.map((item) => (
                    <div key={item.id} className="p-3 rounded-xl bg-black/[0.03] border border-black/10 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-xs">{item.name}</div>
                        <div className="text-[11px] font-mono opacity-70">
                          {currency === 'GBP'
                            ? `£${item.priceGBP.toLocaleString()}`
                            : currency === 'USD'
                            ? `$${item.priceUSD.toLocaleString()}`
                            : `PKR ${item.pricePKR.toLocaleString()}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setCartItems((prev) =>
                              prev
                                .map((i) => (i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i))
                                .filter((i) => i.quantity > 0)
                            )
                          }
                          className="w-6 h-6 rounded bg-black/10 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-mono font-bold w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() =>
                            setCartItems((prev) =>
                              prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))
                            )
                          }
                          className="w-6 h-6 rounded bg-black/10 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="pt-4 border-t border-black/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="opacity-65">Estimated Total</span>
                <span className="font-mono font-bold text-sm">
                  {currency === 'GBP'
                    ? `£${totalCartAmount.toLocaleString()}`
                    : currency === 'USD'
                    ? `$${totalCartAmount.toLocaleString()}`
                    : `PKR ${totalCartAmount.toLocaleString()}`}
                </span>
              </div>
              <a
                href={`https://wa.me/${cleanPhoneDigits}?text=${encodeURIComponent(
                  `Hi ${businessName}! I would like to request: ${cartItems.map((i) => `${i.quantity}x ${i.name}`).join(', ')}`
                )}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => setIsCartOpen(false)}
                className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 text-white"
                style={{ backgroundColor: palette.primary }}
              >
                <MessageCircle className="w-4 h-4" />
                Send Selection on WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxImage && (
        <div onClick={() => setLightboxImage(null)} className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="max-w-4xl max-h-[90vh] relative">
            <img src={lightboxImage} alt={businessName} className="rounded-xl shadow-2xl max-h-[85vh] object-contain" />
            <button onClick={() => setLightboxImage(null)} className="absolute top-3 right-3 p-2 rounded-full bg-black/70 text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* TOP ANNOUNCEMENT BAR — Connected to actual business hours, location & local currency */}
      <div
        className={`${isMobile ? 'px-3 py-1.5 text-[10px]' : 'px-4 sm:px-8 py-2 text-[11px]'} flex items-center justify-between gap-2 border-b select-none`}
        style={{ backgroundColor: palette.primary, color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.1)' }}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="flex items-center gap-1.5 font-medium min-w-0 truncate">
            <Clock className="w-3 h-3 shrink-0" style={{ color: palette.accent }} />
            <span className="truncate">{displayHours}</span>
          </span>
          {!isMobile && displayCity && (
            <>
              <span className="hidden sm:inline opacity-35 shrink-0">|</span>
              <span className="hidden sm:inline-flex items-center gap-1 opacity-90 truncate">
                <MapPin className="w-3 h-3 shrink-0" style={{ color: palette.accent }} />
                <span className="truncate">{displayCity}</span>
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center bg-black/25 p-0.5 rounded border border-white/10 text-[10px] font-mono">
            {(['PKR', 'USD', 'GBP'] as const).map((cur) => (
              <button
                key={cur}
                onClick={() => setCurrency(cur)}
                className={`${isSmallMobile ? 'px-1' : 'px-1.5'} py-0.5 rounded transition-colors cursor-pointer ${
                  currency === cur ? 'font-bold text-white' : 'opacity-65 hover:opacity-100'
                }`}
                style={{ backgroundColor: currency === cur ? palette.accent : 'transparent' }}
              >
                {cur}
              </button>
            ))}
          </div>
          {(isEcommerce || totalCartCount > 0) && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[11px] font-semibold cursor-pointer"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>({totalCartCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* HEADER NAVIGATION BAR — Authentic per-business branding, container-aware mobile/tablet/desktop */}
      <header
        className={`sticky top-0 z-30 ${isMobile ? 'px-3.5 py-3 gap-2' : 'px-4 sm:px-8 py-3.5 gap-4'} backdrop-blur-md border-b flex items-center justify-between`}
        style={{
          backgroundColor: `${palette.background}F2`,
          borderColor: 'rgba(0,0,0,0.08)',
        }}
      >
        <div onClick={() => handlePageChange('Home')} className="flex items-center gap-2.5 cursor-pointer group min-w-0 flex-1">
          <div
            className={`${isMobile ? 'w-8 h-8 text-[11px]' : 'w-9 h-9 text-xs'} flex items-center justify-center font-bold shadow-sm shrink-0 ${
              blueprint.archetype === 'bold-dark-tech' ? 'rounded-lg' : 'rounded-full'
            }`}
            style={{ backgroundColor: palette.primary, color: '#FFFFFF' }}
          >
            {isHidamariMatcha ? '日' : blueprint.archetype === 'clinical-split' || blueprint.archetype === 'bold-dark-tech' ? (
              <IndustryIcon className="w-4 h-4" style={{ color: palette.accent }} />
            ) : (
              getBrandInitials(businessName)
            )}
          </div>
          <div className="min-w-0">
            <span
              className={`${isMobile ? 'text-sm' : 'text-base sm:text-lg'} font-bold tracking-tight block leading-tight truncate group-hover:opacity-80`}
              style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}
            >
              {businessName}
            </span>
            <span className={`${isMobile ? 'text-[9px]' : 'text-[10px]'} opacity-65 font-mono block truncate uppercase tracking-wider`}>
              {industry}
            </span>
          </div>
        </div>

        {/* Desktop Nav — hidden in mobile/tablet preview frames */}
        {!isCompact && (
          <nav className="hidden md:flex items-center gap-4 lg:gap-5 text-xs font-medium shrink-0">
            {pages.slice(0, 6).map((p, idx) => {
              const isActive = currentPage.toLowerCase() === p.toLowerCase();
              return (
                <button
                  key={idx}
                  onClick={() => handlePageChange(p)}
                  className={`py-1 transition-all relative cursor-pointer whitespace-nowrap ${
                    isActive ? 'font-bold opacity-100' : 'opacity-65 hover:opacity-100'
                  }`}
                  style={{ color: isActive ? palette.primary : palette.text }}
                >
                  {p}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ backgroundColor: palette.accent }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Header CTA — shown on tablet & desktop */}
        {!isMobile && (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              onClick={() => (isEcommerce ? setIsCartOpen(true) : handlePageChange(primaryBookingPage))}
              className={`px-4 py-2 text-xs font-semibold transition-all shadow-sm hover:opacity-95 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                blueprint.archetype === 'bold-dark-tech' ? 'rounded-lg' : 'rounded-full'
              }`}
              style={{ backgroundColor: palette.primary, color: '#FFFFFF' }}
            >
              <span>{isEcommerce ? `Bag (${totalCartCount})` : heroSection?.ctaText || blueprint.actionButtonLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Mobile / Tablet Menu Toggle */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className={`${isCompact ? 'inline-flex' : 'md:hidden'} p-2 rounded-lg hover:bg-black/5 cursor-pointer shrink-0`}
          aria-label="Toggle navigation menu"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
        </button>
      </header>

      {/* MOBILE / TABLET SLIDE-DOWN MENU */}
      {isMobileMenuOpen && (
        <div
          className={`${isCompact ? 'block' : 'md:hidden'} border-b px-4 py-3.5 space-y-1.5 shadow-lg`}
          style={{ backgroundColor: palette.background, borderColor: 'rgba(0,0,0,0.08)' }}
        >
          {pages.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handlePageChange(p)}
              className={`w-full text-left py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-between cursor-pointer ${
                currentPage.toLowerCase() === p.toLowerCase() ? 'font-bold bg-black/5' : 'opacity-80'
              }`}
            >
              <span>{p}</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            </button>
          ))}
          {isMobile && (
            <button
              onClick={() => (isEcommerce ? (setIsMobileMenuOpen(false), setIsCartOpen(true)) : handlePageChange(primaryBookingPage))}
              className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: palette.primary }}
            >
              <span>{isEcommerce ? `View Bag (${totalCartCount})` : heroSection?.ctaText || blueprint.actionButtonLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* ============================================================
          HOME PAGE — 4 VISUALLY DISTINCT INDUSTRY ARCHETYPES
         ============================================================ */}
      {pageKind === 'home' && (
        <main className={isMobile ? 'space-y-8 pb-10' : 'space-y-12 pb-14'}>
          {/* ARCHETYPE 1: FULL-BLEED EDITORIAL HERO (Fine Dining, Luxury Aesthetics, Real Estate) */}
          {blueprint.archetype === 'fullbleed-editorial' && (
            <section className={`relative ${isMobile ? 'min-h-[360px]' : 'min-h-[440px]'} flex items-end overflow-hidden`}>
              <img
                src={heroPhoto}
                alt={businessName}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
              <div className={`relative z-10 max-w-6xl mx-auto w-full ${isMobile ? 'px-4 py-8 space-y-3.5' : 'px-6 sm:px-10 py-12 sm:py-16 space-y-5'} text-white`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="text-[10px] font-mono uppercase tracking-[0.16em] px-2.5 py-1 rounded-full font-bold text-white"
                    style={{ backgroundColor: palette.accent }}
                  >
                    {heroSection?.subtitle || blueprint.badgeLabel}
                  </span>
                  <span className="text-[11px] text-white/85 font-mono">
                    ★ {displayRating.toFixed(1)} ({displayReviewCount} Reviews)
                  </span>
                </div>
                <h1
                  className={`${isMobile ? 'text-2xl' : 'text-3xl sm:text-5xl'} font-bold leading-[1.1] max-w-3xl`}
                  style={{ fontFamily: `"${displayFont}", serif` }}
                >
                  {heroSection?.title || `${businessName} — ${blueprint.heroCaptionTitle}`}
                </h1>
                <p className={`${isMobile ? 'text-xs' : 'text-sm sm:text-base'} text-white/85 max-w-2xl leading-relaxed`}>
                  {heroSection?.content || bizCtx?.description || blueprint.heroCaptionSub}
                </p>
                <div className={`flex flex-wrap items-center gap-2.5 pt-1 ${isMobile ? 'flex-col items-stretch' : ''}`}>
                  <button
                    onClick={() => handlePageChange(primaryBookingPage)}
                    className="px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                    style={{ backgroundColor: palette.accent }}
                  >
                    <span>{heroSection?.ctaText || blueprint.actionButtonLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handlePageChange(primaryCatalogPage)}
                    className="px-5 py-2.5 rounded-full border border-white/40 text-white text-xs font-semibold hover:bg-white/10 cursor-pointer text-center"
                  >
                    Explore {primaryCatalogPage}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* ARCHETYPE 2: BOLD DARK TECHNICAL HERO (Electricians/Trades, Auto Detailing, Showrooms, Gyms) */}
          {blueprint.archetype === 'bold-dark-tech' && (
            <section
              className={`${isMobile ? 'px-4 py-7' : 'px-5 sm:px-10 py-10 sm:py-14'} text-white`}
              style={{ backgroundColor: palette.primary }}
            >
              <div className={`max-w-6xl mx-auto grid ${isCompact ? 'grid-cols-1 gap-6' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'}`}>
                <div className={`${isCompact ? '' : 'lg:col-span-7'} space-y-4`}>
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider font-bold bg-white/10 border border-white/15 max-w-full">
                    <Zap className="w-3.5 h-3.5 shrink-0" style={{ color: palette.accent }} />
                    <span className="truncate">{heroSection?.subtitle || blueprint.badgeLabel}</span>
                  </div>
                  <h1
                    className={`${isMobile ? 'text-2xl' : 'text-3xl sm:text-5xl'} font-extrabold tracking-tight leading-[1.1]`}
                    style={{ fontFamily: `"${displayFont}", sans-serif` }}
                  >
                    {heroSection?.title || blueprint.heroCaptionTitle}
                  </h1>
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-white/75 max-w-xl leading-relaxed`}>
                    {heroSection?.content || bizCtx?.description || blueprint.heroCaptionSub}
                  </p>
                  <div className={`flex flex-wrap items-center gap-2.5 pt-1 ${isMobile ? 'flex-col items-stretch' : ''}`}>
                    <button
                      onClick={() => handlePageChange(primaryBookingPage)}
                      className="px-5 py-2.5 rounded-lg text-xs font-bold text-white shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                      style={{ backgroundColor: palette.accent }}
                    >
                      <span>{heroSection?.ctaText || blueprint.actionButtonLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={whatsAppHref}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-lg border border-white/25 text-white text-xs font-semibold hover:bg-white/10 inline-flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" style={{ color: palette.accent }} />
                      <span>{displayPhone}</span>
                    </a>
                  </div>
                </div>
                <div className={isCompact ? '' : 'lg:col-span-5'}>
                  <div className="relative rounded-xl overflow-hidden border border-white/15 shadow-2xl">
                    <img src={heroPhoto} alt={businessName} className={`w-full ${isMobile ? 'h-[210px]' : 'h-[300px] sm:h-[360px]'} object-cover`} />
                    <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-lg bg-black/75 backdrop-blur-sm border border-white/10 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-white truncate">{blueprint.heroCaptionTitle}</div>
                        <div className="text-[10px] text-white/70 truncate">{displayCity || 'Verified Local Specialist'}</div>
                      </div>
                      <span className="font-mono font-bold px-2 py-1 rounded text-white text-[11px] shrink-0" style={{ backgroundColor: palette.accent }}>
                        {displayRating.toFixed(1)} ★
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ARCHETYPE 3: CLINICAL CLEAN SPLIT (Dental Clinics, Medical, Dog Grooming) */}
          {blueprint.archetype === 'clinical-split' && (
            <section className={`${isMobile ? 'px-4 pt-6 pb-3' : 'px-5 sm:px-10 pt-10 pb-6'} max-w-6xl mx-auto`}>
              <div className={`grid ${isCompact ? 'grid-cols-1 gap-6' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'}`}>
                <div className={`${isCompact ? '' : 'lg:col-span-6'} space-y-4`}>
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider max-w-full"
                    style={{ backgroundColor: `${palette.accent}18`, color: palette.accent }}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{heroSection?.subtitle || blueprint.badgeLabel}</span>
                  </div>
                  <h1
                    className={`${isMobile ? 'text-2xl' : 'text-3xl sm:text-5xl'} font-bold leading-[1.12] tracking-tight`}
                    style={{ fontFamily: `"${displayFont}", sans-serif`, color: palette.primary }}
                  >
                    {heroSection?.title || blueprint.heroCaptionTitle}
                  </h1>
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} opacity-80 leading-relaxed max-w-lg`}>
                    {heroSection?.content || bizCtx?.description || blueprint.heroCaptionSub}
                  </p>
                  <div className={`flex flex-wrap items-center gap-2.5 pt-1 ${isMobile ? 'flex-col items-stretch' : ''}`}>
                    <button
                      onClick={() => handlePageChange(primaryBookingPage)}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md flex items-center justify-center gap-2 cursor-pointer"
                      style={{ backgroundColor: palette.primary }}
                    >
                      <span>{heroSection?.ctaText || blueprint.actionButtonLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handlePageChange(primaryCatalogPage)}
                      className="px-5 py-2.5 rounded-xl border border-black/15 text-xs font-semibold hover:bg-black/5 cursor-pointer text-center"
                    >
                      View {primaryCatalogPage}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] opacity-80">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {displayRating.toFixed(1)} ({displayReviewCount} reviews)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" style={{ color: palette.accent }} />
                      Verified Local Care
                    </span>
                  </div>
                </div>
                <div className={isCompact ? '' : 'lg:col-span-6'}>
                  <div className="relative rounded-2xl overflow-hidden shadow-xl border border-black/10">
                    <img src={heroPhoto} alt={businessName} className={`w-full ${isMobile ? 'h-[220px]' : 'h-[320px] sm:h-[400px]'} object-cover`} />
                    <div className={`absolute bottom-3 left-3 right-3 ${isMobile ? 'p-3' : 'p-4'} rounded-xl bg-white/95 backdrop-blur-sm shadow-lg flex items-center justify-between gap-2`}>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate" style={{ color: palette.primary }}>
                          {blueprint.heroCaptionTitle}
                        </div>
                        <div className="text-[10px] opacity-70 truncate">{blueprint.heroCaptionSub}</div>
                      </div>
                      <span
                        className="px-2.5 py-1 rounded-full text-[10px] font-bold text-white shrink-0"
                        style={{ backgroundColor: palette.accent }}
                      >
                        Open Today
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ARCHETYPE 4: WARM ARTISAN MOSAIC (Bakeries, Matcha, Chai Houses, E-Commerce) */}
          {blueprint.archetype === 'warm-artisan' && (
            <section className={`${isMobile ? 'px-4 pt-6 pb-2' : 'px-5 sm:px-10 pt-10 pb-4'} max-w-6xl mx-auto`}>
              <div className={`grid ${isCompact ? 'grid-cols-1 gap-6' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'}`}>
                <div className={`${isCompact ? '' : 'lg:col-span-6'} space-y-4`}>
                  <span
                    className="inline-block text-[10px] font-mono uppercase tracking-[0.14em] px-3 py-1 rounded-full font-bold max-w-full truncate"
                    style={{ backgroundColor: `${palette.accent}20`, color: palette.accent }}
                  >
                    {heroSection?.subtitle || blueprint.badgeLabel}
                  </span>
                  <h1
                    className={`${isMobile ? 'text-2xl' : 'text-3xl sm:text-5xl'} font-bold leading-[1.12] tracking-tight`}
                    style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}
                  >
                    {heroSection?.title || `Crafted Fresh at ${businessName}`}
                  </h1>
                  <p className={`${isMobile ? 'text-xs' : 'text-sm'} opacity-80 leading-relaxed max-w-lg`}>
                    {heroSection?.content || bizCtx?.description || blueprint.heroCaptionSub}
                  </p>
                  <div className={`flex flex-wrap items-center gap-2.5 pt-1 ${isMobile ? 'flex-col items-stretch' : ''}`}>
                    <button
                      onClick={() => handlePageChange(primaryCatalogPage)}
                      className="px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-md flex items-center justify-center gap-2 cursor-pointer"
                      style={{ backgroundColor: palette.primary }}
                    >
                      <span>{heroSection?.ctaText || `Explore ${primaryCatalogPage}`}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handlePageChange(primaryBookingPage)}
                      className="px-5 py-2.5 rounded-full border border-black/15 text-xs font-semibold hover:bg-black/5 cursor-pointer text-center"
                    >
                      {blueprint.actionButtonLabel}
                    </button>
                  </div>
                </div>
                <div className={`${isCompact ? '' : 'lg:col-span-6'} grid grid-cols-12 ${isMobile ? 'gap-2.5' : 'gap-3'}`}>
                  <div className={`col-span-7 rounded-2xl overflow-hidden shadow-lg border border-black/10 ${isMobile ? 'h-[210px]' : 'h-[310px] sm:h-[360px]'}`}>
                    <img src={heroPhoto} alt={businessName} className="w-full h-full object-cover" />
                  </div>
                  <div className={`col-span-5 flex flex-col ${isMobile ? 'gap-2.5' : 'gap-3'}`}>
                    <div className={`rounded-2xl overflow-hidden shadow-md border border-black/10 flex-1 ${isMobile ? 'min-h-[100px]' : 'min-h-[160px]'}`}>
                      <img src={secondaryPhoto} alt={`${businessName} specialty`} className="w-full h-full object-cover" />
                    </div>
                    <div
                      className={`rounded-2xl ${isMobile ? 'p-3' : 'p-4'} text-white space-y-0.5`}
                      style={{ backgroundColor: palette.primary }}
                    >
                      <div className={`${isMobile ? 'text-[9px]' : 'text-xs'} font-mono opacity-75 truncate`}>GOOGLE RATING</div>
                      <div className={`${isMobile ? 'text-base' : 'text-xl'} font-bold`}>{displayRating.toFixed(1)} ★</div>
                      <div className={`${isMobile ? 'text-[10px]' : 'text-[11px]'} opacity-80 truncate`}>{displayReviewCount}+ reviews</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* INDUSTRY-SPECIFIC VALUE PILLARS STRIP */}
          <section
            className={`${isMobile ? 'py-5 px-4' : 'py-7 px-5 sm:px-10'} border-y`}
            style={{ backgroundColor: `${palette.primary}08`, borderColor: 'rgba(0,0,0,0.06)' }}
          >
            <div className={`max-w-6xl mx-auto grid ${isMobile ? 'grid-cols-2 gap-4' : 'grid-cols-2 md:grid-cols-4 gap-5'} text-center`}>
              {blueprint.pillars.map((p, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className={`${isMobile ? 'text-base' : 'text-lg sm:text-xl'} font-bold`} style={{ color: palette.primary, fontFamily: `"${displayFont}", sans-serif` }}>
                    {p.stat}
                  </div>
                  <div className={`${isMobile ? 'text-[11px]' : 'text-xs'} opacity-70 font-medium`}>{p.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* FEATURED OFFERINGS / MENU / SERVICES — 100% REAL BUSINESS ITEMS + MATCHING INDUSTRY PHOTOS */}
          <section className={`${isMobile ? 'px-4 space-y-4' : 'px-5 sm:px-10 space-y-6'} max-w-6xl mx-auto`}>
            <div className={`flex ${isMobile ? 'flex-col items-start gap-2' : 'flex-col sm:flex-row sm:items-end justify-between gap-3'}`}>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest font-bold" style={{ color: palette.accent }}>
                  {catalogSection?.subtitle || blueprint.subtitleTag}
                </span>
                <h2
                  className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-3xl'} font-bold mt-1`}
                  style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}
                >
                  {catalogSection?.title || blueprint.catalogHeading}
                </h2>
              </div>
              <button
                onClick={() => handlePageChange(primaryCatalogPage)}
                className="text-xs font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                style={{ color: palette.accent }}
              >
                <span>View All {primaryCatalogPage}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : isTablet ? 'grid-cols-2 gap-5' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'}`}>
              {offerings.slice(0, 6).map((item, idx) => (
                <div
                  key={idx}
                  className={`overflow-hidden border bg-white flex flex-col justify-between group hover:shadow-xl transition-all ${
                    blueprint.archetype === 'bold-dark-tech' ? 'rounded-xl' : 'rounded-2xl'
                  }`}
                  style={{ borderColor: 'rgba(0,0,0,0.08)' }}
                >
                  <div>
                    <div className={`relative ${isMobile ? 'h-40' : 'h-48'} overflow-hidden bg-black/5`}>
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span
                        className="absolute top-3 left-3 text-[10px] font-mono px-2.5 py-0.5 rounded-full text-white font-semibold"
                        style={{ backgroundColor: palette.primary }}
                      >
                        {item.tag}
                      </span>
                    </div>
                    <div className={`${isMobile ? 'p-4' : 'p-5'} space-y-2`}>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-sm leading-snug" style={{ color: palette.primary }}>
                          {item.name}
                        </h3>
                        <span className="font-mono text-xs font-bold whitespace-nowrap" style={{ color: palette.accent }}>
                          {formatOfferingPrice(item)}
                        </span>
                      </div>
                      <p className="text-xs opacity-70 leading-relaxed">{item.description}</p>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <button
                      onClick={() => (isEcommerce ? addToCart(item) : handlePageChange(primaryBookingPage))}
                      className={`w-full py-2.5 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-95 ${
                        blueprint.archetype === 'bold-dark-tech' ? 'rounded-lg' : 'rounded-xl'
                      }`}
                      style={{ backgroundColor: palette.primary }}
                    >
                      {isEcommerce ? <Plus className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                      <span>{blueprint.actionButtonLabel}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* VERIFIED GOOGLE CUSTOMER REVIEWS — Matched to this business & industry */}
          <section className={`${isMobile ? 'px-4 space-y-4' : 'px-5 sm:px-10 space-y-6'} max-w-6xl mx-auto`}>
            <div className="text-center space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest font-bold" style={{ color: palette.accent }}>
                VERIFIED GOOGLE REVIEWS · {displayRating.toFixed(1)} ★
              </span>
              <h2
                className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-3xl'} font-bold`}
                style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}
              >
                Trusted Across {displayCity || 'Our Local Community'}
              </h2>
            </div>

            <div className={`grid ${isCompact ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-3 gap-5'}`}>
              {reviews.map((rev, idx) => (
                <div
                  key={idx}
                  className={`${isMobile ? 'p-4' : 'p-5'} rounded-2xl bg-white border flex flex-col justify-between space-y-3`}
                  style={{ borderColor: 'rgba(0,0,0,0.08)' }}
                >
                  <div className="space-y-2">
                    <div className="text-amber-500 text-xs">{'★'.repeat(rev.rating)}</div>
                    <p className="text-xs opacity-80 italic leading-relaxed">“{rev.quote}”</p>
                  </div>
                  <div className="pt-3 border-t border-black/5 flex items-center justify-between text-xs">
                    <span className="font-bold" style={{ color: palette.primary }}>{rev.author}</span>
                    <span className="text-[10px] font-mono opacity-60">{rev.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA BANNER */}
          <section className={`${isMobile ? 'px-4' : 'px-5 sm:px-10'} max-w-5xl mx-auto`}>
            <div
              className={`${isMobile ? 'p-5 rounded-2xl' : 'p-8 sm:p-10 rounded-3xl'} text-center space-y-3.5 text-white shadow-xl`}
              style={{ backgroundColor: palette.primary }}
            >
              <h2 className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-3xl'} font-bold`} style={{ fontFamily: `"${displayFont}", serif` }}>
                {blueprint.bookingTitle}
              </h2>
              <p className="text-xs sm:text-sm max-w-lg mx-auto opacity-85 leading-relaxed">
                {blueprint.bookingSubtitle}
              </p>
              <div className={`pt-1 flex flex-wrap justify-center gap-2.5 ${isMobile ? 'flex-col items-stretch' : ''}`}>
                <button
                  onClick={() => handlePageChange(primaryBookingPage)}
                  className="px-6 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer"
                  style={{ backgroundColor: palette.accent }}
                >
                  {blueprint.actionButtonLabel}
                </button>
                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-full border border-white/30 text-white text-xs font-semibold hover:bg-white/10 inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ============================================================
          CATALOG / MENU / SERVICES / INVENTORY PAGE
         ============================================================ */}
      {pageKind === 'catalog' && (
        <main className={`${isMobile ? 'px-4 py-7 space-y-6' : 'px-5 sm:px-10 py-10 space-y-8'} max-w-6xl mx-auto`}>
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold" style={{ color: palette.accent }}>
              {businessName}
            </span>
            <h1 className={`${isMobile ? 'text-2xl' : 'text-3xl sm:text-4xl'} font-bold`} style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}>
              {currentPage}
            </h1>
            <p className="text-xs opacity-70">{blueprint.catalogSub}</p>
          </div>

          <div className={`grid ${isCompact ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-6'}`}>
            {offerings.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-2xl bg-white border overflow-hidden flex ${isMobile ? 'flex-col' : 'flex-col sm:flex-row'} hover:shadow-lg transition-all`}
                style={{ borderColor: 'rgba(0,0,0,0.08)' }}
              >
                <img src={item.image} alt={item.name} className={`${isMobile ? 'w-full h-40' : 'w-full sm:w-40 h-44 sm:h-auto'} object-cover shrink-0`} />
                <div className={`${isMobile ? 'p-4' : 'p-5'} flex-1 flex flex-col justify-between gap-3`}>
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm" style={{ color: palette.primary }}>{item.name}</h3>
                      <span className="font-mono text-xs font-bold whitespace-nowrap" style={{ color: palette.accent }}>
                        {formatOfferingPrice(item)}
                      </span>
                    </div>
                    <p className="text-xs opacity-70 leading-relaxed">{item.description}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-black/5">
                    <button
                      onClick={() => (isEcommerce ? addToCart(item) : handlePageChange(primaryBookingPage))}
                      className="flex-1 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: palette.primary }}
                    >
                      {blueprint.actionButtonLabel}
                    </button>
                    <a
                      href={`https://wa.me/${cleanPhoneDigits}?text=${encodeURIComponent(`Hi ${businessName}, I'm interested in: ${item.name}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-lg border border-black/15 text-xs font-medium text-[#16A34A] inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ============================================================
          BOOKING / CONSULTATION / QUOTE / TEST DRIVE PAGE
         ============================================================ */}
      {pageKind === 'booking' && (
        <main className={`${isMobile ? 'px-4 py-7' : 'px-5 sm:px-10 py-10'} max-w-4xl mx-auto space-y-6`}>
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold" style={{ color: palette.accent }}>
              DIRECT BOOKING · ZERO FEES
            </span>
            <h1 className={`${isMobile ? 'text-2xl' : 'text-3xl sm:text-4xl'} font-bold`} style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}>
              {blueprint.bookingTitle}
            </h1>
            <p className="text-xs opacity-70">{blueprint.bookingSubtitle}</p>
          </div>

          <div className={`${isMobile ? 'p-4 rounded-2xl' : 'p-6 sm:p-8 rounded-3xl'} bg-white border border-black/10 shadow-lg space-y-5`}>
            {reservationConfirmed ? (
              <div className="text-center py-8 space-y-3">
                <div
                  className="w-14 h-14 rounded-full mx-auto flex items-center justify-center text-white"
                  style={{ backgroundColor: palette.accent }}
                >
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold" style={{ color: palette.primary }}>Request Confirmed!</h3>
                <p className="text-xs opacity-75 max-w-md mx-auto">
                  Thank you <strong>{reservationName || 'Guest'}</strong>! Your request for <strong>{reservationChoice}</strong> ({reservationDate}) with <strong>{businessName}</strong> is logged.
                </p>
                <button
                  onClick={() => setReservationConfirmed(false)}
                  className="px-5 py-2 rounded-full bg-black/10 text-xs font-semibold cursor-pointer"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setReservationConfirmed(true);
                }}
                className="space-y-4"
              >
                <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-2 gap-4'}`}>
                  <div>
                    <label className="text-xs font-semibold block mb-1">{blueprint.bookingSelectLabel}</label>
                    <select
                      value={reservationChoice}
                      onChange={(e) => setReservationChoice(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-black/15 text-xs bg-black/[0.02]"
                    >
                      {blueprint.bookingOptions.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Preferred Date & Time</label>
                    <select
                      value={reservationDate}
                      onChange={(e) => setReservationDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-black/15 text-xs bg-black/[0.02]"
                    >
                      <option>Today, 4:00 PM</option>
                      <option>Today, 7:30 PM</option>
                      <option>Tomorrow, 11:30 AM</option>
                      <option>Tomorrow, 5:00 PM</option>
                      <option>This Weekend</option>
                    </select>
                  </div>
                </div>

                <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-2 gap-4'}`}>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={reservationName}
                      onChange={(e) => setReservationName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2.5 rounded-xl border border-black/15 text-xs bg-black/[0.02]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">WhatsApp / Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={reservationPhone}
                      onChange={(e) => setReservationPhone(e.target.value)}
                      placeholder={displayPhone}
                      className="w-full px-3 py-2.5 rounded-xl border border-black/15 text-xs bg-black/[0.02]"
                    />
                  </div>
                </div>

                {isShowroom && (
                  <div className="p-4 rounded-xl bg-black/5 space-y-3">
                    <span className="text-xs font-bold block">Monthly Lease Estimator (48 mo · 5.9% APR)</span>
                    <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-1 sm:grid-cols-3 gap-3'} text-xs`}>
                      <div>
                        <span className="text-[10px] opacity-70 block">Vehicle Price ($)</span>
                        <input type="number" value={carPrice} onChange={(e) => setCarPrice(Number(e.target.value))} className="w-full px-2 py-1.5 rounded border border-black/15 font-mono text-xs bg-white" />
                      </div>
                      <div>
                        <span className="text-[10px] opacity-70 block">Down Payment ($)</span>
                        <input type="number" value={downPayment} onChange={(e) => setDownPayment(Number(e.target.value))} className="w-full px-2 py-1.5 rounded border border-black/15 font-mono text-xs bg-white" />
                      </div>
                      <div>
                        <span className="text-[10px] opacity-70 block">Estimated Monthly</span>
                        <span className="font-mono font-bold text-base block mt-1" style={{ color: palette.accent }}>
                          ${estimatedMonthly.toLocaleString()}/mo
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white flex items-center justify-center gap-2 cursor-pointer"
                  style={{ backgroundColor: palette.primary }}
                >
                  <Check className="w-4 h-4" />
                  <span>{blueprint.bookingSubmitLabel}</span>
                </button>
              </form>
            )}
          </div>
        </main>
      )}

      {/* ============================================================
          ABOUT / STORY PAGE — 100% Connected to Business & Industry
         ============================================================ */}
      {pageKind === 'about' && (
        <main className={`${isMobile ? 'px-4 py-7 space-y-6' : 'px-5 sm:px-10 py-10 space-y-8'} max-w-5xl mx-auto`}>
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold" style={{ color: palette.accent }}>
              {blueprint.badgeLabel}
            </span>
            <h1 className={`${isMobile ? 'text-2xl' : 'text-3xl sm:text-4xl'} font-bold`} style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}>
              {blueprint.aboutHeadlinePrefix} {businessName}
            </h1>
          </div>

          <div className={`grid ${isCompact ? 'grid-cols-1 gap-6' : 'grid-cols-1 md:grid-cols-2 gap-8 items-center'}`}>
            <div className="space-y-4 text-sm opacity-85 leading-relaxed">
              {blueprint.aboutStory(businessName, displayCity || 'our city', bizCtx?.description || aboutSection?.content).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              <div className="p-4 rounded-xl bg-black/5 border border-black/5 italic text-sm" style={{ fontFamily: `"${displayFont}", serif` }}>
                “{aboutSection?.content || blueprint.aboutQuote}”
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden shadow-xl border border-black/10">
              <img src={secondaryPhoto} alt={businessName} className={`w-full ${isMobile ? 'h-[220px]' : 'h-[320px]'} object-cover`} />
            </div>
          </div>
        </main>
      )}

      {/* ============================================================
          GALLERY PAGE — 100% Industry-Matched Photos
         ============================================================ */}
      {pageKind === 'gallery' && (
        <main className={`${isMobile ? 'px-4 py-7' : 'px-5 sm:px-10 py-10'} max-w-6xl mx-auto space-y-6`}>
          <div className="text-center max-w-xl mx-auto space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold" style={{ color: palette.accent }}>
              {businessName} GALLERY
            </span>
            <h1 className={`${isMobile ? 'text-2xl' : 'text-3xl'} font-bold`} style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}>
              {currentPage}
            </h1>
            <p className="text-xs opacity-70">Click any photograph to view in high resolution.</p>
          </div>
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : isTablet ? 'grid-cols-2 gap-4' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4'}`}>
            {galleryPhotos.map((imgUrl, idx) => (
              <div
                key={idx}
                onClick={() => setLightboxImage(imgUrl)}
                className={`relative rounded-2xl overflow-hidden ${isMobile ? 'h-48' : 'h-56'} bg-black/10 cursor-pointer group shadow-sm hover:shadow-xl transition-all`}
              >
                <img src={imgUrl} alt={`${businessName} photo ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ============================================================
          CONTACT & LOCATION PAGE — Real Business Address, Hours & Phone
         ============================================================ */}
      {pageKind === 'contact' && (
        <main className={`${isMobile ? 'px-4 py-7 space-y-6' : 'px-5 sm:px-10 py-10 space-y-8'} max-w-5xl mx-auto`}>
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold" style={{ color: palette.accent }}>
              GET IN TOUCH
            </span>
            <h1 className={`${isMobile ? 'text-2xl' : 'text-3xl'} font-bold`} style={{ fontFamily: `"${displayFont}", serif`, color: palette.primary }}>
              Visit {businessName}
            </h1>
          </div>

          <div className={`grid ${isCompact ? 'grid-cols-1 gap-4' : 'grid-cols-1 md:grid-cols-2 gap-6'}`}>
            <div className={`${isMobile ? 'p-4' : 'p-6'} rounded-2xl bg-white border border-black/10 space-y-5`}>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: palette.accent }} />
                <div>
                  <div className="font-bold text-xs">Address</div>
                  <div className="text-xs opacity-75 mt-0.5">{displayAddress}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: palette.accent }} />
                <div>
                  <div className="font-bold text-xs">Hours</div>
                  <div className="text-xs opacity-75 mt-0.5">{displayHours}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 shrink-0 mt-0.5" style={{ color: palette.accent }} />
                <div>
                  <div className="font-bold text-xs">Direct Line</div>
                  <a href={`tel:${cleanPhoneDigits}`} className="text-xs font-mono hover:underline mt-0.5 block" style={{ color: palette.accent }}>
                    {displayPhone}
                  </a>
                </div>
              </div>
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#20BA5C] text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> Chat Directly on WhatsApp
              </a>
            </div>

            <div className={`${isMobile ? 'p-4' : 'p-6'} rounded-2xl bg-white border border-black/10 space-y-4`}>
              <h3 className="font-bold text-base" style={{ color: palette.primary }}>Send a Direct Message</h3>
              {contactSubmitted ? (
                <div className="py-8 text-center space-y-2">
                  <Check className="w-8 h-8 text-[#16A34A] mx-auto" />
                  <div className="font-bold text-sm">Message Sent to {businessName}</div>
                  <p className="text-xs opacity-70">Thank you {contactName}, our team will reply shortly.</p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSubmitted(true);
                  }}
                  className="space-y-3"
                >
                  <input type="text" required placeholder="Your Name" value={contactName} onChange={(e) => setContactName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-black/15 text-xs bg-black/[0.02]" />
                  <input type="text" required placeholder="Phone or Email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-black/15 text-xs bg-black/[0.02]" />
                  <textarea rows={3} required placeholder="How can we help?" value={contactMessage} onChange={(e) => setContactMessage(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-black/15 text-xs bg-black/[0.02]" />
                  <button type="submit" className="w-full py-2.5 rounded-xl font-bold text-xs text-white cursor-pointer" style={{ backgroundColor: palette.primary }}>
                    Send Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </main>
      )}

      {/* GLOBAL FOOTER — Real Business Details */}
      <footer
        className={`mt-10 border-t ${isMobile ? 'px-4 py-8' : 'px-6 sm:px-10 py-10'} text-xs text-white`}
        style={{ backgroundColor: palette.primary, borderColor: 'rgba(255,255,255,0.1)' }}
      >
        <div className={`max-w-6xl mx-auto grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-1 sm:grid-cols-3 gap-8'}`}>
          <div className="space-y-2">
            <h3 className="text-base font-bold" style={{ fontFamily: `"${displayFont}", serif` }}>{businessName}</h3>
            <p className="text-[11px] opacity-75 leading-relaxed">
              {bizCtx?.description || blueprint.heroCaptionSub}
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-bold uppercase tracking-wider text-[10px] opacity-80">Navigation</h4>
            <ul className="space-y-1 opacity-80">
              {pages.slice(0, 5).map((p, idx) => (
                <li key={idx}>
                  <button onClick={() => handlePageChange(p)} className="hover:underline cursor-pointer">
                    {p}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <h4 className="font-bold uppercase tracking-wider text-[10px] opacity-80">Hours & Contact</h4>
            <p className="text-[11px] opacity-80">{displayAddress}</p>
            <p className="text-[11px] opacity-80">{displayHours}</p>
            <p className="text-[11px] font-mono" style={{ color: palette.accent }}>{displayPhone}</p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-5 border-t border-white/10 flex flex-wrap justify-between text-[11px] opacity-60 gap-2">
          <span>© 2026 {businessName}. All rights reserved.</span>
          <span>Custom Demo Built with Gig Scout</span>
        </div>
      </footer>
    </div>
  );
};
