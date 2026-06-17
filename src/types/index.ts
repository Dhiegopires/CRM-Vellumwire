export type ArticleStatus = 'rascunho' | 'revisao' | 'aprovado' | 'agendado' | 'publicado' | 'arquivado';
export type TaskPriority  = 'baixa' | 'media' | 'alta' | 'urgente';
export type TaskStatus    = 'pendente' | 'em_andamento' | 'concluida' | 'cancelada';
export type UserRole      = 'admin' | 'client';

export interface AppUser {
  id: string;
  nome: string;
  email: string;
  senha: string;
  role: UserRole;
  clienteId?: string;
  initials: string;
}

export interface Client {
  id: string;
  nome: string;
  website: string;
  email: string;
  ga4PropertyId?: string;
  status: 'ativo' | 'inativo';
  dataCadastro: string;
  responsavel: string;
  pais?: string;
  idioma?: string;
  notas?: string;
}

export interface Article {
  id: string;
  titulo: string;
  slug: string;
  metaTitulo: string;
  metaDescricao: string;
  palavrasChave: string[];
  clienteId: string;
  status: ArticleStatus;
  dataPublicacao?: string;
  responsavel: string;
  corpo?: string;
  notas?: string;
  dataCriacao: string;
}

export interface Task {
  id: string;
  titulo: string;
  descricao?: string;
  prioridade: TaskPriority;
  status: TaskStatus;
  responsavel: string;
  prazo?: string;
  articleId?: string;
  clienteId?: string;
  dataCriacao: string;
}

export interface GASettings {
  oauthClientId: string;
  demoMode: boolean;
}
