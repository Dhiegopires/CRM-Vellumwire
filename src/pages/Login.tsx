import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { Lock, Mail, Eye, EyeOff } from 'lucide-react';

const VW_LOGO = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 893.81 89.71" style={{ width: 120, fill: '#c6f135' }}>
    <polygon fill="currentColor" points="72.26 0 49.38 57.07 26.51 0 0 0 35.87 89.47 36.4 89.47 62.37 89.47 62.9 89.47 98.77 0 72.26 0"/>
    <path fill="currentColor" d="M143.74,0c-24.83,0-44.97,20.03-44.97,44.74s20.13,44.74,44.97,44.74c18.07,0,33.65-10.61,40.79-25.91h-29.18c-3.38,2.07-7.35,3.26-11.61,3.26-12.26,0-22.2-9.89-22.2-22.08s9.94-22.08,22.2-22.08c9.02,0,16.78,5.36,20.25,13.05h-26.42v17.97h50.23c.59-2.89.9-5.87.9-8.93,0-24.71-20.13-44.74-44.97-44.74Z"/>
    <rect fill="currentColor" x="206.95" y="0" width="26.79" height="89.71"/>
    <rect fill="currentColor" x="252.01" y="0" width="26.89" height="89.71"/>
    <path fill="currentColor" d="M323.91,67c3.45,0,6.46.06,11.29.06,8.77,0,15.61-9.89,15.61-22.08h.08V0h26.77v45.21h.04c0,24.71-13.56,44.74-38.27,44.74h-42.5V0h26.77l.2,67Z"/>
    <path fill="currentColor" d="M396.08,0v89.47h26.77v-49.8c0-4.91-.02-10.61-.02-16.99,4.15,0,4.75-.03,11.52-.03,12.2,0,12.08,9.89,12.08,22.08h.08v44.74h26.83v-49.8c0-4.57-.02-13.1-.02-16.96,3.97,0,6.28-.06,11.51-.06,12.2,0,12.08,9.89,12.08,22.08h.08v44.74h26.77v-44.74h.04c0-24.71-10.03-44.74-34.74-44.74h-92.99Z"/>
    <path fill="currentColor" d="M543.25,89.47V0h26.77v49.8c0,4.91-.02,10.61-.02,16.99,4.15,0,4.75.03,11.52.03,12.2,0,12.08-9.89,12.08-22.08h.08V0h26.83v49.8c0,4.57-.02,13.1-.02,16.96,3.97,0,6.28.06,11.51.06,12.2,0,12.08-9.89,12.08-22.08h.08V0h70.04v22.4h-43.26v22.34h.04c0,24.71-10.03,44.74-34.74,44.74h-92.99Z"/>
    <rect fill="currentColor" x="687.33" y="44.74" width="26.87" height="44.74"/>
    <path fill="currentColor" d="M758.82,14.67V0h-26.87v89.7h26.87v-44.74c0-12.2,23.42-22.38,35.62-22.38V0c-13.19,0-26.28,5.8-35.62,14.96Z"/>
    <path fill="currentColor" d="M848.85,0c-24.83,0-44.97,20.03-44.97,44.74s20.13,44.74,44.97,44.74c18.07,0,33.65-10.61,40.79-25.91h-29.18c-3.38,2.07-7.35,3.26-11.61,3.26-12.26,0-22.2-9.89-22.2-22.08s9.94-22.08,22.2-22.08c9.02,0,16.78,5.36,20.25,13.05h-26.42v17.97h50.23c.59-2.89.9-5.87.9-8.93,0-24.71-20.13-44.74-44.97-44.74Z"/>
  </svg>
);

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [email,   setEmail]   = useState('');
  const [senha,   setSenha]   = useState('');
  const [show,    setShow]    = useState(false);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const ok = login(email.trim(), senha);
    setLoading(false);
    if (ok) navigate('/dashboard', { replace: true });
    else setError('Email or password incorrect.');
  }

  return (
    <div style={{ minHeight: '100vh', width: '100%', background: '#0c0b09', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, boxSizing: 'border-box', position: 'relative', overflow: 'hidden' }}>
      {/* Grid lines decoration */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '20%', width: 1, background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ position: 'absolute', top: 0, bottom: 0, right: '20%', width: 1, background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: '35%', height: 1, background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, transform: 'translateX(-50%)', background: 'rgba(198,241,53,0.04)' }} />
        <div style={{ position: 'absolute', left: '50%', top: '-40%', transform: 'translateX(-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(198,241,53,0.04) 0%, transparent 70%)' }} />
      </div>

      <div style={{ width: '100%', maxWidth: 400, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ marginBottom: 40 }}>
          {VW_LOGO}
          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#4a4845', margin: '10px 0 0' }}>CRM Platform</p>
        </div>

        {/* Card */}
        <div style={{ background: '#141310', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
          {/* Accent top line */}
          <div style={{ height: 2, background: '#c6f135' }} />

          <div style={{ padding: 32 }}>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 22, color: '#ede9e2', margin: '0 0 4px', lineHeight: 1.2 }}>Sign in</h2>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4a4845', margin: '0 0 24px' }}>Agency or client credentials</p>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 18 }}>
                <label className="crm-label">Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#4a4845' }} />
                  <input
                    type="email" required autoFocus
                    value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="admin@agency.com"
                    className="crm-input"
                    style={{ paddingLeft: 32 }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: 26 }}>
                <label className="crm-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#4a4845' }} />
                  <input
                    type={show ? 'text' : 'password'} required
                    value={senha} onChange={e => setSenha(e.target.value)}
                    placeholder="••••••••"
                    className="crm-input"
                    style={{ paddingLeft: 32, paddingRight: 40 }}
                  />
                  <button type="button" onClick={() => setShow(s => !s)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4a4845', display: 'flex', alignItems: 'center' }}>
                    {show ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 4, padding: '10px 14px', marginBottom: 16, fontFamily: "'DM Mono', monospace", fontSize: 13, color: '#EF4444', letterSpacing: '0.04em' }}>
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="vw-btn-primary" style={{ width: '100%', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            {/* Demo credentials */}
            <div style={{ marginTop: 26, padding: 18, background: '#0c0b09', borderRadius: 4, border: '1px solid rgba(255,255,255,0.06)' }}>
              <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#4a4845', margin: '0 0 8px' }}>Demo credentials</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <Demo label="Admin"  email="admin@agency.com"       pass="admin123"   onFill={(e, p) => { setEmail(e); setSenha(p); }} />
                <Demo label="Client" email="contact@techvision.io"  pass="cliente123" onFill={(e, p) => { setEmail(e); setSenha(p); }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Demo({ label, email, pass, onFill }: { label: string; email: string; pass: string; onFill: (e: string, p: string) => void }) {
  return (
    <button type="button" onClick={() => onFill(email, pass)}
      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', background: 'transparent', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 2, cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'border-color 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(198,241,53,0.22)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}>
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#c6f135', background: 'rgba(198,241,53,0.08)', padding: '2px 7px', borderRadius: 2, minWidth: 44, textAlign: 'center' }}>{label}</span>
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: '#8a8680' }}>{email}</span>
    </button>
  );
}
