import { h } from '../core/dom.js';
import { SearchBar } from '../components/search-bar.js';
import { SectionChips, SECTIONS } from '../components/chips.js';
import { NavBar } from '../components/nav-bar.js';
import { EventBanner, EventRow } from '../components/event-cards.js';
import { CalendarPanel } from './calendar-panel.js';
import { listAll, upcoming, search } from '../data/events-repo.js';
import { hojeISO, mesNome } from '../core/format.js';
import { navigate } from '../core/router.js';

// Estado que sobrevive à navegação entre telas (ex.: voltar do detalhe).
const state = { scopes: ['eventos', 'locais', 'financas'], query: '' };

const empty = (text) => h('p', { class: 'empty' }, text);

function Home() {
  return h(
    'div',
    { class: 'carousel', tabindex: 0, 'aria-label': 'Próximos eventos' },
    ...(() => {
      const list = upcoming(hojeISO());
      return list.length ? list.map(EventBanner) : [empty('Nenhum evento futuro.')];
    })()
  );
}

function EventsList() {
  const today = hojeISO();
  const events = listAll().filter((e) => e.data_inicio >= today);
  if (!events.length) return empty('Nenhum evento futuro.');
  const el = h('div', { class: 'list' });
  let lastMonth = '';
  for (const e of events) {
    const month = e.data_inicio.slice(0, 7);
    if (month !== lastMonth) {
      lastMonth = month;
      el.append(h('h3', { class: 'list__month' }, `${mesNome(Number(month.slice(5)) - 1)} ${month.slice(0, 4)}`));
    }
    el.append(EventRow(e));
  }
  return el;
}

function Soon(label) {
  return h('div', { class: 'soon' }, h('h3', {}, label), h('p', {}, 'Esta área será construída nas próximas etapas.'));
}

function Results() {
  const found = search(state.query, state.scopes);
  const onlyFinance = state.scopes.length === 1 && state.scopes[0] === 'financas';
  if (!state.scopes.length) return empty('Selecione ao menos uma categoria no filtro.');
  if (onlyFinance) return empty('Finanças ainda não tem dados para pesquisar.');
  if (!found.length) return empty('Nada encontrado.');
  return h(
    'div',
    { class: 'list' },
    h('h3', { class: 'list__month' }, `${found.length}${found.length === 100 ? '+' : ''} resultado(s)`),
    ...found.map(EventRow)
  );
}

function sectionContent(id) {
  if (id === 'calendario') return CalendarPanel();
  if (id === 'eventos') return EventsList();
  if (!id) return Home();
  return Soon(SECTIONS.find((s) => s.id === id)?.label ?? id);
}

export function HomeView({ section = null } = {}) {
  const content = h('main', { class: 'content' });
  const paint = () => {
    content.replaceChildren(state.query.trim() ? Results() : sectionContent(section));
    content.classList.toggle('content--flush', !state.query.trim() && section === 'calendario');
  };

  const searchBar = SearchBar({
    state,
    onChange: (q) => {
      state.query = q;
      paint();
    },
  });
  searchBar.input.value = state.query;

  const el = h(
    'div',
    { class: 'screen screen--home' },
    h(
      'header',
      { class: 'topbar' },
      h(
        'div',
        { class: 'topbar__text' },
        h('h1', { class: 'topbar__name' }, 'Caléo Souza'),
        h('p', { class: 'topbar__sub' }, 'Welcome Workspace')
      ),
      h('img', { class: 'avatar', src: 'img/perfil.jpg', alt: 'Foto de perfil de Caléo Souza' })
    ),
    searchBar.el,
    h('h2', { class: 'heading' }, 'Explore seu Workspace'),
    SectionChips({ active: section, onSelect: (id) => navigate(id ? `/secao/${id}` : '/') }),
    content,
    NavBar({ active: 'home' })
  );
  paint();
  return el;
}
