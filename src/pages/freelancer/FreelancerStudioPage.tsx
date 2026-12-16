import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Save, History, Globe, Eye, EyeOff, ExternalLink, RotateCcw,
  Monitor, Tablet, Smartphone, Send,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo.tsx';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { leadService } from '../../services/leadService.ts';
import { demoService, demoToLibraryWebsite } from '../../services/demoService.ts';
import { LiveWebsiteRenderer } from '../../components/LiveWebsiteRenderer.tsx';
import type { WebsiteData } from '../../types/index.ts';
import { Badge, EmptyState, Modal } from '../../components/ui/index.tsx';
import { BuildWorkspaceTabs } from './workspaceTabs.tsx';

export const FreelancerStudioPage: React.FC = () => {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const { toast } = useToast();
  useDb();
  const fpId = session!.freelancerProfile!.id;

  const leads = leadService.listForFreelancer(fpId);
  const activeLead = leads.find((l) => l.business.id === businessId) || leads[0];
  const existingDemo = activeLead ? demoService.getByBusiness(activeLead.business.id) : undefined;

  const [draft, setDraft] = useState<WebsiteData | null>(activeLead?.business.website || null);
  const [dirty, setDirty] = useState(false);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [versionNote, setVersionNote] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [showVersions, setShowVersions] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [slugInput, setSlugInput] = useState('');
  const [selectedVerId, setSelectedVerId] = useState<string>('');

  useEffect(() => {
    const biz = leads.find((l) => l.business.id === businessId)?.business || leads[0]?.business;
    setDraft(biz?.website ? structuredClone(biz.website) : null);
    setDirty(false);
    const d = biz ? demoService.getByBusiness(biz.id) : undefined;
    setSlugInput(d?.slug || biz?.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || '');
    setSelectedVerId(d?.versions[d.versions.length - 1]?.id || '');
  }, [businessId, fpId]);

  if (!activeLead) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <EmptyState
          icon={<Globe className="w-5 h-5" />}
          title="No leads available for a demo yet"
          description="Discover and select a business first, then generate a custom demo website here."
          action={<button onClick={() => navigate('/f/discover')} className="px-4 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer">Find Businesses</button>}
        />
      </div>
    );
  }

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const demo = await demoService.generateDraft(activeLead.business.id, fpId, customPrompt || undefined);
      const latest = demo.versions[demo.versions.length - 1];
      setDraft(structuredClone(latest.website));
      setSlugInput(demo.slug);
      setSelectedVerId(latest.id);
      setDirty(false);
      setCustomPrompt('');
      toast(`Generated mock demo (v${latest.version}) for ${activeLead.business.name}`, 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveVersion = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const demo = await demoService.saveVersion(activeLead.business.id, fpId, draft, versionNote || 'Manual edit');
      const latest = demo.versions[demo.versions.length - 1];
      setSlugInput(demo.slug);
      setSelectedVerId(latest.id);
      setVersionNote('');
      setDirty(false);
      toast(`Saved as version v${latest.version}`, 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRestore = async (verId: string) => {
    if (!existingDemo) return;
    const restored = await demoService.restoreVersion(existingDemo.id, verId);
    setDraft(restored);
    setDirty(false);
    setShowVersions(false);
    toast('Restored version. Save to create a new revision if edited.', 'info');
  };

  const handlePublish = async () => {
    if (!existingDemo) return toast('Save a version first before publishing.', 'error');
    try {
      const updated = await demoService.publish(existingDemo.id, slugInput, selectedVerId || undefined);
      setPublishOpen(false);
      toast(`Published at /demo/${updated.slug}`, 'success');
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  const handleUnpublish = async () => {
    if (!existingDemo) return;
    await demoService.unpublish(existingDemo.id);
    toast('Demo unpublished — public link now shows unavailable', 'info');
  };

  const previewLib = draft
    ? demoToLibraryWebsite(
        existingDemo || {
          id: 'tmp-' + activeLead.business.id,
          freelancerId: fpId,
          businessId: activeLead.business.id,
          slug: draft.slug,
          status: 'DRAFT',
          versions: [],
          updatedAt: draft.updatedAt,
        },
        { id: 'tmp-v', version: existingDemo?.versions.length || 1, note: 'Preview', createdAt: draft.updatedAt, website: draft }
      )
    : null;

  const updateHero = (patch: { title?: string; content?: string; ctaText?: string }) => {
    if (!draft) return;
    const sections = draft.sections.map((s) => (s.type === 'hero' ? { ...s, ...patch } : s));
    setDraft({ ...draft, sections });
    setDirty(true);
  };

  const hero = draft?.sections.find((s) => s.type === 'hero');
  const vpWidth = viewport === 'mobile' ? 'max-w-[375px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'max-w-full';

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <BuildWorkspaceTabs />
      {/* Toolbar */}
      <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeLead.business.id}
            onChange={(e) => {
              if (dirty && !confirm('You have unsaved changes. Switch business anyway?')) return;
              navigate(`/f/studio/${e.target.value}`);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs font-medium"
          >
            {leads.map((l) => (
              <option key={l.business.id} value={l.business.id}>{l.business.name} ({l.business.city})</option>
            ))}
          </select>
          {existingDemo && (
            <Badge tone={existingDemo.status === 'PUBLISHED' ? 'success' : existingDemo.status === 'UNPUBLISHED' ? 'warning' : 'neutral'}>
              {existingDemo.status}
            </Badge>
          )}
          {dirty && <Badge tone="warning">Unsaved changes</Badge>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button onClick={() => setShowVersions(true)} disabled={!existingDemo} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#241E19] text-xs disabled:opacity-40 cursor-pointer">
            <History className="w-3.5 h-3.5" /> Versions ({existingDemo?.versions.length || 0})
          </button>
          {existingDemo?.status === 'PUBLISHED' ? (
            <>
              <Link to={`/demo/${existingDemo.slug}`} target="_blank" className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#68D391]/15 text-[#68D391] border border-[#68D391]/30 text-xs">
                <ExternalLink className="w-3.5 h-3.5" /> /demo/{existingDemo.slug}
              </Link>
              <button onClick={handleUnpublish} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#241E19] text-amber-300 text-xs cursor-pointer">
                <EyeOff className="w-3.5 h-3.5" /> Unpublish
              </button>
            </>
          ) : (
            <button onClick={() => setPublishOpen(true)} disabled={!existingDemo} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#68D391] text-[#12100E] text-xs font-bold disabled:opacity-40 cursor-pointer">
              <Eye className="w-3.5 h-3.5" /> Publish
            </button>
          )}
          <button onClick={() => navigate(`/f/leads/${activeLead.business.id}`)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#241E19] text-xs cursor-pointer">
            <Send className="w-3.5 h-3.5 text-[#E07A5F]" /> View in My Leads
          </button>
        </div>
      </div>

      <div className="grid xl:grid-cols-[320px_1fr] gap-4 items-start">
        {/* Editor panel */}
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] p-4 space-y-4">
          <div className="space-y-2">
            <label className="text-[11px] font-mono uppercase text-[#8C7F73]">Mock AI Generator</label>
            <input
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Optional style note (e.g. bold luxury)"
              className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs"
            />
            <button onClick={handleGenerate} disabled={generating} className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#E07A5F] text-[#12100E] text-xs font-bold cursor-pointer disabled:opacity-60">
              <BrandLogo className="w-4 h-4" tone="dark" /> {generating ? 'Generating...' : draft ? 'Regenerate Draft' : 'Generate Demo Draft'}
            </button>
          </div>

          {draft && (
            <>
              <div className="pt-3 border-t border-[#241E19] space-y-3">
                <div className="text-[11px] font-mono uppercase text-[#8C7F73]">Edit Content</div>
                <div>
                  <label className="block text-[11px] text-[#9E9084] mb-1">Site Title</label>
                  <input value={draft.title} onChange={(e) => { setDraft({ ...draft, title: e.target.value }); setDirty(true); }} className="w-full px-3 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9E9084] mb-1">Hero Headline</label>
                  <input value={hero?.title || ''} onChange={(e) => updateHero({ title: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9E9084] mb-1">Hero Description</label>
                  <textarea value={hero?.content || ''} onChange={(e) => updateHero({ content: e.target.value })} rows={3} className="w-full px-3 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] text-[#9E9084] mb-1">Primary CTA Button</label>
                  <input value={hero?.ctaText || ''} onChange={(e) => updateHero({ ctaText: e.target.value })} className="w-full px-3 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['primaryColor', 'secondaryColor', 'accentColor'] as const).map((k) => (
                    <label key={k} className="text-[10px] text-[#8C7F73] flex flex-col gap-1">
                      {k.replace('Color', '')}
                      <input type="color" value={draft[k]} onChange={(e) => { setDraft({ ...draft, [k]: e.target.value }); setDirty(true); }} className="w-full h-7 rounded cursor-pointer bg-transparent" />
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#241E19] space-y-2">
                <input
                  value={versionNote}
                  onChange={(e) => setVersionNote(e.target.value)}
                  placeholder="Version note (e.g. Updated headline)"
                  className="w-full px-3 py-1.5 rounded-lg bg-[#12100E] border border-[#332A22] text-xs"
                />
                <button onClick={handleSaveVersion} disabled={saving} className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#2B241D] hover:bg-[#3A3027] text-xs font-semibold cursor-pointer disabled:opacity-60">
                  <Save className="w-3.5 h-3.5 text-[#68D391]" /> {saving ? 'Saving...' : 'Save New Version'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Live Preview */}
        <div className="rounded-2xl bg-[#181512] border border-[#2B241D] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#241E19] flex items-center justify-between">
            <span className="text-xs text-[#9E9084] truncate">Live Preview · {activeLead.business.name}</span>
            <div className="flex items-center gap-1">
              {([['desktop', Monitor], ['tablet', Tablet], ['mobile', Smartphone]] as const).map(([id, Icon]) => (
                <button key={id} onClick={() => setViewport(id)} className={`p-1.5 rounded cursor-pointer ${viewport === id ? 'bg-[#E07A5F] text-[#12100E]' : 'text-[#8C7F73] hover:text-[#F4EBD9]'}`} title={id}>
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>
          <div className="bg-[#0E0C0A] p-3 flex justify-center overflow-auto max-h-[72vh]">
            {previewLib ? (
              <div data-gs-preserve-theme="true" className={`w-full ${vpWidth} bg-white rounded-lg overflow-hidden shadow-2xl transition-all`}>
                <LiveWebsiteRenderer website={previewLib} deviceMode={viewport} />
              </div>
            ) : (
              <div className="py-20 px-6 text-center text-xs text-[#8C7F73]">
                Click <strong>Generate Demo Draft</strong> to create a website preview for {activeLead.business.name}.
              </div>
            )}
          </div>
        </div>
      </div>

      {showVersions && existingDemo && (
        <Modal title="Version History" onClose={() => setShowVersions(false)}>
          <div className="space-y-2">
            {[...existingDemo.versions].reverse().map((v) => (
              <div key={v.id} className="p-3 rounded-xl bg-[#201B16] border border-[#2B241D] flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span>v{v.version}</span>
                    {existingDemo.publishedVersionId === v.id && <Badge tone="success">Published</Badge>}
                  </div>
                  <div className="text-[11px] text-[#9E9084]">{v.note}</div>
                  <div className="text-[10px] text-[#6F6358]">{new Date(v.createdAt).toLocaleString()}</div>
                </div>
                <button onClick={() => handleRestore(v.id)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2B241D] hover:bg-[#3A3027] text-xs cursor-pointer">
                  <RotateCcw className="w-3 h-3" /> Restore
                </button>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {publishOpen && existingDemo && (
        <Modal title="Publish Demo Website" onClose={() => setPublishOpen(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[#C4B5A5] mb-1">Public URL Slug</label>
              <div className="flex items-center rounded-lg bg-[#12100E] border border-[#332A22] px-3 py-2 text-xs">
                <span className="text-[#8C7F73]">/demo/</span>
                <input value={slugInput} onChange={(e) => setSlugInput(e.target.value)} className="flex-1 bg-transparent focus:outline-none text-[#F4EBD9]" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#C4B5A5] mb-1">Version to publish</label>
              <select value={selectedVerId} onChange={(e) => setSelectedVerId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#12100E] border border-[#332A22] text-xs">
                {existingDemo.versions.map((v) => (
                  <option key={v.id} value={v.id}>v{v.version} — {v.note}</option>
                ))}
              </select>
            </div>
            <button onClick={handlePublish} className="w-full py-2.5 rounded-lg bg-[#68D391] text-[#12100E] text-xs font-bold cursor-pointer">
              Publish Live Preview
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
