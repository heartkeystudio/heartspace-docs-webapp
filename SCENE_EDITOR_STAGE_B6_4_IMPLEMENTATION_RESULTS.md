# B6.4 — Recursos e fichas: resultados da implementação

## Escopo entregue

A interface de Cena e Recursos foi refinada para contextualizar necessidades
artísticas, suas ocorrências, representações disponíveis, representações
incorporadas e referências autorais. Seções complementares e operações menos
frequentes são apresentadas progressivamente. O acesso à ficha pelo elemento
selecionado preserva o contexto da composição.

PLACEHOLDER permanece um indicador autoral de uma ocorrência provisória. A
indicação desaparece quando a representação foi efetivamente aplicada. A
aparência publicada não recebe esse metadado autoral.

## B6.4-P01

### Causa

O controle de placeholder usava, inclusive em schema v10, a lógica legada que
adicionava a lista de necessidades à apresentação da sequência e salvava essa
representação como se fosse um formato anterior. Em v10, necessidades artísticas
pertencem ao registro do projeto e a ocorrência deve ser criada ou desvinculada
pelas operações de autoria do projeto. A gravação inválida deixava o controle
aparentemente marcado, mas sem a associação válida: o indicador não surgia e a
reconstrução de Cena falhava após a troca de área.

### Correção

Para schema v7 ou posterior, a marcação chama a operação existente de criação e
vínculo de necessidade para a ocorrência; a desmarcação usa a operação existente
de desvinculação. A identidade, a geometria e as demais propriedades do elemento
permanecem sob os mecanismos normais do projeto e do histórico. O tratamento
legado permanece restrito a schemas anteriores.

### Evidência operacional

Em cópia v10 descartável, a versão anterior foi comparada com a corrigida pela
interface real:

1. Antes: marcar o retângulo não apresentava PLACEHOLDER; a interface informava
   falha ao salvar localmente. Após Escrever → Cena, restavam somente o cabeçalho
   e o fundo preto no lugar do ambiente de Cena.
2. Depois: marcar apresentou PLACEHOLDER imediatamente e informou que a
   necessidade foi criada e vinculada em uma operação reversível.
3. Escrever → Cena manteve o palco funcional, o retângulo e sua seleção.
4. Desmarcar retirou o indicador, preservou o retângulo e deixou a necessidade
   disponível na lista de vínculos.
5. Undo/Redo da marcação e da desvinculação restauraram, respectivamente, os
   vínculos e indicadores esperados.

A fixture foi aberta numa origem local isolada, separada do `localhost:8000` do
projeto autoral. Nenhum arquivo de obra foi modificado.

## Verificações técnicas

- `node --check scene-composer.js`: aprovado.
- `node tests/b624-library-fixes.test.cjs`: 10/10 aprovados.
- `node tests/b5-2-representations.test.cjs`: 15/15 aprovados.
- `node tests/stage0-compatibility.test.cjs`: 39/39 aprovados.
- `git diff --check`: aprovado.
- Validação manual comparativa na fixture v10: aprovada para os fluxos acima.

O aceite do fundador de T01–T06, incluindo salvamento, reabertura e publicação,
foi recebido. Salvamento físico, reabertura e publicação não foram repetidos
manualmente nesta rodada de consolidação.

## Compatibilidade e limitações

O formato v10, os contratos e a sincronização permanecem inalterados. A prova
operacional de P01 cobriu uma ocorrência retangular em fixture descartável; não
constitui uma nova auditoria abrangente das modalidades de recursos.

Comparadores, identificação de ocorrências com nomes iguais e seus refinamentos
ergonômicos permanecem reservados a B6.5. Os refinamentos visuais não
impeditivos registrados pelo fundador permanecem pendentes.
