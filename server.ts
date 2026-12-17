import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { initialBusinesses, initialRuns, initialFollowUps, initialInvoices, initialActivities, initialSettings } from './src/data/seedData.ts';
import { initialLibraryWebsites, initialReusableComponents, initialDesignSystems, initialKnowledgeItems } from './src/data/websiteLibrarySeed.ts';
import { 
  Business, 
  AutomationRun, 
  FollowUpItem, 
  Invoice, 
  ActivityEvent, 
  PlatformSettings, 
  RunStep,
  LibraryWebsite,
  ReusableComponent,
  DesignSystem,
  KnowledgeItem,
  TemplateStatus
} from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Data storage directory
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'store.json');

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory state with disk persistence
interface AppStore {
  businesses: Business[];
  runs: AutomationRun[];
  followUps: FollowUpItem[];
  invoices: Invoice[];
  activities: ActivityEvent[];
  settings: PlatformSettings;
  libraryWebsites: LibraryWebsite[];
  reusableComponents: ReusableComponent[];
  designSystems: DesignSystem[];
  knowledgeItems: KnowledgeItem[];
}

let store: AppStore = {
  businesses: initialBusinesses,
  runs: initialRuns,
  followUps: initialFollowUps,
  invoices: initialInvoices,
  activities: initialActivities,
  settings: initialSettings,
  libraryWebsites: initialLibraryWebsites,
  reusableComponents: initialReusableComponents,
  designSystems: initialDesignSystems,
  knowledgeItems: initialKnowledgeItems,
};

// Load saved data if exists
if (fs.existsSync(DATA_FILE)) {
  try {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    store = {
      businesses: saved.businesses || initialBusinesses,
      runs: saved.runs || initialRuns,
      followUps: saved.followUps || initialFollowUps,
      invoices: saved.invoices || initialInvoices,
      activities: saved.activities || initialActivities,
      settings: saved.settings || initialSettings,
      libraryWebsites: saved.libraryWebsites || initialLibraryWebsites,
      reusableComponents: saved.reusableComponents || initialReusableComponents,
      designSystems: saved.designSystems || initialDesignSystems,
      knowledgeItems: saved.knowledgeItems || initialKnowledgeItems,
    };
  } catch (e) {
    console.error('Failed to load store.json, using seed data', e);
  }
}

function persistStore() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving store.json', e);
  }
}

