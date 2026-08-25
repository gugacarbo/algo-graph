---
status: accepted
date: 2026-08-24
builds-on: [ADR-0001]
superseded-by: null
deciders: [Gustavo Carbonera]
---

# Estado local com TanStack Store e configurações persistidas em localStorage

## Contexto e problema
O app já persistia o grafo em `localStorage` (`archigraph:v1`, `src/state.ts`), mas as
*configurações de visualização* não: o modo 2D/3D (`view2D`) vivia num `useState`
efêmero em `App.tsx` e a posição/orbit da câmera morava dentro do espelho imperativo
three.js (`GraphScene.ts`, valores hardcoded `camera.position.set(27, 19, 34)`).
Todo reload voltava para a vista inicial — perda visível de contexto de trabalho
numa ferramenta de uso local/educacional.

O estado vivo do app era dividido em dois lugares sem contrato: hooks de `useState`
no `App.tsx` e campos privados na `GraphScene`. Adicionar persistência de câmera
exigiu um dono de estado compartilhado que React e a cena pudessem ler/escrever.
A decisão anterior do repo — "Estado em hooks React sem biblioteca externa"
(registrada no ledger `docs/BACKLOG.md` como ADR-0005) — é revogada por esta ADR.

## Direcionadores da decisão
- Persistência de configurações de visualização (modo 2D/3D + câmera) em `localStorage`,
  sem backend (manter o perfil single-file, ADR-0007).
- Um container de estado local compartilhado entre React e a cena imperativa,
  testável sem DOM.
- Manutenção mínima: dependência pequena e estável, idiomática com React 19.
- A cena continua espelho imperativo do React (ADR-0001) — a decisão não abre a
  cena para o React, apenas define a fronteira estado ↔ cena.

## Opções consideradas

### Opção 1 — Manter `useState` no `App.tsx` + persistência manual por `useEffect`
**Prós:** zero dependências.
**Contras:** o estado de visualização teria que atravessar App → Viewport → cena em
props/callbacks ad hoc; a cena precisaria notificar o App para a persistência da
câmera, e o App não tem seletor fino — qualquer `setState` re-renderiza o App
inteiro a cada frame de orbit. Sem testabilidade isolada do estado.

### Opção 2 — TanStack Store (`@tanstack/store` + `@tanstack/react-store`)
**Prós:** store vanilla testável sem DOM; seletor fino por componente (orbit/pan
não re-renderizam o App); API mínima (state + actions); sem acoplamento a provider
React; mesmo ecossistema do repo (TanStack).
**Contras:** nova dependência; um segundo "lugar de estado" além dos hooks puros
do grafo (mitigado documentando o escopo: só configurações de visualização).

### Opção 3 — Mover o estado de visualização para `useGraphEditor` (hook existente)
**Prós:** sem dependência nova.
**Contras:** `useGraphEditor` é o hook de estado do *grafo*; misturar câmera/mode
aí acopla domínios distintos e não resolve o problema de seletor fino nem a
testabilidade fora de render.

## Decisão
Adotar **TanStack Store** como container do estado local de configurações de
visualização: modo 2D/3D e estado da câmera (posição/target em 3D; target/zoom em
2D) vivem num `viewSettingsStore` em `src/settingsStore.ts`, persistido em
`localStorage` sob a chave `archigraph:settings:v1` (independente do payload do
grafo `archigraph:v1`). A cena lê a vista inicial por `setRestoredView` e devolve
mudanças de câmera via callback `onCameraChange` (disparado no fim da interação /
tween) — ADR-0001 permanece: a cena continua espelho imperativo, agora também da
configuração de vista. O grafo continua no hook puro `useGraphEditor`
(sem mudança).

Revelação de escopo: esta ADR reverte a decisão "Estado em hooks React sem
biblioteca externa" (ledger ADR-0005). Nota de integridade: o *documento* ADR-0005
não existe em `docs/adr/` — o arquivo `docs/adr/0005-*.md` é, na verdade, o force
layout (ADR-0006 no ledger), e os ADR-0007/0008 também só existem no ledger. Essa
divergência ledger↔arquivos é pré-existente e não é corrigida aqui (exige envelope
separado); o `superseded-by` do ADR-0005 não pôde ser preenchido porque o arquivo
não existe.

## Consequências
- Positivo: reload restaura modo 2D/3D e a posição da câmera; estado de vista
  testável sem DOM; orbit/pan não re-renderizam o App.
- Negativo: um novo lugar de estado; dois payloads em `localStorage`
  (`archigraph:v1` grafo, `archigraph:settings:v1` vista, `archigraph-theme` tema)
  — cada um com fallback próprio.
- Obrigatório: mudanças de contrato do payload de vista seguem SPEC-0001; a cena
  nunca persiste sozinha — toda persistência de vista passa pelo store.
- Proibido: reintroduzir persistência direta em `GraphScene` ou `useState` de
  configuração de vista no `App.tsx`.

## Confirmação
```bash
bunx rg "localStorage" src/engine/ && exit 1   # a cena nunca persiste direto
bun run test -- settingsStore                  # contrato de persistência (SPEC-0001)
```

## Notas
- `tanstack-store` é importado como `@tanstack/store` (vanilla) +
  `@tanstack/react-store` (binding React `useStore`).
- A posição da câmera 3D persiste *posição + target* (a distância entre os dois
  codifica o zoom); em 2D persiste *target + zoom* ortográfico, porque a câmera
  2D é derivada (target + distância ao longo de +Z).
