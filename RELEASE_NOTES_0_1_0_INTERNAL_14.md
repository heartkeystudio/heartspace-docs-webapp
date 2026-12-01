# Heartspace Docs 0.1.0-internal.14

Entrega do segundo incremento funcional de B5 — Associação e Continuidade Artística,
baseada na referência `0.1.0-internal.13` e no schema autoral v10 local e opt-in.

## Incluído

- Catálogo local de representações artísticas, separado das necessidades e das
  ocorrências narrativas, com associação e aplicação individual explícitas.
- Comparação visual da representação atual e proposta, prévia contextual no
  palco e enquadramentos **Conter**, **Preencher** e **Redimensionar**.
- Substituição e retorno à representação provisória, preservando a identidade
  da ocorrência, propriedades autorais e regiões interativas pertinentes.
- Histórico contínuo para importação, cancelamento e substituição: importar um
  recurso não apaga operações anteriores, e a substituição confirmada é uma
  operação reversível.
- Tratamento do limite inválido de redimensionamento dentro do comparador, sem
  fechar o diálogo nem alterar a composição original.
- Preservação de mídia incorporada em salvamento, reabertura e exportação local.
- Mensagens desta evolução orientadas às consequências para o autor,
  comunicando incompatibilidade com versões anteriores e indisponibilidade de
  sincronização sem expor números de schema.
- Documentação das semânticas autorais v8, v9 e v10 e das especificações
  funcionais de B5 e B5.2.

## Evidências registradas

- O fundador aceitou os dez cenários funcionais, incluindo as verificações
  complementares das pendências P01–P05.
- Em uma reprodução real na interface, desfazer reverteu primeiro a
  substituição e depois a movimentação anterior; refazer restaurou ambas na
  ordem cronológica. Importar e cancelar preservou o histórico. A correção
  P05 removeu a comparação de um snapshot projetado com a fonte não projetada
  durante a proteção de gravação.
- Foram aprovados 15/15 testes direcionados de B5.2 e 31/31 testes de histórico
  em execuções próprias. Não se apresentam como uma única execução integral.
- O fundador aprovou manualmente a importação seguida de cancelamento e o
  salvamento e reabertura de arquivo físico `.hdocs` após as últimas correções.
- Verificações de compatibilidade, sintaxe e integridade foram realizadas ao
  longo do incremento; não foi repetida uma bateria geral nesta consolidação.

## Limitações e pendências

- A avaliação manual das dez situações funcionais foi realizada pelo fundador;
  os testes automatizados e as verificações manuais são evidências distintas.
- Permanecem para B6 observações de ergonomia, descoberta de comandos,
  organização de painéis, hierarquia visual, nomenclatura e apresentação dos
  estados dos controles.
- A diferença observada na identificação do personagem entre a prévia interna
  e o HTML exportado permanece registrada para avaliação futura.
- A sincronização remota dos schemas v2–v10 continua bloqueada sob OI-27.
  Salvamento local não significa sincronização concluída.
- Esta entrega não inicia B5.3 nem B6. Não inclui substituição coletiva,
  atualizações coletivas implícitas, sincronização remota ou contratos novos.

Geração de arte por inteligência artificial permanece excluída.

## Utilização e recuperação

Extraia o pacote preservando os caminhos e sirva `index.html` por HTTP local;
não abra o arquivo por `file://`. Confira `VERSION.json`, `SHA256SUMS` e
`PACKAGE_SHA256SUMS` antes de usar. Para recuperar a versão anterior, use o
bundle da tag anotada `0.1.0-internal.13` em
`.local-deliveries/0.1.0-internal.14/recovery/` e siga
`RECUPERACAO.md`. Pacotes e bundles não contêm documentos autorais de produção
nem dados locais do navegador; mantenha essas fontes preservadas separadamente.
