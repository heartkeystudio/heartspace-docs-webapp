# Heartspace Docs 0.1.0-internal.15

Entrega interna de B5.3 — substituição coletiva de representações artísticas,
baseada na referência `0.1.0-internal.14`. O formato autoral permanece v10.

## Incluído

- Substituição coletiva, explícita e reversível de representações artísticas em
  ocorrências selecionadas, inclusive entre documentos.
- Preservação das ocorrências excluídas da seleção, das ocorrências independentes
  e dos estados narrativos não alterados pela operação.
- Consulta contextual do alcance, representação de destino e enquadramento por
  ocorrência antes da confirmação.
- Registro da substituição como uma operação no histórico autoral da Cena,
  mantendo a continuidade com movimentações anteriores.
- Salvamento local da alteração e compatibilidade com o formato autoral v10.

## Aceite funcional

O fundador aceitou os quatro cenários de B5.3:

- T01 — substituição coletiva: aprovado com ressalvas.
- T02 — histórico autoral: aprovado.
- T03 — persistência física: aprovado.
- T04 — experiência HTML exportada: aprovado.

O aceite reúne as evidências do especialista e a validação final do fundador;
os quatro resultados não representam uma única execução automatizada. A
verificação operacional de histórico na interface confirmou Undo/Redo em ordem
cronológica para movimentação e substituição. O fundador confirmou também
salvamento e reabertura do `.hdocs` e a experiência HTML exportada.

Os testes direcionados de B5.3 e de exportação HTML são registrados
separadamente na entrega. O projeto de teste foi descartável; documentos
autorais de produção não fazem parte do pacote.

## Pendências conhecidas

- **P01 — Prévia contextual de regiões interativas:** não demonstrada
  satisfatoriamente no comparador coletivo. Encaminhada a B6, preservando o
  requisito B5.3-26.
- **P02 — Resumo do alcance:** a apresentação quantitativa completa antes da
  confirmação não foi confirmada. Encaminhada a B6 para verificação e adequação,
  preservando B5.3-16 e B5.3-33.
- **P03 — Histórico da descrição da ficha:** comportamento inconclusivo. Não foi
  demonstrado que seja regressão de B5.3 e não se declara sua resolução.
- **P04 — Ergonomia:** organização dos comparadores, hierarquia visual,
  rolagem, nomenclatura, indicadores de placeholder, legibilidade e descoberta
  de comandos ficam para a concepção de B6.

Essas pendências não são funcionalidades integralmente validadas.

## Compatibilidade e limites

- Não há mudança do formato autoral: permanece v10.
- A sincronização remota dos schemas v2–v10 continua bloqueada sob OI-27;
  salvamento local não significa sincronização concluída.
- Esta entrega não altera contratos transversais, não realiza migração e não
  inicia B6.
- A referência `.14` permanece disponível e inalterada.

## Utilização e recuperação

Extraia o ZIP preservando os caminhos e sirva `index.html` por HTTP local; não
abra o arquivo por `file://`. Confira `VERSION.json`, `SHA256SUMS` e
`PACKAGE_SHA256SUMS` antes de usar. Para recuperar o código, use o bundle
`heartspace-docs-0.1.0-internal.15.bundle` e siga `RECUPERACAO.md` no registro
local de entrega. A referência `.14` permanece preservada nesse bundle e em
sua entrega anterior.

Pacotes e bundles não contêm documentos autorais de produção nem dados locais do
navegador. A entrega reside no armazenamento local do projeto e não constitui
backup fisicamente independente.
