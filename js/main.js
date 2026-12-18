import { route, start } from './core/router.js';
import { openDb } from './data/db.js';
import { countEvents, syncEvents } from './data/events-repo.js';
import { loadAssets } from './data/assets.js';
import { HomeView } from './views/home.js';
import { DetailView } from './views/detail.js';
import { SoonView } from './views/soon.js';

const app = document.getElementById('app');
let current = { handler: null, params: null };

const views = {
  home: () => HomeView(),
  section: ({ id }) => HomeView({ section: id }),
  detail: DetailView,
  soon: SoonView,
};

function mount(view, params) {
  app.replaceChildren(view(params));
  window.scrollTo(0, 0);
}

function showStatus(text) {
  app.replaceChildren(Object.assign(document.createElement('p'), { className: 'boot', textContent: text }));
}

async function boot() {
  showStatus('Carregando…');
  await Promise.all([openDb(), loadAssets()]);

  route('/', () => views.home);
  route('/secao/:id', () => views.section);
  route('/evento/:id', () => views.detail);
  route('/em-breve/:nome', () => views.soon);

  const render = () => current.handler && mount(current.handler, current.params);
  const begin = () =>
    start((handler, params) => {
      current = { handler: handler(), params };
      render();
    });

  // Primeira visita: espera os dados. Depois: usa o SQLite local e atualiza em segundo plano.
  const synced = syncEvents().then(
    () => true,
    (err) => (console.warn('Sincronização falhou, usando dados locais', err), false)
  );
  if (countEvents() === 0) {
    showStatus('Baixando eventos…');
    if (!(await synced)) return showStatus('Sem conexão e sem dados locais. Tente novamente.');
    begin();
  } else {
    begin();
    // Só redesenha se o usuário não estiver no meio de uma interação.
    if ((await synced) && !document.querySelector('.sheet, .search__input:focus')) render();
  }
}

boot().catch((err) => {
  console.error(err);
  showStatus('Não foi possível iniciar o app.');
});
