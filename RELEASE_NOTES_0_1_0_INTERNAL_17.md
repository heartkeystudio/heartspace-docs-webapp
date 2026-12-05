# Heartspace Docs 0.1.0-internal.17

Entrega interna de B6.2.1 — Estrutura e palco, consolidada sobre
`0.1.0-internal.16`. O formato autoral permanece v10.

## Incluído

- Organização do ambiente de Cena em seis regiões funcionais, com Camadas e
  Inspetor abertos e Momentos recolhido na composição inicial.
- Barra vertical de ferramentas e controles de escala do palco.
- Ajuste automático e zoom manual separados das dimensões autorais da composição.
- Preservação do zoom manual durante redimensionamento dos painéis. A escala é
  aplicada pelo mesmo componente que dimensiona o palco; somente **Ajustar**
  retoma o encaixe automático.
- Preservação das ferramentas, seleção, navegação e manipulação consolidadas
  anteriormente.

## Correção B6.2.1-P01 e aceite

A validação do fundador confirmou os sete cenários autorais de B6.2.1: organização
espacial, ajuste automático, zoom manual e redimensionamento, navegação ampliada,
manipulação em diferentes escalas, continuidade de esboços/anotações e
independência do histórico e estado autoral. Resultado: 7/7 aprovados.

P01 foi reproduzida e corrigida. No navegador, o zoom manual permaneceu em 44%
ao redimensionar o painel em ambas as direções; no modo Ajustar, a escala voltou
a acompanhar a área disponível. As verificações direcionadas de JavaScript e
`git diff --check` passaram, assim como os 14 testes de `narrative-media`.

## Observações preservadas

- A aparência da faixa vertical é provisória e evoluirá em B6.2.2.
- O botão Biblioteca do projeto foi observado parcialmente cortado em T01; não
  houve regressão funcional demonstrada.
- A persistência das preferências permanece reservada aos incrementos
  correspondentes.

## Compatibilidade e limites

- Formato autoral v10; sem migração, alteração de contratos ou sincronização.
- `0.1.0-internal.16` permanece como referência anterior imutável.
- Não inclui alterações locais não relacionadas que já estavam no diretório de
  trabalho.
- Nenhum push ou publicação foi realizado nesta entrega.

## Uso e recuperação

Confira `VERSION.json`, `SHA256SUMS` e `PACKAGE_SHA256SUMS` antes de usar o
pacote. Extraia o ZIP preservando os caminhos e sirva `index.html` por HTTP
local; não abra por `file://`. O registro local em
`.local-deliveries/0.1.0-internal.17/` contém pacote, bundle de recuperação,
instruções e snapshot pré-consolidação. Documentos autorais e dados do navegador
não integram pacote ou bundle e devem ser preservados separadamente.
