import React, { createContext, useContext, useState, useCallback } from 'react';
import { Client, Article, Task } from '../types';

function uid() { return Math.random().toString(36).slice(2, 11); }
function load<T>(key: string, fb: T): T {
  try { const r = localStorage.getItem(key); return r ? (JSON.parse(r) as T) : fb; } catch { return fb; }
}
function save<T>(key: string, v: T) { localStorage.setItem(key, JSON.stringify(v)); }

const SEED_CLIENTS: Client[] = [
  { id: 'c1', nome: 'TechVision Corp',      website: 'https://techvision.io',          email: 'contact@techvision.io',          status: 'ativo',   dataCadastro: '2024-01-15', responsavel: 'Dhiego M.', pais: 'USA',     idioma: 'en', ga4PropertyId: '' },
  { id: 'c2', nome: 'Nordic Build Group',   website: 'https://nordicbuild.se',         email: 'info@nordicbuild.se',             status: 'ativo',   dataCadastro: '2024-02-03', responsavel: 'Dhiego M.', pais: 'Sweden',  idioma: 'sv' },
  { id: 'c3', nome: 'Agro Premium LTDA',    website: 'https://agropremium.com.br',     email: 'diretoria@agropremium.com.br',    status: 'ativo',   dataCadastro: '2024-03-20', responsavel: 'Dhiego M.', pais: 'Brazil',  idioma: 'pt' },
  { id: 'c4', nome: 'HealthCare Solutions', website: 'https://healthcaresol.com',      email: 'admin@healthcaresol.com',         status: 'ativo',   dataCadastro: '2024-01-08', responsavel: 'Dhiego M.', pais: 'USA',     idioma: 'en' },
  { id: 'c5', nome: 'Retail Express EU',    website: 'https://retailexpresseu.com',    email: 'ops@retailexpresseu.com',         status: 'inativo', dataCadastro: '2023-11-20', responsavel: 'Dhiego M.', pais: 'Germany', idioma: 'de' },
  { id: 'c6', nome: 'Fintech Criativa',     website: 'https://fintechcriativa.com.br', email: 'ceo@fintechcriativa.com.br',      status: 'ativo',   dataCadastro: '2024-04-01', responsavel: 'Dhiego M.', pais: 'Brazil',  idioma: 'pt' },
];

