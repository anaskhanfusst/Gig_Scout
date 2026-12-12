import type { User, UserRole, FreelancerProfile, CustomerProfile } from '../types/index.ts';
import { getDb, updateDb, uid, nowIso } from './mockDb.ts';
import { withDelay } from './delay.ts';

const SESSION_KEY = 'gigscout.session.userId';

export interface SessionInfo {
  user: User;
  freelancerProfile?: FreelancerProfile;
  customerProfile?: CustomerProfile;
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
    /* ignore */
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

  async register(input: { name: string; email: string; password: string; role: Exclude<UserRole, 'ADMIN'> }): Promise<SessionInfo> {
    return withDelay(() => {
      const db = getDb();
      const email = input.email.trim().toLowerCase();
      if (!input.name.trim()) throw new Error('Full name is required.');
      if (!email.includes('@')) throw new Error('Please enter a valid email address.');
      if (input.password.length < 6) throw new Error('Password must be at least 6 characters.');
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        throw new Error('An account with this email already exists.');
      }

      const userId = uid('u');
      const colors = ['#E07A5F', '#63B3ED', '#68D391', '#D4A373', '#B794F4', '#F6AD55'];
      const user: User = {
        id: userId,
        role: input.role,
        email,
        password: input.password,
        name: input.name.trim(),
        avatarColor: colors[db.users.length % colors.length],
        status: 'ACTIVE',
        createdAt: nowIso(),
      };

      updateDb((draft) => {
        draft.users.push(user);
        if (input.role === 'FREELANCER') {
          const username =
            input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') +
            '-' +
            userId.slice(-3);
          draft.freelancers.push({
            id: uid('fp'),
            userId,
            username,
            headline: 'Web Developer',
            bio: '',
            skills: [],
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
            companyName: '',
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

  /** Dev-only quick login to any seed user. */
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
