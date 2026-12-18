import { h } from '../core/dom.js';
import { icon } from './icons.js';
import { toast } from './toast.js';

// Compartilha o arquivo (Web Share com arquivo); se o aparelho não permitir, compartilha o link;
// por último, copia o link.
async function compartilhar(item) {
  const link = new URL(item.url, location.href).href;
  try {
    const blob = await (await fetch(item.url)).blob();
    const file = new File([blob], item.arquivo, { type: blob.type || 'image/jpeg' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: item.nome });
      return;
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
  }
  try {
    if (navigator.share) {
      await navigator.share({ title: item.nome, url: link });
      return;
    }
    await navigator.clipboard.writeText(link);
    toast('Link copiado');
  } catch (err) {
    if (err.name !== 'AbortError') toast('Não foi possível compartilhar');
  }
}

// Visualização em tela cheia com Baixar e Compartilhar.
export function openImageViewer(item) {
  const close = () => {
    root.remove();
    document.removeEventListener('keydown', onKey);
    document.body.classList.remove('no-scroll');
  };
  const onKey = (ev) => ev.key === 'Escape' && close();

  const root = h(
    'div',
    { class: 'viewer', role: 'dialog', 'aria-modal': 'true', 'aria-label': item.nome },
    h(
      'div',
      { class: 'viewer__bar' },
      h('button', { class: 'round-btn', 'aria-label': 'Fechar', onclick: close }, icon('close')),
      h('p', { class: 'viewer__title' }, item.nome)
    ),
    h('div', { class: 'viewer__stage', onclick: close }, h('img', { class: 'viewer__img', src: item.url, alt: item.nome, onclick: (ev) => ev.stopPropagation() })),
    h(
      'div',
      { class: 'viewer__actions' },
      h('a', { class: 'btn btn--light', href: item.url, download: item.arquivo }, icon('download'), 'Baixar'),
      h('button', { class: 'btn btn--light', onclick: () => compartilhar(item) }, icon('share'), 'Compartilhar')
    )
  );
  document.body.append(root);
  document.body.classList.add('no-scroll');
  document.addEventListener('keydown', onKey);
  root.querySelector('button').focus();
}
