# Heartspace Docs 0.1.0-internal.23

Entrega interna da B6.4 — Recursos e fichas, consolidada sobre
`0.1.0-internal.22`. O formato autoral permanece v10; contratos e sincronização
não foram alterados.

## Incluído

- Acesso contextual à ficha de necessidade artística a partir do elemento
  selecionado, mantendo a composição e a seleção.
- Organização progressiva das fichas, com identificação, representações,
  ocorrências, referências e operações apresentadas conforme o contexto.
- Diferenciação entre representações disponíveis e incorporadas, e indicação
  PLACEHOLDER somente para ocorrências provisórias sem representação aplicada.
- Correção B6.4-P01: em documentos v10, marcar e desmarcar placeholder agora usa
  as operações existentes de criação/vínculo e desvinculação no registro do
  projeto, mantendo a identidade e as propriedades da ocorrência.

## Aceite e validação

O fundador aprovou os seis testes autorais de B6.4. A P01 foi reproduzida na
interface com a implementação anterior, usando uma fixture v10 descartável:
o rótulo não aparecia, o Docs indicava falha ao salvar localmente e o retorno
de Escrever deixava a área de Cena preta. Com a correção, o rótulo apareceu
imediatamente, a troca Escrever/Cena preservou o palco, e desfazer/refazer
restaurou e removeu o vínculo. Desmarcar removeu o indicador sem excluir a ficha
artística.

Verificações técnicas da correção: `b624-library-fixes.test.cjs` 10/10,
`b5-2-representations.test.cjs` 15/15, `stage0-compatibility.test.cjs` 39/39,
verificação de sintaxe e `git diff --check` aprovados. A fixture foi servida em
uma origem local isolada; o projeto autoral do fundador não foi aberto nem
alterado.

O aceite autoral reportado também cobre consulta, representações, histórico,
salvamento, reabertura e publicação. Esses últimos fluxos não foram repetidos
manualmente pelo especialista nesta consolidação.

## Reservas aceitas

Identificação de ocorrências com nomes iguais, organização dos comandos dos
comparadores e ergonomia dos comparadores seguem para B6.5. Duplicação de
informações entre Recursos e Inspetor e sobreposição do botão Biblioteca do
projeto permanecem refinamentos visuais não impeditivos.

Esta entrega é local e interna. Não houve push nem publicação.
