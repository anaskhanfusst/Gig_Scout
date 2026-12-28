import type { User, UserRole, FreelancerProfile, CustomerProfile } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';

const SESSION_KEY = 'gigscout.session.userId';

export interface SessionInfo {
  user: User;
  freelancerProfile?: FreelancerProfile;
  customerProfile?: CustomerProfile;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: Exclude<UserRole, 'ADMIN'>;
  companyName?: string;
  skills?: string[];
}

export function parseSkillsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const cleaned = part.trim().replace(/\s+/g, ' ');
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }
  return result;
}

export function validateFullName(value: string): string | null {
  const cleaned = value.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Full name is required and cannot be only spaces.';
  if (!/^[A-Za-z]/.test(cleaned)) return 'Full name must start with a letter.';
  if (/[^A-Za-z\s'.-]/.test(cleaned)) return 'Use letters only (spaces, hyphens, or apostrophes allowed).';
  if (/\.{2,}|'{2,}|-{2,}/.test(cleaned)) return 'Avoid repeated punctuation in your name.';
  if (cleaned.replace(/[^A-Za-z]/g, '').length < 2) return 'Enter a valid full name with at least 2 letters.';
  if (cleaned.length > 60) return 'Full name must be 60 characters or fewer.';
  return null;
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Email address is required.';
  if (/\s/.test(trimmed)) return 'Email address cannot contain spaces.';
  if (/^[0-9]/.test(trimmed)) return 'Email address cannot start with a number.';
  if (!/^[A-Za-z]/.test(trimmed)) return 'Email address must start with a letter.';
  if (!trimmed.includes('@')) return "Email address must include an '@' symbol.";
  if (/\.\./.test(trimmed)) return 'Email address cannot contain consecutive dots.';
  if (!/^[A-Za-z][A-Za-z0-9._%+-]*@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(trimmed)) {
    return 'Enter a valid email address (e.g. anas@example.com).';
  }
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value || !value.trim()) return 'Password is required.';
  if (/\s/.test(value)) return 'Password cannot contain spaces.';
  if (value.length < 6) return 'Password must be at least 6 characters long.';
  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
    return 'Password must include at least 1 letter and 1 number.';
  }
  return null;
}

export function validateCompanyName(value: string): string | null {
  if (!value) return null;
  const trimmed = value.trim().replace(/\s+/g, ' ');
  if (!trimmed) return 'Remove empty spaces or leave blank if you do not have a company.';
  if (!/^[A-Za-z0-9]/.test(trimmed)) return 'Company name must start with a letter or number.';
  if (trimmed.replace(/[^A-Za-z0-9]/g, '').length < 2) {
    return 'Enter a valid company name (at least 2 letters or numbers), or leave blank.';
  }
  if (trimmed.length > 80) return 'Company name must be 80 characters or fewer.';
  return null;
}

export function validateSkillsInput(value: string): string | null {
  const rawParts = value.split(',');
  const nonEmptyParts = rawParts.map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
  if (nonEmptyParts.length === 0) {
    return 'Enter at least 1 skill separated by commas (e.g. React, Node.js).';
  }
  for (const part of nonEmptyParts) {
    if (!/[A-Za-z]/.test(part)) {
      return `"${part}" is not a valid skill. Each skill must include letters.`;
    }
    if (/[^A-Za-z0-9+#.\s/-]/.test(part) || /^\.+$/.test(part)) {
      return `"${part}" contains invalid characters. Use letters/numbers (e.g. React, C++, UI/UX).`;
    }
    if (part.length === 1 && !['c', 'r'].includes(part.toLowerCase())) {
      return `"${part}" is too short. Enter full skill names separated by commas.`;
    }
    if (part.length > 35) {
      return 'Each skill must be 35 characters or fewer.';
    }
  }
  const unique = parseSkillsInput(value);
  if (unique.length > 15) return 'You can add up to 15 skills during signup.';
  return null;
}

function resolveSession(userId: string | null): SessionInfo | null {
  if (!userId) return null;
  const db = getDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user || user.status === 'SUSPENDED') return null;
  return {
    user,
    freelancerProfile: user.role === 'FREELANCER' ? db.freelancers.find((f) => f.userId === user.id) : undefined,
    customerProfile: user.role === 'CUSTOMER' ? db.customers.find((c) => c.userId === user.id) : undefined,
  };
}

export function getCurrentUserId(): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(SESSION_KEY) : null;
  } catch {
    return null;
  }
}

