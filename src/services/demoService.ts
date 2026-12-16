import type { Demo, DemoVersion, LibraryWebsite, TemplateStatus, WebsiteData } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';
import { getGoogleBusinessProfile } from '../utils/googleBusinessProfile.ts';

const THEME_PALETTES: Record<WebsiteData['theme'], { primary: string; secondary: string; accent: string }> = {
  'zen-editorial': { primary: '#1F291E', secondary: '#F6F4EF', accent: '#B24115' },
  'artisan-warm': { primary: '#2B211A', secondary: '#F8F3EC', accent: '#C34A16' },
  'sleek-luxury': { primary: '#141413', secondary: '#F4F1EC', accent: '#B74717' },
  'minimal-modern': { primary: '#111827', secondary: '#F9FAFB', accent: '#B24115' },
  'vibrant-fresh': { primary: '#16302B', secondary: '#F4F7F5', accent: '#C34A16' },
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'demo-site';
}

function makeWebsiteFromBusiness(
  businessId: string,
  customPrompt?: string,
  themeOverride?: WebsiteData['theme']
): WebsiteData {
  const db = getDb();
  const b = db.businesses.find((x) => x.id === businessId);
  if (!b) throw new Error('Lead not found.');
  const meta = db.leadMeta[businessId];
  const gProfile = getGoogleBusinessProfile(b, meta);
  const slug = slugify(b.name);
  const theme: WebsiteData['theme'] = themeOverride || b.website?.theme || 'zen-editorial';
  const presetPalette = THEME_PALETTES[theme];
  const primary = themeOverride ? presetPalette.primary : b.research.visualPalette?.[0] || presetPalette.primary;
  const secondary = themeOverride ? presetPalette.secondary : b.research.visualPalette?.[1] || presetPalette.secondary;
  const accent = themeOverride ? presetPalette.accent : b.research.visualPalette?.[2] || presetPalette.accent;
  const heroImages = gProfile.photos.slice(0, 2).map((p) => p.url);
  return {
    id: uid('web'),
    title: `${b.name} · ${b.city}`,
    tagline: customPrompt ? `${b.category} reimagined: ${customPrompt.slice(0, 72)}` : `The premier ${b.category.toLowerCase()} in ${b.city}.`,
    theme,
    slug,
    pages: ['Home', 'Services', 'About', 'Contact'],
    primaryColor: primary,
    secondaryColor: secondary,
    accentColor: accent,
    sections: [
      {
        id: 'sec-hero',
        type: 'hero',
        title: customPrompt ? `${b.name} — ${customPrompt.slice(0, 42)}` : `Where craftsmanship meets ${b.city}.`,
        subtitle: `${b.city.toUpperCase()} · ${b.country}`,
        content: gProfile.description,
        ctaText: /cafe|restaurant|bakery|matcha|tea/i.test(b.category) ? 'Explore Menu' : 'Book Now',
        ctaLink: '#contact',
        images: heroImages,
      },
      {
        id: 'sec-services',
        type: 'services',
        title: 'Offerings',
        subtitle: 'SERVICES & SPECIALTIES',
        content: 'Tailored experiences built around what customers love.',
        items: gProfile.services.map((s) => ({
          name: s,
          description: `Signature ${s.toLowerCase()} delivered by ${b.name}.`,
          price: b.country === 'PK' ? 'PKR 1,500+' : '$45+',
        })),
      },
      {
        id: 'sec-hours',
        type: 'hours',
        title: 'Hours & Location',
        subtitle: `${b.address} · ${gProfile.hours}`,
      },
    ],
    qualityScore: 94,
    qualityAudit: {
      score: 94,
      checks: [
        { name: 'Mobile Responsiveness', passed: true, detail: 'Preview ready across 375px – 1440px.' },
        { name: 'Contrast & Readability', passed: true, detail: 'Palette contrast check passed.' },
        { name: 'Google Photos Integrated', passed: true, detail: `${heroImages.length} business photos embedded.` },
        { name: 'Direct WhatsApp & Phone CTA', passed: true, detail: 'Click-to-call button included.' },
      ],
      fixesApplied: [
        customPrompt ? `AI refinement applied: ${customPrompt}` : 'Demo generated from Google Business Profile & photos.',
      ],
    },
    updatedAt: nowIso(),
  };
}

