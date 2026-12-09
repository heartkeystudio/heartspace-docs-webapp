const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.join(__dirname,'..');
const workspaceSource=fs.readFileSync(path.join(root,'scene-workspace.js'),'utf8');
const composerSource=fs.readFileSync(path.join(root,'scene-composer.js'),'utf8');
const css=fs.readFileSync(path.join(root,'assets/docs/scene-workspace.css'),'utf8');
const context=vm.createContext({});
vm.runInContext(workspaceSource,context,{filename:'scene-workspace.js'});
vm.runInContext(composerSource,context,{filename:'scene-composer.js'});

test('B6.2.4 P05 labels resources by their real semantic category',()=>{
  const label=context.HeartspaceSceneWorkspace.libraryKindLabel;
  for(const [item,expected] of [
    [{kind:'project-asset',id:'img-1'},'Imagem do projeto'],
    [{kind:'representation',id:'rep-1'},'Representação artística'],
    [{kind:'character',id:'character-1'},'Personagem'],
    [{kind:'native',id:'door'},'Objeto genérico'],
    [{kind:'native',id:'portrait-silhouette'},'Silhueta']
  ])assert.equal(label(item),expected);
});

test('B6.2.4 P02 library cards use the same native drawing renderer as the stage',()=>{
  assert.match(workspaceSource,/composer\.renderNativePreview\(item\.id\)/);
  assert.match(composerSource,/const renderNativePreview=nativeId=>nativePreviewSvg\(nativeId\)/);
  assert.match(composerSource,/case'door':rect\(/);
  assert.match(composerSource,/case'portrait-silhouette':circle\(/);
});

test('B6.2.4 P03 keeps the resource collection as the flexible track, not the status label',()=>{
  assert.match(css,/grid-template-rows:auto auto auto auto minmax\(0,1fr\) auto auto/);
  assert.match(css,/\.scene-library-items[^}]*min-height:0[^}]*overflow:auto/);
  assert.match(css,/\.scene-context-library\.is-list \.scene-library-item[^}]*min-height:54px/);
});

test('B6.2.4 insertion tests distinguish resource consultation from the two confirmed insertion actions',()=>{
  assert.ok(workspaceSource.includes("if(card){librarySession.selected[librarySession.category]=card.dataset.libraryId;renderLibrary"));
  assert.ok(workspaceSource.includes("if(event.target.closest('[data-library-place]')){await prepareLibraryInsertion(selectedLibraryItem(),false)"));
  assert.ok(workspaceSource.includes("if(event.target.closest('[data-library-center]')){await prepareLibraryInsertion(selectedLibraryItem(),true)"));
  assert.ok(workspaceSource.includes('if(library.hidden||selectedLibraryItem()?.id!==item.id)return;'));
});

test('B6.2.4 P06 fits initial image bounds to stage proportions',()=>{
  const fit=context.HeartspaceSceneComposer.fitInitialImageSize;
  const wide=fit(400,200,1280,720),portrait=fit(200,400,1280,720),square=fit(300,300,1000,1000);
  assert.ok(Math.abs(wide.width-40)<1e-9);assert.ok(Math.abs(wide.height-40/1.125)<1e-9);
  assert.ok(Math.abs(portrait.height-65)<1e-9);assert.ok(Math.abs(portrait.width-65*.28125)<1e-9);
  assert.deepEqual(JSON.parse(JSON.stringify(square)),{width:40,height:40});
  assert.equal(fit(0,200,1280,720),null);
});

test('B6.2.4 P06 uses identical measured bounds for preview and committed placement',()=>{
  assert.match(composerSource,/pointPlacement\(intent\.type,point,intent\.metadata\)/);
  assert.match(composerSource,/metadata\.initialSize/);
  assert.match(composerSource,/measureInitialImageSize/);
  assert.match(workspaceSource,/const initialSize=await measureLibraryItem\(item\)/);
  assert.ok(workspaceSource.includes('if(library.hidden||selectedLibraryItem()?.id!==item.id)return;'));
  assert.ok(workspaceSource.includes('insertLibraryResourceAtClientPoint?.({...resource,initialSize}'));
});

