# Heartspace Docs 0.1.0-internal.16

Entrega interna de B6.1 — fidelidade dos gestos e anotações no editor de Cena,
consolidada sobre `0.1.0-internal.15`. O formato autoral permanece v10.

## Incluído

- Traçados, setas e marcações com prévia e geometria correspondentes ao gesto.
- Anotações textuais editáveis diretamente no palco, com dimensões que acomodam
  o conteúdo e sem sobreposição entre a nota apresentada e seu campo de edição.
- Anotações vinculadas acompanhando a prévia do elemento durante o arraste.
- Cancelamento por Escape do gesto ativo, sem confirmar o conteúdo provisório.
- Remoção de múltiplos esboços em um gesto reversível.
- Preservação de Undo/Redo, vínculos e salvamento local nos cenários aceitos.

## Aceite

O fundador aceitou os oito cenários de validação de B6.1, incluindo o salvamento
físico e a reabertura do projeto `.hdocs`. P04 foi confirmado após a correção do
acompanhamento contínuo. P05 foi confirmado manualmente com a ferramenta lápis.

## Limitação de cobertura

O cancelamento com Escape nas demais ferramentas gestuais (seta, marcação,
borracha e manipulação de elementos) não recebeu validação manual específica.
O tratamento compartilhado cobre os estados de gesto correspondentes, mas essa
cobertura adicional não é declarada como aceita operacionalmente nesta entrega.

## Pendências preservadas

- B5.3-P01 e B5.3-P02 continuam encaminhadas a B6.5.
- B5.3-P03 permanece inconclusiva e não bloqueante.
- OI-27 e as restrições de sincronização permanecem inalteradas.
- B6.2 não foi iniciada.

## Compatibilidade

- Formato autoral: v10; sem migração ou alteração de contrato transversal.
- A referência `0.1.0-internal.15` permanece disponível e inalterada.
- Nenhum push ou publicação hospedada foi realizado.

## Uso e recuperação

Confira `VERSION.json`, `SHA256SUMS` e `PACKAGE_SHA256SUMS` antes de usar o
pacote. Extraia o ZIP preservando os caminhos e sirva `index.html` por HTTP
local; não abra por `file://`. Para recuperar o código, use o bundle em
`.local-deliveries/0.1.0-internal.16/recovery/` e siga `RECUPERACAO.md` no
registro local de entrega. O pacote e o bundle não incluem documentos de
produção nem dados do navegador.
