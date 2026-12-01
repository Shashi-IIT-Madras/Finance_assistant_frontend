import { AppUser, InvestmentPlanResponse, UserFinancialProfile } from '../types/finance';

const SESSION_KEY = 'arthapilot_session_v1';

export interface StoredSession {
  token: string;
  user: AppUser;
}

export const DEFAULT_PROFILE: UserFinancialProfile = {
  market: 'IN',
  age: 29,
  retirement_age: 55,
  dependents: 1,
  income_stability: 'high',
  monthly_net_income: 150000,
  monthly_fixed_expenses: 55000,
  liquid_emergency_fund: 250000,
  high_interest_debt: 0,
  high_interest_debt_apr: 14,
  lump_sum_available: 300000,
  monthly_sip_capacity: 45000,
  annual_step_up_pct: 10,
  max_drawdown_tolerance_pct: 25,
  crash_behavior: 'hold_steady',
  investment_experience: 'intermediate',
  tax_regime: 'india_new',
  marginal_tax_slab_pct: 30,
  include_direct_stocks: true,
  satellite_max_pct: 20,
  excluded_sectors: [],
  liquidity_buffer_pct: 10,
  goals: [
    {
      id: 'home-goal',
      name: 'Home Downpayment',
      target_amount_today: 2500000,
      horizon_years: 4,
      priority: 'essential',
      inflation_pct: 6,
      existing_allocated: 200000,
    },
    {
      id: 'wealth-retire',
      name: 'Financial Freedom & Retirement',
      target_amount_today: 25000000,
      horizon_years: 25,
      priority: 'important',
      inflation_pct: 6,
      existing_allocated: 400000,
    },
  ],
  existing_holdings: [],
};

export const localStore = {
  getSession(): StoredSession | null {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as StoredSession) : null;
    } catch {
      return null;
    }
  },

  setSession(session: StoredSession): void {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  },

  clearSession(): void {
    window.localStorage.removeItem(SESSION_KEY);
  },

  getUserProfile(sub: string): UserFinancialProfile {
    try {
      const raw = window.localStorage.getItem(`arthapilot_profile_${sub}`);
      return raw ? (JSON.parse(raw) as UserFinancialProfile) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  },

  saveUserProfile(sub: string, profile: UserFinancialProfile): void {
    window.localStorage.setItem(`arthapilot_profile_${sub}`, JSON.stringify(profile));
  },

  getSavedPlans(sub: string): InvestmentPlanResponse[] {
    try {
      const raw = window.localStorage.getItem(`arthapilot_plans_${sub}`);
      return raw ? (JSON.parse(raw) as InvestmentPlanResponse[]) : [];
    } catch {
      return [];
    }
  },

  savePlan(sub: string, plan: InvestmentPlanResponse): InvestmentPlanResponse[] {
    const existing = this.getSavedPlans(sub).filter((p) => p.plan_id !== plan.plan_id);
    const updated = [plan, ...existing].slice(0, 15);
    window.localStorage.setItem(`arthapilot_plans_${sub}`, JSON.stringify(updated));
    return updated;
  },
};
