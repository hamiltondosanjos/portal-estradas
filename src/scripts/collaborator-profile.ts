import { profiles, filterProfileArticles } from '../lib/collaborator-profile';
const root=document.querySelector<HTMLElement>('.profile-page')!;
const profile=profiles.find(p=>p.id===root.dataset.profileId)!;
const search = root.querySelector<HTMLInputElement>('#profile-search');
const sort = root.querySelector<HTMLSelectElement>('#profile-sort');
const grid = root.querySelector<HTMLElement>('#profile-grid');

if (search && sort && grid) {
  const load = root.querySelector<HTMLButtonElement>('#profile-load');
  const reset = root.querySelector<HTMLButtonElement>('#profile-reset')!;
  const results = root.querySelector<HTMLElement>('#profile-results')!;
  const empty = root.querySelector<HTMLElement>('.profile-empty')!;
  const controls = [...root.querySelectorAll<HTMLButtonElement>('[data-category], [data-specialty]')];
  const cards = new Map([...grid.querySelectorAll<HTMLElement>('[data-profile-article]')].map(card => [card.dataset.profileArticle!, card]));
  let category = 'Todos';
  let extra = false;

  function filter() {
    const list = filterProfileArticles(profile, search!.value, category, sort!.value, extra);
    const ids = new Set(list.map(article => article.id));
    cards.forEach((card, id) => { card.hidden = !ids.has(id); });
    list.forEach(article => grid!.append(cards.get(article.id)!));
    const label = profile.source ? (list.length === 1 ? 'publicação encontrada' : 'publicações encontradas')
      : (list.length === 1 ? 'artigo encontrado · exemplos' : 'artigos encontrados · exemplos');
    results.textContent = `${list.length} ${label}`;
    empty.hidden = list.length !== 0;
    controls.forEach(button => {
      const active = (button.dataset.category ?? button.dataset.specialty) === category;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('active', active);
    });
  }

  search.addEventListener('input', filter);
  sort.addEventListener('change', filter);
  controls.forEach(button => button.addEventListener('click', () => {
    const specialty = button.dataset.specialty;
    category = button.dataset.category ?? (category === specialty ? 'Todos' : specialty!);
    filter();
    if (specialty) root.querySelector('#profile-articles')!.scrollIntoView({ behavior: 'instant' });
  }));
  reset.addEventListener('click', () => {
    category = 'Todos';
    search.value = '';
    filter();
    search.focus();
  });
  load?.addEventListener('click', () => {
    extra = true;
    filter();
    load.textContent = 'Todos os artigos de exemplo carregados';
    load.disabled = true;
  });
}

const feedback=root.querySelector<HTMLElement>('#profile-feedback')!;let timer:ReturnType<typeof setTimeout>;
function notify(text:string){clearTimeout(timer);feedback.textContent=text;timer=setTimeout(()=>feedback.textContent='',7000);}
root.querySelector('#profile-share')!.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href.split(/[?#]/)[0]);notify('Link local do perfil copiado.');}catch{notify('Não foi possível copiar. Copie o endereço na barra do navegador.');}});
root.querySelector('#profile-email')!.addEventListener('click',()=>notify('Contato editorial: redacao@estradas.com.br. Nenhuma mensagem foi enviada.'));
root.querySelectorAll('[data-audio]').forEach(b=>b.addEventListener('click',()=>notify('Áudio ainda não disponível nesta prévia. Nenhuma gravação foi fornecida.')));
const info=root.querySelector<HTMLDialogElement>('#profile-info')!;
function showInfo(title:string,text:string,meta=''){
 info.querySelector('#profile-info-title')!.textContent=title;info.querySelector('#profile-info-text')!.textContent=text;info.querySelector('#profile-info-meta')!.textContent=meta;open(info);
}
root.querySelectorAll<HTMLButtonElement>('[data-book]').forEach(b=>b.addEventListener('click',()=>{const book=profile.books.find(x=>x.id===b.dataset.book)!;showInfo(book.title,book.synopsis,profile.source ? 'Obra citada na biografia publicada · capa ilustrativa' : 'Obra apresentada no layout · capa ilustrativa');}));
root.querySelectorAll<HTMLButtonElement>('[data-article],[data-comments]').forEach(b=>b.addEventListener('click',()=>{
 const id=b.dataset.article??b.dataset.comments;
 const article=id===profile.featured?.id ? profile.featured : [...profile.articles,...(profile.extraArticle?[profile.extraArticle]:[])].find(x=>x.id===id);
 if (!article) return;
 showInfo(article.title,b.dataset.comments ? 'Os comentários e suas contagens são exemplos do layout. Esta prévia ainda não possui a discussão deste artigo.' : ('fullPreview' in article && article.fullPreview ? article.fullPreview : article.summary),`${article.date} · Prévia; o artigo completo não está conectado nesta página.`);
}));
const ask=root.querySelector<HTMLDialogElement>('#profile-ask')!;
root.querySelectorAll('[data-ask-profile]').forEach(b=>b.addEventListener('click',()=>open(ask)));
function open(dialog:HTMLDialogElement){dialog.showModal();dialog.scrollTop=0;dialog.querySelector<HTMLButtonElement>('[data-close]')!.focus({preventScroll:true});}
root.querySelectorAll<HTMLDialogElement>('.profile-dialog').forEach(dialog=>{
 dialog.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>dialog.close()));
 dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();});
 dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const controls=[...dialog.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),textarea:not([disabled])')].filter(x=>x.getClientRects().length);const first=controls[0],last=controls.at(-1);if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last!.focus();}});
});
root.querySelectorAll<HTMLButtonElement>('[data-useful]').forEach(b=>{const initial=Number(b.dataset.useful);b.addEventListener('click',()=>{const voted=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(voted));b.classList.toggle('voted',voted);b.querySelector('span')!.textContent=String(initial+Number(voted));});});
const form=root.querySelector<HTMLFormElement>('#profile-question-form')!;
const fields=[...form.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('input,textarea')];
fields.forEach(field=>field.addEventListener('input',()=>field.setCustomValidity('')));
form.addEventListener('submit',event=>{
 event.preventDefault();for(const field of fields){if(!field.value.trim()){field.setCustomValidity('Preencha este campo.');field.reportValidity();return;}}
 const card=document.createElement('article');card.className='qa-item';card.tabIndex=-1;
 const title=document.createElement('h3');title.className='qa-q';title.textContent=`“${fields[2].value.trim()}”`;
 const author=document.createElement('p');author.textContent=`${fields[0].value.trim()} · ${fields[1].value.trim()}`;
 const note=document.createElement('p');note.className='profile-note';note.textContent='Aguardando resposta · teste local. Não enviada à redação ou ao colaborador.';
 card.append(title,author,note);root.querySelector('#profile-qa-list')!.prepend(card);root.querySelector<HTMLElement>('#profile-qa-empty')?.remove();form.reset();ask.close();card.focus();notify('Pergunta adicionada apenas à prévia. Recarregar apaga este teste.');
});
root.querySelectorAll<HTMLButtonElement|HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>('button[disabled],input[disabled],select[disabled],textarea[disabled]').forEach(control=>control.disabled=false);
