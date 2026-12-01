import React, { useState } from 'react';
import { ShieldCheck, Cpu, PieChart, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { loginWithName } = useAuth();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to continue.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await loginWithName(name.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start session');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-grid">
        <div>
          <div className="brand" style={{ marginBottom: 18 }}>
            <div className="brand-badge">AP</div>
            <div>
              <h1 style={{ margin: 0, fontSize: 28 }}>ArthaPilot AI</h1>
              <span className="muted">India-First Wealth &amp; Portfolio Intelligence</span>
            </div>
          </div>

          <h2 style={{ fontSize: 34, lineHeight: 1.18, margin: '0 0 14px' }}>
            Institutional-grade stock &amp; mutual fund planning, grounded in deterministic math.
          </h2>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
            Combine Goal-Based Investing, Risk-Parity optimization, 4,000-path Monte Carlo stress
            testing, and CAMS/KFintech CAS overlap X-Ray — engineered with SEBI-ready auditability.
          </p>

          <div className="grid-2">
            <div className="card-subtle">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 6 }}>
                <Cpu size={16} color="#10b981" /> Deterministic Quant Core
              </div>
              <div className="muted">Zero LLM arithmetic hallucinations. Pure NumPy Risk-Parity &amp; Monte Carlo.</div>
            </div>
            <div className="card-subtle">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 6 }}>
                <PieChart size={16} color="#38bdf8" /> Look-Through Overlap X-Ray
              </div>
              <div className="muted">Detects hidden stock duplication across Direct &amp; Regular mutual funds.</div>
            </div>
            <div className="card-subtle">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 6 }}>
                <ShieldCheck size={16} color="#10b981" /> Suitability &amp; Triage Gate
              </div>
              <div className="muted">Enforces 6-month emergency reserves &amp; debt payoff before equity risk.</div>
            </div>
            <div className="card-subtle">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 6 }}>
                <Lock size={16} color="#f59e0b" /> Local-First &amp; Audited
              </div>
              <div className="muted">Browser localStorage + immutable server audit trail per user workspace.</div>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 28 }}>
          <div style={{ marginBottom: 18 }}>
            <span className="badge badge-green">Instant Workspace Access</span>
            <h3 style={{ margin: '10px 0 6px', fontSize: 22 }}>Enter Your Name</h3>
            <p className="muted" style={{ margin: 0 }}>
              No email or password required. Your financial profile, goals, and saved plans are
              automatically stored under your name.
            </p>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label className="field">
              Your Name
              <input
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Starting workspace...' : 'Continue to ArthaPilot'}
              <ArrowRight size={16} />
            </button>
          </form>

          <p className="muted" style={{ fontSize: 11, marginTop: 18, lineHeight: 1.5 }}>
            By continuing, you acknowledge ArthaPilot generates model-portfolio simulations for
            planning and educational evaluation. Always verify SEBI RIA applicability before
            commercial deployment.
          </p>
        </div>
      </div>
    </div>
  );
};
