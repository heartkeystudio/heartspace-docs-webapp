# Heartspace Docs — B5: Substituição Não Destrutiva

**Versão:** 1.0  
**Origem:** Heartspace Creative Lab  
**Estado:** direção funcional aprovada pelo fundador; implementação não autorizada  
**Referência operacional:** `0.1.0-internal.12`  
**Schema vigente:** v8  
**Natureza deste registro:** síntese de referência da especificação recebida; a mensagem integral do fundador permanece a fonte em caso de divergência de redação.

## Objetivo

Permitir a evolução visual das composições sem recriar ocorrências nem perder o
trabalho narrativo. O princípio é: trocar a arte sem perder o trabalho autoral.

Recurso artístico, necessidade artística, representação visual, ocorrência e
personalização local são conceitos distintos. Compartilhar uma necessidade não
implica compartilhar representação; compartilhar representação não implica
compartilhar todas as propriedades das ocorrências.

## Experiência

- Substituir a representação pela ocorrência selecionada ou associar arte à
  necessidade e escolher explicitamente as ocorrências onde será aplicada.
  Arrastar sobre um elemento poderá ser um caminho complementar, somente se a
  diferença entre inserir e substituir for inequívoca.
- Distinguir associação de arte e aplicação na composição. Indicar arte
  necessária, disponível, parcialmente incorporada ou incorporada, sem comunicar
  produtividade, aprovação profissional ou tarefas.
- Antes da confirmação, comparar atual e proposta no palco, proporções,
  enquadramento, limites, relações espaciais, regiões interativas e alcance. A
  prévia não altera o estado autoral. Cancelamento não altera a autoria nem cria
  operação significativa.
- Enquadramento: Conter (padrão), Preencher com recorte e Redimensionar os
  limites à proporção da arte. Preservar proporções; não deformar. Manter a âncora
  definida pelo autor como referência espacial e mostrar previamente mudanças
  dimensionais relevantes.
- Substituição individual é padrão. Ocorrências relacionadas ou conjunto
  coletivo exigem escolha explícita, alcance visível e confirmação. Semelhança,
  nome, categoria ou associação à mesma necessidade nunca autorizam substituição
  automática.
- Preservar a origem provisória quando disponível. Voltar a ela é nova
  substituição, mantendo as propriedades autorais atuais; não é restauração total
  do estado anterior. Não exigir versionamento artístico permanente.

## Integridade e continuidade

Preservar, quando aplicável: identidade da ocorrência e necessidade artística;
posição, escala, rotação, âncora, grupos, ordem, visibilidade, opacidade,
bloqueio, parallax, vínculos narrativos, regiões interativas, animações,
momentos, herança e sobrescritas explícitas. Não interpretar nem reposicionar
regiões automaticamente. Sinalizar incompatibilidades espaciais, permitindo
revisão posterior sem obrigá-la para concluir uma substituição válida.

Uma substituição confirmada, individual ou coletiva, é uma única operação
reversível. Desfazer/Refazer devem preservar a coerência. Prévia, navegação,
cancelamentos e operações sem efeito não geram entrada de histórico. Falhas,
recursos inválidos, conflitos ou persistência incompleta não deixam estado
parcial nem são comunicados como sucesso.

Salvar, recuperar e reabrir `.hdocs` deve preservar a representação e relações.
Atualização do recurso original só entra na composição por decisão explícita.
Experiências já publicadas não mudam automaticamente. Artefatos de jogador usam
a representação incorporada e não expõem necessidades, anotações ou metadados
privados. Salvamento local não significa sincronização.

## Recursos, autonomia e princípios de experiência

Usar arquivos locais, recursos incorporados e bibliotecas compatíveis acessíveis
no Docs. Toda arte deve ser humana, própria ou devidamente licenciada. Não criar
dependência do Canvas ou de outros produtos, editor de imagem avançado,
gerenciamento de produção, atualização automática, versionamento artístico
completo, contratos/serviços transversais ou geração de arte por IA.

Aplicar a visão transversal Design & Experience V1: criação protagonista,
precisão funcional, acessibilidade, unidade sem uniformidade e feedback
sensorial proporcional. Não propor redesign geral nem antecipar conceitos
experimentais.

## Diretrizes aprovadas B5-01–B5-32

01 substituir sem recriar; 02 trocar pela ocorrência; 03 associar/aplicar pela
ficha; 04 arrastar complementar e inequívoco; 05 separar associar de aplicar;
06 comunicar disponibilidade e incorporação parcial; 07 Conter/Preencher/
Redimensionar sem deformação; 08 preservar proporções; 09 separar identidade da
necessidade e da representação; 10 troca individual padrão; 11 coletiva
explícita; 12 escolher ocorrências; 13 mostrar alcance; 14 preservar
personalizações e intenção; 15 preservar âncora; 16 preservar regiões e
vínculos; 17 visualizar regiões na comparação; 18 sinalizar incompatibilidade
sem ajuste silencioso; 19 permitir revisão posterior; 20 troca como uma operação
reversível; 21 autonomia do Docs; 22 arte humana/própria/licenciada; 23 trocar
provisória ou incorporada; 24 atualizar somente mediante decisão; 25 publicação
independente; 26 experimentar antes; 27 cancelar sem alteração; 28 manter origem
provisória quando disponível; 29 sem versionamento completo; 30 proteção contra
falha e parcialidade; 31 persistência, recuperação e exportação fiéis; 32 sem
novos contratos, dependências obrigatórias ou gerenciamento de produção.

## Aceite integrado

Validar troca de placeholders e arte incorporada sem recriar ocorrência;
associação sem aplicação; disponibilidade; comparação/cancelamento; os três
enquadramentos; proporções, âncora e relações espaciais; escopo individual e
coletivo explícito; preservação de propriedades, narrativa e regiões; histórico;
falhas sem estado parcial; retorno à origem provisória; salvar/fechar/reabrir
`.hdocs`; fidelidade em destino compatível; privacidade; uso autônomo do Docs.

O exercício de referência é uma pequena composição point-and-click com
representações provisórias, necessidades, regiões e escolhas, evoluída com arte
humana em ocorrências individuais e explicitamente compartilhadas em sequências
distintas, com comparação, cancelamento, confirmação, desfazer/refazer, round-trip
físico e verificação de exportação.

## Perguntas para avaliação técnica

Reutilização dos formatos de mídia e recursos; suficiência do schema v8;
identidade e escopo de representações; histórico, atomicidade, persistência e
recuperação em substituições coletivas; enquadramento e continuidade espacial;
momentos, animações e herança; revisão de regiões; preservação da origem
provisória e armazenamento; fidelidade dos destinos e limites de desempenho.

Qualquer evolução incompatível requer evidência e autorização específica prévia.
Não presumir contratos, sincronização, migrações ou integração. OI-27 permanece
aberta; sincronização remota v2–v8 continua bloqueada.
