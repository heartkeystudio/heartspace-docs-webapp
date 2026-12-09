# Heartspace Docs 0.1.0-internal.22

Entrega interna de B6.3 — Inspetor e seleção, consolidada sobre
`0.1.0-internal.21`. O formato autoral permanece v10, sem alteração de
contratos ou sincronização.

## Incluído

- Inspetor contextual para os escopos de experiência, cena, momento e elemento,
  com propriedades organizadas em seções expansíveis e preferências locais do
  ambiente.
- Indicação de propriedades locais e herdadas, incluindo definições locais com
  valor igual ao herdado, e restauração individual ao estado herdado.
- Preservação das propriedades irmãs, animações e configurações ao restaurar
  uma propriedade.
- Edição coletiva de propriedades aplicáveis, com valores mistos preservados
  até intervenção explícita, respeito a bloqueios e uma operação reversível por
  edição.

## Aceite e validação

O fundador aprovou os oito testes autorais previstos. Os testes direcionados
executados para esta consolidação passaram: herança 18/18, histórico 31/31,
compatibilidade 39/39 e transações autorais 10/10. Sintaxe JavaScript e
`git diff --check` também passaram.

A fixture descartável foi exercitada no navegador para restauração de
propriedade, seleção coletiva com elemento bloqueado e Undo/Redo. O fundador
aprovou salvamento, reabertura e publicação; esses três fluxos não foram
repetidos manualmente pelo especialista nesta consolidação.

## Compatibilidade e publicação

`0.1.0-internal.21` permanece como referência anterior. Esta consolidação é
local e interna; não houve push nem publicação. B6.4 não foi iniciada. Os
artefatos, manifestos, bundle e snapshot pré-consolidação estão em
`.local-deliveries/0.1.0-internal.22/`.
