import React from 'react';
import { AlertTriangle, CheckCircle2, Activity, ArrowRightLeft } from 'lucide-react';
import { PortfolioXRayResult } from '../types/finance';

interface OverlapXRayProps {
  xray: PortfolioXRayResult | null | undefined;
}

export const OverlapXRay: React.FC<OverlapXRayProps> = ({ xray }) => {
  if (!xray) {
    return (
      <div className="card">
        <h3>Portfolio X-Ray, Overlap &amp; Tax-Harvesting Diagnostics</h3>
        <p className="muted">
          No existing holdings loaded yet. Go to <strong>Profile &amp; Inputs</strong> and upload a
          CAMS/KFintech CAS PDF or click <strong>Load Sample Portfolio</strong> to inspect hidden
          stock overlap, Regular vs. Direct fee drag, rebalance drift, and LTCG tax-harvesting headroom.
        </p>
      </div>
    );
  }

  const th = xray.tax_harvesting_summary || {};
  const healthColor =
    xray.portfolio_health_score >= 80
      ? '#34d399'
      : xray.portfolio_health_score >= 60
      ? '#fbbf24'
      : '#f87171';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="grid-4">
        <div className="card">
          <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Activity size={14} color={healthColor} /> Portfolio Health Score
          </div>
          <div className="kpi-value" style={{ color: healthColor }}>
            {xray.portfolio_health_score}/100
          </div>
          <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>
            HHI Concentration: {xray.hhi_concentration_index}
          </div>
        </div>
        <div className="card">
          <div className="muted">Existing Portfolio Value</div>
          <div className="kpi-value">₹{xray.total_existing_value.toLocaleString('en-IN')}</div>
          <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>
            Regular Plans: {xray.regular_plan_count}
          </div>
        </div>
        <div className="card">
          <div className="muted">Annual Commission Leakage</div>
          <div className="kpi-value" style={{ color: '#fbbf24' }}>
            ₹{xray.annual_fee_leakage.toLocaleString('en-IN')}/yr
          </div>
        </div>
        <div className="card">
          <div className="muted">10-Yr Compounded Fee Drag</div>
          <div className="kpi-value" style={{ color: '#f87171' }}>
            ₹{xray.ten_year_compounded_fee_drag.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Rebalance Drift & Tax Harvesting Summary */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ArrowRightLeft size={17} color="#38bdf8" /> Zero-Tax SIP Rebalance Drift
          </h3>
          <table>
            <thead>
              <tr>
                <th>Asset Class</th>
                <th>Current</th>
                <th>Target</th>
                <th>Drift</th>
              </tr>
            </thead>
            <tbody>
              {(xray.rebalance_drift || []).map((d) => (
                <tr key={d.asset_class}>
                  <td>
                    <strong>{d.asset_class}</strong>
                    <div className="muted" style={{ fontSize: 11 }}>{d.action}</div>
                  </td>
                  <td>{d.current_pct}%</td>
                  <td>{d.target_pct}%</td>
                  <td>
                    <span className={`badge ${Math.abs(d.drift_pct) > 5 ? 'badge-amber' : 'badge-green'}`}>
                      {d.drift_pct > 0 ? `+${d.drift_pct}%` : `${d.drift_pct}%`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>LTCG Tax-Harvesting &amp; Direct Switch Window</h3>
          <div className="grid-2" style={{ marginBottom: 12 }}>
            <div className="card-subtle">
              <div className="muted" style={{ fontSize: 11 }}>Eligible Gains (&gt;12m Regular)</div>
              <strong style={{ fontSize: 18 }}>
                ₹{Number(th.eligible_ltcg_gains_inr || 0).toLocaleString('en-IN')}
              </strong>
            </div>
            <div className="card-subtle">
              <div className="muted" style={{ fontSize: 11 }}>Remaining ₹1.25L Tax-Free Room</div>
              <strong style={{ fontSize: 18, color: '#34d399' }}>
                ₹{Number(th.tax_free_harvest_headroom_inr || 125000).toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
          {xray.tax_switching_notes.map((note, idx) => (
            <div key={idx} className="alert alert-info" style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              {xray.regular_plan_count > 0 ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
              <span>{note}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Look-Through Stock Concentration</h3>
          <table>
            <thead>
              <tr>
                <th>Stock</th>
                <th>Sector</th>
                <th>True Weight</th>
                <th>Sources</th>
              </tr>
            </thead>
            <tbody>
              {xray.top_overlapping_stocks.map((item) => (
                <tr key={item.stock_symbol}>
                  <td>
                    <strong>{item.stock_name}</strong>
                    <div className="muted" style={{ fontSize: 11 }}>{item.stock_symbol}</div>
                  </td>
                  <td>{item.sector}</td>
                  <td>
                    <span className={`badge ${item.concentration_flag ? 'badge-amber' : 'badge-green'}`}>
                      {item.total_portfolio_weight_pct}%
                    </span>
                  </td>
                  <td className="muted" style={{ fontSize: 12 }}>{item.sources.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Look-Through Sector Exposure</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Object.entries(xray.sector_exposure).map(([sec, pct]) => (
              <div key={sec}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span>{sec}</span>
                  <strong>{pct}%</strong>
                </div>
                <div style={{ height: 7, background: '#1e293b', borderRadius: 99 }}>
                  <div
                    style={{
                      width: `${Math.min(100, pct)}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #10b981, #38bdf8)',
                      borderRadius: 99,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
