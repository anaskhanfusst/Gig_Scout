import type { Demo, DemoVersion, LibraryWebsite, TemplateStatus, WebsiteData } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';
import { getGoogleBusinessProfile } from '../utils/googleBusinessProfile.ts';
import { resolveIndustryBlueprint } from '../utils/industryBlueprints.ts';

const THEME_PALETTES: Record<WebsiteData['theme'], { primary: string; secondary: string; accent: string }> = {
  'zen-editorial': { primary: '#2F4A24', secondary: '#F6F4EF', accent: '#B24115' },
  'artisan-warm': { primary: '#3A2318', secondary: '#FBF7F0', accent: '#C67D3B' },
  'sleek-luxury': { primary: '#1E1916', secondary: '#FAF7F4', accent: '#B88968' },
  'minimal-modern': { primary: '#0F172A', secondary: '#F8FAFC', accent: '#2563EB' },
  'vibrant-fresh': { primary: '#2C4257', secondary: '#FAF9F6', accent: '#E07A5F' },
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
  const bp = resolveIndustryBlueprint(b.name, b.category);
  const slug = slugify(b.name);
  const theme: WebsiteData['theme'] = themeOverride || b.website?.theme || bp.theme;
  const presetPalette = THEME_PALETTES[theme];
  const primary = themeOverride ? presetPalette.primary : b.research.visualPalette?.[0] || bp.palette.primary;
  const secondary = themeOverride ? presetPalette.secondary : b.research.visualPalette?.[1] || bp.palette.secondary;
  const accent = themeOverride ? presetPalette.accent : b.research.visualPalette?.[2] || bp.palette.accent;
  const heroImages = [bp.heroPhoto, bp.aboutPhoto];

  const formatLocalPrice = (idx: number) => {
    const o = bp.defaultOfferings[idx % bp.defaultOfferings.length];
    if (b.country === 'UK' || b.country === 'United Kingdom') return `£${o.priceGBP.toLocaleString()}`;
    if (b.country === 'US' || b.country === 'United States') return `$${o.priceUSD.toLocaleString()}`;
    return `PKR ${o.pricePKR.toLocaleString()}`;
  };

  const serviceItems =
    gProfile.services.length > 0
      ? gProfile.services.slice(0, 4).map((svc, idx) => {
          const bpItem = bp.defaultOfferings[idx % bp.defaultOfferings.length];
          return {
            name: svc,
            description: `Signature ${svc.toLowerCase()} delivered by ${b.name} in ${b.city}.`,
            price: formatLocalPrice(idx),
            tag: bpItem.tag,
          };
        })
      : bp.defaultOfferings.map((o, idx) => ({
          name: o.name,
          description: o.description,
          price: formatLocalPrice(idx),
          tag: o.tag,
        }));

  return {
    id: uid('web'),
    title: `${b.name} · ${b.city}`,
    tagline: customPrompt ? `${b.category}: ${customPrompt.slice(0, 72)}` : bp.subtitleTag,
    theme,
    slug,
    pages: bp.pages,
    primaryColor: primary,
    secondaryColor: secondary,
    accentColor: accent,
    sections: [
      {
        id: 'sec-hero',
        type: 'hero',
        title: customPrompt ? `${b.name} — ${customPrompt.slice(0, 46)}` : `${bp.heroCaptionTitle}`,
        subtitle: `${b.city.toUpperCase()} · ${bp.badgeLabel}`,
        content: gProfile.description,
        ctaText: bp.actionButtonLabel,
        ctaLink: '#book',
        images: heroImages,
      },
      {
        id: 'sec-services',
        type: bp.key === 'restaurant' || bp.key === 'bakery' || bp.key === 'matcha' || bp.key === 'teahouse' ? 'menu' : 'services',
        title: bp.catalogHeading,
        subtitle: bp.subtitleTag.toUpperCase(),
        content: bp.catalogSub,
        items: serviceItems,
      },
      {
        id: 'sec-about',
        type: 'about',
        title: `${bp.aboutHeadlinePrefix} ${b.name}`,
        content: bp.aboutQuote,
        subtitle: `${b.name.toUpperCase()} · ${b.city.toUpperCase()}`,
      },
      {
        id: 'sec-hours',
        type: 'hours',
        title: 'Hours & Location',
        subtitle: `${b.address} · ${gProfile.hours}`,
      },
    ],
    qualityScore: 95,
    qualityAudit: {
      score: 95,
      checks: [
        { name: 'Industry-Matched Layout & Visuals', passed: true, detail: `Tailored ${bp.key} blueprint applied with real imagery.` },
        { name: 'Mobile Responsiveness', passed: true, detail: 'Preview ready across 375px – 1440px.' },
        { name: 'Google Business Details Synced', passed: true, detail: `Address, hours, ${b.rating}★ rating & reviews connected.` },
        { name: 'Direct WhatsApp & Phone CTA', passed: true, detail: `Connected to ${b.phone}.` },
      ],
      fixesApplied: [
        customPrompt ? `AI refinement applied: ${customPrompt}` : `Generated bespoke ${bp.key} site from ${b.name}'s Google profile.`,
      ],
    },
    updatedAt: nowIso(),
  };
}

