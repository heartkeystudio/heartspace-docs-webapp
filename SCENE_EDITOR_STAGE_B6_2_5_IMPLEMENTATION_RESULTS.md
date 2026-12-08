# Scene Editor B6.2.5 — Resultado da implementação

**Versão candidata:** 0.1.0-internal.21
**Base:** 0.1.0-internal.20
**Estado:** aceita pelo fundador; consolidação autorizada como `0.1.0-internal.21`

## Implementação

- A barra de ferramentas mantém oito famílias estáveis. O botão principal ativa a última ferramenta da família; seta para baixo, clique direito e pressão prolongada abrem as alternativas. A navegação do menu e a indicação da ferramenta ativa são acessíveis por teclado.
- A concentração é um modo autoral independente do Zen e de Testar. Oculta a interface periférica, mantém palco, histórico e controles persistentes de ferramentas e saída. A barra temporária é vertical e sobreposta, sem alterar a geometria do palco, e recolhe após a escolha.
- O zoom oferece Auto, 50%, 75%, 90%, 100%, 110%, 125%, 150% e 200%, preservando os controles de ampliação/redução e o estado manual durante mudanças do espaço disponível.
- O palco permite selecionar e mover um elemento no mesmo arraste, editar texto visual por duplo clique e remover em conjunto os elementos selecionados e desbloqueados com Delete ou Remover. A edição textual direta usa o histórico existente; Esc cancela o texto ainda não confirmado.
- A hierarquia de Esc considera edição e gestos ativos, menus, ferramenta e seleção. Espaço ativa temporariamente panorâmica quando o foco está no palco; controles e campos preservam seus próprios comandos.
- A seleção textual foi limitada à interface de ferramentas e painéis; campos editáveis e conteúdo textual do palco continuam selecionáveis.
- As transições de abertura e recolhimento dos painéis respeitam movimento reduzido.

## Arquivos alterados nesta implementação

- `scene-workspace.js`
- `scene-composer.js`
- `assets/docs/scene-workspace.css`

O formato v10, contratos compartilhados e sincronização não foram alterados. As mudanças de zoom e concentração pertencem à visualização e à preferência do ambiente; não acrescentam campos ao documento.

## Validação executada

**Verificações técnicas:**

- `node --check scene-workspace.js` e `node --check scene-composer.js` — aprovados.
- `tests/b624-library-fixes.test.cjs` — 6/6 aprovados.
- `tests/narrative-media.test.cjs` — 14/14 aprovados.
- `tests/narrative-html.test.cjs` — 28/28 aprovados.
- `tests/stage0-history.test.cjs` — 31/31 aprovados.
- `tests/stage0-compatibility.test.cjs` — 39/39 aprovados.
- `tests/stage0-inheritance.test.cjs` — 15/15 aprovados.
- `git diff --check` — aprovado.

Essas suítes cobrem integridade, histórico, compatibilidade, herança, mídia e publicação existentes. Não equivalem a uma matriz automatizada específica dos 32 critérios B6.2.5.

**Operação no navegador:**

- Na aplicação em `localhost:8000`, confirmei as oito famílias, presets de zoom, abertura de família por teclado, fechamento por Esc, ocultação das regiões periféricas em concentração, presença dos dois controles fixos e permanência da caixa do palco ao abrir a barra temporária.
- Na fixture descartável da etapa 0, confirmei edição direta de texto, cancelamento por Esc, confirmação por saída do campo, Undo/Redo e retorno final ao texto original. Também confirmei seleção e movimentação em um único arraste de uma região clicável e desfiz o movimento.
- Na mesma fixture, confirmei remoção por Delete, Undo e Redo; o elemento foi restaurado ao final da verificação.
- As interações na obra aberta em `localhost:8000` foram limitadas à inspeção e à edição cancelada. Não alterei seu conteúdo autoral.

## Validação autoral ainda necessária

Não foram exercitados manualmente todos os critérios de aceitação. Permanecem pendentes para o fundador: arraste de seleção mista com itens bloqueados, panorâmica temporária por Espaço, saída e restauração de concentração com painel adaptado, teste ampliado de foco por teclado nas famílias, salvamento/reabertura física após mudanças B6.2.5 e acessibilidade em dimensões reduzidas. A remoção seletiva com item bloqueado foi verificada na interface nesta rodada. Os testes existentes de compatibilidade e publicação não substituem esses cenários operacionais.

