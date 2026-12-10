# Recuperação e validação da .25

Base: `0.1.0-internal.24` (`8a7ca3b71fa1ee31940e0ffb236ef1dbb9d181bd`).

## Recuperado

- Apresentação de Escrever, controles, marcadores narrativos e margem.
- Projeção canônica das escolhas e edição contextual de seus destinos.
- Correção .25-P01 em `index.html`: recalcula a faixa viva do comando slash, remove o texto de comando antes de inserir o bloco e usa um marcador de inserção para posicionar o cursor.
- Verificadores canônicos existentes em `tests/canonical-writing-projection.test.cjs` e `tests/canonical-writing-browser.js`.

## Validação direcionada

- `node --test tests/canonical-writing-projection.test.cjs`: passou (1/1).
- Interface real da cópia isolada: digitar `/esc` abriu Escolha no menu; Enter removeu `/esc`, criou um bloco de escolha editável e focou a pergunta inicial. Undo removeu o bloco; Redo restaurou o bloco.
- Validações anteriores de Escrever foram reutilizadas; não foram repetidas.

## Separação

A candidata foi reconstruída sobre uma extração limpa da base .24 e recebeu apenas as alterações selecionadas de `index.html` e `production-workspaces.js`, além dos dois verificadores acima. Não contém alterações de `narrative-html.js`, `narrative-media.js`, `narrative-runtime.js`, testes E-ink, integração Docs–Website ou provas experimentais de continuidade editorial.

Formato v10, contratos e sincronização inalterados. Nenhum projeto autoral foi usado; a validação de interface ocorreu em documento local descartável sob origem/porta de teste.
