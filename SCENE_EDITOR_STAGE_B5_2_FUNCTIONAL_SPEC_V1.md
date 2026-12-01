# HEARTSPACE DOCS
## Especificação Funcional — B5.2: Associação e Continuidade Artística

**Versão:** 1.0  
**Origem:** Heartspace Creative Lab  
**Destinatário:** Especialista Heartspace Docs  
**Estado:** Direção funcional aprovada pelo fundador  
**Referência operacional:** `0.1.0-internal.13`  
**Formato autoral vigente:** Schema v9  
**Natureza:** Complemento à especificação funcional geral de B5

---

## 1. Objetivo

Ampliar a substituição não destrutiva de representações, permitindo organizar recursos artísticos, associá-los às necessidades existentes e incorporá-los individualmente às composições narrativas.

Completar a experiência de substituição individual iniciada no primeiro incremento de B5, preservando a identidade das ocorrências, o patrimônio artístico e as intenções autorais.

**Princípio fundamental: disponibilizar arte é diferente de decidir utilizá-la.**

## 2. Experiência pretendida

O autor deverá conseguir:

- Receber arte antes, durante ou depois da composição narrativa.
- Associar diferentes representações a uma necessidade artística.
- Consultar a disponibilidade e utilização dessas representações.
- Escolher qual representação utilizar em determinada ocorrência.
- Experimentar diferentes enquadramentos antes da confirmação.
- Substituir artes anteriormente incorporadas.
- Retornar à representação provisória sem perder alterações posteriores.
- Reorganizar seu patrimônio artístico sem comprometer as composições existentes.
- Salvar e reabrir o projeto preservando tanto as artes utilizadas quanto aquelas ainda disponíveis para utilização.

A experiência deverá respeitar o princípio vigente:

**Criar primeiro. Organizar, relacionar e detalhar quando necessário.**

## 3. Continuidade com o primeiro incremento

A referência `0.1.0-internal.13` estabeleceu:

- Identidade própria da representação.
- Substituição individual de placeholder nativo por imagem.
- Preservação da ocorrência original.
- Enquadramento Conter.
- Cancelamento sem alteração autoral.
- Histórico reversível.
- Registro da origem provisória.
- Persistência física em `.hdocs`.
- Exportação da representação incorporada.
- Schema v9 local e opt-in.

Essas capacidades devem ser preservadas e reaproveitadas.

As limitações funcionais registradas durante o aceite da `.13` deverão ser consideradas neste incremento, sem antecipar a substituição coletiva.

## 4. Identidades e responsabilidades

Manter a distinção funcional entre:

**Necessidade artística:** intenção ou demanda de representação registrada pelo autor.

**Representação:** interpretação visual que pode atender a uma necessidade artística.

**Recurso visual:** conteúdo utilizado pela representação.

**Ocorrência:** utilização concreta de uma representação dentro da composição.

**Personalização local:** propriedades e intenções específicas de uma ocorrência ou momento narrativo.

Uma necessidade poderá possuir múltiplas representações.

Uma representação poderá ser utilizada em múltiplas ocorrências.

Diferentes representações poderão utilizar o mesmo recurso visual sem necessariamente compartilhar identidade artística.

A igualdade de nome, arquivo ou conteúdo não deverá determinar automaticamente identidade ou compartilhamento.

Essas distinções não constituem uma determinação de arquitetura ou estrutura de armazenamento.

## 5. Associação artística

Permitir associar representações às necessidades artísticas por três caminhos:

- Importação de arquivos locais compatíveis.
- Reutilização de recursos disponíveis na biblioteca do projeto.
- Associação de representações existentes na composição.

A associação deverá ser possível mesmo quando a necessidade ainda não possuir ocorrências.

Associar uma representação não deverá modificar automaticamente nenhuma composição.

O autor poderá associar múltiplas artes à mesma necessidade, sem exigir uma hierarquia avançada de variantes.

A reutilização de recursos existentes não deverá exigir nova importação desnecessária.

## 6. Organização das representações

A ficha artística deverá permitir consultar e organizar as representações associadas.

Considerar como informações fundamentais:

