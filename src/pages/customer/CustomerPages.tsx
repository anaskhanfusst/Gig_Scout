import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Search, CheckCircle2, MapPin, Briefcase, Plus, Star, MessageSquare,
  Scale, ArrowLeft, Handshake, FileText, FolderKanban, Radio, X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { useDb } from '../../services/mockDb.ts';
import { freelancerService } from '../../services/freelancerService.ts';
import {
  customerService, requirementService, proposalService, projectService, reviewService, messageService,
} from '../../services/marketplaceServices.ts';
import { Avatar, Badge, EmptyState, Modal, RatingStars, StatCard, formatMoney } from '../../components/ui/index.tsx';

export const CustomerDashboardPage: React.FC = () => {
  const { session } = useAuth();
  useDb();
  const navigate = useNavigate();
  const cpId = session!.customerProfile!.id;

  const reqs = requirementService.listForCustomer(cpId);
  const props = proposalService.listForCustomer(cpId);
  const projs = projectService.listForCustomer(cpId);
  const revs = reviewService.listByCustomer(cpId);
  const pendingReviews = projs.filter((p) => p.status === 'COMPLETED' && !revs.some((r) => r.projectId === p.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-serif font-bold">Welcome, {session?.user.name.split(' ')[0]}</h1>
          <p className="text-xs text-[#6E6256] mt-0.5">Find registered developers, post requirements, and manage your projects.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/c/developers" className="px-4 py-2 rounded-lg bg-white border border-[#E4DACE] text-xs font-semibold flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-[#C2593F]" /> Find Developers
          </Link>
          <Link to="/c/requirements/new" className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Post Requirement
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard light label="Open Requirements" value={reqs.filter((r) => r.status === 'OPEN').length} onClick={() => navigate('/c/requirements')} />
        <StatCard light label="Proposals Received" value={props.length} sub={`${props.filter((p) => p.awaiting === 'CUSTOMER' && (p.status === 'SUBMITTED' || p.status === 'COUNTERED')).length} need review`} onClick={() => navigate('/c/proposals')} />
        <StatCard light label="Active Projects" value={projs.filter((p) => p.status === 'ACTIVE').length} onClick={() => navigate('/c/projects')} />
        <StatCard light label="Pending Reviews" value={pendingReviews.length} onClick={() => navigate('/c/reviews')} />
      </div>

      {pendingReviews.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-900">
            <strong>{pendingReviews.length} completed project(s)</strong> ready for your review!
          </div>
          <Link to="/c/reviews" className="px-3.5 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold">Leave a Review</Link>
        </div>
      )}

      {reqs.length === 0 && projs.length === 0 ? (
        <EmptyState
          light
          icon={<Search className="w-5 h-5" />}
          title="Start your first project"
          description="Browse skilled web developers or post a requirement to receive custom proposals."
          action={
            <div className="flex gap-2">
              <Link to="/c/developers" className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Browse Developers</Link>
              <Link to="/c/requirements/new" className="px-4 py-2 rounded-lg bg-white border border-[#DFD5C7] text-xs font-semibold">Post a Requirement</Link>
            </div>
          }
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E4DACE] rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold">Recent Proposals</h2>
            {props.length === 0 ? (
              <p className="text-xs text-[#7A6E62]">No proposals yet.</p>
            ) : (
              props.slice(0, 3).map((p) => {
                const req = reqs.find((r) => r.id === p.requirementId);
                const dev = freelancerService.getById(p.freelancerId);
                return (
                  <Link key={p.id} to="/c/proposals" className="block p-3 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0] hover:border-[#E07A5F]/50">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{dev?.user.name || 'Developer'}</span>
                      <span className="text-[#C2593F]">{formatMoney(p.price, req?.currency)}</span>
                    </div>
                    <div className="text-[11px] text-[#6E6256] mt-0.5">{req?.title} · {p.status}</div>
                  </Link>
                );
              })
            )}
          </div>
          <div className="bg-white border border-[#E4DACE] rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold">My Projects</h2>
            {projs.length === 0 ? (
              <p className="text-xs text-[#7A6E62]">Accept a proposal to start a project.</p>
            ) : (
              projs.slice(0, 3).map((p) => (
                <Link key={p.id} to={`/c/projects/${p.id}`} className="block p-3 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0] hover:border-[#E07A5F]/50">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span>{p.title}</span>
                    <Badge light tone={p.status === 'COMPLETED' ? 'success' : 'info'}>{p.status}</Badge>
                  </div>
                  <div className="text-[11px] text-[#6E6256] mt-0.5">
                    {p.milestones.filter((m) => m.status === 'APPROVED').length}/{p.milestones.length} milestones approved
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const CustomerFindDevelopersPage: React.FC = () => {
  const db = useDb();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [skill, setSkill] = useState('ALL');
  const [availability, setAvailability] = useState<'ALL' | 'AVAILABLE' | 'LIMITED'>('ALL');
  const [minExp, setMinExp] = useState(0);
  const [sort, setSort] = useState<'rank' | 'rating' | 'rate_asc' | 'rate_desc' | 'experience'>('rank');
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const skills = db.skillCategories.filter((c) => c.type === 'SKILL').map((c) => c.name);
  const devs = freelancerService.search({ query, skill, availability, minExperience: minExp, sort });

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast('You can compare up to 3 developers at a time', 'info');
        return prev;
      }
      return [...prev, id];
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-serif font-bold">Find Developers</h1>
          <p className="text-xs text-[#6E6256]">Search and compare registered Gig Scout web developers.</p>
        </div>
        {compareIds.length >= 2 && (
          <button
            onClick={() => navigate(`/c/compare?ids=${compareIds.join(',')}`)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer"
          >
            <Scale className="w-4 h-4" /> Compare ({compareIds.length})
          </button>
        )}
      </div>

      <div className="bg-white border border-[#E4DACE] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, skill, city..." className="px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
        <select value={skill} onChange={(e) => setSkill(e.target.value)} className="px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs">
          <option value="ALL">All skills</option>
          {skills.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={availability} onChange={(e) => setAvailability(e.target.value as any)} className="px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs">
          <option value="ALL">Any availability</option>
          <option value="AVAILABLE">Available now</option>
          <option value="LIMITED">Limited</option>
        </select>
        <select value={minExp} onChange={(e) => setMinExp(Number(e.target.value))} className="px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs">
          <option value={0}>Any experience</option>
          <option value={2}>2+ years</option>
          <option value={5}>5+ years</option>
          <option value={7}>7+ years</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs">
          <option value="rank">Sort: Top Ranked</option>
          <option value="rating">Sort: Highest Rated</option>
          <option value="rate_asc">Sort: Rate Low → High</option>
          <option value="rate_desc">Sort: Rate High → Low</option>
          <option value="experience">Sort: Most Experienced</option>
        </select>
      </div>

      {devs.length === 0 ? (
        <EmptyState
          light
          icon={<Search className="w-5 h-5" />}
          title="No developers match these filters"
          description="Try clearing a filter or searching a broader skill."
          action={<button onClick={() => { setQuery(''); setSkill('ALL'); setAvailability('ALL'); setMinExp(0); }} className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer">Clear Filters</button>}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {devs.map((d) => {
            const comparing = compareIds.includes(d.profile.id);
            return (
              <div key={d.profile.id} className="bg-white border border-[#E4DACE] rounded-2xl p-5 flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <Avatar name={d.user.name} color={d.user.avatarColor} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Link to={`/c/developers/${d.profile.id}`} className="font-semibold text-sm hover:text-[#C2593F] truncate">{d.user.name}</Link>
                      {d.profile.verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    </div>
                    <div className="text-[11px] text-[#6E6256] line-clamp-1">{d.profile.headline}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <RatingStars rating={d.avgRating} count={d.reviewCount} light />
                  <span className="font-semibold">{formatMoney(d.profile.hourlyRate, d.profile.currency)}/hr</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#6E6256]">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {d.profile.location}</span>
                  <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {d.profile.yearsExperience} yrs</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {d.profile.skills.slice(0, 4).map((s) => <Badge key={s} light>{s}</Badge>)}
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#EFE7DA] mt-auto">
                  <Link to={`/c/developers/${d.profile.id}`} className="flex-1 text-center py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">View Profile</Link>
                  <button
                    onClick={() => toggleCompare(d.profile.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${comparing ? 'bg-[#2B241D] text-white border-[#2B241D]' : 'bg-[#FAF6F0] border-[#DFD5C7] text-[#5C5146]'}`}
                  >
                    {comparing ? 'Added' : 'Compare'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CustomerDeveloperDetailPage: React.FC = () => {
  const { id = '' } = useParams();
  const { session } = useAuth();
  const navigate = useNavigate();
  useDb();
  const dev = freelancerService.getById(id);
  const reviews = dev ? reviewService.listForFreelancer(dev.profile.id) : [];

  if (!dev) return <div className="text-sm text-[#6E6256]">Developer not found.</div>;

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <Link to="/c/developers" className="inline-flex items-center gap-1 text-xs text-[#6E6256] hover:text-[#2B241D]">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to developers
      </Link>
      <div className="bg-white border border-[#E4DACE] rounded-2xl p-6 flex flex-col sm:flex-row gap-5">
        <Avatar name={dev.user.name} color={dev.user.avatarColor} size="lg" />
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-serif font-bold">{dev.user.name}</h1>
            {dev.profile.verified && <Badge light tone="success"><CheckCircle2 className="w-3 h-3" /> Verified</Badge>}
            <Badge light tone={dev.profile.availability === 'AVAILABLE' ? 'success' : 'warning'}>{dev.profile.availability}</Badge>
          </div>
          <p className="text-sm text-[#5C5146]">{dev.profile.headline}</p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#6E6256]">
            <RatingStars rating={dev.avgRating} count={dev.reviewCount} light />
            <span>{dev.profile.location}</span>
            <span>{dev.profile.yearsExperience} yrs · {dev.profile.completedProjects} projects</span>
            <span className="font-semibold text-[#2B241D]">{formatMoney(dev.profile.hourlyRate, dev.profile.currency)}/hr</span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">{dev.profile.skills.map((s) => <Badge key={s} light>{s}</Badge>)}</div>
        </div>
        <div className="flex sm:flex-col gap-2 shrink-0">
          <button
            onClick={() => navigate(`/c/requirements/new?invite=${dev.profile.id}`)}
            className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer"
          >
            Invite to Project
          </button>
          <button
            onClick={() => {
              messageService.getOrCreateConversation(session!.customerProfile!.id, dev.profile.id, `Chat with ${dev.user.name}`);
              navigate('/c/messages');
            }}
            className="px-4 py-2 rounded-lg bg-[#FAF6F0] border border-[#DFD5C7] text-xs font-semibold cursor-pointer"
          >
            Message
          </button>
        </div>
      </div>

      {dev.profile.bio && (
        <div className="bg-white border border-[#E4DACE] rounded-2xl p-5">
          <h2 className="text-sm font-semibold mb-2">About</h2>
          <p className="text-sm text-[#5C5146]">{dev.profile.bio}</p>
        </div>
      )}

      <div className="bg-white border border-[#E4DACE] rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-semibold">Portfolio ({dev.profile.portfolio.length})</h2>
        {dev.profile.portfolio.length === 0 ? (
          <p className="text-xs text-[#7A6E62]">No portfolio items yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {dev.profile.portfolio.map((p) => (
              <div key={p.id} className="rounded-xl border border-[#E6DDD0] overflow-hidden bg-[#FAF6F0]">
                {p.imageUrl && <img src={p.imageUrl} alt={p.title} className="w-full h-32 object-cover" />}
                <div className="p-3 space-y-1">
                  <div className="text-xs font-semibold">{p.title}</div>
                  <div className="text-[11px] text-[#6E6256]">{p.description}</div>
                  {p.demoSlug && (
                    <Link to={`/demo/${p.demoSlug}`} target="_blank" className="inline-block text-[11px] font-semibold text-[#C2593F] hover:underline pt-1">
                      View live demo →
                    </Link>
                  )}
                  {!p.demoSlug && p.url && (
                    <a href={p.url} target="_blank" rel="noreferrer" className="inline-block text-[11px] font-semibold text-[#C2593F] hover:underline pt-1">
                      Open live site →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border border-[#E4DACE] rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-semibold">Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="text-xs text-[#7A6E62]">No reviews yet.</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0]">
              <RatingStars rating={r.rating} light />
              <p className="text-xs text-[#5C5146] mt-1">{r.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const CustomerComparePage: React.FC = () => {
  const params = new URLSearchParams(window.location.search);
  const ids = (params.get('ids') || '').split(',').filter(Boolean);
  const devs = ids.map((id) => freelancerService.getById(id)).filter((x): x is NonNullable<typeof x> => !!x);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-serif font-bold">Compare Developers</h1>
        <Link to="/c/developers" className="text-xs font-semibold text-[#C2593F]">← Back to search</Link>
      </div>
      {devs.length < 2 ? (
        <EmptyState light title="Pick at least 2 developers to compare" description="Select 2 or 3 developers from Find Developers." action={<Link to="/c/developers" className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Find Developers</Link>} />
      ) : (
        <div className="bg-white border border-[#E4DACE] rounded-2xl overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF6F0] border-b border-[#E6DDD0]">
              <tr>
                <th className="p-4 text-[#7A6E62]">Attribute</th>
                {devs.map((d) => (
                  <th key={d.profile.id} className="p-4">
                    <div className="flex items-center gap-2">
                      <Avatar name={d.user.name} color={d.user.avatarColor} size="sm" />
                      <div>
                        <div className="font-semibold">{d.user.name}</div>
                        <div className="text-[10px] font-normal text-[#6E6256]">{d.profile.location}</div>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DA]">
              <tr><td className="p-4 font-medium">Rate</td>{devs.map((d) => <td key={d.profile.id} className="p-4 font-semibold">{formatMoney(d.profile.hourlyRate, d.profile.currency)}/hr</td>)}</tr>
              <tr><td className="p-4 font-medium">Rating</td>{devs.map((d) => <td key={d.profile.id}><RatingStars rating={d.avgRating} count={d.reviewCount} light /></td>)}</tr>
              <tr><td className="p-4 font-medium">Experience</td>{devs.map((d) => <td key={d.profile.id} className="p-4">{d.profile.yearsExperience} years</td>)}</tr>
              <tr><td className="p-4 font-medium">Completed</td>{devs.map((d) => <td key={d.profile.id} className="p-4">{d.profile.completedProjects} projects</td>)}</tr>
              <tr><td className="p-4 font-medium">Availability</td>{devs.map((d) => <td key={d.profile.id} className="p-4"><Badge light tone={d.profile.availability === 'AVAILABLE' ? 'success' : 'warning'}>{d.profile.availability}</Badge></td>)}</tr>
              <tr><td className="p-4 font-medium">Skills</td>{devs.map((d) => <td key={d.profile.id} className="p-4"><div className="flex flex-wrap gap-1">{d.profile.skills.map((s) => <Badge key={s} light>{s}</Badge>)}</div></td>)}</tr>
              <tr><td className="p-4 font-medium">Action</td>{devs.map((d) => <td key={d.profile.id} className="p-4"><Link to={`/c/requirements/new?invite=${d.profile.id}`} className="px-3 py-1.5 rounded-lg bg-[#E07A5F] text-white text-xs font-bold inline-block">Invite</Link></td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export const CustomerRequirementsPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const cpId = session!.customerProfile!.id;
  const reqs = requirementService.listForCustomer(cpId);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">My Requirements</h1>
          <p className="text-xs text-[#6E6256]">Projects you have posted for registered developers.</p>
        </div>
        <Link to="/c/requirements/new" className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Post Requirement
        </Link>
      </div>
      {reqs.length === 0 ? (
        <EmptyState light icon={<FileText className="w-5 h-5" />} title="No requirements posted yet" description="Post a project requirement so developers can send you proposals." action={<Link to="/c/requirements/new" className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Post Requirement</Link>} />
      ) : (
        <div className="space-y-3">
          {reqs.map((r) => {
            const pCount = db.proposals.filter((p) => p.requirementId === r.id).length;
            return (
              <div key={r.id} className="bg-white border border-[#E4DACE] rounded-2xl p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm">{r.title}</h3>
                    <Badge light tone={r.status === 'OPEN' ? 'success' : r.status === 'IN_PROGRESS' ? 'info' : 'neutral'}>{r.status}</Badge>
                    <Badge light tone={r.visibility === 'INVITED' ? 'accent' : 'info'}>
                      {r.visibility === 'INVITED' ? 'SPECIAL INVITE' : 'BROADCASTED'}
                    </Badge>
                  </div>
                  <span className="text-xs font-semibold text-[#C2593F]">{formatMoney(r.budgetMin, r.currency)} – {formatMoney(r.budgetMax, r.currency)}</span>
                </div>
                <p className="text-xs text-[#5C5146]">{r.description}</p>
                <div className="flex items-center justify-between pt-2 text-[11px] text-[#6E6256]">
                  <span>{pCount} proposal(s) received · Due {r.deadline}</span>
                  <div className="flex gap-2">
                    <Link to="/c/proposals" className="font-semibold text-[#C2593F] hover:underline">View Proposals</Link>
                    {r.status === 'OPEN' && (
                      <button onClick={() => requirementService.close(r.id)} className="text-[#7A6E62] hover:text-red-600 cursor-pointer">Close</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CustomerNewRequirementPage: React.FC = () => {
  const { session } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const inviteParam = new URLSearchParams(window.location.search).get('invite');
  const devs = freelancerService.listAll();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Restaurant Website');
  const [skillsText, setSkillsText] = useState('React, Tailwind CSS');
  const [budgetMin, setBudgetMin] = useState('50000');
  const [budgetMax, setBudgetMax] = useState('120000');
  const [deadline, setDeadline] = useState(new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0]);
  const [visibility, setVisibility] = useState<'PUBLIC' | 'INVITED'>(inviteParam ? 'INVITED' : 'PUBLIC');
  const [invited, setInvited] = useState<string[]>(inviteParam ? [inviteParam] : []);
  const [inviteSearch, setInviteSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reqSkillsList = skillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const activeQuery = (inviteSearch.trim() || appliedSearch.trim()).toLowerCase();
  const hasActiveInviteSearch = activeQuery.length > 0;

  const matchedDevs = hasActiveInviteSearch
    ? devs.filter((d) => {
        const terms = activeQuery
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
        return (
          d.user.name.toLowerCase().includes(activeQuery) ||
          d.profile.username.toLowerCase().includes(activeQuery) ||
          d.profile.headline.toLowerCase().includes(activeQuery) ||
          d.profile.location.toLowerCase().includes(activeQuery) ||
          d.profile.country.toLowerCase().includes(activeQuery) ||
          terms.some((term) => d.profile.skills.some((s) => s.toLowerCase().includes(term)))
        );
      })
    : [];

  const handleRunInviteSearch = () => {
    const trimmed = inviteSearch.trim();
    if (trimmed) {
      setAppliedSearch(trimmed);
    } else if (reqSkillsList.length > 0) {
      const fromSkills = reqSkillsList.join(', ');
      setInviteSearch(fromSkills);
      setAppliedSearch(fromSkills);
    }
  };

  const selectedDevs = devs.filter((d) => invited.includes(d.profile.id));

  const toggleInvite = (id: string) => {
    setInvited((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectAllMatched = () => {
    setInvited((prev) => {
      const next = new Set(prev);
      matchedDevs.forEach((d) => next.add(d.profile.id));
      return Array.from(next);
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (visibility === 'INVITED' && invited.length === 0) {
      toast('Please search and select at least one freelancer to send a special invite.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await requirementService.post({
        customerId: session!.customerProfile!.id,
        title,
        description,
        category,
        skills: reqSkillsList,
        budgetMin: Number(budgetMin),
        budgetMax: Number(budgetMax),
        currency: 'PKR',
        deadline,
        visibility,
        invitedFreelancerIds: visibility === 'INVITED' ? invited : [],
      });
      toast(
        visibility === 'PUBLIC'
          ? 'Requirement broadcasted to all freelancers!'
          : `Special invite sent directly to ${invited.length} selected freelancer${invited.length > 1 ? 's' : ''}!`,
        'success'
      );
      navigate('/c/requirements');
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-serif font-bold">Post a Project Requirement</h1>
      <form onSubmit={submit} className="bg-white border border-[#E4DACE] rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium mb-1">Project Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-sm" placeholder="e.g. Modern website for my bakery" required />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-sm" placeholder="Describe features, pages, and goals..." required />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Category</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Deadline</label>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Min Budget (PKR)</label>
            <input type="number" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Max Budget (PKR)</label>
            <input type="number" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Skills (comma separated)</label>
          <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">How would you like to send this requirement?</label>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setVisibility('PUBLIC')}
              className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                visibility === 'PUBLIC'
                  ? 'bg-[#E07A5F] text-white border-[#E07A5F]'
                  : 'bg-[#FAF6F0] border-[#DFD5C7] text-[#2B241D]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Radio className="w-3.5 h-3.5" /> Broadcast to All Freelancers
              </div>
              <div className={`text-[10px] mt-0.5 ${visibility === 'PUBLIC' ? 'text-white/85' : 'text-[#6E6256]'}`}>
                Appears in every freelancer's Broadcasted Requests
              </div>
            </button>
            <button
              type="button"
              onClick={() => setVisibility('INVITED')}
              className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                visibility === 'INVITED'
                  ? 'bg-[#E07A5F] text-white border-[#E07A5F]'
                  : 'bg-[#FAF6F0] border-[#DFD5C7] text-[#2B241D]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Star className="w-3.5 h-3.5" /> Special Invite (Direct)
              </div>
              <div className={`text-[10px] mt-0.5 ${visibility === 'INVITED' ? 'text-white/85' : 'text-[#6E6256]'}`}>
                Send directly to specific freelancer(s) under Special Invites
              </div>
            </button>
          </div>
        </div>
        {visibility === 'INVITED' && (
          <div className="rounded-xl border border-[#DFD5C7] bg-[#FAF6F0] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#2B241D]">
                Find & Select Freelancers to Invite
              </div>
              <span className="text-[11px] font-medium text-[#6E6256]">
                {selectedDevs.length} selected
              </span>
            </div>

            {selectedDevs.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#E6DDD0]">
                {selectedDevs.map((d) => (
                  <span
                    key={d.profile.id}
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-[#E07A5F] text-white text-[11px] font-semibold"
                  >
                    <span>{d.user.name}</span>
                    <button
                      type="button"
                      onClick={() => toggleInvite(d.profile.id)}
                      aria-label={`Remove ${d.user.name}`}
                      className="p-0.5 rounded-full hover:bg-black/20 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setInvited([])}
                  className="text-[11px] text-[#6E6256] hover:text-[#E07A5F] underline ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#8C7F73] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inviteSearch}
                  onChange={(e) => {
                    setInviteSearch(e.target.value);
                    if (!e.target.value.trim()) setAppliedSearch('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleRunInviteSearch();
                    }
                  }}
                  placeholder="Search freelancers by skill, name, or location..."
                  className="w-full pl-9 pr-8 py-2 rounded-lg border border-[#DFD5C7] bg-white text-xs focus:outline-none focus:border-[#E07A5F]"
                />
                {inviteSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setInviteSearch('');
                      setAppliedSearch('');
                    }}
                    aria-label="Clear freelancer search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7F73] hover:text-[#E07A5F] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleRunInviteSearch}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#E07A5F] text-white cursor-pointer shrink-0"
              >
                Search
              </button>
            </div>

            {hasActiveInviteSearch && matchedDevs.length > 0 && (
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#6E6256]">
                  {matchedDevs.length} freelancer{matchedDevs.length > 1 ? 's' : ''} found
                </span>
                <button
                  type="button"
                  onClick={selectAllMatched}
                  className="font-semibold text-[#C2593F] hover:underline cursor-pointer"
                >
                  Select all ({matchedDevs.length})
                </button>
              </div>
            )}

              {hasActiveInviteSearch && (
                matchedDevs.length === 0 ? (
                  <div className="rounded-lg border border-[#E6DDD0] bg-[#FAF6F0] p-3 text-center text-xs text-[#6E6256]">
                    No freelancers found matching your search. Try another skill, name, or clear filters.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {matchedDevs.map((d) => {
                      const isSelected = invited.includes(d.profile.id);
                      return (
                        <button
                          key={d.profile.id}
                          type="button"
                          onClick={() => toggleInvite(d.profile.id)}
                          className={`w-full text-left flex items-center justify-between gap-3 p-2.5 rounded-lg border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#E07A5F]/15 border-[#E07A5F]'
                              : 'bg-white border-[#E6DDD0] hover:border-[#E07A5F]/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar name={d.user.name} color={d.user.avatarColor} size="sm" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold truncate">{d.user.name}</span>
                                {d.profile.verified && <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />}
                                {d.avgRating > 0 && (
                                  <span className="text-[10px] text-[#8C7F73] shrink-0">★ {d.avgRating.toFixed(1)}</span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#6E6256] truncate">
                                {d.profile.headline || 'Web Developer'} · {d.profile.location}
                              </div>
                              {d.profile.skills.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {d.profile.skills.slice(0, 4).map((s) => (
                                    <span
                                      key={s}
                                      className="px-1.5 py-0.5 rounded bg-[#FAF6F0] border border-[#E6DDD0] text-[10px] text-[#6E6256]"
                                    >
                                      {s}
                                    </span>
                                  ))}
                                  {d.profile.skills.length > 4 && (
                                    <span className="text-[10px] text-[#8C7F73]">+{d.profile.skills.length - 4}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 ${
                              isSelected
                                ? 'bg-[#E07A5F] text-white'
                                : 'bg-[#FAF6F0] border border-[#DFD5C7] text-[#2B241D]'
                            }`}
                          >
                            {isSelected ? 'Selected ✓' : 'Select'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )
              )}
          </div>
        )}
        <button disabled={submitting} className="w-full py-2.5 rounded-lg bg-[#E07A5F] text-white text-sm font-bold cursor-pointer disabled:opacity-60">
          {submitting
            ? visibility === 'PUBLIC'
              ? 'Broadcasting...'
              : 'Sending Invite...'
            : visibility === 'PUBLIC'
            ? 'Broadcast Requirement'
            : 'Send Special Invite'}
        </button>
      </form>
    </div>
  );
};

export const CustomerProposalsPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const cpId = session!.customerProfile!.id;
  const proposals = proposalService.listForCustomer(cpId);
  const [counterId, setCounterId] = useState<string | null>(null);
  const [cPrice, setCPrice] = useState('');
  const [cDays, setCDays] = useState('14');
  const [cNote, setCNote] = useState('');

  const handleAccept = async (proposalId: string) => {
    try {
      const proj = await proposalService.accept(proposalId);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      toast('Proposal accepted! Project created for both portals.', 'success');
      navigate(`/c/projects/${proj.id}`);
    } catch (err: any) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-serif font-bold">My Proposals</h1>
      {proposals.length === 0 ? (
        <EmptyState light icon={<Handshake className="w-5 h-5" />} title="No proposals yet" description="Post a requirement to start receiving proposals from developers." action={<Link to="/c/requirements/new" className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Post Requirement</Link>} />
      ) : (
        <div className="space-y-3">
          {proposals.map((p) => {
            const req = db.requirements.find((r) => r.id === p.requirementId);
            const dev = freelancerService.getById(p.freelancerId);
            const canAct = p.status === 'SUBMITTED' || p.status === 'COUNTERED';
            return (
              <div key={p.id} className="bg-white border border-[#E4DACE] rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{dev?.user.name || 'Developer'}</span>
                      <Badge light tone={p.status === 'ACCEPTED' ? 'success' : p.status === 'REJECTED' || p.status === 'NOT_SELECTED' ? 'danger' : p.status === 'COUNTERED' ? 'warning' : 'info'}>{p.status}</Badge>
                    </div>
                    <div className="text-xs text-[#6E6256]">{req?.title}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-[#C2593F]">{formatMoney(p.price, req?.currency)}</div>
                    <div className="text-[11px] text-[#7A6E62]">{p.timelineDays} days</div>
                  </div>
                </div>
                <p className="text-xs text-[#5C5146]">{p.coverLetter}</p>
                {p.negotiation.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0] space-y-1">
                    <div className="text-[10px] font-mono uppercase text-[#7A6E62]">Negotiation History</div>
                    {p.negotiation.map((n) => (
                      <div key={n.id} className="text-xs flex justify-between gap-2">
                        <span><strong>{n.by}:</strong> {n.note}</span>
                        <span className="font-semibold">{formatMoney(n.price, req?.currency)}</span>
                      </div>
                    ))}
                  </div>
                )}
                {canAct && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EFE7DA]">
                    <button onClick={() => handleAccept(p.id)} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">Accept & Hire</button>
                    <button onClick={() => { setCounterId(p.id); setCPrice(String(p.price)); setCDays(String(p.timelineDays)); }} className="px-3.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#DFD5C7] text-xs font-semibold cursor-pointer">Counter-offer</button>
                    <button onClick={async () => { await proposalService.reject(p.id); toast('Proposal rejected', 'info'); }} className="px-3.5 py-2 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer">Reject</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {counterId && (
        <Modal light title="Send Counter-offer" onClose={() => setCounterId(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await proposalService.counter(counterId, 'CUSTOMER', Number(cPrice), Number(cDays), cNote);
              toast('Counter-offer sent to developer', 'success');
              setCounterId(null);
              setCNote('');
            }}
            className="space-y-3"
          >
            <input type="number" value={cPrice} onChange={(e) => setCPrice(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] text-xs" placeholder="Proposed price" required />
            <input type="number" value={cDays} onChange={(e) => setCDays(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] text-xs" placeholder="Days" required />
            <textarea value={cNote} onChange={(e) => setCNote(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] text-xs" placeholder="Message..." required />
            <button className="w-full py-2.5 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer">Send Counter-offer</button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export const CustomerMessagesPage: React.FC = () => {
  const { session } = useAuth();
  const db = useDb();
  const cpId = session!.customerProfile!.id;
  const convs = db.conversations.filter((c) => c.customerId === cpId);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const active = convs.find((c) => c.id === activeId) || convs[0];
  const msgs = active ? db.messages.filter((m) => m.conversationId === active.id) : [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-serif font-bold">Conversations</h1>
      {convs.length === 0 ? (
        <EmptyState light icon={<MessageSquare className="w-5 h-5" />} title="No conversations yet" description="Message a developer from their profile page to start talking." />
      ) : (
        <div className="grid md:grid-cols-[260px_1fr] bg-white border border-[#E4DACE] rounded-2xl overflow-hidden min-h-[420px]">
          <div className="border-r border-[#EFE7DA] p-2 space-y-1">
            {convs.map((c) => {
              const dev = freelancerService.getById(c.freelancerId);
              return (
                <button key={c.id} onClick={() => setActiveId(c.id)} className={`w-full text-left p-3 rounded-xl text-xs cursor-pointer ${active?.id === c.id ? 'bg-[#FAF6F0] border border-[#E07A5F]/40' : 'hover:bg-[#FAF6F0]'}`}>
                  <div className="font-semibold">{dev?.user.name || 'Developer'}</div>
                  <div className="text-[11px] text-[#6E6256] truncate">{c.subject}</div>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col">
            <div className="flex-1 p-4 space-y-2 overflow-y-auto max-h-96">
              {msgs.map((m) => {
                const mine = m.senderUserId === session?.user.id;
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-3 py-2 rounded-xl text-xs whitespace-pre-line space-y-2 ${mine ? 'bg-[#E07A5F] text-white' : 'bg-[#F3ECE1] text-[#2B241D]'}`}>
                      {m.sentByAi && !mine && (
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#C2593F] font-semibold">
                          AI Assistant
                        </div>
                      )}
                      {m.attachments && m.attachments.length > 0 && (
                        <div className="space-y-1.5">
                          {m.attachments.map((att) =>
                            att.kind === 'IMAGE' ? (
                              <a key={att.id} href={att.url} target="_blank" rel="noreferrer" className="block rounded-lg overflow-hidden border border-black/10">
                                <img src={att.url} alt={att.title} className="w-full max-h-48 object-cover" />
                              </a>
                            ) : att.kind === 'VIDEO' ? (
                              <video key={att.id} src={att.url} controls className="w-full max-h-48 rounded-lg bg-black" />
                            ) : (
                              <a
                                key={att.id}
                                href={att.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 p-2 rounded-lg bg-white/80 text-[#2B241D] border border-[#E4DACE] hover:border-[#E07A5F]"
                              >
                                {att.thumbnailUrl && (
                                  <img src={att.thumbnailUrl} alt={att.title} className="w-10 h-10 rounded object-cover shrink-0" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-xs truncate">{att.title}</div>
                                  {att.subtitle && <div className="text-[10px] text-[#6E6256] truncate">{att.subtitle}</div>}
                                </div>
                              </a>
                            )
                          )}
                        </div>
                      )}
                      {m.text && <div>{m.text}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
            {active && (
              <form onSubmit={(e) => { e.preventDefault(); messageService.sendMessage(active.id, session!.user.id, text); setText(''); }} className="p-3 border-t border-[#EFE7DA] flex gap-2">
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." className="flex-1 px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
                <button className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer">Send</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const CustomerHiredPage: React.FC = () => {
  const { session } = useAuth();
  useDb();
  const projs = projectService.listForCustomer(session!.customerProfile!.id);
  const uniqueIds = Array.from(new Set(projs.map((p) => p.freelancerId)));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-serif font-bold">Hired Developers</h1>
      {uniqueIds.length === 0 ? (
        <EmptyState light title="No developers hired yet" description="Accept a proposal to hire your first developer." action={<Link to="/c/developers" className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Find Developers</Link>} />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {uniqueIds.map((fid) => {
            const dev = freelancerService.getById(fid);
            if (!dev) return null;
            const count = projs.filter((p) => p.freelancerId === fid).length;
            return (
              <div key={fid} className="bg-white border border-[#E4DACE] rounded-2xl p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={dev.user.name} color={dev.user.avatarColor} />
                  <div>
                    <div className="font-semibold text-sm">{dev.user.name}</div>
                    <div className="text-[11px] text-[#6E6256]">{count} project(s) · {dev.profile.location}</div>
                  </div>
                </div>
                <Link to={`/c/developers/${fid}`} className="text-xs font-semibold text-[#C2593F] hover:underline">Profile</Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CustomerProjectsPage: React.FC = () => {
  const { session } = useAuth();
  useDb();
  const projs = projectService.listForCustomer(session!.customerProfile!.id);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-serif font-bold">My Projects</h1>
      {projs.length === 0 ? (
        <EmptyState light icon={<FolderKanban className="w-5 h-5" />} title="No projects yet" description="Accept a developer's proposal to start tracking milestones here." />
      ) : (
        projs.map((p) => {
          const dev = freelancerService.getById(p.freelancerId);
          return (
            <Link key={p.id} to={`/c/projects/${p.id}`} className="block bg-white border border-[#E4DACE] hover:border-[#E07A5F]/60 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{p.title}</span>
                    <Badge light tone={p.status === 'COMPLETED' ? 'success' : 'info'}>{p.status}</Badge>
                  </div>
                  <div className="text-xs text-[#6E6256] mt-0.5">Developer: {dev?.user.name} · {p.milestones.filter((m) => m.status === 'APPROVED').length}/{p.milestones.length} approved</div>
                </div>
                <span className="font-semibold text-sm text-[#C2593F]">{formatMoney(p.price, p.currency)}</span>
              </div>
            </Link>
          );
        })
      )}
    </div>
  );
};

export const CustomerProjectDetailPage: React.FC = () => {
  const { projectId = '' } = useParams();
  useDb();
  const { toast } = useToast();
  const navigate = useNavigate();
  const proj = projectService.getById(projectId);

  if (!proj) return <div className="text-sm text-[#6E6256]">Project not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="bg-white border border-[#E4DACE] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-serif font-bold">{proj.title}</h1>
          <div className="text-xs text-[#6E6256]">{formatMoney(proj.price, proj.currency)} · Started {new Date(proj.startedAt).toLocaleDateString()}</div>
        </div>
        <div className="flex items-center gap-2">
          <Badge light tone={proj.status === 'COMPLETED' ? 'success' : 'info'}>{proj.status}</Badge>
          {proj.status === 'ACTIVE' && (
            <button
              onClick={async () => {
                await projectService.completeProject(proj.id);
                confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
                toast('Project completed! You can now leave a review.', 'success');
                navigate('/c/reviews');
              }}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Mark Complete
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#E4DACE] rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-semibold">Milestones</h2>
        {proj.milestones.map((m) => (
          <div key={m.id} className="p-4 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">{m.title}</div>
              <div className="text-[11px] text-[#6E6256]">{formatMoney(m.amount, proj.currency)} · Due {m.dueDate}</div>
            </div>
            <div className="flex items-center gap-2">
              <Badge light tone={m.status === 'APPROVED' ? 'success' : m.status === 'SUBMITTED' ? 'info' : 'neutral'}>{m.status}</Badge>
              {proj.status === 'ACTIVE' && m.status !== 'APPROVED' && (
                <>
                  <button onClick={async () => { await projectService.updateMilestone(proj.id, m.id, 'APPROVED'); toast('Milestone approved', 'success'); }} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">Approve</button>
                  <button onClick={async () => { await projectService.updateMilestone(proj.id, m.id, 'CHANGES_REQUESTED', 'Please adjust the layout details.'); toast('Changes requested', 'info'); }} className="px-3 py-1.5 rounded-lg border border-[#DFD5C7] bg-white text-xs cursor-pointer">Request changes</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CustomerReviewsPage: React.FC = () => {
  const { session } = useAuth();
  useDb();
  const { toast } = useToast();
  const cpId = session!.customerProfile!.id;
  const completed = projectService.listForCustomer(cpId).filter((p) => p.status === 'COMPLETED');
  const submitted = reviewService.listByCustomer(cpId);
  const pending = completed.filter((p) => !submitted.some((r) => r.projectId === p.id));

  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-serif font-bold">Reviews</h1>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold">Pending Reviews ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-xs text-[#6E6256]">No projects waiting for review.</p>
        ) : (
          pending.map((p) => (
            <div key={p.id} className="bg-white border border-[#E4DACE] rounded-2xl p-5 space-y-3">
              <div className="font-semibold text-sm">{p.title}</div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => setRating(s)} className="cursor-pointer">
                    <Star className={`w-5 h-5 ${s <= rating ? 'fill-[#D4A373] text-[#D4A373]' : 'text-[#DFD5C7]'}`} />
                  </button>
                ))}
              </div>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Share your experience..." className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
              <button
                onClick={async () => {
                  try {
                    await reviewService.submit({ projectId: p.id, customerId: cpId, rating, text: text || 'Great experience!' });
                    setText('');
                    toast('Review submitted! It is now visible on the developer profile.', 'success');
                  } catch (err: any) {
                    toast(err.message, 'error');
                  }
                }}
                className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer"
              >
                Submit Review
              </button>
            </div>
          ))
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold">Submitted Reviews ({submitted.length})</h2>
        {submitted.length === 0 ? (
          <EmptyState light icon={<Star className="w-5 h-5" />} title="No reviews submitted yet" description="After completing a project, your review will appear here and on the developer's profile." />
        ) : (
          submitted.map((r) => {
            const dev = freelancerService.getById(r.freelancerId);
            return (
              <div key={r.id} className="bg-white border border-[#E4DACE] rounded-2xl p-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-semibold">{dev?.user.name}</span>
                  <RatingStars rating={r.rating} light />
                </div>
                <p className="text-xs text-[#5C5146]">{r.text}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const CustomerSettingsPage: React.FC = () => {
  const { session } = useAuth();
  const { toast } = useToast();
  const cp = session!.customerProfile!;
  const [companyName, setCompanyName] = useState(cp.companyName);
  const [industry, setIndustry] = useState(cp.industry);
  const [location, setLocation] = useState(cp.location);
  const [phone, setPhone] = useState(cp.phone || '');

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await customerService.updateProfile(cp.id, { companyName, industry, location, phone });
        toast('Customer profile updated', 'success');
      }}
      className="max-w-xl mx-auto bg-white border border-[#E4DACE] rounded-2xl p-6 space-y-4"
    >
      <h1 className="text-xl font-serif font-bold">Customer Settings</h1>
      <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company name" className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
      <input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
      <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="w-full px-3 py-2 rounded-lg border border-[#DFD5C7] bg-[#FAF6F0] text-xs" />
      <button className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold cursor-pointer">Save Settings</button>
    </form>
  );
};
