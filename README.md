# algo-graph

Editor 3D de grafos no navegador, para desenhar grafos e ver algoritmos de busca rodando passo a passo.

**Online:** [algo-graph.space](https://algo-graph.space)

## Funcionalidades

- Cena 3D (three.js) para criar e mover nós e arestas
- Peso (`weight`) de cada aresta independente da distância 3D entre os nós
- Animação passo a passo de BFS, DFS, Dijkstra e A*, com replay completo
- Layout automático por forças
- Grafo e configurações salvos no `localStorage`; sem backend

## Stack

React 19, three.js, Vite 7, Tailwind 4, TanStack Store, Vitest. Build em um único arquivo (`dist/index.html`), que abre direto no navegador.

## Rodando localmente

```bash
bun install
bun run dev
```

## Validação

```bash
bun run typecheck
bun run lint
bun run test
```

Cada push em `main` roda as checagens e publica no GitHub Pages. Decisões de arquitetura estão em [`docs/adr/`](docs/adr/).
