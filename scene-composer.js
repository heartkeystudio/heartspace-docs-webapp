/* Scene composition authoring. Playback uses the portable narrative-media renderer. */
(function (root) {
  const media = root.HeartspaceNarrativeMedia;
  const fitInitialImageSize=(naturalWidth,naturalHeight,viewportWidth,viewportHeight,maxWidth=40,maxHeight=65)=>{
    const width=Number(naturalWidth),height=Number(naturalHeight),stageWidth=Number(viewportWidth),stageHeight=Number(viewportHeight);
    if(!(width>0&&height>0&&stageWidth>0&&stageHeight>0))return null;
    const logicalAspect=width/height*stageHeight/stageWidth;
    if(!(logicalAspect>0&&Number.isFinite(logicalAspect)))return null;
    const fittedWidth=Math.min(maxWidth,maxHeight*logicalAspect),fittedHeight=fittedWidth/logicalAspect;
    return {width:fittedWidth,height:fittedHeight};
  };
  const styles = `
    .scene-composer{grid-column:1/-1;min-width:0;border:0;border-top:1px solid #ffffff20;padding:12px 0;margin:0;font-size:12px}
    .scene-composer summary{cursor:pointer;color:#ddd;font-weight:600}.scene-composer-body{display:grid;gap:10px;padding-top:12px}
    .scene-composer label{display:grid;gap:5px;min-width:0}.scene-composer .scene-element-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
    .scene-composer input,.scene-composer select,.scene-composer textarea{box-sizing:border-box;width:100%;min-width:0;max-width:100%;font:inherit;color:inherit;background:#ffffff06;border:1px solid #ffffff20;border-radius:5px;padding:7px}
    .scene-composer textarea{min-height:80px;resize:vertical}.scene-composer select[size]{height:126px}.scene-composer select[size] option{padding:5px}
    .scene-composer .scene-element-actions{display:flex;flex-wrap:wrap;gap:5px}.scene-composer button{min-height:30px;border:1px solid #ffffff20;border-radius:5px;background:#ffffff08;color:#ccc;font:inherit;padding:5px 8px;cursor:pointer}
    .scene-composer button:disabled{opacity:.4;cursor:default}.scene-composer .scene-check{display:flex;align-items:center;gap:7px}.scene-composer .scene-check input{width:16px;height:16px;min-height:0;margin:0}
    .scene-composer [hidden]{display:none!important}.scene-composer small,.scene-composer-status{color:#999;line-height:1.5}.scene-composer-status{margin:0;min-height:1.5em}
    .scene-editing .scene-elements-layer .scene-element{pointer-events:auto;touch-action:none;cursor:move;user-select:none}
    .scene-editing .scene-element.scene-selected{outline:2px solid #e2e2e2;outline-offset:2px}
    .scene-editing .scene-element:hover:not(.scene-selected){outline:1px dashed #fff8}
    .scene-transform-indicators-hidden .scene-element-tools,.scene-transform-indicators-hidden .scene-multi-tools{display:none!important}
    .scene-transform-indicators-hidden .scene-element.scene-selected:not(.scene-erase-preview),.scene-transform-indicators-hidden .scene-element.scene-multi-selected:not(.scene-erase-preview){outline:none!important}
    .scene-element-tools{position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:100}
    .scene-element-tools button{position:absolute;display:block;width:var(--scene-handle-size,18px);height:var(--scene-handle-size,18px);min-width:0;min-height:0;border:2px solid #fff;border-radius:50%;background:#222;padding:0;pointer-events:auto;touch-action:none;transform:translate(-50%,-50%);box-shadow:0 0 0 1px #000}
    .scene-element-tools [data-handle=scale]{left:100%;top:100%;cursor:nwse-resize;border-radius:2px}
    .scene-element-tools [data-handle=rotate]{left:50%;top:-24px;cursor:grab}
    .scene-element-tools [data-handle=anchor]{left:var(--element-anchor-x);top:var(--element-anchor-y);width:var(--scene-handle-size,14px);height:var(--scene-handle-size,14px);background:#c69a41;cursor:crosshair}
    .scene-element-tools [data-endpoint]{width:14px;height:14px;background:#ffbf47;border-radius:2px;cursor:crosshair}
    .scene-editing .scene-element-content{pointer-events:none}
    .scene-editing .scene-element-content.scene-direct-text-editing{pointer-events:auto!important;outline:2px solid #d6ad76;outline-offset:2px;cursor:text;user-select:text;-webkit-user-select:text}
    .scene-editing .scene-element:focus-visible{outline:3px solid #e6bd6e}
    .scene-editing .scene-multi-selected{outline:2px solid #40a9ff;outline-offset:2px}
    .scene-multi-tools{position:absolute;box-sizing:border-box;border:1px dashed #57b6ff;pointer-events:none;z-index:120;min-width:2px;min-height:2px}
    .scene-multi-tools [data-multi-handle]{position:absolute;width:18px;height:18px;min-width:18px;min-height:18px;padding:0;border:2px solid #fff;border-radius:3px;background:#087fc4;box-shadow:0 0 0 1px #000;pointer-events:auto;touch-action:none}
    .scene-multi-tools [data-multi-handle=scale]{right:-9px;bottom:-9px;cursor:nwse-resize}
    .scene-multi-tools [data-multi-handle=rotate]{left:50%;top:-28px;transform:translateX(-50%);border-radius:50%;cursor:grab}
    .scene-multi-actions{position:absolute;right:4px;top:4px;display:flex;gap:3px;pointer-events:auto;white-space:nowrap}
    .scene-multi-actions button{width:30px;min-width:30px;height:28px;min-height:28px;padding:2px;border:1px solid #ffffff70;border-radius:4px;background:#092f48;color:#fff;font:600 12px/1 system-ui;cursor:pointer}
    .scene-multi-actions button:focus-visible,.scene-multi-tools [data-multi-handle]:focus-visible{outline:3px solid #ffe09b;outline-offset:2px}
    .scene-multi-marquee{position:absolute;z-index:119;border:1px solid #40a9ff;background:#40a9ff22;pointer-events:none}
    .scene-layer-tree{display:grid;gap:3px;margin:8px 0}.scene-layer-tree ul{list-style:none;margin:0;padding-left:16px}.scene-layer-tree-row{display:flex;align-items:center;gap:4px;min-width:0}.scene-layer-tree-row>[data-layer-select]{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.scene-layer-tree-row button{min-height:26px;padding:3px 6px}.scene-layer-tree-row [data-layer-select][aria-pressed=true]{outline:2px solid #40a9ff}.scene-layer-tree-row [data-layer-collapse]{width:26px;min-width:26px}
    .scene-layer-tree-row [data-layer-control]{width:30px;min-width:30px;padding:2px}.scene-layer-tree-row [data-layer-control][aria-pressed=true]{border-color:#ffe09b;color:#ffe09b}.scene-editing .scene-element.scene-locked{cursor:not-allowed!important}.scene-editing .scene-element.scene-effectively-hidden{visibility:hidden!important}
    .scene-editing .scene-element[data-authoring-placeholder=true]::after{content:'PLACEHOLDER';position:absolute;left:2px;top:2px;padding:2px 4px;border-radius:3px;background:#673ab7;color:white;font:600 9px/1.2 system-ui;letter-spacing:.04em;pointer-events:none;white-space:nowrap}
    .scene-parallax-preview .scene-element{pointer-events:none!important;outline:none!important}
    .scene-parallax-preview .scene-element-tools{display:none!important}
    .scene-parallax-preview .scene-element[data-element-type=hotspot]>.scene-element-content{visibility:hidden!important}
    .scene-annotation-layer{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:115}
    .scene-annotation-notes{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:116}
    .scene-annotation-note{position:absolute;box-sizing:border-box;display:block;padding:6px;border:1px solid #d6ad76;border-radius:4px;background:#171717f5;color:#f1eee9;font:inherit;white-space:pre-wrap;overflow-wrap:anywhere;pointer-events:auto;cursor:pointer;user-select:none}
    .scene-annotation-note.is-selected{box-shadow:0 0 0 2px #fff8}
    .scene-annotation-note:focus-visible{outline:2px solid #f2ce99;outline-offset:2px}
    .scene-annotation-layer [data-annotation-id]{pointer-events:visiblePainted;cursor:pointer}
    .scene-annotation-layer [data-annotation-id].is-selected{filter:drop-shadow(0 0 3px #fff)}
    .scene-annotation-editor{position:absolute;z-index:130;box-sizing:border-box;min-width:14%;min-height:7%;max-width:100%;resize:both;overflow:auto;padding:6px;border:1px solid #d6ad76;border-radius:4px;background:#171717f5;color:#f1eee9;font:inherit!important;white-space:pre-wrap;overflow-wrap:anywhere;outline:none;box-shadow:0 0 0 2px #0008}
    .scene-annotation-editor:focus-visible{outline:2px solid #f2ce99;outline-offset:2px}
    .scene-editing .scene-element.scene-erase-preview{outline:2px solid #f2ce99!important;outline-offset:2px;filter:drop-shadow(0 0 5px #d6ad76);}
    .scene-ink-active{touch-action:none!important}
  `;
  const create = options => {
    const {parent,surface,read,write,preview} = options;
    const doc = parent.ownerDocument, win = doc.defaultView;
    const initialImageSizeCache=new WeakMap();
    const measureInitialImageSize=asset=>{
      if(!asset||typeof asset!=='object')return Promise.resolve(null);
      const cached=initialImageSizeCache.get(asset);if(cached)return cached;
      const promise=new Promise(resolve=>{
        const src=media.source(asset,'image');if(!src||!win.Image){resolve(null);return;}
        const image=new win.Image(),finish=()=>resolve(fitInitialImageSize(image.naturalWidth,image.naturalHeight,...(()=>{const viewport=options.representationViewport?.()||{};return [viewport.width||1280,viewport.height||720];})()));
        image.onload=finish;image.onerror=()=>resolve(null);image.src=src;if(image.complete&&image.naturalWidth)finish();
      }).catch(()=>null);
      initialImageSizeCache.set(asset,promise);return promise;
    };
    const style = doc.createElement('style'); style.textContent = styles; doc.head.append(style);
    const panel = doc.createElement('section'); panel.className = 'scene-composer';
    const stageFocusTarget=surface.closest('.scene-viewport')||surface;
    panel.innerHTML = `<summary>Elementos da cena</summary><div class="scene-composer-body">
      <label class="scene-check"><input data-field="dialogue_visible" type="checkbox" checked>Mostrar caixa de diálogo</label>
      <details><summary>Parallax da cena</summary><div class="scene-composer-body">
        <label class="scene-check"><input data-field="parallax_enabled" type="checkbox">Ativar parallax</label>
        <div class="scene-element-grid"><label>Intensidade (%)<input data-field="parallax_strength" type="number" min="0" max="200" step="5"></label><label>Suavização (ms)<input data-field="parallax_smoothing_ms" type="number" min="0" max="1000" step="10"></label></div>
        <label class="scene-check"><input data-parallax-preview type="checkbox">Experimentar parallax</label>
        <small data-parallax-help>Mova o mouse sobre a cena para experimentar. Desative a experiência para voltar a arrastar elementos. Configure o deslocamento de cada camada abaixo.</small>
      </div></details>
      <div class="scene-element-actions"><button type="button" data-action="image">+ Imagem</button><button type="button" data-action="project-image">+ Recurso do projeto</button><button type="button" data-action="character">+ Personagem</button><button type="button" data-action="text">+ Texto</button><button type="button" data-action="button">+ Botão</button><button type="button" data-action="hotspot">+ Região clicável</button></div>
      <div class="scene-element-actions" aria-label="Primitivas geométricas"><button type="button" data-action="rectangle">+ Retângulo</button><button type="button" data-action="ellipse">+ Elipse</button><button type="button" data-action="line">+ Linha</button><button type="button" data-action="arrow">+ Seta</button></div>
      <div class="scene-element-actions"><label>Ferramenta de desenho<select data-shape-draw-type><option value="">Selecione uma forma</option><option value="rectangle">Retângulo</option><option value="ellipse">Elipse</option><option value="line">Linha</option><option value="arrow">Seta</option><option value="hotspot">Região clicável</option></select></label><button type="button" data-shape-draw>Desenhar no palco</button></div>
      <details data-ink-editor><summary>Esboços e anotações</summary><div class="scene-composer-body">
        <div class="scene-element-actions" role="group" aria-label="Intenção de autoria"><button type="button" data-ink-mode="pencil" aria-pressed="false">Esboçar · lápis</button><button type="button" data-ink-mode="eraser" aria-pressed="false">Esboçar · apagar traço</button><button type="button" data-ink-mode="arrow" aria-pressed="false">Anotar · seta</button><button type="button" data-ink-mode="note" aria-pressed="false">Anotar · texto</button><button type="button" data-ink-mode="mark" aria-pressed="false">Anotar · marca</button><button type="button" data-ink-mode="" aria-pressed="true">Selecionar</button></div>
        <div class="scene-element-grid"><label>Cor<input data-ink-color type="color" value="#f2cf72"></label><label>Espessura<input data-ink-width type="number" min="0.5" max="20" step="0.5" value="2"></label></div>
        <label class="scene-check"><input data-annotations-visible type="checkbox" checked>Mostrar anotações no editor</label>
        <div class="scene-element-actions"><button type="button" data-annotation-action="edit" disabled>Editar anotação no palco</button><button type="button" data-annotation-action="detach" disabled>Desvincular anotação</button><button type="button" data-annotation-action="remove" disabled>Remover anotação</button></div>
        <small data-ink-help>Escolha “Esboçar” para desenhar na cena ou “Anotar” para registrar conteúdo apenas autoral. Cada gesto confirmado pode ser desfeito.</small>
      </div></details>
      <details data-native-library><summary>Biblioteca offline de blocagem</summary><div class="scene-composer-body"><strong>Objetos genéricos</strong><div class="scene-element-actions"><button type="button" data-native-insert="door">Porta</button><button type="button" data-native-insert="window">Janela</button><button type="button" data-native-insert="table">Mesa</button><button type="button" data-native-insert="chair">Cadeira</button><button type="button" data-native-insert="phone">Telefone</button><button type="button" data-native-insert="book">Livro</button><button type="button" data-native-insert="key">Chave</button><button type="button" data-native-insert="box">Caixa</button></div><strong>Placeholders de personagem</strong><div class="scene-element-actions"><button type="button" data-native-insert="portrait-silhouette">Silhueta de retrato</button><button type="button" data-native-insert="full-body-silhouette">Silhueta de corpo inteiro</button><button type="button" data-native-insert="group-silhouette">Silhueta de grupo</button></div><small>Elementos locais do Docs; não exigem conexão ou recurso artístico. Objetos genéricos não criam necessidades artísticas.</small></div></details>
      <input type="file" accept="image/png,image/jpeg,image/webp" data-upload hidden>
      <label>Elementos · da frente para o fundo<select data-list size="5" aria-label="Elementos da cena" multiple></select></label>
      <div class="scene-element-actions" data-group-actions><button type="button" data-layer-action="group">Agrupar seleção</button><button type="button" data-layer-action="ungroup">Desagrupar</button><button type="button" data-layer-action="duplicate">Duplicar grupo</button><button type="button" data-layer-action="delete">Remover grupo</button></div>
      <small>Ctrl/Cmd ou Shift seleciona vários elementos. Arraste uma área vazia do palco para selecionar por área. Agrupar organiza a hierarquia sem mudar a ordem de desenho. Os controles de visibilidade e bloqueio desta árvore são de autoria; não alteram condições narrativas.</small>
      <div class="scene-layer-tree" data-layer-tree role="tree" aria-label="Hierarquia persistente de camadas"></div>
      <div class="scene-element-actions"><button type="button" data-action="up">Subir camada</button><button type="button" data-action="down">Descer camada</button><button type="button" data-action="duplicate">Duplicar</button><button type="button" data-action="remove">Remover</button></div>
      <section data-properties hidden aria-label="Propriedades do elemento"><div class="scene-composer-body">
        <label>Nome<input data-field="name" maxlength="120"></label>
        <details data-placeholder-editor><summary data-art-context-title>Necessidade artística</summary><div class="scene-composer-body"><p data-art-context-summary hidden></p><button type="button" data-open-art-need hidden>Abrir ficha completa em Recursos</button><label class="scene-check"><input type="checkbox" data-placeholder-toggle>Tratar esta ocorrência como placeholder</label><label>Vincular explicitamente a necessidade<select data-placeholder-link></select></label><button type="button" data-placeholder-action="new">Criar necessidade e vincular</button><button type="button" data-placeholder-action="independent" hidden>Tornar esta ocorrência independente</button><label>Nome da necessidade<input data-placeholder-name maxlength="120"></label><label>Categoria<select data-placeholder-category><option value="">Sem categoria</option><option value="object">Objeto</option><option value="character">Personagem</option><option value="environment">Ambiente</option><option value="other">Outro</option></select></label><label>Descrição artística<textarea data-placeholder-description maxlength="2000"></textarea></label><div data-representation-picker hidden><label>Representação disponível<select data-representation-select></select></label><button type="button" data-apply-representation>Comparar e aplicar…</button><button type="button" data-independent-representation hidden>Tornar esta representação independente</button><button type="button" data-return-provisional hidden>Retornar à blocagem</button></div><small>Esses metadados pertencem à autoria e não são apresentados automaticamente ao jogador.</small></div></details>
        <label class="scene-check"><input data-field="visible" type="checkbox">Visível</label>
        <details><summary>Parallax desta camada</summary><div class="scene-composer-body">
          <div class="scene-element-actions"><button type="button" data-parallax-preset="0,0">Fixo</button><button type="button" data-parallax-preset="0.6,0.4">Fundo</button><button type="button" data-parallax-preset="1.5,1">Meio</button><button type="button" data-parallax-preset="3,2">Frente</button></div>
          <div class="scene-element-grid"><label>Horizontal (%)<input data-field="parallax_x" type="number" min="-15" max="15" step="0.1"></label><label>Vertical (%)<input data-field="parallax_y" type="number" min="-15" max="15" step="0.1"></label></div>
          <small>Deslocamento em relação à tela do jogo, na intensidade de 100%. Zero mantém fixo; valores negativos invertem o movimento. Os atalhos ajustam apenas o deslocamento. Para cenários, deixe margem nas imagens para não revelar bordas. Uma região sobreposta deve usar o mesmo deslocamento da imagem.</small>
        </div></details>
        <label data-type="character">Personagem<select data-field="character_id"></select></label>
        <label data-type="text button">Texto<textarea data-field="text" maxlength="10000"></textarea><small data-type="button">Deixe vazio para usar o texto da opção vinculada durante a apresentação.</small></label>
        <div data-type="rectangle ellipse" class="scene-element-grid"><label>Preenchimento<input data-field="fill" type="color"></label><label>Contorno<input data-field="stroke" type="color"></label><label>Espessura do contorno<input data-field="stroke_width" type="number" min="0.5" max="20" step="0.5"></label></div>
        <div data-type="line arrow" class="scene-element-grid"><label>Início X (%)<input data-field="x1" type="number" min="0" max="100" step="0.1"></label><label>Início Y (%)<input data-field="y1" type="number" min="0" max="100" step="0.1"></label><label>Fim X (%)<input data-field="x2" type="number" min="0" max="100" step="0.1"></label><label>Fim Y (%)<input data-field="y2" type="number" min="0" max="100" step="0.1"></label><label>Contorno<input data-field="stroke" type="color"></label><label>Espessura<input data-field="stroke_width" type="number" min="0.5" max="20" step="0.5"></label></div>
        <div data-type="text button" class="scene-element-grid"><label>Tamanho do texto<input data-field="font_size" type="number" min="12" max="160" step="1"></label><label>Cor<input data-field="color" type="color"></label><label>Alinhamento<select data-field="align"><option value="left">Esquerda</option><option value="center">Centro</option><option value="right">Direita</option></select></label></div>
        <details data-interaction-editor open><summary>Ao clicar</summary><div class="scene-composer-body">
          <label>Escolha vinculada<select data-interaction-choice aria-label="Escolha acionada pelo elemento"></select></label>
          <small data-interaction-help></small>
          <small>O clique fica ativo quando a história chega ao bloco de escolha indicado. Destinos, condições e efeitos são os da opção original. As opções em texto continuam disponíveis. Regiões são transparentes na apresentação; suas bordas aparecem apenas aqui.</small>
        </div></details>
        <div data-type="art" class="scene-element-actions"><button type="button" data-action="replace">Substituir representação…</button><button type="button" data-action="project-replace">Recurso do projeto…</button></div><div data-type="native" class="scene-element-actions"><button type="button" data-action="replace-native">Substituir representação…</button></div><small data-type="art" data-asset-description></small>
        <div class="scene-element-actions"><button type="button" data-preset="20">Esquerda</button><button type="button" data-preset="50">Centro</button><button type="button" data-preset="80">Direita</button></div>
        <div class="scene-element-grid">
          <label>X (%)<input data-field="x" type="number" min="-100" max="200" step="0.1"></label><label>Y (%)<input data-field="y" type="number" min="-100" max="200" step="0.1"></label>
          <label>Largura (%)<input data-field="width" type="number" min="1" max="300" step="0.1"></label><label>Altura (%)<input data-field="height" type="number" min="1" max="300" step="0.1"></label>
          <label>Escala (%)<input data-field="scale" type="number" min="5" max="800" step="1"></label><label>Rotação (°)<input data-field="rotation" type="number" min="-360" max="360" step="1"></label>
          <label>Opacidade (%)<input data-field="opacity" type="number" min="0" max="100" step="1"></label>
          <label>Âncora<select data-anchor><option value="50,100">Base central</option><option value="50,50">Centro</option><option value="0,0">Canto superior esquerdo</option><option value="100,100">Canto inferior direito</option><option value="custom">Personalizada</option></select></label>
          <label>Âncora X (%)<input data-field="anchor_x" type="number" min="0" max="100" step="0.1"></label><label>Âncora Y (%)<input data-field="anchor_y" type="number" min="0" max="100" step="0.1"></label>
        </div>
        <div class="scene-element-grid"><label class="scene-check"><input data-field="flip_x" type="checkbox">Espelhar horizontal</label><label class="scene-check"><input data-field="flip_y" type="checkbox">Espelhar vertical</label></div>
        <div data-type="art" class="scene-element-grid">
          <label>Encaixe<select data-field="fit"><option value="contain">Imagem inteira</option><option value="cover">Preencher e recortar</option><option value="original">Tamanho original</option></select></label>
          <label>Foco X (%)<input data-field="focus_x" type="number" min="0" max="100" step="1"></label><label>Foco Y (%)<input data-field="focus_y" type="number" min="0" max="100" step="1"></label>
        </div>
        <small>Arraste o elemento para mover. O quadrado altera a escala, o círculo acima gira e o ponto dourado ajusta a âncora. As posições e dimensões são relativas à tela do jogo. Use as setas para mover o elemento selecionado; Shift move em passos maiores.</small>
      </div></section><p class="scene-composer-status" role="status"></p>
    </div>`;
    panel.querySelectorAll('[data-action="project-image"],[data-action="project-replace"]').forEach(button => { button.hidden = !options.pickAsset; });
    const screen = parent.querySelector('.scene-moment-controls') || parent.querySelector('.scene-screen-settings');
    parent.insertBefore(panel,screen ? screen.nextSibling : parent.firstChild); surface.classList.add('scene-editing');
    const list = panel.querySelector('[data-list]'), properties = panel.querySelector('[data-properties]'), status = panel.querySelector('[role=status]'), upload = panel.querySelector('[data-upload]'), layerTree = panel.querySelector('[data-layer-tree]');
    list.closest('label').hidden=true;
    const motionEditor = doc.createElement('details'); motionEditor.dataset.motionEditor = '';
    motionEditor.innerHTML = `<summary>Animação neste bloco</summary><div class="scene-composer-body">
      <small data-motion-help>Escolha um bloco em Momento da cena. A composição anterior será o início e os ajustes acima serão o estado final. Para entradas e saídas suaves, altere Visível no bloco escolhido.</small>
      <label class="scene-check"><input type="checkbox" data-motion-enabled>Animar este elemento</label>
      <div data-motion-settings hidden class="scene-composer-body">
        <div class="scene-element-grid"><label>Duração (ms)<input data-motion-field="duration_ms" type="number" min="50" max="60000" step="50"></label><label>Atraso (ms)<input data-motion-field="delay_ms" type="number" min="0" max="60000" step="50"></label></div>
        <label>Suavização<select data-motion-field="easing"><option value="linear">Velocidade constante</option><option value="ease-in-out">Entrada e saída suaves</option><option value="ease-in">Acelerar</option><option value="ease-out">Desacelerar</option><option value="ease">Suave</option><option value="back">Ultrapassar e acomodar</option></select></label>
        <label>Quadros personalizados<select data-motion-frames><option value="">Início automático → estado final</option></select></label>
        <div class="scene-element-grid"><label>Posição na animação (%)<input data-motion-at type="number" min="0" max="99" step="1" value="50"></label><button type="button" data-motion-action="add">Adicionar quadro</button></div>
        <small>O quadro 0 define um início personalizado. Os demais ficam entre o início e o estado final, em 100%. Um novo quadro copia os ajustes atuais do elemento.</small>
        <div data-motion-frame-properties hidden class="scene-composer-body">
          <div class="scene-element-grid">
            <label>X (%)<input data-motion-pose="x" type="number" min="-100" max="200" step="0.1"></label><label>Y (%)<input data-motion-pose="y" type="number" min="-100" max="200" step="0.1"></label>
            <label>Largura (%)<input data-motion-pose="width" type="number" min="1" max="300" step="0.1"></label><label>Altura (%)<input data-motion-pose="height" type="number" min="1" max="300" step="0.1"></label>
            <label>Escala (%)<input data-motion-pose="scale" type="number" min="5" max="800" step="1"></label><label>Rotação (°)<input data-motion-pose="rotation" type="number" min="-360" max="360" step="1"></label>
            <label>Opacidade (%)<input data-motion-pose="opacity" type="number" min="0" max="100" step="1"></label>
          </div><div class="scene-element-actions"><button type="button" data-motion-action="view">Ver quadro</button><button type="button" data-motion-action="remove">Remover quadro</button></div>
        </div>
      </div></div>`;
    properties.querySelector('.scene-composer-body').append(motionEditor);
    const authoredControls = [...properties.querySelectorAll('input,textarea,select,button'),...['up','down','duplicate','remove'].map(action=>panel.querySelector(`[data-action="${action}"]`))];
    const fields = [...panel.querySelectorAll('[data-field]')];
    const sceneFields = new Set(['dialogue_visible','parallax_enabled','parallax_strength','parallax_smoothing_ms']);
    const percentFields = new Set(['scale','opacity','parallax_strength']);
    const parallaxHover = win.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const parallaxReduced = win.matchMedia('(prefers-reduced-motion: reduce)');
    const parallaxSupported = win.CSS?.supports?.('translate','1px 1px') === true;
    const parallaxPreview = panel.querySelector('[data-parallax-preview]');
    const setParallaxPreview = enabled => {
      parallaxPreview.checked = Boolean(enabled); surface.classList.toggle('scene-parallax-preview',Boolean(enabled));
      options.previewParallax?.(Boolean(enabled));
      render(false);
    };
    parallaxPreview.addEventListener('change',() => setParallaxPreview(parallaxPreview.checked));
    doc.addEventListener('visibilitychange',() => { if (doc.hidden) setParallaxPreview(false); });
    let key = '', selected = '', selectedIds = new Set(), selectedGroup = '', collapsedGroups = new Set(), uploadIntent = null, drag = null, marquee = null, shapeDrawType = '', inkMode = '', panMode = false, panDrag = null, pendingInsert = null, selectedAnnotationId = '', editingAnnotationId = '', annotationDraft = null, annotationDrag = null, eraseDrag = null, annotationEditorCommit = false, annotationEditGeneration = 0, directTextEditor = null, directTextLastClick = {id:'',at:0};
    const annotationLayer=doc.createElementNS('http://www.w3.org/2000/svg','svg');annotationLayer.classList.add('scene-annotation-layer');annotationLayer.setAttribute('viewBox','0 0 100 100');annotationLayer.setAttribute('preserveAspectRatio','none');annotationLayer.setAttribute('aria-label','Anotações exclusivas de autoria');surface.append(annotationLayer);
    const annotationNotesLayer=doc.createElement('div');annotationNotesLayer.className='scene-annotation-notes';annotationNotesLayer.setAttribute('aria-label','Anotações textuais de autoria');surface.append(annotationNotesLayer);
    const annotationEditor=doc.createElement('textarea');annotationEditor.className='scene-annotation-editor';annotationEditor.setAttribute('aria-label','Texto da anotação no palco');annotationEditor.hidden=true;surface.append(annotationEditor);
    const inkColor=panel.querySelector('[data-ink-color]'),inkWidth=panel.querySelector('[data-ink-width]');
    const setInkMode=mode=>{if(annotationEditor&&!annotationEditor.hidden)finishAnnotationEdit(false);inkMode=mode;surface.classList.toggle('scene-ink-active',Boolean(mode));surface.classList.toggle('scene-transform-indicators-hidden',Boolean(panMode||shapeDrawType||mode||pendingInsert));panel.querySelectorAll('[data-ink-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.inkMode===mode)));panel.querySelector('[data-ink-help]').textContent=({pencil:'Modo Esboçar ativo: arraste no palco para desenhar. Um gesto confirmado é uma operação reversível.',eraser:'Borracha ativa: arraste sobre os traços para removê-los inteiros. A prévia destaca o que será apagado; um gesto gera uma operação.',arrow:'Modo Anotar ativo: arraste para adicionar uma seta autoral; sobre um elemento, a anotação acompanhará sua posição.',note:'Modo Anotar ativo: clique no palco para escrever diretamente uma nota privada; sobre um elemento, ela ficará vinculada.',mark:'Modo Anotar ativo: arraste no palco para marcar uma área privada. Gestos curtos são cancelados.'})[mode]||'Modo Selecionar ativo.';};
    const toolModes=new Set(['pencil','eraser','note','mark','annotation-arrow']);
    const shapeTools=new Set(['rectangle','ellipse','line','arrow','hotspot']);
    const currentTool=()=>panMode?'pan':pendingInsert?.toolId||(inkMode==='arrow'?'annotation-arrow':inkMode||shapeDrawType||'select');
    const setTool=raw=>{
      const preservePending=Boolean(pendingInsert&&(raw==='pan'||raw===pendingInsert.toolId));
      const cancelledPending=Boolean(pendingInsert&&!preservePending);
      if(!preservePending)pendingInsert=null;
      if(cancelledPending)options.preview(context().presentation);
      const tool=preservePending&&raw===pendingInsert?.toolId?raw:shapeTools.has(raw)||toolModes.has(raw)||raw==='pan'?raw:'select';
      shapeDrawType=shapeTools.has(tool)?tool:'';panMode=tool==='pan';
      const selector=panel.querySelector('[data-shape-draw-type]'),drawButton=panel.querySelector('[data-shape-draw]');
      if(selector){selector.value=shapeDrawType;selector.setAttribute('aria-label',shapeDrawType?`Ferramenta ativa: ${{rectangle:'retângulo',ellipse:'elipse',line:'linha',arrow:'seta',hotspot:'região clicável'}[shapeDrawType]}`:'Ferramenta de desenho');}
      if(drawButton)drawButton.setAttribute('aria-pressed',String(Boolean(shapeDrawType)));
      setInkMode(toolModes.has(tool)?(tool==='annotation-arrow'?'arrow':tool):'');
      surface.classList.toggle('scene-pan-active',panMode);
      if(panMode)panel.querySelector('[data-ink-help]').textContent='Panorâmica ativa: arraste o palco para navegar sem alterar a composição.';
      else if(shapeDrawType)panel.querySelector('[data-ink-help]').textContent=`${{rectangle:'Retângulo',ellipse:'Elipse',line:'Linha',arrow:'Seta',hotspot:'Região clicável'}[shapeDrawType]} ativo. Arraste no palco para criar; a ferramenta permanece ativa.`;
      panel.dispatchEvent(new win.CustomEvent('scene-tool-state-change',{bubbles:true,detail:{tool:currentTool()}}));
      return currentTool();
    };
    const announceElementCreated=(type,elementId)=>panel.dispatchEvent(new win.CustomEvent('scene-element-created',{bubbles:true,detail:{type,id:elementId}}));
    const annotationPoint=(annotation,presentation)=>{const item=(presentation.elements||[]).find(candidate=>candidate.id===annotation.anchor_element_id);return item?{x:item.x+item.width*annotation.anchor.x/100,y:item.y+item.height*annotation.anchor.y/100}:{x:annotation.x,y:annotation.y};};
    const minimumMarkAxisPixels=8;
    const markGeometry=(start,end,rect)=>{const width=Math.abs(end.x-start.x),height=Math.abs(end.y-start.y),widthPixels=width*Math.max(1,rect.width)/100,heightPixels=height*Math.max(1,rect.height)/100;if(widthPixels<minimumMarkAxisPixels||heightPixels<minimumMarkAxisPixels)return null;const x=Math.min(start.x,end.x),y=Math.min(start.y,end.y);return{x,y,width:Math.min(width,100-x),height:Math.min(height,100-y)};};
    const arrowheadPoints=(x1,y1,x2,y2,boxWidth=100,boxHeight=100)=>{const rect=surface.getBoundingClientRect(),sx=rect.width/boxWidth,sy=rect.height/boxHeight,dx=(x2-x1)*sx,dy=(y2-y1)*sy,length=Math.hypot(dx,dy);if(length<1)return `${x2},${y2}`;const ux=dx/length,uy=dy/length,head=Math.min(length*.38,Math.max(7,Math.min(rect.width,rect.height)*.035)),half=head*.48,bx=x2*sx-ux*head,by=y2*sy-uy*head,lx=bx-uy*half,ly=by+ux*half,rx=bx+uy*half,ry=by-ux*half;return `${x2},${y2} ${lx/sx},${ly/sy} ${rx/sx},${ry/sy}`;};
    const renderAnnotations=presentationOverride=>{
      const state=context(),presentation=media.presentation(presentationOverride||state.presentation),visible=presentation.annotations_visible!==false;
      annotationLayer.replaceChildren();annotationNotesLayer.replaceChildren();annotationLayer.hidden=!visible;annotationNotesLayer.hidden=!visible;
      const ns='http://www.w3.org/2000/svg';
      const draw=(annotation,temporary=false)=>{
        const point=annotationPoint(annotation,presentation);
        if(annotation.type==='note'){
          const width=Math.max(14,Math.min(100,Number(annotation.width)||24)),height=Math.max(7,Math.min(100,Number(annotation.height)||12)),note=doc.createElement('div');
          note.className='scene-annotation-note';note.dataset.annotationId=annotation.id;note.classList.toggle('is-selected',selectedAnnotationId===annotation.id);note.classList.toggle('is-preview',temporary);
          note.setAttribute('role','button');note.setAttribute('aria-label','Anotação: '+(annotation.text||'sem texto'));note.tabIndex=0;note.textContent=annotation.text||'';
          note.style.left=Math.max(0,Math.min(100-width,point.x))+'%';note.style.top=Math.max(0,Math.min(100-height,point.y))+'%';note.style.width=width+'%';note.style.height=height+'%';note.style.color=annotation.color;
          annotationNotesLayer.append(note);return;
        }
        const group=doc.createElementNS(ns,'g');group.dataset.annotationId=annotation.id;group.classList.toggle('is-selected',selectedAnnotationId===annotation.id);group.classList.toggle('is-preview',temporary);group.setAttribute('stroke',annotation.color);group.setAttribute('fill','none');group.setAttribute('stroke-width','0.45');group.setAttribute('vector-effect','non-scaling-stroke');
        if(annotation.type==='arrow'){
          const x2=point.x+annotation.width,y2=point.y+annotation.height,line=doc.createElementNS(ns,'line'),head=doc.createElementNS(ns,'polygon');
          line.setAttribute('x1',point.x);line.setAttribute('y1',point.y);line.setAttribute('x2',x2);line.setAttribute('y2',y2);head.setAttribute('points',arrowheadPoints(point.x,point.y,x2,y2));head.setAttribute('fill',annotation.color);head.setAttribute('stroke','none');group.append(line,head);
        }else if(annotation.type==='mark'){
          if(Number(annotation.width)>0&&Number(annotation.height)>0){const rect=doc.createElementNS(ns,'rect');rect.setAttribute('x',point.x);rect.setAttribute('y',point.y);rect.setAttribute('width',annotation.width);rect.setAttribute('height',annotation.height);rect.setAttribute('fill',annotation.color+'22');rect.setAttribute('stroke',annotation.color);rect.setAttribute('stroke-dasharray','1.2 0.8');group.append(rect);}
          else{const circle=doc.createElementNS(ns,'circle');circle.setAttribute('cx',point.x);circle.setAttribute('cy',point.y);circle.setAttribute('r','1.4');circle.setAttribute('fill',annotation.color);group.append(circle);}
        }
        group.style.pointerEvents='visiblePainted';annotationLayer.append(group);
      };
      for(const annotation of presentation.annotations||[]){if(annotation.id===editingAnnotationId)continue;draw(annotationDrag?.id===annotation.id?annotationDrag.preview:annotation);}
      if(annotationDraft&&annotationDraft.id!==editingAnnotationId&&!presentation.annotations?.some(item=>item.id===annotationDraft.id))draw(annotationDraft,true);
      if(inkDrag?.mode==='mark'){
        const end=inkDrag.points.at(-1),geometry=markGeometry(inkDrag.start,end,inkDrag.rect);
        if(geometry)draw({id:'annotation-preview',type:'mark',...geometry,color:inkColor.value,text:''},true);
      }
      if(inkDrag?.mode==='arrow'&&inkDrag.points.length>1){const start=inkDrag.start,end=inkDrag.points.at(-1);draw({id:'annotation-preview',type:'arrow',x:start.x,y:start.y,width:end.x-start.x,height:end.y-start.y,color:inkColor.value,text:''},true);}
    };
    const context = () => read();
    const getItem = state => selectedIds.size === 1 ? media.presentation(state.presentation).elements.find(item => item.id === selected) : null;
    const collectiveProperties={
      x:['*'],y:['*'],width:['*'],height:['*'],scale:['*'],rotation:['*'],opacity:['*'],visible:['*'],anchor_x:['*'],anchor_y:['*'],parallax_x:['*'],parallax_y:['*'],flip_x:['*'],flip_y:['*'],
      fill:['rectangle','ellipse'],stroke:['rectangle','ellipse','line','arrow'],stroke_width:['rectangle','ellipse','line','arrow'],
      color:['text','button'],font_size:['text','button'],align:['text','button'],x1:['line','arrow'],y1:['line','arrow'],x2:['line','arrow'],y2:['line','arrow']
    };
    const getInspectorSelection=()=>{
      const state=context(),current=media.presentation(state.presentation),base=media.presentation(state.base||state.presentation),cue=state.index>=0?base.cues.find(item=>item.block_id===state.blockId):null;
      const localById=new Map((cue?.set||[]).map(item=>[item.id,item]));
      const items=[...selectedIds].map(id=>{
        const item=current.elements.find(candidate=>candidate.id===id);if(!item)return null;
        const baseItem=base.elements.find(candidate=>candidate.id===id)||item,local=localById.get(id)||{};
        return {id,name:item.name||item.type,type:item.type,locked:authoringFlags(base,baseItem).locked,values:item,localProperties:Object.keys(local).filter(key=>key!=='id')};
      }).filter(Boolean);
      return {key:state.key,index:state.index,blockId:state.blockId||'',editable:Boolean(state.editable),items,collectiveProperties};
    };
    const applyCollectiveProperties=(changes,expectedKey)=>{
      const state=context();if(!state.editable||state.key!==expectedKey||selectedIds.size<2||!changes||typeof changes!=='object')return false;
      const keys=Object.keys(changes);if(!keys.length||keys.some(property=>!Object.hasOwn(collectiveProperties,property)))return false;
      const base=media.presentation(state.base||state.presentation),current=media.presentation(state.presentation),selectedItems=current.elements.filter(item=>selectedIds.has(item.id));
      const eligible=selectedItems.filter(item=>!authoringFlags(base,base.elements.find(candidate=>candidate.id===item.id)||item).locked&&keys.some(property=>collectiveProperties[property].includes('*')||collectiveProperties[property].includes(item.type)));
      if(!eligible.length){status.textContent='Nenhum elemento desbloqueado pode receber esta propriedade.';return false;}
      const applicable=eligible.map(item=>({item,changes:Object.fromEntries(keys.filter(property=>collectiveProperties[property].includes('*')||collectiveProperties[property].includes(item.type)).map(property=>[property,changes[property]]))})).filter(entry=>Object.keys(entry.changes).length);
      if(!applicable.length)return false;
      const updated=media.presentation(state.presentation),byId=new Map(applicable.map(entry=>[entry.item.id,entry.changes]));
      updated.elements=updated.elements.map(item=>byId.has(item.id)?media.element({...item,...byId.get(item.id)}):item);
      if(!commit(updated,state.key,true))return false;
      const blocked=selectedItems.length-applicable.length;status.textContent=`Propriedade aplicada a ${applicable.length} elemento${applicable.length===1?'':'s'} em uma operação.${blocked?` ${blocked} elemento${blocked===1?'':'s'} bloqueado${blocked===1?'':'s'} ou incompatível permaneceu sem alterações.`:''}`;return true;
    };
    const restoreInheritedProperty=property=>{
      const state=context(),selection=getInspectorSelection(),entry=selection.items.length===1?selection.items[0]:null;
      if(!entry||entry.locked||!state.editable||state.index<0||!entry.localProperties.includes(property)||!options.writeInheritedProperty?.(state.key,entry.id,property))return false;
      render(true);status.textContent=`${property} voltou a herdar o valor anterior. Desfaça para restaurar a definição local.`;return true;
    };
    const setSelection = ids => {
      selectedIds = new Set(ids);
      selected = selectedIds.size === 1 ? [...selectedIds][0] : '';
    };
    const interactionSelect = panel.querySelector('[data-interaction-choice]');
    const replacementDialog=doc.createElement('dialog');replacementDialog.className='scene-representation-compare';replacementDialog.setAttribute('aria-labelledby','scene-representation-title');replacementDialog.innerHTML='<form method="dialog"><h2 id="scene-representation-title">Comparar representação</h2><div class="scene-representation-pair"><section><h3>Representação atual</h3><div data-current-representation></div></section><section><h3>Imagem proposta</h3><img data-proposed-representation alt="Prévia da imagem escolhida"></section></div><section class="scene-representation-context"><h3>Na composição</h3><p data-collective-consult-status role="status" aria-live="polite">Consulte uma ocorrência disponível para ver sua prévia contextual.</p><div data-context-representation></div></section><section data-collective-controls hidden><h3>Ocorrências afetadas</h3><p>A substituição altera somente as referências à representação de origem nas ocorrências selecionadas. Outros momentos com artes diferentes permanecem como estão.</p><label>Representação para aplicar<select data-collective-target></select></label><label>Enquadramento geral<select data-collective-fit><option value="">Manter enquadramento individual</option><option value="contain">Conter em todas</option><option value="cover">Preencher todas</option><option value="resize">Redimensionar todas</option></select></label><button type="button" data-collective-select-all>Selecionar todas as ocorrências disponíveis</button><ul data-collective-occurrences></ul></section><label data-individual-fit-label>Enquadramento<select data-representation-fit><option value="contain">Conter (padrão)</option><option value="cover">Preencher</option><option value="resize">Redimensionar elemento</option></select></label><p data-representation-fit-error role="alert" aria-live="polite" hidden></p><p data-representation-description></p><p data-representation-compatibility></p><div data-representation-regions></div><div class="scene-element-actions"><button type="button" data-representation-cancel>Cancelar</button><button type="button" data-representation-confirm>Confirmar e substituir</button></div></form>';
    Object.assign(replacementDialog.style,{boxSizing:'border-box',maxWidth:'min(940px, calc(100vw - 32px))',maxHeight:'min(88dvh, 860px)',overflowY:'auto',width:'100%',border:'1px solid #59636e',borderRadius:'10px',background:'#171a1d',color:'#f1f3f5',padding:'14px'});
    const compareStyle=doc.createElement('style');compareStyle.textContent='.scene-representation-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.scene-representation-pair section{min-width:0}.scene-representation-pair [data-current-representation],.scene-representation-pair img{box-sizing:border-box;width:100%;height:220px;display:flex;align-items:center;justify-content:center;object-fit:contain;background:#0b0d0f;border:1px solid #ffffff25}.scene-representation-pair [data-current-representation]>*{max-width:100%;max-height:100%}.scene-representation-context [data-context-representation]{position:relative;box-sizing:border-box;width:100%;height:260px;overflow:hidden;border:1px solid #ffffff25;background:#090b0d}.scene-representation-context [data-context-representation]>.scene-canvas{position:relative!important;inset:auto!important;left:0!important;top:0!important;width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;margin:0!important;transform:none!important;overflow:hidden!important}.scene-representation-context [data-context-representation] .scene-element-tools,.scene-representation-context [data-context-representation] .scene-multi-tools,.scene-representation-context [data-context-representation] .scene-element-hit{display:none!important}.scene-representation-compare [data-representation-fit-error]{margin:0;color:#ffb9b9}.scene-representation-compare h2{font-size:1.15rem}.scene-representation-compare h3{font-size:.95rem}.scene-representation-compare p{line-height:1.5}.scene-representation-compare form{display:grid;gap:10px}.scene-representation-compare [data-collective-occurrences]{list-style:none;margin:0;padding:0;display:grid;gap:7px;max-height:240px;overflow:auto}.scene-representation-compare [data-collective-occurrences] li{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(115px,170px);align-items:center;gap:8px;padding:7px;border:1px solid #ffffff18;border-radius:5px}.scene-representation-compare [data-collective-occurrences] label{display:flex;align-items:center;gap:7px}.scene-representation-compare [data-collective-occurrences] small{display:block;color:#aaa}.scene-representation-compare [data-collective-occurrences] select{min-width:0}.scene-representation-compare [data-collective-occurrences] li[data-unavailable=true]{opacity:.65}.scene-representation-compare [data-collective-controls][hidden]{display:none!important}.scene-representation-compare [data-representation-fit-error]{margin:0;color:#ffb9b9}.scene-representation-compare::backdrop{background:#000b}@media(max-width:520px){.scene-representation-pair{grid-template-columns:1fr}.scene-representation-pair [data-current-representation],.scene-representation-pair img{height:150px}.scene-representation-compare [data-collective-occurrences] li{grid-template-columns:auto minmax(0,1fr)}.scene-representation-compare [data-collective-occurrences] li select{grid-column:2}}';doc.head.append(compareStyle);doc.body.append(replacementDialog);
    compareStyle.textContent+='.scene-representation-compare [data-collective-summary]{padding:9px 11px;border-left:3px solid #d6ad76;background:#ffffff09}.scene-representation-compare [data-collective-occurrences] .scene-collective-sequence-list,.scene-representation-compare [data-collective-occurrences] .scene-collective-occurrence-list{list-style:none;margin:0;padding:4px 0 0 14px;display:grid;gap:6px}.scene-representation-compare [data-document-group]>details>summary,.scene-representation-compare [data-sequence-group]>details>summary{font-weight:650;cursor:pointer;padding:5px}.scene-representation-compare [data-selection-group]>details>label{padding:4px 8px}.scene-representation-compare [data-occurrence-row]{grid-template-columns:minmax(0,1fr) auto minmax(115px,155px)}.scene-representation-compare [data-occurrence-row]>label{min-width:0}.scene-representation-compare [data-occurrence-row]>label span{min-width:0;overflow-wrap:anywhere}.scene-representation-compare [data-occurrence-row]>button{white-space:nowrap}.scene-representation-compare [data-occurrence-row][hidden],[data-document-group][hidden],[data-sequence-group][hidden]{display:none!important}@media(max-width:520px){.scene-representation-compare [data-occurrence-row]{grid-template-columns:minmax(0,1fr) auto}.scene-representation-compare [data-occurrence-row]>select{grid-column:1/-1}.scene-representation-compare [data-collective-occurrences] .scene-collective-sequence-list,.scene-representation-compare [data-collective-occurrences] .scene-collective-occurrence-list{padding-left:7px}}';
    compareStyle.textContent+='.scene-representation-compare{box-sizing:border-box;max-height:min(88dvh,860px);overflow-y:auto;padding:14px}.scene-representation-compare form{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.scene-representation-compare h2{grid-column:1/-1;margin:0}.scene-representation-compare .scene-representation-pair{grid-column:1;grid-row:2;gap:8px}.scene-representation-compare .scene-representation-pair [data-current-representation],.scene-representation-compare .scene-representation-pair img{height:148px}.scene-representation-compare .scene-representation-context{grid-column:2;grid-row:2;min-width:0;margin:0}.scene-representation-compare .scene-representation-context>p{margin:0 0 5px;font-size:.88rem}.scene-representation-compare .scene-representation-context [data-context-representation]{box-sizing:border-box;width:100%;height:auto;aspect-ratio:16/9;max-height:none;overflow:hidden;margin:0 auto}.scene-representation-compare [data-collective-controls],.scene-representation-compare [data-individual-fit-label],.scene-representation-compare [data-representation-fit-error],.scene-representation-compare [data-representation-description],.scene-representation-compare [data-representation-compatibility],.scene-representation-compare [data-representation-regions],.scene-representation-compare .scene-element-actions{grid-column:1/-1}.scene-representation-compare form>p{margin:0;line-height:1.35}.scene-representation-compare [data-collective-controls]>p:first-of-type{margin:0 0 3px}.scene-representation-compare [data-collective-summary]{position:sticky;top:0;z-index:2;margin:0;padding:7px 9px;border:0;border-bottom:1px solid #ffffff20;border-radius:0;background:#202428;font-size:.9rem;line-height:1.35}.scene-representation-compare [data-collective-occurrences]{box-sizing:border-box;max-height:none;overflow:visible;padding:0;gap:3px}.scene-representation-compare [data-collective-occurrences] li:not([data-occurrence-row]){display:block;box-sizing:border-box;min-width:0;width:100%;margin:0;padding:0;border:0;border-radius:0}.scene-representation-compare [data-collective-occurrences] .scene-collective-sequence-list,.scene-representation-compare [data-collective-occurrences] .scene-collective-occurrence-list{box-sizing:border-box;min-width:0;width:100%;padding:2px 0 2px 8px;gap:3px}.scene-representation-compare [data-document-group]>details>summary,.scene-representation-compare [data-sequence-group]>details>summary{padding:3px 2px}.scene-representation-compare [data-selection-group]>details>label{box-sizing:border-box;max-width:100%;padding:2px 4px;font-size:.86rem}.scene-representation-compare [data-occurrence-row]{box-sizing:border-box;grid-template-columns:minmax(0,1fr) 78px minmax(145px,180px);gap:7px;width:100%;padding:5px 2px;border:0;border-bottom:1px solid #ffffff16;border-radius:0}.scene-representation-compare [data-occurrence-row]>label{min-width:0;align-items:flex-start;overflow-wrap:anywhere}.scene-representation-compare [data-occurrence-row]>label input{flex:0 0 auto;margin-top:3px;accent-color:#d6ad76}.scene-representation-compare [data-occurrence-row]>button{min-height:30px;padding:4px 7px}.scene-representation-compare select{box-sizing:border-box;min-width:0;max-width:100%;padding:6px 26px 6px 8px;border:1px solid #4b535b;border-radius:4px;background:#24292e;color:#f1f3f5;font:inherit}.scene-representation-compare button{min-height:32px;padding:5px 9px;border:1px solid #4b535b;border-radius:4px;background:#282d32;color:#ece9e3;font:inherit;cursor:pointer}.scene-representation-compare button:hover:not(:disabled){background:#343a40}.scene-representation-compare button:disabled{opacity:.5;cursor:default}.scene-representation-compare :is(button,select,input):focus-visible,.scene-representation-compare summary:focus-visible{outline:2px solid #d6ad76;outline-offset:2px}.scene-representation-compare .scene-element-actions{justify-content:flex-end;gap:8px;padding-top:5px;border-top:1px solid #ffffff20}.scene-representation-compare [data-representation-cancel]{order:0}.scene-representation-compare [data-representation-confirm]{order:1;background:#343a40;color:#fff}.scene-representation-compare [data-collective-controls][hidden]{display:none!important}.scene-representation-compare .scene-compare-empty{display:flex;box-sizing:border-box;min-height:140px;height:100%;align-items:center;justify-content:center;margin:0;padding:18px;border:0;background:#202428;color:#c9cdd1;text-align:center;line-height:1.45}@media(max-width:680px){.scene-representation-compare form{grid-template-columns:minmax(0,1fr)}.scene-representation-compare h2,.scene-representation-compare .scene-representation-pair,.scene-representation-compare .scene-representation-context,.scene-representation-compare [data-collective-controls],.scene-representation-compare [data-individual-fit-label],.scene-representation-compare [data-representation-fit-error],.scene-representation-compare [data-representation-description],.scene-representation-compare [data-representation-compatibility],.scene-representation-compare [data-representation-regions],.scene-representation-compare .scene-element-actions{grid-column:1}.scene-representation-compare .scene-representation-pair{grid-row:auto}.scene-representation-compare .scene-representation-context{grid-row:auto}.scene-representation-compare .scene-representation-pair [data-current-representation],.scene-representation-compare .scene-representation-pair img{height:130px}}@media(max-width:520px){.scene-representation-compare [data-occurrence-row]{grid-template-columns:minmax(0,1fr) 74px}.scene-representation-compare [data-occurrence-row]>select{grid-column:1/-1}.scene-representation-compare [data-collective-occurrences] .scene-collective-sequence-list,.scene-representation-compare [data-collective-occurrences] .scene-collective-occurrence-list{padding-left:5px}}';
    compareStyle.textContent+='.scene-collective-preview .scene-element[data-element-type=hotspot]>.scene-element-content{visibility:visible;display:flex;align-items:center;justify-content:center;padding:8px;border:2px dashed #ffe09baa;background:#ffe09b20;color:#ffe09b!important}.scene-collective-preview .scene-element-hit{display:none!important}.scene-collective-preview,.scene-collective-preview *{pointer-events:none!important}.scene-representation-context [data-collective-consult-status]{min-height:1.4em;color:#e6dfd4}.scene-representation-compare [data-occurrence-row][data-consulted=true]{background:#ffffff09}';
    const collectiveControls=replacementDialog.querySelector('[data-collective-controls]'),collectiveSummary=doc.createElement('p'),collectiveFilterLabel=doc.createElement('label'),collectiveFilter=doc.createElement('select');
    collectiveSummary.dataset.collectiveSummary='true';collectiveSummary.setAttribute('role','status');collectiveSummary.setAttribute('aria-live','polite');collectiveSummary.textContent='Nenhuma ocorrência consultada.';
    collectiveFilterLabel.append('Filtrar ocorrências ',collectiveFilter);collectiveFilter.setAttribute('aria-label','Filtrar ocorrências por atenção');
    [['all','Todas'],['preserved','Com estados preservados'],['inherited','Com estados herdados'],['multiple','Com vários estados afetados'],['locked','Bloqueadas']].forEach(([value,label])=>collectiveFilter.add(new Option(label,value)));
    const collectiveTargetLabel=collectiveControls.querySelector('label');collectiveControls.insertBefore(collectiveSummary,collectiveTargetLabel);collectiveControls.insertBefore(collectiveFilterLabel,collectiveTargetLabel);
    let replacementPending=null,replacementObjectUrl='';
    const updateCollectiveConsultation=()=>{
      const status=replacementDialog.querySelector('[data-collective-consult-status]'),uses=replacementPending?.collective?.uses||[];
      replacementDialog.querySelectorAll('[data-occurrence-row]').forEach(row=>{const input=row.querySelector('[data-occurrence-check]'),button=row.querySelector('button'),consulted=Boolean(input&&input.value===collectiveConsultedKey);row.dataset.consulted=String(consulted);if(button){button.textContent=consulted?'Consultando':'Consultar';button.setAttribute('aria-pressed',String(consulted));const label=input?.closest('label')?.querySelector('span span')?.textContent||'ocorrência';button.setAttribute('aria-label',`${consulted?'Consultando':'Consultar'} ${label}`);}});
      const occurrence=uses.find(item=>artOccurrenceKey(item)===collectiveConsultedKey);
      if(status)status.textContent=occurrence?`Consultando: ${occurrence.elementName||'Elemento sem nome'} · ${occurrence.documentTitle||'Documento'} / ${occurrence.sequenceTitle||'Sequência'}. A prévia mostra seus estados e regiões interativas.`:'Consulte uma ocorrência disponível para ver seus estados narrativos e regiões interativas.';
    };
    const nativePreviewSvg=nativeId=>{
      const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('role','img');svg.setAttribute('aria-label','Representação provisória');
      const make=(name,attrs)=>{const element=doc.createElementNS('http://www.w3.org/2000/svg',name);for(const [key,value]of Object.entries(attrs))element.setAttribute(key,String(value));return element;};
      const stroke='#263747',fill='#d6bd8a',accent='#567a94',line=(x1,y1,x2,y2,w=5)=>svg.append(make('line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-linecap':'round'})),rect=(x,y,width,height,rx=2,color=fill)=>svg.append(make('rect',{x,y,width,height,rx,fill:color,stroke,'stroke-width':3})),circle=(cx,cy,r,color=fill)=>svg.append(make('circle',{cx,cy,r,fill,stroke,'stroke-width':3}));
      switch(nativeId){case'door':rect(22,8,56,84);circle(67,52,3,accent);break;case'window':rect(12,14,76,70);line(50,15,50,83,4);line(14,49,86,49,4);break;case'table':rect(12,27,76,12,3);line(22,40,18,88);line(78,40,82,88);break;case'chair':rect(27,14,46,38,5);rect(20,52,60,12,3,accent);line(26,64,20,90);line(74,64,80,90);break;case'phone':rect(31,8,38,84,9,accent);rect(36,18,28,52,2,'#f1ead9');circle(50,80,4);break;case'book':rect(18,12,64,76,4);line(50,14,50,86,3);line(29,25,43,25,2);line(57,25,71,25,2);break;case'key':circle(31,42,19,'none');line(49,42,88,42,7);line(72,43,72,59,5);line(84,43,84,54,5);break;case'portrait-silhouette':circle(50,30,17,accent);svg.append(make('path',{d:'M18 92c2-23 15-37 32-37s30 14 32 37z',fill:accent,stroke,'stroke-width':3}));break;case'full-body-silhouette':circle(50,17,13,accent);svg.append(make('path',{d:'M39 33h22l9 34-8 2-2 27H40l-2-27-8-2z',fill:accent,stroke,'stroke-width':3}));line(35,43,17,68,8);line(65,43,83,68,8);break;case'group-silhouette':circle(31,27,13,accent);circle(69,27,13,accent);svg.append(make('path',{d:'M7 83c1-22 9-34 24-34 8 0 14 4 19 12 5-8 11-12 19-12 15 0 23 12 24 34z',fill:accent,stroke,'stroke-width':3}));break;default:rect(18,20,64,64,8);}
      Object.assign(svg.style,{width:'100%',height:'100%',display:'block'});return svg;
    };
    const renderNativePreview=nativeId=>nativePreviewSvg(nativeId);
    const representationAspectRatio=candidate=>{const viewport=options.representationViewport?.()||{};return candidate.naturalWidth/candidate.naturalHeight*(Number(viewport.height)||720)/(Number(viewport.width)||1280);};
    const refreshContextPreview=()=>{
      const host=replacementDialog.querySelector('[data-context-representation]'),candidate=replacementDialog.querySelector('[data-proposed-representation]'),mode=replacementDialog.querySelector('[data-representation-fit]').value;host.replaceChildren();
      const scene=surface.matches?.('.scene-canvas')?surface:surface.querySelector('.scene-canvas');if(!scene){host.textContent='A prévia da composição não está disponível agora.';return;}const clone=scene.cloneNode(true);clone.classList.add('scene-editing');clone.removeAttribute('id');clone.removeAttribute('data-scene-fixed');clone.removeAttribute('data-scene-profile');clone.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));clone.querySelectorAll('.scene-element-tools,.scene-multi-tools,.scene-element-hit').forEach(node=>node.remove());const target=[...clone.querySelectorAll('[data-scene-element]')].find(node=>node.dataset.sceneElement===String(replacementPending?.id||''));
      if(!target){host.textContent='Não foi possível localizar esta ocorrência na composição atual.';return;}const original=target.querySelector('.scene-element-content');const image=doc.createElement('img');image.alt='Representação proposta no contexto da composição';image.src=candidate.currentSrc||candidate.src;image.dataset.contextReplacement='true';image.style.objectFit=mode==='cover'?'cover':'contain';image.style.width='100%';image.style.height='100%';image.style.display='block';if(original)original.replaceWith(image);else target.replaceChildren(image);if(mode==='resize'&&replacementPending?.target&&candidate.naturalWidth&&candidate.naturalHeight){const item=replacementPending.target,width=item.height*representationAspectRatio(candidate);target.style.left=`${item.x+(item.width-width)*item.anchor_x/100}%`;target.style.width=`${width}%`;}
      host.append(clone);
    };
    const closeReplacement=()=>{collectivePreviewRenderer?.dispose?.();collectivePreviewRenderer=null;if(replacementDialog.open)replacementDialog.close();if(replacementObjectUrl){win.URL.revokeObjectURL(replacementObjectUrl);replacementObjectUrl='';}replacementPending=null;};
    const showRepresentationComparison=(occurrence,asset,representationId='')=>{
      if(representationId&&!asset)asset=(options.artRepresentations?.()||[]).find(item=>item.id===representationId)?.asset;
      if(!asset)return false;
      const state=context(),target=media.presentation(state.presentation).elements.find(item=>item.id===occurrence.elementId);if(!target||!state.editable)return false;
      replacementDialog.querySelector('[data-collective-controls]').hidden=true;replacementDialog.querySelector('[data-individual-fit-label]').hidden=false;replacementDialog.querySelector('#scene-representation-title').textContent='Comparar representação';replacementDialog.querySelector('[data-collective-consult-status]').textContent='A prévia mostra a representação proposta nesta ocorrência; a composição só muda após a confirmação.';replacementDialog.querySelector('[data-representation-confirm]').textContent='Confirmar e substituir';
      const base=media.presentation(state.base||state.presentation).elements.find(item=>item.id===target.id)||target;if(authoringFlags(state.base||state.presentation,base).locked){status.textContent='A ocorrência está bloqueada. Desbloqueie-a pelas Camadas antes de substituir a representação.';return false;}
      const currentBox=replacementDialog.querySelector('[data-current-representation]'),oldNode=surface.querySelector(`[data-scene-element="${win.CSS?.escape?win.CSS.escape(target.id):target.id}"] .scene-element-content`),candidate=replacementDialog.querySelector('[data-proposed-representation]');currentBox.replaceChildren();if(target.visual_representation?.asset||target.asset){const currentAsset=target.visual_representation?.asset||target.asset,img=doc.createElement('img');img.alt='Representação visual atual';img.src=media.source(currentAsset,'image');img.style.objectFit=target.fit==='cover'?'cover':'contain';currentBox.append(img);}else if(target.type==='native'){currentBox.append(oldNode?oldNode.cloneNode(true):nativePreviewSvg(target.native_id));}else if(oldNode){currentBox.append(oldNode.cloneNode(true));}else{currentBox.textContent=target.name||'Representação atual';}candidate.src=media.source(asset,'image');replacementDialog.querySelector('[data-representation-fit]').value='contain';candidate.style.objectFit='contain';
      replacementDialog.querySelector('[data-representation-description]').textContent='A prévia mantém a identidade da ocorrência, sua posição, escala, rotação, âncora, grupo e vínculos narrativos. A escolha só será aplicada após a confirmação.';
      const compatibility=replacementDialog.querySelector('[data-representation-compatibility]');compatibility.textContent=state.schemaVersion<10?'Antes de salvar, você será informado de que versões anteriores do Docs não poderão abrir este projeto e que a sincronização remota ainda não está disponível. Cancelar mantém o arquivo e a composição como estão.':'Esta alteração será gravada localmente; a sincronização remota permanece indisponível.';
      const regionBox=replacementDialog.querySelector('[data-representation-regions]'),regions=media.presentation(state.presentation).elements.filter(item=>item.type==='hotspot');regionBox.replaceChildren();if(regions.length){const heading=doc.createElement('strong');heading.textContent='Regiões interativas desta cena';const list=doc.createElement('ul');regions.forEach(item=>{const li=doc.createElement('li');li.textContent=item.name||'Região clicável';list.append(li);});regionBox.append(heading,list);}
      replacementPending={key:state.key,id:target.id,asset,representationId,documentId:occurrence.documentId||state.documentId,sequenceId:occurrence.sequenceId||state.sequenceId,target:cloneSceneItem(target)};replacementDialog.showModal();refreshContextPreview();return true;
    };
    let collectivePreviewRenderer=null;
    let collectiveConsultedKey='';
    const refreshCollectiveContextPreview=()=>{
      const host=replacementDialog.querySelector('[data-context-representation]'),candidate=replacementDialog.querySelector('[data-proposed-representation]'),candidateId=replacementDialog.querySelector('[data-collective-target]').value,selectedRow=collectiveConsultedKey,occurrence=(replacementPending?.collective?.uses||[]).find(item=>artOccurrenceKey(item)===selectedRow);
      collectivePreviewRenderer?.dispose?.();collectivePreviewRenderer=null;host.replaceChildren();const emptyPreview=message=>{const note=doc.createElement('p');note.className='scene-compare-empty';note.textContent=message;host.replaceChildren(note);};if(!candidateId){emptyPreview('Escolha uma representação para visualizar a comparação na composição.');return;}if(!occurrence){const available=(replacementPending?.collective?.uses||[]).some(item=>!item.locked);emptyPreview(available?'Clique em Consultar em uma ocorrência disponível para ver seus estados narrativos e regiões interativas.':'Todas as ocorrências estão bloqueadas. Desbloqueie uma ocorrência para consultar sua prévia.');return;}
      const contexts=options.artRepresentationContexts?.(occurrence,replacementPending.collective.sourceRepresentationId,candidateId)||[];if(!contexts.length){emptyPreview('Não há estados narrativos disponíveis para esta ocorrência.');return;}
      const stateSelect=doc.createElement('select'),consequence=doc.createElement('p');stateSelect.setAttribute('aria-label','Estado narrativo para comparação');consequence.setAttribute('role','status');consequence.setAttribute('aria-live','polite');contexts.forEach((item,index)=>stateSelect.add(new Option(`${item.label} · ${item.affected?'será atualizado':'permanecerá como está'}`,String(index))));
      const frame=doc.createElement('div');frame.className='scene-collective-context-stage';Object.assign(frame.style,{position:'relative',width:'100%',aspectRatio:'16 / 9',overflow:'hidden',background:'#111923',isolation:'isolate'});
      const selectedInput=[...replacementDialog.querySelectorAll('[data-occurrence-check]')].find(input=>input.value===artOccurrenceKey(occurrence)),selectedMode=selectedInput?.closest('[data-occurrence-row]')?.querySelector('[data-occurrence-fit]')?.value||'contain';candidate.style.objectFit=selectedMode==='cover'?'cover':'contain';candidate.style.aspectRatio='';
      const draw=()=>{collectivePreviewRenderer?.dispose?.();frame.replaceChildren();const snapshot=contexts[Number(stateSelect.value)||0];if(!snapshot?.presentation)return;const presentation=cloneSceneItem(snapshot.presentation),candidate=replacementDialog.querySelector('[data-proposed-representation]'),target=presentation.elements?.find(item=>item.id===occurrence.elementId);if(target&&snapshot.affected){if(selectedMode==='cover'||selectedMode==='contain')target.fit=selectedMode;else if(candidate?.naturalWidth&&candidate?.naturalHeight){const width=Number(target.height)*representationAspectRatio(candidate),ax=Number(target.anchor_x??50)/100;target.x=Number(target.x||0)+(Number(target.width)-width)*ax;target.width=width;target.fit='contain';}}const overlaps=(presentation.elements||[]).filter(item=>item.type==='hotspot'&&target&&item.x<target.x+target.width&&item.x+item.width>target.x&&item.y<target.y+target.height&&item.y+item.height>target.y);consequence.textContent=overlaps.length?`${overlaps.length} região${overlaps.length===1?'':'ões'} interativa${overlaps.length===1?'':'s'} cruza${overlaps.length===1?'':'m'} a área da representação neste estado e permanecerá${overlaps.length===1?'':'ão'} na posição atual.`:'As regiões interativas deste estado permanecem nas posições atuais.';frame.style.backgroundColor=presentation.scene||'#111923';collectivePreviewRenderer=media.createScene(frame,{authoring:true,reducedMotion:()=>true,characters:()=>[]});collectivePreviewRenderer.update(presentation,null);collectivePreviewRenderer.setActive(false);collectivePreviewRenderer.layer.classList.add('scene-collective-preview');};
      stateSelect.addEventListener('change',draw);host.append(stateSelect,frame,consequence);draw();
    };
    const artOccurrenceKey=occurrence=>JSON.stringify([occurrence.documentId,occurrence.sequenceId,occurrence.elementId]);
    const updateCollectiveSelection=()=>{
      const list=replacementDialog.querySelector('[data-collective-occurrences]'),checks=[...list.querySelectorAll('[data-occurrence-check]')],selected=checks.filter(input=>input.checked),available=checks.filter(input=>!input.disabled),blocked=checks.length-available.length,affected=selected.reduce((total,input)=>total+Number(input.closest('[data-occurrence-row]')?.dataset.affectedStates||0)+Number(input.closest('[data-occurrence-row]')?.dataset.inheritedCount||0),0),preserved=selected.reduce((total,input)=>total+Number(input.closest('[data-occurrence-row]')?.dataset.preservedStates||0),0);
      list.querySelectorAll('[data-group-check]').forEach(groupCheck=>{const children=[...groupCheck.closest('[data-selection-group]')?.querySelectorAll('[data-occurrence-check]:not(:disabled)')||[]];const checked=children.filter(input=>input.checked).length;groupCheck.checked=children.length>0&&checked===children.length;groupCheck.indeterminate=checked>0&&checked<children.length;});
      const visibleTotal=available.length,availableLabel=visibleTotal===1?'disponível':'disponíveis';collectiveSummary.textContent=`${selected.length} de ${visibleTotal} ocorrência${visibleTotal===1?'':'s'} ${availableLabel} selecionada${selected.length===1?'':'s'} · ${affected} estado${affected===1?'':'s'} narrativo${affected===1?' será':'s serão'} atualizado${affected===1?'':'s'} · ${preserved} estado${preserved===1?'':'s'} com outra representação permanecerá${preserved===1?'':'ão'} intacto${preserved===1?'':'s'}${blocked?` · ${blocked} bloqueada${blocked===1?'':'s'}`:''}.`;
      const confirm=replacementDialog.querySelector('[data-representation-confirm]');confirm.textContent=selected.length?`Confirmar substituição · ${selected.length}`:'Confirmar substituição coletiva';
      list.querySelectorAll('[data-document-group],[data-sequence-group]').forEach(group=>{const rows=[...group.querySelectorAll('[data-occurrence-row]')];group.hidden=rows.length>0&&!rows.some(row=>!row.hidden);});
    };
    const filterCollectiveOccurrences=()=>{
      const filter=collectiveFilter.value,list=replacementDialog.querySelector('[data-collective-occurrences]');list.querySelectorAll('[data-occurrence-row]').forEach(row=>{row.hidden=filter==='locked'?row.dataset.locked!=='true':filter==='preserved'?Number(row.dataset.preservedStates)===0:filter==='inherited'?row.dataset.inherited!=='true':filter==='multiple'?(Number(row.dataset.affectedStates)+Number(row.dataset.inheritedCount))<2:false;});updateCollectiveSelection();};
    const showCollectiveRepresentationComparison=sourceRepresentationId=>{
      const state=context();if(!state.editable||state.schemaVersion<10)return false;
      const source=(options.artRepresentations?.()||[]).find(item=>item.id===sourceRepresentationId),uses=options.artRepresentationUsage?.(sourceRepresentationId)||[];if(!source||!uses.length)return false;
      const targets=(options.artRepresentations?.()||[]).filter(item=>item.id!==sourceRepresentationId&&(!source.art_need_id||!item.art_need_id||item.art_need_id===source.art_need_id));if(!targets.length){status.textContent='Não há outra representação compatível para comparar.';return false;}
      const currentBox=replacementDialog.querySelector('[data-current-representation]'),candidate=replacementDialog.querySelector('[data-proposed-representation]'),targetSelect=replacementDialog.querySelector('[data-collective-target]'),list=replacementDialog.querySelector('[data-collective-occurrences]'),collective=replacementDialog.querySelector('[data-collective-controls]');currentBox.replaceChildren();
      replacementDialog.querySelector('#scene-representation-title').textContent='Comparação coletiva de representação';
      if(source.asset){const image=doc.createElement('img');image.alt=`Representação de origem: ${source.name||'representação'}`;image.src=media.source(source.asset,'image');currentBox.append(image);}else if(source.origin?.kind==='native')currentBox.append(nativePreviewSvg(source.origin.native_id));else currentBox.textContent=source.name||'Representação atual';
      targetSelect.replaceChildren(...targets.map(item=>new Option(`${item.name||'Representação'}${item.art_need_id&&item.art_need_id!==source.art_need_id?' · outra necessidade':''}`,item.id)));const target=targets[0];candidate.src=media.source(target.asset,'image');candidate.style.objectFit='contain';replacementDialog.querySelector('[data-individual-fit-label]').hidden=true;collective.hidden=false;list.replaceChildren();
      collectiveConsultedKey='';collectiveFilter.value='all';
      const byDocument=new Map();for(const use of uses){if(!byDocument.has(use.documentId))byDocument.set(use.documentId,{title:use.documentTitle||'Documento',sequences:new Map()});const document=byDocument.get(use.documentId);if(!document.sequences.has(use.sequenceId))document.sequences.set(use.sequenceId,{title:use.sequenceTitle||'Sequência',uses:[]});document.sequences.get(use.sequenceId).uses.push(use);}
      for(const [documentId,document] of byDocument){const docItem=doc.createElement('li'),docDetails=doc.createElement('details'),docSummary=doc.createElement('summary'),docGroupLabel=doc.createElement('label'),docCheck=doc.createElement('input'),docText=doc.createElement('span'),sequenceList=doc.createElement('ul');docItem.dataset.documentGroup='true';docItem.dataset.selectionGroup='document';docDetails.open=true;docSummary.textContent=`${document.title} · ${[...document.sequences.values()].reduce((sum,sequence)=>sum+sequence.uses.length,0)} ocorrências`;docCheck.type='checkbox';docCheck.dataset.groupCheck='document';docText.textContent='Incluir ocorrências disponíveis deste documento';docGroupLabel.append(docCheck,docText);sequenceList.className='scene-collective-sequence-list';docDetails.append(docSummary,docGroupLabel,sequenceList);docItem.append(docDetails);list.append(docItem);
        for(const [sequenceId,sequence] of document.sequences){const seqItem=doc.createElement('li'),seqDetails=doc.createElement('details'),seqSummary=doc.createElement('summary'),seqGroupLabel=doc.createElement('label'),seqCheck=doc.createElement('input'),seqText=doc.createElement('span'),rows=doc.createElement('ul');seqItem.dataset.sequenceGroup='true';seqItem.dataset.selectionGroup='sequence';seqDetails.open=true;seqSummary.textContent=`${sequence.title} · ${sequence.uses.length}`;seqCheck.type='checkbox';seqCheck.dataset.groupCheck='sequence';seqText.textContent='Incluir ocorrências disponíveis desta sequência';seqGroupLabel.append(seqCheck,seqText);rows.className='scene-collective-occurrence-list';seqDetails.append(seqSummary,seqGroupLabel,rows);seqItem.append(seqDetails);sequenceList.append(seqItem);const nameTotals=new Map(),nameSeen=new Map();for(const use of sequence.uses){const baseName=use.elementName||'Elemento sem nome';nameTotals.set(baseName,(nameTotals.get(baseName)||0)+1);}
          for(const use of sequence.uses){const row=doc.createElement('li'),check=doc.createElement('input'),entryLabel=doc.createElement('label'),name=doc.createElement('span'),states=doc.createElement('small'),details=doc.createElement('span'),consult=doc.createElement('button'),fit=doc.createElement('select'),unavailable=Boolean(use.locked),baseName=use.elementName||'Elemento sem nome',ordinal=(nameSeen.set(baseName,(nameSeen.get(baseName)||0)+1),nameSeen.get(baseName)),displayName=nameTotals.get(baseName)>1?`${baseName} · ocorrência ${ordinal}`:baseName;row.dataset.occurrenceRow='true';row.dataset.locked=String(unavailable);row.dataset.affectedStates=String(use.affectedStates?.length||0);row.dataset.preservedStates=String(use.preservedMoments?.length||0);row.dataset.inheritedCount=String(use.inheritedMoments?.length||0);row.dataset.inherited=String(Boolean(use.inheritedMoments?.length));check.type='checkbox';check.dataset.occurrenceCheck='true';check.value=artOccurrenceKey(use);check.disabled=unavailable;entryLabel.append(check);name.textContent=displayName;states.textContent=[use.affectedStates?.join(', '),use.inheritedMoments?.length?`Herdado em ${use.inheritedMoments.length} momento${use.inheritedMoments.length===1?'':'s'}`:'',use.preservedMoments?.length?`Preservado em ${use.preservedMoments.length} momento${use.preservedMoments.length===1?'':'s'} com outra representação`:'' ].filter(Boolean).join(' · ')||'Composição base';details.append(name,states);entryLabel.append(details);consult.type='button';consult.textContent='Consultar';consult.setAttribute('aria-pressed','false');consult.setAttribute('aria-label',`Consultar ${displayName} em ${document.title}, ${sequence.title}`);fit.dataset.occurrenceFit='true';fit.setAttribute('aria-label',`Enquadramento para ${displayName}`);[['contain','Conter'],['cover','Preencher'],['resize','Redimensionar']].forEach(([value,text])=>fit.add(new Option(text,value)));row.append(entryLabel,consult,fit);if(unavailable){row.dataset.unavailable='true';const reason=doc.createElement('small');reason.textContent='Bloqueada por controle individual ou grupo superior; remova o bloqueio antes de incluí-la.';row.append(reason);}check.addEventListener('change',()=>{updateCollectiveSelection();validateReplacementFit();});consult.addEventListener('click',()=>{collectiveConsultedKey=check.value;updateCollectiveConsultation();refreshCollectiveContextPreview();});fit.addEventListener('change',()=>{validateReplacementFit();refreshCollectiveContextPreview();});rows.append(row);}
        }
      }
      list.onchange=event=>{const groupCheck=event.target.closest?.('[data-group-check]');if(!groupCheck)return;const group=groupCheck.closest('[data-selection-group]');group?.querySelectorAll('[data-occurrence-check]:not(:disabled)').forEach(input=>{input.checked=groupCheck.checked;});updateCollectiveSelection();refreshCollectiveContextPreview();validateReplacementFit();};
      collectiveFilter.onchange=filterCollectiveOccurrences;
      const selectAll=replacementDialog.querySelector('[data-collective-select-all]'),generalFit=replacementDialog.querySelector('[data-collective-fit]');selectAll.onclick=()=>{list.querySelectorAll('[data-occurrence-check]:not(:disabled)').forEach(input=>input.checked=true);refreshCollectiveContextPreview();updateCollectiveSelection();validateReplacementFit();};generalFit.value='';generalFit.onchange=()=>{if(generalFit.value)list.querySelectorAll('[data-occurrence-row]').forEach(row=>{const checkbox=row.querySelector('[data-occurrence-check]'),fit=row.querySelector('[data-occurrence-fit]');if(checkbox?.checked&&fit)fit.value=generalFit.value;});refreshCollectiveContextPreview();validateReplacementFit();};targetSelect.onchange=()=>{const chosen=targets.find(item=>item.id===targetSelect.value);if(chosen)candidate.src=media.source(chosen.asset,'image');refreshCollectiveContextPreview();validateReplacementFit();};
      replacementPending={key:state.key,id:uses[0].elementId,asset:target.asset,representationId:target.id,documentId:uses[0].documentId,sequenceId:uses[0].sequenceId,target:cloneSceneItem(options.artNeedRepresentation?.(uses[0])||{}),collective:{sourceRepresentationId,uses,targets}};
      replacementDialog.querySelector('[data-representation-description]').textContent='Selecione explicitamente as ocorrências e o enquadramento de cada uma. A operação troca somente as referências à representação de origem; momentos com outra arte e ocorrências não selecionadas serão preservados.';
      replacementDialog.querySelector('[data-representation-compatibility]').textContent='A substituição será uma única operação reversível, salva neste dispositivo. A sincronização remota continua indisponível.';
      replacementDialog.querySelector('[data-representation-regions]').textContent='As regiões interativas são exibidas sobre a prévia contextual e permanecerão nas posições atuais.';
      replacementDialog.querySelector('[data-representation-confirm]').textContent='Confirmar substituição coletiva';replacementDialog.querySelector('[data-representation-fit-error]').textContent='';replacementDialog.querySelector('[data-representation-fit-error]').hidden=true;updateCollectiveConsultation();replacementDialog.showModal();filterCollectiveOccurrences();refreshCollectiveContextPreview();validateReplacementFit();return true;
    };
    const cloneSceneItem=item=>JSON.parse(JSON.stringify(item));
    const validateReplacementFit=()=>{
      const fit=replacementDialog.querySelector('[data-representation-fit]').value,candidate=replacementDialog.querySelector('[data-proposed-representation]'),target=replacementPending?.target,error=replacementDialog.querySelector('[data-representation-fit-error]'),confirm=replacementDialog.querySelector('[data-representation-confirm]');
      let message='';
      if(replacementPending?.collective){
        const selected=[...replacementDialog.querySelectorAll('[data-occurrence-check]:checked')];
        if(!selected.length)message='Selecione ao menos uma ocorrência para continuar.';
        else if(selected.some(input=>input.disabled))message='Remova da seleção qualquer ocorrência bloqueada antes de continuar.';
        else if(selected.some(input=>input.closest('li')?.dataset.unavailable==='true'))message='Uma ocorrência selecionada está bloqueada. A composição foi preservada.';
        else if(selected.some(input=>input.closest('li')?.querySelector('select')?.value==='resize')){
          if(!candidate?.naturalWidth||!candidate?.naturalHeight)message='Aguarde a imagem carregar para conferir este enquadramento.';
          else for(const input of selected){const row=replacementPending.collective.uses.find(item=>artOccurrenceKey(item)===input.value),mode=input.closest('li')?.querySelector('select')?.value;if(mode!=='resize')continue;const contexts=options.artRepresentationContexts?.(row,replacementPending.collective.sourceRepresentationId,replacementDialog.querySelector('[data-collective-target]').value)||[],states=contexts.filter(item=>item.affected&&item.target);for(const state of states){const width=Number(state.target.height)*representationAspectRatio(candidate);if(!Number.isFinite(width)||width<1||width>300){message=`O enquadramento Redimensionar não cabe em todos os estados narrativos de “${row.elementName}”. Escolha Conter ou Preencher para essa ocorrência.`;break;}}if(message)break;}
        }
      }else if(fit==='resize'){
        if(!candidate?.naturalWidth||!candidate?.naturalHeight)message='Aguarde a imagem carregar para conferir este enquadramento.';
        else if(!target)message='A ocorrência não está disponível para conferir o redimensionamento.';
        else{
          const width=Number(target.height)*representationAspectRatio(candidate);
          if(!Number.isFinite(width)||width<1||width>300)message='As proporções desta imagem ultrapassam a área permitida para redimensionar. Escolha Conter ou Preencher para manter a composição.';
        }
      }
      error.textContent=message;error.hidden=!message;confirm.disabled=Boolean(message)||confirm.dataset.saving==='true';return !message;
    };
    replacementDialog.querySelector('[data-representation-fit]').addEventListener('change',event=>{
      if(replacementPending?.collective){const mode=event.target.value,candidate=replacementDialog.querySelector('[data-proposed-representation]');candidate.style.objectFit=mode==='cover'?'cover':'contain';refreshCollectiveContextPreview();validateReplacementFit();return;}
      const mode=event.target.value,candidate=replacementDialog.querySelector('[data-proposed-representation]'),target=replacementPending?.target;if(!candidate)return;
      candidate.style.objectFit=mode==='cover'?'cover':'contain';
      const note=replacementDialog.querySelector('[data-representation-description]');
      if(target&&candidate.naturalWidth&&candidate.naturalHeight){const width=mode==='resize'?target.height*representationAspectRatio(candidate):target.width,height=target.height,x=target.x+(target.width-width)*target.anchor_x/100,y=target.y+(target.height-height)*target.anchor_y/100;note.textContent=`${mode==='resize'?'A nova caixa terá':'A caixa existente permanece com'} ${width.toFixed(1)}% × ${height.toFixed(1)}%; âncora preservada em (${target.anchor_x}%, ${target.anchor_y}%). A confirmação afeta somente esta ocorrência.`;if(mode==='resize')candidate.style.aspectRatio=`${candidate.naturalWidth}/${candidate.naturalHeight}`;else candidate.style.aspectRatio='';const regions=media.presentation(context().presentation).elements.filter(item=>item.type==='hotspot'),overlap=regions.filter(region=>region.x<x+width&&region.x+region.width>x&&region.y<y+height&&region.y+region.height>y);if(overlap.length)replacementDialog.querySelector('[data-representation-compatibility]').textContent=`A nova ocupação espacial pode cruzar ${overlap.length} região${overlap.length===1?'':'ões'} interativa${overlap.length===1?'':'s'}. As regiões não serão movidas; revise-as quando desejar.`;}
      else if(target)note.textContent='A nova caixa será dimensionada pelas proporções da imagem, mantendo a âncora e afetando somente esta ocorrência.';
      validateReplacementFit();
      refreshContextPreview();
    });
    replacementDialog.querySelector('[data-proposed-representation]').addEventListener('load',()=>{replacementDialog.querySelector('[data-representation-fit]').dispatchEvent(new Event('change',{bubbles:true}));});
    replacementDialog.querySelector('[data-representation-cancel]').addEventListener('click',closeReplacement);
    replacementDialog.addEventListener('cancel',event=>{event.preventDefault();closeReplacement();});
    replacementDialog.querySelector('[data-representation-confirm]').addEventListener('click',async()=>{
      const pending=replacementPending;if(!pending)return;const confirmButton=replacementDialog.querySelector('[data-representation-confirm]'),fit=replacementDialog.querySelector('[data-representation-fit]').value;
      if(!validateReplacementFit())return;
      if(pending.collective){
        const selected=[...replacementDialog.querySelectorAll('[data-occurrence-check]:checked')].map(input=>{const use=pending.collective.uses.find(item=>artOccurrenceKey(item)===input.value),row=input.closest('li'),fit=row?.querySelector('select')?.value||'contain';return use?{documentId:use.documentId,sequenceId:use.sequenceId,elementId:use.elementId,fit}:null;}).filter(Boolean),targetId=replacementDialog.querySelector('[data-collective-target]').value;
        confirmButton.dataset.saving='true';confirmButton.disabled=true;let operationError='';
        try{const applied=await options.applyArtRepresentationCollectively?.(pending.collective.sourceRepresentationId,targetId,selected);if(applied!==true)throw new Error('A substituição não foi concluída. Nenhuma alteração parcial foi aplicada.');status.textContent=`Substituição aplicada em ${selected.length} ocorrência${selected.length===1?'':'s'} e salva localmente.`;closeReplacement();render();}
        catch(error){operationError=error.message||'Não foi possível concluir a substituição. Os projetos foram preservados.';const localError=replacementDialog.querySelector('[data-representation-fit-error]');localError.textContent=operationError;localError.hidden=false;status.textContent='';}
        finally{confirmButton.dataset.saving='false';if(replacementDialog.open){validateReplacementFit();if(operationError){const localError=replacementDialog.querySelector('[data-representation-fit-error]');localError.textContent=operationError;localError.hidden=false;}}else confirmButton.disabled=false;}
        return;
      }
      if(context().key!==pending.key||!context().editable){status.textContent='A composição mudou durante a comparação. A substituição foi cancelada.';closeReplacement();return;}
      const current=media.presentation(context().presentation),target=current.elements.find(item=>item.id===pending.id),base=media.presentation(context().base||context().presentation).elements.find(item=>item.id===pending.id)||target;
      if(!target||authoringFlags(context().base||context().presentation,base).locked){status.textContent='A ocorrência mudou ou está bloqueada. Nenhuma alteração foi aplicada.';closeReplacement();return;}
      confirmButton.dataset.saving='true';confirmButton.disabled=true;status.textContent='Salvando a representação escolhida…';
      let operationError='';
      try{const occurrence={documentId:pending.documentId,sequenceId:pending.sequenceId,elementId:pending.id},applied=pending.representationId?await options.applyArtRepresentation?.(occurrence,pending.representationId,fit):await options.createAndApplyRepresentation?.(occurrence,pending.asset,fit);if(applied!==true)throw new Error('A substituição não foi confirmada. A composição anterior foi preservada.');status.textContent='Representação aplicada nesta ocorrência e salva localmente.';closeReplacement();render();}
      catch(error){operationError=error.message||'A substituição não foi concluída. A composição anterior foi preservada.';if(replacementDialog.open){const localError=replacementDialog.querySelector('[data-representation-fit-error]');localError.textContent=operationError;localError.hidden=false;status.textContent='';}else status.textContent=operationError;}
      finally{confirmButton.dataset.saving='false';if(replacementDialog.open){validateReplacementFit();if(operationError){const localError=replacementDialog.querySelector('[data-representation-fit-error]');localError.textContent=operationError;localError.hidden=false;}}else confirmButton.disabled=false;}
    });
    const renderInteractions = () => {
      const state = context(), item = getItem(state), nodes = state.nodes || [];
      interactionSelect.replaceChildren(new Option('Sem ação',''));
      nodes.forEach((node,index) => {
        if (node.type !== 'choice') return;
        const group = doc.createElement('optgroup'); group.label = `${index + 1} · ${node.prompt || 'Escolha sem pergunta'}`.slice(0,140);
        (node.options || []).forEach(option => {
          if (!node.id || !option.id) return;
          const field = new Option(option.text || 'Opção sem texto',JSON.stringify([node.id,option.id]));
          field.disabled = nodes.filter(candidate => candidate.id === node.id).length !== 1 || node.options.filter(candidate => candidate.id === option.id).length !== 1;
          group.append(field);
        });
        interactionSelect.append(group);
      });
      const linked = Boolean(item?.choice_block_id || item?.choice_option_id);
      const value = linked ? JSON.stringify([item.choice_block_id,item.choice_option_id]) : '';
      const field = [...interactionSelect.options].find(option => option.value === value);
      if (linked && !field) interactionSelect.append(new Option('Vínculo ausente · escolha outra opção',value));
      interactionSelect.value = value; interactionSelect.disabled = !state.editable || !item || authoringFlags(state.base||state.presentation,item).locked;
      panel.querySelector('[data-interaction-help]').textContent = linked && (!field || field.disabled) ? 'Este vínculo está ausente ou ambíguo. Selecione uma opção válida; a posição na lista não altera o vínculo.' : linked ? 'Vinculado por identificadores estáveis: reordenar blocos ou opções preserva esta ação.' : nodes.some(node => node.type === 'choice') ? 'Selecione a opção que este elemento deve acionar.' : 'Adicione um bloco de escolha à sequência em Escrever para configurar a interação.';
    };
    const id = () => `element-${win.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)}`;
    const groupId = () => `group-${win.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)}`;
    const authoringFlags = (value,item) => {
      const groups=new Map((value?.groups||[]).map(group=>[group.id,group]));let visible=item?.authoring_visible!==false,locked=item?.locked===true,parent=item?.group_id||'';
      if(!parent&&groups.has(item?.id))parent=item.id;
      const seen=new Set();while(parent&&groups.has(parent)&&!seen.has(parent)){seen.add(parent);const group=groups.get(parent);visible=visible&&group.authoring_visible!==false;locked=locked||group.locked===true;parent=group.parent_id||'';}
      return {visible,locked};
    };
    const subtreeLocked = (value,ids) => [...ids].some(elementId=>{const item=(value.elements||[]).find(element=>element.id===elementId);return item&&authoringFlags(value,item).locked;});
    const controlsNotice = 'Este documento passará ao formato autoral v3 ao salvar para preservar visibilidade e bloqueio de autoria. O salvamento continuará local; a sincronização com projetos remotos ficará indisponível até haver suporte remoto ao formato v3. Versões anteriores não abrirão este documento. Exporte um arquivo .hdocs para transportar o trabalho.';
    const descendants = (value,id) => {
      const found=new Set(), groups=new Map((value.groups||[]).map(group=>[group.id,group]));
      const visit=groupId=>{const group=groups.get(groupId);if(!group)return;group.element_ids.forEach(elementId=>found.add(elementId));(value.groups||[]).filter(child=>child.parent_id===groupId).forEach(child=>visit(child.id));};visit(id);return found;
    };
    const childGroupIds=(value,id)=>{const found=new Set(),visit=parent=>{(value.groups||[]).filter(group=>group.parent_id===parent).forEach(group=>{found.add(group.id);visit(group.id);});};visit(id);return found;};
    const drawLayerTree = (value,editable=true) => {
      const groups=value.groups||[],elements=value.elements||[],rank=new Map(elements.map((item,index)=>[item.id,index]));
      const groupRank=id=>{const ids=descendants(value,id);return Math.max(-1,...[...ids].map(elementId=>rank.get(elementId)??-1));};
      const build=(parent,container)=>{
        const nodes=[...groups.filter(group=>group.parent_id===parent).map(group=>({type:'group',item:group,rank:groupRank(group.id)})),...elements.filter(item=>(item.group_id||'')===parent).map(item=>({type:'element',item,rank:rank.get(item.id)??-1}))].sort((a,b)=>b.rank-a.rank);
        nodes.forEach(({type,item})=>{
          const row=doc.createElement('div');row.className='scene-layer-tree-row';const li=doc.createElement('div');li.setAttribute('role','treeitem');li.setAttribute('aria-selected',String(type==='group'?selectedGroup===item.id:selectedIds.has(item.id)));
          if(type==='group'){
            const flags=authoringFlags(value,item),parentFlags=item.parent_id?authoringFlags(value,{id:item.parent_id}):{visible:true,locked:false};
            const children=groups.some(group=>group.parent_id===item.id)||item.element_ids.length>0,collapsed=collapsedGroups.has(item.id);li.setAttribute('aria-expanded',String(children&&!collapsed));
            const collapse=doc.createElement('button');collapse.type='button';collapse.dataset.layerCollapse=item.id;collapse.setAttribute('aria-label',(collapsed?'Expandir ':'Recolher ')+'grupo '+item.name);collapse.textContent=collapsed?'▸':'▾';collapse.disabled=!children;row.append(collapse);
            const select=doc.createElement('button');select.type='button';select.dataset.layerSelect='group';select.dataset.groupId=item.id;select.textContent='▣';select.setAttribute('aria-pressed',String(selectedGroup===item.id));select.setAttribute('aria-label',`Selecionar grupo ${item.name}, ${descendants(value,item.id).size} elementos`);row.append(select);
            const name=doc.createElement('input');name.type='text';name.value=item.name;name.maxLength=120;name.dataset.groupName=item.id;name.setAttribute('aria-label',`Nome do grupo ${item.name}`);name.disabled=!editable;row.append(name);
            const visibility=doc.createElement('button');visibility.type='button';visibility.dataset.layerControl='visibility';visibility.dataset.layerType='group';visibility.dataset.groupId=item.id;visibility.dataset.effective=String(flags.visible);visibility.setAttribute('aria-pressed',String(item.authoring_visible!==false));visibility.setAttribute('aria-label',`${item.authoring_visible===false?'Mostrar':'Ocultar'} grupo ${item.name}; ${flags.visible?'visível':'oculto'} efetivamente${parentFlags.visible?'':' por grupo superior'}`);visibility.title=`${flags.visible?'Visível':'Oculto'} efetivamente`;visibility.textContent=item.authoring_visible===false?'◌':'◉';visibility.disabled=!editable;row.append(visibility);
            const lock=doc.createElement('button');lock.type='button';lock.dataset.layerControl='lock';lock.dataset.layerType='group';lock.dataset.groupId=item.id;lock.dataset.effective=String(flags.locked);lock.setAttribute('aria-pressed',String(item.locked===true));lock.setAttribute('aria-label',`${item.locked===true?'Desbloquear':'Bloquear'} grupo ${item.name}; ${flags.locked?'bloqueado':'desbloqueado'} efetivamente${parentFlags.locked?' por grupo superior':''}`);lock.title=`${flags.locked?'Bloqueado':'Desbloqueado'} efetivamente`;lock.textContent=item.locked===true?'🔒':'🔓';lock.disabled=!editable;row.append(lock);
            const groupLocked=flags.locked||subtreeLocked(value,descendants(value,item.id));
            for(const [action,label,glyph] of [['nest','Aninhar grupo','↳'],['outdent','Retirar grupo do nível','↰'],['ungroup','Desagrupar','⊟'],['duplicate','Duplicar grupo','⧉']]){const button=doc.createElement('button');button.type='button';button.dataset.layerAction=action;button.dataset.groupId=item.id;button.setAttribute('aria-label',`${label}: ${item.name}`);button.title=label;button.textContent=glyph;button.disabled=!editable||groupLocked;row.append(button);}
            li.append(row);container.append(li);
            if(children){const nested=doc.createElement('ul');nested.hidden=collapsed;li.append(nested);if(!collapsed)build(item.id,nested);}
          }else{
            const flags=authoringFlags(value,item),inheritedLock=flags.locked&&item.locked!==true,inheritedVisibility=!flags.visible&&item.authoring_visible!==false;
            const select=doc.createElement('button');select.type='button';select.dataset.layerSelect='element';select.dataset.elementId=item.id;select.textContent=`${item.visible?'':'◌ '}${item.name}`;select.setAttribute('aria-pressed',String(selectedIds.has(item.id)));select.setAttribute('aria-label',`${item.name}${selectedIds.has(item.id)?', selecionado':''}${inheritedVisibility?', oculto por visibilidade de grupo':''}${flags.locked?', bloqueado efetivamente':''}`);row.append(select);
            const visibility=doc.createElement('button');visibility.type='button';visibility.dataset.layerControl='visibility';visibility.dataset.layerType='element';visibility.dataset.elementId=item.id;visibility.dataset.effective=String(flags.visible);visibility.setAttribute('aria-pressed',String(item.authoring_visible!==false));visibility.setAttribute('aria-label',`${item.authoring_visible===false?'Mostrar':'Ocultar'} ${item.name}; ${flags.visible?'visível':'oculto'} efetivamente${inheritedVisibility?' por grupo superior':''}`);visibility.title=`${flags.visible?'Visível':'Oculto'} efetivamente`;visibility.textContent=item.authoring_visible===false?'◌':'◉';visibility.disabled=!editable;row.append(visibility);
            const lock=doc.createElement('button');lock.type='button';lock.dataset.layerControl='lock';lock.dataset.layerType='element';lock.dataset.elementId=item.id;lock.dataset.effective=String(flags.locked);lock.setAttribute('aria-pressed',String(item.locked===true));lock.setAttribute('aria-label',`${item.locked===true?'Desbloquear':'Bloquear'} ${item.name}; ${flags.locked?'bloqueado':'desbloqueado'} efetivamente${inheritedLock?' por grupo superior':''}`);lock.title=`${flags.locked?'Bloqueado':'Desbloqueado'} efetivamente`;lock.textContent=item.locked===true?'🔒':'🔓';lock.disabled=!editable;row.append(lock);li.append(row);container.append(li);
          }
        });
      };
      layerTree.replaceChildren();const rootList=doc.createElement('ul');rootList.setAttribute('role','group');layerTree.append(rootList);build('',rootList);
      const valid=new Set(groups.map(group=>group.id));collapsedGroups=new Set([...collapsedGroups].filter(id=>valid.has(id)));
    };
    let motionSelection = '', frameAt = null;
    const motionTrack = state => (state.animations || []).find(track => track.element_id === selected);
    const renderMotionEditor = populate => {
      const state = context(), item = getItem(state), selection = `${state.key}:${selected}`;
      if (selection !== motionSelection) { motionSelection = selection; frameAt = null; populate = true; }
      const track = motionTrack(state), editable = state.editable && state.index >= 0 && Boolean(item) && !authoringFlags(state.base||state.presentation,item).locked;
      const enabled = motionEditor.querySelector('[data-motion-enabled]'); enabled.checked = Boolean(track && track.enabled !== false); enabled.disabled = !editable;
      motionEditor.querySelector('[data-motion-settings]').hidden = !track || track.enabled === false;
      motionEditor.querySelector('[data-motion-help]').textContent = state.index < 0 ? 'Selecione um bloco em Momento da cena para animar este elemento.' : 'A composição anterior é o início. Os ajustes acima definem o estado final. Alterne Visível para entradas e saídas suaves; use atraso para encadear movimentos.';
      motionEditor.querySelectorAll('input,select,button').forEach(control => { if (control !== enabled) control.disabled = !editable || !track || track.enabled === false; });
      const frames = motionEditor.querySelector('[data-motion-frames]');
      frames.replaceChildren(new Option('Início automático → estado final',''),...(track?.keyframes || []).map(frame => new Option(frame.at === 0 ? '0% · Início personalizado' : `${frame.at}% · Quadro intermediário`,String(frame.at))));
      if (!track?.keyframes.some(frame => frame.at === frameAt)) frameAt = null;
      frames.value = frameAt === null ? '' : String(frameAt);
      const frame = track?.keyframes.find(candidate => candidate.at === frameAt);
      motionEditor.querySelector('[data-motion-frame-properties]').hidden = !frame;
      motionEditor.querySelector('[data-motion-action=view]').disabled = !editable || !track || !frame || state.displayProfile === 'eink' || parallaxReduced.matches;
      if (populate) {
        motionEditor.querySelectorAll('[data-motion-field]').forEach(field => { field.value = track?.[field.dataset.motionField] ?? (field.type === 'number' ? '0' : 'ease-in-out'); });
        motionEditor.querySelectorAll('[data-motion-pose]').forEach(field => {
          const property = field.dataset.motionPose, value = frame?.[property] ?? item?.[property] ?? 0;
          field.value = String(Math.round(value * (['scale','opacity'].includes(property) ? 10000 : 100)) / 100);
        });
      }
    };
    const writeMotion = (track,populate = false) => {
      const state = context();
      const item=(state.base?.elements||state.presentation.elements||[]).find(candidate=>candidate.id===selected);
      if (!state.editable || state.index < 0 || !selected || !item || authoringFlags(state.base||state.presentation,item).locked || !options.writeAnimation?.(state.key,selected,track)) return false;
      render(populate); return true;
    };
    motionEditor.addEventListener('input',event => {
      const field = event.target, state = context();
      if (field.matches('[data-motion-enabled]')) {
        writeMotion({...(motionTrack(state) || {element_id:selected,duration_ms:700,delay_ms:0,easing:'ease-in-out',keyframes:[]}),enabled:field.checked},true); return;
      }
      if (!field.matches('[data-motion-field],[data-motion-pose]')) return;
      if (field.type === 'number' && (!field.value || !field.validity.valid)) return;
      const track = motionTrack(state); if (!track) return;
      if (field.dataset.motionField) writeMotion({...track,[field.dataset.motionField]:field.type === 'number' ? Number(field.value) : field.value});
      else if (frameAt !== null) {
        const property = field.dataset.motionPose, value = Number(field.value) / (['scale','opacity'].includes(property) ? 100 : 1);
        writeMotion({...track,keyframes:track.keyframes.map(frame => frame.at === frameAt ? {...frame,[property]:value} : frame)});
      }
    });
    motionEditor.querySelector('[data-motion-frames]').addEventListener('change',event => { frameAt = event.target.value === '' ? null : Number(event.target.value); renderMotionEditor(true); });
    motionEditor.addEventListener('click',event => {
      const button = event.target.closest('[data-motion-action]'); if (!button) return;
      const state = context(), track = motionTrack(state), item = getItem(state); if (!track || !item || !state.editable) return;
      const action = button.dataset.motionAction;
      if (action === 'view') { options.previewAnimationAt?.(selected,frameAt); return; }
      if (action === 'remove') { writeMotion({...track,keyframes:track.keyframes.filter(frame => frame.at !== frameAt)},true); return; }
      const at = motionEditor.querySelector('[data-motion-at]'); if (!at.value || !at.validity.valid) return;
      const position = Number(at.value);
      if (track.keyframes.some(frame => frame.at === position)) { frameAt = position; renderMotionEditor(true); return; }
      if (track.keyframes.length >= 32) { status.textContent = 'Use até 32 quadros personalizados por elemento.'; return; }
      frameAt = position;
      writeMotion({...track,keyframes:[...track.keyframes,{at:position,...Object.fromEntries(media.motionKeys.map(property => [property,item[property]]))}]},true);
    });
    const mark = () => {
      const state = context(), editable = state.editable;
      const items = new Map(media.presentation(state.presentation).elements.map(item => [item.id,item]));
      const authoringBase=media.presentation(state.base||state.presentation),baseItems=new Map(authoringBase.elements.map(item=>[item.id,item]));
      const canvasScale = surface.getBoundingClientRect().width / Math.max(1,surface.offsetWidth);
      const layer = surface.querySelector('.scene-elements-layer');
      const focusedAction=layer?.querySelector('.scene-multi-tools [data-multi-action]:focus')?.dataset.multiAction;
      layer?.querySelector('.scene-multi-tools')?.remove();
      surface.querySelectorAll('[data-scene-element]').forEach(node => {
        const active = selectedIds.has(node.dataset.sceneElement);
        node.classList.toggle('scene-selected',active && editable && selectedIds.size === 1);
        node.classList.toggle('scene-multi-selected',active && editable && selectedIds.size > 1);
        node.tabIndex = editable ? 0 : -1;
        const item = items.get(node.dataset.sceneElement);
        const flags=authoringFlags(authoringBase,baseItems.get(node.dataset.sceneElement)||item);
        node.classList.toggle('scene-locked',editable&&flags.locked);node.classList.toggle('scene-effectively-hidden',editable&&!flags.visible);
      node.setAttribute('aria-label',`${item?.name || 'Elemento de cena'}${active ? ', selecionado' : ''}${editable&&flags.locked?', bloqueado':''}${editable&&!flags.visible?', oculto na autoria':''}`);
        const hasAppliedRepresentation=Boolean(item?.visual_representation_id||item?.visual_representation?.id||item?.visual_representation?.asset||(item?.type!=='native'&&item?.asset));
        if(item?.art_need_id&&!hasAppliedRepresentation)node.dataset.authoringPlaceholder='true';else delete node.dataset.authoringPlaceholder;
        node.style.setProperty('--scene-handle-size',`${16 / Math.max(.01,canvasScale * (item?.scale || 1))}px`);
        node.querySelector('.scene-element-tools')?.remove();
        if (active && editable && selectedIds.size === 1) {
          const tools = doc.createElement('div'); tools.className = 'scene-element-tools';
          tools.innerHTML = '<button type="button" data-handle="scale" tabindex="-1" aria-label="Alterar escala"></button><button type="button" data-handle="rotate" tabindex="-1" aria-label="Girar"></button><button type="button" data-handle="anchor" tabindex="-1" aria-label="Mover âncora"></button>';
          if(['line','arrow'].includes(item?.type))for(const [point,x,y] of [['start',item.x1,item.y1],['end',item.x2,item.y2]]){const handle=doc.createElement('button');handle.type='button';handle.dataset.endpoint=point;handle.tabIndex=-1;handle.setAttribute('aria-label',point==='start'?'Mover início da linha':'Mover fim da linha');handle.textContent='•';handle.style.left=`${item.flip_x?100-x:x}%`;handle.style.top=`${item.flip_y?100-y:y}%`;tools.append(handle);}
          node.append(tools);
        }
      });
      if (editable && !parallaxPreview.checked && selectedIds.size > 1 && layer) {
        const layerRect = layer.getBoundingClientRect(),bounds=boundsFor();
        if (bounds) {
          const {left,top,right,bottom}=bounds;
          const tools = doc.createElement('div'); tools.className = 'scene-multi-tools'; tools.setAttribute('role','group'); tools.setAttribute('aria-label',`${selectedIds.size} elementos selecionados; transformação coletiva`);
          Object.assign(tools.style,{left:`${left-layerRect.left}px`,top:`${top-layerRect.top}px`,width:`${Math.max(2,right-left)}px`,height:`${Math.max(2,bottom-top)}px`});
          tools.innerHTML = '<button type="button" data-multi-handle="rotate" aria-label="Girar seleção arrastando"></button><button type="button" data-multi-handle="scale" aria-label="Escalar seleção proporcionalmente arrastando"></button><div class="scene-multi-actions" role="group" aria-label="Transformações coletivas pelo teclado"><button type="button" data-multi-action="left" aria-label="Mover seleção à esquerda" title="Mover à esquerda">←</button><button type="button" data-multi-action="right" aria-label="Mover seleção à direita" title="Mover à direita">→</button><button type="button" data-multi-action="up" aria-label="Mover seleção para cima" title="Mover para cima">↑</button><button type="button" data-multi-action="down" aria-label="Mover seleção para baixo" title="Mover para baixo">↓</button><button type="button" data-multi-action="rotate-left" aria-label="Girar seleção 15 graus para a esquerda" title="Girar −15°">−15°</button><button type="button" data-multi-action="rotate-right" aria-label="Girar seleção 15 graus para a direita" title="Girar +15°">+15°</button><button type="button" data-multi-action="scale-down" aria-label="Reduzir escala coletiva em dez por cento" title="Reduzir 10%">−10%</button><button type="button" data-multi-action="scale-up" aria-label="Aumentar escala coletiva em dez por cento" title="Aumentar 10%">+10%</button></div>';
          layer.append(tools);
          if(focusedAction)tools.querySelector(`[data-multi-action="${focusedAction}"]`)?.focus({preventScroll:true});
        }
      }
      surface.classList.toggle('scene-editing',editable);
    };
    const render = (populate = true) => {
      const state = context(), value = media.presentation(state.presentation);
      if (key !== state.key) { selected = ''; selectedIds = new Set(); selectedGroup = ''; key = state.key; status.textContent = ''; setParallaxPreview(false); }
      selectedIds = new Set([...selectedIds].filter(id => value.elements.some(item => item.id === id)));
      selected = selectedIds.size === 1 ? [...selectedIds][0] : '';
      const active = getItem(state);
      const authoringBase=media.presentation(state.base||state.presentation),activeBase=authoringBase.elements.find(item=>item.id===active?.id),activeLocked=Boolean(activeBase&&authoringFlags(authoringBase,activeBase).locked);
      const currentVisualAsset=active?.visual_representation?.asset||active?.asset;
      panel.querySelector('[data-asset-description]').textContent = currentVisualAsset ? options.describeAsset?.(currentVisualAsset) || currentVisualAsset.name : '';
      list.replaceChildren(...value.elements.slice().reverse().map(item => new Option(`${item.visible ? '' : '◌ '}${item.name}`,item.id)));
      list.multiple = true; [...list.options].forEach(option => { option.selected = selectedIds.has(option.value); }); list.disabled = !value.elements.length;
      drawLayerTree(media.presentation(state.base || state.presentation),state.editable);
      const groupCount=(state.base?.groups||[]).length, selectedGroupExists=(state.base?.groups||[]).some(group=>group.id===selectedGroup), groupActions=panel.querySelector('[data-group-actions]');
      groupActions.querySelector('[data-layer-action="group"]').disabled=!state.editable||selectedIds.size<2||groupCount>=80||subtreeLocked(authoringBase,selectedIds);
      groupActions.querySelector('[data-layer-action="ungroup"]').disabled=!state.editable||!selectedGroupExists||subtreeLocked(authoringBase,descendants(authoringBase,selectedGroup));
      groupActions.querySelector('[data-layer-action="duplicate"]').disabled=!state.editable||!selectedGroupExists||((state.base?.elements||[]).length>=80)||subtreeLocked(authoringBase,descendants(authoringBase,selectedGroup));
      groupActions.querySelector('[data-layer-action="delete"]').disabled=!state.editable||!selectedGroupExists||subtreeLocked(authoringBase,descendants(authoringBase,selectedGroup));
      properties.hidden = !active;
      panel.dispatchEvent(new win.CustomEvent('scene-selection-change',{detail:{id:active?.id || '',ids:[...selectedIds],name:selectedIds.size > 1 ? `${selectedIds.size} elementos selecionados` : active?.name || '',count:selectedIds.size}}));
      if (populate) {
        const characters = fields.find(field => field.dataset.field === 'character_id');
        characters.replaceChildren(new Option('Escolha um personagem',''),...state.characters.map(character => new Option(character.name,character.id)));
        fields.forEach(field => {
          const property = field.dataset.field;
          const val = sceneFields.has(property) ? value[property] : active?.[property];
          if (field.type === 'checkbox') field.checked = Boolean(val);
          else field.value = val === undefined ? '' : typeof val === 'number' ? String(Math.round(val * (percentFields.has(property) ? 10000 : 100)) / 100) : val;
        });
        if (active) {
          const pair = `${active.anchor_x},${active.anchor_y}`, anchor = panel.querySelector('[data-anchor]');
          anchor.value = [...anchor.options].some(option => option.value === pair) ? pair : 'custom';
        }
        const needs=state.schemaVersion>=7?(options.artNeedOptions?.()||value.art_needs||[]):(value.art_needs||[]),activeNeedId=activeBase?.art_need_id||active?.art_need_id,need=needs.find(candidate=>candidate.id===activeNeedId);
        const artContextTitle=panel.querySelector('[data-art-context-title]'),artContextSummary=panel.querySelector('[data-art-context-summary]'),openArtNeed=panel.querySelector('[data-open-art-need]');
        const activeRepresentationId=active?.visual_representation_id||active?.visual_representation?.id||activeBase?.visual_representation_id||activeBase?.visual_representation?.id||'',representationRowsForNeed=(options.artRepresentations?.()||[]).filter(item=>item.art_need_id===activeNeedId),activeRepresentation=representationRowsForNeed.find(item=>item.id===activeRepresentationId);
        artContextTitle.textContent=need?.name||'Necessidade artística';artContextSummary.hidden=!need;artContextSummary.textContent=need?(activeRepresentation?`Representação incorporada nesta ocorrência: ${activeRepresentation.name||'Representação sem nome'}.`:`Necessidade vinculada · nenhuma representação desta ficha está incorporada nesta ocorrência.`):'';
        openArtNeed.hidden=!need;openArtNeed.disabled=!need;openArtNeed.setAttribute('aria-label',need?`Abrir ficha de ${need.name||'necessidade artística'} em Recursos`:'Abrir ficha de necessidade artística em Recursos');
        const placeholderToggle=panel.querySelector('[data-placeholder-toggle]'),needLink=panel.querySelector('[data-placeholder-link]');
        placeholderToggle.checked=Boolean(activeNeedId);placeholderToggle.disabled=!state.editable||activeLocked;
        needLink.replaceChildren(new Option('Sem vínculo',''),...needs.map(candidate=>new Option(candidate.name||`${candidate.category||'Necessidade'} · ${candidate.id.slice(-8)}`,candidate.id)));
        needLink.value=activeNeedId||'';needLink.disabled=!state.editable||!active||activeLocked;
        const independentButton=panel.querySelector('[data-placeholder-action="independent"]');independentButton.hidden=state.schemaVersion<7||!activeNeedId;independentButton.disabled=!state.editable||activeLocked;
        const representationPicker=panel.querySelector('[data-representation-picker]'),representationSelect=panel.querySelector('[data-representation-select]'),representationRows=representationRowsForNeed,activeRepresentationOrigin=active?.visual_representation_origin||active?.visual_representation?.origin;
        representationPicker.hidden=!activeNeedId;representationSelect.replaceChildren(new Option('Escolha uma representação…',''),...representationRows.map(item=>new Option(`${item.name||'Representação'}${item.id===activeRepresentationId?' · incorporada nesta ocorrência':' · disponível'}`,item.id)));representationSelect.value=activeRepresentationId;representationSelect.disabled=!state.editable||activeLocked||!representationRows.length;
        const applyRepresentationButton=panel.querySelector('[data-apply-representation]');applyRepresentationButton.disabled=!state.editable||activeLocked||!representationSelect.value;
        const independentRepresentationButton=panel.querySelector('[data-independent-representation]');independentRepresentationButton.hidden=!activeRepresentationId;independentRepresentationButton.disabled=!state.editable||activeLocked;
        const returnProvisionalButton=panel.querySelector('[data-return-provisional]');returnProvisionalButton.hidden=activeRepresentationOrigin?.kind!=='native';returnProvisionalButton.disabled=!state.editable||activeLocked;
        for(const [selector,property] of [['[data-placeholder-name]','name'],['[data-placeholder-category]','category'],['[data-placeholder-description]','description']]){const input=panel.querySelector(selector);input.value=need?.[property]||'';input.disabled=!state.editable||!need||activeLocked;}
        panel.querySelector('[data-placeholder-action="new"]').disabled=!state.editable||!active||activeLocked;
      }
      panel.querySelectorAll('[data-type]').forEach(node => { node.hidden = !active || (node.dataset.type === 'art' ? !['image','character'].includes(active.type) : !node.dataset.type.split(' ').includes(active.type)); });
      panel.querySelector('[data-action=replace]').hidden = active?.type !== 'image';
      panel.querySelector('[data-action=replace-native]').hidden = active?.type !== 'native';
      authoredControls.forEach(control => { if (control) control.disabled = !state.editable||activeLocked; });
      ['up','down','duplicate'].forEach(action => { panel.querySelector(`[data-action=${action}]`).disabled = !state.editable || !active || activeLocked || (action === 'up' && value.elements.at(-1)?.id === selected) || (action === 'down' && value.elements[0]?.id === selected); });
      const removeButton=panel.querySelector('[data-action=remove]');removeButton.disabled=!state.editable||!selectedIds.size||[...selectedIds].every(id=>{const item=(state.base||state.presentation).elements.find(candidate=>candidate.id===id);return !item||authoringFlags(state.base||state.presentation,item).locked;});
      renderMotionEditor(populate);
      renderInteractions();
      const reduced = parallaxReduced.matches || state.displayProfile === 'eink', hover = parallaxHover.matches;
      const hasParallax = value.elements.some(item => item.visible && (item.parallax_x || item.parallax_y));
      parallaxPreview.disabled = !value.parallax_enabled || !value.parallax_strength || !hasParallax || reduced || !hover || !parallaxSupported;
      if (parallaxPreview.disabled && parallaxPreview.checked) setParallaxPreview(false);
      panel.querySelector('[data-parallax-help]').textContent = !parallaxSupported ? 'Este navegador exibe a composição estática, sem parallax.' : reduced ? 'Movimento reduzido está ativo: o parallax permanece estático.' : !hover ? 'O parallax requer um mouse ou ponteiro com hover. Em telas somente de toque a cena permanece estática.' : !value.parallax_enabled || !hasParallax ? 'Ative o parallax e escolha um deslocamento em Parallax desta camada. Depois, experimente movendo o mouse sobre a cena.' : 'Mova o mouse sobre a cena. Desative Experimentar parallax para voltar a arrastar elementos. A experiência não altera posições salvas.';
      mark();
      renderAnnotations();
      const annotation=(value.annotations||[]).find(item=>item.id===selectedAnnotationId);
      panel.querySelector('[data-annotation-action="edit"]').disabled=!state.editable||annotation?.type!=='note';
      panel.querySelector('[data-annotation-action="detach"]').disabled=!state.editable||!annotation?.anchor_element_id;
      panel.querySelector('[data-annotation-action="remove"]').disabled=!state.editable||!annotation;
      panel.querySelector('[data-annotations-visible]').checked=value.annotations_visible!==false;
    };
    const commit = (value,expectedKey,populate = false) => {
      const state = context();
      const before=media.presentation(state.presentation),after=media.presentation(value),oldItems=new Map(before.elements.map(item=>[item.id,item])),newItems=new Map(after.elements.map(item=>[item.id,item]));
      const touched=[...new Set([...oldItems.keys(),...newItems.keys()])].filter(id=>JSON.stringify(oldItems.get(id))!==JSON.stringify(newItems.get(id)));
      const locked=touched.find(id=>{const item=oldItems.get(id)||newItems.get(id);return item&&authoringFlags(state.base||state.presentation,item).locked;});
      if(locked){status.textContent='A operação foi bloqueada porque incluiria um elemento bloqueado. Desbloqueie-o pela árvore de Camadas para continuar.';return false;}
      if (!state.editable || state.key !== expectedKey) return false;
      if (!write(expectedKey,media.presentation(value))) { render(true); return false; }
      render(populate);
      panel.dispatchEvent(new win.CustomEvent('scene-composition-change',{bubbles:true,detail:{key:expectedKey}}));
      return true;
    };
    const removeSelectedElements=()=>{
      const state=context(),ids=[...selectedIds];if(!state.editable||!ids.length)return false;
      const base=state.base||state.presentation,lockedIds=ids.filter(id=>{const item=(base.elements||[]).find(candidate=>candidate.id===id);return item&&authoringFlags(base,item).locked;}),removeIds=new Set(ids.filter(id=>!lockedIds.includes(id)));
      if(!removeIds.size){status.textContent='Os elementos selecionados estão bloqueados e foram preservados.';return false;}
      const value=media.presentation(state.presentation);value.elements=value.elements.filter(item=>!removeIds.has(item.id));setSelection(lockedIds);
      if(!commit(value,state.key,true))return false;status.textContent=`${removeIds.size} elemento${removeIds.size===1?'':'s'} removido${removeIds.size===1?'':'s'}. Desfaça para restaurar.`;return true;
    };
    const finishDirectTextEdit=(cancel=false)=>{
      const session=directTextEditor;if(!session)return false;directTextEditor=null;
      const {node,original,key:idKey,elementId}=session;node.removeAttribute('contenteditable');node.removeAttribute('role');node.removeAttribute('aria-label');node.removeAttribute('aria-multiline');node.classList.remove('scene-direct-text-editing');node.style.pointerEvents='';
      if(cancel)node.textContent=original;
      const next=cancel?original:String(node.innerText??node.textContent??'').replace(/\n$/,'').slice(0,10000);
      if(cancel||next===original){render();return true;}
      const state=context();if(state.key!==idKey||!state.editable){render();return true;}
      const value=media.presentation(state.presentation),item=value.elements.find(candidate=>candidate.id===elementId);if(!item||item.type!=='text'){render();return true;}item.text=next;
      if(commit(value,idKey,true))status.textContent='Texto atualizado no palco. Desfaça para restaurar.';
      return true;
    };
    const beginDirectTextEdit=(event,node,item)=>{
      if(directTextEditor||currentTool()!=='select'||item?.type!=='text'||!context().editable||authoringFlags(context().base||context().presentation,item).locked)return false;
      const content=node.querySelector('.scene-element-content');if(!content||content.namespaceURI==='http://www.w3.org/2000/svg')return false;
      const original=String(item.text||''),session={node:content,original,key:context().key,elementId:item.id};directTextEditor=session;
      content.contentEditable='true';content.setAttribute('role','textbox');content.setAttribute('aria-label',`Editar texto: ${item.name||'Texto'}`);content.setAttribute('aria-multiline','true');content.classList.add('scene-direct-text-editing');content.style.pointerEvents='auto';content.focus({preventScroll:true});
      const selection=doc.getSelection?.(),range=doc.createRange?.();if(selection&&range){range.selectNodeContents(content);range.collapse(false);selection.removeAllRanges();selection.addRange(range);}
      content.addEventListener('blur',()=>win.setTimeout(()=>{if(directTextEditor===session)finishDirectTextEdit(false);},0),{once:true});event.preventDefault();event.stopPropagation();return true;
    };
    const commitStructure = (value,state=context(),message='') => {
      value.groups=Array.isArray(value.groups)?value.groups:[];
      if(value.groups.length||value.layer_groups_version===1||value.elements.some(item=>item.group_id))value.layer_groups_version=1;
      if(!state.editable||!options.writeStructure?.(state.key,media.presentation(value)))return false;
      render(true);if(message)status.textContent=message;return true;
    };
    const ensureControlsSchema = value => {
      if(value.authoring_controls_version===1)return true;
      const schemaVersion=Math.max(context().schemaVersion||1,context().base?.authoringSchemaVersion||1);
      if(schemaVersion<3&&!win.confirm(controlsNotice))return false;
      value.authoring_controls_version=1;return true;
    };
    const editLayerControl = button => {
      const state=context(),value=media.presentation(state.base||state.presentation),type=button.dataset.layerType,field=button.dataset.layerControl;
      const item=type==='group'?value.groups?.find(group=>group.id===button.dataset.groupId):value.elements.find(element=>element.id===button.dataset.elementId);
      if(!state.editable||!item||!['visibility','lock'].includes(field))return;
      const prop=field==='visibility'?'authoring_visible':'locked',next=field==='visibility'?item.authoring_visible===false:item.locked!==true;
      if(field==='visibility'&&next===(item.authoring_visible!==false)||field==='lock'&&next===(item.locked===true))return;
      const upgrading=value.authoring_controls_version!==1;
      if(!ensureControlsSchema(value))return;
      item[prop]=next;
      if(commitStructure(value,state,`${type==='group'?'Grupo':'Elemento'} ${field==='visibility'?'visibilidade':'bloqueio'} atualizado.`)&&upgrading)status.textContent=`Formato autoral v3: ${controlsNotice}`;
    };
      const groupAction = (action,target='') => {
        const state=context();if(!state.editable)return;const value=media.presentation(state.base||state.presentation);value.groups=value.groups||[];
        const groups=value.groups,group=groups.find(item=>item.id===target),elements=value.elements,wasV1=state.schemaVersion<2&&value.layer_groups_version!==1&&groups.length===0;
      const v2Notice='O salvamento continuará local. A sincronização com projetos remotos ficará indisponível até que exista suporte remoto ao formato v2. Versões anteriores ao suporte a grupos não abrem este documento.';
      const announce=message=>wasV1?`Formato v2: ${message} ${v2Notice} Exporte o arquivo .hdocs para transportar o documento.`:message;
      if(action==='group'){
        const ids=[...selectedIds].filter(id=>elements.some(item=>item.id===id));if(ids.length<2)return;
        if(subtreeLocked(value,ids)){status.textContent='Não é possível agrupar elementos bloqueados. Desbloqueie-os pela árvore de Camadas.';return;}
        const parents=new Set(ids.map(id=>elements.find(item=>item.id===id)?.group_id||'')),parent_id=parents.size===1?[...parents][0]:'';
        if(!ids.every(id=>state.presentation.elements.some(item=>item.id===id))){status.textContent='Agrupe elementos que existam na composição inicial da sequência.';return;}
        ids.sort((a,b)=>value.elements.findIndex(item=>item.id===a)-value.elements.findIndex(item=>item.id===b));
        const newGroupId=groupId(),name=`Grupo ${groups.length+1}`;
        if(wasV1&&!win.confirm(`Este documento passará ao formato autoral v2 ao salvar. ${v2Notice} Continuar?`))return;
        groups.forEach(group=>group.element_ids=group.element_ids.filter(id=>!ids.includes(id)));
        groups.push({id:newGroupId,name,parent_id,element_ids:ids});value.elements=value.elements.map(item=>ids.includes(item.id)?media.element({...item,group_id:newGroupId}):item);
        if(commitStructure(value,state,announce(`A cena passará a usar a versão autoral 2 ao salvar. O grupo “${name}” foi criado.`))){selectedGroup=newGroupId;setSelection(ids);render();status.textContent=announce(`A cena passará a usar a versão autoral 2 ao salvar. O grupo “${name}” foi criado.`);}return;
      }
      if(!group)return;
      const children=groups.filter(item=>item.parent_id===group.id),memberIds=descendants(value,group.id);
      if(action==='collapse'){collapsedGroups.has(group.id)?collapsedGroups.delete(group.id):collapsedGroups.add(group.id);render(false);return;}
      if(authoringFlags(value,group).locked||subtreeLocked(value,memberIds)){status.textContent='A operação inclui conteúdo bloqueado. Desbloqueie o grupo e os elementos envolvidos pela árvore de Camadas.';return;}
      if(action==='ungroup'){
        const direct=new Set(group.element_ids),parentGroup=groups.find(item=>item.id===group.parent_id);
        value.elements=value.elements.map(item=>{if(!direct.has(item.id))return item;const copy={...item};if(group.parent_id)copy.group_id=group.parent_id;else delete copy.group_id;return media.element(copy);});
        if(parentGroup)parentGroup.element_ids=[...new Set([...parentGroup.element_ids,...group.element_ids])];
        children.forEach(child=>child.parent_id=group.parent_id||'');groups.splice(groups.indexOf(group),1);selectedGroup='';setSelection(memberIds);commitStructure(value,state,'Grupo removido; os elementos, vínculos e a ordem de desenho foram preservados.');return;
      }
      if(action==='nest'||action==='outdent'){
        if(action==='outdent'){if(!group.parent_id)return;const parent=groups.find(item=>item.id===group.parent_id);group.parent_id=parent?.parent_id||'';}
        else {const siblings=groups.filter(item=>item.parent_id===group.parent_id&&item.id!==group.id);const rankOf=id=>Math.max(-1,...[...descendants(value,id)].map(elementId=>elements.findIndex(item=>item.id===elementId)));const previous=siblings.filter(item=>rankOf(item.id)<rankOf(group.id)).sort((a,b)=>rankOf(b.id)-rankOf(a.id))[0];if(!previous){status.textContent='Não há um grupo anterior neste nível para aninhar.';return;}group.parent_id=previous.id;}
        if(group.parent_id===group.id||childGroupIds(value,group.id).has(group.parent_id)){status.textContent='Essa organização criaria um ciclo de grupos.';return;}
        commitStructure(value,state,'Hierarquia reorganizada; a ordem visual da composição foi mantida.');return;
      }
      if(action==='delete'){
        const ids=[...memberIds],groupIds=new Set([group.id,...childGroupIds(value,group.id)]);value.elements=value.elements.filter(item=>!memberIds.has(item.id));value.groups=groups.filter(item=>!groupIds.has(item.id));
        value.cues=value.cues.map(cue=>({...cue,set:(cue.set||[]).filter(patch=>!memberIds.has(patch.id)),remove:(cue.remove||[]).filter(id=>!memberIds.has(id)),order:cue.order?.filter(id=>!memberIds.has(id))||null,animations:(cue.animations||[]).filter(track=>!memberIds.has(track.element_id))}));
        selectedGroup='';setSelection([]);commitStructure(value,state,'Grupo e elementos removidos da composição. A operação pode ser desfeita.');return;
      }
      if(action==='duplicate'){
        if(elements.length+memberIds.size>80){status.textContent='A cena não comporta a duplicação deste grupo: limite de 80 elementos.';return;}
        const groupIds=new Set([group.id,...childGroupIds(value,group.id)]),oldGroups=[...groups].filter(item=>groupIds.has(item.id)),groupMap=new Map(oldGroups.map(item=>[item.id,groupId()])),elementMap=new Map([...memberIds].map(id=>[id,`element-${win.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}`]));
        const needMap=new Map();
        const copies=elements.filter(item=>memberIds.has(item.id)).map(item=>{const copy={...item,id:elementMap.get(item.id),name:`${item.name} · cópia`,x:Math.min(200,item.x+2),y:Math.min(200,item.y+2),group_id:groupMap.get(item.group_id)||groupMap.get(group.id)};if(copy.art_need_id&&state.schemaVersion<7){if(!needMap.has(copy.art_need_id)){const need=value.art_needs?.find(candidate=>candidate.id===copy.art_need_id);if(need){const newNeedId=`art-need-${win.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}`;needMap.set(copy.art_need_id,newNeedId);value.art_needs=value.art_needs||[];value.art_needs.push({...need,id:newNeedId});}}if(needMap.has(copy.art_need_id))copy.art_need_id=needMap.get(copy.art_need_id);}return media.element(copy);});
        value.elements=[...elements,...copies];
        oldGroups.forEach(item=>groups.push({...item,id:groupMap.get(item.id),name:item.id===group.id?`${item.name} · cópia`:item.name,parent_id:item.id===group.id?group.parent_id:groupMap.get(item.parent_id)||'',element_ids:item.element_ids.map(id=>elementMap.get(id)).filter(Boolean)}));
        value.cues=value.cues.map(cue=>{
          const patches=(cue.set||[]).filter(patch=>elementMap.has(patch.id)).map(patch=>({...patch,id:elementMap.get(patch.id)}));
          const animations=(cue.animations||[]).filter(track=>elementMap.has(track.element_id)).map(track=>({...track,element_id:elementMap.get(track.element_id)}));
          return {...cue,set:[...(cue.set||[]),...patches],remove:[...(cue.remove||[]),...(cue.remove||[]).filter(id=>elementMap.has(id)).map(id=>elementMap.get(id))],order:cue.order?cue.order.flatMap(id=>[id,...(elementMap.has(id)?[elementMap.get(id)]:[])]):null,animations:[...(cue.animations||[]),...animations]};
        });
        selectedGroup=groupMap.get(group.id);setSelection([...elementMap.values()]);commitStructure(value,state,'Grupo duplicado; identidades, vínculos de escolha, animações e posições relativas foram preservados. Revise as interações duplicadas.');return;
      }
    };
    const boundsFor = (ids = selectedIds) => {
      const nodes = [...ids].map(id => surface.querySelector(`[data-scene-element="${id}"]`)).filter(Boolean);
      if (nodes.length < 2) return null;
      const rects = nodes.map(node => {const hidden=node.hidden;if(hidden)node.hidden=false;const rect=node.getBoundingClientRect();if(hidden)node.hidden=true;return rect;});
      return {left:Math.min(...rects.map(rect => rect.left)),top:Math.min(...rects.map(rect => rect.top)),right:Math.max(...rects.map(rect => rect.right)),bottom:Math.max(...rects.map(rect => rect.bottom))};
    };
    const projectSelection = (base,ids,transform) => {
      const value = media.presentation(base), selected = new Set(ids);
      value.elements = value.elements.map(item => selected.has(item.id) ? media.element({...item,...transform(item)}) : item);
      return value;
    };
    const moveSelection = (base,ids,dx,dy) => {
      const items = media.presentation(base).elements.filter(item => ids.includes(item.id));
      if (!items.length) return media.presentation(base);
      const appliedX = Math.max(Math.max(...items.map(item => -100-item.x)),Math.min(Math.min(...items.map(item => 200-item.x)),dx));
      const appliedY = Math.max(Math.max(...items.map(item => -100-item.y)),Math.min(Math.min(...items.map(item => 200-item.y)),dy));
      return projectSelection(base,ids,item => ({x:item.x+appliedX,y:item.y+appliedY}));
    };
    const rotateSelection = (base,ids,angle,bounds,rect) => {
      const items = media.presentation(base).elements.filter(item => ids.includes(item.id));
      if (items.length < 2 || !bounds) return media.presentation(base);
      const centerX=(bounds.left+bounds.right)/2,centerY=(bounds.top+bounds.bottom)/2;
      const minAngle=Math.max(...items.map(item => -360-item.rotation)),maxAngle=Math.min(...items.map(item => 360-item.rotation));
      const requested=Math.max(minAngle,Math.min(maxAngle,angle));
      const candidate=delta=>items.map(item=>{
        const x=rect.left+item.x*rect.width/100-centerX,y=rect.top+item.y*rect.height/100-centerY,radians=delta*Math.PI/180;
        return {id:item.id,x:(centerX+x*Math.cos(radians)-y*Math.sin(radians)-rect.left)/rect.width*100,y:(centerY+x*Math.sin(radians)+y*Math.cos(radians)-rect.top)/rect.height*100,rotation:item.rotation+delta};
      });
      const valid=values=>values.every(item=>item.x>=-100&&item.x<=200&&item.y>=-100&&item.y<=200&&item.rotation>=-360&&item.rotation<=360);
      let values=candidate(requested);
      if(!valid(values)){let low=0,high=1;for(let i=0;i<24;i++){const mid=(low+high)/2;if(valid(candidate(requested*mid)))low=mid;else high=mid;}values=candidate(requested*low);}
      const changes=new Map(values.map(item=>[item.id,item]));
      return projectSelection(base,ids,item=>changes.get(item.id));
    };
    const scaleSelection = (base,ids,factor,bounds,rect) => {
      const items = media.presentation(base).elements.filter(item => ids.includes(item.id));
      if(items.length<2||!bounds)return media.presentation(base);
      const centerX=(bounds.left+bounds.right)/2,centerY=(bounds.top+bounds.bottom)/2;
      const minFactor=Math.max(...items.map(item=>.05/item.scale)),maxFactor=Math.min(...items.map(item=>8/item.scale));
      const requested=Math.max(minFactor,Math.min(maxFactor,factor));
      const candidate=ratio=>items.map(item=>({id:item.id,x:(centerX+(rect.left+item.x*rect.width/100-centerX)*ratio-rect.left)/rect.width*100,y:(centerY+(rect.top+item.y*rect.height/100-centerY)*ratio-rect.top)/rect.height*100,scale:item.scale*ratio}));
      const valid=values=>values.every(item=>item.x>=-100&&item.x<=200&&item.y>=-100&&item.y<=200&&item.scale>=.05&&item.scale<=8);
      let values=candidate(requested);
      if(!valid(values)){let low=0,high=1;for(let i=0;i<24;i++){const mid=(low+high)/2;if(valid(candidate(1+(requested-1)*mid)))low=mid;else high=mid;}values=candidate(1+(requested-1)*low);}
      const changes=new Map(values.map(item=>[item.id,item]));
      return projectSelection(base,ids,item=>changes.get(item.id));
    };
    const applyMultiAction = action => {
      if(selectedIds.size<2||parallaxPreview.checked)return;
      const state=context(),ids=[...selectedIds],base=state.base||state.presentation,locked=ids.filter(elementId=>{const item=(base.elements||[]).find(element=>element.id===elementId);return item&&authoringFlags(base,item).locked;}),movableIds=ids.filter(elementId=>!locked.includes(elementId)),isMove=['left','right','up','down'].includes(action),affectedIds=isMove?movableIds:ids,bounds=isMove?null:boundsFor(affectedIds),rect=surface.getBoundingClientRect();
      if(isMove&&!movableIds.length){status.textContent='Os elementos selecionados estão bloqueados e foram preservados.';return;}
      if(!isMove&&locked.length){status.textContent='A transformação foi cancelada: a seleção inclui elementos bloqueados. Desbloqueie-os pela árvore de Camadas.';return;}
      if(!isMove&&!bounds)return;
      let value;
      if(isMove){const step=1;value=moveSelection(state.presentation,affectedIds,action==='left'?-step:action==='right'?step:0,action==='up'?-step:action==='down'?step:0);}
      else if(action==='rotate-left'||action==='rotate-right')value=rotateSelection(state.presentation,ids,action==='rotate-left'?-15:15,bounds,rect);
      else if(action==='scale-down'||action==='scale-up')value=scaleSelection(state.presentation,ids,action==='scale-down'?.9:1.1,bounds,rect);
      if(value)commit(value,state.key,true);
    };
    const change = (changes,populate = false) => {
      const state = context(), value = media.presentation(state.presentation);
      value.elements = value.elements.map(item => item.id === selected ? media.element({...item,...changes}) : item);
      commit(value,state.key,populate);
    };
    const add = (type,asset = null,point = null,metadata = {}) => {
      const state = context(), value = media.presentation(state.presentation);
      if (!state.editable) return false;
      if (value.elements.length >= 80) { status.textContent = 'A cena já possui 80 elementos.'; return false; }
      const character = metadata.characterId ? state.characters.find(item => item.id === metadata.characterId) : state.characters.find(item => item.portrait) || state.characters[0];
      if (type === 'character' && !character) { status.textContent = metadata.characterId ? 'O personagem consultado não está mais disponível neste contexto.' : 'Cadastre um personagem na biblioteca do projeto primeiro.'; return false; }
      selected = id(); setSelection([selected]); key = state.key;
      const shape=['rectangle','ellipse','line','arrow'].includes(type);
      const initial=metadata.initialSize,placementSize=(type==='image'||type==='character')&&initial?.width>0&&initial?.height>0?[initial.width,initial.height]:({image:[40,65],character:[40,65],text:[60,20],button:[24,10]}[type]);
      const placed=point&&placementSize?{x:Math.max(0,Math.min(100-placementSize[0],point.x-placementSize[0]/2)),y:Math.max(0,Math.min(100-placementSize[1],point.y-placementSize[1]/2)),width:placementSize[0],height:placementSize[1],anchor_x:0,anchor_y:0}:{};
      value.elements.push(media.element({id:selected,type,asset,character_id:type === 'character' ? character?.id : '',name:metadata.name||asset?.name || (type === 'character' ? character?.name : ''),text:type === 'text' ? 'Seu texto aqui' : '',...(metadata.artNeedId?{art_need_id:metadata.artNeedId}:{}),...(metadata.representationId?{visual_representation_id:metadata.representationId}:{}),...placed,...(shape?{x:38,y:38,width:24,height:18,anchor_x:0,anchor_y:0,fill:'#477b9b',stroke:'#f2cf72',stroke_width:2,x1:0,y1:0,x2:100,y2:100}:{}),...(['button','hotspot'].includes(type) ? {font_size:24} : {})}));
      if(shape)value.scene_primitives_version=1;
      if (commit(value,state.key,true)) { status.textContent = type === 'character' && !character?.portrait ? 'Adicione um retrato a este personagem na biblioteca do projeto.' : ''; announceElementCreated(type,selected); const editField=fields.find(field=>field.dataset.field===(type==='text'?'text':'name'));editField?.focus();if(type==='text')editField?.select();return true; }
      return false;
    };
    const armInsertion=(toolId,type,asset=null,nativeId='',metadata={})=>{
      const state=context(),value=media.presentation(state.presentation);
      if(!state.editable)return false;
      if(value.elements.length>=80){status.textContent='A cena já possui 80 elementos.';return false;}
      if(type==='character'&&!state.characters.length){status.textContent='Cadastre um personagem na biblioteca do projeto primeiro.';return false;}
      pendingInsert={toolId,type,asset,nativeId,metadata,key:state.key,previewId:`preview-${id()}`};
      shapeDrawType='';panMode=false;setInkMode('');surface.classList.remove('scene-pan-active');
      status.textContent=`${nativeId?'Objeto':type==='button'?'Botão':type==='text'?'Texto':type==='character'?'Personagem':'Imagem'} selecionado. Clique no palco para posicioná-lo; Esc cancela.`;
      panel.dispatchEvent(new win.CustomEvent('scene-tool-state-change',{bubbles:true,detail:{tool:currentTool()}}));
      return true;
    };
    const nativeLabels={door:'Porta',window:'Janela',table:'Mesa',chair:'Cadeira',phone:'Telefone',book:'Livro',key:'Chave',box:'Caixa','portrait-silhouette':'Silhueta de retrato','full-body-silhouette':'Silhueta de corpo inteiro','group-silhouette':'Silhueta de grupo'};
    const pointPlacement=(type,point,metadata={})=>{const initial=metadata.initialSize,size=(type==='image'||type==='character')&&initial?.width>0&&initial?.height>0?[initial.width,initial.height]:({image:[40,65],character:[40,65],text:[60,20],button:[24,10]}[type]);return size?{x:Math.max(0,Math.min(100-size[0],point.x-size[0]/2)),y:Math.max(0,Math.min(100-size[1],point.y-size[1]/2)),width:size[0],height:size[1],anchor_x:0,anchor_y:0}:{x:point.x,y:point.y};};
    const pointInsertionPreview=(intent,point,original)=>{
      const value=media.presentation(original);let item;
      if(intent.nativeId)item=media.element({id:intent.previewId,type:'native',native_id:intent.nativeId,name:nativeLabels[intent.nativeId]||'Objeto',x:Math.max(12,Math.min(88,point.x)),y:Math.max(21,Math.min(79,point.y)),width:24,height:42,anchor_x:50,anchor_y:50,fill:'#d6bd8a',stroke:'#263747',stroke_width:2});
      else {const character=intent.type==='character'?(context().characters||[]).find(candidate=>candidate.id===intent.metadata?.characterId):null;item=media.element({id:intent.previewId,type:intent.type,asset:intent.asset,character_id:character?.id||'',name:intent.metadata?.name||intent.asset?.name||character?.name||'',text:intent.type==='text'?'Seu texto aqui':'',...(intent.metadata?.artNeedId?{art_need_id:intent.metadata.artNeedId}:{}),...(intent.metadata?.representationId?{visual_representation_id:intent.metadata.representationId}:{}),...pointPlacement(intent.type,point,intent.metadata)});}
      value.elements.push(item);options.preview(value);const previewNode=surface.querySelector(`[data-scene-element="${CSS.escape(intent.previewId)}"]`);previewNode?.classList.add('scene-insertion-preview');previewNode?.setAttribute('aria-hidden','true');
    };
    const addNative=(nativeId,point)=>{
      const state=context(),value=media.presentation(state.presentation);if(!state.editable||value.elements.length>=80)return false;
      const labels={door:'Porta',window:'Janela',table:'Mesa',chair:'Cadeira',phone:'Telefone',book:'Livro',key:'Chave',box:'Caixa','portrait-silhouette':'Silhueta de retrato','full-body-silhouette':'Silhueta de corpo inteiro','group-silhouette':'Silhueta de grupo'},isCharacter=nativeId.includes('silhouette'),elementId=id();
      const element={id:elementId,type:'native',native_id:nativeId,name:labels[nativeId],x:Math.max(12,Math.min(88,point.x)),y:Math.max(21,Math.min(79,point.y)),width:24,height:42,anchor_x:50,anchor_y:50,fill:'#d6bd8a',stroke:'#263747',stroke_width:2};
      if(isCharacter&&state.schemaVersion<7){const needId=artNeedId();value.art_needs=value.art_needs||[];value.art_needs.push({id:needId,name:'',category:'character',description:''});value.art_needs_version=1;element.art_need_id=needId;}
      value.elements.push(media.element(element));
      if(!commit(value,state.key,true))return false;
      selectedAnnotationId='';selectedGroup='';setSelection([elementId]);render();
      status.textContent=isCharacter?'Placeholder de personagem inserido.':'Objeto genérico inserido sem necessidade artística.';announceElementCreated('native',elementId);return elementId;
    };
    list.multiple = true;
    list.addEventListener('change',() => { setSelection([...list.selectedOptions].map(option => option.value)); render(); });
    panel.querySelector('[data-group-actions]').addEventListener('click',event=>{const action=event.target.closest('[data-layer-action]')?.dataset.layerAction;if(action)groupAction(action,selectedGroup);});
    layerTree.addEventListener('click',event=>{
      const button=event.target.closest('button');if(!button)return;
      if(button.dataset.layerControl){editLayerControl(button);return;}
      if(button.dataset.layerCollapse){groupAction('collapse',button.dataset.layerCollapse);return;}
      if(button.dataset.layerAction){groupAction(button.dataset.layerAction,button.dataset.groupId);return;}
      if(button.dataset.layerSelect==='group'){
        selectedGroup=button.dataset.groupId;const base=media.presentation(context().base||context().presentation);setSelection(descendants(base,selectedGroup));render();return;
      }
      if(button.dataset.layerSelect==='element'){
        const elementId=button.dataset.elementId,modifier=event.shiftKey||event.ctrlKey||event.metaKey;selectedGroup='';
        if(modifier){const next=new Set(selectedIds);next.has(elementId)?next.delete(elementId):next.add(elementId);setSelection(next);}else setSelection([elementId]);render();
      }
    });
    layerTree.addEventListener('change',event=>{
      const input=event.target.closest('[data-group-name]');if(!input)return;const state=context(),value=media.presentation(state.base||state.presentation),group=value.groups?.find(item=>item.id===input.dataset.groupName);if(!group)return;
      const name=input.value.trim().slice(0,120);if(!name){input.value=group.name;status.textContent='O nome do grupo não pode ficar vazio.';return;}if(name===group.name)return;group.name=name;commitStructure(value,state,'Nome do grupo atualizado.');
    });
    layerTree.addEventListener('keydown',event=>{
      if(!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
      const buttons=[...layerTree.querySelectorAll('button[data-layer-select]')];if(!buttons.length)return;
      const index=buttons.indexOf(event.target.closest('button[data-layer-select]'));if(index<0)return;
      event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,index+(event.key==='ArrowDown'?1:-1)));buttons[next].focus();
    });
    interactionSelect.addEventListener('change',() => {
      let link = ['', ''];
      try { if (interactionSelect.value) link = JSON.parse(interactionSelect.value); } catch (_) { return; }
      change({choice_block_id:link[0],choice_option_id:link[1]},true);
    });
    panel.addEventListener('input',event => {
      const field = event.target, property = field.dataset.field;
      if (!property || !context().editable) return;
      if (field.type === 'number' && (!field.value.trim() || !field.validity.valid)) return;
      const value = field.type === 'checkbox' ? field.checked : field.type === 'number' ? Number(field.value) / (percentFields.has(property) ? 100 : 1) : field.value;
      if (sceneFields.has(property)) { const state = context(); commit({...state.presentation,[property]:value},state.key); }
      else change({[property]:value});
    });
    const artNeedId=()=>`art-need-${win.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}`;
    const updateNeed=changes=>{const state=context(),value=media.presentation(state.presentation),item=value.elements.find(candidate=>candidate.id===selected);if(!item||!item.art_need_id)return;value.art_needs=value.art_needs||[];value.art_needs=value.art_needs.map(need=>need.id===item.art_need_id?{...need,...changes}:need);commit(value,state.key,true);};
    panel.addEventListener('change',event=>{
      const field=event.target,state=context(),item=getItem(state);
      if(field.matches('[data-representation-select]')){const button=panel.querySelector('[data-apply-representation]');button.disabled=!state.editable||!item||authoringFlags(state.base||state.presentation,item).locked||!field.value;return;}
      if(field.matches('[data-annotations-visible]')){if(!state.editable)return;const value=media.presentation(state.base||state.presentation);if(!(value.annotations||[]).length){field.checked=true;status.textContent='Crie uma anotação antes de alterar sua visibilidade global.';return;}writeAnnotation(state,value.annotations,field.checked);status.textContent=field.checked?'Anotações visíveis no ambiente de autoria.':'Anotações ocultas apenas no ambiente de autoria.';return;}
      if(!item||!state.editable)return;
      if(field.matches('[data-placeholder-toggle]')){
        if(state.schemaVersion>=7){
          const occurrence={documentId:state.documentId,sequenceId:state.sequenceId,elementId:item.id},needId=item.art_need_id||'';
          field.disabled=true;
          const operation=field.checked
            ?options.artNeedCreateForOccurrence?.(occurrence)
            :needId?options.artNeedLink?.(occurrence,{shared:true,id:needId,documentId:state.documentId,sequenceId:state.sequenceId},''):false;
          if(!operation){status.textContent=field.checked?'Não foi possível criar a necessidade artística neste contexto.':'Esta ocorrência já não possui uma necessidade artística vinculada.';render();return;}
          Promise.resolve(operation).then(result=>{status.textContent=field.checked?(result?.upgraded?'Formato v5 confirmado; necessidade local criada e vinculada em uma operação.':'Necessidade criada e vinculada em uma operação reversível.'):'Vínculo artístico removido; a necessidade e as demais propriedades foram preservadas.';}).catch(error=>{status.textContent=error.message||'Não foi possível atualizar a necessidade artística.';}).finally(()=>render());
          return;
        }
        const value=media.presentation(state.presentation);if(field.checked){const id=artNeedId();value.art_needs=value.art_needs||[];value.art_needs.push({id,name:'',category:'',description:''});value.art_needs_version=1;value.elements=value.elements.map(candidate=>candidate.id===item.id?media.element({...candidate,art_need_id:id}):candidate);}else value.elements=value.elements.map(candidate=>{if(candidate.id!==item.id)return candidate;const copy={...candidate};delete copy.art_need_id;return media.element(copy);});commit(value,state.key,true);return;
      }
      if(field.matches('[data-placeholder-link]')){
        const previous=(state.base||state.presentation).elements.find(candidate=>candidate.id===item.id)?.art_need_id||item.art_need_id,selectedNeed=field.value,identityId=selectedNeed||previous;
        if(options.artNeedLink){field.disabled=true;options.artNeedLink({documentId:state.documentId,sequenceId:state.sequenceId,elementId:item.id},{shared:state.schemaVersion>=7,id:identityId,documentId:state.documentId,sequenceId:state.sequenceId},selectedNeed).then(()=>{status.textContent=selectedNeed?'Ocorrência associada à identidade artística.':'Ocorrência desassociada; a representação foi preservada.';}).catch(error=>{status.textContent=error.message||'Não foi possível alterar a associação.';}).finally(()=>{render();});return;}
        const value=media.presentation(state.presentation);value.elements=value.elements.map(candidate=>{if(candidate.id!==item.id)return candidate;const copy={...candidate};if(selectedNeed)copy.art_need_id=selectedNeed;else delete copy.art_need_id;return media.element(copy);});if(selectedNeed)value.art_needs_version=1;commit(value,state.key,true);return;
      }
      if(field.matches('[data-placeholder-category]')){updateNeed({category:field.value});return;}
      if(field.matches('[data-placeholder-name]')){updateNeed({name:field.value});return;}
      if(field.matches('[data-placeholder-description]')){updateNeed({description:field.value});return;}
    });
    panel.querySelector('[data-anchor]').addEventListener('change',event => {
      if (event.target.value !== 'custom') { const [anchor_x,anchor_y] = event.target.value.split(',').map(Number); change({anchor_x,anchor_y},true); }
    });
    panel.addEventListener('click',event => {
      const button = event.target.closest('button'); if (!button || button.closest('[data-motion-editor],[data-interaction-editor]')) return;
      if(button.matches('[data-open-art-need]')){const state=context(),item=getItem(state),needId=item?.art_need_id;if(needId)panel.dispatchEvent(new win.CustomEvent('scene-open-art-need',{bubbles:true,detail:{needId,elementId:item.id,documentId:state.documentId,sequenceId:state.sequenceId}}));return;}
      if(!context().editable)return;
      if(button.matches('[data-apply-representation]')){const state=context(),item=getItem(state),id=panel.querySelector('[data-representation-select]').value;if(!item||!id)return;showRepresentationComparison({documentId:state.documentId,sequenceId:state.sequenceId,elementId:item.id},null,id);return;}
      if(button.matches('[data-return-provisional]')){const state=context(),item=getItem(state);if(!item)return;options.returnToProvisional?.({documentId:state.documentId,sequenceId:state.sequenceId,elementId:item.id}).then(()=>{status.textContent='A representação provisória foi restaurada; as propriedades atuais foram preservadas.';render();}).catch(error=>{status.textContent=error.message||'Não foi possível retornar à representação provisória.';});return;}
      if(button.matches('[data-independent-representation]')){const state=context(),item=getItem(state),representationId=item?.visual_representation_id||item?.visual_representation?.id;if(!representationId)return;button.disabled=true;options.makeRepresentationIndependent?.({documentId:state.documentId,sequenceId:state.sequenceId,elementId:item.id},representationId).then(()=>{status.textContent='Esta ocorrência agora usa uma identidade artística independente; a aparência foi preservada.';render();}).catch(error=>{status.textContent=error.message||'Não foi possível separar esta representação.';}).finally(()=>{button.disabled=false;});return;}
      if(button.matches('[data-ink-mode]')){selectedAnnotationId='';setTool(button.dataset.inkMode==='arrow'?'annotation-arrow':button.dataset.inkMode||'select');render();return;}
      if(button.matches('[data-annotation-action]')){const state=context(),value=media.presentation(state.base||state.presentation),annotation=value.annotations.find(item=>item.id===selectedAnnotationId);if(!annotation)return;const action=button.dataset.annotationAction;if(action==='edit'){openAnnotationEditor(annotation);return;}if(action==='remove'){writeAnnotation(state,value.annotations.filter(item=>item.id!==annotation.id));status.textContent='Anotação removida. Desfaça para restaurá-la.';return;}if(action==='detach'&&annotation.anchor_element_id){const position=annotationPoint(annotation,state.presentation),copy={...annotation,x:position.x,y:position.y};delete copy.anchor_element_id;delete copy.anchor;writeAnnotation(state,value.annotations.map(item=>item.id===annotation.id?copy:item));status.textContent='Anotação desanexada sem alterar sua posição visível.';return;}}
      if(button.dataset.nativeInsert){
        armInsertion(`native:${button.dataset.nativeInsert}`,'native',null,button.dataset.nativeInsert);return;
      }
      if(button.matches('[data-placeholder-action="new"]')){const state=context(),item=getItem(state);if(!item)return;button.disabled=true;options.artNeedCreateForOccurrence?.({documentId:state.documentId,sequenceId:state.sequenceId,elementId:item.id}).then(result=>{status.textContent=result?.upgraded?'Formato v5 confirmado; necessidade local criada e vinculada em uma operação.':'Necessidade criada e vinculada em uma operação reversível.';}).catch(error=>{status.textContent=error.message||'A criação foi cancelada ou não pôde ser concluída.';}).finally(()=>render());return;}
      if(button.matches('[data-placeholder-action="independent"]')){const state=context(),item=getItem(state),baseItem=(state.base||state.presentation).elements.find(candidate=>candidate.id===item?.id),needId=baseItem?.art_need_id||item?.art_need_id;if(!item||!needId||state.schemaVersion<7)return;button.disabled=true;options.artNeedIndependent?.({documentId:state.documentId,sequenceId:state.sequenceId,elementId:item.id},{shared:true,id:needId}).then(()=>{status.textContent='Ocorrência tornada independente; nome, categoria e descrição foram copiados para uma nova identidade.';}).catch(error=>{status.textContent=error.message||'Não foi possível tornar a ocorrência independente.';}).finally(()=>render());return;}
      if(button.matches('[data-shape-draw]')){
        setTool(panel.querySelector('[data-shape-draw-type]').value||'select');
        status.textContent=shapeDrawType?`Ferramenta ativa: ${shapeDrawType}. Arraste no palco; a ferramenta permanece ativa.`:'Modo Selecionar ativo.';return;
      }
      if (button.dataset.parallaxPreset !== undefined) { const [parallax_x,parallax_y] = button.dataset.parallaxPreset.split(',').map(Number); change({parallax_x,parallax_y},true); return; }
      if (button.dataset.preset) { change({x:Number(button.dataset.preset),y:100,anchor_x:50,anchor_y:100,scale:1,rotation:0},true); return; }
      const action = button.dataset.action, state = context(), value = media.presentation(state.presentation), index = value.elements.findIndex(item => item.id === selected);
      if (action === 'project-image' || action === 'project-replace') {
        const target = action === 'project-replace' ? selected : '', expected = state.key;
        void (async () => {
          try {
            const asset = await options.pickAsset('image',{current:target ? getItem(state)?.asset : null});
            if (!asset || context().key !== expected || !context().editable) return;
            if (target) {
              if (!media.presentation(context().presentation).elements.some(item => item.id === target)) return;
              setSelection([target]); change({asset},true);
            } else armInsertion('project-image','image',asset);
            status.textContent = asset.project_ref ? 'Recurso vinculado com cópia offline.' : 'Cópia independente aplicada.';
          } catch (error) { if (context().key === expected) status.textContent = error.message || 'Não foi possível vincular o recurso.'; }
        })();
        return;
      }
      if (action === 'image' || action === 'replace' || action==='replace-native') { uploadIntent = {key:state.key,id:action === 'replace'||action==='replace-native' ? selected : '',replaceVisual:action==='replace'||action==='replace-native'}; upload.click(); return; }
      if(['character','text','button'].includes(action)){armInsertion(action,action);return;}
      if(action==='hotspot'){setTool('hotspot');return;}
      if (['rectangle','ellipse','line','arrow'].includes(action)) { setTool(action); return; }
      if(action==='remove'){removeSelectedElements();return;}
      if (index < 0) return;
      if (action === 'duplicate') {
        if (value.elements.length >= 80) { status.textContent = 'A cena já possui 80 elementos.'; return; }
        const copy = {...value.elements[index],id:id(),name:value.elements[index].name + ' · cópia',x:value.elements[index].x + 2,y:value.elements[index].y + 2};
        if(copy.art_need_id&&state.schemaVersion<7){const need=value.art_needs?.find(candidate=>candidate.id===copy.art_need_id);if(need){const newNeedId=`art-need-${win.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}`;value.art_needs=value.art_needs||[];value.art_needs.push({...need,id:newNeedId});copy.art_need_id=newNeedId;}}
        value.elements.splice(index + 1,0,media.element(copy)); setSelection([copy.id]);
      }
      if (action === 'up' && index < value.elements.length - 1) [value.elements[index],value.elements[index + 1]] = [value.elements[index + 1],value.elements[index]];
      if (action === 'down' && index > 0) [value.elements[index],value.elements[index - 1]] = [value.elements[index - 1],value.elements[index]];
      commit(value,state.key,true);
    });
    panel.addEventListener('scene-create-art-need-occurrence',event=>{
      const needId=String(event.detail?.needId||''),sourceLocation=event.detail?.source,state=context();
      if(!needId||!state.editable)return;
      const value=media.presentation(state.presentation),selectedItem=selectedIds.size===1?getItem(state):null;
      const sourceRepresentation=sourceLocation?options.artNeedRepresentation?.(sourceLocation):selectedItem;
      if(!sourceRepresentation||value.elements.length>=80){status.textContent='Não foi possível criar a ocorrência: escolha uma representação disponível e respeite o limite atual da cena.';return;}
      if(state.schemaVersion<7){status.textContent='Uma identidade compartilhada precisa do formato v7. Crie ou associe a ficha pelo fluxo de confirmação antes de reutilizá-la.';return;}
      if(!sourceLocation&&authoringFlags(state.base||state.presentation,sourceRepresentation).locked){status.textContent='A representação selecionada está bloqueada. Desbloqueie-a pela árvore de Camadas para reutilizá-la.';return;}
      if(!(options.artNeedOptions?.()||[]).some(need=>need.id===needId)){status.textContent='A necessidade compartilhada não está disponível. Atualize a consulta.';return;}
      const copy={...sourceRepresentation,id:id(),name:`${sourceRepresentation.name||'Representação'} · ocorrência`,x:Math.min(200,sourceRepresentation.x+2),y:Math.min(200,sourceRepresentation.y+2),art_need_id:needId};delete copy.choice_block_id;delete copy.choice_option_id;delete copy.character_id;delete copy.group_id;
      value.elements.push(media.element(copy));setSelection([copy.id]);if(commit(value,state.key,true))status.textContent='Nova ocorrência criada a partir da representação selecionada, sem copiar vínculos narrativos.';
    });
    upload.addEventListener('change',async () => {
      const file = upload.files?.[0], intent = uploadIntent; upload.value = ''; uploadIntent = null;
      if (!file || !intent || !context().editable) return;
      status.textContent = 'Preparando imagem…';
      try {
        const asset = await media.readFile(file,'image',{purpose:'background'}), state = context();
        if (state.key !== intent.key || !state.editable) return;
        if(intent.replaceVisual){
          const target=media.presentation(state.presentation).elements.find(item=>item.id===intent.id);
          if(!target||!['native','image'].includes(target.type))return;
          showRepresentationComparison({documentId:state.documentId,sequenceId:state.sequenceId,elementId:target.id},asset);
        } else if (intent.id) {
          if (!media.presentation(state.presentation).elements.some(item => item.id === intent.id)) return;
          setSelection([intent.id]); change({asset},true); status.textContent = '';
        } else armInsertion('image','image',asset);
      } catch (error) { if (context().key === intent.key) status.textContent = error.message || 'Não foi possível importar a imagem.'; }
    });
    const drawingRect = () => surface.querySelector('.scene-elements-layer')?.getBoundingClientRect() || surface.getBoundingClientRect();
    const pointer = (event, rect = surface.getBoundingClientRect()) => {
      return {x:Math.max(0,Math.min(100,(event.clientX - rect.left) / Math.max(1,rect.width) * 100)),y:Math.max(0,Math.min(100,(event.clientY - rect.top) / Math.max(1,rect.height) * 100))};
    };
    const inkId=prefix=>`${prefix}-${win.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}`;
    const sketchFromPoints=(current,points)=>{
      const xs=points.map(point=>point.x),ys=points.map(point=>point.y),minX=Math.min(...xs),minY=Math.min(...ys),maxX=Math.max(...xs),maxY=Math.max(...ys);
      // v10 normalizes scene element dimensions to at least 1%; expand a thin bounds symmetrically before mapping points so narrow-axis motion is not magnified.
      const width=Math.min(100,Math.max(1,maxX-minX)),height=Math.min(100,Math.max(1,maxY-minY)),x=Math.max(0,Math.min(100-width,(minX+maxX-width)/2)),y=Math.max(0,Math.min(100-height,(minY+maxY-height)/2));
      const normalized=points.map(point=>({x:Math.max(0,Math.min(100,(point.x-x)/width*100)),y:Math.max(0,Math.min(100,(point.y-y)/height*100))}));
      const value=media.presentation(current.original);value.scene_ink_version=1;value.elements.push(media.element({id:current.id,type:'sketch',name:'Esboço',x,y,width,height,anchor_x:0,anchor_y:0,stroke:inkColor.value,stroke_width:Number(inkWidth.value)||2,points:normalized}));return value;
    };
    const appendPencilSamples=event=>{
      if(!inkDrag||inkDrag.mode!=='pencil'||inkDrag.overflow)return false;
      const coalesced=typeof event.getCoalescedEvents==='function'?event.getCoalescedEvents():[],samples=coalesced?.length?coalesced:[event];let changed=false;
      for(const sample of samples){
        if(Math.hypot(sample.clientX-inkDrag.lastClientX,sample.clientY-inkDrag.lastClientY)<.25)continue;
        if(inkDrag.points.length>=2048){inkDrag.overflow=true;status.textContent='Gesto muito detalhado: limite seguro atingido. Solte para cancelar sem salvar ou desfaça o gesto.';break;}
        const point=pointer(sample,inkDrag.rect),last=inkDrag.points.at(-1);if(point.x===last.x&&point.y===last.y){inkDrag.lastClientX=sample.clientX;inkDrag.lastClientY=sample.clientY;continue;}
        inkDrag.points.push(point);inkDrag.lastClientX=sample.clientX;inkDrag.lastClientY=sample.clientY;changed=true;
      }
      if(changed){inkDrag.value=sketchFromPoints(inkDrag,inkDrag.points);options.preview(inkDrag.value);}return changed;
    };
    const anchorFor=(item,point)=>item?{anchor_element_id:item.id,anchor:{x:Math.max(-300,Math.min(300,(point.x-item.x)/Math.max(1,item.width)*100)),y:Math.max(-300,Math.min(300,(point.y-item.y)/Math.max(1,item.height)*100))}}:{};
    const writeAnnotation=(state,annotations,visible)=>{const value=media.presentation(state.base||state.presentation);value.scene_ink_version=1;value.annotations=annotations;if(visible!==undefined)value.annotations_visible=visible;if(options.writeStructure?.(state.key,value)){selectedAnnotationId=annotations.some(item=>item.id===selectedAnnotationId)?selectedAnnotationId:'';render();return true;}return false;};
    const updateAnnotationEditorPosition=(annotation,presentation)=>{const point=annotationPoint(annotation,presentation),width=Math.max(14,Math.min(100,Number(annotation.width)||18)),height=Math.max(7,Math.min(100,Number(annotation.height)||8));annotationEditor.style.left=`${Math.max(0,Math.min(100-width,point.x))}%`;annotationEditor.style.top=`${Math.max(0,Math.min(100-height,point.y))}%`;annotationEditor.style.width=`${width}%`;annotationEditor.style.height=`${height}%`;annotationEditor.style.minWidth=`${width}%`;annotationEditor.style.minHeight=`${height}%`;};
    const fitAnnotationEditor=()=>{const layoutWidth=Math.max(1,surface.clientWidth),layoutHeight=Math.max(1,surface.clientHeight),widthPercent=Math.min(100,Number.parseFloat(annotationEditor.style.width)||18),minimumHeightPercent=Math.min(100,Number.parseFloat(annotationEditor.style.minHeight)||7);annotationEditor.style.height='auto';const height=Math.max(layoutHeight*minimumHeightPercent/100,annotationEditor.scrollHeight+2);annotationEditor.style.height=`${height}px`;const heightPercent=Math.min(100,height/layoutHeight*100),left=Number.parseFloat(annotationEditor.style.left)||0,top=Number.parseFloat(annotationEditor.style.top)||0;annotationEditor.style.left=`${Math.max(0,Math.min(100-widthPercent,left))}%`;annotationEditor.style.top=`${Math.max(0,Math.min(100-heightPercent,top))}%`;};
    const closeAnnotationEditor=()=>{annotationEditGeneration++;annotationEditor.hidden=true;annotationEditor.value='';annotationEditor.style.minWidth='';annotationEditor.style.minHeight='';editingAnnotationId='';annotationDraft=null;};
    const openAnnotationEditor=(annotation,isNew=false)=>{if(!annotation||annotation.type!=='note')return;annotationEditGeneration++;editingAnnotationId=annotation.id;annotationDraft=isNew?{...annotation}:null;selectedAnnotationId=annotation.id;renderAnnotations();updateAnnotationEditorPosition(annotation,context().presentation);annotationEditor.value=annotation.text||'';annotationEditor.style.color=annotation.color;annotationEditor.hidden=false;fitAnnotationEditor();annotationEditor.focus({preventScroll:true});annotationEditor.setSelectionRange(annotationEditor.value.length,annotationEditor.value.length);};
    const finishAnnotationEdit=(cancelled=false)=>{if(annotationEditor.hidden||annotationEditorCommit)return;annotationEditorCommit=true;const id=editingAnnotationId,draft=annotationDraft,state=context();if(cancelled){closeAnnotationEditor();renderAnnotations();annotationEditorCommit=false;return;}const value=media.presentation(state.base||state.presentation),annotations=[...(value.annotations||[])],index=annotations.findIndex(item=>item.id===id),base=index>=0?annotations[index]:draft;if(!base){closeAnnotationEditor();annotationEditorCommit=false;return;}const rect=surface.getBoundingClientRect(),size=annotationEditor.getBoundingClientRect(),width=Math.max(14,Math.min(100,size.width/Math.max(1,rect.width)*100)),height=Math.max(7,Math.min(100,size.height/Math.max(1,rect.height)*100)),updated={...base,text:annotationEditor.value.slice(0,1000),width,height};if(index>=0)annotations[index]=updated;else if(updated.text.trim())annotations.push(updated);closeAnnotationEditor();if(JSON.stringify(annotations)!==JSON.stringify(value.annotations||[]))writeAnnotation(state,annotations);else render();annotationEditorCommit=false;};
    annotationEditor.addEventListener('input',()=>{const remaining=1000-annotationEditor.value.length;if(remaining<0)annotationEditor.value=annotationEditor.value.slice(0,1000);fitAnnotationEditor();});
    annotationEditor.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();finishAnnotationEdit(true);}else if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();event.stopPropagation();finishAnnotationEdit(false);}});
    annotationEditor.addEventListener('blur',()=>{const generation=annotationEditGeneration;win.setTimeout(()=>{if(generation===annotationEditGeneration&&!annotationEditor.hidden)finishAnnotationEdit(false);},0);});
    const editAnnotationFromEvent=event=>{if(event.shiftKey||event.ctrlKey||event.metaKey)return;const group=event.target.closest('[data-annotation-id]');if(!group)return;const item=context().presentation.annotations?.find(annotation=>annotation.id===group.dataset.annotationId);if(item?.type==='note'){event.preventDefault();openAnnotationEditor(item);}};
    const activateAnnotationFromKeyboard=event=>{const group=event.target.closest('[data-annotation-id]');if(!group||!['Enter',' '].includes(event.key))return;const item=context().presentation.annotations?.find(annotation=>annotation.id===group.dataset.annotationId);if(!item)return;event.preventDefault();selectedAnnotationId=item.id;setSelection([]);if(item.type==='note')openAnnotationEditor(item);else render();};
    annotationLayer.addEventListener('dblclick',editAnnotationFromEvent);annotationNotesLayer.addEventListener('dblclick',editAnnotationFromEvent);
    annotationLayer.addEventListener('keydown',activateAnnotationFromKeyboard);annotationNotesLayer.addEventListener('keydown',activateAnnotationFromKeyboard);
    let inkDrag=null;
    const shapeGestureThresholdPixels=4;
    const drawnPrimitive = (current,point,quick=false) => {
      const a=current.start,b=point,type=current.shapeType,dx=b.x-a.x,dy=b.y-a.y;
      let x,y,width,height,x1=0,y1=0,x2=100,y2=100;
      if(quick){width=24;height=18;x=a.x-width/2;y=a.y-height/2;}
      else {x=Math.min(a.x,b.x);y=Math.min(a.y,b.y);width=Math.max(100/Math.max(1,current.rect.width),Math.abs(dx));height=Math.max(100/Math.max(1,current.rect.height),Math.abs(dy));x1=dx<0?100:0;x2=dx<0?0:100;y1=dy<0?100:0;y2=dy<0?0:100;if(Math.abs(dx)<.001)x1=x2=50;if(Math.abs(dy)<.001)y1=y2=50;}
      if(quick){x=Math.max(0,Math.min(100-width,x));y=Math.max(0,Math.min(100-height,y));}
      const value=media.presentation(current.original);
      if(type!=='hotspot')value.scene_primitives_version=1;
      value.elements.push(media.element({id:current.elementId,type,name:({rectangle:'Retângulo',ellipse:'Elipse',line:'Linha',arrow:'Seta',hotspot:'Região clicável'})[type],x,y,width,height,anchor_x:0,anchor_y:0,fill:type==='hotspot'?'#0c8ce922':'#477b9b',stroke:type==='hotspot'?'#d6ad76':'#f2cf72',stroke_width:2,x1,y1,x2,y2,font_size:type==='hotspot'?24:undefined}));
      return value;
    };
    const paintMarquee = point => {
      const layer=surface.querySelector('.scene-elements-layer'); if(!layer||!marquee)return;
      let box=layer.querySelector('.scene-multi-marquee');if(!box){box=doc.createElement('div');box.className='scene-multi-marquee';layer.append(box);}
      const rect=layer.getBoundingClientRect(),left=Math.min(marquee.start.x,point.x),top=Math.min(marquee.start.y,point.y),right=Math.max(marquee.start.x,point.x),bottom=Math.max(marquee.start.y,point.y);
      Object.assign(box.style,{left:`${left-rect.left}px`,top:`${top-rect.top}px`,width:`${right-left}px`,height:`${bottom-top}px`});
    };
    const finishMarquee = cancelled => {
      const current=marquee;if(!current)return;marquee=null;
      surface.querySelector('.scene-multi-marquee')?.remove();
      if(cancelled){setSelection(current.initial);render();return;}
      const dx=current.point.x-current.start.x,dy=current.point.y-current.start.y;
      if(Math.hypot(dx,dy)<4){setSelection(current.additive?current.initial:[]);render();return;}
      const left=Math.min(current.start.x,current.point.x),right=Math.max(current.start.x,current.point.x),top=Math.min(current.start.y,current.point.y),bottom=Math.max(current.start.y,current.point.y);
      const hits=[...surface.querySelectorAll('[data-scene-element]')].filter(node=>{if(node.hidden)return false;const rect=node.getBoundingClientRect();return rect.right>=left&&rect.left<=right&&rect.bottom>=top&&rect.top<=bottom;}).map(node=>node.dataset.sceneElement);
      setSelection(current.additive?[...new Set([...current.initial,...hits])]:hits);render();
    };
    const applyGroupPreview = (current,point) => {
      const {start,mode,ids,original,bounds,rect,items}=current,dx=point.x-start.x,dy=point.y-start.y;
      if(mode==='group-scale'){
        const centerX=(bounds.left+bounds.right)/2,centerY=(bounds.top+bounds.bottom)/2;
        const distance=point=>Math.hypot(point.x-centerX,point.y-centerY),factor=distance(start)>1?distance(point)/distance(start):1;
        return scaleSelection(original,ids,factor,bounds,rect);
      }
      if(mode==='group-rotate'){
        const angle=point=>Math.atan2(point.y-(bounds.top+bounds.bottom)/2,point.x-(bounds.left+bounds.right)/2);
        let delta=(angle(point)-angle(start))*180/Math.PI;delta=Math.atan2(Math.sin(delta*Math.PI/180),Math.cos(delta*Math.PI/180))*180/Math.PI;
        return rotateSelection(original,ids,delta,bounds,rect);
      }
      // start/point are already normalized by pointer() into scene percentages.
      // Dividing their delta by the pixel rect here applied the viewport scale twice.
      if(ids.length>1)return moveSelection(original,ids,dx,dy);
      const item=items[0];if(!item)return media.presentation(original);
      let changes;
      if(mode==='endpoint-start'||mode==='endpoint-end'){
        const wx=(point.x-item.x)*rect.width/100,wy=(point.y-item.y)*rect.height/100,radians=item.rotation*Math.PI/180,localX=(wx*Math.cos(radians)+wy*Math.sin(radians))/item.scale,localY=(-wx*Math.sin(radians)+wy*Math.cos(radians))/item.scale;
        let x=Math.max(0,Math.min(100,(localX/(item.width*rect.width/100)+item.anchor_x/100)*100)),y=Math.max(0,Math.min(100,(localY/(item.height*rect.height/100)+item.anchor_y/100)*100));if(item.flip_x)x=100-x;if(item.flip_y)y=100-y;
        changes=mode==='endpoint-start'?{x1:x,y1:y}:{x2:x,y2:y};
      }else if(mode==='rotate'){
        const angle=p=>Math.atan2((p.y-item.y)*rect.height,(p.x-item.x)*rect.width);
        changes={rotation:Math.round(item.rotation+(angle(point)-angle(start))*180/Math.PI)};
      }else if(mode==='scale'){
        const distance=p=>Math.hypot((p.x-item.x)*rect.width,(p.y-item.y)*rect.height);
        changes={scale:item.scale*distance(point)/Math.max(1,distance(start))};
      }else if(mode==='anchor'){
        const radians=item.rotation*Math.PI/180,px=dx*rect.width/100,py=dy*rect.height/100;
        const ax=Math.max(0,Math.min(100,item.anchor_x+(px*Math.cos(radians)+py*Math.sin(radians))/item.scale/(item.width*rect.width/100)*100));
        const ay=Math.max(0,Math.min(100,item.anchor_y+(-px*Math.sin(radians)+py*Math.cos(radians))/item.scale/(item.height*rect.height/100)*100));
        const localX=(ax-item.anchor_x)*item.width*rect.width/10000*item.scale,localY=(ay-item.anchor_y)*item.height*rect.height/10000*item.scale;
        changes={anchor_x:ax,anchor_y:ay,x:item.x+(localX*Math.cos(radians)-localY*Math.sin(radians))/rect.width*100,y:item.y+(localX*Math.sin(radians)+localY*Math.cos(radians))/rect.height*100};
      }else changes={x:item.x+dx,y:item.y+dy};
      return projectSelection(original,ids,candidate=>candidate.id===item.id?changes:{});
    };
    const collectEraseCandidate=(elements,base)=>{if(!eraseDrag)return;const nodes=(Array.isArray(elements)?elements:[elements]).map(element=>element?.closest?.('[data-scene-element]')).filter(Boolean);for(const node of nodes){const item=(eraseDrag.original.elements||[]).find(candidate=>candidate.id===node.dataset.sceneElement);if(item?.type!=='sketch'||eraseDrag.ids.has(item.id))continue;if(authoringFlags(base||eraseDrag.original,item).locked){eraseDrag.locked=true;status.textContent='Um traço bloqueado foi ignorado. Desbloqueie-o em Camadas para removê-lo.';continue;}eraseDrag.ids.add(item.id);node.classList.add('scene-erase-preview');}};
    surface.addEventListener('click',event=>{
      const elementNode=event.target.closest('[data-scene-element]');
      if(elementNode&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey){const elementId=elementNode.dataset.sceneElement,now=win.performance.now(),secondClick=event.detail>=2||directTextLastClick.id===elementId&&now-directTextLastClick.at<=500;directTextLastClick={id:elementId,at:now};if(secondClick){const item=context().presentation.elements.find(candidate=>candidate.id===elementId);if(item?.type==='text'&&currentTool()==='select'){setSelection([item.id]);render();const selectedNode=surface.querySelector(`[data-scene-element="${CSS.escape(item.id)}"]`);if(beginDirectTextEdit(event,selectedNode||elementNode,item))return;}}}
      const action=event.target.closest('[data-multi-action]')?.dataset.multiAction;if(action&&context().editable&&!parallaxPreview.checked){event.preventDefault();applyMultiAction(action);}
    });
    surface.addEventListener('dblclick',event=>{if(event.shiftKey||event.ctrlKey||event.metaKey)return;const elementNode=event.target.closest('[data-scene-element]');if(!elementNode)return;const item=context().presentation.elements.find(candidate=>candidate.id===elementNode.dataset.sceneElement);if(item?.type!=='text'||currentTool()!=='select')return;setSelection([item.id]);render();const selectedNode=surface.querySelector(`[data-scene-element="${CSS.escape(item.id)}"]`);beginDirectTextEdit(event,selectedNode||elementNode,item);});
    surface.addEventListener('pointerdown',event => {
      if (parallaxPreview.checked) return;
      if(event.target===annotationEditor)return;
      if(directTextEditor?.node.contains(event.target))return;
      if(directTextEditor)finishDirectTextEdit(false);
      const doubleClickNode=event.target.closest('[data-scene-element]');
      if(doubleClickNode&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey){const elementId=doubleClickNode.dataset.sceneElement,now=win.performance.now(),isSecond=directTextLastClick.id===elementId&&now-directTextLastClick.at<=500;directTextLastClick={id:elementId,at:now};if(isSecond){const item=context().presentation.elements.find(candidate=>candidate.id===elementId);if(item?.type==='text'&&currentTool()==='select'){setSelection([item.id]);render();const selectedNode=surface.querySelector(`[data-scene-element="${CSS.escape(item.id)}"]`);if(beginDirectTextEdit(event,selectedNode||doubleClickNode,item))return;}}}else directTextLastClick={id:'',at:0};
      if(!annotationEditor.hidden)finishAnnotationEdit(false);
      const state=context(),node=event.target.closest('[data-scene-element]'),multiHandle=event.target.closest('[data-multi-handle]');
      if(panMode&&event.button===0&&!event.target.closest('input,textarea,select,[contenteditable="true"],[role="textbox"],button')){const host=surface.closest('.scene-viewport')||surface;panDrag={pointerId:event.pointerId,x:event.clientX,y:event.clientY,left:host.scrollLeft,top:host.scrollTop,host};host.classList.add('scene-pan-dragging');event.preventDefault();surface.setPointerCapture(event.pointerId);return;}
      if (!state.editable || event.button !== 0) return;
      if(pendingInsert){if(pendingInsert.key!==state.key){pendingInsert=null;setTool('select');return;}event.preventDefault();event.stopPropagation();const rect=surface.getBoundingClientRect();drag={key:state.key,pointerId:event.pointerId,start:pointer(event,rect),rect,mode:'point-insert',intent:{...pendingInsert},original:media.presentation(state.presentation)};surface.setPointerCapture(event.pointerId);return;}
      if(shapeDrawType&&!event.target.closest('input,textarea,select,[contenteditable="true"],[role="textbox"],button')){event.preventDefault();event.stopPropagation();const rect=surface.getBoundingClientRect(),start=pointer(event,rect),elementId=id(),original=media.presentation(state.presentation);drag={key:state.key,pointerId:event.pointerId,start,rect,mode:'shape-insert',shapeType:shapeDrawType,elementId,original,value:original};surface.setPointerCapture(event.pointerId);return;}
      const annotationNode=event.target.closest('[data-annotation-id]');if(annotationNode){const annotationId=annotationNode.dataset.annotationId,annotation=state.presentation.annotations?.find(item=>item.id===annotationId);if(!annotation)return;selectedGroup='';setSelection([]);if(inkMode===''&&selectedAnnotationId===annotationId){const rect=surface.getBoundingClientRect(),start=pointer(event),position=annotationPoint(annotation,state.presentation),target=(state.presentation.elements||[]).find(item=>item.id===annotation.anchor_element_id);annotationDrag={key:state.key,pointerId:event.pointerId,id:annotationId,start,position,original:annotation,preview:{...annotation},target,rect,moved:false};event.preventDefault();event.stopPropagation();surface.setPointerCapture(event.pointerId);return;}selectedAnnotationId=annotationId;render();return;}
      if(inkMode==='eraser'&&(event.target===surface||event.target.classList.contains('scene-elements-layer')||node)){event.preventDefault();event.stopPropagation();eraseDrag={key:state.key,pointerId:event.pointerId,original:media.presentation(state.presentation),ids:new Set(),locked:false};collectEraseCandidate(node,state.base||state.presentation);surface.setPointerCapture(event.pointerId);return;}
      if(['pencil','arrow','note','mark'].includes(inkMode)&&(event.target===surface||event.target.classList.contains('scene-elements-layer')||node)){
        if(inkMode==='pencil'&&state.presentation.elements.length>=80){status.textContent='A composição chegou ao limite atual de 80 elementos; nenhum traço foi descartado.';return;}
        event.preventDefault();event.stopPropagation();const rect=drawingRect(),point=pointer(event,rect),item=node?state.presentation.elements.find(candidate=>candidate.id===node.dataset.sceneElement):null;
        inkDrag={key:state.key,pointerId:event.pointerId,mode:inkMode,start:point,points:[point],rect,original:media.presentation(state.presentation),link:anchorFor(item,point),lastClientX:event.clientX,lastClientY:event.clientY};
        if(inkMode==='pencil'){inkDrag.id=inkId('element');inkDrag.value=sketchFromPoints(inkDrag,inkDrag.points);options.preview(inkDrag.value);}
        if(inkMode==='mark')renderAnnotations();surface.setPointerCapture(event.pointerId);return;
      }
      if(event.target.closest('[data-multi-action]'))return;
      if(!node&&!multiHandle){if(event.target===surface||event.target.classList.contains('scene-elements-layer')){event.preventDefault();if(shapeDrawType){const rect=surface.getBoundingClientRect(),start=pointer(event,rect),elementId=id(),original=media.presentation(state.presentation);drag={key:state.key,pointerId:event.pointerId,start,rect,mode:'shape-insert',shapeType:shapeDrawType,elementId,original,value:original};surface.setPointerCapture(event.pointerId);return;}const additive=event.shiftKey||event.ctrlKey||event.metaKey,point={x:event.clientX,y:event.clientY};marquee={key:state.key,pointerId:event.pointerId,start:point,point,initial:[...selectedIds],additive};surface.setPointerCapture(event.pointerId);}return;}
      event.preventDefault(); event.stopPropagation();
      if(node){const id=node.dataset.sceneElement,modifier=event.shiftKey||event.ctrlKey||event.metaKey;if(modifier){const next=new Set(selectedIds);if(next.has(id))next.delete(id);else next.add(id);setSelection(next);render();stageFocusTarget.focus({preventScroll:true});return;}if(!selectedIds.has(id))setSelection([id]);stageFocusTarget.focus({preventScroll:true});}
      const ids=[...selectedIds],base=media.presentation(state.presentation),items=base.elements.filter(item=>ids.includes(item.id));if(!items.length)return;
      const endpoint=event.target.closest('[data-endpoint]')?.dataset.endpoint,singleHandle=event.target.closest('[data-handle]')?.dataset.handle,groupMode=multiHandle?.dataset.multiHandle,mode=endpoint?`endpoint-${endpoint}`:groupMode==='rotate'?'group-rotate':groupMode==='scale'?'group-scale':singleHandle||'move';
      const authoringBase=state.base||state.presentation,movableItems=items.filter(item=>!authoringFlags(authoringBase,item).locked);
      if(mode==='move'){
        if(!movableItems.length){render();status.textContent='Os elementos selecionados estão bloqueados e foram preservados.';return;}
        if(movableItems.length<items.length)status.textContent='Os elementos desbloqueados serão movidos; os bloqueados permanecerão imóveis.';
      }else if(subtreeLocked(authoringBase,ids)){render();status.textContent='A transformação foi cancelada: a seleção inclui elementos bloqueados. Desbloqueie-os pela árvore de Camadas.';return;}
      render();
      const start=mode==='group-rotate'||mode==='group-scale'?{x:event.clientX,y:event.clientY}:pointer(event),rect=surface.getBoundingClientRect();
      const affectedItems=mode==='move'?movableItems:items,affectedIds=affectedItems.map(item=>item.id);
      drag={key:state.key,pointerId:event.pointerId,ids:affectedIds,items:affectedItems,start,mode,value:base,original:base,bounds:boundsFor(affectedIds),rect};
      surface.setPointerCapture(event.pointerId);
    });
    surface.addEventListener('pointermove',event => {
      if(panDrag&&panDrag.pointerId===event.pointerId){panDrag.host.scrollLeft=panDrag.left-(event.clientX-panDrag.x);panDrag.host.scrollTop=panDrag.top-(event.clientY-panDrag.y);return;}
      if(eraseDrag&&eraseDrag.pointerId===event.pointerId){const hits=doc.elementsFromPoint?.(event.clientX,event.clientY)||[doc.elementFromPoint(event.clientX,event.clientY)];collectEraseCandidate(hits,context().base||context().presentation);return;}
      if(annotationDrag&&annotationDrag.pointerId===event.pointerId){const point=pointer(event),dx=point.x-annotationDrag.start.x,dy=point.y-annotationDrag.start.y;if(Math.hypot(dx*annotationDrag.rect.width/100,dy*annotationDrag.rect.height/100)<2)return;const x=Math.max(0,Math.min(100,annotationDrag.position.x+dx)),y=Math.max(0,Math.min(100,annotationDrag.position.y+dy)),preview={...annotationDrag.original,x,y};if(annotationDrag.target){preview.anchor={x:Math.max(-300,Math.min(300,(x-annotationDrag.target.x)/Math.max(1,annotationDrag.target.width)*100)),y:Math.max(-300,Math.min(300,(y-annotationDrag.target.y)/Math.max(1,annotationDrag.target.height)*100))};}annotationDrag.preview=preview;annotationDrag.moved=true;renderAnnotations();return;}
      if(inkDrag&&inkDrag.pointerId===event.pointerId){if(inkDrag.mode==='pencil'){appendPencilSamples(event);return;}const point=pointer(event,inkDrag.rect),last=inkDrag.points.at(-1),distance=Math.hypot((point.x-last.x)*inkDrag.rect.width/100,(point.y-last.y)*inkDrag.rect.height/100);if(distance>=1){if(inkDrag.points.length>=2048){inkDrag.overflow=true;status.textContent='Gesto muito detalhado: limite seguro atingido. Solte para cancelar sem salvar ou desfaça o gesto.';return;}inkDrag.points.push(point);if(inkDrag.mode==='arrow'||inkDrag.mode==='mark')renderAnnotations();}return;}
      if(marquee&&marquee.pointerId===event.pointerId){const point={x:event.clientX,y:event.clientY};marquee.point=point;if(Math.hypot(point.x-marquee.start.x,point.y-marquee.start.y)>=4)paintMarquee(point);return;}
      if(!drag&&pendingInsert){const state=context();if(!state.editable||state.key!==pendingInsert.key){pendingInsert=null;setTool('select');options.preview(state.presentation);render();return;}pointInsertionPreview(pendingInsert,pointer(event,surface.getBoundingClientRect()),state.presentation);return;}
      if (!drag || drag.pointerId !== event.pointerId) return;
      const state=context();if(!state.editable||state.key!==drag.key){drag=null;preview(state.presentation);render();return;}
      if(drag.mode==='point-insert'){if(drag.intent.key!==state.key){pendingInsert=null;drag=null;options.preview(state.presentation);setTool('select');render();return;}pointInsertionPreview(drag.intent,pointer(event,drag.rect),drag.original);return;}
      if(drag.mode==='shape-insert'){const point=pointer(event,drag.rect),distance=Math.hypot((point.x-drag.start.x)*drag.rect.width/100,(point.y-drag.start.y)*drag.rect.height/100);if(distance>=shapeGestureThresholdPixels){drag.value=drawnPrimitive(drag,point);drag.previewVisible=true;preview(drag.value);}else if(drag.previewVisible){drag.value=drag.original;drag.previewVisible=false;preview(drag.original);}return;}
      const point=drag.mode==='group-rotate'||drag.mode==='group-scale'?{x:event.clientX,y:event.clientY}:pointer(event);
      drag.value=applyGroupPreview(drag,point);
      preview(drag.value); mark(); renderAnnotations(drag.value);
    });
    const finish = (event,cancelled = false) => {
      if(panDrag&&event.pointerId===panDrag.pointerId){const current=panDrag;panDrag=null;if(surface.hasPointerCapture(event.pointerId))surface.releasePointerCapture(event.pointerId);current.host.classList.remove('scene-pan-dragging');return;}
      if(eraseDrag&&event.pointerId===eraseDrag.pointerId){const current=eraseDrag;eraseDrag=null;if(surface.hasPointerCapture(event.pointerId))surface.releasePointerCapture(event.pointerId);const latest=context();if(cancelled||latest.key!==current.key||!latest.editable||!current.ids.size){render();if(current.locked&&!current.ids.size)status.textContent='Nenhum traço desbloqueado foi removido.';return;}const value=media.presentation(latest.presentation);value.elements=value.elements.filter(item=>!current.ids.has(item.id));setSelection([...selectedIds].filter(id=>!current.ids.has(id)));if(commit(value,current.key,true))status.textContent=`${current.ids.size} traço${current.ids.size===1?'':'s'} removido${current.ids.size===1?'':'s'} em um gesto. Desfaça para restaurar.`;return;}
      if(annotationDrag&&event.pointerId===annotationDrag.pointerId){const current=annotationDrag;annotationDrag=null;if(surface.hasPointerCapture(event.pointerId))surface.releasePointerCapture(event.pointerId);const latest=context();if(!cancelled&&current.moved&&latest.key===current.key&&latest.editable){const annotations=[...(latest.presentation.annotations||[])],index=annotations.findIndex(item=>item.id===current.id);if(index>=0){annotations[index]=current.preview;writeAnnotation(latest,annotations);status.textContent='Anotação reposicionada. Desfaça para restaurá-la.';return;}}renderAnnotations();return;}
      if(inkDrag&&event.pointerId===inkDrag.pointerId){if(inkDrag.mode==='pencil'&&!cancelled)appendPencilSamples(event);const current=inkDrag;inkDrag=null;if(surface.hasPointerCapture(event.pointerId))surface.releasePointerCapture(event.pointerId);const latest=context();if(cancelled||current.overflow||latest.key!==current.key||!latest.editable){if(current.overflow)status.textContent='Gesto cancelado: a composição foi preservada sem cortes.';options.preview(latest.presentation);render();return;}
        if(current.mode==='pencil'){if(current.points.length<2){options.preview(latest.presentation);render();return;}const value=sketchFromPoints(current,current.points);if(value.elements.length>80){status.textContent='A composição chegou ao limite atual de 80 elementos; o traço foi cancelado sem descartar conteúdo.';options.preview(latest.presentation);render();return;}setSelection([current.id]);commit(value,current.key,true);status.textContent='Esboço registrado como um gesto. Desfaça para removê-lo.';return;}
        const start=current.start,end=current.points.at(-1),annotations=[...(current.original.annotations||[])],color=inkColor.value;
        if(current.mode==='note'){const draft={id:inkId('annotation'),type:'note',x:start.x,y:start.y,width:18,height:8,color,text:'',...current.link};selectedAnnotationId=draft.id;annotationDraft=draft;renderAnnotations();openAnnotationEditor(draft,true);return;}
        else if(current.mode==='mark'){const geometry=markGeometry(start,end,current.rect);if(!geometry){options.preview(latest.presentation);render();status.textContent=`Marcação cancelada: arraste pelo menos ${minimumMarkAxisPixels} px nos dois eixos.`;return;}const target=(current.original.elements||[]).find(item=>item.id===current.link.anchor_element_id),link=anchorFor(target,{x:geometry.x,y:geometry.y});annotations.push({id:inkId('annotation'),type:'mark',...geometry,color,text:'',...link});}
        else{const moved=Math.hypot((end.x-start.x)*current.rect.width/100,(end.y-start.y)*current.rect.height/100);if(moved<3){options.preview(latest.presentation);render();return;}annotations.push({id:inkId('annotation'),type:'arrow',x:start.x,y:start.y,width:end.x-start.x,height:end.y-start.y,color,text:'',...current.link});}
        writeAnnotation(latest,annotations);status.textContent='Anotação autoral salva. Ela não aparece na apresentação ao jogador.';return;}
      if(marquee&&event.pointerId===marquee.pointerId){marquee.point={x:event.clientX,y:event.clientY};if(surface.hasPointerCapture(event.pointerId))surface.releasePointerCapture(event.pointerId);finishMarquee(cancelled);return;}
      if (!drag || event.pointerId !== drag.pointerId) return;
      const current = drag; drag = null;
      if (surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId);
      if(current.mode==='point-insert'){
        const latest=context(),intent=current.intent;
        if(cancelled||latest.key!==current.key||!latest.editable){pendingInsert=null;setTool('select');preview(latest.presentation);render();return;}
        pendingInsert=null;
        const created=intent.nativeId?addNative(intent.nativeId,pointer(event,current.rect)):add(intent.type,intent.asset,pointer(event,current.rect),intent.metadata);
        if(!created){setTool('select');preview(latest.presentation);render();}
        return;
      }
      if(current.mode==='shape-insert'){
        const latest=context();if(cancelled||latest.key!==current.key||!latest.editable){preview(latest.presentation);render();return;}
        const point=pointer(event,current.rect),distance=Math.hypot((point.x-current.start.x)*current.rect.width/100,(point.y-current.start.y)*current.rect.height/100);
        setSelection([current.elementId]);const value=distance>=shapeGestureThresholdPixels?drawnPrimitive(current,point):drawnPrimitive(current,current.start,true);
        if(commit(value,current.key,true))status.textContent='Primitiva inserida e pronta para edição.';else {setSelection([]);preview(latest.presentation);render();}
        return;
      }
      if (cancelled) { preview(context().presentation); render(); }
      else {
        const latest=context();
        const value=latest.key===current.key ? (options.mergeGesture ? options.mergeGesture(current.original,current.value,media.presentation(latest.presentation)) : current.value) : null;
        if(value)commit(value,current.key,true);
        else {status.textContent='A cena mudou durante o gesto. As alterações atuais foram preservadas; refaça a manipulação.';preview(latest.presentation);render();}
      }
    };
    surface.addEventListener('pointerup',event => finish(event));
    surface.addEventListener('pointercancel',event => finish(event,true));
    surface.addEventListener('lostpointercapture',event => finish(event,true));
    surface.addEventListener('pointerleave',()=>{if(pendingInsert&&!drag)options.preview(context().presentation);});
    doc.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(directTextEditor){event.preventDefault();event.stopPropagation();finishDirectTextEdit(true);return;}const active=eraseDrag||annotationDrag||inkDrag||marquee||drag||panDrag;if(active){event.preventDefault();event.stopPropagation();finish({pointerId:active.pointerId},true);return;}if(pendingInsert){event.preventDefault();event.stopPropagation();pendingInsert=null;setTool('select');options.preview(context().presentation);status.textContent='Inserção cancelada; a composição não foi alterada.';}},true);
    surface.addEventListener('keydown',event => {
      if (parallaxPreview.checked) return;
      if(event.key==='Escape'&&(drag||marquee)){event.preventDefault();finish({pointerId:drag?.pointerId??marquee?.pointerId},true);return;}
      const node = event.target.closest('[data-scene-element]'); if (!node || !context().editable) return;
      if (event.key === 'Escape') { setSelection([]); render(); return; }
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      if(selectedIds.size>1){const step=event.shiftKey?5:1,state=context(),base=state.base||state.presentation,ids=[...selectedIds].filter(id=>{const item=(base.elements||[]).find(candidate=>candidate.id===id);return item&&!authoringFlags(base,item).locked;});if(!ids.length){status.textContent='Os elementos selecionados estão bloqueados e foram preservados.';return;}const value=moveSelection(state.presentation,ids,event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0,event.key==='ArrowUp'?-step:event.key==='ArrowDown'?step:0);commit(value,state.key,true);return;}
      setSelection([node.dataset.sceneElement]);const item=getItem(context()),step=event.shiftKey?5:.5;
      change({x:item.x+(event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0),y:item.y+(event.key==='ArrowUp'?-step:event.key==='ArrowDown'?step:0)},true);
    });
    doc.addEventListener('keydown',event=>{
      if(event.key!=='Delete'||parallaxPreview.checked||doc.body.dataset.workArea!=='scene'||currentTool()!=='select'||event.target.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"]'))return;
      if(!(event.target===doc.body||event.target===doc.documentElement||event.target===surface||event.target.closest?.('.scene-viewport,[data-scene-element],[data-annotation-id]')))return;
      const state=context();if(!state.editable)return;
      if(selectedAnnotationId){const value=media.presentation(state.base||state.presentation),annotation=value.annotations.find(item=>item.id===selectedAnnotationId);if(annotation){event.preventDefault();writeAnnotation(state,value.annotations.filter(item=>item.id!==annotation.id));status.textContent='Anotação removida. Desfaça para restaurá-la.';}return;}
      if(!selectedIds.size)return;event.preventDefault();removeSelectedElements();
    },true);
    parallaxHover.addEventListener('change',() => render(false));
    parallaxReduced.addEventListener('change',() => render(false));
    panel.addEventListener('scene-art-needs-change',() => render(true));
    const insertLibraryResourceAt=(resource,point)=>{if(!resource)return false;if(resource.kind==='native')return addNative(resource.id,point);const initialSize=resource.initialSize||null;if(resource.kind==='character')return add('character',null,point,{characterId:resource.character?.id,name:resource.name||'',initialSize});return add('image',resource.asset,point,{representationId:resource.kind==='representation'?resource.id:'',artNeedId:resource.artNeedId||'',name:resource.name||'',initialSize});};
    return {render,setTool,getTool:currentTool,getContextKey:()=>context().key,getInspectorSelection,applyCollectiveProperties,restoreInheritedProperty,renderNativePreview,measureInitialImageSize,cancelPendingInsertion(){if(!pendingInsert)return false;pendingInsert=null;setTool('select');options.preview(context().presentation);status.textContent='Inserção cancelada; a composição não foi alterada.';return true;},hasActiveGesture:()=>Boolean(eraseDrag||annotationDrag||inkDrag||marquee||drag||panDrag),armAssetInsertion(asset,{representationId='',artNeedId='',name='',initialSize=null}={}){return armInsertion('image','image',asset,null,{representationId,artNeedId,name,initialSize});},armCharacterInsertion(character,initialSize=null){if(!character?.id)return false;return armInsertion('character','character',null,'',{characterId:character.id,name:character.name||'',initialSize});},armNativeInsertion(nativeId){return armInsertion(`native:${nativeId}`,'native',null,nativeId);},insertAssetAtCenter(asset,{representationId='',artNeedId='',name='',initialSize=null}={}){return add('image',asset,{x:50,y:50},{representationId,artNeedId,name,initialSize});},insertCharacterAtCenter(character,initialSize=null){if(!character?.id)return false;return add('character',null,{x:50,y:50},{characterId:character.id,name:character.name||'',initialSize});},insertNativeAtCenter(nativeId){return addNative(nativeId,{x:50,y:50});},insertLibraryResourceAtClientPoint(resource,clientX,clientY){return insertLibraryResourceAt(resource,pointer({clientX,clientY},surface.getBoundingClientRect()));},pickProjectImage(){return options.pickAsset?.('image');},clearSelection(){selectedAnnotationId='';selectedGroup='';setSelection([]);render();return true;},requestRepresentationComparison(occurrence,representationId){return showRepresentationComparison(occurrence,null,representationId);},requestCollectiveRepresentationComparison(representationId){return showCollectiveRepresentationComparison(representationId);},selectElement(elementId){const state=context();if(!state.presentation.elements.some(item=>item.id===elementId))return false;selectedAnnotationId='';selectedGroup='';setSelection([elementId]);render();return true;},selectAnnotation(annotationId){const state=context();if(!state.presentation.annotations?.some(item=>item.id===annotationId))return false;selectedAnnotationId=annotationId;selectedGroup='';setSelection([]);render();annotationLayer.querySelector(`[data-annotation-id="${CSS.escape(annotationId)}"]`)?.scrollIntoView?.({block:'nearest',inline:'nearest'});return true;},stopParallaxPreview:() => setParallaxPreview(false)};
  };
  root.HeartspaceSceneComposer = {create,fitInitialImageSize};
})(globalThis);
