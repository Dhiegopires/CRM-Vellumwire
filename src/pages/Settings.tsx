import { useState } from 'react';
import { Save, Key, BarChart2, Info, CheckCircle, AlertTriangle } from 'lucide-react';
import { useCRM } from '../store/CRMContext';
import { GASettings } from '../types';

const CARD  = '#141310';
const INNER = '#1c1a17';
const BDR   = 'rgba(255,255,255,0.06)';
const TXT   = '#ede9e2';
const TXT2  = '#8a8680';
const MUTED = '#4a4845';
const LIME  = '#c6f135';

function loadSettings(): GASettings {
  try { const s = localStorage.getItem('ga_settings'); return s ? JSON.parse(s) : { oauthClientId: '', demoMode: false }; }
  catch { return { oauthClientId: '', demoMode: false }; }
}

export default function Settings() {
  const { clients, updateClient } = useCRM();
  const [cfg, setCfg]     = useState<GASettings>(loadSettings);
  const [saved, setSaved] = useState(false);

  function save() {
    localStorage.setItem('ga_settings', JSON.stringify(cfg));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 820 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontWeight: 400, fontSize: 28, color: TXT, margin: 0, letterSpacing: '-0.01em' }}>Settings</h1>
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, margin: '6px 0 0' }}>Google Analytics 4 integration &amp; client GA properties</p>
      </div>

      {/* GA4 OAuth Config */}
      <Section title="Google Analytics 4 — OAuth Setup" icon={<Key size={14} />}>
        <InfoBox>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            To connect real GA4 data, create a project in <strong style={{ color: TXT }}>Google Cloud Console</strong>, enable the <strong style={{ color: TXT }}>Google Analytics Data API</strong>,
            and create an <strong style={{ color: TXT }}>OAuth 2.0 Client ID</strong> (Web Application type).
            Add <code style={{ fontFamily: "'DM Mono', monospace", background: INNER, padding: '1px 5px', borderRadius: 2 }}>http://localhost:5173</code> to Authorized JavaScript Origins.
          </p>
        </InfoBox>

        <div style={{ marginTop: 20 }}>
          <label className="crm-label">Google OAuth Client ID</label>
          <input
            className="crm-input"
            value={cfg.oauthClientId}
            onChange={e => setCfg(p => ({ ...p, oauthClientId: e.target.value }))}
            placeholder="123456789-abcdefghij.apps.googleusercontent.com"
            style={{ fontFamily: "'DM Mono', monospace", fontSize: 14 }}
          />
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, margin: '6px 0 0', letterSpacing: '0.06em' }}>
            Paste the Client ID from your Google Cloud OAuth 2.0 credentials.
          </p>
        </div>

        <div style={{ marginTop: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => setCfg(p => ({ ...p, demoMode: !p.demoMode }))}>
            <div style={{ width: 40, height: 22, borderRadius: 999, background: cfg.demoMode ? LIME : INNER, border: `1px solid ${cfg.demoMode ? LIME : BDR}`, position: 'relative', cursor: 'pointer', transition: 'background 0.2s, border-color 0.2s', flexShrink: 0 }}>
              <div style={{ position: 'absolute', top: 2, left: cfg.demoMode ? 19 : 2, width: 16, height: 16, borderRadius: '50%', background: cfg.demoMode ? '#0c0b09' : TXT2, transition: 'left 0.2s' }} />
            </div>
            <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 600, color: TXT }}>Demo Mode</span>
          </div>
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, margin: '6px 0 0 52px', letterSpacing: '0.06em' }}>
            Show realistic mock GA4 data — useful for client demos without real Analytics access.
          </p>
        </div>
      </Section>

      {/* GA4 Property IDs per client */}
      <Section title="GA4 Property IDs" icon={<BarChart2 size={14} />}>
        <InfoBox>
          <p style={{ margin: 0, lineHeight: 1.7 }}>
            Find each client's GA4 Property ID in <strong style={{ color: TXT }}>Google Analytics → Admin → Property Settings</strong>.
            It's a numeric ID like <code style={{ fontFamily: "'DM Mono', monospace", background: INNER, padding: '1px 5px', borderRadius: 2 }}>123456789</code> (not the measurement ID UA-...).
          </p>
        </InfoBox>
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {clients.map(c => (
            <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: 14, alignItems: 'center', background: INNER, border: `1px solid ${BDR}`, borderRadius: 4, padding: '16px 18px' }}>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 500, color: TXT }}>{c.nome}</div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: MUTED, marginTop: 2 }}>{c.website}</div>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  className="crm-input"
                  value={c.ga4PropertyId ?? ''}
                  onChange={e => updateClient(c.id, { ga4PropertyId: e.target.value })}
                  placeholder="Property ID"
                  style={{ fontSize: 14, fontFamily: "'DM Mono', monospace" }}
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
        <button onClick={save} className="vw-btn-primary">
          <Save size={13} /> Save Settings
        </button>
        {saved && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: "'DM Mono', monospace", fontSize: 13, color: '#22C55E', letterSpacing: '0.06em' }}>
            <CheckCircle size={13} /> Saved!
          </span>
        )}
      </div>

      {!cfg.oauthClientId && !cfg.demoMode && (
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginTop: 20, background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 4, padding: '12px 16px' }}>
          <AlertTriangle size={14} style={{ color: '#F59E0B', flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, margin: 0, lineHeight: 1.7, letterSpacing: '0.04em' }}>
            No OAuth Client ID configured. Enable <strong style={{ color: '#F59E0B' }}>Demo Mode</strong> to preview analytics with mock data, or add your Google OAuth Client ID to connect real GA4 data.
          </p>
        </div>
      )}
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ background: CARD, border: `1px solid ${BDR}`, borderRadius: 4, padding: 24, marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 16, borderBottom: `1px solid ${BDR}` }}>
        <span style={{ color: LIME }}>{icon}</span>
        <h3 style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 12, color: TXT2, margin: 0, letterSpacing: '0.14em', textTransform: 'uppercase' }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

function InfoBox({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 12, background: 'rgba(198,241,53,0.04)', border: '1px solid rgba(198,241,53,0.12)', borderRadius: 4, padding: '16px 18px' }}>
      <Info size={13} style={{ color: LIME, flexShrink: 0, marginTop: 1 }} />
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: TXT2, letterSpacing: '0.04em', lineHeight: 1.7 }}>{children}</div>
    </div>
  );
}
