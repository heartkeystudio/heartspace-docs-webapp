# Heartspace Docs 0.1.0-internal.21

Entrega interna de B6.2.5 — Manipulação direta, ergonomia e concentração,
consolidada sobre `0.1.0-internal.20`. Esta versão conclui B6.2. O formato
autoral permanece v10, sem alteração de contratos ou sincronização.

## Incluído

- Seleção e movimentação direta de elementos, incluindo movimentação coletiva
  com preservação dos itens bloqueados.
- Edição direta de textos e anotações no palco, com confirmação por interação
  contextual e cancelamento por Esc sem salvar o rascunho.
- Remoção coletiva reversível, prioridade contextual dos gestos, atalhos de
  histórico e navegação temporária por Espaço.
- Modo de concentração autoral, controles acessíveis para revelar ferramentas
  e sair, presets de zoom e preservação do contexto do palco.
- Refinamentos da barra de ferramentas e transições dos painéis com respeito à
  preferência de movimento reduzido.

## Aceite e validação

O fundador aprovou os 12 testes previstos da B6.2.5 e encerrou P01–P08. P08 foi
aprovada autoralmente sem uma alteração específica no cálculo de panorâmica.
Evidências anteriores incluem verificações direcionadas de histórico,
compatibilidade, publicação, edição/cancelamento textual, movimentação,
remoção e interação no navegador com fixture descartável.

Nesta consolidação, `node --check scene-workspace.js`,
`node --check scene-composer.js` e `git diff --check` foram executados. A nova
execução do agregador `node tests/run-stage0.cjs --strict-known` foi bloqueada
por `EPERM` ao iniciar subprocessos; os testes filhos não iniciaram. A
sequência exata de P07 e a sequência simultânea Espaço + arraste vertical de
P08 não tiveram confirmação automatizada completa. P07 e P08 permanecem
registradas como aprovadas pelo fundador, sem elevar a limitação de automação a
uma aprovação técnica independente.

## Limites e itens reservados

- P08 foi aceita sem mudança específica no cálculo de panorâmica.
- A melhoria de precisão geométrica mediante Shift permanece reservada para
  avaliação posterior e não bloqueia a entrega.
- Não foi realizada auditoria abrangente nesta consolidação.

## Compatibilidade e publicação

`0.1.0-internal.20` permanece como referência anterior. Esta consolidação é
local e interna; não houve push nem publicação. B6.3 não foi iniciada. Os
artefatos, manifestos, bundle e snapshot de pré-consolidação estão em
`.local-deliveries/0.1.0-internal.21/`.