- Nome da representação.
- Miniatura.
- Recurso visual associado.
- Descrição opcional.
- Origem, quando disponível.
- Ocorrências que utilizam a representação.

O preenchimento deverá ser progressivo.

O nome do arquivo poderá servir como identificação inicial, evitando formulários obrigatórios durante a importação.

Não exigir campos especializados de perspectiva, iluminação, emoção, estilo ou estado artístico.

Essas características poderão ser descritas livremente pelo autor.

Alterações descritivas não deverão modificar a aparência das composições.

## 7. Disponibilidade e incorporação

Distinguir duas dimensões de informação.

### 7.1. Disponibilidade artística

Informa quais representações estão disponíveis para utilização.

Uma necessidade poderá possuir arte disponível mesmo sem ocorrências associadas.

### 7.2. Incorporação na composição

Informa quais ocorrências utilizam representações artísticas e quais permanecem em blocagem.

Os indicadores deverão ser derivados das relações e utilizações efetivas.

Considerar situações como:

- Arte ainda não disponível.
- Arte disponível, mas não aplicada.
- Arte parcialmente incorporada.
- Arte incorporada nas ocorrências pertinentes.

Uma necessidade sem ocorrências não deverá ser apresentada como integralmente incorporada apenas por possuir arte disponível.

A incorporação integral não representa conclusão, aprovação ou qualidade da produção artística.

Não transformar esses indicadores em um sistema de gerenciamento de tarefas.

## 8. Aplicação individual

Permitir aplicar uma representação por dois caminhos principais.

### 8.1. Pela composição

O autor seleciona uma ocorrência, consulta as representações disponíveis e escolhe aquela que deseja utilizar.

### 8.2. Pela ficha artística

O autor seleciona uma representação disponível e identifica a ocorrência na qual deseja aplicá-la.

Ambos os caminhos deverão convergir para uma experiência consistente de comparação, enquadramento, confirmação e cancelamento.

A aplicação deverá permanecer individual neste incremento.

As demais ocorrências deverão permanecer inalteradas, mesmo quando compartilham necessidade, representação ou recurso visual.

## 9. Substituição de representações incorporadas

A substituição não deverá se limitar à transição entre placeholder e imagem.

Permitir substituir uma representação artística anteriormente incorporada por outra representação compatível.

Adotar nomenclatura independente do tipo de representação atual, como “Substituir representação...”.

Preservar as propriedades autorais estabelecidas na especificação geral de B5.

A substituição individual não deverá modificar silenciosamente a representação compartilhada de outras ocorrências.

## 10. Retorno à blocagem

Quando a origem provisória estiver disponível, permitir retornar à representação original independentemente do histórico da sessão.

Essa operação deverá recuperar a representação provisória, não o estado histórico completo da ocorrência.

Preservar as alterações autorais posteriores, incluindo, quando aplicáveis:

- Transformações.
- Âncora.
- Organização e grupos.
- Visibilidade e opacidade.
- Parallax.
- Regiões interativas.
- Vínculos narrativos.
- Animações.
- Alterações por momento.

O retorno à blocagem deverá constituir uma nova operação reversível.

Não exigir armazenamento permanente de todas as representações anteriormente utilizadas.

## 11. Comparação visual

Completar as lacunas identificadas durante a avaliação da `.13`.

A comparação deverá apresentar visualmente:

- Representação atual.
- Representação proposta.
- Ocupação espacial.
- Limites existentes e propostos, quando diferentes.
- Âncora.
- Regiões interativas relevantes.

A pré-visualização deverá permitir compreender o resultado no contexto da composição.

A forma de apresentação — comparação lado a lado, prévia temporária no palco ou outra solução equivalente — deverá ser avaliada pelo especialista, respeitando a experiência pretendida.

Experimentar uma representação não deverá modificar permanentemente o estado autoral.

Cancelar deverá preservar a composição anterior e não produzir uma operação significativa no histórico.

## 12. Enquadramentos

Disponibilizar os três comportamentos aprovados na especificação geral de B5.

**Conter:** preservar os limites existentes e acomodar integralmente a imagem, mantendo suas proporções naturais. Comportamento padrão.

