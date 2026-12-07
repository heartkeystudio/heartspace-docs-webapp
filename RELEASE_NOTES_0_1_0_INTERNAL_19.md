# Heartspace Docs 0.1.0-internal.19

Entrega interna de B6.2.3 — Painéis periféricos e preferências de ambiente,
consolidada sobre `0.1.0-internal.18`. O formato autoral permanece v10.

## Incluído

- Preferências pessoais locais para dimensões e visibilidade dos painéis,
  perspectiva do painel lateral e posições de rolagem.
- Marcadores periféricos para abrir, recolher e redimensionar os três painéis,
  com operação por teclado.
- Adaptação temporária a espaços reduzidos, com recolhimento por recência,
  respeito à intenção explícita e restauração das preferências quando há espaço.
- Continuidade da preferência da última ferramenta de cada família.
- Independência entre organização do ambiente, formato autoral, histórico e
  salvamento da composição.

## Aceite e validação

O fundador aprovou T01–T11, incluindo P01. A validação direcionada no navegador
real reproduziu a redução horizontal com altura mantida em 1120 px: a 620 px um
painel foi recolhido; abrir explicitamente o painel preservou a prioridade e
recolheu o outro; a 900 px os painéis preferidos foram restaurados.

Foram aprovados os testes técnicos direcionados da etapa nas rodadas anteriores.
A última correção P01 foi validada no navegador real sem nova execução
automatizada. A sintaxe JavaScript e `git diff --check` passaram na consolidação.

## Pendências preservadas

- Contraste/identificação dos marcadores, controles superiores redundantes e
  transições de abertura/recolhimento.
- Seleção textual involuntária na interface e no palco.
- Painel vazio e botão de Documentos desproporcional no modo Zen existente.
- Biblioteca do projeto parcialmente cortada.
- Cobertura incompleta de acessibilidade das famílias em layout mobile.
- Divergência preexistente da checagem literal do valor CSS computado para a
  posição inferior do diálogo; o alinhamento visual foi observado e a regra
  original permaneceu inalterada.

## Compatibilidade e publicação

Formato autoral v10; sem mudança de contrato ou sincronização. `0.1.0-internal.18`
permanece como referência anterior. Nenhum push ou publicação foi realizado.

Confira `VERSION.json`, `SHA256SUMS` e `PACKAGE_SHA256SUMS` antes de usar o
pacote. Sirva `index.html` por HTTP local, não por `file://`. O registro local
`.local-deliveries/0.1.0-internal.19/` contém o pacote, bundle Git, manifestos e
snapshot pré-consolidação. Preserve documentos autorais e armazenamento do
navegador separadamente.