/** Build a LibraryWebsite view model so LiveWebsiteRenderer works unchanged for /demo/:slug. */
export function demoToLibraryWebsite(demo: Demo, version?: DemoVersion): LibraryWebsite | null {
  const db = getDb();
  const biz = db.businesses.find((b) => b.id === demo.businessId);
  const v = version || demo.versions.find((x) => x.id === demo.publishedVersionId) || demo.versions[demo.versions.length - 1];
  if (!v) return null;
  const w = v.website;
  return {
    id: demo.id,
    name: w.title,
    businessName: biz?.name || w.title,
    industry: biz?.category || 'Local Business',
    subcategory: biz?.category || 'General',
    type: 'DEMO_WEBSITE',
    status: demo.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
    version: `v${v.version}`,
    createdAt: v.createdAt,
    updatedAt: demo.updatedAt,
    thumbnailUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    previewUrl: `/demo/${demo.slug}`,
    liveUrl: demo.status === 'PUBLISHED' ? `/demo/${demo.slug}` : undefined,
    qualityScore: w.qualityScore || 90,
    qualityProfile: {
      overallScore: w.qualityScore || 90,
      visualQuality: 92,
      mobileResponsiveness: 95,
      performance: 90,
      accessibility: 90,
      seoStructure: 88,
      reusabilityScore: 85,
      auditChecks: w.qualityAudit?.checks || [],
    },
    designSystem: {
      id: 'ds-' + demo.slug,
      name: `${biz?.name || w.title} System`,
      themeStyle: w.theme,
      colorPalette: {
        primary: w.primaryColor,
        secondary: w.secondaryColor,
        accent: w.accentColor,
        background: w.secondaryColor,
        text: w.primaryColor,
      },
      fontPairing: { display: 'Playfair Display', body: 'Plus Jakarta Sans', mono: 'JetBrains Mono' },
      radiusScale: 'rounded-xl',
      headerStyle: 'Sticky Clean Bar',
      footerStyle: 'Minimal Footer',
      buttonVariant: 'Rounded Pill',
    },
    pages: w.pages,
    features: ['Mobile-first layout', 'Direct WhatsApp CTA', 'Hours & location'],
    sections: w.sections,
    extractedComponents: [],
    tags: [biz?.category || 'Business', biz?.city || 'Local', 'Demo'],
    timesUsed: 1,
    revisionHistory: demo.versions.map((ver) => ({
      version: `v${ver.version}`,
      date: ver.createdAt.split('T')[0],
      changes: ver.note,
      author: 'Freelancer',
    })),
  };
}

