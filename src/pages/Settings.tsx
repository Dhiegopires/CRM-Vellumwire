import { useState } from 'react';
import { Save, Key, BarChart2, Info, CheckCircle, AlertTriangle } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { GASettings } from '../types';

function loadSettings(): GASettings {
  try { const s = localStorage.getItem('ga_settings'); return s ? JSON.parse(s) : { oauthClientId: '', demoMode: false }; }
  catch { return { oauthClientId: '', demoMode: false }; }
}

export default function Settings() {
  const { clients, updateClient } = useCRM();
  const [cfg, setCfg]       = useState<GASettings>(loadSettings);
  const [saved, setSaved]   = useState(false);

  function save() {
    localStorage.setItem('ga_settings', JSON.stringify(cfg));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 820 }} className="animate-fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24, color: '#E6E9F2', margin: 0, letterSpacing: '-0.03em' }}>Configurações</h1>
        <p style={{ fontSize: 13, color: '#4E566B', margin: '4px 0 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Google Analytics 4 integration & client GA properties</p>
      </div>

      {/* GA4 OAuth Config */}
      <Section title="Google Analytics 4 — OAuth Setup" icon={<Key size={16} />}>
        <InfoBox>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            To connect real GA4 data, create a project in <strong>Google Cloud Console</strong>, enable the <strong>Google Analytics Data API</strong>,
            and create an <strong>OAuth 2.0 Client ID</strong> (Web Application type).
            Add <code>http://localhost:5173</code> to Authorized JavaScript Origins.
          </p>
        </InfoBox>

        <div style={{ marginTop: 16 }}>
          <label className="crm-label">Google OAuth Client ID</label>
          <input
            className="crm-input"
            value={cfg.oauthClientId}
            onChange={e => setCfg(p => ({ ...p, oauthClientId: e.target.value }))}
            placeholder="123456789-abcdefghij.apps.googleusercontent.com"
          />
          <p style={{ fontSize: 11, color: '#4E566B', margin: '6px 0 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            Paste the Client ID from your Google Cloud OAuth 2.0 credentials.
          </p>
        </div>

        <div style={{ marginTop: 16 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <div
              onClick={() => setCfg(p => ({ ...p, demoMode: !p.demoMode }))}
              style={{
                width: 42, height: 24, borderRadius: 12, background: cfg.demoMode ? '#C4952A' : '#1A1E2E',
                position: 'relative', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0,
              }}>
              <div style={{
                position: 'absolute', top: 3, left: cfg.demoMode ? 21 : 3, width: 18, height: 18,
                borderRadius: '50%', background: '#E6E9F2', transition: 'left 0.2s',
              }} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#E6E9F2', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Demo Mode</span>
          </label>
          <p style={{ fontSize: 11, color: '#4E566B', margin: '6px 0 0 52px', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            Show realistic mock GA4 data — useful for client demos without real Analytics access.
          </p>
        </div>
      </Section>

      {/* GA4 Property IDs per client */}
      <Section title="GA4 Property IDs" icon={<BarChart2 size={16} />}>
        <InfoBox>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Find each client's GA4 Property ID in <strong>Google Analytics → Admin → Property Settings</strong>.
            It's a numeric ID like <code>123456789</code> (not the measurement ID UA-...).
          </p>
        </InfoBox>
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {clients.map(c => (
            <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: 12, alignItems: 'center', background: '#0D0F17', border: '1px solid #1A1E2E', borderRadius: 10, padding: '12px 16px' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#E6E9F2', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{c.nome}</div>
                <div style={{ fontSize: 11, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: 1 }}>{c.website}</div>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  className="crm-input"
                  value={c.ga4PropertyId ?? ''}
                  onChange={e => updateClient(c.id, { ga4PropertyId: e.target.value })}
                  placeholder="Property ID"
                  style={{ fontSize: 12, fontFamily: '"JetBrains Mono", monospace' }}
                />
                {c.ga4PropertyId && (
                  <CheckCircle size={12} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#22C55E' }} />
                )}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Save */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
        <button onClick={save}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 22px', background: '#C4952A', border: 'none', borderRadius: 9, color: '#0D0F17', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'background 0.12s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#E8B84B'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#C4952A'; }}>
          <Save size={14} /> Save Settings
        </button>
        {saved && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#22C55E', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            <CheckCircle size={14} /> Saved!
          </span>
        )}
      </div>

      {/* Warning for no Client ID */}
      {!cfg.oauthClientId && !cfg.demoMode && (
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginTop: 20, background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, padding: '12px 16px' }}>
          <AlertTriangle size={16} style={{ color: '#F59E0B', flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: 12.5, color: '#8B93AA', margin: 0, fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.6 }}>
            No OAuth Client ID configured. Enable <strong style={{ color: '#F59E0B' }}>Demo Mode</strong> to preview analytics with mock data, or add your Google OAuth Client ID to connect real GA4 data.
          </p>
        </div>
      )}
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 12, padding: 22, marginBottom: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 14, borderBottom: '1px solid #1A1E2E' }}>
        <span style={{ color: '#C4952A' }}>{icon}</span>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#E6E9F2', margin: 0 }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

function InfoBox({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 10, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 9, padding: '12px 14px' }}>
      <Info size={14} style={{ color: '#6366F1', flexShrink: 0, marginTop: 1 }} />
      <div style={{ fontSize: 12.5, color: '#8B93AA', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>{children}</div>
    </div>
  );
}