test('B6.4 opens the same art-need ficha from the selected element without clearing selection',()=>{
  assert.match(composerSource,/<button type="button" data-open-art-need hidden>Abrir ficha completa em Recursos<\/button>/);
  assert.ok(composerSource.indexOf("if(button.matches('[data-open-art-need]'))")<composerSource.indexOf('if(!context().editable)return;'));
  assert.match(workspaceSource,/scene-open-art-need/);
  assert.match(workspaceSource,/const rows=\[\.\.\.artNeeds\.read\('context'\),\.\.\.artNeeds\.read\('project'\)\],item=rows\.find\(value=>value\.id===needId\)/);
  assert.match(workspaceSource,/needScope\.value=item\.shared\?'project':'context';needOccurrences\.value='all';needSearch\.value='';selectedNeedKey=item\.key/);
  assert.doesNotMatch(workspaceSource,/scene-open-art-need[^]*?clearSelection\(/);
});

test('B6.4 distinguishes available and incorporated representations and scopes PLACEHOLDER to provisional items',()=>{
  assert.match(composerSource,/Representação incorporada nesta ocorrência/);
  assert.match(composerSource,/· disponível/);
  assert.match(composerSource,/hasAppliedRepresentation=Boolean\(item\?\.visual_representation_id\|\|item\?\.visual_representation\?\.id/);
  assert.match(composerSource,/if\(item\?\.art_need_id&&!hasAppliedRepresentation\)node\.dataset\.authoringPlaceholder='true';else delete node\.dataset\.authoringPlaceholder/);
  assert.match(workspaceSource,/Incorporada nesta ocorrência\./);
  assert.match(workspaceSource,/Disponível; ainda não incorporada\./);
});

test('B6.4 exposes secondary ficha operations progressively with keyboard-visible focus',()=>{
  assert.match(workspaceSource,/className='scene-art-section'/);
  assert.match(workspaceSource,/className='scene-art-representation-more'/);
  assert.match(workspaceSource,/Aplicar ou associar por ocorrência/);
  assert.match(workspaceSource,/Associar ocorrência a esta necessidade/);
  assert.match(workspaceSource,/Ação destrutiva/);
  assert.match(css,/\.scene-art-section > summary:focus-visible/);
  assert.match(css,/\.scene-art-need-thumbnail/);
});

test('B6.5 labels individual and collective replacement as distinct operations',()=>{
  assert.match(workspaceSource,/Comparar e substituir esta ocorrência…/);
  assert.match(workspaceSource,/Comparar e substituir várias ocorrências…/);
  assert.match(composerSource,/Comparação coletiva de representação/);
  assert.match(composerSource,/Comparar representação/);
});

test('B6.5 P01 keeps the collective comparison compact, legible and free of nested list scrolling',()=>{
  assert.match(composerSource,/maxWidth:'min\(940px, calc\(100vw - 32px\)\)'/);
  assert.match(composerSource,/maxHeight:'min\(88dvh, 860px\)',overflowY:'auto'/);
  assert.match(composerSource,/grid-column:1;grid-row:2/);
  assert.match(composerSource,/grid-column:2;grid-row:2/);
  assert.match(composerSource,/max-height:none;overflow:visible/);
  assert.match(composerSource,/position:sticky;top:0/);
  assert.match(composerSource,/data-collective-summary\]\{position:sticky;top:0;z-index:2;margin:0;padding:7px 9px;border:0;border-bottom/);
  assert.match(composerSource,/Todas as ocorrências estão bloqueadas\. Desbloqueie uma ocorrência para consultar sua prévia\./);
});

test('B6.4 P01 uses project-level reversible art-need operations for v7+ documents',()=>{
  const start=composerSource.indexOf("if(field.matches('[data-placeholder-toggle]'))");
  const end=composerSource.indexOf("if(field.matches('[data-placeholder-link]'))",start);
  const toggleHandler=composerSource.slice(start,end),modernBranch=toggleHandler.slice(0,toggleHandler.indexOf('const value=media.presentation(state.presentation)'));
  assert.match(toggleHandler,/if\(state\.schemaVersion>=7\)/);
  assert.match(modernBranch,/options\.artNeedCreateForOccurrence\?\.\(occurrence\)/);
  assert.match(modernBranch,/options\.artNeedLink\?\.\(occurrence,\{shared:true,id:needId,documentId:state\.documentId,sequenceId:state\.sequenceId\},''\)/);
  assert.doesNotMatch(modernBranch,/value\.art_needs_version=1/);
  assert.match(composerSource,/placeholderToggle\.checked=Boolean\(activeNeedId\)/);
});