**Preencher:** ocupar os limites existentes, admitindo recorte sem deformação automática da imagem.

**Redimensionar:** adaptar os limites do elemento às proporções da nova representação, preservando a âncora como referência espacial.

A mudança dimensional deverá ser compreensível antes da confirmação.

O especialista deverá investigar a regra exata de redimensionamento, considerando as propriedades atuais, os grupos, a herança e as transformações existentes.

## 13. Regiões interativas

Permitir visualizar as regiões interativas relevantes durante a comparação.

Preservar suas posições, dimensões e vínculos narrativos.

Sinalizar possíveis incompatibilidades espaciais decorrentes da substituição.

Não interpretar semanticamente a imagem para identificar automaticamente objetos, maçanetas, rostos ou outros componentes visuais.

Não reposicionar ou redimensionar regiões silenciosamente.

Não exigir revisão imediata de todas as regiões para concluir uma substituição válida.

A sinalização deverá comunicar possibilidades de incompatibilidade, sem apresentar como certeza aquilo que o sistema não consegue determinar.

## 14. Duplicação e independência

Ao duplicar uma ocorrência que utiliza uma representação identificada, preservar por padrão o compartilhamento dessa representação.

A nova ocorrência deverá possuir identidade própria e propriedades locais independentes.

Distinguir:

**Tornar necessidade independente:** estabelecer outra identidade de necessidade artística.

**Tornar representação independente:** estabelecer outra identidade de representação, sem necessariamente alterar a necessidade atendida.

Essas operações não deverão modificar imediatamente a aparência da ocorrência.

Não exigir duplicação física de arquivos apenas para estabelecer independência artística.

Preservar os comportamentos compatíveis dos formatos anteriores.

## 15. Reorganização artística

Permitir reorganizar necessidades, representações e suas relações sem comprometer a composição.

Comportamentos esperados:

- Renomear necessidades preserva suas relações.
- Renomear representações preserva suas utilizações.
- Reassociar uma ocorrência a outra necessidade preserva sua aparência.
- Desassociar uma representação da ficha preserva suas utilizações existentes.
- Excluir uma necessidade preserva as ocorrências e suas artes incorporadas.
- Remover a última ocorrência não elimina automaticamente a necessidade ou suas representações disponíveis.
- Reutilizar explicitamente uma representação existente preserva sua identidade.

Não realizar fusões automáticas por semelhança, nome ou igualdade de conteúdo.

## 16. Remoção e proteção de recursos

Distinguir três operações:

**Desassociar representação:** remover sua relação com determinada ficha artística.

**Substituir representação:** modificar a aparência utilizada por uma ocorrência.

**Excluir recurso:** remover conteúdo visual do patrimônio disponível.

A desassociação não deverá eliminar imagens utilizadas nas composições.

A exclusão de recursos deverá respeitar as proteções de integridade existentes e considerar suas utilizações efetivas.

Nenhuma operação deverá deixar referências inválidas ou provocar perda silenciosa de representações incorporadas.

## 17. Atualizações artísticas

Alterações externas no recurso original não deverão modificar automaticamente a arte incorporada.

O autor poderá receber uma revisão, associá-la à necessidade e decidir explicitamente onde utilizá-la.

Preservar os mecanismos existentes de recursos incorporados e referências fixadas.

Não introduzir monitoramento automático de arquivos.

Não realizar atualização coletiva implícita por meio da alteração de um recurso compartilhado.

A atualização explícita de múltiplas ocorrências pertence ao terceiro incremento de B5.

## 18. Histórico e integridade

Cada operação autoral significativa deverá constituir uma unidade reversível.

Isso inclui, quando aplicável:

- Associação e desassociação.
- Alteração descritiva.
- Aplicação e substituição.
- Retorno à blocagem.
- Independência de representação.
- Reorganização das relações artísticas.

Operações malsucedidas não deverão deixar alterações parciais ou referências inconsistentes.

Pré-visualização, consulta, navegação e cancelamento não deverão produzir entradas significativas no histórico.

Respeitar a política vigente de histórico autoral e as garantias estabelecidas em B4 e no primeiro incremento de B5.

## 19. Persistência, recuperação e autonomia

