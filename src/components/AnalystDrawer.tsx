import React, { useState } from 'react';
import { Sparkles, Send, X } from 'lucide-react';
import { api } from '../services/api';
import { InvestmentPlanResponse, PortfolioXRayResult } from '../types/finance';

interface AnalystDrawerProps {
  plan: InvestmentPlanResponse | null;
  xray: PortfolioXRayResult | null | undefined;
  onClose: () => void;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
  model?: string;
}

const QUICK_PROMPTS = [
  'How do I reduce my stock overlap?',
  'How much fee & tax do I save switching to Direct?',
  'How can I boost my goal success probability?',
];

export const AnalystDrawer: React.FC<AnalystDrawerProps> = ({ plan, xray, onClose }) => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      role: 'assistant',
      text:
        'Ask me anything about your Portfolio X-Ray overlap, Regular-to-Direct fee drag, LTCG tax-harvesting headroom, or Monte Carlo goal probabilities. All answers are grounded in your computed analytics.',
    },
  ]);

  const ask = async (q: string) => {
    const clean = q.trim();
    if (!clean || loading) return;
    setTurns((prev) => [...prev, { role: 'user', text: clean }]);
    setQuestion('');
    setLoading(true);
    try {
      const res = await api.askAnalyst({
        question: clean,
        plan_id: plan?.plan_id,
        plan_context: plan,
        xray_context: xray || plan?.existing_xray || null,
      });
      setTurns((prev) => [
        ...prev,
        { role: 'assistant', text: res.answer, model: res.model_used },
      ]);
    } catch (err) {
      setTurns((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach AI Analyst.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <span className="badge badge-green">Gemini Grounded Co-Pilot</span>
            <h3 style={{ margin: '6px 0 0', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} color="#10b981" /> AI Portfolio Analytics Assistant
            </h3>
          </div>
          <button className="btn btn-secondary" onClick={onClose}>
            <X size={16} /> Close
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp}
              className="btn btn-secondary"
              style={{ fontSize: 12, padding: '6px 10px' }}
              onClick={() => ask(qp)}
              disabled={loading}
            >
              {qp}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340, overflowY: 'auto', marginBottom: 14 }}>
          {turns.map((t, i) => (
            <div
              key={i}
              className="card-subtle"
              style={{
                borderColor: t.role === 'user' ? '#38bdf8' : '#1e293b',
                background: t.role === 'user' ? 'rgba(56, 189, 248, 0.08)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                <strong>{t.role === 'user' ? 'You' : 'ArthaPilot Analyst'}</strong>
                {t.model && <span className="muted">{t.model}</span>}
              </div>
              <div style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.55 }}>{t.text}</div>
            </div>
          ))}
          {loading && <div className="muted">Analyzing your portfolio JSON...</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about your overlap, fee drag, tax harvesting, or goal odds..."
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !question.trim()}>
            <Send size={15} /> Ask
          </button>
        </form>
      </div>
    </div>
  );
};