/** Build a LibraryWebsite view model so LiveWebsiteRenderer works seamlessly for Studio, My Leads, Discovery & /demo/:slug. */
export function demoToLibraryWebsite(demo: Demo, version?: DemoVersion): LibraryWebsite | null {
  const db = getDb();
  const biz = db.businesses.find((b) => b.id === demo.businessId);
  const v = version || demo.versions.find((x) => x.id === demo.publishedVersionId) || demo.versions[demo.versions.length - 1];
  if (!v) return null;
  const w = v.website;
  const bp = resolveIndustryBlueprint(biz?.name || w.title, biz?.category || 'General');
  const heroImg = w.sections?.find((s) => s.type === 'hero')?.images?.[0] || bp.heroPhoto;

  const result: LibraryWebsite & { businessContext?: any } = {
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
    thumbnailUrl: heroImg,
    previewUrl: `/demo/${demo.slug}`,
    liveUrl: demo.status === 'PUBLISHED' ? `/demo/${demo.slug}` : undefined,
    qualityScore: w.qualityScore || 94,
    qualityProfile: {
      overallScore: w.qualityScore || 94,
      visualQuality: 95,
      mobileResponsiveness: 96,
      performance: 94,
      accessibility: 93,
      seoStructure: 92,
      reusabilityScore: 90,
      auditChecks: w.qualityAudit?.checks || [],
    },
    designSystem: {
      id: 'ds-' + demo.slug,
      name: `${biz?.name || w.title} System`,
      themeStyle: w.theme,
      colorPalette: {
        primary: w.primaryColor || bp.palette.primary,
        secondary: w.secondaryColor || bp.palette.secondary,
        accent: w.accentColor || bp.palette.accent,
        background: bp.palette.background,
        text: bp.palette.text,
      },
      fontPairing: { display: bp.fontDisplay, body: 'Plus Jakarta Sans', mono: 'JetBrains Mono' },
      radiusScale: 'rounded-xl',
      headerStyle: 'Sticky Clean Bar',
      footerStyle: 'Minimal Footer',
      buttonVariant: 'Rounded Pill',
    },
    pages: w.pages?.length ? w.pages : bp.pages,
    features: ['Industry-tailored layout', 'Direct WhatsApp CTA', 'Hours & location'],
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
    businessContext: biz
      ? {
          phone: biz.phone,
          email: biz.email,
          address: biz.address,
          city: biz.city,
          country: biz.country,
          location: biz.location,
          rating: biz.rating,
          reviewCount: biz.reviewCount,
          hours: biz.research?.hours,
          description: biz.research?.description,
          topReviews: biz.research?.topReviews,
        }
      : undefined,
  };

  return result;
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
    const cleanSlug = slugify(slug);
    const db = getDb();

    // 1. Match published (or active draft) Demo by slug
    const demo =
      db.demos.find((d) => d.slug === cleanSlug && d.status === 'PUBLISHED') ||
      db.demos.find((d) => d.slug === cleanSlug && d.status !== 'UNPUBLISHED');
    if (demo) {
      const website = demoToLibraryWebsite(demo);
      if (website) return { demo, website };
    }

    // 2. Match Website Library starter/client template by previewUrl, liveUrl, or id slug
    const libSite = db.libraryWebsites.find((w) => {
      const previewSlug = (w.previewUrl || '').replace(/^\/demo\//, '');
      const idSlug = w.id.replace(/^lib-(client-)?/, '');
      return (
        w.id === slug ||
        w.id === cleanSlug ||
        previewSlug === cleanSlug ||
        idSlug === cleanSlug ||
        slugify(w.name) === cleanSlug ||
        slugify(w.businessName) === cleanSlug
      );
    });
    if (libSite) {
      const synthDemo: Demo = {
        id: `demo-${libSite.id}`,
        freelancerId: 'fp-1',
        businessId: libSite.id,
        slug: cleanSlug,
        status: 'PUBLISHED',
        versions: [],
        updatedAt: libSite.updatedAt,
      };
      return { demo: synthDemo, website: libSite };
    }

    // 3. Match any Business in the database by website.slug or slugified name (so no lead link ever 404s)
    const biz = db.businesses.find(
      (b) => (b.website?.slug && slugify(b.website.slug) === cleanSlug) || slugify(b.name) === cleanSlug
    );
    if (biz) {
      const w = biz.website || makeWebsiteFromBusiness(biz.id);
      const synthDemo: Demo = {
        id: `demo-${biz.id}`,
        freelancerId: db.leadMeta[biz.id]?.freelancerId || 'fp-1',
        businessId: biz.id,
        slug: cleanSlug,
        status: 'PUBLISHED',
        versions: [{ id: `dv-${biz.id}-live`, version: 1, note: 'Live preview', createdAt: biz.updatedAt, website: w }],
        publishedVersionId: `dv-${biz.id}-live`,
        updatedAt: biz.updatedAt,
      };
      const website = demoToLibraryWebsite(synthDemo);
      if (website) return { demo: synthDemo, website };
    }

    return null;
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
