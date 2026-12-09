# B6.5 — Resultados e aceite

**Entrega candidata:** `0.1.0-internal.24`
**Base:** `0.1.0-internal.23`
**Formato autoral:** v10

## Escopo entregue

- Comparação e substituição individual e coletiva com comandos identificáveis e distinção entre consultar uma ocorrência e incluí-la na operação.
- Ocorrências organizadas por documento e sequência, com nomes repetidos distinguíveis e sem expor IDs técnicos.
- Prévia visual da representação atual, da proposta e do contexto; opções Conter, Preencher e Redimensionar com validação da prévia.
- Resumo contínuo de alcance, seleção hierárquica e filtros de atenção, mantendo estados afetados, herdados e preservados compreensíveis.
- Regiões interativas visíveis na prévia contextual, sem ativar interação autoral.
- Confirmação, cancelamento e histórico existentes preservados; ocorrências independentes, não selecionadas ou bloqueadas permanecem respeitadas.

## Pendências corrigidas

### B5.3-P01 — Regiões interativas

Encerrada. A prévia contextual identifica e apresenta as regiões relevantes junto à representação consultada. A consulta não as move nem as redimensiona.

### B5.3-P02 — Resumo do alcance

Encerrada. O total selecionado e o alcance estimado permanecem visíveis durante seleção e consulta.

### B6.5-P01 — Layout e legibilidade

Encerrada após correção localizada da hierarquia documento → sequência → ocorrência, uso da largura disponível, redução de rolagem interna e organização dos comandos. A prévia contextual sem consulta passou a explicar como consultar, em vez de exibir uma área vazia.

### B6.5-P02 — Consultar sem resposta

**Causa identificada:** a atualização da prévia usava `candidate` fora do escopo declarado; a exceção interrompia a renderização. Além disso, o seletor procurava `.scene-canvas` dentro do quadro da prévia, embora o renderizador use a camada `.narrative-scene-media`. O primeiro item elegível também podia ser escolhido implicitamente, tornando uma consulta pouco perceptível.

**Correção:** declarar a referência da representação proposta no escopo correto; aplicar a classe contextual à camada produzida pelo renderizador; mostrar um estado vazio orientativo antes da consulta; e separar a ação Consultar da seleção por caixa de seleção. A consulta agora informa ocorrência, documento e sequência, expõe os estados narrativos e destaca regiões interativas sem alterar a seleção ou o resumo do alcance.

**Evidência operacional:** na fixture v10 descartável em navegador, Consultar atualizou a prévia e o estado acessível, mostrou a região “Porta interativa” e o aviso de preservação de sua posição. Após marcar a ocorrência e consultar novamente, a seleção continuou marcada e o resumo permaneceu inalterado. A abertura inicial mostrou a orientação de consulta. A fixture usou uma operação de escrita desabilitada; nenhum documento autoral foi modificado.

## Aceite autoral

O fundador aprovou os oito cenários previstos para B6.5:

| Cenário | Resultado |
| --- | --- |
| T01 — Descoberta e identificação | Aprovado com ressalvas visuais |
| T02 — Seleção, consulta e resumo | Aprovado |
| T03 — Comparação visual e regiões | Aprovado |
| T04 — Enquadramentos e prévia | Aprovado |
| T05 — Estados narrativos | Aprovado |
| T06 — Cancelamento e substituição individual | Aprovado |
| T07 — Substituição coletiva e histórico | Aprovado |
| T08 — Salvamento, reabertura e publicação | Aprovado |

A rodada final do fundador exercitou uma ocorrência elegível e uma bloqueada na substituição coletiva. Múltiplas ocorrências elegíveis, representações independentes, filtros de atenção e seleção hierárquica não foram integralmente repetidos pelo fundador nesta rodada; há evidências técnicas e autorais acumuladas anteriormente, mas elas são distintas do reteste final.

## Verificações desta consolidação

- `node --check scene-composer.js`: aprovado.
- `node --test tests/b5-3-collective.test.cjs tests/b624-library-fixes.test.cjs`: aprovado para os dois arquivos direcionados.
- `git diff --check`: aprovado.
- Fixture descartável executada na interface do comparador: consulta contextual, status da ocorrência, presença das regiões, seleção e resumo sem alteração.
- Os testes automatizados verificam trechos de comportamento e estrutura; não são apresentados como substitutos da validação manual ou do aceite do fundador.

## Limitações aceitas

- Diferenças proporcionais na renderização dos textos das prévias.
- Espaçamento e acabamento visual de alguns controles.
- Identificação ainda insuficiente de ocorrências com nomes iguais fora do comparador coletivo.
- Indicadores autorais em determinadas prévias internas.
- O reteste autoral final não repetiu integralmente todos os subcenários da matriz.

Essas limitações foram aceitas e não bloqueiam a consolidação. P01 e P02 de B5.3 estão encerradas; B5.3-P03, histórico da descrição da ficha, permanece inconclusiva e não foi declarada resolvida.

## Compatibilidade e continuidade

Formato v10 preservado. Contratos e sincronização não foram alterados. Não houve push nem publicação. Esta entrega encerra B6.5 e, após consolidação, B6 e a etapa B. A etapa C não foi iniciada.
