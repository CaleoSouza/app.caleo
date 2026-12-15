import { h } from '../core/dom.js';
import { icon } from './icons.js';
import { slug } from '../core/text.js';
import { categoriaNome } from '../data/event-model.js';
import { dataCurta } from '../core/format.js';
import { navigate } from '../core/router.js';

export const categoryImageUrl = (categoria) => `img/categorias/${slug(categoria) || 'outros'}.jpg`;

// <img> da categoria; sem foto cadastrada cai no fundo escuro do tema.
export function CategoryImage(categoria, className) {
  const img = h('img', { class: className, src: categoryImageUrl(categoria), alt: '', loading: 'lazy', decoding: 'async' });
  img.addEventListener('error', () => img.remove());
  return img;
}

export const detailPath = (e) => `/evento/${encodeURIComponent(e.uuid)}`;

// Cartão grande do carrossel da Home.
export function EventBanner(e) {
  const where = e.local_exib;
  return h(
    'article',
    { class: 'banner' },
    CategoryImage(e.categoria, 'banner__img'),
    h(
      'div',
      { class: 'banner__body' },
      h('p', { class: 'banner__category' }, categoriaNome(e.categoria)),
      h('h3', { class: 'banner__title' }, e.cliente),
      h(
        'div',
        { class: 'banner__meta' },
        where ? h('span', { class: 'pill' }, icon('pin'), h('span', { class: 'pill__text' }, where)) : null,
        h('span', { class: 'banner__date' }, dataCurta(e.data_inicio) + (e.hora ? ` · ${e.hora}` : ''))
      ),
      h(
        'button',
        { class: 'banner__more', onclick: () => navigate(detailPath(e)) },
        h('span', {}, 'Mais detalhes'),
        h('span', { class: 'banner__more-arrow' }, icon('chevronRight'))
      )
    )
  );
}

// Linha de lista (aba Eventos e resultados de busca).
export function EventRow(e) {
  return h(
    'button',
    { class: 'row', onclick: () => navigate(detailPath(e)) },
    h(
      'span',
      { class: 'row__date' },
      h('strong', {}, e.data_inicio ? e.data_inicio.slice(8) : '–'),
      h('small', {}, e.data_inicio ? dataCurta(e.data_inicio).split(' ')[1] : '')
    ),
    h(
      'span',
      { class: 'row__main' },
      h('span', { class: 'row__title' }, e.cliente),
      h(
        'span',
        { class: 'row__sub' },
        categoriaNome(e.categoria),
        e.local_exib ? ` · ${e.local_exib}` : '',
        e.hora ? ` · ${e.hora}` : ''
      )
    ),
    h('span', { class: 'row__go' }, icon('chevronRight'))
  );
}
