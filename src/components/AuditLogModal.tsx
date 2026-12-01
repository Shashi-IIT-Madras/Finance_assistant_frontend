import React from 'react';
import { X } from 'lucide-react';

interface AuditLogModalProps {
  logs: Array<Record<string, unknown>>;
  onClose: () => void;
}

export const AuditLogModal: React.FC<AuditLogModalProps> = ({ logs, onClose }) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <span className="badge badge-blue">Immutable JSONL Trail</span>
            <h3 style={{ margin: '6px 0 0' }}>SEBI-Style Recommendation Audit Logs</h3>
          </div>
          <button className="btn btn-secondary" onClick={onClose}>
            <X size={16} /> Close
          </button>
        </div>

        {logs.length === 0 ? (
          <p className="muted">No audit logs recorded yet. Generate an investment plan first.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {logs.map((log, i) => (
              <div key={String(log.audit_id || i)} className="card-subtle">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <strong>{String(log.audit_id)}</strong>
                  <span className="muted" style={{ fontSize: 12 }}>{String(log.timestamp)}</span>
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                  Plan: <code>{String(log.plan_id)}</code> · Model: <code>{String(log.model_version)}</code> ·
                  Risk Band: <strong>{String(log.risk_band)}</strong> ({String(log.risk_score_final)}/100) ·
                  Compliance: <strong>{log.compliance_passed ? 'PASS' : 'ADJUSTED'}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
