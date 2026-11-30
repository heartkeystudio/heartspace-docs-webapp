# Heartspace Docs 0.1.0-internal.12

Entrega interna de B4.3 — Referências e anotações artísticas, baseada na
referência `0.1.0-internal.11`.

## Incluído

- Referências explícitas entre necessidades artísticas e anotações autorais
  existentes, mantendo a identidade e a origem da anotação sem copiar seu
  conteúdo.
- Consulta do conteúdo atualizado da anotação original, localização da origem,
  desassociação reversível e indicação de referências indisponíveis.
- Persistência opt-in no schema v8, com confirmação de evolução, rejeição segura
  de formatos incompatíveis, sem downgrade automático e com bloqueio de
  sincronização remota.
- Exclusão das referências e dos metadados privados de autoria dos artefatos
  destinados ao jogador.

## Evidências

- A avaliação manual do fundador confirmou associação de anotações às
  necessidades, consulta e localização da anotação original, preservação da
  referência após exclusão da anotação e restauração por Desfazer, além de
  desassociação com Desfazer/Refazer e atualização imediata.
- O fundador confirmou o ciclo com arquivo físico `.hdocs`: anotações,
  necessidades, ocorrências e referências permaneceram após salvar e reabrir.
- A bateria automatizada e as verificações direcionadas de B4.3 foram concluídas
  antes desta consolidação; não foram repetidas nesta etapa. A integridade do
  commit, tag, pacote e materiais de recuperação foi verificada separadamente.
- Um incidente anterior de possível perda de dados não se reproduziu no teste
  controlado. Sua causa permanece indeterminada; esta evidência não demonstra
  que uma falha tenha sido corrigida nem elimina a possibilidade de recorrência.

## Limitações conhecidas

- Após excluir uma anotação, sua disponibilidade na ficha da necessidade só é
  atualizada depois de sair e retornar à Cena. Desfazer atualiza imediatamente.
- A edição de anotações existentes não foi verificada manualmente.
- As deficiências de ergonomia, precisão e interação dos instrumentos B2 e B3
  ficam registradas como propostas de trabalho futuro para B6.
- A sincronização remota para os schemas v2–v8 permanece bloqueada e sob
  acompanhamento de OI-27. Salvamento local não significa sincronização.
- A política geral de evolução do formato e as limitações ambientais aceitas
  continuam conforme registros anteriores.

Geração de arte por inteligência artificial permanece explicitamente excluída.

## Utilização e recuperação

Extraia o ZIP preservando os caminhos e sirva `index.html` por HTTP local; não
abra por `file://`. Confira `VERSION.json`, `SHA256SUMS` e
`PACKAGE_SHA256SUMS`. O registro local da entrega contém pacote, bundles Git,
backup pré-consolidação, manifestos e instruções de recuperação. A tag
`0.1.0-internal.11` permanece como referência anterior. Pacotes e bundles não
incluem documentos autorais de produção nem dados locais do navegador; preserve-
os separadamente.
