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
