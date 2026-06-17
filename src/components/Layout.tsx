import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BarChart2, FileText, CheckSquare, Users, Settings, Globe, LogOut } from 'lucide-react';
import { useAuth } from '../store/AuthContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState<string | null>(null);

  const NAV_ADMIN = [
    { path: '/dashboard',   label: 'Dashboard',  Icon: LayoutDashboard },
    { path: '/analytics',   label: 'Analytics',  Icon: BarChart2 },
    { path: '/conteudo',    label: 'Content',     Icon: FileText },
    { path: '/clientes',    label: 'Clients',     Icon: Users },
    { path: '/tarefas',     label: 'Tasks',       Icon: CheckSquare },
    { path: '/configuracoes', label: 'Settings',  Icon: Settings },
  ];

  const NAV_CLIENT = [
    { path: '/dashboard',   label: 'Dashboard',  Icon: LayoutDashboard },
    { path: '/analytics',   label: 'Analytics',  Icon: BarChart2 },
    { path: '/conteudo',    label: 'Content',     Icon: FileText },
    { path: '/tarefas',     label: 'Tasks',       Icon: CheckSquare },
  ];

  const NAV = user?.role === 'admin' ? NAV_ADMIN : NAV_CLIENT;

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', background: '#080A0F' }}>
      <aside style={{ width: 236, minWidth: 236, display: 'flex', flexDirection: 'column', background: '#0D0F17', borderRight: '1px solid #1A1E2E' }}>
        {/* Logo */}
        <div style={{ padding: '22px 18px 18px', borderBottom: '1px solid #1A1E2E' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: 'linear-gradient(135deg, #B8851A 0%, #E8B84B 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 12px rgba(196,149,42,0.3)' }}>
              <Globe size={17} color="#0D0F17" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 17, color: '#E6E9F2', letterSpacing: '-0.03em', lineHeight: 1.1 }}>Agency CRM</div>
              <div style={{ fontSize: 9.5, color: '#4E566B', fontWeight: 600, letterSpacing: '0.1em', marginTop: 2, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>ANALYTICS & CONTENT</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV.map(({ path, label, Icon }) => (
            <NavLink key={path} to={path}
              onMouseEnter={() => setHovered(path)}
              onMouseLeave={() => setHovered(null)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 9,
                padding: '8px 11px', borderRadius: 8, textDecoration: 'none',
                fontSize: 13.5, fontWeight: isActive ? 600 : 400,
                color: isActive ? '#E8B84B' : hovered === path ? '#8B93AA' : '#4E566B',
                background: isActive ? 'rgba(196,149,42,0.08)' : hovered === path ? 'rgba(255,255,255,0.03)' : 'transparent',
                borderLeft: isActive ? '2px solid #C4952A' : '2px solid transparent',
                transition: 'all 0.12s',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
              })}>
              {({ isActive }) => (
                <>
                  <Icon size={16} strokeWidth={isActive ? 2.5 : 1.8}
                    style={{ color: isActive ? '#C4952A' : hovered === path ? '#8B93AA' : '#4E566B', flexShrink: 0 }} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div style={{ borderTop: '1px solid #1A1E2E', padding: '10px 10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px' }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #1F2435, #252A3D)', border: '2px solid #1A1E2E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#C4952A', fontFamily: 'Syne, sans-serif', flexShrink: 0 }}>
              {user?.initials ?? '??'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#E6E9F2', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.nome}</div>
              <div style={{ fontSize: 11, color: '#4E566B', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: 1, textTransform: 'capitalize' }}>{user?.role}</div>
            </div>
            <button onClick={handleLogout} title="Sign out"
              style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', borderRadius: 6, cursor: 'pointer', color: '#4E566B', transition: 'all 0.12s', flexShrink: 0 }}
              onMouseEnter={e => { e.currentTarget.style.background = '#1F2435'; e.currentTarget.style.color = '#EF4444'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4E566B'; }}>
              <LogOut size={13} />
            </button>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, overflow: 'auto', minWidth: 0, background: '#080A0F' }}>
        {children}
      </main>
    </div>
  );
}
