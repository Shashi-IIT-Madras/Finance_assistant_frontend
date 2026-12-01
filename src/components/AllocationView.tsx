import React from 'react';
import { ShieldCheck, CheckCircle2, AlertCircle, Clock, TrendingUp, Download } from 'lucide-react';
import { InvestmentPlanResponse } from '../types/finance';
import { MonteCarloChart } from './MonteCarloChart';

interface AllocationViewProps {
  plan: InvestmentPlanResponse;
  annualStepUpPct: number;
}

export const AllocationView: React.FC<AllocationViewProps> = ({ plan, annualStepUpPct }) => {
  const exportMarkdownReport = () => {
    const lines = [
      `# ArthaPilot AI — Quantitative Portfolio Simulation & Diagnostic Report`,
      `- **Plan ID:** ${plan.plan_id} | **Audit ID:** ${plan.audit_id}`,
      `- **Risk Profile:** ${plan.risk_profile.risk_band} (${plan.risk_profile.final_score}/100)`,
      ``,
      `## Executive Summary`,
      plan.executive_summary,
      ``,
      `## Model Benchmark Allocation (${plan.overall_asset_split.equity}% Equity / ${plan.overall_asset_split.debt_arbitrage}% Debt / ${plan.overall_asset_split.gold}% Gold)`,
      `| Instrument | Category | Bucket | Weight | Monthly SIP (₹) | Lump Sum (₹) |`,
      `| --- | --- | --- | --- | --- | --- |`,
      ...plan.recommendations.map(
        (r) =>
          `| ${r.name} | ${r.category} | ${r.bucket} | ${r.weight_pct}% | ${r.monthly_sip_amount} | ${r.lump_sum_amount} |`
      ),
      ``,
      `## Goal Monte Carlo Feasibility`,
      ...plan.goal_plans.map(
        (g) =>
          `- **${g.goal_name}** (${g.horizon_years}y): ${g.probability_of_success_pct}% success probability | Median P50: ₹${g.p50_corpus.toLocaleString('en-IN')} vs Target ₹${g.inflation_adjusted_target.toLocaleString('en-IN')}`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.plan_id}-diagnostic-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Executive Summary & KPI Strip */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <div>
            <span className="badge badge-green">Simulation {plan.plan_id}</span>{' '}
            <span className="badge badge-blue">Audit {plan.audit_id}</span>{' '}
            <span className="badge badge-amber">Educational Model Analytics</span>
            <h2 style={{ margin: '8px 0 6px' }}>Quantitative Goal &amp; Benchmark Simulation</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'right' }}>
              <div className="muted">Validated Risk Profile</div>
              <strong style={{ fontSize: 18, color: '#10b981' }}>
                {plan.risk_profile.risk_band.replace(/_/g, ' ').toUpperCase()} ({plan.risk_profile.final_score}/100)
              </strong>
            </div>
            <button className="btn btn-secondary" onClick={exportMarkdownReport}>
              <Download size={15} /> Export Report
            </button>
          </div>
        </div>
        <p style={{ margin: 0, lineHeight: 1.6, color: '#cbd5e1' }}>{plan.executive_summary}</p>
      </div>

      {/* Triage Alerts if any */}
      {plan.risk_profile.triage_findings.length > 0 && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Pre-Investment Financial Triage Gate</h3>
          {plan.risk_profile.triage_findings.map((f) => (
            <div
              key={f.code}
              className={`alert ${f.severity === 'action_required' ? 'alert-danger' : f.severity === 'warning' ? 'alert-warning' : 'alert-info'}`}
            >
              <strong>{f.title}:</strong> {f.detail}
            </div>
          ))}
        </div>
      )}

      {/* Asset Class Summary */}
      <div className="grid-4">
        <div className="card">
          <div className="muted">Net Investable SIP</div>
          <div className="kpi-value" style={{ color: '#10b981' }}>
            ₹{plan.risk_profile.net_investable_monthly_sip.toLocaleString('en-IN')}/mo
          </div>
        </div>
        <div className="card">
          <div className="muted">Equity Allocation</div>
          <div className="kpi-value">{plan.overall_asset_split.equity ?? 0}%</div>
        </div>
        <div className="card">
          <div className="muted">Debt &amp; Arbitrage</div>
          <div className="kpi-value">{plan.overall_asset_split.debt_arbitrage ?? 0}%</div>
        </div>
        <div className="card">
          <div className="muted">Gold Hedge</div>
          <div className="kpi-value">{plan.overall_asset_split.gold ?? 0}%</div>
        </div>
      </div>

      {/* Core & Satellite Benchmark Table */}
      <div className="card">
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingUp size={18} color="#10b981" /> Model Benchmark Categories &amp; Risk-Parity Weights
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Instrument</th>
                <th>Bucket</th>
                <th>Weight</th>
                <th>Monthly SIP</th>
                <th>Lump Sum</th>
                <th>Exp. CAGR / Vol</th>
                <th>TER</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {plan.recommendations.map((rec) => (
                <tr key={rec.symbol}>
                  <td>
                    <strong>{rec.name}</strong>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {rec.category} · {rec.rationale}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${rec.bucket === 'core' ? 'badge-green' : rec.bucket === 'satellite' ? 'badge-blue' : 'badge-amber'}`}>
                      {rec.bucket}
                    </span>
                  </td>
                  <td><strong>{rec.weight_pct}%</strong></td>
                  <td>₹{rec.monthly_sip_amount.toLocaleString('en-IN')}</td>
                  <td>₹{rec.lump_sum_amount.toLocaleString('en-IN')}</td>
                  <td>{rec.expected_return_pct}% / {rec.volatility_pct}%</td>
                  <td>{rec.expense_ratio_pct}%</td>
                  <td><span className="badge badge-green">{rec.score}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Goal-Based Monte Carlo Cones */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Goal-Based Monte Carlo Feasibility (Interactive What-If Sliders)</h3>
        <span className="muted">
          Adjust sliders below any goal to run a real-time 4,000-path stochastic simulation against our deterministic NumPy backend.
        </span>
        {plan.goal_plans.map((g) => (
          <div key={g.goal_id}>
            <MonteCarloChart goal={g} annualStepUpPct={annualStepUpPct} />
            {g.shortfall_lever_hint && (
              <div className="alert alert-warning" style={{ marginTop: 8 }}>
                {g.shortfall_lever_hint}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* STP Schedule & Tax Notes */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Lump Sum STP Staggering &amp; Tax Optimization</h3>
          {plan.stp_schedule.length > 0 ? (
            plan.stp_schedule.map((stp, i) => (
              <div key={i} className="card-subtle" style={{ marginBottom: 10 }}>
                <strong>{stp.target_instrument}</strong>
                <div className="muted" style={{ marginTop: 4 }}>
                  Transfer <strong>₹{stp.monthly_transfer.toLocaleString('en-IN')}/mo</strong> for{' '}
                  <strong>{stp.duration_months} months</strong> from {stp.source_fund}.
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{stp.reason}</div>
              </div>
            ))
          ) : (
            <p className="muted">Lump sum amounts are below ₹1L per equity fund; direct deployment is fine.</p>
          )}
          <div style={{ marginTop: 12 }}>
            {plan.tax_notes.map((note, idx) => (
              <div key={idx} className="alert alert-info">{note}</div>
            ))}
          </div>
        </div>

        {/* Agent Trace & SEBI Guardrails */}
        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} color="#10b981" /> Multi-Agent Execution Trace &amp; Compliance
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {plan.agent_trace.map((step) => (
              <div key={step.step_number} className="card-subtle" style={{ padding: '10px 12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 13 }}>
                    {step.step_number}. {step.agent_name}
                  </strong>
                  <span className="muted" style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} /> {step.duration_ms} ms
                  </span>
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{step.summary}</div>
              </div>
            ))}
          </div>

          <h4 style={{ marginBottom: 8 }}>SEBI Guardrail Checks</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {plan.compliance.checks.map((c, idx) => (
              <span key={idx} className="badge badge-green">
                {c.status === 'PASS' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                {String(c.rule)}: {String(c.status)}
              </span>
            ))}
          </div>
          <ul className="muted" style={{ paddingLeft: 18, fontSize: 11, lineHeight: 1.5, margin: 0 }}>
            {plan.compliance.disclosures.map((d, idx) => (
              <li key={idx}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
