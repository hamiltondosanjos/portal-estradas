import supplied from './collaborator-profile-data.json' with { type: 'json' };
import { experts, qaItems } from './collaborators-data.ts';

export interface ProfileArticle { id: string; title: string; date: string; sortDate: number; category: string; comments: number; audio: string; theme: string; summary: string }
export interface ProfileBook { id: string; title: string; tag: string; color1: string; color2: string; synopsis: string }
export interface CollaboratorProfile {
  id: string; name: string; shortName: string; badge1: string; badge2: string; bio: string;
  metrics: { val: string; lbl: string }[]; credentials: { icon: string; title: string; text: string }[];
  specialties: string[]; books: ProfileBook[];
  featured: { id: string; title: string; date: string; readTime: string; audioDuration: string; comments: number; category: string; theme: string; summary: string; fullPreview: string };
  articles: ProfileArticle[]; extraArticle: ProfileArticle | null;
  qa: { id: string; user: string; q: string; a: string; useful: number; voted: boolean }[];
}
// Os dois HTMLs fornecidos são a fonte dos textos; não são cadastro editorial validado.
export const profiles: CollaboratorProfile[] = experts.map(expert => {
  const provided = supplied[expert.id as keyof typeof supplied];
  if (provided) return provided as CollaboratorProfile;
  const articles = expert.recentArticles.map((title, index) => ({ id: `${expert.id}-${index}`, title, date: 'Data não informada', sortDate: 0, category: expert.category, comments: 0, audio: '', theme: 'safety', summary: expert.bio }));
  return { id: expert.id, name: expert.name, shortName: expert.name.split(' ')[0], badge1: expert.category, badge2: 'Colaborador do Estradas', bio: expert.fullBio,
    metrics: [{ val: String(expert.articlesCount), lbl: 'Artigos no modelo' }, { val: expert.category, lbl: 'Área de atuação' }],
    credentials: expert.credentials.map(text => ({ icon: 'shield', title: 'Atuação profissional', text: text.replace(/^✓\s*/, '') })),
    specialties: [expert.category], books: [], articles, extraArticle: null,
    featured: { ...articles[0], readTime: 'Prévia editorial', audioDuration: '', fullPreview: '' },
    qa: qaItems.filter(q => q.expertName === expert.name).map(q => ({ id: q.id, user: q.user, q: q.question, a: q.answer, useful: q.usefulCount, voted: false })) };
});
export const profileUrl = (id: string) => `/colaboradores/${encodeURIComponent(id)}/`;
const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
export function filterProfileArticles(profile: CollaboratorProfile, query: string, category: string, order: string, extra: boolean): ProfileArticle[] {
  const terms = normalize(query).trim().split(/\s+/);
  return [...profile.articles, ...(extra && profile.extraArticle ? [profile.extraArticle] : [])]
    .filter(article => (category === 'Todos' || article.category === category) && terms.every(term => normalize(`${article.title} ${article.summary} ${article.category}`).includes(term)))
    .sort((a, b) => order === 'comments' ? b.comments - a.comments : b.sortDate - a.sortDate);
}
