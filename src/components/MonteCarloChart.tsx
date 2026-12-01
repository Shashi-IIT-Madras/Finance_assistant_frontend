import React, { useEffect, useState } from 'react';
import { GoalAllocationPlan, SimulationResponse } from '../types/finance';
import { api } from '../services/api';

interface MonteCarloChartProps {
  goal: GoalAllocationPlan;
  annualStepUpPct: number;
}

const formatINRCompact = (val: number): string => {
  if (val >= 1e7) return `₹${(val / 1e7).toFixed(2)} Cr`;
  if (val >= 1e5) return `₹${(val / 1e5).toFixed(2)} L`;
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
};

export const MonteCarloChart: React.FC<MonteCarloChartProps> = ({ goal, annualStepUpPct }) => {
  const [sip, setSip] = useState(goal.allocated_monthly_sip);
  const [stepUp, setStepUp] = useState(annualStepUpPct);
  const [horizon, setHorizon] = useState(goal.horizon_years);
  const [cagr, setCagr] = useState(goal.expected_cagr_pct);
  const [sim, setSim] = useState<SimulationResponse | null>(null);

  useEffect(() => {
    setSip(goal.allocated_monthly_sip);
    setStepUp(annualStepUpPct);
    setHorizon(goal.horizon_years);
    setCagr(goal.expected_cagr_pct);
    setSim(null);
  }, [goal, annualStepUpPct]);

  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .simulateGoal({
          monthly_sip: sip,
          lump_sum: goal.allocated_lump_sum,
          annual_step_up_pct: stepUp,
          horizon_years: horizon,
          expected_cagr_pct: cagr,
          volatility_pct: goal.volatility_pct,
          target_amount_today: goal.target_today,
          inflation_pct: 6.0,
          existing_allocated: 0,
        })
        .then(setSim)
        .catch(() => null);
    }, 120);
    return () => clearTimeout(timer);
  }, [sip, stepUp, horizon, cagr, goal.allocated_lump_sum, goal.volatility_pct, goal.target_today]);

  const points = sim ? sim.yearly_trajectory : goal.monte_carlo_yearly;
  const prob = sim ? sim.probability_of_success_pct : goal.probability_of_success_pct;
  const p50 = sim ? sim.p50_corpus : goal.p50_corpus;
  const p10 = sim ? sim.p10_corpus : goal.p10_corpus;
  const target = sim ? sim.inflation_adjusted_target : goal.inflation_adjusted_target;

  const width = 640;
  const height = 240;
  const pad = 38;
  const maxY = Math.max(
    target * 1.05,
    ...points.map((p) => p.p90),
    1
  );

  const toX = (idx: number) =>
    pad + (idx / Math.max(1, points.length - 1)) * (width - pad * 2);
  const toY = (val: number) =>
    height - pad - (val / maxY) * (height - pad * 1.5);

  const pathFor = (key: 'p10' | 'p50' | 'p90' | 'inflation_target_path') =>
    points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(idx).toFixed(1)} ${toY(p[key]).toFixed(1)}`)
      .join(' ');

  const coneArea =
    points.length > 0
      ? [
          ...points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(idx).toFixed(1)} ${toY(p.p90).toFixed(1)}`),
          ...points
            .slice()
            .reverse()
            .map((p, rIdx) => {
              const idx = points.length - 1 - rIdx;
              return `L ${toX(idx).toFixed(1)} ${toY(p.p10).toFixed(1)}`;
            }),
          'Z',
        ].join(' ')
      : '';

  return (
    <div className="card-subtle" style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
        <div>
          <strong style={{ fontSize: 16 }}>{goal.goal_name}</strong>{' '}
          <span className="badge badge-blue">{goal.priority}</span>
          <div className="muted" style={{ marginTop: 4 }}>
            Inflation-Adjusted Target ({horizon} yrs): <strong>{formatINRCompact(target)}</strong>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className={`badge ${prob >= 75 ? 'badge-green' : prob >= 55 ? 'badge-amber' : 'badge-red'}`}>
            {prob}% Probability of Success
          </span>
          <div className="muted" style={{ marginTop: 4 }}>
            Median (P50): <strong>{formatINRCompact(p50)}</strong> · Downside (P10): {formatINRCompact(p10)}
            {sim && <span> · {sim.duration_ms}ms</span>}
          </div>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', background: '#070b14', borderRadius: 8 }}>
        {coneArea && <path d={coneArea} fill="rgba(16, 185, 129, 0.14)" />}
        <path d={pathFor('p90')} fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d={pathFor('p50')} fill="none" stroke="#10b981" strokeWidth="2.8" />
        <path d={pathFor('p10')} fill="none" stroke="#f59e0b" strokeWidth="1.5" />
        <path d={pathFor('inflation_target_path')} fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 3" />
        <text x={pad} y={18} fill="#94a3b8" fontSize="11">
          Green Band: P10–P90 Monte Carlo Cone · Solid Green: Median (P50) · Dashed Blue: Inflation Target
        </text>
      </svg>

      {/* Live What-If Sliders */}
      <div className="grid-4" style={{ marginTop: 12 }}>
        <label className="field">
          Monthly SIP: ₹{sip.toLocaleString('en-IN')}
          <input
            type="range"
            min={1000}
            max={Math.max(100000, goal.allocated_monthly_sip * 3)}
            step={1000}
            value={sip}
            onChange={(e) => setSip(Number(e.target.value))}
          />
        </label>
        <label className="field">
          Annual Step-Up: {stepUp}%
          <input
            type="range"
            min={0}
            max={25}
            step={1}
            value={stepUp}
            onChange={(e) => setStepUp(Number(e.target.value))}
          />
        </label>
        <label className="field">
          Horizon: {horizon} yrs
          <input
            type="range"
            min={1}
            max={35}
            step={1}
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
          />
        </label>
        <label className="field">
          Expected CAGR: {cagr}%
          <input
            type="range"
            min={5}
            max={18}
            step={0.5}
            value={cagr}
            onChange={(e) => setCagr(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
};