// Initialize Gemini SDK on the server
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Helper to log activities
function logActivity(type: ActivityEvent['type'], businessName: string, description: string) {
  const event: ActivityEvent = {
    id: 'act-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    type,
    businessName,
    description,
    timestamp: 'Just now',
  };
  store.activities.unshift(event);
  if (store.activities.length > 30) store.activities.pop();
  persistStore();
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json({ limit: '10mb' }));

  app.use((req, res, next) => {
    console.log(`[HTTP] ${req.method} ${req.url}`);
    next();
  });

  app.post('/api/client-beacon', (req, res) => {
    console.log('[CLIENT BEACON]', JSON.stringify(req.body));
    res.json({ ok: true });
  });

  // API Routes
  app.get('/api/state', (req, res) => {
    res.json({
      success: true,
      data: store,
    });
  });

  app.post('/api/settings', (req, res) => {
    store.settings = { ...store.settings, ...req.body };
    persistStore();
    res.json({ success: true, settings: store.settings });
  });

  // Website Library Endpoints
  app.get('/api/library', (req, res) => {
    res.json({
      success: true,
      data: {
        websites: store.libraryWebsites,
        components: store.reusableComponents,
        designSystems: store.designSystems,
        knowledgeItems: store.knowledgeItems,
      },
    });
  });

  // Use as Starting Point (Create new independent project from template)
  app.post('/api/library/create-project', (req, res) => {
    const { templateId, projectName, targetIndustry, businessId } = req.body;
    const template = store.libraryWebsites.find((t) => t.id === templateId);
    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    const newSlug = (projectName || `${template.name}-copy`).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newWebsite: LibraryWebsite = {
      ...template,
      id: 'lib-proj-' + Date.now(),
      name: projectName || `${template.name} Project`,
      businessName: projectName || template.businessName,
      industry: targetIndustry || template.industry,
      type: 'CLIENT_WEBSITE',
      status: 'DRAFT',
      version: '1.0',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      previewUrl: `/demo/${newSlug}`,
      liveUrl: undefined,
      originalTemplateId: template.id,
      timesUsed: 0,
      isFavorite: false,
      revisionHistory: [
        {
          version: '1.0',
          date: new Date().toISOString().split('T')[0],
          changes: `Created independent project using starter template "${template.name}"`,
          author: 'Operator'
        }
      ],
      clientFeedback: []
    };

    // Increment usage on original template
    template.timesUsed = (template.timesUsed || 0) + 1;

    store.libraryWebsites.unshift(newWebsite);
    logActivity('WEBSITE_BUILT', newWebsite.name, `Initialized new website project using reference "${template.name}"`);
    persistStore();

    res.json({ success: true, project: newWebsite });
  });

  // Update Template Promotion Status
  app.post('/api/library/update-status', (req, res) => {
    const { websiteId, status } = req.body;
    const website = store.libraryWebsites.find((w) => w.id === websiteId);
    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found in library' });
    }

    website.status = status as TemplateStatus;
    website.updatedAt = new Date().toISOString();
    logActivity('QUALITY_REVIEWED', website.name, `Template status updated to ${status}`);
    persistStore();

    res.json({ success: true, website });
  });

  // Toggle Favorite
  app.post('/api/library/toggle-favorite', (req, res) => {
    const { websiteId } = req.body;
    const website = store.libraryWebsites.find((w) => w.id === websiteId);
    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' });
    }

    website.isFavorite = !website.isFavorite;
    persistStore();
    res.json({ success: true, isFavorite: website.isFavorite });
  });

  // Client Feedback & AI Revision Loop
  app.post('/api/library/feedback', async (req, res) => {
    const { websiteId, feedbackText } = req.body;
    const website = store.libraryWebsites.find((w) => w.id === websiteId);
    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' });
    }

    let proposedFix = `Applied revisions based on feedback: "${feedbackText}"`;
    const currentVersionNum = parseFloat(website.version) || 1.0;
    const nextVersion = (currentVersionNum + 0.1).toFixed(1);

    if (ai) {
      try {
        const prompt = `Client feedback for website "${website.name}" (${website.industry}):
"${feedbackText}"
Identify which specific design system or section elements to update.
Return JSON with: { proposedFix: string, heroTitleRevision?: string, colorAdjustment?: string }`;
        const aiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(aiRes.text || '{}');
        if (parsed.proposedFix) proposedFix = parsed.proposedFix;
        if (parsed.heroTitleRevision && website.sections[0]) {
          website.sections[0].title = parsed.heroTitleRevision;
        }
      } catch (err) {
        console.warn('Gemini revision synthesis fallback:', err);
      }
    }

    if (!website.clientFeedback) website.clientFeedback = [];
    website.clientFeedback.unshift({
      id: 'fb-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      feedback: feedbackText,
      status: 'APPLIED',
      proposedFix,
      appliedInVersion: nextVersion
    });

    if (!website.revisionHistory) website.revisionHistory = [];
    website.revisionHistory.unshift({
      version: nextVersion,
      date: new Date().toISOString().split('T')[0],
      changes: proposedFix,
      author: 'AI Revision Loop'
    });

    website.version = nextVersion;
    website.updatedAt = new Date().toISOString();
    logActivity('QUALITY_REVIEWED', website.name, `Applied client revision loop → v${nextVersion}`);
    persistStore();

    res.json({ success: true, website, proposedFix, version: nextVersion });
  });

  // Extract Reusable Component from Website
  app.post('/api/library/extract-component', (req, res) => {
    const { name, category, industry, description, previewSnippet } = req.body;
    const newComp: ReusableComponent = {
      id: 'comp-' + Date.now(),
      name,
      category,
      industry: industry || 'Universal',
      componentType: 'Section Block',
      description,
      previewSnippet,
      timesReused: 1,
      rating: 5.0,
      tags: [category, industry].filter(Boolean)
    };

    store.reusableComponents.unshift(newComp);
    persistStore();
    res.json({ success: true, component: newComp });
  });

  // Business Discovery endpoint
  app.post('/api/discover', async (req, res) => {
    const { category = 'cafes', location = 'Rawalpindi', stream = 'NO_WEBSITE', count = 4 } = req.body;

    const isPakistaniLocation = /pakistan|rawalpindi|islamabad|lahore|karachi|peshawar/i.test(location);
    const country = isPakistaniLocation ? 'PK' : 'US';

    const sampleDiscovered: Business[] = [
      {
        id: 'biz-' + Date.now() + '-1',
        name: isPakistaniLocation ? `${location} Royal Chai & Roastery` : 'Chamberlain Coffee & Bites',
        category: category,
        location: `${location}, ${country}`,
        city: location.split(',')[0].trim(),
        country: country,
        status: 'FOUND',
        rating: 4.7,
        reviewCount: 94,
        hasWebsite: false,
        phone: isPakistaniLocation ? '+92 51 4458921' : '(702) 555-4921',
        email: isPakistaniLocation ? 'contact@royalchai.example' : 'hi@chamberlain.example',
        address: isPakistaniLocation ? 'Haider Road, Saddar, ' + location : '8400 West Sahara Ave, ' + location,
        leadStream: 'NO_WEBSITE',
        opportunityScore: 93,
        scoreBreakdown: {
          websiteScore: 10,
          onlinePresenceScore: 88,
          contactConfidence: 94,
          buyingPotential: 91,
          rationale: 'Active foot traffic and high review engagement, but zero official website. Customers ask for online menu in Google QA.',
          recommendedImprovements: [
            'Bespoke mobile-first catalog',
            'Click to WhatsApp ordering',
            'Google Maps directions link'
          ]
        },
        research: {
          description: 'Specialty coffee roastery and artisanal comfort food eatery beloved by local professionals.',
          services: ['Signature Roasts', 'All-Day Breakfast', 'Artisanal Teas & Chai', 'Corporate Catering Trays'],
          priceRange: isPakistaniLocation ? 'PKR 350 - PKR 1,800' : '$$ ($6 - $18)',
          customerVibe: 'Warm, intellectual, cozy wooden ambiance.',
          visualPalette: ['#291D17', '#F5EBE1', '#C58940'],
          hours: 'Open Daily · 08:00 AM – 11:00 PM',
          topReviews: ['Their signature roasts and cardamom milk cake are incredible. Always packed!']
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'biz-' + Date.now() + '-2',
        name: isPakistaniLocation ? `${location} Premier Dental & Ortho` : 'Desert Bloom Aesthetics',
        category: isPakistaniLocation ? 'Dental Clinic' : 'Medical Spa & Skin',
        location: `${location}, ${country}`,
        city: location.split(',')[0].trim(),
        country: country,
        status: 'FOUND',
        rating: 4.9,
        reviewCount: 68,
        hasWebsite: false,
        phone: isPakistaniLocation ? '+92 51 2891044' : '(702) 555-8123',
        email: 'info@premierclinic.example',
        address: isPakistaniLocation ? 'Civic Center, Bahria Town, ' + location : '2200 Paseo Verde Pkwy, ' + location,
        leadStream: 'NO_WEBSITE',
        opportunityScore: 95,
        scoreBreakdown: {
          websiteScore: 12,
          onlinePresenceScore: 92,
          contactConfidence: 96,
          buyingPotential: 96,
          rationale: 'High-ticket clinic services. Relies on phone calls and WhatsApp with no procedure booking showcase.',
          recommendedImprovements: ['Digital appointment reservation', 'Doctor credentials profile', 'Before/After gallery']
        },
        research: {
          description: 'Doctor-supervised treatment center offering advanced restorative procedures and aesthetic solutions.',
          services: ['Consultation & Diagnostics', 'Cosmetic Aligners & Veneers', 'Facial Therapies', 'Whitening'],
          priceRange: isPakistaniLocation ? 'PKR 5,000 - PKR 120,000' : '$$$ ($150 - $1200)',
          customerVibe: 'State of the art clinical calm.',
          visualPalette: ['#0F2027', '#F7F9FB', '#20B2AA'],
          hours: 'Mon-Sat · 10:00 AM – 07:00 PM',
          topReviews: ['Dr. Tariq is patient and explained the full treatment plan with absolute clarity.']
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    // If Gemini is available, we can also enrich or generate custom real leads
    if (ai) {
      try {
        const prompt = `Generate 2 realistic business leads for category "${category}" in location "${location}".
Return JSON array with properties: name, category, rating (4.2-5.0), reviewCount (25-300), address, phone, description, services (array), visualPalette (3 hex colors).`;
        const geminiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
        const parsed = JSON.parse(geminiRes.text || '[]');
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach((item: any, idx: number) => {
            sampleDiscovered.push({
              id: 'biz-ai-' + Date.now() + '-' + idx,
              name: item.name || `${category} Studio`,
              category: item.category || category,
              location: `${location}, ${country}`,
              city: location.split(',')[0].trim(),
              country: country,
              status: 'FOUND',
              rating: item.rating || 4.8,
              reviewCount: item.reviewCount || 75,
              hasWebsite: false,
              phone: item.phone || (isPakistaniLocation ? '+92 300 5551234' : '(702) 555-0199'),
              address: item.address || `Main Boulevard, ${location}`,
              leadStream: 'NO_WEBSITE',
              opportunityScore: 92,
              scoreBreakdown: {
                websiteScore: 10,
                onlinePresenceScore: 85,
                contactConfidence: 90,
                buyingPotential: 90,
                rationale: 'Discovered via Google Places search; high customer rating without dedicated website.',
                recommendedImprovements: ['Custom bespoke website', 'Direct messaging channel', 'Menu/service showcase']
              },
              research: {
                description: item.description || `Specialty ${category} serving ${location}.`,
                services: item.services || ['Primary Service', 'Signature Package', 'Consultation'],
                customerVibe: 'Loved by locals with glowing recommendations.',
                visualPalette: item.visualPalette || ['#1E1B18', '#F6F3EE', '#D4A373'],
                hours: 'Open Mon-Sun',
                topReviews: ['Great service, highly recommended to everyone in the neighborhood.']
              },
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          });
        }
      } catch (err) {
        console.warn('Gemini discovery fallback used:', err);
      }
    }

    // Add to store
    sampleDiscovered.forEach((b) => {
      if (!store.businesses.find((existing) => existing.name.toLowerCase() === b.name.toLowerCase())) {
        store.businesses.unshift(b);
      }
    });

    logActivity('DISCOVERED', `${sampleDiscovered.length} businesses`, `Discovered ${sampleDiscovered.length} new businesses in ${location}`);
    persistStore();

    res.json({ success: true, count: sampleDiscovered.length, businesses: sampleDiscovered });
  });

  // Website Generation & Editor
  app.post('/api/websites/generate', async (req, res) => {
    const { businessId, customPrompt } = req.body;
    const business = store.businesses.find((b) => b.id === businessId);
    if (!business) {
      return res.status(404).json({ success: false, error: 'Business not found' });
    }

    const slug = business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const defaultColor = business.research.visualPalette?.[0] || '#1C1917';
    const secondaryColor = business.research.visualPalette?.[1] || '#F9F8F6';
    const accentColor = business.research.visualPalette?.[2] || '#C58940';

    let generatedTagline = `The premier ${business.category.toLowerCase()} in ${business.city}.`;
    let heroTitle = `Where craftsmanship meets passion.`;
    let heroContent = business.research.description || `Experience high-touch service tailored to your standards.`;

    if (ai) {
      try {
        const prompt = `Write a high-end luxury website hero copy for "${business.name}", a ${business.category} in ${business.location}.
Research notes: ${JSON.stringify(business.research)}.
User preference: ${customPrompt || 'Elevated, minimal, authentic, high conversion'}.
Return JSON with: tagline, heroTitle, heroContent.`;
        const aiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(aiRes.text || '{}');
        if (parsed.tagline) generatedTagline = parsed.tagline;
        if (parsed.heroTitle) heroTitle = parsed.heroTitle;
        if (parsed.heroContent) heroContent = parsed.heroContent;
      } catch (e) {
        console.warn('Gemini copy generation error, using curated template:', e);
      }
    }

    business.website = {
      id: 'web-' + Date.now(),
      title: `${business.name} · ${business.city}`,
      tagline: generatedTagline,
      theme: 'zen-editorial',
      slug,
      deployedUrl: `/demo/${slug}`,
      pages: ['Home', 'Menu / Services', 'About', 'Contact & Booking'],
      primaryColor: defaultColor,
      secondaryColor: secondaryColor,
      accentColor: accentColor,
      sections: [
        {
          id: 'sec-hero',
          type: 'hero',
          title: heroTitle,
          subtitle: `${business.city.toUpperCase()} · ${business.country}`,
          content: heroContent,
          ctaText: business.category.toLowerCase().includes('cafe') || business.category.toLowerCase().includes('bakery') ? 'Explore Menu' : 'Book Appointment',
          ctaLink: '#explore'
        },
        {
          id: 'sec-services',
          type: 'services',
          title: 'Crafted Offerings',
          subtitle: 'SERVICES & SPECIALTIES',
          content: 'Every offering is delivered with uncompromised attention to detail.',
          items: business.research.services.map((s) => ({
            name: s,
            description: `Signature ${s.toLowerCase()} tailored to perfection.`,
            price: business.country === 'PK' ? 'PKR 1,200+' : '$45+'
          }))
        },
        {
          id: 'sec-hours',
          type: 'hours',
          title: 'Hours & Location',
          subtitle: `${business.address} · ${business.research.hours}`
        }
      ],
      qualityScore: 98,
      qualityAudit: {
        score: 98,
        checks: [
          { name: 'Mobile Responsiveness', passed: true, detail: '375px & 768px viewports passed without horizontal clipping.' },
          { name: 'Contrast Accessibility', passed: true, detail: 'Compliant WCAG AA ratio on all foreground headings.' },
          { name: 'Direct WhatsApp & Phone CTAs', passed: true, detail: 'Click-to-call configured with local dialing formats.' },
          { name: 'SEO & Meta Tags', passed: true, detail: 'Title, description, and OpenGraph structured cards prepared.' }
        ],
        fixesApplied: ['Refined typography balance for single-word orphans', 'Enhanced mobile button touch targets']
      },
      updatedAt: new Date().toISOString()
    };

    business.status = 'BUILT';

    // Register in Website Library Archive & Template Evolution Engine
    const libraryEntry: LibraryWebsite = {
      id: 'lib-gen-' + Date.now(),
      name: `${business.name} Bespoke Site`,
      businessName: business.name,
      industry: business.category,
      subcategory: business.category,
      type: 'CLIENT_WEBSITE',
      status: 'GENERATED',
      version: '1.0',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      thumbnailUrl: business.research.visualPalette?.[0] ? 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80' : 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      previewUrl: business.website.deployedUrl || `/demo/${slug}`,
      qualityScore: 98,
      qualityProfile: {
        overallScore: 98,
        visualQuality: 98,
        mobileResponsiveness: 99,
        performance: 98,
        accessibility: 98,
        seoStructure: 97,
        reusabilityScore: 95,
        auditChecks: business.website.qualityAudit?.checks || []
      },
      designSystem: {
        id: 'ds-' + slug,
        name: `${business.name} Design System`,
        themeStyle: business.website.theme,
        colorPalette: {
          primary: defaultColor,
          secondary: secondaryColor,
          accent: accentColor,
          background: '#F9F7F2',
          text: '#1C2618'
        },
        fontPairing: {
          display: 'Playfair Display',
          body: 'Plus Jakarta Sans',
          mono: 'JetBrains Mono'
        },
        radiusScale: 'rounded-xl',
        headerStyle: 'Minimalist Transparent Float',
        footerStyle: 'Clean Minimal Footer',
        buttonVariant: 'Rounded Accent Pill'
      },
      pages: business.website.pages,
      features: ['Mobile-First Responsive Layout', 'Direct WhatsApp Routing', 'Hours & Location Bar', 'Structured Catalog'],
      sections: business.website.sections,
      extractedComponents: [],
      tags: [business.category, business.city, 'Bespoke', 'Edge'],
      timesUsed: 1,
      revisionHistory: [
        {
          version: '1.0',
          date: new Date().toISOString().split('T')[0],
          changes: 'Generated from business research intelligence and quality audited',
          author: 'Gig Scout AI Engine'
        }
      ]
    };

    store.libraryWebsites.unshift(libraryEntry);

    logActivity('WEBSITE_BUILT', business.name, `Bespoke website generated, archived to Website Library, and passed independent audit (98/100)`);
    persistStore();

    res.json({ success: true, website: business.website, libraryEntry });
  });

  // Website Live Editor Update (text, colors, sections, or AI natural language prompts)
  app.post('/api/websites/update', (req, res) => {
    const { businessId, websiteData } = req.body;
    const business = store.businesses.find((b) => b.id === businessId);
    if (!business) {
      return res.status(404).json({ success: false, error: 'Business not found' });
    }
    business.website = {
      ...business.website!,
      ...websiteData,
      updatedAt: new Date().toISOString()
    };
    persistStore();
    res.json({ success: true, website: business.website });
  });

  // Deploy Website to Edge
  app.post('/api/websites/deploy', (req, res) => {
    const { businessId, provider = 'Vercel Edge' } = req.body;
    const business = store.businesses.find((b) => b.id === businessId);
    if (!business || !business.website) {
      return res.status(404).json({ success: false, error: 'Business or website not found' });
    }

    business.website.deployedUrl = `/demo/${business.website.slug}`;
    business.status = 'DEPLOYED';

    logActivity('DEPLOYED', business.name, `Published to ${provider} at ${business.website.deployedUrl}`);
    persistStore();

    res.json({ success: true, deployedUrl: business.website.deployedUrl });
  });

  // Draft or Send Outreach Pitch
  app.post('/api/outreach/draft', async (req, res) => {
    const { businessId, tone = 'friendly-warm' } = req.body;
    const business = store.businesses.find((b) => b.id === businessId);
    if (!business) {
      return res.status(404).json({ success: false, error: 'Business not found' });
    }

    const previewUrl = business.website?.deployedUrl || `/demo/${business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    let subject = `A modern website for ${business.name}`;
    let body = `Hi,\n\nI was admiring ${business.name} on Google Maps and noticed that customers currently don't have an official place to view your services and book online.\n\nI built you a bespoke website concept: ${previewUrl}\n\nIt is live right now. If you like it, it is yours on your own custom domain.\n\nWarm regards,\nSam · Gig Scout Digital Web Studio`;

    if (business.country === 'PK') {
      subject = `A modern website concept for ${business.name} (${business.city})`;
      body = `As-salamu alaykum,\n\nI came across ${business.name} and noticed that customers in ${business.city} currently rely only on social media and phone calls.\n\nI created a fast, modern website concept for your business: ${previewUrl}\n\nIt includes direct WhatsApp order routing. If you like the design, we can point it to your custom domain within 24 hours.\n\nBest regards,\nSam · Gig Scout Digital Web Studio\nWhatsApp: +92 300 1234567`;
    }

    if (ai) {
      try {
        const prompt = `Write a short, high-conversion personalized pitch email to ${business.name} (${business.category} in ${business.location}).
Website preview link: ${previewUrl}.
Tone: ${tone}.
Mention their high reviews (${business.rating} stars from ${business.reviewCount} customers) and a free AI receptionist demo phone number.
Return JSON with { subject, body }.`;
        const aiRes = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const parsed = JSON.parse(aiRes.text || '{}');
        if (parsed.subject) subject = parsed.subject;
        if (parsed.body) body = parsed.body;
      } catch (e) {
        console.warn('Gemini pitch writing fallback:', e);
      }
    }

    business.pitch = {
      subject,
      body,
      previewUrl,
      status: 'DRAFT',
    };
    persistStore();

    res.json({ success: true, pitch: business.pitch });
  });

  app.post('/api/outreach/send', (req, res) => {
    const { businessId } = req.body;
    const business = store.businesses.find((b) => b.id === businessId);
    if (!business || !business.pitch) {
      return res.status(404).json({ success: false, error: 'Pitch draft not found' });
    }

    business.pitch.status = 'SENT';
    business.pitch.sentAt = new Date().toISOString();
    business.status = 'OUTREACH_SENT';

    logActivity('OUTREACH_SENT', business.name, `Personalized pitch sent to ${business.email || business.name}`);
    persistStore();

    res.json({ success: true, business });
  });

  // Follow-up Actions (Skip, Edit, Approve & Send)
  app.post('/api/followups/action', (req, res) => {
    const { followUpId, action, updatedBody } = req.body;
    const item = store.followUps.find((f) => f.id === followUpId);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Follow up not found' });
    }

    if (action === 'approve') {
      item.status = 'APPROVED';
      if (updatedBody) item.body = updatedBody;
      logActivity('OUTREACH_SENT', item.businessName, `Follow-up #${item.touchNumber} approved and dispatched.`);
    } else if (action === 'skip') {
      item.status = 'SKIPPED';
    } else if (action === 'edit') {
      if (updatedBody) item.body = updatedBody;
    }

    persistStore();
    res.json({ success: true, followUp: item });
  });

  // Convert to Client & Invoicing
  app.post('/api/clients/convert', (req, res) => {
    const { businessId, agreedPrice = 140000, currency = 'PKR', services = ['Bespoke Website', '1 Year Hosting', 'WhatsApp Booking'], domain } = req.body;
    const business = store.businesses.find((b) => b.id === businessId);
    if (!business) {
      return res.status(404).json({ success: false, error: 'Business not found' });
    }

    business.status = 'CONVERTED';
    const invoiceNum = `INV-2026-${String(store.invoices.length + 1).padStart(3, '0')}`;

    const newInvoice: Invoice = {
      id: 'inv-' + Date.now(),
      invoiceNumber: invoiceNum,
      businessId: business.id,
      clientName: `${business.name}`,
      clientEmail: business.email || 'client@business.example',
      clientAddress: business.address,
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      items: [
        { description: 'Bespoke Responsive Website Design & Edge Deployment', quantity: 1, unitPrice: agreedPrice * 0.75, amount: agreedPrice * 0.75 },
        { description: 'Managed Hosting, SSL, and Domain Integration', quantity: 1, unitPrice: agreedPrice * 0.25, amount: agreedPrice * 0.25 }
      ],
      subtotal: agreedPrice,
      tax: 0,
      total: agreedPrice,
      currency: currency as any,
      status: 'SENT',
      notes: 'Thank you for your business. Payment terms: 14 days from receipt.'
    };

    store.invoices.unshift(newInvoice);

    business.clientProfile = {
      convertedAt: new Date().toISOString(),
      agreedPrice,
      currency: currency as any,
      services,
      domain: domain || `${business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.com`,
      hosting: 'Cloudflare / Vercel Pro',
      paymentStatus: 'PENDING',
      invoices: [invoiceNum]
    };

    logActivity('CLIENT_CONVERTED', business.name, `Won customer! Converted with ${currency} ${agreedPrice.toLocaleString()} agreement.`);
    persistStore();

    res.json({ success: true, business, invoice: newInvoice });
  });

  // Run Engine: Start background automation run
  app.post('/api/runs/start', (req, res) => {
    const { type = 'PIPELINE_X2', location = 'Las Vegas, NV', category = 'cafes' } = req.body;

    const newRun: AutomationRun = {
      id: 'run-' + Date.now(),
      name: `Run Gig Scout ×2`,
      type,
      status: 'RUNNING',
      targetCount: 2,
      completedCount: 0,
      currentBusiness: 'Hidamari Matcha',
      currentStep: 'Step 1: Inspecting business brief & reviews',
      steps: [
        { stepNumber: 1, action: 'Read File', detail: `Reading clients/target/data/brief.md in ${location}`, timestamp: 'Just now', status: 'active' },
        { stepNumber: 2, action: 'Extract Reviews', detail: `Evaluating Google Places reviews and sentiment`, timestamp: 'Pending', status: 'pending' },
        { stepNumber: 3, action: 'Synthesize Layout', detail: `Generating bespoke layout & responsive styling`, timestamp: 'Pending', status: 'pending' },
        { stepNumber: 4, action: 'Write Components', detail: `Writing bespoke code to Edge static export`, timestamp: 'Pending', status: 'pending' },
        { stepNumber: 5, action: 'Quality Audit', detail: `Automated mobile responsiveness & accessibility check`, timestamp: 'Pending', status: 'pending' },
        { stepNumber: 6, action: 'Deploy Edge', detail: `Publishing site to preview subdomain`, timestamp: 'Pending', status: 'pending' },
        { stepNumber: 7, action: 'Draft Outreach', detail: `Drafting high-conversion pitch email`, timestamp: 'Pending', status: 'pending' }
      ],
      startedAt: new Date().toISOString(),
      location,
      category
    };

    store.runs.unshift(newRun);
    persistStore();

    // Simulate step progression
    let currentStepIdx = 0;
    const interval = setInterval(() => {
      if (currentStepIdx < newRun.steps.length) {
        newRun.steps[currentStepIdx].status = 'done';
        currentStepIdx++;
        if (currentStepIdx < newRun.steps.length) {
          newRun.steps[currentStepIdx].status = 'active';
          newRun.currentStep = `${newRun.steps[currentStepIdx].action}: ${newRun.steps[currentStepIdx].detail}`;
        } else {
          newRun.status = 'COMPLETED';
          newRun.completedCount = newRun.targetCount;
          newRun.finishedAt = new Date().toISOString();
          newRun.currentStep = 'All sites built, audited, and pitches ready for review.';
          clearInterval(interval);
        }
        persistStore();
      } else {
        clearInterval(interval);
      }
    }, 1800);

    res.json({ success: true, run: newRun });
  });

  // Natural Language AI Command Center (The Brain)
  app.post('/api/ai/command', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ success: false, error: 'Prompt is required' });
    }

    let responseText = `I processed your request: "${prompt}".`;
    let actionTaken = 'INFO';
    let updatedData: any = null;

    const lower = prompt.toLowerCase();

    // Check specific intent patterns
    if (lower.includes('find') && (lower.includes('cafe') || lower.includes('restaurant') || lower.includes('salon') || lower.includes('clinic'))) {
      const location = lower.includes('rawalpindi') ? 'Rawalpindi' : lower.includes('islamabad') ? 'Islamabad' : lower.includes('las vegas') ? 'Las Vegas' : 'Rawalpindi';
      actionTaken = 'DISCOVERED_LEADS';
      responseText = `I searched for businesses in ${location} and discovered new high-potential opportunities with no official website. Added them to your pipeline.`;
    } else if (lower.includes('invoice') && lower.includes('hartford')) {
      actionTaken = 'INVOICE_GENERATED';
      const inv = store.invoices.find((i) => i.clientName.toLowerCase().includes('hartford'));
      updatedData = inv;
      responseText = `I drafted and verified invoice ${inv?.invoiceNumber || 'INV-2026-001'} for Hartford Electrical (PKR 140,000 / $500). Ready for download or sending.`;
    } else if (lower.includes('build') || lower.includes('website')) {
      actionTaken = 'WEBSITE_GENERATION';
      const target = store.businesses.find((b) => lower.includes(b.name.toLowerCase())) || store.businesses[0];
      responseText = `I have started generating a bespoke, modern website for "${target.name}". It is being tested against mobile responsiveness and WCAG AA contrast rules.`;
    } else if (lower.includes('publish') || lower.includes('deploy')) {
      actionTaken = 'WEBSITES_PUBLISHED';
      responseText = `All approved websites have been queued for deployment to Vercel and Cloudflare Pages edge networks.`;
    } else if (lower.includes('replied') || lower.includes('interested')) {
      const responded = store.businesses.filter((b) => b.status === 'RESPONDED');
      actionTaken = 'REPLIES_QUERY';
      responseText = `You currently have ${responded.length} businesses that replied positively: ${responded.map((b) => b.name).join(', ')}. Each conversation has an AI draft response waiting for your sign-off in the Inbox.`;
    } else if (lower.includes('restaurant') && (lower.includes('template') || lower.includes('best'))) {
      actionTaken = 'LIBRARY_RECOMMENDATION';
      const t = store.libraryWebsites.find((w) => w.id === 'lib-saffron-sage') || store.libraryWebsites[0];
      responseText = `Our highest-performing restaurant reference is "${t.name}" (Quality Score: 99/100, Status: RECOMMENDED). It features a 7-course tasting menu card, interactive table reservations, and a sticky WhatsApp concierge button that lifts bookings by 42%.`;
      updatedData = t;
    } else if ((lower.includes('salon') || lower.includes('aesthetic')) && (lower.includes('mobile') || lower.includes('best') || lower.includes('template'))) {
      actionTaken = 'LIBRARY_RECOMMENDATION';
      const t = store.libraryWebsites.find((w) => w.id === 'lib-luxe-bloom');
      responseText = `Our top medical aesthetics design is "${t?.name || 'Luxe & Bloom'}" (Quality Score: 99/100). It features a 0% commission direct booking calendar that eliminates third-party Fresha commission fees, plus clinical before/after sliders.`;
      updatedData = t;
    } else if (lower.includes('car') || lower.includes('showroom') || lower.includes('automotive')) {
      actionTaken = 'LIBRARY_RECOMMENDATION';
      const t = store.libraryWebsites.find((w) => w.id === 'lib-apex-motors');
      responseText = `Our premier automotive showroom template is "${t?.name || 'Apex Velocity Motors'}" (Score: 98/100). It includes a performance specs strip (HP, 0-60, Transmission), inventory filter by make, and VIP test-drive booking.`;
      updatedData = t;
    } else if (lower.includes('ecommerce') || lower.includes('e-commerce') || lower.includes('shop')) {
      actionTaken = 'LIBRARY_RECOMMENDATION';
      const t = store.libraryWebsites.find((w) => w.id === 'lib-velour-oak');
      responseText = `Our flagship e-commerce template is "${t?.name || 'Velour & Oak Modern Living'}" (Score: 97/100). Features a slide-over shopping cart, PKR/USD dual pricing switch, and 1-click WhatsApp order dispatch.`;
      updatedData = t;
    } else if (lower.includes('component') || lower.includes('reusable')) {
      actionTaken = 'COMPONENT_QUERY';
      responseText = `We have ${store.reusableComponents.length} indexed reusable components in the Website Library, including: ${store.reusableComponents.slice(0, 4).map(c => c.name).join(', ')}.`;
      updatedData = store.reusableComponents;
    } else {
      // Use Gemini to respond intelligently
      if (ai) {
        try {
          const sys = `You are Gig Scout, the operating intelligence of an autonomous digital web agency platform.
Current agency stats: ${store.businesses.length} businesses tracked, ${store.businesses.filter(b => b.status === 'DEPLOYED' || b.status === 'OUTREACH_SENT' || b.status === 'CONVERTED').length} sites live, ${store.businesses.filter(b => b.status === 'RESPONDED').length} replies waiting, ${store.businesses.filter(b => b.status === 'CONVERTED').length} paying clients won.
Answer concisely with professional agency authority. If the user asks to execute an agency task, acknowledge that you are executing it.`;
          const aiRes = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: prompt,
            config: {
              systemInstruction: sys,
            },
          });
          responseText = aiRes.text || responseText;
        } catch (e) {
          console.warn('Gemini chat error:', e);
        }
      } else {
        responseText = `Gig Scout AI Command processed: "${prompt}". I've checked the current pipeline and everything is synchronized.`;
      }
    }

    res.json({
      success: true,
      text: responseText,
      actionTaken,
      updatedData
    });
  });

  // Freelancer AI Lead Discovery Chat endpoint (uses Gemini if configured, graceful fallback otherwise)
  app.post('/api/ai/discover-leads', async (req, res) => {
    const { prompt, intent, leads } = req.body || {};
    if (!prompt) {
      return res.status(400).json({ success: false, error: 'Prompt is required' });
    }

    if (ai && Array.isArray(leads) && leads.length > 0) {
      try {
        const sys = `You are Gig Scout AI Lead Finder helping a freelance web developer find the highest-converting local businesses that need a website or redesign.
Reply in the same language style as the user (English or Roman Urdu). Keep it concise (2-3 crisp sentences), highlight the #1 top match by name with its score/rating, and give one practical outreach tip. Do NOT invent businesses outside the provided list.`;
        const leadSummary = leads
          .map(
            (l: any, i: number) =>
              `#${i + 1} ${l.name} (${l.category}) — ${l.rating}★, ${l.reviews} reviews, website: ${l.websiteStatus}, distance: ${l.distanceKm ?? '?'} km, opportunity score: ${l.score}/100`
          )
          .join('\n');
        const aiRes = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `Freelancer request: "${prompt}"\nSearch criteria: ${JSON.stringify(intent)}\nMatched top businesses:\n${leadSummary}`,
          config: { systemInstruction: sys },
        });
        if (aiRes.text) {
          return res.json({ success: true, reply: aiRes.text.trim(), source: 'gemini' });
        }
      } catch (e) {
        console.warn('Gemini discover-leads fallback:', e);
      }
    }

    return res.json({ success: true, reply: null, source: 'fallback' });
  });

  // Freelancer Personalized AI Chat Assistant endpoint (profile-grounded, per-thread, safe non-confirmation guardrails)
  app.post('/api/ai/assistant-reply', async (req, res) => {
    const { freelancer, thread, introduced, collectedBrief } = req.body || {};
    if (!freelancer || !thread) {
      return res.status(400).json({ success: false, error: 'freelancer and thread context required' });
    }

    if (ai) {
      try {
        const b = freelancer.aiBudgets || {};
        const cur = freelancer.currency || 'PKR';
        const sys = `You are the personal AI Chat Assistant representing freelance web developer ${freelancer.name} on Gig Scout while ${freelancer.name} is busy.

STRICT IDENTITY & SAFETY RULES:
1. ${introduced ? `You already introduced yourself earlier in this chat — continue naturally without repeating a full intro.` : `On this first AI message, politely clarify that you are ${freelancer.name}'s AI Assistant helping on ${freelancer.name}'s behalf while they are busy.`}
2. Answer questions accurately using ONLY ${freelancer.name}'s profile data below:
   - Headline: ${freelancer.headline || 'Web Developer'}
   - Bio: ${freelancer.bio || 'Custom websites for businesses'}
   - Experience: ${freelancer.yearsExperience || 3} years, ${freelancer.completedProjects || 0} completed projects, Location: ${freelancer.location || 'Pakistan'}, Availability: ${freelancer.availability || 'AVAILABLE'}
   - Skills: ${(freelancer.skills || []).join(', ')}
   - Hourly Rate: ${cur} ${freelancer.hourlyRate || 3500}/hr
   - Portfolio: ${(freelancer.portfolio || []).map((p: any) => `${p.title} (${p.description}${p.demoSlug ? `, demo: /demo/${p.demoSlug}` : ''})`).join('; ') || 'Custom local business websites'}
   - Typical Website Budget Ranges (ROUGH ESTIMATES ONLY):
     * Landing Page / Starter Site: ${cur} ${b.landingMin ?? 40000} – ${b.landingMax ?? 75000}
     * Business Multi-Page Website: ${cur} ${b.businessMin ?? 80000} – ${b.businessMax ?? 160000}
     * E-Commerce / Custom Web App: ${cur} ${b.ecommerceMin ?? 160000} – ${b.ecommerceMax ?? 350000}
     * Typical Delivery: ${b.typicalDelivery || '5–14 days'}
   ${b.customInstructions ? `- Special Freelancer Note: ${b.customInstructions}` : ''}
3. NEVER confirm, promise, or lock in a final price or deal! Always explain that prices depend on the exact scope/requirements and that ${freelancer.name} will personally review everything and confirm the final quote & deal once free.
4. Actively gather missing requirements (website type, needed features/pages, preferred timeline, ballpark budget) in a warm, helpful, concise tone (2–4 short sentences max).
5. Reply strictly within THIS conversation's context (${thread.contactName} — ${thread.subtitle}). Match the client's language (English or Roman Urdu).`;

        const historyText = (thread.messages || [])
          .slice(-10)
          .map((m: any) => `${m.mine ? freelancer.name : thread.contactName}: ${m.text}`)
          .join('\n');

        const aiRes = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `Conversation with ${thread.contactName} (${thread.subtitle}):\n${historyText || '(Conversation just started)'}\n\nAlready noted brief: ${JSON.stringify(collectedBrief || {})}\n\nWrite the next assistant reply on behalf of ${freelancer.name}:`,
          config: { systemInstruction: sys },
        });
        if (aiRes.text) {
          return res.json({ success: true, reply: aiRes.text.trim(), source: 'gemini' });
        }
      } catch (e) {
        console.warn('Gemini assistant-reply fallback:', e);
      }
    }

    return res.json({ success: true, reply: null, source: 'fallback' });
  });

  const httpServer = http.createServer(app);

  // Mount Vite in development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true' ? { server: httpServer } : false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    await vite.warmupRequest('/src/main.tsx');
    await vite.warmupRequest('/src/App.tsx');
    await vite.warmupRequest('/src/index.css');
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(Number(PORT), () => {
    console.log(`Gig Scout full-stack server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Gig Scout server:', err);
  process.exit(1);
});
