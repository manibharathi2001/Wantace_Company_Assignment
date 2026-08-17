import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  clearStoredToken,
  fetchAdminConfig,
  fetchAdminLeads,
  getStoredToken,
  updateAdminConfig,
} from '../api/client';

function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function ConfigEditor({ config, onSave, saving }) {
  const [draft, setDraft] = useState(config);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  function updateQuestion(index, field, value) {
    setDraft((prev) => {
      const questions = [...prev.questions];
      questions[index] = { ...questions[index], [field]: value };
      return { ...prev, questions };
    });
  }

  function updateOption(qIndex, oIndex, field, value) {
    setDraft((prev) => {
      const questions = [...prev.questions];
      const options = [...(questions[qIndex].options || [])];
      const parsed =
        field === 'rate_per_sqft' || field === 'tear_off_rate' || field === 'multiplier'
          ? parseFloat(value) || 0
          : value;
      options[oIndex] = { ...options[oIndex], [field]: parsed };
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  }

  function updateModifier(field, value) {
    setDraft((prev) => ({
      ...prev,
      modifiers: { ...prev.modifiers, [field]: parseFloat(value) || 0 },
    }));
  }

  async function handleSave() {
    setMessage(null);
    try {
      await onSave({
        companyName: draft.companyName,
        location: draft.location,
        questions: draft.questions,
        modifiers: draft.modifiers,
      });
      setMessage({ type: 'success', text: 'Configuration saved. A new version is now active.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="config-editor">
      {message && (
        <div className={`alert alert-${message.type === 'error' ? 'error' : 'info'}`}>{message.text}</div>
      )}

      <p className="subtitle">
        Version {draft.version} · Changes create a new version so existing leads stay accurate.
      </p>

      <div className="field">
        <label>Company name</label>
        <input
          value={draft.companyName}
          onChange={(e) => setDraft((p) => ({ ...p, companyName: e.target.value }))}
        />
      </div>
      <div className="field">
        <label>Location</label>
        <input
          value={draft.location}
          onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
        />
      </div>

      <h3>Questions</h3>
      {draft.questions.map((q, qi) => (
        <div key={q.key} className={`question-block${q.active ? '' : ' inactive'}`}>
          <div className="question-header">
            <strong>{q.key}</strong>
            <label style={{ fontWeight: 500, fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={q.active}
                onChange={(e) => updateQuestion(qi, 'active', e.target.checked)}
                style={{ marginRight: '0.4rem' }}
              />
              Active
            </label>
          </div>
          <div className="field">
            <label>Label</label>
            <input value={q.label} onChange={(e) => updateQuestion(qi, 'label', e.target.value)} />
          </div>
          {q.type === 'number' && (
            <div className="modifiers-grid">
              <div className="field">
                <label>Min</label>
                <input
                  type="number"
                  value={q.min ?? ''}
                  onChange={(e) => updateQuestion(qi, 'min', parseFloat(e.target.value))}
                />
              </div>
              <div className="field">
                <label>Max</label>
                <input
                  type="number"
                  value={q.max ?? ''}
                  onChange={(e) => updateQuestion(qi, 'max', parseFloat(e.target.value))}
                />
              </div>
            </div>
          )}
          {q.type === 'select' && q.options && (
            <>
              <p style={{ fontWeight: 600, fontSize: '0.9rem', margin: '0.5rem 0' }}>Options</p>
              {q.options.map((opt, oi) => (
                <div key={opt.value} className="option-row">
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>Label</label>
                    <input
                      value={opt.label}
                      onChange={(e) => updateOption(qi, oi, 'label', e.target.value)}
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>
                      {opt.rate_per_sqft !== undefined
                        ? 'Rate / sq ft'
                        : opt.tear_off_rate !== undefined
                          ? 'Tear-off rate'
                          : 'Multiplier'}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={
                        opt.rate_per_sqft ?? opt.tear_off_rate ?? opt.multiplier ?? ''
                      }
                      onChange={(e) =>
                        updateOption(
                          qi,
                          oi,
                          opt.rate_per_sqft !== undefined
                            ? 'rate_per_sqft'
                            : opt.tear_off_rate !== undefined
                              ? 'tear_off_rate'
                              : 'multiplier',
                          e.target.value
                        )
                      }
                    />
                  </div>
                  <span style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>{opt.value}</span>
                </div>
              ))}
            </>
          )}
        </div>
      ))}

      <h3>Modifiers</h3>
      <div className="modifiers-grid">
        <div className="field">
          <label>Waste factor</label>
          <input
            type="number"
            step="0.01"
            value={draft.modifiers.waste_factor}
            onChange={(e) => updateModifier('waste_factor', e.target.value)}
          />
        </div>
        <div className="field">
          <label>Permit flat fee ($)</label>
          <input
            type="number"
            step="1"
            value={draft.modifiers.permit_flat_fee}
            onChange={(e) => updateModifier('permit_flat_fee', e.target.value)}
          />
        </div>
        <div className="field">
          <label>Range spread (%)</label>
          <input
            type="number"
            step="1"
            value={draft.modifiers.range_spread_pct}
            onChange={(e) => updateModifier('range_spread_pct', e.target.value)}
          />
        </div>
      </div>

      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save configuration'}
        </button>
      </div>
    </div>
  );
}

export default function AdminPanelPage() {
  const navigate = useNavigate();
  const token = getStoredToken();
  const [tab, setTab] = useState('config');
  const [config, setConfig] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
      return;
    }

    Promise.all([fetchAdminConfig(token), fetchAdminLeads(token)])
      .then(([cfg, leadList]) => {
        setConfig(cfg);
        setLeads(leadList);
      })
      .catch((err) => {
        if (err.status === 401) {
          clearStoredToken();
          navigate('/admin/login');
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [token, navigate]);

  function handleLogout() {
    clearStoredToken();
    navigate('/admin/login');
  }

  async function handleSaveConfig(payload) {
    setSaving(true);
    try {
      const updated = await updateAdminConfig(token, payload);
      setConfig(updated);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="container-wide">
        <div className="card loading-state">Loading owner panel…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-wide">
        <div className="card">
          <div className="alert alert-error">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-wide">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2>Owner panel</h2>
            <p className="subtitle" style={{ margin: 0 }}>
              {config?.companyName} · {config?.location}
            </p>
          </div>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Sign out
          </button>
        </div>

        <div className="admin-tabs">
          <button type="button" className={tab === 'config' ? 'active' : ''} onClick={() => setTab('config')}>
            Configuration
          </button>
          <button type="button" className={tab === 'leads' ? 'active' : ''} onClick={() => setTab('leads')}>
            Leads ({leads.length})
          </button>
        </div>

        {tab === 'config' && config && (
          <ConfigEditor config={config} onSave={handleSaveConfig} saving={saving} />
        )}

        {tab === 'leads' && (
          <div className="admin-leads">
            {leads.length === 0 ? (
              <div className="empty-state">No leads captured yet.</div>
            ) : (
              <div className="leads-table-wrap">
                <table className="leads-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Contact</th>
                      <th>Estimate</th>
                      <th>Config v</th>
                      <th>Answers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.id}>
                        <td>{formatDate(lead.createdAt)}</td>
                        <td>
                          <div>{lead.name}</div>
                          <div className="lead-detail">{lead.phone}</div>
                          <div className="lead-detail">{lead.email}</div>
                        </td>
                        <td>
                          {formatCurrency(lead.estimateLow)} – {formatCurrency(lead.estimateHigh)}
                        </td>
                        <td>v{lead.configVersion}</td>
                        <td className="lead-detail">
                          {Object.entries(lead.answers || {}).map(([k, v]) => (
                            <div key={k}>
                              {k}: {String(v)}
                            </div>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
