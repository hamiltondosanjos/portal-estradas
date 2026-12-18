function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(text, type = 'button') {
  const node = element('button', 'estradas-consent__button', text);
  node.type = type;
  return node;
}

function statusLine() {
  const status = element('p', 'estradas-consent__status');
  status.setAttribute('role', 'status');
  return status;
}

function appendLink(parent, link) {
  if (!link) return;
  const anchor = element('a', 'estradas-consent__link', link.label);
  anchor.href = new URL(link.url, location.origin).href;
  parent.append(anchor);
}

export function mountPreferences(root, config, choose) {
  const { texts, colors, links, categories, services } = config;
  root.classList.add('estradas-consent-ui');
  for (const name of ['surface', 'text', 'accent']) {
    root.style.setProperty(`--estradas-consent-${name}`, colors[name]);
  }

  const banner = element('section', 'estradas-consent');
  banner.setAttribute('aria-label', texts.title);
  const content = element('div', 'estradas-consent__content');
  const description = element('div', 'estradas-consent__description');
  const bannerStatus = statusLine();
  description.append(element('strong', null, texts.title), element('p', null, texts.message));
  appendLink(description, links.banner);
  description.append(bannerStatus);
  const actions = element('div', 'estradas-consent__actions');
  const refuse = button(texts.refuse);
  const accept = button(texts.accept);
  accept.hidden = services.length === 0;
  const customize = button(texts.customize);
  customize.classList.add('estradas-consent__customize');
  actions.append(refuse, accept, customize);
  content.append(description, actions);
  banner.append(content);

  const dialog = element('dialog', 'estradas-consent__dialog');
  dialog.setAttribute('aria-labelledby', 'estradas-consent-title');
  const form = element('form', 'estradas-consent__form');
  const title = element('h2', null, texts.preferences);
  title.id = 'estradas-consent-title';
  title.tabIndex = -1;
  const close = button(texts.close);
  const save = button(texts.save, 'submit');
  const header = element('div', 'estradas-consent__dialog-header');
  header.append(title, close);
  form.append(header, element('p', null, texts.centralMessage ?? texts.message));
  appendLink(form, links.center);
  const options = element('fieldset', 'estradas-consent__categories');
  options.append(element('legend', null, 'Categorias de cookies'));
  const selections = new Map();
  const mandatory = categories.filter(category => category.required).map(category => category.key);
  for (const category of categories) {
    const members = services.filter(service => service.category === category.key);
    if (!category.required && !members.length) continue;
    const item = element('div', 'estradas-consent__category');
    const label = element('label', 'estradas-consent__category-label');
    const input = element('input');
    input.type = 'checkbox';
    input.disabled = category.required;
    input.checked = category.required;
    selections.set(category.key, input);
    label.append(input, element('span', null, category.label));
    if (category.required) label.append(element('small', null, 'Sempre ativos'));
    item.append(label);
    if (members.length) {
      const list = element('ul', 'estradas-consent__services');
      for (const service of members) list.append(element('li', null, service.label));
      item.append(list);
    }
    options.append(item);
  }
  const dialogStatus = statusLine();
  form.append(options, dialogStatus, save);
  dialog.append(form);
  banner.hidden = true;
  root.append(banner, dialog);

  const footer = document.querySelector('[data-estradas-consent-footer]')
    ?? document.querySelector('footer[role="contentinfo"], [role="contentinfo"]')
    ?? document.querySelector('body > footer, footer#colophon, footer.site-footer, footer.wp-block-template-part')
    ?? root;
  const footerLink = element('a', 'estradas-consent__footer-link', texts.preferences);
  footerLink.href = '#estradas-consent-title';
  footerLink.setAttribute('aria-haspopup', 'dialog');
  footer.append(footerLink);

  let current = mandatory;
  let opener;
  let busy = false;
  const open = event => {
    event.preventDefault();
    opener = event.currentTarget;
    for (const [key, input] of selections) input.checked = input.disabled || current.includes(key);
    dialog.scrollTop = 0;
    dialog.showModal();
    title.focus();
  };
  customize.addEventListener('click', open);
  footerLink.addEventListener('click', open);
  customize.setAttribute('aria-haspopup', 'dialog');
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) {
      (opener === customize && banner.hidden ? footerLink : opener).focus();
    }
  });
  refuse.addEventListener('click', () => choose(mandatory));
  accept.addEventListener('click', () => choose(categories.map(category => category.key)));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const selected = [...selections].filter(([, input]) => input.checked).map(([key]) => key);
    if (!busy) choose(selected);
  });

  const resize = new ResizeObserver(() => {
    root.style.paddingBlockEnd = `${banner.getBoundingClientRect().height}px`;
  });
  resize.observe(banner);

  return {
    update(selected, resolved) {
      current = selected;
      const focusWasInBanner = banner.contains(document.activeElement);
      banner.hidden = resolved;
      if (resolved && focusWasInBanner) footerLink.focus();
      // Atualizações da configuração, da preferência e da visibilidade não encerram a edição.
      // Uma escolha concluída fecha o diálogo explicitamente por finish().
    },
    status(message) {
      for (const node of [bannerStatus, dialogStatus]) node.textContent = message;
    },
    busy(value) {
      busy = value;
      for (const control of [accept, refuse, save]) control.setAttribute('aria-disabled', String(value));
    },
    finish() {
      if (dialog.open) dialog.close();
    },
    destroy() {
      resize.disconnect();
      footerLink.remove();
      root.replaceChildren();
    },
  };
}
