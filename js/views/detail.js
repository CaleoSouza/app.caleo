import { h } from '../core/dom.js';
import { icon } from '../components/icons.js';
import { CategoryImage } from '../components/event-cards.js';
import { byId } from '../data/events-repo.js';
import { categoriaNome } from '../data/event-model.js';
import { dataLonga, diaSemana } from '../core/format.js';
import { navigate } from '../core/router.js';

// Tela de detalhes (base; será refinada depois).
export function DetailView({ id }) {
  const e = byId(id);
  const back = h('button', { class: 'round-btn detail__back', 'aria-label': 'Voltar', onclick: goBack }, icon('chevronLeft'));

  if (!e) {
    return h('div', { class: 'screen screen--detail' }, back, h('p', { class: 'empty' }, 'Evento não encontrado.'));
  }

  const when = [dataLonga(e.data_inicio), e.data_inicio && diaSemana(e.data_inicio), e.hora].filter(Boolean);
  return h(
    'div',
    { class: 'screen screen--detail' },
    h('div', { class: 'detail__hero' }, CategoryImage(e.categoria, 'detail__img'), back),
    h(
      'section',
      { class: 'detail__sheet' },
      h('div', { class: 'detail__grip' }),
      h('h1', { class: 'detail__title' }, e.cliente),
      h(
        'div',
        { class: 'detail__chips' },
        h('span', { class: 'pill pill--light' }, categoriaNome(e.categoria)),
        e.local_exib ? h('span', { class: 'pill pill--light' }, icon('pin'), e.local_exib) : null
      ),
      h('p', { class: 'detail__when' }, icon('clock'), when.join(' · ')),
      h('p', { class: 'detail__text' }, e.descricao)
    )
  );
}

function goBack() {
  if (history.length > 1) history.back();
  else navigate('/');
}