Garantir que representações utilizadas ou ainda não aplicadas sejam preservadas nos fluxos locais compatíveis.

A validação deverá contemplar arquivos físicos `.hdocs`, incluindo salvamento, fechamento e reabertura.

As representações incorporadas deverão permanecer disponíveis independentemente da existência posterior do arquivo externo original.

Preservar a coerência dos mecanismos de recuperação.

Considerar o defeito de ordem de restauração e validação da mídia corrigido no primeiro incremento.

Uma eventual recorrência de falhas de abertura ou persistência deverá receber tratamento prioritário.

Não presumir que a persistência em memória ou recuperação de sessão comprova a integridade de um arquivo físico.

## 20. Publicação e privacidade

A experiência exportada deverá utilizar a representação efetivamente aplicada à composição.

Associar uma nova arte não deverá modificar automaticamente uma experiência publicada anteriormente.

Excluir dos destinos publicados, quando desnecessários à experiência:

- Representações não utilizadas.
- Recursos exclusivamente autorais.
- Descrições de produção.
- Identificadores e relações internas.
- Origens provisórias não utilizadas.
- Anotações privadas.

A avaliação deverá considerar todas as utilizações pertinentes ao conteúdo exportado, incluindo caminhos narrativos alternativos.

Não excluir recursos necessários apenas porque não aparecem no momento inicial da experiência.

Preservar a distinção entre ausência visual e ausência efetiva de informações privadas nos arquivos distribuídos.

## 21. Design & Experience

A experiência deverá respeitar a visão transversal vigente de Design & Experience do Heartspace.

Priorizar:

- Clareza entre associação e aplicação.
- Hierarquia visual compreensível.
- Miniaturas legíveis.
- Descoberta contextual das ações.
- Divulgação progressiva de informações.
- Precisão da comparação espacial.
- Navegação por teclado.
- Feedback proporcional.
- Continuidade do contexto autoral.

A ação deverá permanecer imediata, sem depender de animações decorativas ou feedback sonoro.

Não exigir redesign geral do editor de Cena.

Os refinamentos predominantemente estéticos registrados durante a avaliação da `.13` permanecem destinados a B6.

## 22. Diretrizes complementares aprovadas

### Associação e organização artística

**B5.2-01** — Permitir associar arte por arquivo local, biblioteca do projeto ou representação existente na composição.

**B5.2-02** — Permitir associar múltiplas representações à mesma necessidade artística.

**B5.2-03** — Permitir associar arte mesmo quando a necessidade ainda não possui ocorrências.

**B5.2-04** — Preservar a independência entre associação artística e aplicação na composição.

**B5.2-05** — Permitir identificação e descrição progressiva das representações, sem formulários obrigatórios extensos.

**B5.2-06** — Apresentar miniaturas das representações disponíveis.

**B5.2-07** — Permitir consultar as ocorrências que utilizam determinada representação.

**B5.2-08** — Distinguir disponibilidade artística de incorporação na composição.

**B5.2-09** — Derivar os indicadores de incorporação da utilização real das representações.

**B5.2-10** — Não interpretar incorporação integral como conclusão ou aprovação da produção artística.

**B5.2-11** — Permitir editar informações descritivas sem modificar a aparência das ocorrências.

**B5.2-12** — Manter a ficha artística independente de sistemas de gerenciamento de produção.

### Aplicação e continuidade artística

**B5.2-13** — Permitir aplicação individual de representações tanto pela composição quanto pela ficha artística.

**B5.2-14** — Utilizar uma experiência de substituição consistente nos diferentes caminhos de aplicação.

**B5.2-15** — Permitir substituir representações artísticas já incorporadas.

**B5.2-16** — Adotar uma nomenclatura de substituição independente do tipo de representação atual.

**B5.2-17** — Permitir retornar à origem provisória quando disponível, independentemente do histórico da sessão.

**B5.2-18** — Preservar alterações autorais posteriores ao retornar à representação provisória.

**B5.2-19** — Tratar o retorno à blocagem como uma nova operação reversível.

**B5.2-20** — Renderizar visualmente as representações atual e proposta durante a comparação.

