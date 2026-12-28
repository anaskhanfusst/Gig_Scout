import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Code2, Search, ShieldAlert, CheckCircle2, MapPin, Briefcase, Globe, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import {
  authService,
  parseSkillsInput,
  validateCompanyName,
  validateEmail,
  validateFullName,
  validatePassword,
  validateSkillsInput,
} from '../../services/authService.ts';
import { demoService } from '../../services/demoService.ts';
import { freelancerService } from '../../services/freelancerService.ts';
import { reviewService } from '../../services/marketplaceServices.ts';
import { useDb } from '../../services/mockDb.ts';
import { LiveWebsiteRenderer } from '../../components/LiveWebsiteRenderer.tsx';
import { Avatar, Badge, RatingStars, formatMoney } from '../../components/ui/index.tsx';
import { BrandLogoBadge } from '../../components/BrandLogo.tsx';
import { ThemeBackgroundSpheres, ThemeSwitcher } from '../../components/ThemeShell.tsx';

export const LandingPage: React.FC = () => {
  const { session } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen gs-shell flex flex-col relative">
      <ThemeBackgroundSpheres />
      <header className="border-b border-[var(--gs-divider)] bg-[var(--gs-surface-header)] relative z-20">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandLogoBadge size="md" />
            <span className="font-bold tracking-tight text-[var(--gs-text-heading)]">Gig Scout</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeSwitcher />
            {session ? (
              <button
                onClick={() => navigate(authService.homePathForRole(session.user.role))}
                className="px-4 py-2 rounded-xl bg-[#E07A5F] text-white text-xs font-bold cursor-pointer"
              >
                Open My Portal
              </button>
            ) : (
              <>
                <Link to="/login" className="px-3.5 py-2 text-xs font-medium text-[var(--gs-text-secondary)] hover:text-[var(--gs-text-heading)]">Log in</Link>
                <Link to="/register" className="px-4 py-2 rounded-xl bg-[#E07A5F] text-white text-xs font-bold">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="flex-1 max-w-6xl mx-auto px-5 py-16 sm:py-24 flex flex-col items-center text-center relative z-10">
        <Badge tone="accent">Frontend Prototype · Connected Mock Data</Badge>
        <h1 className="mt-6 text-4xl sm:text-6xl font-serif font-bold tracking-tight max-w-3xl leading-[1.1]">
          Where web developers win clients — and businesses hire with confidence.
        </h1>
        <p className="mt-5 text-sm sm:text-base text-[#9E9084] max-w-2xl leading-relaxed">
          Gig Scout runs two independent workflows: a lead-discovery & demo-website studio for freelancers, and a clean marketplace where customers discover, compare, and hire vetted developers.
        </p>

        <div className="mt-10 grid sm:grid-cols-2 gap-4 w-full max-w-2xl">
          <Link
            to="/register?role=FREELANCER"
            className="group p-6 rounded-2xl bg-[#181512] border border-[#2B241D] hover:border-[#E07A5F] text-left transition-all"
          >
            <Code2 className="w-6 h-6 text-[#E07A5F] mb-3" />
            <div className="font-semibold text-base flex items-center justify-between">
              I'm a Web Developer <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="text-xs text-[#8C7F73] mt-1.5">Find local business leads, build demo websites, send approved pitches, and receive customer requests.</p>
          </Link>

          <Link
            to="/register?role=CUSTOMER"
            className="group p-6 rounded-2xl bg-[#FAF6F0] text-[#2B241D] border border-[#E4DACE] hover:border-[#E07A5F] text-left transition-all"
          >
            <Search className="w-6 h-6 text-[#C2593F] mb-3" />
            <div className="font-semibold text-base flex items-center justify-between">
              I Want to Hire <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="text-xs text-[#6E6256] mt-1.5">Browse portfolios, compare developers, post requirements, review proposals, and track milestones.</p>
          </Link>
        </div>

        <div className="mt-10 text-xs text-[#8C7F73]">
          Want to test everything immediately? Use the <span className="text-[#E07A5F] font-semibold">Demo Switcher</span> button in the bottom-left corner, or sign in with password <code className="px-1.5 py-0.5 rounded bg-[#241E19] text-[#F4EBD9]">demo123</code>.
        </div>
      </section>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { login, switchUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('anas@gigscout.dev');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = params.get('next');
  const seeds = authService.listSeedAccounts().filter((u) => ['u-f1', 'u-c1', 'u-a1', 'u-f3', 'u-c2'].includes(u.id));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const s = await login(email, password);
      toast(`Welcome back, ${s.user.name}!`, 'success');
      navigate(next || authService.homePathForRole(s.user.role));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gs-shell flex items-center justify-center p-4 relative">
      <ThemeBackgroundSpheres />
      <div className="fixed top-4 right-4 z-20"><ThemeSwitcher /></div>
      <div className="w-full max-w-md space-y-5 relative z-10">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <BrandLogoBadge size="lg" />
            <span className="font-semibold text-lg">Gig Scout</span>
          </Link>
          <h1 className="text-2xl font-serif font-bold">Sign in</h1>
          <p className="text-xs text-[#8C7F73] mt-1">Mock frontend auth — no backend required.</p>
        </div>

        <form onSubmit={submit} className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] space-y-4">
          {error && <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/30 text-xs text-red-200">{error}</div>}
          <div>
            <label className="block text-xs text-[#C4B5A5] mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. anas@gigscout.dev"
              className="w-full px-3 py-2.5 rounded-lg bg-[#12100E] border border-[#332A22] text-sm focus:outline-none focus:border-[#E07A5F]"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-[#C4B5A5] mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3 py-2.5 pr-10 rounded-lg bg-[#12100E] border border-[#332A22] text-sm focus:outline-none focus:border-[#E07A5F]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#8C7F73] hover:text-[#E07A5F] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
          <div className="text-center text-xs text-[#8C7F73]">
            No account? <Link to="/register" className="text-[#E07A5F] hover:underline">Create one</Link>
          </div>
        </form>

        <div className="p-4 rounded-2xl bg-[#181512] border border-[#2B241D]">
          <div className="text-[11px] font-mono uppercase text-[#8C7F73] mb-2">Quick Demo Login</div>
          <div className="grid grid-cols-1 gap-1.5">
            {seeds.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  switchUser(u.id);
                  navigate(next || authService.homePathForRole(u.role));
                }}
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#201B16] hover:bg-[#2B241D] text-xs cursor-pointer"
              >
                <span>{u.name} {u.id === 'u-f3' || u.id === 'u-c2' ? '(empty state)' : ''}</span>
                <Badge tone={u.role === 'ADMIN' ? 'warning' : u.role === 'CUSTOMER' ? 'info' : 'accent'}>{u.role}</Badge>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState<'FREELANCER' | 'CUSTOMER'>(params.get('role') === 'CUSTOMER' ? 'CUSTOMER' : 'FREELANCER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedSkills = parseSkillsInput(skillsText);

  const fieldErrors = {
    name: validateFullName(name),
    email: validateEmail(email),
    companyName: role === 'CUSTOMER' ? validateCompanyName(companyName) : null,
    skills: role === 'FREELANCER' ? validateSkillsInput(skillsText) : null,
    password: validatePassword(password),
  };

  const showFieldError = (field: keyof typeof fieldErrors) =>
    (submitted || touched[field]) ? fieldErrors[field] : null;

  const markTouched = (field: keyof typeof fieldErrors) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const handleRoleChange = (nextRole: 'FREELANCER' | 'CUSTOMER') => {
    setRole(nextRole);
    setError(null);
    setTouched((prev) => ({ ...prev, companyName: false, skills: false }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError(null);

    if (
      fieldErrors.name ||
      fieldErrors.email ||
      fieldErrors.companyName ||
      fieldErrors.skills ||
      fieldErrors.password
    ) {
      setError('Please fix the highlighted fields before creating your account.');
      return;
    }

    setLoading(true);
    try {
      const s = await register({
        name,
        email,
        password,
        role,
        companyName: role === 'CUSTOMER' ? companyName : undefined,
        skills: role === 'FREELANCER' ? parsedSkills : undefined,
      });
      toast('Account created!', 'success');
      navigate(authService.homePathForRole(s.user.role));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (hasErr: boolean) =>
    `w-full px-3 py-2.5 rounded-lg bg-[#12100E] border text-sm focus:outline-none transition-colors ${
      hasErr ? 'border-red-500 focus:border-red-500' : 'border-[#332A22] focus:border-[#E07A5F]'
    }`;

  return (
    <div className="min-h-screen gs-shell flex items-center justify-center p-4 relative">
      <ThemeBackgroundSpheres />
      <div className="fixed top-4 right-4 z-20"><ThemeSwitcher /></div>
      <div className="w-full max-w-md space-y-5 relative z-10">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <BrandLogoBadge size="lg" />
            <span className="font-semibold text-lg">Gig Scout</span>
          </Link>
          <h1 className="text-2xl font-serif font-bold">Create your account</h1>
        </div>
        <form onSubmit={submit} noValidate className="p-6 rounded-2xl bg-[#181512] border border-[#2B241D] space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {(['FREELANCER', 'CUSTOMER'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleChange(r)}
                className={`py-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  role === r ? 'bg-[#E07A5F] text-[#12100E] border-[#E07A5F]' : 'bg-[#12100E] text-[#C4B5A5] border-[#332A22]'
                }`}
              >
                {r === 'FREELANCER' ? 'Developer' : 'Customer'}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs text-[#C4B5A5] mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => markTouched('name')}
              placeholder="e.g. Anas Khan"
              className={inputClass(Boolean(showFieldError('name')))}
            />
            {showFieldError('name') ? (
              <p className="mt-1 text-[11px] text-red-300 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{showFieldError('name')}</span>
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-[#8C7F73]">Letters only, min 2 characters (no leading spaces or symbols)</p>
            )}
          </div>

          <div>
            <label className="block text-xs text-[#C4B5A5] mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => markTouched('email')}
              placeholder="e.g. anas@example.com"
              className={inputClass(Boolean(showFieldError('email')))}
            />
            {showFieldError('email') ? (
              <p className="mt-1 text-[11px] text-red-300 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{showFieldError('email')}</span>
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-[#8C7F73]">Must start with a letter and include @ with a valid domain</p>
            )}
          </div>

          {role === 'CUSTOMER' ? (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs text-[#C4B5A5]">Company Name</label>
                <span className="text-[11px] text-[#8C7F73]">Optional</span>
              </div>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                onBlur={() => markTouched('companyName')}
                placeholder="e.g. Lahore Bites Pvt. Ltd."
                className={inputClass(Boolean(showFieldError('companyName')))}
              />
              {showFieldError('companyName') ? (
                <p className="mt-1 text-[11px] text-red-300 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{showFieldError('companyName')}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-[#8C7F73]">Leave blank if you don't have a company yet</p>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs text-[#C4B5A5] mb-1">Skills (comma-separated)</label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                onBlur={() => markTouched('skills')}
                placeholder="e.g. React, TypeScript, Tailwind CSS, Node.js"
                className={inputClass(Boolean(showFieldError('skills')))}
              />
              {showFieldError('skills') ? (
                <p className="mt-1 text-[11px] text-red-300 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{showFieldError('skills')}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-[#8C7F73]">Enter multiple skills separated by commas (at least 1 skill)</p>
              )}
              {parsedSkills.length > 0 && !fieldErrors.skills && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parsedSkills.map((skill) => (
                    <Badge key={skill} tone="accent">{skill}</Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs text-[#C4B5A5] mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => markTouched('password')}
                placeholder="e.g. Pass123"
                className={`${inputClass(Boolean(showFieldError('password')))} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#8C7F73] hover:text-[#E07A5F] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {showFieldError('password') ? (
              <p className="mt-1 text-[11px] text-red-300 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{showFieldError('password')}</span>
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-[#8C7F73]">Min 6 characters, include at least 1 letter and 1 number, no spaces</p>
            )}
          </div>

          <button disabled={loading} className="w-full py-2.5 rounded-lg bg-[#E07A5F] text-[#12100E] text-sm font-bold cursor-pointer disabled:opacity-60">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
          <div className="text-center text-xs text-[#8C7F73]">
            Already registered? <Link to="/login" className="text-[#E07A5F] hover:underline">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export const AccessDeniedPage: React.FC = () => {
  const { session } = useAuth();
  const [params] = useSearchParams();
  const required = params.get('required');
  const home = session ? authService.homePathForRole(session.user.role) : '/login';

  return (
    <div className="min-h-screen gs-shell flex items-center justify-center p-4 relative">
      <ThemeBackgroundSpheres />
      <div className="fixed top-4 right-4 z-20"><ThemeSwitcher /></div>
      <div className="max-w-md text-center space-y-4 p-8 rounded-2xl gs-surface relative z-10">
        <ShieldAlert className="w-10 h-10 text-[#E07A5F] mx-auto" />
        <h1 className="text-xl font-bold">Access denied</h1>
        <p className="text-xs text-[#9E9084] leading-relaxed">
          This area requires the <strong>{required || 'appropriate'}</strong> role. You are currently signed in as{' '}
          <strong>{session?.user.role || 'guest'}</strong>. (Frontend role guard simulation.)
        </p>
        <div className="flex justify-center gap-2 pt-2">
          <Link to={home} className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Go to my portal</Link>
          <Link to="/" className="px-4 py-2 rounded-lg gs-nav-item text-xs font-medium">Home</Link>
        </div>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => (
  <div className="min-h-screen gs-shell flex items-center justify-center p-4 relative">
    <ThemeBackgroundSpheres />
    <div className="fixed top-4 right-4 z-20"><ThemeSwitcher /></div>
    <div className="max-w-md text-center space-y-3 p-8 rounded-2xl gs-surface relative z-10">
      <div className="text-4xl font-serif font-bold text-[#E07A5F]">404</div>
      <h1 className="text-lg font-semibold">Page not found</h1>
      <Link to="/" className="inline-block mt-2 px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Back to Gig Scout</Link>
    </div>
  </div>
);

export const DemoPublicPage: React.FC = () => {
  const { slug = '' } = useParams();
  useDb();
  const found = demoService.getPublicBySlug(slug);

  if (!found) {
    return (
      <div className="min-h-screen gs-shell flex items-center justify-center p-4 relative">
        <ThemeBackgroundSpheres />
        <div className="fixed top-4 right-4 z-20"><ThemeSwitcher /></div>
        <div className="max-w-md text-center space-y-3 p-8 rounded-2xl gs-surface relative z-10">
          <Globe className="w-10 h-10 text-[#8C7F73] mx-auto" />
          <h1 className="text-lg font-semibold">Demo not available</h1>
          <p className="text-xs text-[#9E9084]">
            The demo at <code>/demo/{slug}</code> is unpublished or does not exist.
          </p>
          <Link to="/" className="inline-block mt-2 px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Back to Gig Scout</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-gs-preserve-theme="true" style={{ backgroundColor: '#FFFFFF' }}>
      <div className="bg-[#12100E] text-[#F4EBD9] px-4 py-2 text-[11px] flex items-center justify-between">
        <span>Demo preview · <strong>{found.website.businessName}</strong> ({found.website.version})</span>
        <Link to="/" className="text-[#E07A5F] hover:underline">Built with Gig Scout</Link>
      </div>
      <LiveWebsiteRenderer website={found.website} />
    </div>
  );
};

export const DevProfilePublicPage: React.FC = () => {
  const { username = '' } = useParams();
  const db = useDb();
  const dev = freelancerService.getByUsername(username);

  if (!dev) {
    return (
      <div className="min-h-screen gs-shell flex items-center justify-center p-4 relative">
        <ThemeBackgroundSpheres />
        <div className="fixed top-4 right-4 z-20"><ThemeSwitcher /></div>
        <div className="max-w-md text-center space-y-3 p-8 rounded-2xl gs-surface relative z-10">
          <h1 className="text-lg font-semibold">Developer profile not found</h1>
          <Link to="/" className="inline-block px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold">Home</Link>
        </div>
      </div>
    );
  }

  const reviews = reviewService.listForFreelancer(dev.profile.id);

  return (
    <div className="min-h-screen gs-shell relative">
      <ThemeBackgroundSpheres />
      <header className="bg-[var(--gs-surface)] border-b border-[var(--gs-border)] relative z-20">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="font-bold text-sm flex items-center gap-2 text-[var(--gs-text-heading)]">
            <BrandLogoBadge size="sm" />
            Gig Scout
          </Link>
          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            <Link to="/c/developers" className="text-xs font-semibold text-[var(--gs-accent)] hover:underline">Browse all developers</Link>
          </div>
        </div>
      </header>
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 relative z-10">
        <div className="bg-white border border-[#E4DACE] rounded-2xl p-6 flex flex-col sm:flex-row gap-5 items-start">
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
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {dev.profile.location}</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {dev.profile.yearsExperience} yrs exp · {dev.profile.completedProjects} projects</span>
              <span className="font-semibold text-[#2B241D]">{formatMoney(dev.profile.hourlyRate, dev.profile.currency)}/hr</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {dev.profile.skills.map((s) => <Badge key={s} light>{s}</Badge>)}
            </div>
          </div>
          <Link to="/c/developers" className="px-4 py-2 rounded-lg bg-[#E07A5F] text-white text-xs font-bold shrink-0">Hire in Portal</Link>
        </div>

        {dev.profile.bio && (
          <div className="bg-white border border-[#E4DACE] rounded-2xl p-6">
            <h2 className="text-sm font-semibold mb-2">About</h2>
            <p className="text-sm text-[#5C5146] leading-relaxed">{dev.profile.bio}</p>
          </div>
        )}

        <div className="bg-white border border-[#E4DACE] rounded-2xl p-6">
          <h2 className="text-sm font-semibold mb-3">Portfolio ({dev.profile.portfolio.length})</h2>
          {dev.profile.portfolio.length === 0 ? (
            <p className="text-xs text-[#7A6E62]">No portfolio items added yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {dev.profile.portfolio.map((p) => (
                <div key={p.id} className="border border-[#E6DDD0] rounded-xl overflow-hidden bg-[#FAF6F0]">
                  {p.imageUrl && <img src={p.imageUrl} alt={p.title} className="w-full h-36 object-cover" />}
                  <div className="p-3 space-y-1">
                    <div className="font-semibold text-sm">{p.title}</div>
                    <p className="text-xs text-[#6E6256]">{p.description}</p>
                    {p.url && (
                      <a href={p.url} target="_blank" rel="noreferrer" className="inline-block text-xs font-semibold text-[#C2593F] hover:underline pt-1">
                        Open live site
                      </a>
                    )}
                    {p.demoSlug && (
                      <Link to={`/demo/${p.demoSlug}`} className="inline-block text-xs font-semibold text-[#C2593F] hover:underline pt-1">
                        View live demo →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E4DACE] rounded-2xl p-6">
          <h2 className="text-sm font-semibold mb-3">Client Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="text-xs text-[#7A6E62]">No reviews yet.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => {
                const cust = db.customers.find((c) => c.id === r.customerId);
                const cu = cust ? db.users.find((u) => u.id === cust.userId) : undefined;
                return (
                  <div key={r.id} className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold">{cu?.name || 'Customer'}</span>
                      <RatingStars rating={r.rating} light />
                    </div>
                    <p className="text-xs text-[#5C5146]">{r.text}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