### B6.2.5-P01 — Precisão da movimentação coletiva

**Causa:** a posição inicial e a posição atual do cursor já estavam expressas como percentuais da superfície. O ramo de movimentação coletiva dividia novamente essa diferença pelas dimensões em pixels do palco, reduzindo o movimento conforme a escala visual.

**Correção:** aplicar diretamente a diferença percentual aos elementos selecionados. A movimentação individual, os limites, a checagem de bloqueios e o commit existente não foram modificados.

**Verificação operacional na fixture descartável:**

- Auto (palco a 50%): arraste de 50 × 30 px moveu visualmente os dois elementos selecionados em aproximadamente 50 × 30 px.
- Zoom manual 100%: arraste de 30 × 20 px moveu os dois elementos em aproximadamente 30 × 20 px.
- As distâncias relativas entre os elementos foram mantidas nos dois casos.
- Undo restaurou a posição anterior; Redo reproduziu o arraste; um Undo final deixou a fixture no estado original.

O ensaio confirma o caso de movimentação coletiva em Auto e 100% na fixture usada. A cobertura de extremos de zoom e outros contextos continua delimitada pelas pendências acima e pela validação autoral.

### B6.2.5-P02 — Seleção com itens bloqueados e desbloqueados

**Causa:** o início de qualquer transformação coletiva era barrado se a seleção contivesse ao menos um elemento bloqueado. O mesmo bloqueio era aplicado aos comandos direcionais. Para a translação, a seleção não precisa ser inteiramente transformável; já rotação e escala continuam exigindo que todos os itens estejam desbloqueados. Os comandos direcionais também dependem de limites geométricos, que não existem quando resta apenas um elemento desbloqueado.

**Correção:** na movimentação, tanto por arraste quanto pelos comandos direcionais, calcular os itens desbloqueados e transformar somente esses IDs. A seleção completa permanece intacta. Rotação e escala continuam sendo recusadas para a seleção mista. A remoção coletiva já usava a separação de bloqueados e desbloqueados e foi mantida.

**Verificação operacional na fixture descartável:** selecionei `Texto` (bloqueado) e `Porta` (desbloqueado). O comando `Mover seleção à direita` levou `Porta` de X 20% para 21%, mantendo `Texto` em X 50%, Y 20% e ambos selecionados. Undo restaurou X 20%; Redo restaurou X 21%. `Remover` excluiu somente `Porta`, preservou `Texto` bloqueado e manteve-o selecionado; um Undo restaurou `Porta`.

**Limitação:** a automação do navegador não concluiu um arraste no palco nesta rodada: não houve deslocamento nem mesmo no controle individual, embora a interface tenha recebido o início do gesto. Assim, a translação de seleção mista por arraste deve ser confirmada pelo fundador. O comportamento pelos comandos direcionais e a remoção seletiva foram observados na interface real. A fixture descartável foi restaurada visualmente ao estado inicial; documentos autorais não foram usados.

### B6.2.5-P03 — Confirmação da edição textual direta

**Causa:** a edição direta dependia do evento `blur` do conteúdo. Clicar em uma área vazia do próprio palco não garante perda de foco, pois esse alvo não é focalizável.

**Correção:** ao receber um clique do palco fora do texto em edição, confirmar a edição antes de processar o novo alvo. Cliques dentro do texto continuam mantendo a edição ativa; no clique sobre outro elemento, o fluxo normal de seleção prossegue.

**Verificação operacional na fixture descartável:** editar o texto `Texto`, clicar em uma área vazia confirmou a mudança e encerrou o campo; em seguida, clicar na `Porta` confirmou a edição e selecionou a Porta. Não foi usado documento autoral.

**Anotações textuais:** criar e digitar em uma nota, depois clicar em outra área vazia confirmou a nota e a tornou visível na lista. Como a família Anotação permanece ativa para criação contínua, esse clique abriu uma nova caixa vazia; portanto, o comportamento visual não é igual ao encerramento da edição de texto direto. Não foi alterada a semântica da ferramenta de anotações.

#### Correção residual — cancelamento por Esc