const SEED_ARTICLES: Article[] = [
  {
    id: 'a1', titulo: 'How AI is Transforming Enterprise Software in 2026', clienteId: 'c1',
    slug: 'ai-transforming-enterprise-software-2026',
    metaTitulo: 'AI in Enterprise Software 2026 | TechVision Corp',
    metaDescricao: 'Discover how artificial intelligence is revolutionizing enterprise software. From automation to predictive analytics, explore the trends shaping 2026.',
    palavrasChave: ['AI', 'enterprise software', 'machine learning', 'automation'],
    status: 'publicado', dataPublicacao: '2026-06-01', responsavel: 'Dhiego M.', dataCriacao: '2026-05-25',
    corpo: 'Artificial intelligence is no longer a buzzword — it\'s the backbone of modern enterprise software...',
  },
  {
    id: 'a2', titulo: 'Sustainable Construction Practices in Scandinavia', clienteId: 'c2',
    slug: 'sustainable-construction-scandinavia-2026',
    metaTitulo: 'Sustainable Building in Scandinavia | Nordic Build Group',
    metaDescricao: 'Explore how Nordic Build Group is leading the way in eco-friendly construction with carbon-neutral materials and innovative green building techniques.',
    palavrasChave: ['sustainable construction', 'green building', 'Scandinavia', 'eco-friendly'],
    status: 'aprovado', responsavel: 'Dhiego M.', dataCriacao: '2026-06-08',
  },
  {
    id: 'a3', titulo: '5 Técnicas Para Aumentar a Produtividade na Colheita', clienteId: 'c3',
    slug: '5-tecnicas-produtividade-colheita-2026',
    metaTitulo: '5 Técnicas de Produtividade na Colheita | Agro Premium',
    metaDescricao: 'Conheça as melhores técnicas para aumentar a produtividade na safra 2026. Dicas práticas de especialistas do agronegócio brasileiro.',
    palavrasChave: ['agronegócio', 'colheita', 'produtividade', 'safra 2026'],
    status: 'publicado', dataPublicacao: '2026-05-20', responsavel: 'Dhiego M.', dataCriacao: '2026-05-15',
    corpo: 'A safra 2026 promete resultados históricos para o agronegócio brasileiro...',
  },
  {
    id: 'a4', titulo: 'Top 10 Telehealth Benefits for Small Clinics', clienteId: 'c4',
    slug: 'telehealth-benefits-small-clinics',
    metaTitulo: 'Telehealth for Small Clinics: 10 Key Benefits | HealthCare Solutions',
    metaDescricao: 'Small clinics adopting telehealth see dramatic improvements in patient satisfaction and revenue. Here are 10 benefits backed by real data.',
    palavrasChave: ['telehealth', 'small clinics', 'healthcare technology', 'remote care'],
    status: 'revisao', responsavel: 'Dhiego M.', dataCriacao: '2026-06-10',
  },
  {
    id: 'a5', titulo: 'Q2 2026 Financial Results & Growth Outlook', clienteId: 'c6',
    slug: 'q2-2026-financial-results',
    metaTitulo: 'Q2 2026 Financial Report | Fintech Criativa',
    metaDescricao: 'Fintech Criativa reports record Q2 2026 results with 48% YoY growth. Read our full financial breakdown and vision for H2 2026.',
    palavrasChave: ['fintech', 'Q2 2026', 'financial results', 'growth'],
    status: 'rascunho', responsavel: 'Dhiego M.', dataCriacao: '2026-06-13',
  },
  {
    id: 'a6', titulo: 'The Future of E-Commerce in Europe: 2026 Trends', clienteId: 'c5',
    slug: 'future-ecommerce-europe-2026',
    metaTitulo: 'E-Commerce Europe 2026: Key Trends | Retail Express EU',
    metaDescricao: 'European e-commerce is growing at 12% annually. Discover the top trends — from social commerce to sustainability — driving growth in 2026.',
    palavrasChave: ['e-commerce', 'Europe', 'online retail trends', 'social commerce'],
    status: 'agendado', dataPublicacao: '2026-06-25', responsavel: 'Dhiego M.', dataCriacao: '2026-06-12',
  },
  {
    id: 'a7', titulo: '10 Proven SEO Strategies for Tech Startups', clienteId: 'c1',
    slug: '10-seo-strategies-tech-startups',
    metaTitulo: '10 SEO Strategies for Tech Startups | TechVision Corp',
    metaDescricao: 'Boost your startup\'s organic traffic with these 10 proven SEO strategies. Real examples, real results — no fluff.',
    palavrasChave: ['SEO', 'tech startups', 'organic traffic', 'search ranking', 'content marketing'],
    status: 'revisao', responsavel: 'Dhiego M.', dataCriacao: '2026-06-14',
  },
];

const SEED_TASKS: Task[] = [
  { id: 't1', titulo: 'Add hero images to AI article',              prioridade: 'alta',    status: 'em_andamento', responsavel: 'Dhiego M.', prazo: '2026-06-18', articleId: 'a1', dataCriacao: '2026-06-10' },
  { id: 't2', titulo: 'Client review for Nordic Build article',     prioridade: 'media',   status: 'pendente',     responsavel: 'Dhiego M.', prazo: '2026-06-20', articleId: 'a2', dataCriacao: '2026-06-12' },
  { id: 't3', titulo: 'Keyword research for HealthCare article',    prioridade: 'urgente', status: 'pendente',     responsavel: 'Dhiego M.', prazo: '2026-06-16', articleId: 'a4', dataCriacao: '2026-06-13' },
  { id: 't4', titulo: 'Translate Agro Premium article to English',  prioridade: 'alta',    status: 'pendente',     responsavel: 'Dhiego M.', prazo: '2026-06-19', articleId: 'a3', dataCriacao: '2026-06-13' },
  { id: 't5', titulo: 'Fintech Q2 report — CFO approval',          prioridade: 'urgente', status: 'concluida',    responsavel: 'Dhiego M.', articleId: 'a5',     dataCriacao: '2026-06-14' },
];

