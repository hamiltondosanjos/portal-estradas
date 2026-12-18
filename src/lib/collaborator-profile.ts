import supplied from './collaborator-profile-data.json' with { type: 'json' };
import { experts } from './collaborators-data.ts';
import { publishedCollaborators } from './collaborators-published.ts';

export interface ProfileArticle {
  id: string;
  title: string;
  date: string;
  sortDate: number;
  category: string;
  comments: number;
  audio: string;
  theme: string;
  summary: string;
  url?: string;
}

export interface ProfileBook { id: string; title: string; tag: string; color1: string; color2: string; synopsis: string }

export interface CollaboratorProfile {
  id: string;
  name: string;
  shortName: string;
  badge1: string;
  badge2: string;
  bio: string;
  biography?: string;
  source?: string;
  metrics: { val: string; lbl: string }[];
  credentials: { icon: string; title: string; text: string }[];
  specialties: string[];
  books: ProfileBook[];
  featured: (ProfileArticle & { readTime?: string; fullPreview?: string }) | null;
  articles: ProfileArticle[];
  extraArticle: ProfileArticle | null;
  qa: { id: string; user: string; q: string; a: string; useful: number; voted: boolean }[];
}

export const profiles: CollaboratorProfile[] = experts.map(expert => {
  if (expert.id === 'rodolfo') return supplied.rodolfo as CollaboratorProfile;
  const published = publishedCollaborators.find(entry => entry.id === expert.id);
  if (!published) throw new Error(`Perfil publicado ausente: ${expert.id}`);

  const articles = published.articles.map((article, index) => ({
    ...article,
    id: `${expert.id}-${index}`,
    date: article.publishedOn.split('-').reverse().join('/'),
    sortDate: Date.parse(article.publishedOn),
    category: 'Estradas',
    comments: 0,
    audio: '',
    theme: 'safety',
  }));
  const featuredUrl = 'featuredUrl' in published ? published.featuredUrl : undefined;

  return {
    id: expert.id,
    name: expert.name,
    shortName: published.shortName,
    badge1: expert.category,
    badge2: expert.role,
    bio: expert.bio,
    biography: published.biography,
    source: published.source,
    metrics: articles.length ? [{ val: String(articles.length), lbl: 'Publicações listadas na fonte' }] : [],
    credentials: published.credentials.map(credential => ({ ...credential, icon: 'shield' })),
    specialties: published.specialties,
    books: published.books.map(book => ({ ...book, color1: '#002e8c', color2: '#00184d' })),
    featured: articles.find(article => article.url === featuredUrl) ?? null,
    articles,
    extraArticle: null,
    qa: [],
  };
});

export const profileUrl = (id: string) => `/colaboradores/${encodeURIComponent(id)}/`;
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
export function filterProfileArticles(profile: CollaboratorProfile, query: string, category: string, order: string, extra: boolean): ProfileArticle[] {
  const terms = normalize(query).trim().split(/\s+/);
  return [...profile.articles, ...(extra && profile.extraArticle ? [profile.extraArticle] : [])]
    .filter(article => (category === 'Todos' || article.category === category) && terms.every(term => normalize(`${article.title} ${article.summary} ${article.category}`).includes(term)))
    .sort((a, b) => {
      if (order === 'title') return a.title.localeCompare(b.title, 'pt-BR');
      if (order === 'comments') return b.comments - a.comments;
      return b.sortDate - a.sortDate;
    });
}
