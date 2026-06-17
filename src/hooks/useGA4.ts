import { useState, useCallback, useRef } from 'react';

declare global { interface Window { google: any } }

export interface GA4Row {
  dimensionValues: { value: string }[];
  metricValues: { value: string }[];
}
export interface GA4Report { rows?: GA4Row[]; totals?: GA4Row[] }

export interface DemoDay { date: string; sessions: number; users: number; pageviews: number }

function seed(s: number) {
  let x = s;
  return () => { x = (x * 1664525 + 1013904223) & 0xffffffff; return (x >>> 0) / 0xffffffff; };
}

export function generateDemoTimeline(days: number, propertyId: string): DemoDay[] {
  const rng = seed(propertyId.split('').reduce((a, c) => a + c.charCodeAt(0), 0) || 42);
  const now = new Date();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (days - 1 - i));
    const dow = d.getDay();
    const isWeekend = dow === 0 || dow === 6;
    const base = isWeekend ? 140 : 290;
    const sessions = Math.max(50, Math.round(base + (rng() - 0.5) * 120));
    return {
      date: d.toISOString().slice(0, 10),
      sessions,
      users: Math.round(sessions * (0.72 + rng() * 0.1)),
      pageviews: Math.round(sessions * (2.1 + rng() * 0.8)),
    };
  });
}

export function generateDemoTotals(days: DemoDay[]) {
  return {
    sessions:    days.reduce((a, d) => a + d.sessions, 0),
    users:       days.reduce((a, d) => a + d.users, 0),
    pageviews:   days.reduce((a, d) => a + d.pageviews, 0),
    bounceRate:  0.38,
    avgDuration: 142,
    newUsers:    Math.round(days.reduce((a, d) => a + d.users, 0) * 0.61),
  };
}

export const DEMO_SOURCES = [
  { source: 'Organic Search', sessions: 1820, color: '#22C55E' },
  { source: 'Direct',         sessions: 940,  color: '#6366F1' },
  { source: 'Referral',       sessions: 430,  color: '#C4952A' },
  { source: 'Social',         sessions: 290,  color: '#A855F7' },
  { source: 'Paid Search',    sessions: 120,  color: '#3B82F6' },
];

export const DEMO_PAGES = [
  { path: '/',                         pageviews: 3210, sessions: 1820 },
  { path: '/blog',                     pageviews: 1890, sessions: 1240 },
  { path: '/blog/ai-enterprise-2026',  pageviews: 980,  sessions: 760  },
  { path: '/services',                 pageviews: 740,  sessions: 620  },
  { path: '/about',                    pageviews: 520,  sessions: 480  },
  { path: '/contact',                  pageviews: 310,  sessions: 290  },
];

export const DEMO_COUNTRIES = [
  { country: 'United States', sessions: 1240 },
  { country: 'United Kingdom', sessions: 430 },
  { country: 'Canada', sessions: 290 },
  { country: 'Germany', sessions: 210 },
  { country: 'Australia', sessions: 180 },
];

export const DEMO_DEVICES = [
  { device: 'Desktop', sessions: 1620, color: '#6366F1' },
  { device: 'Mobile',  sessions: 1240, color: '#C4952A' },
  { device: 'Tablet',  sessions: 220,  color: '#22C55E' },
];

export function useGA4() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem('ga4_token'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clientRef = useRef<any>(null);

  const connect = useCallback((oauthClientId: string) => {
    if (!window.google?.accounts?.oauth2) {
      setError('Google Identity Services not loaded yet. Try refreshing the page.');
      return;
    }
    clientRef.current = window.google.accounts.oauth2.initTokenClient({
      client_id: oauthClientId,
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
      callback: (resp: any) => {
        if (resp.error) { setError(`OAuth error: ${resp.error}`); return; }
        sessionStorage.setItem('ga4_token', resp.access_token);
        setToken(resp.access_token);
        setError(null);
      },
    });
    clientRef.current.requestAccessToken({ prompt: '' });
  }, []);

  const disconnect = useCallback(() => {
    sessionStorage.removeItem('ga4_token');
    setToken(null);
  }, []);

  const runReport = useCallback(async (propertyId: string, body: object): Promise<GA4Report> => {
    if (!token) throw new Error('Not connected');
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
        { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      );
      if (res.status === 401) {
        sessionStorage.removeItem('ga4_token');
        setToken(null);
        throw new Error('Session expired. Please reconnect Google Analytics.');
      }
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message ?? `API error ${res.status}`);
      }
      return res.json();
    } catch (e: any) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [token]);

  return { token, loading, error, connect, disconnect, runReport, setError };
}
