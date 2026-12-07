# B6.2.3 — Registro de implementação e aceite

Base: `0.1.0-internal.18`. Entrega consolidada: `0.1.0-internal.19`.
Formato autoral preservado: v10.

## Resultado funcional

O fundador aprovou T01–T11, incluindo a correção P01 de adaptação espacial e
prioridade da intenção explícita. B6.2.3 introduz preferências locais de
ambiente para visibilidade e dimensões dos painéis, perspectiva do painel
lateral, posição de rolagem e recência. A ferramenta escolhida por família
continua utilizando sua preferência local existente. Essas preferências não
integram a obra nem seu histórico.

Os três painéis possuem marcadores acessíveis para alternância e redimensionamento.
O ajuste responsivo preserva a intenção explícita e recolhe temporariamente
painéis por recência quando a área disponível não comporta a disposição escolhida.
Com mais espaço, restaura as preferências pessoais. O zoom automático/manual e
a composição autoral permanecem independentes das mudanças de ambiente.

## Correção P01 e evidência

Na validação do fundador, reduzir a largura mantendo a altura acionava a
composição empilhada, mas deixava os painéis abertos. A causa era a adaptação
mobile considerar apenas a altura disponível, sem aplicar o limite horizontal
conjunto de ferramentas, palco e painéis.

A verificação manual no navegador real, com altura fixa de 1120 px, confirmou:

- Em 620 px de largura, recolhimento temporário do painel menos recente.
- Abrir explicitamente o painel recolhido manteve esse painel aberto e recolheu
  o outro para ceder espaço.
- Em 900 px de largura, os painéis preferidos voltaram a abrir.
- O estado do documento permaneceu salvo; a navegação e a janela foram
  restauradas ao término da verificação.

Não houve nova execução automatizada após essa última correção de P01. O aceite
autoral T01–T11 é a evidência funcional aprovada pelo fundador.

## Verificação da posição inferior do diálogo

A falha isolada da verificação não é uma regressão de B6.2.3. No navegador, a
composição estava configurada como `bottom` e o cartão aparecia junto à borda
inferior, dentro do espaçamento interno do palco. A regra de posicionamento
`justify-content: flex-end` continua em `narrative-media.js`, que não foi
alterado neste incremento. O navegador reportou o valor computado como
`flow-end`; a checagem existente compara literalmente com `flex-end`.

Classificação: discrepância preexistente na verificação automatizada, sem falha
visual reproduzida. Mantida registrada, sem mudança de escopo.

## Cobertura e ressalvas

- A acessibilidade de todas as famílias de ferramentas em layout mobile não foi
  integralmente verificada pelo fundador.
- A última correção de P01 foi exercitada no navegador real, sem nova bateria
  automatizada naquela rodada.
- A checagem literal do valor computado do alinhamento inferior permanece como
  discrepância de verificação preexistente; a regra e o alinhamento visual foram
  conferidos e não mudaram em B6.2.3.

## Pendências preservadas

- Contraste e identificação visual dos marcadores periféricos.
- Redundância dos controles superiores de abertura dos painéis.
- Ausência de transição suave na abertura e no recolhimento.
- Seleção textual involuntária da interface e do palco.
- Painel vazio e botão desproporcional de Documentos no modo Zen existente.
- Posicionamento parcialmente cortado da Biblioteca do projeto.

Essas observações não foram implementadas nesta entrega.

## Compatibilidade e entrega

Formato v10, contratos e sincronização preservados. `0.1.0-internal.18`
permanece como referência anterior. A entrega é local e interna: não houve
push ou publicação. Os artefatos, hashes, bundle de recuperação e cópia
pré-consolidação estão em `.local-deliveries/0.1.0-internal.19/`.
