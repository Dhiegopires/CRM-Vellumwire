import React, { createContext, useContext, useState } from 'react';
import { AppUser } from '../types';

const SEED_USERS: AppUser[] = [
  { id: 'u1', nome: 'Dhiego M.',         email: 'admin@agency.com',            senha: 'admin123',   role: 'admin',  initials: 'DM' },
  { id: 'u2', nome: 'TechVision Corp',   email: 'contact@techvision.io',       senha: 'cliente123', role: 'client', clienteId: 'c1', initials: 'TV' },
  { id: 'u3', nome: 'Nordic Build',      email: 'info@nordicbuild.se',         senha: 'cliente123', role: 'client', clienteId: 'c2', initials: 'NB' },
  { id: 'u4', nome: 'Agro Premium',      email: 'diretoria@agropremium.com.br',senha: 'cliente123', role: 'client', clienteId: 'c3', initials: 'AP' },
  { id: 'u5', nome: 'HealthCare Sol.',   email: 'admin@healthcaresol.com',     senha: 'cliente123', role: 'client', clienteId: 'c4', initials: 'HC' },
  { id: 'u6', nome: 'Fintech Criativa',  email: 'ceo@fintechcriativa.com.br',  senha: 'cliente123', role: 'client', clienteId: 'c6', initials: 'FC' },
];

interface AuthCtx {
  user: AppUser | null;
  login: (email: string, senha: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(() => {
    try { const u = sessionStorage.getItem('crm_user'); return u ? JSON.parse(u) : null; }
    catch { return null; }
  });

  function login(email: string, senha: string): boolean {
    const found = SEED_USERS.find(u => u.email === email && u.senha === senha);
    if (!found) return false;
    sessionStorage.setItem('crm_user', JSON.stringify(found));
    setUser(found);
    return true;
  }

  function logout() {
    sessionStorage.removeItem('crm_user');
    sessionStorage.removeItem('ga4_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
