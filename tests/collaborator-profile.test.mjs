import { test } from 'node:test';
import assert from 'node:assert/strict';
import { profiles, profileUrl, filterProfileArticles } from '../src/lib/collaborator-profile.ts';
import { experts } from '../src/lib/collaborators-data.ts';
test('modelo individual preserva Rodolfo e usa as fontes dos cinco demais perfis', () => {
  assert.deepEqual(profiles.map(profile => profile.id), experts.map(expert => expert.id));
  assert.equal(profiles.find(profile => profile.id === 'rodolfo').books.length, 2);
  assert.equal(new Set(profiles.map(profile => profileUrl(profile.id))).size, 6);
  const published = profiles.filter(profile => profile.source);
  assert.equal(published.length, 5);
  assert.ok(published.every(profile => profile.biography && profile.credentials.length && !profile.qa.length));
  assert.deepEqual(published.filter(profile => profile.books.length).map(profile => profile.id), ['kleinubing']);
  assert.equal(published.find(profile => profile.id === 'kleinubing').books.length, 3);
});

test('publicações dos perfis têm destinos e datas da fonte, com destaque da lista quando disponível', () => {
  const published = profiles.filter(profile => profile.source);
  assert.deepEqual(published.map(profile => profile.articles.length), [0, 6, 0, 4, 5]);
  const articles = published.flatMap(profile => profile.articles);
  assert.equal(new Set(articles.map(article => article.url)).size, 15);
  for (const article of articles) {
    assert.equal(new URL(article.url).origin, 'https://estradas.com.br');
    assert.ok(Number.isFinite(article.sortDate));
  }
  for (const profile of published.filter(profile => profile.featured)) {
    assert.ok(profile.articles.includes(profile.featured));
  }
});
test('busca, tema e ordem combinam e incluem artigo adicional sem alterar os dados', () => {
 const p=profiles.find(p=>p.id==='rodolfo'), total=p.articles.length;
 assert.equal(filterProfileArticles(p,'vitimas','Todos','recent',false).length,2);
 assert.equal(filterProfileArticles(p,'vitimas','Legislação & PRF','recent',false).length,0);
 assert.equal(filterProfileArticles(p,'','Todos','comments',false)[0].comments,112);
 assert.equal(filterProfileArticles(p,'toxicologico','Segurança Viária','recent',true).length,1);
 assert.equal(filterProfileArticles(p,'toxicologico','Todos','recent',false).length,0);
 assert.equal(p.articles.length,total);
});
