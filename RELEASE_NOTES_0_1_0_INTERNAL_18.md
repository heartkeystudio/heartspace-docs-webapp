# Heartspace Docs 0.1.0-internal.18

Entrega interna de B6.2.2 — Barra de ferramentas, consolidada sobre
`0.1.0-internal.17`. O formato autoral permanece v10.

## Incluído

- Oito famílias de ferramentas na barra vertical, com ativação e expansão
  independentes e memória local da última ferramenta por família.
- Permanência contextual das ferramentas de desenho e regras de retorno para
  Selecionar nas inserções pontuais.
- Navegação temporária por Espaço, hierarquia contextual de Escape e ocultação
  contextual dos indicadores de transformação durante ferramentas incompatíveis.
- Posicionamento por clique das inserções pontuais e criação geométrica por
  clique ou arraste, com prévia proporcional ao gesto.
- Edição imediata do texto recém-criado, com seleção do conteúdo provisório.
- Correção da fidelidade dos traços curtos do Lápis: a normalização respeita a
  dimensão mínima persistida pelo v10 sem ampliar movimentos no eixo estreito.
- “Mostrar caixa de diálogo” permanece no Inspetor da Cena; deixou de aparecer
  como ferramenta de Inserir. A propriedade v10 e sua persistência foram
  preservadas.

## Aceite e validação

O fundador aprovou os dez cenários autorais de B6.2.2, incluindo P01–P06 nos
cenários exercitados. T10 foi revalidado após P06: a lista Inserir não contém a
ação de caixa de diálogo e o controle do Inspetor oculta/restaura a prévia.
O valor original foi restaurado após a verificação.

Foram executados `node --check` nos módulos de Cena alterados e
`git diff --check` no incremento staged. Os cenários autorais aprovados não foram
repetidos durante a consolidação.

## Ressalvas de cobertura

- Inserção de imagens pelo seletor nativo não foi verificada especificamente.
- A ocultação dos indicadores de seleção nas demais ferramentas contínuas não
  foi verificada integralmente.
- Persistência da última ferramenta utilizada entre sessões fica reservada à
  etapa de preferências do ambiente.

As direções criativas reservadas pelo fundador permanecem fora desta entrega:
acabamento da barra, expansão por clique prolongado/botão direito, exclusão
coletiva por Delete, esboços compostos, painéis visuais independentes e
personalização das caixas de diálogo.

## Compatibilidade e publicação

- Formato autoral v10; sem migração, contratos transversais ou mudança de
  sincronização.
- `0.1.0-internal.17` permanece como referência anterior.
- Entrega local interna. Nenhum push ou publicação foi autorizado ou realizado.

## Uso e recuperação

Confira `VERSION.json`, `SHA256SUMS` e `PACKAGE_SHA256SUMS` antes de usar o
pacote. Extraia o ZIP preservando os caminhos e sirva `index.html` por HTTP
local; não abra por `file://`. O registro local em
`.local-deliveries/0.1.0-internal.18/` contém o pacote, bundle de recuperação,
manifestos e snapshot pré-consolidação. Documentos autorais e dados do navegador
não integram o pacote ou bundle e devem ser preservados separadamente.