**Causa:** a confirmação imediata no evento `blur` podia competir com o cancelamento por Esc. Se a perda de foco fosse processada antes de o cancelamento encerrar a sessão, o rascunho era confirmado.

**Correção:** o `blur` agora agenda a confirmação para o fim do evento atual. A sessão só é confirmada se ainda for a mesma sessão ativa. No editor de anotações, um identificador de geração invalida confirmações adiadas quando Esc fecha a sessão. Assim, eventos de perda de foco antigos não salvam conteúdo depois do cancelamento.

**Verificação operacional em fixture v6 descartável:**

- Texto visual: substituí `Porta de teste` por um rascunho e pressionei Esc. O campo encerrou e o palco voltou a mostrar `Porta de teste`.
- Anotação existente: substituí `Nota original P03` por um rascunho e pressionei Esc. O campo encerrou e a anotação manteve `Nota original P03`.
- Histórico: após os dois cancelamentos, a fixture reportou `histórico=0; refazer=0`.
- Confirmação preservada: clicar numa área vazia confirmou uma edição de texto; Ctrl+Enter confirmou uma edição de anotação. Essas duas confirmações produziram exatamente duas entradas de histórico.
- Também cancelei a criação de uma nota vazia com Esc; nenhum resíduo foi criado e o histórico permaneceu vazio.

A fixture v1 foi preservada; o teste de anotação existente usou uma cópia v6 descartável, porque esse recurso requer o formato v6. Nenhum projeto autoral foi aberto ou alterado.

**Verificações técnicas:** `node --check scene-composer.js`; `node --test tests/stage0-history.test.cjs tests/narrative-html.test.cjs` (2 arquivos aprovados); `git diff --check`.

### Pendências P04–P08 e aceite final

O fundador aprovou os 12 testes previstos e encerrou P01–P08. Para a consolidação, ficam registradas as ressalvas de evidência abaixo, sem reabrir itens aceitos:

- **P04 — interação com o palco:** a recuperação da inserção, seleção e movimentação individual/coletiva foi aceita pelo fundador após validação operacional. A automação nesta consolidação não repetiu essa matriz.
- **P05 — atalhos de histórico:** os atalhos Ctrl+Z/Refazer e operações consecutivas foram aceitos no cenário autoral. O agregador automatizado não pôde ser executado nesta consolidação por `EPERM` ao iniciar subprocessos.
- **P06 — seleção múltipla de textos e anotações:** comportamento aprovado pelo fundador; não houve nova confirmação automatizada nesta rodada.
- **P07 — Espaço sobre o controle de zoom:** a correção direcionada registra a modalidade de entrada e a posição do ponteiro para distinguir foco de teclado de foco mantido após interação por mouse. A automação de navegador não reproduziu integralmente a sequência exata do fundador; P07 foi aceita autoralmente, e esta ressalva permanece explícita.
- **P08 — deslocamento vertical ao concluir panorâmica:** aprovado autoralmente. Não foi feita alteração específica no cálculo de panorâmica nesta rodada. O ensaio automatizado não confirmou a sequência simultânea Espaço + arraste; portanto, a aprovação registrada é a do fundador, não uma confirmação automatizada independente.

## Encerramento autorizado

Em 08/12/2026, o fundador autorizou a consolidação da B6.2.5 como `0.1.0-internal.21`, após aprovação autoral dos 12 testes e encerramento das pendências P01–P08. Esta consolidação não altera o formato v10, contratos ou sincronização. A melhoria de precisão geométrica mediante Shift permanece reservada e não bloqueia esta entrega.

A tentativa do agregador `node tests/run-stage0.cjs --strict-known` nesta rodada terminou com `EPERM` (`spawnSync /usr/bin/node-22`); os testes filhos não iniciaram nessa execução. Verificações sintáticas direcionadas e `git diff --check` foram executadas separadamente. Os cenários acima sem confirmação automatizada não são apresentados como testes automatizados aprovados.

Não houve push ou publicação. B6.3 não foi iniciada.

## Encerramento

A implementação está disponível na candidata local `.21` para validação autoral. Não foi criado commit de entrega, tag ou pacote, e não houve push ou publicação. A aceitação dos 32 critérios permanece com o fundador.