**B5.2-21** — Apresentar uma pré-visualização contextual da ocupação espacial da nova representação.

**B5.2-22** — Disponibilizar Conter, Preencher e Redimensionar na comparação individual.

**B5.2-23** — Permitir visualizar as regiões interativas e sinalizar possíveis incompatibilidades espaciais.

**B5.2-24** — Distinguir desassociação artística, substituição de representação e exclusão de recurso.

**B5.2-25** — Preservar as representações utilizadas nas composições ao desassociá-las de uma ficha artística.

**B5.2-26** — Proteger recursos utilizados contra exclusões que comprometam a integridade das composições.

### Integridade e continuidade das relações

**B5.2-27** — Distinguir necessidade artística, representação, recurso visual e ocorrência.

**B5.2-28** — Não determinar identidade artística automaticamente por nome, arquivo ou igualdade de conteúdo.

**B5.2-29** — Preservar o compartilhamento da representação ao duplicar uma ocorrência, por padrão.

**B5.2-30** — Permitir tornar uma representação independente sem alterar imediatamente sua aparência.

**B5.2-31** — Distinguir independência da necessidade artística de independência da representação.

**B5.2-32** — Preservar a aparência incorporada ao reassociar ou excluir necessidades artísticas.

**B5.2-33** — Preservar representações disponíveis mesmo quando não possuem ocorrências.

**B5.2-34** — Permitir reutilizar explicitamente representações existentes sem recriar sua identidade.

**B5.2-35** — Preservar a arte incorporada diante de alterações externas do recurso original.

**B5.2-36** — Manter a aplicação individual como limite deste incremento, sem atualizações coletivas implícitas.

**B5.2-37** — Garantir reversibilidade e integridade das operações de associação, aplicação e reorganização.

**B5.2-38** — Garantir persistência local e recuperação das representações utilizadas ou ainda não aplicadas.

**B5.2-39** — Preservar a autonomia das representações incorporadas em relação à disponibilidade da origem externa.

**B5.2-40** — Excluir das experiências publicadas recursos não necessários à experiência e informações exclusivamente autorais.

## 23. Restrições de escopo

Não integram este incremento:

- Substituição coletiva de ocorrências.
- Atualizações coletivas implícitas.
- Versionamento artístico avançado.
- Gerenciamento de produção artística.
- Sistemas especializados de variantes.
- Editor avançado de imagens.
- Geração de arte por IA.
- Integração obrigatória com Canvas.
- Atuação narrativa de personagens animados.
- Novos serviços de sincronização.
- Redesign geral do editor de Cena.
- Consolidação integral das pendências de B6.

Preservar a autonomia do Docs e a utilização exclusiva de arte humana, própria ou devidamente licenciada.

## 24. Questões para avaliação técnica

Solicita-se ao especialista investigar:

1. Se o schema v9 preserva integralmente as semânticas aprovadas.
2. Quais capacidades da fundação de representações da `.13` podem ser reutilizadas.
3. Como registrar representações disponíveis independentemente de ocorrências.
4. Como preservar identidades durante associação, reutilização e independência.
5. Como evitar alterações coletivas implícitas ao aplicar ou atualizar representações individualmente.
6. Como reutilizar recursos incorporados sem duplicação desnecessária de conteúdo.
7. Como preservar a origem provisória durante substituições sucessivas.
8. Como realizar comparação contextual temporária sem comprometer o estado autoral.
9. Como implementar os três enquadramentos respeitando âncora, transformações, grupos e herança.
10. Como identificar e sinalizar possíveis incompatibilidades espaciais.
11. Como proteger recursos utilizados durante desassociação, exclusão e reorganização.
12. Como coordenar histórico, persistência e recuperação das operações.
13. Como determinar os recursos necessários a cada experiência exportada.
14. Quais limites concretos de desempenho, armazenamento e compatibilidade precisam ser considerados.

Avaliar inicialmente a suficiência do schema v9.

Caso novas semânticas persistentes não possam ser preservadas com segurança, apresentar evidências e solicitar autorização específica para evolução do formato.

Não presumir autorização para schema v10.

Respeitar integralmente a política vigente de evolução do formato autoral.