function setCurrentUserId(id: string | null) {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
  }
}

export const authService = {
  getSession(): SessionInfo | null {
    return resolveSession(getCurrentUserId());
  },

  async login(email: string, password: string): Promise<SessionInfo> {
    return withDelay(() => {
      const db = getDb();
      const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user || user.password !== password) {
        throw new Error('Invalid email or password. Demo accounts use password "demo123".');
      }
      if (user.status === 'SUSPENDED') {
        throw new Error('This account has been suspended by an administrator.');
      }
      setCurrentUserId(user.id);
      return resolveSession(user.id)!;
    }, 300);
  },

  async register(input: RegisterInput): Promise<SessionInfo> {
    return withDelay(() => {
      const db = getDb();
      const nameErr = validateFullName(input.name);
      if (nameErr) throw new Error(nameErr);
      const emailErr = validateEmail(input.email);
      if (emailErr) throw new Error(emailErr);
      const passwordErr = validatePassword(input.password);
      if (passwordErr) throw new Error(passwordErr);

      const cleanName = input.name.trim().replace(/\s+/g, ' ');
      const email = input.email.trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        throw new Error('An account with this email already exists.');
      }

      let normalizedSkills: string[] = [];
      let cleanCompany = '';

      if (input.role === 'FREELANCER') {
        const rawSkills = Array.isArray(input.skills) ? input.skills.join(', ') : '';
        const skillsErr = validateSkillsInput(rawSkills);
        if (skillsErr) throw new Error(skillsErr);
        normalizedSkills = parseSkillsInput(rawSkills);
      } else {
        const companyErr = validateCompanyName(input.companyName || '');
        if (companyErr) throw new Error(companyErr);
        cleanCompany = (input.companyName || '').trim().replace(/\s+/g, ' ');
      }

      const userId = uid('u');
      const colors = ['#E07A5F', '#63B3ED', '#68D391', '#D4A373', '#B794F4', '#F6AD55'];
      const user: User = {
        id: userId,
        role: input.role,
        email,
        password: input.password,
        name: cleanName,
        avatarColor: colors[db.users.length % colors.length],
        status: 'ACTIVE',
        createdAt: nowIso(),
      };

      updateDb((draft) => {
        draft.users.push(user);
        if (input.role === 'FREELANCER') {
          const username =
            cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') +
            '-' +
            userId.slice(-3);
          draft.freelancers.push({
            id: uid('fp'),
            userId,
            username,
            headline: normalizedSkills.length > 0 ? `${normalizedSkills.slice(0, 3).join(' · ')} Developer` : 'Web Developer',
            bio: '',
            skills: normalizedSkills,
            yearsExperience: 0,
            hourlyRate: 2500,
            currency: 'PKR',
            availability: 'AVAILABLE',
            location: 'Lahore',
            country: 'Pakistan',
            qualifications: [],
            experience: [],
            portfolio: [],
            verified: false,
            rankBoost: 0,
            completedProjects: 0,
            joinedAt: nowIso(),
          });
        } else {
          draft.customers.push({
            id: uid('cp'),
            userId,
            companyName: cleanCompany,
            industry: '',
            location: 'Lahore',
          });
        }
      });

      setCurrentUserId(userId);
      return resolveSession(userId)!;
    }, 350);
  },

  logout() {
    setCurrentUserId(null);
  },

  switchUser(userId: string): SessionInfo | null {
    setCurrentUserId(userId);
    return resolveSession(userId);
  },

  listSeedAccounts(): User[] {
    return getDb().users;
  },

  homePathForRole(role: UserRole): string {
    if (role === 'FREELANCER') return '/f';
    if (role === 'CUSTOMER') return '/c';
    return '/admin';
  },
};
