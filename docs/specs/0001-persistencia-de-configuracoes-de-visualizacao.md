---
status: implemented
date: 2026-08-24
builds-on: [ADR-0001, ADR-0010]
implemented-by:
  - src/settingsStore.ts
  - src/settingsStore.test.ts
  - src/engine/GraphScene.ts
  - src/components/Viewport.tsx
  - src/App.tsx
---

# Persistência de configurações de visualização

> Convenções compartilhadas (envelope de erro, autorização, acesso a dados):
> `docs/context/CONVENTIONS.md`. Esta spec não as repete — só desvia delas
> explicitamente quando necessário.

## Objetivo
Ao recarregar a página, o app abre com o mesmo modo de visualização (2D/3D) e a
mesma câmera (posição/orbit em 3D; pan/zoom em 2D) que o usuário deixou — sem
repercutir no grafo, que continua no payload `algo-graph:v1`.

## Fluxo
1. Ao montar, o `viewSettingsStore` (`src/settingsStore.ts`) lê `algo-graph:settings:v1`
   do `localStorage`, mergeia sobre os defaults e fica pronto (síncrono, sem flash).
2. O `Viewport` monta a `GraphScene` e chama `setRestoredView` com a vista persistida
   — a cena abre na vista salva. Só na **primeira visita** (sem payload) a cena
   mantém o auto-fit (`fitToView`).
3. Toda mudança de vista vira escrita no store:
   - toggle 2D/3D → `setView2D`;
   - fim de orbit/pan/zoom (evento `end` do OrbitControls) e fim de tweens
     (presets, fit, foco em nó) → callback `onCameraChange` da cena → store.
4. Cada escrita no store dispara persistência com debounce (~150 ms) na mesma chave.

## Contrato
Estado persistido (chave `algo-graph:settings:v1`, JSON):

```jsonc
{
  "view2D": false,              // boolean — modo de visualização
  "cam2D": {                     // vista 2D (ortográfica, derivada)
    "target": { "x": 0, "y": -1, "z": 0 },
    "zoom": 1
  },
  "cam3D": {                     // vista 3D (perspectiva)
    "position": { "x": 27, "y": 19, "z": 34 },
    "target": { "x": 0, "y": -1, "z": 0 }
  }
}
```

- `zoom` em 3D é derivado de `distance(position, target)` — nunca persistido
  separadamente (mesma regra do grafo: derivado não se armazena).
- Payload é **parcial permitido**: qualquer campo ausente/inválido é substituído
  pelo default; payload inteiro inválido → todos os defaults (nunca exceção).
- A cena nunca grava em `localStorage` (ADR-0010): só lê via `setRestoredView` e
  devolve via `onCameraChange`.

## Casos de borda

| # | QUANDO ⟨gatilho⟩ | o sistema DEVE ⟨resposta⟩ |
|---|---|---|
| 1 | abrir com `algo-graph:settings:v1` ausente | usar defaults (3D, vista inicial) e manter auto-fit no mount |
| 2 | abrir com payload JSON corrompido ou não-JSON | usar defaults, não lançar exceção |
| 3 | abrir com payload parcial (ex.: só `view2D`) | mergear o presente e defaults para o resto |
| 4 | valor de tipo errado (ex.: `cam3D.position.x: "abc"`) | descartar aquele campo (e o objeto que o contém) e usar o default |
| 5 | `localStorage` indisponível (ex.: modo privado, `file://` restrito) | app funciona normalmente em memória; persistência é no-op silencioso |
| 6 | usuário orbita/panna e recarrega | a nova posição/target (3D) ou target/zoom (2D) é restaurada |
| 7 | toggle 2D ↔ 3D | cada modo guarda a própria vista; voltar ao modo anterior restaura a câmera daquele modo |
| 8 | recarregar em modo 2D | abrir direto em 2D com pan/zoom salvos, sem auto-fit |

## Questões em aberto

(nenhuma)

## Definition of Done

```bash
bun run test -- settingsStore      # 100% verde — casos 1–5, 7 (store/persistência pura)
bun run typecheck                  # exit 0
python3 scripts/docs-check         # exit 0
```

Casos 6 e 8 envolvem a cena three.js (sem suíte de teste de componente no repo —
`CONVENTIONS.md`): verificados em "Revisão humana".

## Revisão humana

- Recarregar a página após orbitar em 3D e após pan/zoom em 2D: a vista é
  restaurada (casos 6, 8).
- Alternar 2D ↔ 3D: cada modo restaura a própria câmera (caso 7).

## Verificação

```text
2026-08-24 · DoD global executado:
  bun run typecheck        → exit 0
  bun run lint             → 0 erros (40 arquivos)
  bun run test             → 13/13 verdes (settingsStore.test.ts — casos 1–5 e 7
                             via sanitize/load/save + actions do store)
  bun run build            → dist/index.html single-file 1,018 kB (gzip 320 kB)
  python3 scripts/docs-check --emit-index → 8 docs · 0 erro(s)
Casos 6 e 8 (cena three.js): pendem revisão humana — o loop agente não tem
suíte de componente no repo.
```
