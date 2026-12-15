# app.caleo

Site mobile (PWA-friendly) publicado no GitHub Pages. HTML + CSS + JavaScript puro (ES modules), sem build.

## Estrutura

```
index.html
css/        base (tokens/cores), layout, components, calendar, detail
js/
  main.js           boot: abre o SQLite, sincroniza e inicia as rotas
  core/             dom, router (hash), text (normalização p/ busca), format (datas)
  data/             db (sql.js + IndexedDB), event-model, events-repo, config
  components/       search-bar, chips, nav-bar, event-cards, sheet, icons
  views/            home, calendar-panel, detail, soon
vendor/             sql.js (SQLite em WebAssembly)
img/                perfil.jpg e categorias/<categoria>.jpg
```

Novas áreas = nova view em `js/views/` + rota em `js/main.js`.

## Dados

- Fonte (somente leitura): `eventos.json` do repositório `CaleoSouza/cs-events-data`. O site só faz `fetch`; nunca escreve lá.
- A cada abertura o JSON é copiado para um banco SQLite no navegador (salvo no IndexedDB), que também serve de cache offline.
- URL configurada em `js/data/config.js`.

## Imagens de categoria

O banner usa `img/categorias/<categoria>.jpg` (ex.: `casamento.jpg`, `15-anos.jpg`, `mini-sessao.jpg`). Sem a imagem, o cartão usa o fundo escuro do tema.

## Rodar localmente

Qualquer servidor estático, por exemplo: `npx http-server .` (módulos ES não funcionam via `file://`).
