export type MarketRegion = 'IN' | 'US';
export type TaxRegime = 'india_new' | 'india_old' | 'us_standard';
export type GoalPriority = 'essential' | 'important' | 'aspirational';
export type CrashBehavior = 'panic_sell' | 'hold_nervous' | 'hold_steady' | 'buy_more';

export interface AppUser {
  sub: string;
  name: string;
  auth_mode: 'name_session';
}

export interface HoldingInput {
  symbol: string;
  name: string;
  asset_type: 'mutual_fund' | 'stock' | 'etf' | 'debt' | 'gold' | 'cash';
  plan_type: 'direct' | 'regular' | 'na';
  current_value: number;
  invested_value?: number | null;
  holding_months: number;
  expense_ratio_pct?: number | null;
  scheme_code?: string | null;
  sector?: string | null;
}

export interface GoalInput {
  id: string;
  name: string;
  target_amount_today: number;
  horizon_years: number;
  priority: GoalPriority;
  inflation_pct: number;
  existing_allocated: number;
}

export interface UserFinancialProfile {
  market: MarketRegion;
  age: number;
  retirement_age: number;
  dependents: number;
  income_stability: 'high' | 'medium' | 'variable';
  monthly_net_income: number;
  monthly_fixed_expenses: number;
  liquid_emergency_fund: number;
  high_interest_debt: number;
  high_interest_debt_apr: number;
  lump_sum_available: number;
  monthly_sip_capacity: number;
  annual_step_up_pct: number;
  max_drawdown_tolerance_pct: number;
  crash_behavior: CrashBehavior;
  investment_experience: 'beginner' | 'intermediate' | 'experienced';
  tax_regime: TaxRegime;
  marginal_tax_slab_pct: number;
  include_direct_stocks: boolean;
  satellite_max_pct: number;
  excluded_sectors: string[];
  liquidity_buffer_pct: number;
  goals: GoalInput[];
  existing_holdings: HoldingInput[];
}

export interface TriageFinding {
  severity: 'info' | 'warning' | 'action_required';
  code: string;
  title: string;
  detail: string;
  recommended_monthly_redirect: number;
}

export interface RiskProfileResult {
  capacity_score: number;
  tolerance_score: number;
  final_score: number;
  risk_band: string;
  clamped_reason?: string | null;
  triage_findings: TriageFinding[];
  net_investable_monthly_sip: number;
  net_investable_lump_sum: number;
}

export interface AssetRecommendation {
  symbol: string;
  name: string;
  category: string;
  asset_type: 'mutual_fund' | 'stock' | 'etf' | 'debt' | 'gold';
  bucket: 'core' | 'satellite' | 'safety' | 'hedge';
  weight_pct: number;
  monthly_sip_amount: number;
  lump_sum_amount: number;
  expected_return_pct: number;
  volatility_pct: number;
  expense_ratio_pct: number;
  score: number;
  rationale: string;
  metrics: Record<string, unknown>;
}

export interface MonteCarloPoint {
  year: number;
  p10: number;
  p50: number;
  p90: number;
  inflation_target_path: number;
}

export interface GoalAllocationPlan {
  goal_id: string;
  goal_name: string;
  priority: GoalPriority;
  horizon_years: number;
  target_today: number;
  inflation_adjusted_target: number;
  allocated_monthly_sip: number;
  allocated_lump_sum: number;
  asset_class_split: Record<string, number>;
  expected_cagr_pct: number;
  volatility_pct: number;
  probability_of_success_pct: number;
  p10_corpus: number;
  p50_corpus: number;
  p90_corpus: number;
  shortfall_lever_hint?: string | null;
  monte_carlo_yearly: MonteCarloPoint[];
}

export interface OverlapItem {
  stock_symbol: string;
  stock_name: string;
  sector: string;
  total_portfolio_weight_pct: number;
  sources: string[];
  concentration_flag: boolean;
}

export interface RebalanceDriftItem {
  asset_class: string;
  current_pct: number;
  target_pct: number;
  drift_pct: number;
  action: string;
}

export interface PortfolioXRayResult {
  total_existing_value: number;
  portfolio_health_score: number;
  hhi_concentration_index: number;
  current_asset_split: Record<string, number>;
  regular_plan_count: number;
  annual_fee_leakage: number;
  ten_year_compounded_fee_drag: number;
  top_overlapping_stocks: OverlapItem[];
  sector_exposure: Record<string, number>;
  rebalance_drift: RebalanceDriftItem[];
  tax_harvesting_summary: Record<string, number | boolean>;
  tax_switching_notes: string[];
}

export interface LiveSchemeAnalytics {
  scheme_code: string;
  scheme_name: string;
  fund_house?: string | null;
  scheme_category?: string | null;
  latest_nav: number;
  latest_date: string;
  data_points: number;
  cagr_1y_pct?: number | null;
  cagr_3y_pct?: number | null;
  cagr_5y_pct?: number | null;
  rolling_3y_mean_pct?: number | null;
  annualized_volatility_pct: number;
  sortino_ratio: number;
  max_drawdown_pct: number;
  source: string;
}

export interface AnalystAnswerResponse {
  answer: string;
  model_used: string;
  grounded_facts: string[];
}

export interface STPScheduleStep {
  source_fund: string;
  target_instrument: string;
  total_amount: number;
  monthly_transfer: number;
  duration_months: number;
  reason: string;
}

export interface AgentTraceStep {
  step_number: number;
  agent_name: string;
  status: 'completed' | 'adjusted' | 'flagged';
  duration_ms: number;
  summary: string;
  key_outputs: Record<string, unknown>;
}

export interface InvestmentPlanResponse {
  plan_id: string;
  audit_id: string;
  generated_at: string;
  market: MarketRegion;
  currency: string;
  risk_profile: RiskProfileResult;
  existing_xray?: PortfolioXRayResult | null;
  overall_asset_split: Record<string, number>;
  recommendations: AssetRecommendation[];
  goal_plans: GoalAllocationPlan[];
  stp_schedule: STPScheduleStep[];
  tax_notes: string[];
  compliance: {
    passed: boolean;
    checks: Array<Record<string, unknown>>;
    disclosures: string[];
  };
  agent_trace: AgentTraceStep[];
  executive_summary: string;
}

export interface SimulationResponse {
  inflation_adjusted_target: number;
  probability_of_success_pct: number;
  p10_corpus: number;
  p50_corpus: number;
  p90_corpus: number;
  yearly_trajectory: MonteCarloPoint[];
  duration_ms: number;
}
