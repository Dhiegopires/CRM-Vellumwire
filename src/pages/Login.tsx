import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { Globe, Lock, Mail, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [email,    setEmail]    = useState('');
  const [senha,    setSenha]    = useState('');
  const [show,     setShow]     = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const ok = login(email.trim(), senha);
    setLoading(false);
    if (ok) navigate('/dashboard', { replace: true });
    else setError('Email ou senha incorretos.');
  }

  return (
    <div style={{ minHeight: '100vh', width: '100%', background: '#080A0F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, boxSizing: 'border-box' }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(196,149,42,0.06) 0%, transparent 70%)' }} />
      </div>

      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg, #B8851A 0%, #E8B84B 100%)', marginBottom: 16, boxShadow: '0 8px 24px rgba(196,149,42,0.25)' }}>
            <Globe size={24} color="#0D0F17" strokeWidth={2.5} />
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 26, color: '#E6E9F2', margin: '0 0 6px', letterSpacing: '-0.03em' }}>Agency CRM</h1>
          <p style={{ fontSize: 13, color: '#4E566B', margin: 0, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Analytics & Content Platform</p>
        </div>

        {/* Card */}
        <div style={{ background: '#131620', border: '1px solid #1A1E2E', borderRadius: 16, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.4)' }}>
          <div style={{ height: 2, background: 'linear-gradient(90deg, #C4952A 0%, #E8B84B 50%, #C4952A 100%)' }} />
          <div style={{ padding: 32 }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: '#E6E9F2', margin: '0 0 6px' }}>Sign in</h2>
            <p style={{ fontSize: 12.5, color: '#4E566B', margin: '0 0 24px', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Use your agency or client credentials</p>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 10.5, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4E566B' }} />
                  <input
                    type="email" required autoFocus
                    value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="admin@agency.com"
                    className="crm-input"
                    style={{ paddingLeft: 36 }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: 22 }}>
                <label style={{ display: 'block', fontSize: 10.5, fontWeight: 700, color: '#4E566B', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4E566B' }} />
                  <input
                    type={show ? 'text' : 'password'} required
                    value={senha} onChange={e => setSenha(e.target.value)}
                    placeholder="••••••••"
                    className="crm-input"
                    style={{ paddingLeft: 36, paddingRight: 40 }}
                  />
                  <button type="button" onClick={() => setShow(s => !s)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4E566B', display: 'flex', alignItems: 'center' }}>
                    {show ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#EF4444', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '11px', background: loading ? '#8B6A1A' : '#C4952A', border: 'none', borderRadius: 10, color: '#0D0F17', fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: '"Plus Jakarta Sans", sans-serif', transition: 'background 0.12s' }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#E8B84B'; }}
                onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#C4952A'; }}>
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            {/* Demo hint */}
            <div style={{ marginTop: 24, padding: '14px', background: '#0D0F17', borderRadius: 10, border: '1px solid #1A1E2E' }}>
              <p style={{ fontSize: 11, color: '#4E566B', margin: '0 0 8px', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Demo credentials</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <Demo label="Admin" email="admin@agency.com" pass="admin123" onFill={(e, p) => { setEmail(e); setSenha(p); }} />
                <Demo label="Client" email="contact@techvision.io" pass="cliente123" onFill={(e, p) => { setEmail(e); setSenha(p); }} />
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
      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'transparent', border: '1px solid #1A1E2E', borderRadius: 7, cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'border-color 0.12s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = '#C4952A'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = '#1A1E2E'; }}>
      <span style={{ fontSize: 10, fontWeight: 700, color: '#C4952A', background: 'rgba(196,149,42,0.1)', padding: '2px 7px', borderRadius: 4, fontFamily: '"Plus Jakarta Sans", sans-serif', minWidth: 44, textAlign: 'center' }}>{label}</span>
      <span style={{ fontSize: 11, color: '#8B93AA', fontFamily: '"JetBrains Mono", monospace' }}>{email}</span>
    </button>
  );
}
