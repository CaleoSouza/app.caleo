# app.caleo

Site mobile (PWA-friendly) publicado no GitHub Pages. HTML + CSS + JavaScript puro (ES modules), sem build.

## Estrutura

```
index.html
css/        base (tokens/cores), layout, components, calendar, detail
js/
  main.js           boot: abre o SQLite, sincroniza e inicia as rotas
  core/             dom, router (hash), text (busca), format (datas), holidays, category-colors
  data/             db (sql.js + IndexedDB), event-model, events-repo, assets (catálogos), config
  components/       search-bar, chips, nav-bar, event-cards, sheet, image-viewer, pdf-row, toast, icons
  views/            home, calendar-panel, orcamentos-panel, loja-panel, detail, soon
vendor/             sql.js (SQLite em WebAssembly)
data/assets.json    lista dos arquivos de img/ (gerada, não editar)
tools/              gerar-manifesto.mjs
img/                perfil.jpg, categorias/, loja/ e orcamentos/<ano>/
```

Novas áreas = nova view em `js/views/` + rota em `js/main.js`.

## Dados

- Fonte (somente leitura): `eventos.json` do repositório `CaleoSouza/cs-events-data`. O site só faz `fetch`; nunca escreve lá.
- A cada abertura o JSON é copiado para um banco SQLite no navegador (salvo no IndexedDB), que também serve de cache offline.
- URL configurada em `js/data/config.js`.

## Imagens e catálogos

- `img/categorias/`: foto de cada categoria (banner e detalhes). O nome do arquivo é a categoria, sem diferença de acento/maiúscula (`Férias.jpg`, `pré wedding.jpg`). Sem foto, o cartão usa o fundo escuro do tema.
- `img/loja/`: imagens da aba **Loja** (grade com Baixar e Compartilhar).
- `img/orcamentos/<ano>/`: PDFs da aba **Orçamentos** (um seletor por ano).

Como o site é estático, ele não lista pastas: a lista vem de `data/assets.json`. Depois de adicionar/remover arquivos, rode:

```
node tools/gerar-manifesto.mjs
```

(O hook `pre-commit` local faz isso automaticamente a cada commit, se o Node estiver instalado.)

## Rodar localmente

Qualquer servidor estático, por exemplo: `npx http-server .` (módulos ES não funcionam via `file://`).
