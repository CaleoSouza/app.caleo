import { h } from '../core/dom.js';
import { icon } from '../components/icons.js';
import { FilterChip } from '../components/chips.js';
import { openSheet } from '../components/sheet.js';
import { categoriaNome } from '../data/event-model.js';
import { categories, inMonth } from '../data/events-repo.js';
import { hojeISO, toISO, mesNome, mesCurto, dataCurta } from '../core/format.js';
import { navigate } from '../core/router.js';
import { detailPath } from '../components/event-cards.js';

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

// Calendário mensal (estilo 03): mês, filtros por categoria, grade, horários e barra de ação.
export function CalendarPanel() {
  const hoje = hojeISO();
  const now = new Date();
  const s = { year: now.getFullYear(), month: now.getMonth(), cats: [], day: null, eventId: null };
  const el = h('section', { class: 'calendar-wrap' });

  function render() {
    const events = inMonth(s.year, s.month, s.cats);
    const byDay = new Map();
    for (const e of events) {
      const d = Number(e.data_inicio.slice(8, 10));
      if (!byDay.has(d)) byDay.set(d, []);
      byDay.get(d).push(e);
    }
    if (!byDay.has(s.day)) s.day = pickDay(byDay);
    const dayEvents = byDay.get(s.day) ?? [];
    if (!dayEvents.some((e) => e.uuid === s.eventId)) s.eventId = dayEvents[0]?.uuid ?? null;
    const selected = dayEvents.find((e) => e.uuid === s.eventId);

    el.replaceChildren(
      h('div', { class: 'calendar' }, topBar(), grid(byDay), slots(dayEvents)),
      actionBar(selected)
    );
    el.querySelector('.calendar__filters .is-active')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }

  // Dia de hoje (se for o mês atual e houver evento), senão o primeiro dia com evento.
  function pickDay(byDay) {
    const today = Number(hoje.slice(8, 10));
    if (hoje.startsWith(toISO(s.year, s.month, 1).slice(0, 8)) && byDay.has(today)) return today;
    const next = [...byDay.keys()].sort((a, b) => a - b).find((d) => toISO(s.year, s.month, d) >= hoje);
    return next ?? [...byDay.keys()].sort((a, b) => a - b)[0] ?? null;
  }

  function topBar() {
    const filters = h('div', { class: 'calendar__filters' });
    for (const { categoria } of categories()) {
      filters.append(
        FilterChip({
          label: categoriaNome(categoria),
          active: s.cats.includes(categoria),
          onToggle: () => {
            s.cats = s.cats.includes(categoria) ? s.cats.filter((c) => c !== categoria) : [...s.cats, categoria];
            render();
          },
        })
      );
    }
    return h(
      'div',
      { class: 'calendar__top' },
      h('button', { class: 'month-pill', onclick: openMonthPicker }, icon('calendar'), `${mesNome(s.month)} ${s.year}`),
      filters
    );
  }

  function grid(byDay) {
    const first = new Date(s.year, s.month, 1);
    const offset = (first.getDay() + 6) % 7; // semana começa na segunda
    const total = new Date(s.year, s.month + 1, 0).getDate();
    const g = h('div', { class: 'calendar__grid', role: 'grid' }, WEEKDAYS.map((d) => h('span', { class: 'calendar__wd' }, d)));
    for (let i = 0; i < offset; i++) g.append(h('span'));
    for (let d = 1; d <= total; d++) {
      const iso = toISO(s.year, s.month, d);
      const has = byDay.has(d);
      g.append(
        h(
          'button',
          {
            class: 'day' + (has ? ' has-events' : '') + (d === s.day ? ' is-selected' : '') + (iso === hoje ? ' is-today' : ''),
            disabled: !has,
            'aria-label': `${d} de ${mesNome(s.month)}${has ? `, ${byDay.get(d).length} evento(s)` : ''}`,
            'aria-pressed': d === s.day,
            onclick: () => {
              s.day = d;
              render();
            },
          },
          d
        )
      );
    }
    return g;
  }

  function slots(dayEvents) {
    const box = h('div', { class: 'slots' });
    if (!dayEvents.length) {
      box.append(h('p', { class: 'slots__title' }, 'Nenhum evento neste mês'));
      return box;
    }
    box.append(h('p', { class: 'slots__title' }, 'Selecione um horário'));
    const list = h('div', { class: 'slots__list' });
    for (const e of dayEvents) {
      list.append(
        h(
          'button',
          {
            class: 'slot' + (e.uuid === s.eventId ? ' is-selected' : ''),
            'aria-pressed': e.uuid === s.eventId,
            onclick: () => {
              s.eventId = e.uuid;
              render();
            },
          },
          h('strong', {}, e.hora || 'Dia todo'),
          h('small', {}, e.cliente)
        )
      );
    }
    box.append(list);
    return box;
  }

  function actionBar(e) {
    return h(
      'div',
      { class: 'booking' },
      h(
        'div',
        { class: 'booking__info' },
        h('strong', {}, e ? dataCurta(e.data_inicio) : '—'),
        h('small', {}, e ? `${e.hora || 'Dia todo'} · ${categoriaNome(e.categoria)}` : 'Sem eventos')
      ),
      h(
        'button',
        { class: 'booking__btn', disabled: !e, onclick: () => e && navigate(detailPath(e)) },
        'Mais detalhes'
      )
    );
  }

  function openMonthPicker() {
    openSheet({
      title: 'Escolher mês',
      content: (close) => {
        const year = h('strong', { class: 'month-picker__year' }, s.year);
        const months = h('div', { class: 'month-picker__grid' });
        const paint = () => {
          year.textContent = s.pickYear;
          months.replaceChildren(
            ...Array.from({ length: 12 }, (_, m) =>
              h(
                'button',
                {
                  class: 'month-picker__item' + (m === s.month && s.pickYear === s.year ? ' is-on' : ''),
                  onclick: () => {
                    s.year = s.pickYear;
                    s.month = m;
                    s.day = null;
                    close();
                    render();
                  },
                },
                mesCurto(m)
              )
            )
          );
        };
        s.pickYear = s.year;
        const step = (n) => () => {
          s.pickYear += n;
          paint();
        };
        paint();
        return h(
          'div',
          { class: 'month-picker' },
          h(
            'div',
            { class: 'month-picker__nav' },
            h('button', { class: 'icon-btn', 'aria-label': 'Ano anterior', onclick: step(-1) }, icon('chevronLeft')),
            year,
            h('button', { class: 'icon-btn', 'aria-label': 'Próximo ano', onclick: step(1) }, icon('chevronRight'))
          ),
          months
        );
      },
    });
  }

  render();
  return el;
}
