import {
  AnalystAnswerResponse,
  AppUser,
  HoldingInput,
  InvestmentPlanResponse,
  LiveSchemeAnalytics,
  PortfolioXRayResult,
  SimulationResponse,
  TaxRegime,
  UserFinancialProfile,
} from '../types/finance';
import { localStore } from './localStore';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const session = localStore.getSession();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.token) {
    headers.set('Authorization', `Bearer ${session.token}`);
  }

  const resp = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (resp.status === 401) {
    localStore.clearSession();
    window.dispatchEvent(new Event('arthapilot:unauthorized'));
  }

  if (!resp.ok) {
    const errBody = await resp.json().catch(() => ({}));
    throw new Error(errBody.detail || `Request failed (${resp.status})`);
  }
  return (await resp.json()) as T;
}

export const api = {
  loginWithName(name: string): Promise<{ access_token: string; user: AppUser }> {
    return apiRequest('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  getProfile(): Promise<{ profile: UserFinancialProfile | null }> {
    return apiRequest('/api/v1/profile');
  },

  saveProfile(profile: UserFinancialProfile): Promise<{ status: string }> {
    return apiRequest('/api/v1/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },

  generatePlan(profile: UserFinancialProfile): Promise<InvestmentPlanResponse> {
    return apiRequest('/api/v1/planner/generate', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  },

  simulateGoal(payload: {
    monthly_sip: number;
    lump_sum: number;
    annual_step_up_pct: number;
    horizon_years: number;
    expected_cagr_pct: number;
    volatility_pct: number;
    target_amount_today: number;
    inflation_pct: number;
    existing_allocated: number;
  }): Promise<SimulationResponse> {
    return apiRequest('/api/v1/planner/simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getSampleHoldings(): Promise<{ holdings: HoldingInput[] }> {
    return apiRequest('/api/v1/portfolio/sample-holdings');
  },

  runXRay(holdings: HoldingInput[], taxRegime: TaxRegime): Promise<PortfolioXRayResult> {
    return apiRequest('/api/v1/portfolio/xray', {
      method: 'POST',
      body: JSON.stringify({ holdings, tax_regime: taxRegime }),
    });
  },

  importCasPdf(file: File, password?: string): Promise<{ imported_count: number; holdings: HoldingInput[] }> {
    const form = new FormData();
    form.append('file', file);
    if (password) form.append('password', password);
    return apiRequest('/api/v1/portfolio/import-cas', {
      method: 'POST',
      body: form,
    });
  },

  getAuditLogs(): Promise<{ audit_logs: Array<Record<string, unknown>> }> {
    return apiRequest('/api/v1/planner/audit');
  },

  searchMutualFunds(q: string): Promise<{ results: Array<Record<string, string>> }> {
    return apiRequest(`/api/v1/market/search?q=${encodeURIComponent(q)}&limit=15`);
  },

  getCacheStats(): Promise<{ cache: Record<string, number> }> {
    return apiRequest('/api/v1/market/cache-stats');
  },

  getLiveSchemeAnalytics(schemeCode: string): Promise<LiveSchemeAnalytics> {
    return apiRequest(`/api/v1/market/live-analytics/${encodeURIComponent(schemeCode)}`);
  },

  askAnalyst(payload: {
    question: string;
    plan_id?: string;
    plan_context?: InvestmentPlanResponse | null;
    xray_context?: PortfolioXRayResult | null;
  }): Promise<AnalystAnswerResponse> {
    return apiRequest('/api/v1/analyst/ask', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
