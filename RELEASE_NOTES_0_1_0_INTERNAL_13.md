# Heartspace Docs 0.1.0-internal.13

Primeiro incremento funcional de B5 — Substituição Não Destrutiva, baseado na
referência `0.1.0-internal.12`.

## Incluído

- Identidade persistente de representações visuais no schema autoral v9 opt-in.
- Substituição individual de um placeholder nativo por imagem compatível,
  preservando a identidade da ocorrência e suas propriedades espaciais e
  narrativas aplicáveis.
- Comparação e confirmação explícita com enquadramento **Conter**; cancelar
  preserva a composição. A operação confirmada integra o histórico como uma
  alteração reversível.
- Preservação da origem nativa para uso futuro e exportação da imagem aplicada,
  sem expor o registro autoral privado.
- Correção do fluxo de abertura de `.hdocs`: os recursos incorporados agora são
  restaurados e validados antes da validação final da fonte autoral.
- Documentação das semânticas v8 e v9 em `AUTHORING_FORMAT.md`.

## Evidências

- O fundador confirmou que o mesmo arquivo físico `.hdocs` que antes falhava
  reabriu após a correção, aprovando B5-T05.
- Na avaliação manual, B5-T01 foi aprovado com ressalvas de ergonomia; B5-T02,
  aprovado com comparação visual incompleta; B5-T03, aprovado visual e
  espacialmente; B5-T04, com os seis comportamentos de Desfazer/Refazer
  aprovados; e B5-T06, com fidelidade visual da exportação HTML confirmada por
  capturas.
- O incidente revelou um defeito real de ordem de processamento: o leitor
  validava a representação antes de restaurar a mídia referenciada no arquivo.
  Essa ordem foi corrigida e coberta por round-trip físico direcionado,
  incluindo integridade do recurso e preservação das propriedades da
  ocorrência. A causa exata da mensagem original de incompatibilidade continua
  indeterminada; a reabertura do arquivo original pelo fundador confirmou que o
  bloqueador observado no fluxo manual foi resolvido. A investigação não foi
  prolongada sem nova evidência de falha.
- Foram executados 6 arquivos de teste direcionados, todos aprovados, além de
  `git diff --check`. Essas verificações são distintas da avaliação manual do
  fundador; não houve repetição das baterias gerais já aceitas.

## Limitações conhecidas

- A representação atual não é renderizada na comparação e a prévia contextual
  da substituição permanece incompleta.
- Substituição de representação já incorporada, retorno à origem provisória,
  enquadramentos **Preencher** e **Redimensionar**, associação sem aplicação e
  substituição coletiva explícita permanecem para incrementos posteriores de
  B5.
- Os vínculos narrativos efetivos e a exclusão dos metadados privados internos
  não foram verificados manualmente neste exercício; permanecem sustentados
  pelos testes técnicos relatados.
- A avaliação manual apontou pendências de ergonomia: descoberta dos comandos,
  apresentação e organização visual. Permanecem registradas para B6, sem
  refinamentos nesta entrega.
- Schema v9 é local e opt-in. A sincronização remota dos schemas v2–v9 continua
  bloqueada sob OI-27; salvamento local não significa sincronização.
- A causa original da mensagem de incompatibilidade não foi determinada, embora
  o mesmo arquivo físico tenha sido reaberto com sucesso após a correção.

Geração de arte por inteligência artificial permanece explicitamente excluída.

## Utilização e recuperação

Extraia o ZIP preservando os caminhos e sirva `index.html` por HTTP local; não
abra por `file://`. Confira `VERSION.json`, `SHA256SUMS` e
`PACKAGE_SHA256SUMS`. Use o bundle e as instruções de recuperação no registro
local da entrega. A referência anterior `0.1.0-internal.12` permanece
preservada. Pacotes e bundles não incluem documentos autorais de produção nem
dados locais do navegador; preserve-os separadamente.
