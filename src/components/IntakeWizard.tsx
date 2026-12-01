import React, { useState } from 'react';
import { Plus, Trash2, Upload, Sparkles, Play } from 'lucide-react';
import { GoalInput, HoldingInput, UserFinancialProfile } from '../types/finance';
import { api } from '../services/api';

interface IntakeWizardProps {
  profile: UserFinancialProfile;
  onChange: (updated: UserFinancialProfile) => void;
  onGenerate: () => void;
  generating: boolean;
}

export const IntakeWizard: React.FC<IntakeWizardProps> = ({
  profile,
  onChange,
  onGenerate,
  generating,
}) => {
  const [casPassword, setCasPassword] = useState('');
  const [casStatus, setCasStatus] = useState<string | null>(null);

  const updateField = <K extends keyof UserFinancialProfile>(
    key: K,
    value: UserFinancialProfile[K]
  ) => {
    onChange({ ...profile, [key]: value });
  };

  const updateGoal = (idx: number, patch: Partial<GoalInput>) => {
    const next = profile.goals.map((g, i) => (i === idx ? { ...g, ...patch } : g));
    updateField('goals', next);
  };

  const addGoal = () => {
    const id = `goal-${Date.now()}`;
    updateField('goals', [
      ...profile.goals,
      {
        id,
        name: 'New Wealth Goal',
        target_amount_today: 1500000,
        horizon_years: 7,
        priority: 'important',
        inflation_pct: 6,
        existing_allocated: 0,
      },
    ]);
  };

  const removeGoal = (idx: number) => {
    if (profile.goals.length <= 1) return;
    updateField(
      'goals',
      profile.goals.filter((_, i) => i !== idx)
    );
  };

  const loadSampleHoldings = async () => {
    try {
      const res = await api.getSampleHoldings();
      updateField('existing_holdings', res.holdings);
      setCasStatus(`Loaded ${res.holdings.length} sample Indian holdings (includes Regular Plan & HDFC Bank overlap).`);
    } catch (err) {
      setCasStatus(err instanceof Error ? err.message : 'Failed to load samples');
    }
  };

  const handleCasUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCasStatus('Parsing CAS PDF...');
    try {
      const res = await api.importCasPdf(file, casPassword || undefined);
      if (res.holdings.length === 0) {
        setCasStatus('PDF parsed, but no standard CAMS/KFintech valuation lines matched. Try Sample Holdings.');
      } else {
        updateField('existing_holdings', res.holdings);
        setCasStatus(`Imported ${res.imported_count} mutual fund holdings from CAS PDF.`);
      }
    } catch (err) {
      setCasStatus(err instanceof Error ? err.message : 'CAS upload failed');
    }
  };

  const addManualHolding = () => {
    const newH: HoldingInput = {
      symbol: 'INFY.NS',
      name: 'Infosys Ltd',
      asset_type: 'stock',
      plan_type: 'na',
      current_value: 100000,
      holding_months: 14,
      sector: 'IT',
    };
    updateField('existing_holdings', [...profile.existing_holdings, newH]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Tier A: Profile & Cash Flow */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="badge badge-green">Tier A — Minimum Viable Inputs</span>
            <h3 style={{ margin: '6px 0 0' }}>Investor Profile, Cash Flow &amp; Safety Net</h3>
          </div>
          <button className="btn btn-primary" onClick={onGenerate} disabled={generating}>
            <Play size={16} />
            {generating ? 'Running Multi-Agent Engine...' : 'Generate AI Investment Plan'}
          </button>
        </div>

        <div className="grid-4">
          <label className="field">
            Market Region
            <select
              value={profile.market}
              onChange={(e) => updateField('market', e.target.value as 'IN' | 'US')}
            >
              <option value="IN">India (NSE / AMFI / INR)</option>
              <option value="US">US / Global (Beta Adapter)</option>
            </select>
          </label>
          <label className="field">
            Current Age
            <input
              type="number"
              min={18}
              max={85}
              value={profile.age}
              onChange={(e) => updateField('age', Number(e.target.value))}
            />
          </label>
          <label className="field">
            Target Retirement Age
            <input
              type="number"
              min={40}
              max={90}
              value={profile.retirement_age}
              onChange={(e) => updateField('retirement_age', Number(e.target.value))}
            />
          </label>
          <label className="field">
            Dependents
            <input
              type="number"
              min={0}
              max={15}
              value={profile.dependents}
              onChange={(e) => updateField('dependents', Number(e.target.value))}
            />
          </label>

          <label className="field">
            Monthly Net Income (₹)
            <input
              type="number"
              value={profile.monthly_net_income}
              onChange={(e) => updateField('monthly_net_income', Number(e.target.value))}
            />
          </label>
          <label className="field">
            Monthly Fixed Expenses (₹)
            <input
              type="number"
              value={profile.monthly_fixed_expenses}
              onChange={(e) => updateField('monthly_fixed_expenses', Number(e.target.value))}
            />
          </label>
          <label className="field">
            Liquid Emergency Fund (₹)
            <input
              type="number"
              value={profile.liquid_emergency_fund}
              onChange={(e) => updateField('liquid_emergency_fund', Number(e.target.value))}
            />
          </label>
          <label className="field">
            High-Interest Debt (&gt;11% APR) (₹)
            <input
              type="number"
              value={profile.high_interest_debt}
              onChange={(e) => updateField('high_interest_debt', Number(e.target.value))}
            />
          </label>

          <label className="field">
            Monthly Investable SIP (₹)
            <input
              type="number"
              value={profile.monthly_sip_capacity}
              onChange={(e) => updateField('monthly_sip_capacity', Number(e.target.value))}
            />
          </label>
          <label className="field">
            Lump Sum Available (₹)
            <input
              type="number"
              value={profile.lump_sum_available}
              onChange={(e) => updateField('lump_sum_available', Number(e.target.value))}
            />
          </label>
          <label className="field">
            Annual SIP Step-Up (%)
            <input
              type="number"
              min={0}
              max={35}
              value={profile.annual_step_up_pct}
              onChange={(e) => updateField('annual_step_up_pct', Number(e.target.value))}
            />
          </label>
          <label className="field">
            Income Stability
            <select
              value={profile.income_stability}
              onChange={(e) => updateField('income_stability', e.target.value as 'high' | 'medium' | 'variable')}
            >
              <option value="high">High (Salaried / Govt / MNC)</option>
              <option value="medium">Medium (Corporate / Tech)</option>
              <option value="variable">Variable (Business / Freelance)</option>
            </select>
          </label>
        </div>
      </div>

      {/* Risk Tolerance & Tier B Tax */}
      <div className="grid-2">
        <div className="card">
          <span className="badge badge-blue">Behavioral Risk &amp; Experience</span>
          <h3 style={{ margin: '8px 0 14px' }}>Risk Appetite Assessment</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label className="field">
              Max Temporary Drawdown Tolerated: {profile.max_drawdown_tolerance_pct}%
              <input
                type="range"
                min={5}
                max={50}
                value={profile.max_drawdown_tolerance_pct}
                onChange={(e) => updateField('max_drawdown_tolerance_pct', Number(e.target.value))}
              />
            </label>
            <label className="field">
              If market crashes -30% in 3 months, you would:
              <select
                value={profile.crash_behavior}
                onChange={(e) => updateField('crash_behavior', e.target.value as UserFinancialProfile['crash_behavior'])}
              >
                <option value="panic_sell">Exit to cash to stop losses</option>
                <option value="hold_nervous">Hold nervously, stop new SIPs</option>
                <option value="hold_steady">Stay disciplined and continue SIPs</option>
                <option value="buy_more">Deploy extra cash at lower valuations</option>
              </select>
            </label>
            <label className="field">
              Investing Experience
              <select
                value={profile.investment_experience}
                onChange={(e) => updateField('investment_experience', e.target.value as UserFinancialProfile['investment_experience'])}
              >
                <option value="beginner">Beginner (Prefer Mutual Funds only)</option>
                <option value="intermediate">Intermediate (MFs + Core Blue-chip Stocks)</option>
                <option value="experienced">Experienced (Core MF + Satellite Stocks)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="card">
          <span className="badge badge-amber">Tier B — Tax &amp; Satellite Preferences</span>
          <h3 style={{ margin: '8px 0 14px' }}>Tax Regime &amp; Direct Equities</h3>
          <div className="grid-2">
            <label className="field">
              Tax Regime
              <select
                value={profile.tax_regime}
                onChange={(e) => updateField('tax_regime', e.target.value as UserFinancialProfile['tax_regime'])}
              >
                <option value="india_new">India — New Tax Regime</option>
                <option value="india_old">India — Old Regime (80C ELSS)</option>
                <option value="us_standard">US Standard</option>
              </select>
            </label>
            <label className="field">
              Marginal Tax Slab (%)
              <input
                type="number"
                min={0}
                max={45}
                value={profile.marginal_tax_slab_pct}
                onChange={(e) => updateField('marginal_tax_slab_pct', Number(e.target.value))}
              />
            </label>
            <label className="field">
              Include Direct NSE Stocks?
              <select
                value={profile.include_direct_stocks ? 'yes' : 'no'}
                onChange={(e) => updateField('include_direct_stocks', e.target.value === 'yes')}
              >
                <option value="yes">Yes (Satellite Equity Sleeve)</option>
                <option value="no">No (100% Mutual Funds / ETFs)</option>
              </select>
            </label>
            <label className="field">
              Max Satellite Stock Cap (%)
              <input
                type="number"
                min={0}
                max={40}
                value={profile.satellite_max_pct}
                onChange={(e) => updateField('satellite_max_pct', Number(e.target.value))}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Goals Builder */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>Financial Goals (Goal-Based Mental Accounts)</h3>
            <span className="muted">Short-term essential goals are automatically shielded from equity volatility.</span>
          </div>
          <button className="btn btn-secondary" onClick={addGoal}>
            <Plus size={15} /> Add Goal
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {profile.goals.map((g, idx) => (
            <div key={g.id} className="card-subtle" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 0.7fr 0.9fr 0.7fr 0.9fr auto', gap: 10, alignItems: 'end' }}>
              <label className="field">
                Goal Name
                <input value={g.name} onChange={(e) => updateGoal(idx, { name: e.target.value })} />
              </label>
              <label className="field">
                Target Today (₹)
                <input
                  type="number"
                  value={g.target_amount_today}
                  onChange={(e) => updateGoal(idx, { target_amount_today: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                Years
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={g.horizon_years}
                  onChange={(e) => updateGoal(idx, { horizon_years: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                Priority
                <select
                  value={g.priority}
                  onChange={(e) => updateGoal(idx, { priority: e.target.value as GoalInput['priority'] })}
                >
                  <option value="essential">Essential</option>
                  <option value="important">Important</option>
                  <option value="aspirational">Aspirational</option>
                </select>
              </label>
              <label className="field">
                Inflation %
                <input
                  type="number"
                  step="0.5"
                  value={g.inflation_pct}
                  onChange={(e) => updateGoal(idx, { inflation_pct: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                Saved Already (₹)
                <input
                  type="number"
                  value={g.existing_allocated}
                  onChange={(e) => updateGoal(idx, { existing_allocated: Number(e.target.value) })}
                />
              </label>
              <button
                className="btn btn-secondary"
                onClick={() => removeGoal(idx)}
                disabled={profile.goals.length <= 1}
                title="Remove goal"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Existing Holdings & CAS PDF */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>Existing Portfolio Ingestion (CAS PDF / Manual)</h3>
            <span className="muted">Upload CAMS/KFintech CAS PDF or load a sample portfolio to detect overlap &amp; fee leakage.</span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="CAS Password (PAN)"
              value={casPassword}
              onChange={(e) => setCasPassword(e.target.value)}
              style={{ width: 160 }}
            />
            <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
              <Upload size={15} /> Import CAS PDF
              <input type="file" accept=".pdf" hidden onChange={handleCasUpload} />
            </label>
            <button className="btn btn-secondary" onClick={loadSampleHoldings}>
              <Sparkles size={15} /> Load Sample Portfolio
            </button>
            <button className="btn btn-secondary" onClick={addManualHolding}>
              <Plus size={15} /> Add Holding
            </button>
          </div>
        </div>

        {casStatus && <div className="alert alert-info">{casStatus}</div>}

        {profile.existing_holdings.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Instrument</th>
                <th>Type</th>
                <th>Plan</th>
                <th>Value (₹)</th>
                <th>Holding (Mo)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {profile.existing_holdings.map((h, i) => (
                <tr key={`${h.symbol}-${i}`}>
                  <td>{h.name}</td>
                  <td>{h.asset_type}</td>
                  <td>
                    <span className={`badge ${h.plan_type === 'regular' ? 'badge-red' : 'badge-green'}`}>
                      {h.plan_type}
                    </span>
                  </td>
                  <td>₹{h.current_value.toLocaleString('en-IN')}</td>
                  <td>{h.holding_months}m</td>
                  <td>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: '4px 8px' }}
                      onClick={() =>
                        updateField(
                          'existing_holdings',
                          profile.existing_holdings.filter((_, idx) => idx !== i)
                        )
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
