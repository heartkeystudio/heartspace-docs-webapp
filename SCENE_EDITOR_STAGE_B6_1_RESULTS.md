# B6.1 — Registro de implementação e aceite

Base de consolidação: `0.1.0-internal.15` (`021a9d95feff380e117dc1ce0c2b8c3d0f22b430`).
Formato autoral preservado: v10.

## Resultado funcional

- Os oito cenários autorais de B6.1 foram aceitos pelo fundador.
- Salvamento físico e reabertura do arquivo `.hdocs` foram aprovados pelo fundador.
- P01 (precisão do traçado), P02 (limiar e geometria de marcação) e P03
  (edição WYSIWYG de anotações) foram encerradas nas rodadas de validação
  anteriores.
- P04: anotações vinculadas acompanham a posição de prévia do elemento em cada
  movimento do ponteiro. O fundador confirmou o comportamento após a correção.
- P05: Escape encerra o gesto atual com o caminho de cancelamento, descarta a
  prévia e não chama a gravação autoral. O fundador confirmou o cenário com o
  lápis e que a ferramenta aceitou um gesto seguinte.

## Implementação desta consolidação

- `scene-composer.js`: renderização de anotações vinculadas usando a composição
  de prévia durante o arraste; listener de Escape no documento para encerrar o
  gesto ativo por `finish(..., true)`.
- `narrative-media.js`: renderização de SVG de Cena com overflow visível e
  geometria de ponta de seta compensada pela escala visual.

O cancelamento compartilhado abrange `eraseDrag`, `annotationDrag`, `inkDrag`,
`marquee` e `drag`. A cobertura operacional manual específica de Escape foi
realizada com lápis. Seta, marcação, borracha e manipulação de elementos não
foram testadas manualmente com cancelamento durante o gesto; essa limitação de
cobertura fica registrada, sem ampliar a estabilização nesta entrega.

## Verificações

Antes da consolidação:

- Confirmação manual do fundador em P04 e P05 conforme acima.
- Projeto descartável restaurado após os exercícios no navegador; salvamento
  local confirmado.
- `node --check scene-composer.js`: passou.
- `git diff --check -- scene-composer.js`: passou.
- `node --test tests/narrative-media.test.cjs tests/stage0-compatibility.test.cjs tests/b4-foundation.test.cjs`:
  3 arquivos de teste passaram, 0 falharam.

Os testes de compatibilidade são verificações automatizadas, não substituem o
aceite manual dos oito cenários pelo fundador. Verificação da distribuição e
manifestos está registrada em `.local-deliveries/0.1.0-internal.16/`.

## Limites e pendências preservadas

- Sem alteração do formato v10, persistência remota, sincronização ou contratos.
- B5.3-P01/P02 continuam pendentes para B6.5; B5.3-P03 permanece inconclusiva.
- A cobertura de Escape nas ferramentas gestuais além do lápis não foi ampliada.
- B6.2 não foi iniciada; sem push ou publicação.
