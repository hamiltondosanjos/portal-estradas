import { test } from 'node:test';
import assert from 'node:assert/strict';
import { profiles, profileUrl, filterProfileArticles } from '../src/lib/collaborator-profile.ts';
import { experts } from '../src/lib/collaborators-data.ts';
test('modelo individual cobre os seis colaboradores sem atribuir livros fictícios aos demais', () => {
 assert.deepEqual(profiles.map(p=>p.id), experts.map(p=>p.id));
 assert.equal(profiles.find(p=>p.id==='rodolfo').books.length,2);
 assert.equal(profiles.find(p=>p.id==='pedrosa').books.length,0);
 assert.equal(new Set(profiles.map(p=>profileUrl(p.id))).size,6);
 assert.ok(profiles.every(p=>p.name && p.articles.length && p.bio));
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
