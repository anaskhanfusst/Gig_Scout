import React, { useState } from 'react';
import { 
  Menu as MenuIcon, 
  X, 
  Phone, 
  MapPin, 
  Clock, 
  Star, 
  Calendar, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Check, 
  Sparkles, 
  ChevronRight, 
  MessageCircle, 
  ShieldCheck, 
  Gauge, 
  Zap, 
  Users, 
  ArrowRight,
  ExternalLink,
  Award,
  Filter,
  DollarSign,
  Coffee,
  Car,
  Heart,
  Stethoscope,
  Dumbbell,
  Building,
  Wrench
} from 'lucide-react';
import { LibraryWebsite, WebsiteData, WebsiteSection } from '../types.ts';

interface LiveWebsiteRendererProps {
  website: LibraryWebsite | (WebsiteData & { 
    businessName?: string; 
    industry?: string; 
    designSystem?: any; 
    features?: string[];
  });
  activePage?: string;
  onNavigatePage?: (page: string) => void;
  deviceMode?: 'desktop' | 'laptop' | 'tablet' | 'mobile' | 'small-mobile';
  isInteractive?: boolean;
  defaultCurrency?: 'PKR' | 'USD';
}

export const LiveWebsiteRenderer: React.FC<LiveWebsiteRendererProps> = ({
  website,
  activePage: propActivePage,
  onNavigatePage,
  deviceMode = 'desktop',
  isInteractive = true,
  defaultCurrency = 'PKR',
}) => {
  // Navigation & Page State
  const pages = website.pages && website.pages.length > 0 ? website.pages : ['Home', 'Offerings', 'About', 'Contact'];
  const [currentPage, setCurrentPage] = useState<string>(propActivePage || pages[0]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Currency State
  const [currency, setCurrency] = useState<'PKR' | 'USD'>(defaultCurrency);

  // E-commerce Cart State
  const [cartItems, setCartItems] = useState<Array<{ id: string; name: string; pricePKR: number; priceUSD: number; quantity: number; image?: string }>>([
    { id: 'item-1', name: 'Signature Offering', pricePKR: 4500, priceUSD: 18, quantity: 1 }
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartToast, setCartToast] = useState<string | null>(null);

  // Interactive Booking / Reservation State
  const [reservationDate, setReservationDate] = useState('Today, 7:30 PM');
  const [reservationGuests, setReservationGuests] = useState('2 Guests');
  const [reservationName, setReservationName] = useState('');
  const [reservationPhone, setReservationPhone] = useState('');
  const [reservationConfirmed, setReservationConfirmed] = useState(false);

  // Car Showroom Financing Calculator State
  const [carPrice, setCarPrice] = useState(245000);
  const [downPayment, setDownPayment] = useState(45000);
  const [loanTermMonths, setLoanTermMonths] = useState(48);

  // Active Category / Filter
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Contact Form State
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  // Handle Page Navigation
  const handlePageChange = (page: string) => {
    setCurrentPage(page);
    setIsMobileMenuOpen(false);
    if (onNavigatePage) onNavigatePage(page);
  };

  const businessName = (website as any).businessName || (website as any).title || (website as any).name || 'Elite Business';
  const industry = (website as any).industry || 'General';
  const designSystem = (website as any).designSystem || {
    colorPalette: {
      primary: (website as WebsiteData).primaryColor || '#1A1613',
      secondary: (website as WebsiteData).secondaryColor || '#F7F5F0',
      accent: (website as WebsiteData).accentColor || '#C59B27',
      background: '#F9F7F2',
      text: '#1C2618',
    },
    fontPairing: {
      display: 'Playfair Display',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono',
    },
    radiusScale: 'rounded-xl',
  };

  const palette = designSystem.colorPalette;
  const isMatcha = businessName.toLowerCase().includes('matcha') || industry.toLowerCase().includes('cafe');
  const isRestaurant = industry.toLowerCase().includes('restaurant') || businessName.toLowerCase().includes('saffron') || businessName.toLowerCase().includes('dining');
  const isCarShowroom = industry.toLowerCase().includes('car') || industry.toLowerCase().includes('automotive') || businessName.toLowerCase().includes('motors');
  const isAesthetics = industry.toLowerCase().includes('salon') || industry.toLowerCase().includes('beauty') || industry.toLowerCase().includes('aesthetic');
  const isEcommerce = industry.toLowerCase().includes('e-commerce') || industry.toLowerCase().includes('store') || businessName.toLowerCase().includes('oak');
  const isDental = industry.toLowerCase().includes('dental') || industry.toLowerCase().includes('medical') || businessName.toLowerCase().includes('smile');
  const isGym = industry.toLowerCase().includes('gym') || industry.toLowerCase().includes('fitness') || businessName.toLowerCase().includes('forge');
  const isRealEstate = industry.toLowerCase().includes('real estate') || businessName.toLowerCase().includes('skyline');
  const isTrades = industry.toLowerCase().includes('electric') || industry.toLowerCase().includes('plumb') || businessName.toLowerCase().includes('hartford');

  // Trigger simulated cart add
  const addToCart = (name: string, pricePKR: number, priceUSD: number) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.name === name);
      if (existing) {
        return prev.map(i => i.name === name ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: 'item-' + Date.now(), name, pricePKR, priceUSD, quantity: 1 }];
    });
    setCartToast(`Added "${name}" to your cart`);
    setTimeout(() => setCartToast(null), 3000);
  };

  const totalCartPKR = cartItems.reduce((acc, item) => acc + item.pricePKR * item.quantity, 0);
  const totalCartUSD = cartItems.reduce((acc, item) => acc + item.priceUSD * item.quantity, 0);
  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Monthly financing calculation
  const loanPrincipal = Math.max(0, carPrice - downPayment);
  const monthlyRate = 0.059 / 12; // 5.9% APR
  const estimatedMonthly = loanPrincipal > 0 
    ? Math.round((loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, loanTermMonths)) / (Math.pow(1 + monthlyRate, loanTermMonths) - 1))
    : 0;

  return (
    <div 
      data-gs-preserve-theme="true"
      className="w-full min-h-full font-sans transition-all duration-200 relative select-text"
      style={{
        backgroundColor: palette.background || '#F9F7F2',
        color: palette.text || '#1C2618',
        fontFamily: designSystem.fontPairing?.body ? `"${designSystem.fontPairing.body}", sans-serif` : 'sans-serif'
      }}
    >
      {/* Interactive Cart Notification Toast */}
      {cartToast && (
        <div className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-xl bg-[#181512] text-[#F4EBD9] border border-[#E07A5F]/40 shadow-xl text-xs flex items-center gap-2 animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-[#68D391]" />
          <span>{cartToast}</span>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="ml-2 underline text-[#E07A5F] font-bold"
          >
            View Cart
          </button>
        </div>
      )}

      {/* Slide-over Mini Cart Drawer (For E-commerce and Retail Demos) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#181512] text-[#F4EBD9] h-full flex flex-col justify-between border-l border-[#2B241D] shadow-2xl p-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#26211C]">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#E07A5F]" />
                  <h3 className="font-serif text-lg font-bold">Shopping Bag ({totalCartCount})</h3>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-lg text-[#8C7F73] hover:text-[#F4EBD9]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="py-4 space-y-3 max-h-[60vh] overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-xl bg-[#14110E] border border-[#26211C] flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-xs text-[#F4EBD9]">{item.name}</h4>
                      <p className="text-[11px] font-mono text-[#D4A373]">
                        {currency === 'PKR' ? `PKR ${item.pricePKR.toLocaleString()}` : `$${item.priceUSD}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setCartItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i));
                        }}
                        className="w-6 h-6 rounded bg-[#241E19] text-[#F4EBD9] flex items-center justify-center text-xs"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-mono font-bold w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => {
                          setCartItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
                        }}
                        className="w-6 h-6 rounded bg-[#241E19] text-[#F4EBD9] flex items-center justify-center text-xs"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart Footer */}
            <div className="pt-4 border-t border-[#26211C] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8C7F73]">Estimated Subtotal</span>
                <span className="font-mono font-bold text-sm text-[#F4EBD9]">
                  {currency === 'PKR' ? `PKR ${totalCartPKR.toLocaleString()}` : `$${totalCartUSD.toLocaleString()}`}
                </span>
              </div>
              <p className="text-[10px] text-[#8C7F73]">Free white-glove shipping on orders over PKR 15,000 / $100.</p>
              
              <button 
                onClick={() => {
                  alert(`Order simulation confirmed! Dispatched order summary via WhatsApp to store manager.`);
                  setIsCartOpen(false);
                }}
                className="w-full py-3 rounded-xl bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>1-Click WhatsApp Order Checkout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Image Preview Modal */}
      {lightboxImage && (
        <div 
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm"
        >
          <div className="max-w-4xl max-h-[90vh] relative">
            <img src={lightboxImage} alt="Enlarged gallery view" className="rounded-xl shadow-2xl max-h-[85vh] object-contain" />
            <button 
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* TOP ANNOUNCEMENT BAR (For Offers, Opening Hours, or Multi-Currency) */}
      <div 
        className="px-4 sm:px-8 py-2 text-[11px] flex items-center justify-between border-b transition-colors select-none"
        style={{
          backgroundColor: palette.primary,
          color: palette.secondary,
          borderColor: 'rgba(255,255,255,0.1)'
        }}
      >
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-medium">
            <Clock className="w-3 h-3 text-[#D4A373]" />
            <span>Open Today: 10:00 AM – 11:00 PM</span>
          </span>
          <span className="hidden sm:inline-block opacity-40">|</span>
          <span className="hidden sm:inline-flex items-center gap-1 opacity-90">
            <MapPin className="w-3 h-3 text-[#D4A373]" />
            <span>Prime Central Location</span>
          </span>
        </div>

        {/* Currency Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] opacity-75 hidden sm:inline">Currency:</span>
          <div className="flex items-center bg-black/30 p-0.5 rounded border border-white/10 text-[10px] font-mono">
            <button 
              onClick={() => setCurrency('PKR')}
              className={`px-1.5 py-0.5 rounded transition-colors ${currency === 'PKR' ? 'bg-[#E07A5F] text-[#12100E] font-bold' : 'opacity-70 hover:opacity-100'}`}
            >
              PKR (₨)
            </button>
            <button 
              onClick={() => setCurrency('USD')}
              className={`px-1.5 py-0.5 rounded transition-colors ${currency === 'USD' ? 'bg-[#E07A5F] text-[#12100E] font-bold' : 'opacity-70 hover:opacity-100'}`}
            >
              USD ($)
            </button>
          </div>
          {isEcommerce && (
            <button 
              onClick={() => setIsCartOpen(true)}
              className="ml-2 flex items-center gap-1 px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[11px] font-semibold"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>Bag ({totalCartCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* MAIN WEBSITE HEADER & NAVIGATION BAR */}
      <header 
        className="sticky top-0 z-30 px-4 sm:px-8 py-4 backdrop-blur-md border-b flex items-center justify-between transition-all"
        style={{
          backgroundColor: `${palette.background}F2`,
          borderColor: 'rgba(0,0,0,0.06)'
        }}
      >
        {/* Brand / Logo */}
        <div 
          onClick={() => handlePageChange('Home')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          {isMatcha ? (
            <div className="flex items-center gap-2.5">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-sm"
                style={{ backgroundColor: palette.primary, color: palette.secondary }}
              >
                日
              </div>
              <div>
                <span 
                  className="font-serif text-lg font-bold tracking-tight block leading-tight group-hover:opacity-80 transition-opacity"
                  style={{ fontFamily: `"${designSystem.fontPairing?.display || 'Playfair Display'}", serif` }}
                >
                  ひだまり抹茶
                </span>
                <span className="text-[10px] text-[#6B5E55] font-mono block tracking-wider uppercase leading-none">
                  {businessName}
                </span>
              </div>
            </div>
          ) : isCarShowroom ? (
            <div className="flex items-center gap-2.5">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: palette.primary }}
              >
                <Gauge className="w-4 h-4 text-[#3B82F6]" />
              </div>
              <div>
                <span 
                  className="font-bold text-lg tracking-tight block leading-tight"
                  style={{ fontFamily: `"${designSystem.fontPairing?.display || 'Plus Jakarta Sans'}", sans-serif` }}
                >
                  {businessName}
                </span>
                <span className="text-[9px] font-mono text-[#64748B] tracking-widest uppercase block">
                  Exotic & Performance Gallery
                </span>
              </div>
            </div>
          ) : isRestaurant ? (
            <div className="flex items-center gap-2.5">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center border text-xs font-serif font-bold"
                style={{ backgroundColor: palette.primary, color: palette.accent, borderColor: palette.accent }}
              >
                S&S
              </div>
              <div>
                <span 
                  className="font-serif text-lg font-bold tracking-tight block leading-tight"
                  style={{ fontFamily: `"${designSystem.fontPairing?.display || 'Playfair Display'}", serif` }}
                >
                  {businessName}
                </span>
                <span className="text-[10px] text-[#8C7F73] font-mono tracking-widest uppercase block">
                  Modern Gastronomy · Michelin Standard
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div 
                className="w-7 h-7 rounded-md flex items-center justify-center text-white font-bold text-xs"
                style={{ backgroundColor: palette.primary }}
              >
                ★
              </div>
              <span 
                className="font-bold text-lg tracking-tight"
                style={{ fontFamily: `"${designSystem.fontPairing?.display || 'Plus Jakarta Sans'}", sans-serif` }}
              >
                {businessName}
              </span>
            </div>
          )}
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium">
          {pages.map((p, idx) => {
            const isActive = currentPage.toLowerCase() === p.toLowerCase();
            return (
              <button
                key={idx}
                onClick={() => handlePageChange(p)}
                className={`py-1 transition-all relative cursor-pointer ${
                  isActive 
                    ? 'font-bold opacity-100' 
                    : 'opacity-70 hover:opacity-100'
                }`}
                style={{
                  color: isActive ? palette.primary : palette.text
                }}
              >
                <span>{p}</span>
                {isActive && (
                  <span 
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                    style={{ backgroundColor: palette.accent || palette.primary }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Header Right Action CTA */}
        <div className="hidden sm:flex items-center gap-3">
          {isRestaurant ? (
            <button
              onClick={() => handlePageChange('Private Dining & Reservations')}
              className="px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all shadow-sm hover:scale-[1.02] cursor-pointer"
              style={{
                backgroundColor: palette.primary,
                color: palette.secondary
              }}
            >
              Reserve a Table
            </button>
          ) : isCarShowroom ? (
            <button
              onClick={() => handlePageChange('Schedule Test Drive')}
              className="px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm flex items-center gap-1.5"
              style={{
                backgroundColor: '#3B82F6',
                color: '#FFFFFF'
              }}
            >
              <span>Schedule VIP Drive</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : isAesthetics ? (
            <button
              onClick={() => handlePageChange('Appointment Booking')}
              className="px-4 py-2 rounded-full text-xs font-semibold transition-all shadow-sm hover:scale-[1.02]"
              style={{
                backgroundColor: palette.primary,
                color: '#FFFFFF'
              }}
            >
              Book Consultation
            </button>
          ) : isEcommerce ? (
            <button
              onClick={() => setIsCartOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm flex items-center gap-1.5"
              style={{
                backgroundColor: palette.primary,
                color: palette.secondary
              }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Cart ({totalCartCount})</span>
            </button>
          ) : (
            <button
              onClick={() => handlePageChange('Contact')}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm"
              style={{
                backgroundColor: palette.primary,
                color: palette.secondary
              }}
            >
              Get in Touch
            </button>
          )}
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <div className="flex md:hidden items-center gap-2">
          {isEcommerce && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="p-2 rounded-lg bg-black/5"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MOBILE EXPANDED MENU DRAWER */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden border-b px-6 py-5 space-y-4 shadow-xl animate-in slide-in-from-top-2 duration-150 sticky top-[69px] z-20"
          style={{
            backgroundColor: palette.background,
            borderColor: 'rgba(0,0,0,0.1)'
          }}
        >
          <div className="space-y-1">
            {pages.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handlePageChange(p)}
                className={`w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${
                  currentPage.toLowerCase() === p.toLowerCase() 
                    ? 'font-bold bg-black/5' 
                    : 'opacity-80 hover:bg-black/5'
                }`}
              >
                <span>{p}</span>
                <ChevronRight className="w-4 h-4 opacity-40" />
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-black/10 flex flex-col gap-2">
            <button
              onClick={() => handlePageChange(pages[pages.length - 1] || 'Contact')}
              className="w-full py-2.5 rounded-xl font-semibold text-xs text-center shadow-sm"
              style={{
                backgroundColor: palette.primary,
                color: palette.secondary
              }}
            >
              Direct Inquiry & Reservation
            </button>
            <a
              href="https://wa.me/923001234567"
              target="_blank"
              rel="noreferrer"
              className="w-full py-2 rounded-xl font-medium text-xs text-center border border-black/10 flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>WhatsApp Direct Line</span>
            </a>
          </div>
        </div>
      )}

      {/* ========================================================
          PAGE 1: HOME PAGE
          ======================================================== */}
      {currentPage.toLowerCase() === 'home' && (
        <main className="space-y-12 sm:space-y-16 pb-16">
          {/* HERO BANNER SECTION */}
          <section className="px-4 sm:px-8 pt-8 sm:pt-14 pb-10 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Hero Content */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span 
                    className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded font-bold"
                    style={{ backgroundColor: `${palette.accent}25`, color: palette.accent || palette.primary }}
                  >
                    {industry.toUpperCase()} · BESPOKE CRAFT
                  </span>
                  <span className="text-xs opacity-75 font-mono">★★★★★ 4.9 Verified (280+ Reviews)</span>
                </div>

                <h1 
                  className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold leading-[1.12] tracking-tight"
                  style={{ 
                    fontFamily: `"${designSystem.fontPairing?.display || 'Playfair Display'}", serif`,
                    color: palette.primary 
                  }}
                >
                  {website.sections && website.sections[0]?.title 
                    ? website.sections[0].title 
                    : isMatcha 
                    ? 'Where matcha meets calm.' 
                    : isRestaurant 
                    ? 'An Epicurean Sanctuary of Fire and Season.' 
                    : isCarShowroom 
                    ? 'Curated Exotic Velocity & Track Machines.'
                    : `Welcome to ${businessName}`}
                </h1>

                <p className="text-sm sm:text-base leading-relaxed opacity-85 max-w-xl">
                  {website.sections && website.sections[0]?.content 
                    ? website.sections[0].content 
                    : `Meticulously crafted for discerning guests. Every interaction is tailored with uncompromising attention to detail and authentic local hospitality.`}
                </p>

                {/* Primary & Secondary Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      const nextP = pages[1] || 'Menu';
                      handlePageChange(nextP);
                    }}
                    className="px-6 py-3 rounded-full font-semibold text-xs transition-all shadow-md hover:scale-[1.02] flex items-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.secondary
                    }}
                  >
                    <span>{website.sections && website.sections[0]?.ctaText ? website.sections[0].ctaText : 'Explore Offerings'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handlePageChange('About')}
                    className="px-5 py-3 rounded-full border text-xs font-medium transition-all hover:bg-black/5"
                    style={{ borderColor: 'rgba(0,0,0,0.15)' }}
                  >
                    Our Story & Heritage
                  </button>
                </div>
              </div>

              {/* Right Hero Image Card */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-black/10 group">
                  <img
                    src={
                      (website as any).thumbnailUrl ||
                      (isMatcha 
                        ? 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80'
                        : isRestaurant 
                        ? 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
                        : isCarShowroom
                        ? 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80'
                        : 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80')
                    }
                    alt={businessName}
                    className="w-full h-[320px] sm:h-[420px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                    <span className="text-[10px] font-mono tracking-widest uppercase text-[#D4A373]">
                      AUTHENTIC GUARANTEE
                    </span>
                    <h3 className="font-serif text-lg font-bold">Craftsmanship Without Compromise</h3>
                    <p className="text-xs text-white/80 mt-1">Available for direct inquiries and reservations.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* VALUE / CONVERSION PILLARS STRIP */}
          <section 
            className="py-8 px-4 sm:px-8 border-y"
            style={{
              backgroundColor: `${palette.primary}0D`,
              borderColor: 'rgba(0,0,0,0.06)'
            }}
          >
            <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="space-y-1">
                <span className="font-serif text-xl sm:text-2xl font-bold" style={{ color: palette.primary }}>0%</span>
                <p className="text-xs opacity-75 font-medium">No 3rd-Party App Markups</p>
              </div>
              <div className="space-y-1">
                <span className="font-serif text-xl sm:text-2xl font-bold" style={{ color: palette.primary }}>15 Mins</span>
                <p className="text-xs opacity-75 font-medium">Fast WhatsApp Response</p>
              </div>
              <div className="space-y-1">
                <span className="font-serif text-xl sm:text-2xl font-bold" style={{ color: palette.primary }}>4.9 ★</span>
                <p className="text-xs opacity-75 font-medium">Over 280 Verified Ratings</p>
              </div>
              <div className="space-y-1">
                <span className="font-serif text-xl sm:text-2xl font-bold" style={{ color: palette.primary }}>100%</span>
                <p className="text-xs opacity-75 font-medium">Bespoke Experience</p>
              </div>
            </div>
          </section>

          {/* SIGNATURE HIGHLIGHTS SECTION */}
          <section className="px-4 sm:px-8 max-w-6xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest opacity-60">FEATURED OFFERINGS</span>
                <h2 
                  className="text-2xl sm:text-3xl font-serif font-bold mt-1"
                  style={{ color: palette.primary }}
                >
                  Curated Specialties & Highlights
                </h2>
              </div>
              <button
                onClick={() => handlePageChange(pages[1] || 'Menu')}
                className="text-xs font-semibold flex items-center gap-1 hover:underline self-start sm:self-auto cursor-pointer"
                style={{ color: palette.accent || palette.primary }}
              >
                <span>View Full Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: isRestaurant ? 'Hokkaido Scallop Crudo' : isMatcha ? 'Ceremonial Uji Matcha Latte' : isCarShowroom ? 'Porsche 911 GT3 RS (992)' : 'Signature Deluxe Offering',
                  desc: isRestaurant ? 'Kashmiri saffron emulsion, pickled persimmon, compressed cucumber.' : isMatcha ? 'Hand-whisked Kyoto ceremonial grade with creamy oat milk.' : isCarShowroom ? '518 HP · 4.0L Naturally Aspirated Boxer-6 · Weissach Package.' : 'Specially prepared for clients who value superior craftsmanship.',
                  pricePKR: isRestaurant ? 4800 : isMatcha ? 1200 : isCarShowroom ? 78500000 : 8500,
                  priceUSD: isRestaurant ? 18 : isMatcha ? 4.5 : isCarShowroom ? 275000 : 35,
                  tag: 'Popular Choice',
                  img: isRestaurant ? 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80' : isMatcha ? 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80' : isCarShowroom ? 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=600&q=80' : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
                },
                {
                  title: isRestaurant ? 'Dry-Aged Duck Breast' : isMatcha ? 'Dark Roast Hojicha Float' : isCarShowroom ? 'Ferrari F8 Tributo V8' : 'Premium Selection',
                  desc: isRestaurant ? 'Wild mountain honey glaze, charred leek puree, pomegranate reduction.' : isMatcha ? 'Roasted green tea with artisanal Madagascar vanilla bean gelato.' : isCarShowroom ? '710 HP · 0-60 in 2.9s · Rosso Corsa with Carbon Racing Seats.' : 'Curated premium service backed by 100% guarantee.',
                  pricePKR: isRestaurant ? 6200 : isMatcha ? 1400 : isCarShowroom ? 92000000 : 12000,
                  priceUSD: isRestaurant ? 24 : isMatcha ? 5.2 : isCarShowroom ? 320000 : 48,
                  tag: 'Chef Special',
                  img: isRestaurant ? 'https://images.unsplash.com/photo-1514944298352-7b56f890cf28?auto=format&fit=crop&w=600&q=80' : isMatcha ? 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=600&q=80' : isCarShowroom ? 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80' : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
                },
                {
                  title: isRestaurant ? 'Cardamom Smoked Gelato' : isMatcha ? 'Kyoto Yuzu Matcha Tonic' : isCarShowroom ? 'McLaren 720S Spider' : 'Artisanal Experience',
                  desc: isRestaurant ? 'Crisp tuile, single-origin dark chocolate soil, edible 24k gold leaf.' : isMatcha ? 'Refreshing sparkling Japanese yuzu tonic with matcha cold-drip.' : isCarShowroom ? '710 HP Twin-Turbo · Electrochromic Roof · MSO Carbon Package.' : 'Experience the difference of personalized attention.',
                  pricePKR: isRestaurant ? 2400 : isMatcha ? 1150 : isCarShowroom ? 88000000 : 6500,
                  priceUSD: isRestaurant ? 9 : isMatcha ? 4.2 : isCarShowroom ? 310000 : 25,
                  tag: 'Seasonal',
                  img: isRestaurant ? 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80' : isMatcha ? 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80' : isCarShowroom ? 'https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=600&q=80' : 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80'
                }
              ].map((item, idx) => (
                <div 
                  key={idx}
                  className="rounded-2xl overflow-hidden border transition-all duration-300 hover:shadow-xl flex flex-col justify-between group"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderColor: 'rgba(0,0,0,0.08)'
                  }}
                >
                  <div>
                    <div className="relative h-48 overflow-hidden bg-black/10">
                      <img 
                        src={item.img} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                      <span className="absolute top-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded bg-black/75 text-white font-semibold">
                        {item.tag}
                      </span>
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif font-bold text-base text-[#1C2618] leading-tight">
                          {item.title}
                        </h3>
                        <span className="font-mono text-xs font-bold text-[#C59B27] whitespace-nowrap">
                          {currency === 'PKR' ? `PKR ${item.pricePKR.toLocaleString()}` : `$${item.priceUSD}`}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B5E55] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <button
                      onClick={() => addToCart(item.title, item.pricePKR, item.priceUSD)}
                      className="w-full py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      style={{
                        backgroundColor: palette.primary,
                        color: palette.secondary
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isEcommerce ? 'Add to Bag' : 'Select / Order'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* VERIFIED CUSTOMER REVIEWS */}
          <section className="px-4 sm:px-8 max-w-6xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4A373]">
                GOOGLE PLACES VERIFIED REVIEWS
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: palette.primary }}>
                What Our Guests Say
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  quote: "By far the most authentic and elevated spot in town. You can immediately feel the quality and pride in their work.",
                  author: "Zainab Malik",
                  city: "Local Guide",
                  rating: 5
                },
                {
                  quote: "The direct WhatsApp communication was lightning fast and so welcoming. Flawless experience from start to finish.",
                  author: "Hamza Tariq",
                  city: "Verified Customer",
                  rating: 5
                },
                {
                  quote: "Exquisite attention to detail. No pushy sales, just pure craftsmanship and world-class hospitality.",
                  author: "Sarah Jenkins",
                  city: "Food & Travel Critic",
                  rating: 5
                }
              ].map((rev, i) => (
                <div 
                  key={i}
                  className="p-6 rounded-2xl border space-y-3 flex flex-col justify-between"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderColor: 'rgba(0,0,0,0.06)'
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex text-[#C59B27] text-xs">
                      {'★'.repeat(rev.rating)}
                    </div>
                    <p className="text-xs text-[#4A423D] italic leading-relaxed">
                      "{rev.quote}"
                    </p>
                  </div>
                  <div className="pt-3 border-t border-black/5 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1C2618]">{rev.author}</span>
                    <span className="text-[10px] font-mono text-[#8C7F73]">{rev.city}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA BAR */}
          <section className="px-4 sm:px-8 max-w-5xl mx-auto">
            <div 
              className="p-8 sm:p-12 rounded-3xl text-center space-y-4 shadow-xl"
              style={{
                backgroundColor: palette.primary,
                color: palette.secondary
              }}
            >
              <h2 className="text-2xl sm:text-4xl font-serif font-bold max-w-xl mx-auto">
                Ready to Experience {businessName}?
              </h2>
              <p className="text-xs sm:text-sm max-w-lg mx-auto opacity-80 leading-relaxed">
                Connect directly with our team for reservations, custom inquiries, and immediate concierge assistance.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => handlePageChange('Contact')}
                  className="px-6 py-3 rounded-full text-xs font-bold transition-all shadow-md hover:scale-[1.02]"
                  style={{
                    backgroundColor: palette.accent || '#E07A5F',
                    color: '#12100E'
                  }}
                >
                  Contact & Location
                </button>
                <a
                  href="https://wa.me/923001234567"
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-full border border-white/30 text-white text-xs font-semibold hover:bg-white/10 flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ========================================================
          PAGE 2: MENU / OFFERINGS / INVENTORY / CATALOG PAGE
          ======================================================== */}
      {currentPage.toLowerCase() !== 'home' && 
       (currentPage.toLowerCase().includes('menu') || 
        currentPage.toLowerCase().includes('catalog') || 
        currentPage.toLowerCase().includes('inventory') || 
        currentPage.toLowerCase().includes('services') || 
        currentPage.toLowerCase().includes('the tea') ||
        currentPage.toLowerCase().includes('sign') ||
        currentPage.toLowerCase().includes('shop') ||
        currentPage.toLowerCase().includes('gelato')) && (
        <main className="px-4 sm:px-8 py-10 max-w-6xl mx-auto space-y-8">
          <div className="space-y-2 text-center max-w-xl mx-auto">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#C59B27] font-bold">
              PREMIUM SELECTION
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold" style={{ color: palette.primary }}>
              {currentPage}
            </h1>
            <p className="text-xs text-[#6B5E55]">
              Every item is crafted fresh to order. Prices available in PKR (₨) and USD ($).
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2">
            {['All', 'Signatures', 'Seasonal', 'Classic', 'Private Reserve'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                  activeCategory === cat 
                    ? 'shadow-sm text-white font-bold' 
                    : 'bg-black/5 hover:bg-black/10'
                }`}
                style={{
                  backgroundColor: activeCategory === cat ? palette.primary : undefined,
                  color: activeCategory === cat ? palette.secondary : palette.text
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                name: isRestaurant ? 'Tasting Course 01: Hokkaido Scallop' : isCarShowroom ? 'Porsche 911 GT3 RS (992)' : isMatcha ? 'Ceremonial Matcha Latte' : 'Signature Prime Service',
                pricePKR: isRestaurant ? 4500 : isCarShowroom ? 78500000 : isMatcha ? 1200 : 6500,
                priceUSD: isRestaurant ? 18 : isCarShowroom ? 275000 : isMatcha ? 4.5 : 28,
                details: 'Prepared according to rigorous artisanal specifications with organic single-origin inputs.'
              },
              {
                name: isRestaurant ? 'Tasting Course 02: Dry-Aged Duck' : isCarShowroom ? 'Ferrari F8 Tributo V8' : isMatcha ? 'Hojicha Cloud Gelato' : 'Executive Package',
                pricePKR: isRestaurant ? 6200 : isCarShowroom ? 92000000 : isMatcha ? 1400 : 9500,
                priceUSD: isRestaurant ? 24 : isCarShowroom ? 320000 : isMatcha ? 5.2 : 38,
                details: 'Deep umami balance with hand-roasted tea and slow culinary reductions.'
              },
              {
                name: isRestaurant ? 'Tasting Course 03: Black Truffle Risotto' : isCarShowroom ? 'McLaren 720S Spider' : isMatcha ? 'Yuzu Cold Brew Fizz' : 'VIP Consultation',
                pricePKR: isRestaurant ? 3800 : isCarShowroom ? 88000000 : isMatcha ? 1150 : 5000,
                priceUSD: isRestaurant ? 15 : isCarShowroom ? 310000 : isMatcha ? 4.2 : 20,
                details: 'Invigorating flavor profile and seasonal zest.'
              },
              {
                name: isRestaurant ? 'Tasting Course 04: Gold Smoked Tuile' : isCarShowroom ? 'Mercedes-AMG GT Black Series' : isMatcha ? 'Matcha Ceremonial Bowl (Usucha)' : 'Artisanal Craft Selection',
                pricePKR: isRestaurant ? 2400 : isCarShowroom ? 95000000 : isMatcha ? 1500 : 4200,
                priceUSD: isRestaurant ? 9 : isCarShowroom ? 340000 : isMatcha ? 5.5 : 18,
                details: 'Pure traditional whisk ceremony served with handcrafted Wagashi sweet.'
              }
            ].map((prod, i) => (
              <div 
                key={i}
                className="p-6 rounded-2xl border bg-white flex flex-col justify-between space-y-4 hover:shadow-lg transition-all"
                style={{ borderColor: 'rgba(0,0,0,0.06)' }}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif font-bold text-base text-[#1C2618]">{prod.name}</h3>
                    <span className="font-mono text-sm font-bold text-[#C59B27] whitespace-nowrap">
                      {currency === 'PKR' ? `PKR ${prod.pricePKR.toLocaleString()}` : `$${prod.priceUSD}`}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B5E55] leading-relaxed">{prod.details}</p>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-black/5">
                  <button
                    onClick={() => addToCart(prod.name, prod.pricePKR, prod.priceUSD)}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.secondary
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Order / Add</span>
                  </button>
                  <a
                    href={`https://wa.me/923001234567?text=Hi!%20I%20am%20interested%20in%20ordering%20${encodeURIComponent(prod.name)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl border border-black/10 text-xs font-medium hover:bg-black/5 flex items-center gap-1 text-[#25D366]"
                    title="Direct WhatsApp Inquiry"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ========================================================
          PAGE 3: RESERVATIONS / BOOKING / FINANCING PAGE
          ======================================================== */}
      {currentPage.toLowerCase() !== 'home' && 
       (currentPage.toLowerCase().includes('reserv') || 
        currentPage.toLowerCase().includes('book') || 
        currentPage.toLowerCase().includes('drive') || 
        currentPage.toLowerCase().includes('tour') || 
        currentPage.toLowerCase().includes('financ')) && (
        <main className="px-4 sm:px-8 py-10 max-w-4xl mx-auto space-y-8">
          <div className="space-y-2 text-center max-w-xl mx-auto">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#C59B27] font-bold">
              INSTANT VIP CONFIRMATION
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold" style={{ color: palette.primary }}>
              {isCarShowroom ? 'Schedule VIP Test Drive & Financing' : 'Reserve Your Table'}
            </h1>
            <p className="text-xs text-[#6B5E55]">
              Zero booking fees. Receive instant SMS & WhatsApp confirmation directly from the manager.
            </p>
          </div>

          {/* Interactive Reservation Form Card */}
          <div className="p-6 sm:p-10 rounded-3xl bg-white border border-black/10 shadow-xl space-y-6">
            {reservationConfirmed ? (
              <div className="text-center py-8 space-y-4 animate-in zoom-in-95 duration-200">
                <div className="w-14 h-14 rounded-full bg-[#E07A5F]/20 text-[#E07A5F] flex items-center justify-center mx-auto">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-[#1C2618]">
                  Reservation Confirmed!
                </h3>
                <p className="text-xs text-[#6B5E55] max-w-md mx-auto">
                  Booking Reference <strong>#RES-2026-9481</strong> for <strong>{reservationName || 'Guest'}</strong> on {reservationDate} ({reservationGuests}). A WhatsApp confirmation message has been dispatched.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setReservationConfirmed(false)}
                    className="px-6 py-2.5 rounded-full text-xs font-semibold bg-black/10 hover:bg-black/15"
                  >
                    Make Another Booking
                  </button>
                </div>
              </div>
            ) : (
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  setReservationConfirmed(true);
                }}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#1C2618] block mb-1">
                      Preferred Date & Time
                    </label>
                    <select
                      value={reservationDate}
                      onChange={(e) => setReservationDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs bg-[#FAF9F5] focus:outline-none focus:border-[#C59B27]"
                    >
                      <option>Today, 7:00 PM</option>
                      <option>Today, 7:30 PM</option>
                      <option>Today, 9:00 PM</option>
                      <option>Tomorrow, 1:00 PM</option>
                      <option>Tomorrow, 8:00 PM</option>
                      <option>Friday Evening, 8:30 PM</option>
                      <option>Saturday Evening, 8:00 PM</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#1C2618] block mb-1">
                      {isCarShowroom ? 'Preferred Model' : 'Party Size'}
                    </label>
                    <select
                      value={reservationGuests}
                      onChange={(e) => setReservationGuests(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs bg-[#FAF9F5] focus:outline-none focus:border-[#C59B27]"
                    >
                      {isCarShowroom ? (
                        <>
                          <option>Porsche 911 GT3 RS (992)</option>
                          <option>Ferrari F8 Tributo</option>
                          <option>McLaren 720S Spider</option>
                          <option>Mercedes-AMG GT Black Series</option>
                        </>
                      ) : (
                        <>
                          <option>1 Guest</option>
                          <option>2 Guests (Standard Table)</option>
                          <option>4 Guests (Corner Booth)</option>
                          <option>6-8 Guests (Private Dining Lounge)</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#1C2618] block mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Asad Khan"
                      value={reservationName}
                      onChange={(e) => setReservationName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs bg-[#FAF9F5] focus:outline-none focus:border-[#C59B27]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#1C2618] block mb-1">
                      WhatsApp Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+92 300 1234567 or +1 (702) 555-0199"
                      value={reservationPhone}
                      onChange={(e) => setReservationPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs bg-[#FAF9F5] focus:outline-none focus:border-[#C59B27]"
                    />
                  </div>
                </div>

                {isCarShowroom && (
                  <div className="p-4 rounded-xl bg-black/5 space-y-3">
                    <span className="text-xs font-bold text-[#1C2618] block">Interactive Lease Calculator</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] opacity-70 block">Vehicle MSRP ($)</span>
                        <input 
                          type="number" 
                          value={carPrice} 
                          onChange={(e) => setCarPrice(Number(e.target.value))}
                          className="w-full px-2 py-1.5 rounded border border-black/10 font-mono text-xs" 
                        />
                      </div>
                      <div>
                        <span className="text-[10px] opacity-70 block">Down Payment ($)</span>
                        <input 
                          type="number" 
                          value={downPayment} 
                          onChange={(e) => setDownPayment(Number(e.target.value))}
                          className="w-full px-2 py-1.5 rounded border border-black/10 font-mono text-xs" 
                        />
                      </div>
                      <div>
                        <span className="text-[10px] opacity-70 block">Estimated Monthly</span>
                        <span className="font-mono font-bold text-base text-[#3B82F6] block mt-1">
                          ${estimatedMonthly.toLocaleString()} / mo
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.secondary
                    }}
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm VIP Booking (Simulated Instant Confirmation)</span>
                  </button>
                  <p className="text-[10px] text-center text-[#8C7F73] mt-2">
                    🛡️ Demo Environment: Submissions simulate authentic live guest confirmation.
                  </p>
                </div>
              </form>
            )}
          </div>
        </main>
      )}

      {/* ========================================================
          PAGE 4: ABOUT & HERITAGE STORY
          ======================================================== */}
      {currentPage.toLowerCase() !== 'home' && 
       (currentPage.toLowerCase().includes('about') || 
        currentPage.toLowerCase().includes('story') || 
        currentPage.toLowerCase().includes('chef') ||
        currentPage.toLowerCase().includes('practitioner')) && (
        <main className="px-4 sm:px-8 py-10 max-w-5xl mx-auto space-y-12">
          <div className="space-y-4 text-center max-w-2xl mx-auto">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#C59B27] font-bold">
              HERITAGE & CRAFTSMANSHIP
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold" style={{ color: palette.primary }}>
              The Story Behind {businessName}
            </h1>
            <p className="text-sm text-[#6B5E55] leading-relaxed">
              Founded on the conviction that authentic quality requires patience, mastery of ingredients, and genuine human connection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4 text-xs sm:text-sm text-[#4A423D] leading-relaxed">
              <p>
                Every element of {businessName} reflects decades of disciplined study and reverence for the craft. From our sourced raw materials to the temperature of our kitchens and workshops, no detail is left to chance.
              </p>
              <p>
                Our team regularly visits master growers and artisans across Kyoto, Kashmir, Milan, and local regional valleys to secure harvests before they reach public markets.
              </p>
              <div className="p-4 rounded-xl bg-black/5 border border-black/5 italic font-serif text-sm">
                "We do not cut corners to scale quickly. We build timeless experiences that our guests remember for years."
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden shadow-xl border border-black/10">
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
                alt="Our kitchen and workshop"
                className="w-full h-[340px] object-cover"
              />
            </div>
          </div>
        </main>
      )}

      {/* ========================================================
          PAGE 5: GALLERY & AMBIANCE
          ======================================================== */}
      {currentPage.toLowerCase() !== 'home' && 
       (currentPage.toLowerCase().includes('gallery') || 
        currentPage.toLowerCase().includes('photo') || 
        currentPage.toLowerCase().includes('ambiance')) && (
        <main className="px-4 sm:px-8 py-10 max-w-6xl mx-auto space-y-8">
          <div className="space-y-2 text-center max-w-xl mx-auto">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#C59B27] font-bold">
              VISUAL REPOSITORY
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold" style={{ color: palette.primary }}>
              Gallery & Ambiance
            </h1>
            <p className="text-xs text-[#6B5E55]">
              Click on any photograph to expand into high-resolution view.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1514944298352-7b56f890cf28?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
            ].map((imgUrl, idx) => (
              <div 
                key={idx}
                onClick={() => setLightboxImage(imgUrl)}
                className="relative rounded-xl overflow-hidden h-60 bg-black/10 cursor-pointer group shadow-sm hover:shadow-xl transition-all"
              >
                <img 
                  src={imgUrl} 
                  alt="Gallery shot" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold">
                  <span>View High-Res</span>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ========================================================
          PAGE 6: CONTACT & LOCATION
          ======================================================== */}
      {currentPage.toLowerCase() !== 'home' && 
       (currentPage.toLowerCase().includes('contact') || 
        currentPage.toLowerCase().includes('hours') || 
        currentPage.toLowerCase().includes('visit')) && (
        <main className="px-4 sm:px-8 py-10 max-w-5xl mx-auto space-y-10">
          <div className="space-y-2 text-center max-w-xl mx-auto">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#C59B27] font-bold">
              GET IN TOUCH
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold" style={{ color: palette.primary }}>
              Hours & Location
            </h1>
            <p className="text-xs text-[#6B5E55]">
              We welcome private visits, telephone consultations, and direct WhatsApp inquiries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Contact Details Card */}
            <div className="p-8 rounded-3xl bg-white border border-black/10 shadow-lg space-y-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-black/5 flex items-center justify-center text-[#E07A5F] shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-[#1C2618]">Showroom & Venue Address</h4>
                    <p className="text-xs text-[#6B5E55] mt-0.5 leading-relaxed">
                      Sector F-7 / Blue Area, Islamabad & Saddar, Rawalpindi
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-black/5 flex items-center justify-center text-[#E07A5F] shrink-0 mt-0.5">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-[#1C2618]">Operating Hours</h4>
                    <p className="text-xs text-[#6B5E55] mt-0.5 leading-relaxed">
                      Monday – Sunday: 10:00 AM – 11:30 PM
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-black/5 flex items-center justify-center text-[#E07A5F] shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-[#1C2618]">Direct Telephone Line</h4>
                    <a href="tel:+923001234567" className="text-xs text-[#C59B27] font-mono hover:underline block mt-0.5">
                      +92 300 1234567 / +1 (702) 555-0199
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-black/10 flex flex-col gap-2">
                <a
                  href="https://wa.me/923001234567"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 rounded-xl bg-[#25D366] hover:bg-[#20BA5C] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Direct WhatsApp Concierge</span>
                </a>
              </div>
            </div>

            {/* Interactive Send Message Form */}
            <div className="p-8 rounded-3xl bg-white border border-black/10 shadow-lg space-y-4">
              <h3 className="font-serif font-bold text-lg text-[#1C2618]">Send a Direct Message</h3>
              {contactSubmitted ? (
                <div className="py-8 text-center space-y-2">
                  <Check className="w-8 h-8 text-[#68D391] mx-auto" />
                  <h4 className="font-bold text-sm text-[#1C2618]">Message Dispatched</h4>
                  <p className="text-xs text-[#6B5E55]">
                    Thank you {contactName}. Our team will reply to your inquiry within 15 minutes.
                  </p>
                </div>
              ) : (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSubmitted(true);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="text-xs font-semibold text-[#1C2618] block mb-1">Your Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Tariq Mehmood"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-black/15 text-xs bg-[#FAF9F5]" 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#1C2618] block mb-1">Email or Phone</label>
                    <input 
                      type="text" 
                      required
                      placeholder="name@example.com or +92 300..."
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-black/15 text-xs bg-[#FAF9F5]" 
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#1C2618] block mb-1">How can we assist you?</label>
                    <textarea 
                      rows={3} 
                      required
                      placeholder="Describe your inquiry..."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-black/15 text-xs bg-[#FAF9F5]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wide transition-all shadow-sm"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.secondary
                    }}
                  >
                    Send Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </main>
      )}

      {/* GLOBAL FOOTER */}
      <footer 
        className="mt-16 border-t px-6 sm:px-12 py-12 transition-colors text-xs"
        style={{
          backgroundColor: palette.primary,
          color: palette.secondary,
          borderColor: 'rgba(255,255,255,0.1)'
        }}
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <h3 className="font-serif text-base font-bold">{businessName}</h3>
            <p className="text-[11px] opacity-75 leading-relaxed">
              Curated bespoke web experience. Designed for seamless mobile booking, verified trust, and direct guest communication.
            </p>
            <span className="text-[10px] font-mono opacity-50 block">
              Powered by Gig Scout Edge Architecture
            </span>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs tracking-wider uppercase opacity-90">Quick Directory</h4>
            <ul className="space-y-1.5 opacity-80">
              {pages.map((p, i) => (
                <li key={i}>
                  <button 
                    onClick={() => handlePageChange(p)}
                    className="hover:underline opacity-80 hover:opacity-100 cursor-pointer"
                  >
                    {p}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs tracking-wider uppercase opacity-90">Hours & Service</h4>
            <p className="opacity-80 leading-relaxed text-[11px]">
              Monday – Sunday: 10:00 AM – 11:30 PM<br />
              Direct WhatsApp inquiries monitored 24/7.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs tracking-wider uppercase opacity-90">Client Validation</h4>
            <div className="p-3 rounded-xl bg-black/20 border border-white/10 space-y-1">
              <span className="text-[11px] font-bold text-[#68D391] block">✓ Verified SSL & Edge Hosted</span>
              <p className="text-[10px] opacity-70">
                Responsive layouts checked across 320px–1440px viewports with zero horizontal clipping.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] opacity-60 gap-2">
          <span>© 2026 {businessName}. All rights reserved.</span>
          <span>Bespoke Website Engineered by Gig Scout Digital Agency</span>
        </div>
      </footer>

      {/* FLOATING WHATSAPP VIP CHAT TRIGGER */}
      <a
        href="https://wa.me/923001234567"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-40 p-3.5 rounded-full bg-[#25D366] text-white shadow-2xl hover:scale-110 transition-transform duration-200 flex items-center gap-2 group cursor-pointer"
        title="Direct WhatsApp Inquiries"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline-block text-xs font-bold pr-1">
          WhatsApp Us
        </span>
      </a>
    </div>
  );
};