export const demoService = {
  listForFreelancer(freelancerId: string): Demo[] {
    return getDb().demos.filter((d) => d.freelancerId === freelancerId);
  },

  listAll(): Demo[] {
    return getDb().demos;
  },

  getByBusiness(businessId: string): Demo | undefined {
    return getDb().demos.find((d) => d.businessId === businessId);
  },

  getById(demoId: string): Demo | undefined {
    return getDb().demos.find((d) => d.id === demoId);
  },

  getPublicBySlug(slug: string): { demo: Demo; website: LibraryWebsite } | null {
    const demo = getDb().demos.find((d) => d.slug === slug && d.status === 'PUBLISHED');
    if (!demo) return null;
    const website = demoToLibraryWebsite(demo);
    if (!website) return null;
    return { demo, website };
  },

  async generateDraft(
    businessId: string,
    freelancerId: string,
    customPrompt?: string,
    themeOverride?: WebsiteData['theme']
  ): Promise<Demo> {
    return withDelay(() => {
      const website = makeWebsiteFromBusiness(businessId, customPrompt, themeOverride);
      let result!: Demo;
      updateDb((draft) => {
        const biz = draft.businesses.find((b) => b.id === businessId);
        if (biz) {
          biz.website = structuredClone(website);
          biz.status = biz.status === 'FOUND' || biz.status === 'GATHERED' ? 'BUILT' : biz.status;
          biz.updatedAt = nowIso();
        }
        if (draft.leadMeta[businessId]) {
          draft.leadMeta[businessId].saved = true;
        } else if (biz) {
          draft.leadMeta[businessId] = {
            freelancerId,
            websiteStatus: biz.hasWebsite ? 'WORKING' : 'NONE',
            hasSocial: true,
            hasPhotos: true,
            saved: true,
          };
        }
        const existing = draft.demos.find((d) => d.businessId === businessId);
        if (existing) {
          const nextVer = (existing.versions[existing.versions.length - 1]?.version ?? 0) + 1;
          const verId = uid('dv');
          existing.versions.push({
            id: verId,
            version: nextVer,
            note: customPrompt
              ? `AI update: ${customPrompt.slice(0, 60)}`
              : themeOverride
              ? `Template changed to ${themeOverride}`
              : 'Regenerated draft',
            createdAt: nowIso(),
            website: structuredClone(website),
          });
          if (existing.status === 'PUBLISHED') {
            existing.publishedVersionId = verId;
            if (biz?.website) biz.website.deployedUrl = `/demo/${existing.slug}`;
          }
          existing.updatedAt = nowIso();
          result = existing;
        } else {
          let slug = slugify(website.slug);
          if (draft.demos.some((d) => d.slug === slug)) slug = `${slug}-${uid('x').slice(-3)}`;
          const demo: Demo = {
            id: uid('demo'),
            freelancerId,
            businessId,
            slug,
            status: 'DRAFT',
            versions: [
              { id: uid('dv'), version: 1, note: 'Initial generated draft', createdAt: nowIso(), website: structuredClone(website) },
            ],
            updatedAt: nowIso(),
          };
          draft.demos.unshift(demo);
          result = demo;
        }
      });
      return result;
    }, 350);
  },

  async createAndPublishDemo(
    businessId: string,
    freelancerId: string,
    options?: { customPrompt?: string; theme?: WebsiteData['theme'] }
  ): Promise<Demo> {
    const draftDemo = await this.generateDraft(businessId, freelancerId, options?.customPrompt, options?.theme);
    const latestVerId = draftDemo.versions[draftDemo.versions.length - 1]?.id;
    return this.publish(draftDemo.id, draftDemo.slug, latestVerId);
  },

  async saveVersion(businessId: string, freelancerId: string, website: WebsiteData, note: string): Promise<Demo> {
    return withDelay(() => {
      let result!: Demo;
      updateDb((draft) => {
        const biz = draft.businesses.find((b) => b.id === businessId);
        if (biz) {
          biz.website = structuredClone({ ...website, updatedAt: nowIso() });
          if (biz.status === 'FOUND' || biz.status === 'GATHERED') biz.status = 'BUILT';
          biz.updatedAt = nowIso();
        }
        if (draft.leadMeta[businessId]) {
          draft.leadMeta[businessId].saved = true;
        } else if (biz) {
          draft.leadMeta[businessId] = {
            freelancerId,
            websiteStatus: biz.hasWebsite ? 'WORKING' : 'NONE',
            hasSocial: true,
            hasPhotos: true,
            saved: true,
          };
        }
        let demo = draft.demos.find((d) => d.businessId === businessId);
        if (!demo) {
          let slug = slugify(website.slug || biz?.name || 'demo');
          if (draft.demos.some((d) => d.slug === slug)) slug = `${slug}-${uid('x').slice(-3)}`;
          demo = { id: uid('demo'), freelancerId, businessId, slug, status: 'DRAFT', versions: [], updatedAt: nowIso() };
          draft.demos.unshift(demo);
        }
        const nextVer = (demo.versions[demo.versions.length - 1]?.version ?? 0) + 1;
        demo.versions.push({
          id: uid('dv'),
          version: nextVer,
          note: note.trim() || `Saved version ${nextVer}`,
          createdAt: nowIso(),
          website: structuredClone({ ...website, updatedAt: nowIso() }),
        });
        demo.updatedAt = nowIso();
        result = demo;
      });
      return result;
    }, 250);
  },

  async restoreVersion(demoId: string, versionId: string): Promise<WebsiteData> {
    return withDelay(() => {
      let restored!: WebsiteData;
      updateDb((draft) => {
        const demo = draft.demos.find((d) => d.id === demoId);
        if (!demo) throw new Error('Demo not found.');
        const ver = demo.versions.find((v) => v.id === versionId);
        if (!ver) throw new Error('Version not found.');
        restored = structuredClone({ ...ver.website, updatedAt: nowIso() });
        const biz = draft.businesses.find((b) => b.id === demo.businessId);
        if (biz) biz.website = structuredClone(restored);
        demo.updatedAt = nowIso();
      });
      return restored;
    }, 200);
  },

  async publish(demoId: string, slugInput: string, versionId?: string): Promise<Demo> {
    return withDelay(() => {
      const slug = slugify(slugInput);
      const db = getDb();
      if (db.demos.some((d) => d.id !== demoId && d.slug === slug)) {
        throw new Error(`The URL "/demo/${slug}" is already taken. Choose another slug.`);
      }
      let result!: Demo;
      updateDb((draft) => {
        const demo = draft.demos.find((d) => d.id === demoId);
        if (!demo) throw new Error('Demo not found.');
        const targetVersionId = versionId || demo.versions[demo.versions.length - 1]?.id;
        if (!targetVersionId) throw new Error('Save at least one version before publishing.');
        demo.slug = slug;
        demo.status = 'PUBLISHED';
        demo.publishedVersionId = targetVersionId;
        demo.publishedAt = nowIso();
        demo.updatedAt = nowIso();
        const biz = draft.businesses.find((b) => b.id === demo.businessId);
        if (biz) {
          if (biz.website) biz.website.deployedUrl = `/demo/${slug}`;
          if (biz.status === 'FOUND' || biz.status === 'GATHERED' || biz.status === 'BUILT') biz.status = 'DEPLOYED';
          biz.updatedAt = nowIso();
        }
        if (draft.leadMeta[demo.businessId]) {
          draft.leadMeta[demo.businessId].saved = true;
        }
        result = demo;
      });
      return result;
    }, 300);
  },

  async unpublish(demoId: string): Promise<Demo> {
    return withDelay(() => {
      let result!: Demo;
      updateDb((draft) => {
        const demo = draft.demos.find((d) => d.id === demoId);
        if (!demo) throw new Error('Demo not found.');
        demo.status = 'UNPUBLISHED';
        demo.updatedAt = nowIso();
        result = demo;
      });
      return result;
    }, 200);
  },

  // Website Library actions (keeps existing WebsiteLibraryView working via service layer)
  async cloneLibraryTemplate(template: LibraryWebsite): Promise<LibraryWebsite> {
    return withDelay(() => {
      const project: LibraryWebsite = {
        ...structuredClone(template),
        id: uid('lib'),
        name: `${template.name} Copy`,
        type: 'CLIENT_WEBSITE',
        status: 'DRAFT',
        version: '1.0',
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      updateDb((draft) => {
        draft.libraryWebsites.unshift(project);
      });
      return project;
    }, 250);
  },

  toggleFavorite(websiteId: string) {
    updateDb((draft) => {
      const w = draft.libraryWebsites.find((x) => x.id === websiteId);
      if (w) w.isFavorite = !w.isFavorite;
    });
  },

  updateLibraryStatus(websiteId: string, status: TemplateStatus) {
    updateDb((draft) => {
      const w = draft.libraryWebsites.find((x) => x.id === websiteId);
      if (w) {
        w.status = status;
        w.updatedAt = nowIso();
      }
    });
  },

  async submitLibraryFeedback(websiteId: string, feedbackText: string): Promise<LibraryWebsite> {
    return withDelay(() => {
      let updated!: LibraryWebsite;
      updateDb((draft) => {
        const w = draft.libraryWebsites.find((x) => x.id === websiteId);
        if (!w) throw new Error('Website not found.');
        const nextNum = (parseFloat(w.version) || 1) + 0.1;
        w.version = nextNum.toFixed(1);
        w.clientFeedback = [
          {
            id: uid('fb'),
            date: nowIso().split('T')[0],
            feedback: feedbackText,
            status: 'APPLIED',
            proposedFix: 'Revision recorded in mock prototype.',
            appliedInVersion: `v${w.version}`,
          },
          ...(w.clientFeedback || []),
        ];
        w.revisionHistory = [
          { version: `v${w.version}`, date: nowIso().split('T')[0], changes: feedbackText, author: 'Freelancer' },
          ...(w.revisionHistory || []),
        ];
        w.updatedAt = nowIso();
        updated = w;
      });
      return updated;
    }, 350);
  },
};
