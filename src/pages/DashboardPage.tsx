import React, { useEffect, useState } from 'react';
import {
  FileText,
  LogOut,
  PieChart,
  Search,
  Shield,
  Sliders,
  Sparkles,
  Activity,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { localStore } from '../services/localStore';
import {
  InvestmentPlanResponse,
  LiveSchemeAnalytics,
  PortfolioXRayResult,
  UserFinancialProfile,
} from '../types/finance';
import { IntakeWizard } from '../components/IntakeWizard';
import { AllocationView } from '../components/AllocationView';
import { OverlapXRay } from '../components/OverlapXRay';
import { AuditLogModal } from '../components/AuditLogModal';
import { AnalystDrawer } from '../components/AnalystDrawer';

type TabKey = 'inputs' | 'plan' | 'xray' | 'market';

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const sub = user?.sub || 'guest';

  const [tab, setTab] = useState<TabKey>('inputs');
  const [profile, setProfile] = useState<UserFinancialProfile>(() =>
    localStore.getUserProfile(sub)
  );
  const [savedPlans, setSavedPlans] = useState<InvestmentPlanResponse[]>(() =>
    localStore.getSavedPlans(sub)
  );
  const [activePlan, setActivePlan] = useState<InvestmentPlanResponse | null>(
    () => localStore.getSavedPlans(sub)[0] || null
  );
  const [standaloneXRay, setStandaloneXRay] = useState<PortfolioXRayResult | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Market Search, Live Analytics & Cache Stats
  const [searchQuery, setSearchQuery] = useState('Nifty 50 Direct');
  const [searchResults, setSearchResults] = useState<Array<Record<string, string>>>([]);
  const [cacheStats, setCacheStats] = useState<Record<string, number> | null>(null);
  const [liveAnalytics, setLiveAnalytics] = useState<LiveSchemeAnalytics | null>(null);
  const [analyzingCode, setAnalyzingCode] = useState<string | null>(null);

  // Audit Log & AI Analyst Modals
  const [showAudit, setShowAudit] = useState(false);
  const [auditLogs, setAuditLogs] = useState<Array<Record<string, unknown>>>([]);
  const [showAnalyst, setShowAnalyst] = useState(false);

  useEffect(() => {
    // Sync from backend if localStorage had default
    api
      .getProfile()
      .then((res) => {
        if (res.profile) {
          setProfile(res.profile);
          localStore.saveUserProfile(sub, res.profile);
        }
      })
      .catch(() => null);
  }, [sub]);

  const handleProfileChange = (updated: UserFinancialProfile) => {
    setProfile(updated);
    localStore.saveUserProfile(sub, updated);
  };

  const handleGeneratePlan = async () => {
    setGenerating(true);
    setError(null);
    try {
      localStore.saveUserProfile(sub, profile);
      const plan = await api.generatePlan(profile);
      setActivePlan(plan);
      setSavedPlans(localStore.savePlan(sub, plan));
      if (plan.existing_xray) setStandaloneXRay(plan.existing_xray);
      setTab('plan');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate plan');
    } finally {
      setGenerating(false);
    }
  };

  const handleRunStandaloneXRay = async () => {
    if (profile.existing_holdings.length === 0) return;
    try {
      const res = await api.runXRay(profile.existing_holdings, profile.tax_regime);
      setStandaloneXRay(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'X-Ray failed');
    }
  };

  const handleSearchMF = async (e?: React.FormEvent) => {
    e?.preventDefault();
    try {
      const [res, stats] = await Promise.all([
        api.searchMutualFunds(searchQuery),
        api.getCacheStats(),
      ]);
      setSearchResults(res.results);
      setCacheStats(stats.cache);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    }
  };

  const handleAnalyzeScheme = async (schemeCode: string) => {
    if (!schemeCode) return;
    setAnalyzingCode(schemeCode);
    setError(null);
    try {
      const [stats, cStats] = await Promise.all([
        api.getLiveSchemeAnalytics(schemeCode),
        api.getCacheStats(),
      ]);
      setLiveAnalytics(stats);
      setCacheStats(cStats.cache);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compute live scheme analytics');
    } finally {
      setAnalyzingCode(null);
    }
  };

  const handleAddSchemeToHoldings = (scheme: LiveSchemeAnalytics) => {
    const isRegular = scheme.scheme_name.toLowerCase().includes('regular');
    const updated: UserFinancialProfile = {
      ...profile,
      existing_holdings: [
        ...profile.existing_holdings,
        {
          symbol: `AMFI_${scheme.scheme_code}`,
          name: scheme.scheme_name,
          asset_type: 'mutual_fund',
          plan_type: isRegular ? 'regular' : 'direct',
          current_value: 100000,
          holding_months: 15,
          scheme_code: scheme.scheme_code,
        },
      ],
    };
    handleProfileChange(updated);
    setTab('inputs');
  };

  const openAuditLogs = async () => {
    try {
      const res = await api.getAuditLogs();
      setAuditLogs(res.audit_logs);
      setShowAudit(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch audit logs');
    }
  };

  useEffect(() => {
    if (tab === 'xray' && profile.existing_holdings.length > 0 && !standaloneXRay) {
      handleRunStandaloneXRay();
    }
    if (tab === 'market' && searchResults.length === 0) {
      handleSearchMF();
    }
  }, [tab]);

  return (
    <div>
      <header className="header">
        <div className="brand">
          <div className="brand-badge">AP</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>ArthaPilot AI</div>
            <div className="muted" style={{ fontSize: 12 }}>
              India-First Wealth Engine · LocalStorage + FastAPI
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => setShowAnalyst(true)}>
            <Sparkles size={15} /> AI Analyst
          </button>
          <button className="btn btn-secondary" onClick={openAuditLogs}>
            <Shield size={15} /> Audit Logs
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 10px', borderRadius: 99, background: '#131c31', border: '1px solid #1e293b' }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#10b981', color: '#03150e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12 }}>
              {(user?.name || 'U')[0].toUpperCase()}
            </div>
            <div style={{ fontSize: 12 }}>
              <div style={{ fontWeight: 600 }}>{user?.name}</div>
              <div className="muted" style={{ fontSize: 11 }}>Local Workspace</div>
            </div>
          </div>

          <button className="btn btn-secondary" onClick={logout}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </header>

      <main className="container">
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="tabs">
          <button className={`tab ${tab === 'inputs' ? 'active' : ''}`} onClick={() => setTab('inputs')}>
            <Sliders size={15} /> 1. Profile &amp; Inputs
          </button>
          <button
            className={`tab ${tab === 'plan' ? 'active' : ''}`}
            onClick={() => setTab('plan')}
            disabled={!activePlan}
          >
            <Sparkles size={15} /> 2. AI Investment Plan {activePlan ? `(${activePlan.plan_id})` : ''}
          </button>
          <button className={`tab ${tab === 'xray' ? 'active' : ''}`} onClick={() => setTab('xray')}>
            <PieChart size={15} /> 3. Portfolio X-Ray &amp; Overlap
          </button>
          <button className={`tab ${tab === 'market' ? 'active' : ''}`} onClick={() => setTab('market')}>
            <Search size={15} /> 4. AMFI Search &amp; Saved Plans ({savedPlans.length})
          </button>
        </div>

        {tab === 'inputs' && (
          <IntakeWizard
            profile={profile}
            onChange={handleProfileChange}
            onGenerate={handleGeneratePlan}
            generating={generating}
          />
        )}

        {tab === 'plan' && activePlan && (
          <AllocationView plan={activePlan} annualStepUpPct={profile.annual_step_up_pct} />
        )}

        {tab === 'xray' && (
          <div>
            {profile.existing_holdings.length > 0 && (
              <div style={{ marginBottom: 14, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={handleRunStandaloneXRay}>
                  Refresh X-Ray Analysis
                </button>
              </div>
            )}
            <OverlapXRay xray={standaloneXRay || activePlan?.existing_xray} />
          </div>
        )}

        {tab === 'market' && (
          <div className="grid-2">
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Live AMFI Mutual Fund Search (`api.mfapi.in` + O(1) LRU Cache)</h3>
              <form onSubmit={handleSearchMF} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search e.g. Parag Parikh, Nifty 50, Midcap..."
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary">Search</button>
              </form>

              {cacheStats && (
                <div className="alert alert-info" style={{ fontSize: 12 }}>
                  Backend Cache Stats — Size: {cacheStats.size}/{cacheStats.max_size} ·
                  Hits: {cacheStats.hits} · Misses: {cacheStats.misses} · Hit Rate: {cacheStats.hit_rate_pct}%
                </div>
              )}

              <table>
                <thead>
                  <tr>
                    <th>AMFI Code</th>
                    <th>Scheme Name</th>
                    <th>Source</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((row, idx) => (
                    <tr key={`${row.schemeCode}-${idx}`}>
                      <td><code>{row.schemeCode || '-'}</code></td>
                      <td>{row.schemeName}</td>
                      <td><span className="badge badge-blue">{row.source}</span></td>
                      <td>
                        {row.schemeCode && (
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => handleAnalyzeScheme(row.schemeCode)}
                            disabled={analyzingCode === row.schemeCode}
                          >
                            <Activity size={13} />
                            {analyzingCode === row.schemeCode ? 'Computing...' : 'Live Quant'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {liveAnalytics && (
                <div className="card-subtle" style={{ marginTop: 16, borderColor: '#10b981' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <span className="badge badge-green">{liveAnalytics.source}</span>
                      <h4 style={{ margin: '6px 0 2px' }}>{liveAnalytics.scheme_name}</h4>
                      <div className="muted" style={{ fontSize: 12 }}>
                        Latest NAV: ₹{liveAnalytics.latest_nav} ({liveAnalytics.latest_date}) · {liveAnalytics.data_points} data points
                      </div>
                    </div>
                    <button
                      className="btn btn-primary"
                      style={{ fontSize: 12, padding: '6px 12px' }}
                      onClick={() => handleAddSchemeToHoldings(liveAnalytics)}
                    >
                      <Plus size={14} /> Add ₹1L to Holdings
                    </button>
                  </div>
                  <div className="grid-4" style={{ marginTop: 12 }}>
                    <div>
                      <div className="muted" style={{ fontSize: 11 }}>1Y / 3Y / 5Y CAGR</div>
                      <strong>
                        {liveAnalytics.cagr_1y_pct ?? '-'}% / {liveAnalytics.cagr_3y_pct ?? '-'}% / {liveAnalytics.cagr_5y_pct ?? '-'}%
                      </strong>
                    </div>
                    <div>
                      <div className="muted" style={{ fontSize: 11 }}>3Y Rolling Mean</div>
                      <strong>{liveAnalytics.rolling_3y_mean_pct ?? '-'}%</strong>
                    </div>
                    <div>
                      <div className="muted" style={{ fontSize: 11 }}>Volatility / Max DD</div>
                      <strong>{liveAnalytics.annualized_volatility_pct}% / -{liveAnalytics.max_drawdown_pct}%</strong>
                    </div>
                    <div>
                      <div className="muted" style={{ fontSize: 11 }}>Sortino Ratio</div>
                      <strong style={{ color: '#34d399' }}>{liveAnalytics.sortino_ratio}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={18} /> Saved Plans (Browser localStorage)
              </h3>
              {savedPlans.length === 0 ? (
                <p className="muted">No plans generated yet. Run the AI Planner from Tab 1.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {savedPlans.map((p) => (
                    <div
                      key={p.plan_id}
                      className="card-subtle"
                      style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                      onClick={() => {
                        setActivePlan(p);
                        setTab('plan');
                      }}
                    >
                      <div>
                        <strong>{p.plan_id}</strong> · <span className="badge badge-green">{p.risk_profile.risk_band}</span>
                        <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                          {new Date(p.generated_at).toLocaleString()} · ₹{p.risk_profile.net_investable_monthly_sip.toLocaleString('en-IN')}/mo
                        </div>
                      </div>
                      <button className="btn btn-secondary">Open</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {showAudit && <AuditLogModal logs={auditLogs} onClose={() => setShowAudit(false)} />}
      {showAnalyst && (
        <AnalystDrawer
          plan={activePlan}
          xray={standaloneXRay || activePlan?.existing_xray}
          onClose={() => setShowAnalyst(false)}
        />
      )}
    </div>
  );
};