## 25. Critérios de aceite funcional

O segundo incremento deverá demonstrar:

1. Associação por arquivo local, biblioteca e representação existente.
2. Múltiplas representações associadas à mesma necessidade.
3. Associação sem ocorrências e sem aplicação imediata.
4. Consulta de miniaturas, informações descritivas e utilizações.
5. Indicadores coerentes de disponibilidade e incorporação.
6. Edição descritiva sem alteração visual.
7. Aplicação individual pela composição e pela ficha artística.
8. Substituição de arte anteriormente incorporada.
9. Preservação das demais ocorrências durante aplicação individual.
10. Comparação visual da representação atual e proposta.
11. Pré-visualização contextual e cancelamento sem efeito autoral.
12. Funcionamento de Conter, Preencher e Redimensionar sem deformação automática.
13. Preservação da âncora como referência espacial.
14. Visualização e preservação das regiões interativas.
15. Sinalização proporcional de possíveis incompatibilidades espaciais.
16. Retorno à origem provisória após reabertura, preservando alterações posteriores.
17. Duplicação com compartilhamento da representação.
18. Independência de representação sem alteração visual imediata.
19. Reorganização e desassociação sem perda de arte incorporada.
20. Proteção contra exclusões prejudiciais de recursos.
21. Desfazer e Refazer das operações significativas.
22. Proteção contra falhas e alterações parciais.
23. Persistência física de representações utilizadas e ainda não aplicadas.
24. Autonomia em relação ao arquivo externo original.
25. Exportação fiel à representação efetivamente aplicada.
26. Exclusão de recursos desnecessários e informações privadas nos destinos publicados.

Os critérios deverão ser avaliados mediante evidências proporcionais aos riscos.

Reutilizar as validações anteriores quando pertinentes.

Não transformar cada critério em uma entrega independente nem exigir repetição indiscriminada das baterias gerais de testes.

## 26. Experiência integrada de referência

Utilizar uma pequena composição narrativa point-and-click, preferencialmente com arte humana disponível na HeartKey Studios.

O exercício deverá contemplar:

1. Criar uma necessidade artística sem ocorrências.
2. Associar duas representações diferentes.
3. Criar ocorrências provisórias em composições narrativas.
4. Aplicar uma representação individualmente.
5. Verificar que as demais ocorrências permanecem inalteradas.
6. Experimentar os três enquadramentos.
7. Consultar regiões interativas durante a comparação.
8. Cancelar uma substituição e confirmar outra.
9. Duplicar uma ocorrência e tornar sua representação independente.
10. Alterar propriedades espaciais após a incorporação.
11. Retornar à blocagem preservando essas alterações.
12. Desassociar uma representação utilizada sem perder sua aparência na composição.
13. Salvar, fechar e reabrir o arquivo físico.
14. Consultar as artes utilizadas e aquelas ainda não aplicadas.
15. Exportar uma experiência compatível e verificar fidelidade e privacidade.

O exercício representa uma referência de validação, não um roteiro obrigatório de implementação.

## 27. Encaminhamento

Solicita-se ao especialista Docs:

- Registrar esta especificação como complemento funcional de B5.
- Avaliar a implementação vigente a partir da `.13`.
- Identificar capacidades reutilizáveis, lacunas e riscos concretos.
- Apresentar proposta técnica proporcional ao escopo.
- Avaliar a suficiência do schema v9.
- Identificar decisões funcionais complementares estritamente necessárias.
- Encaminhar ao Heartspace Master somente dependências transversais efetivamente demonstradas.

A especificação geral de B5 e suas 32 diretrizes permanecem vigentes.

As 40 diretrizes complementares representam uma experiência integrada, não 40 entregas independentes.

OI-27 permanece aberta, com sincronização remota v2–v9 bloqueada.

Esta especificação não autoriza implementação, evolução de schema, migração, sincronização, publicação ou novos contratos.

A substituição coletiva permanece reservada ao terceiro incremento.

---

**HEARTSPACE DOCS — B5.2**

A arte pode evoluir.  
A composição deve permanecer sob o controle do autor.

*Heartspace Creative Lab | HeartKey Studios*