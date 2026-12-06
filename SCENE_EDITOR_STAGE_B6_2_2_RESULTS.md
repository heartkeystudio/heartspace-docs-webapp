# B6.2.2 — Registro de implementação e aceite

Base: `0.1.0-internal.17`. Entrega candidata/consolidada: `0.1.0-internal.18`.
Formato autoral preservado: v10.

## Resultado funcional

O fundador aprovou T01–T10, incluindo P01–P06 nos cenários exercitados. A
implementação reorganiza os comandos existentes nas oito famílias autorizadas,
coordena o estado indicado com a ferramenta efetiva do compositor e mantém as
preferências de ferramenta separadas do conteúdo autoral.

As correções incluídas cobrem inserção posicionada e cancelável (P01), modos de
criação geométrica por clique/arraste (P02), foco e substituição do texto
provisório (P03), fidelidade inicial do Lápis e dimensões estreitas (P04),
indicadores de transformação condicionados à ferramenta ativa (P05) e localização
de “Mostrar caixa de diálogo” no Inspetor (P06).

## Verificações registradas

- Aceite autoral do fundador: 10/10 cenários aprovados.
- P06: interface real conferida; Inserir não apresenta a caixa de diálogo. A
  opção no Inspetor alternou a prévia e foi restaurada ao valor original.
- P04: conferência operacional anterior registrou gestos curtos horizontal e
  vertical em 39% e 45%; os extremos renderizados acompanharam o arraste. Os
  traços de validação foram desfeitos.
- Sintaxe JavaScript e integridade do patch: verificações direcionadas passaram.
- Os cenários já aceitos não foram repetidos integralmente durante a
  consolidação.

## Ressalvas de cobertura

- Inserção de imagens pelo seletor nativo não verificada especificamente.
- Ocultação dos indicadores de seleção nas demais ferramentas contínuas sem
  cobertura operacional integral.
- Persistência da última ferramenta entre sessões reservada à etapa de
  preferências de ambiente.
- As direções criativas enumeradas no aceite permanecem adiadas; B6.2.3 não foi
  iniciada.

## Compatibilidade e entrega

Não houve alteração do formato v10, contratos transversais ou sincronização.
`0.1.0-internal.17` permanece disponível como referência. Esta entrega não foi
enviada ao remoto nem publicada. Os hashes, o estado Git e a recuperação da
consolidação estão no registro local `.local-deliveries/0.1.0-internal.18/`.