interface Ctx {
  clients:  Client[];
  articles: Article[];
  tasks:    Task[];
  addClient:    (c: Omit<Client, 'id'|'dataCadastro'>) => void;
  updateClient: (id: string, c: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  addArticle:    (a: Omit<Article, 'id'|'dataCriacao'>) => void;
  updateArticle: (id: string, a: Partial<Article>) => void;
  deleteArticle: (id: string) => void;
  addTask:    (t: Omit<Task, 'id'|'dataCriacao'>) => void;
  updateTask: (id: string, t: Partial<Task>) => void;
  deleteTask: (id: string) => void;
}

const CRMContext = createContext<Ctx | null>(null);

export function CRMProvider({ children }: { children: React.ReactNode }) {
  const [clients,  setClients]  = useState<Client[]>( () => load('crm_clients2',  SEED_CLIENTS));
  const [articles, setArticles] = useState<Article[]>(() => load('crm_articles',  SEED_ARTICLES));
  const [tasks,    setTasks]    = useState<Task[]>(   () => load('crm_tasks3',    SEED_TASKS));

  const persist = useCallback(<T,>(key: string, setter: React.Dispatch<React.SetStateAction<T>>, fn: (p: T) => T) => {
    setter(prev => { const next = fn(prev); save(key, next); return next; });
  }, []);

  const now = () => new Date().toISOString().slice(0, 10);

  const addClient    = useCallback((c: Omit<Client,'id'|'dataCadastro'>) => persist('crm_clients2', setClients, p => [...p, { ...c, id: uid(), dataCadastro: now() }]), [persist]);
  const updateClient = useCallback((id: string, c: Partial<Client>) => persist('crm_clients2', setClients, p => p.map(x => x.id===id ? {...x,...c} : x)), [persist]);
  const deleteClient = useCallback((id: string) => persist('crm_clients2', setClients, p => p.filter(x => x.id!==id)), [persist]);

  const addArticle    = useCallback((a: Omit<Article,'id'|'dataCriacao'>) => persist('crm_articles', setArticles, p => [...p, { ...a, id: uid(), dataCriacao: now() }]), [persist]);
  const updateArticle = useCallback((id: string, a: Partial<Article>) => persist('crm_articles', setArticles, p => p.map(x => x.id===id ? {...x,...a} : x)), [persist]);
  const deleteArticle = useCallback((id: string) => persist('crm_articles', setArticles, p => p.filter(x => x.id!==id)), [persist]);

  const addTask    = useCallback((t: Omit<Task,'id'|'dataCriacao'>) => persist('crm_tasks3', setTasks, p => [...p, { ...t, id: uid(), dataCriacao: now() }]), [persist]);
  const updateTask = useCallback((id: string, t: Partial<Task>) => persist('crm_tasks3', setTasks, p => p.map(x => x.id===id ? {...x,...t} : x)), [persist]);
  const deleteTask = useCallback((id: string) => persist('crm_tasks3', setTasks, p => p.filter(x => x.id!==id)), [persist]);

  return (
    <CRMContext.Provider value={{ clients, articles, tasks, addClient, updateClient, deleteClient, addArticle, updateArticle, deleteArticle, addTask, updateTask, deleteTask }}>
      {children}
    </CRMContext.Provider>
  );
}

export function useCRM() {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error('useCRM must be inside CRMProvider');
  return ctx;
}
