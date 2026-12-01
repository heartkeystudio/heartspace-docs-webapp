const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const vm = require('node:vm');
const {scriptBlocks} = require('./player-dom.cjs');
const fixtures = require('./fixtures/stage0.js');

class TestFileReader { readAsDataURL(blob) { blob.arrayBuffer().then(buffer => { this.result=`data:${blob.type};base64,${Buffer.from(buffer).toString('base64')}`; this.onload?.(); }, () => this.onerror?.()); } }
const shared={atob,btoa,Uint8Array,Uint32Array,TextEncoder,TextDecoder,DataView,Blob,File,FileReader:TestFileReader,crypto:crypto.webcrypto,URL,console,structuredClone};
const context=vm.createContext({...shared});
for(const file of ['authoring-project.js','authoring-history-patch.js','narrative-runtime.js','narrative-media.js','narrative-html.js','narrative-package.js','project-files.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context,{filename:file});
context.HeartspaceImageOptimizer={validateOriginal:async blob=>({mime:blob.type,width:1,height:1})};
const authoring=context.HeartspaceDocsAuthoring,media=context.HeartspaceNarrativeMedia,clone=value=>JSON.parse(JSON.stringify(value));
const image={name:'mesma-foto.png',mime:'image/png',data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='};
function v9Source(){
  const source=clone(fixtures.legacy());source.schema_version=9;source.project_art_needs_version=1;source.project_art_note_references_version=1;source.project_visual_representations_version=1;
  source.art_needs=[{id:'need-door',name:'Porta',category:'object',description:'',annotation_refs:[]}];
  const presentation={authoring_controls_version:1,art_needs_version:1,visual_representations_version:1,elements:[
    {id:'door-a',name:'Porta A',type:'native',native_id:'door',art_need_id:'need-door',x:24,y:31,width:25,height:42,scale:1.3,rotation:11,anchor_x:25,anchor_y:80,locked:false,choice_block_id:'open',choice_option_id:'yes',visual_representation:{id:'rep-a',kind:'image',asset:clone(image),origin:{id:'native-a',kind:'native',native_id:'door'}}},
    {id:'door-b',name:'Porta B',type:'native',native_id:'door',art_need_id:'need-door',x:65,y:34,width:20,height:36,scale:.9,rotation:-4,anchor_x:70,anchor_y:40,visual_representation:{id:'rep-b',kind:'image',asset:clone(image),origin:{id:'native-b',kind:'native',native_id:'door'}}},
    {id:'region',name:'Abrir',type:'hotspot',choice_block_id:'open',choice_option_id:'yes',x:28,y:44,width:10,height:10}
  ],cues:[{block_id:'detail',set:[{id:'door-a',x:37,width:29,rotation:19}]}]};
  source.documents[0].narrative.sequences=[{id:'room',title:'Sala',presentation},{id:'ending',title:'Final',presentation:{elements:[],cues:[]}}];
  return authoring.validate(source);
}
const fakeDocument={querySelectorAll:()=>[],createElement:()=>({content:{querySelectorAll:()=>[]},set innerHTML(value){this._html=value;},get innerHTML(){return this._html||'';}})};

test('B5.2: v9 opens unchanged and explicit conversion preserves separate identities and occurrence data',()=>{
  const source=v9Source(),snapshot=JSON.stringify(source),state=authoring.toEditor(source);assert.equal(state.authoringSchemaVersion,9);assert.equal(JSON.stringify(source),snapshot);
  assert.equal(authoring.fromEditor(state).schema_version,9,'opening or reading alone must not evolve the file');
  const converted=authoring.promoteVisualRepresentations(source);assert.equal(converted.schema_version,10);assert.equal(converted.art_representations.length,2);
  assert.notEqual(converted.art_representations[0].id,converted.art_representations[1].id,'same image bytes do not merge distinct identities');
  assert.equal(converted.art_representations[0].asset.data,converted.art_representations[1].asset.data);
  const a=converted.documents[0].narrative.sequences[0].presentation.elements.find(item=>item.id==='door-a');
  assert.equal(a.visual_representation_id,'rep-a');assert.equal(a.art_need_id,'need-door');assert.equal(a.choice_option_id,'yes');
  assert.deepEqual(['x','y','width','height','scale','rotation','anchor_x','anchor_y'].map(key=>a[key]),[24,31,25,42,1.3,11,25,80]);
  assert.equal(converted.documents[0].narrative.sequences[0].presentation.cues[0].set[0].width,29);
  assert.equal(authoring.validate(converted).schema_version,10);
});

test('B5.2: unsupported future formats are rejected without changing the source',()=>{
  const source=authoring.promoteVisualRepresentations(v9Source()),before=JSON.stringify(source);source.schema_version=11;
  assert.throws(()=>authoring.validate(source),/versão autoral incompatível/);
  assert.equal(JSON.stringify(source),JSON.stringify({...JSON.parse(before),schema_version:11}),'the incompatible reader only rejects; the source stays intact');
});

test('B5.2: physical .hdocs round-trip preserves used and unused representation identities and their images',async()=>{
  const source=authoring.promoteVisualRepresentations(v9Source());
  source.art_representations.push({id:'rep-unused',art_need_id:'need-door',name:'Arte disponível',description:'Ainda não aplicada',asset:clone(image),origin:null});
  authoring.validate(source);
  const blob=await context.HeartspaceDocsProjectFiles.build(source,{document:fakeDocument,resolveImage:async()=>null});
  const temporary=path.join(os.tmpdir(),`heartspace-b52-${process.pid}-${Date.now()}.hdocs`);
  try{
    const physical=JSON.parse(await blob.text());assert.equal(physical.source.schema_version,10);
    assert.ok(physical.source.art_representations.every(rep=>rep.asset.projectAsset));
    fs.writeFileSync(temporary,Buffer.from(JSON.stringify(physical)));
    const reopened=await context.HeartspaceDocsProjectFiles.read(new Blob([fs.readFileSync(temporary)],{type:'application/json'}),{document:fakeDocument});
    const editor=authoring.toEditor(reopened.source),round=authoring.fromEditor(editor);assert.equal(round.schema_version,10);
    assert.equal(round.art_representations.length,3);assert.equal(round.art_representations.find(rep=>rep.id==='rep-unused').asset.data,image.data);
    const presentation=round.documents[0].narrative.sequences[0].presentation;
    const a=presentation.elements.find(item=>item.id==='door-a');assert.equal(a.visual_representation_id,'rep-a');
    const editorOccurrence=editor.documents[0].narrativeSequences[0].presentation.elements.find(item=>item.id==='door-a');
    assert.equal(editorOccurrence.visual_representation.asset.data,image.data);
    const renderedNative=media.element(editorOccurrence);
    assert.equal(renderedNative.visual_representation.id,'rep-a','native occurrences must retain the catalog image projection for the scene renderer');
    assert.equal(renderedNative.visual_representation.asset.data,image.data);
    assert.equal(presentation.elements.find(item=>item.id==='door-b').visual_representation_id,'rep-b');
    assert.equal(presentation.cues[0].set[0].width,29);
    const recovered=authoring.fromEditor(authoring.readCache(authoring.cacheFromEditor(editor)));
    assert.equal(recovered.schema_version,10);assert.equal(recovered.art_representations.find(rep=>rep.id==='rep-unused').asset.data,image.data);
    assert.equal(recovered.documents[0].narrative.sequences[0].presentation.elements[0].visual_representation_id,'rep-a');
  } finally { fs.rmSync(temporary,{force:true}); }
});

test('B5.2: an imported v10 image without a provisional origin remains renderable when applied to a native placeholder',()=>{
  const source=authoring.promoteVisualRepresentations(v9Source()),door=source.documents[0].narrative.sequences[0].presentation.elements.find(item=>item.id==='door-a');
  const imported={id:'rep-imported',art_need_id:'need-door',name:'Porta ilustrada',description:'',asset:clone(image),origin:null};source.art_representations.push(imported);
  door.visual_representation_id=imported.id;door.visual_representation_origin={kind:'native',native_id:'door',name:'Porta provisória'};
  const state=authoring.toEditor(authoring.validate(source)),projected=state.documents[0].narrativeSequences[0].presentation.elements.find(item=>item.id==='door-a');
  assert.equal(projected.visual_representation.id,imported.id);
  const renderable=media.element(projected);
  assert.equal(renderable.visual_representation.id,imported.id);
  assert.equal(renderable.visual_representation.asset.data,image.data);
  assert.equal(renderable.visual_representation_origin.native_id,'door');
});

test('B5.2: saving an applied image with an occurrence origin does not require the representation catalog to have an origin',()=>{
  const source=authoring.promoteVisualRepresentations(v9Source()),door=source.documents[0].narrative.sequences[0].presentation.elements.find(item=>item.id==='door-a');
  const representation=source.art_representations.find(item=>item.id==='rep-a');representation.origin=null;
  door.visual_representation_origin={kind:'native',native_id:'door',name:'Porta provisória'};
  const state=authoring.toEditor(authoring.validate(source)),projected=state.documents[0].narrativeSequences[0].presentation.elements.find(item=>item.id==='door-a');
  delete projected.visual_representation.origin;
  const saved=authoring.cacheFromEditor(state).source,savedDoor=saved.documents[0].narrative.sequences[0].presentation.elements.find(item=>item.id==='door-a');
  assert.equal(saved.schema_version,10);assert.equal(saved.art_representations.find(item=>item.id==='rep-a').origin,null);
  assert.equal(savedDoor.visual_representation_id,'rep-a');assert.equal(JSON.stringify(savedDoor.visual_representation_origin),JSON.stringify({kind:'native',native_id:'door',name:'Porta provisória'}));
});

test('B5.2: .hdocs reopens a native occurrence using an image representation whose catalog origin is absent',async()=>{
  const source=authoring.promoteVisualRepresentations(v9Source()),door=source.documents[0].narrative.sequences[0].presentation.elements.find(item=>item.id==='door-a');
  source.art_representations.push({id:'rep-new',art_need_id:'need-door',name:'Porta ilustrada',description:'',asset:clone(image),origin:null});
  door.visual_representation_id='rep-new';door.visual_representation_origin={kind:'native',native_id:'door',name:'Porta provisória'};
  const blob=await context.HeartspaceDocsProjectFiles.build(authoring.validate(source),{document:fakeDocument,resolveImage:async()=>null});
  const reopened=await context.HeartspaceDocsProjectFiles.read(new Blob([await blob.arrayBuffer()],{type:'application/json'}),{document:fakeDocument});
  const round=authoring.fromEditor(authoring.toEditor(reopened.source)),savedDoor=round.documents[0].narrative.sequences[0].presentation.elements.find(item=>item.id==='door-a');
  assert.equal(savedDoor.visual_representation_id,'rep-new');assert.equal(JSON.stringify(savedDoor.visual_representation_origin),JSON.stringify({kind:'native',native_id:'door',name:'Porta provisória'}));
  assert.equal(round.art_representations.find(item=>item.id==='rep-new').origin,null);
  assert.equal(round.art_representations.find(item=>item.id==='rep-new').asset.data,image.data);
});

test('B5.2: framing modes and resized bounds roundtrip without changing occurrence identity or interactive regions',()=>{
  const modes=['contain','cover','resize'];
  for(const fit of modes){
    const source=authoring.promoteVisualRepresentations(v9Source()),presentation=source.documents[0].narrative.sequences[0].presentation;
    const door=presentation.elements.find(item=>item.id==='door-a'),region=clone(presentation.elements.find(item=>item.id==='region'));
    door.fit=fit;
    if(fit==='resize'){
      door.x=18.4375;door.width=47.25;door.fit='contain';
    }
    const saved=authoring.fromEditor(authoring.toEditor(source)),savedPresentation=saved.documents[0].narrative.sequences[0].presentation,savedDoor=savedPresentation.elements.find(item=>item.id==='door-a');
    assert.equal(savedDoor.id,'door-a');assert.equal(savedDoor.visual_representation_id,'rep-a');
    assert.deepEqual(['x','y','width','height','scale','rotation','anchor_x','anchor_y'].map(key=>savedDoor[key]),['x','y','width','height','scale','rotation','anchor_x','anchor_y'].map(key=>door[key]));
    assert.equal(JSON.stringify(savedPresentation.elements.find(item=>item.id==='region')),JSON.stringify(region),'interactive region and narrative links remain unchanged');
    if(fit!=='resize')assert.equal(savedDoor.fit,fit,'contain and cover remain image fitting modes without changing the element box');
    else assert.equal(savedDoor.fit,'contain','resize preserves natural proportions inside the intentionally resized element bounds');
  }
});

test('B5.2: export resolves only used art and removes authoring identities and descriptions',()=>{
  const source=authoring.promoteVisualRepresentations(v9Source());source.resources.sceneSettings={viewport:{aspect:'16:9',width:1280,height:720}};
  const story=fixtures.story(source);
  story.art_representations=[...clone(source.art_representations),{id:'rep-private-unused',art_need_id:'need-door',name:'Plano privado',description:'Nota de produção não pública',asset:clone(image),origin:null}];
  story.art_needs=clone(source.art_needs);story.project_visual_representations_version=1;story.project_art_representations_version=1;
  const packed=context.HeartspaceNarrativePackage.buildPackage(story),presentation=packed.story.sequences[0].presentation,door=presentation.elements.find(item=>item.id==='door-a');
  assert.equal(door.type,'image');assert.equal(door.asset.src,'assets/image-001.png');
  assert.equal(Object.hasOwn(packed.story,'art_representations'),false);assert.equal(Object.hasOwn(door,'visual_representation_id'),false);assert.equal(Object.hasOwn(door,'art_need_id'),false);
  assert.equal(JSON.stringify(packed.story).includes('Nota de produção não pública'),false);assert.equal(JSON.stringify(packed.story).includes('rep-private-unused'),false);
  assert.equal(presentation.elements.find(item=>item.id==='door-b').type,'image');
  const html=context.HeartspaceNarrativeHtml.buildHtml(story),data=JSON.parse(scriptBlocks(html).find(script=>/id="story-data"/.test(script.attributes)).source),htmlJson=JSON.stringify(data);
  assert.equal(htmlJson.includes('rep-private-unused'),false);assert.equal(htmlJson.includes('Nota de produção não pública'),false);
  assert.equal(data.sequences[0].presentation.elements.find(item=>item.id==='door-a').type,'image');
});

test('B5.2: schema v10 rejects missing representation catalog and dangling occurrence references',()=>{
  const source=authoring.promoteVisualRepresentations(v9Source()),missing=clone(source);delete missing.art_representations;
  assert.throws(()=>authoring.validate(missing),/registro de representações artísticas inválido/);
  const dangling=clone(source);dangling.documents[0].narrative.sequences[0].presentation.elements[0].visual_representation_id='rep-missing';
  assert.throws(()=>authoring.validate(dangling),/representação artística inexistente/);
});

test('B5.2: editor changes and serialization keep v10 after its last representation is removed',()=>{
  const source=authoring.promoteVisualRepresentations(v9Source()),state=authoring.toEditor(source);
  state.artRepresentations=[];
  for(const document of state.documents)for(const sequence of document.narrativeSequences)for(const item of [...(sequence.presentation.elements||[]),...(sequence.presentation.cues||[]).flatMap(cue=>cue.set||[])]){delete item.visual_representation_id;delete item.visual_representation;}
  const saved=authoring.fromEditor(state);assert.equal(saved.schema_version,10);assert.equal(saved.art_representations.length,0);
});

test('B5.2 P04: the comparison blocks an invalid resize and re-enables confirmation for a valid fit',()=>{
  const source=fs.readFileSync(path.join(__dirname,'..','scene-composer.js'),'utf8'),start=source.indexOf('    const representationAspectRatio='),end=source.indexOf("    replacementDialog.querySelector('[data-representation-fit]').addEventListener('change'",start);
  assert.ok(start>=0&&end>start,'Resize validation extraction anchor changed');
  const context=vm.createContext({});
  const result=vm.runInContext(`(()=>{const fit={value:'resize'},candidate={naturalWidth:1000,naturalHeight:1},error={textContent:'',hidden:true},confirm={dataset:{},disabled:false},replacementPending={target:{height:42}},options={representationViewport:()=>({width:1280,height:720})},replacementDialog={querySelector(selector){return ({'[data-representation-fit]':fit,'[data-proposed-representation]':candidate,'[data-representation-fit-error]':error,'[data-representation-confirm]':confirm})[selector];}};${source.slice(start,end)};return {fit,candidate,error,confirm,validateReplacementFit};})()`,context);
  assert.equal(result.validateReplacementFit(),false);assert.equal(result.confirm.disabled,true);assert.equal(result.error.hidden,false);assert.match(result.error.textContent,/área permitida/);
  result.fit.value='contain';assert.equal(result.validateReplacementFit(),true);assert.equal(result.confirm.disabled,false);assert.equal(result.error.hidden,true);
  result.fit.value='resize';result.candidate.naturalWidth=2;result.candidate.naturalHeight=1;assert.equal(result.validateReplacementFit(),true);assert.equal(result.confirm.disabled,false);
});

test('B5.2 P05: the document-history snapshots undo and redo one replacement without reverting unrelated edits',()=>{
  const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),start=html.indexOf('      const captureArtNeedState='),end=html.indexOf('      const settleArtNeedWrite=',start);
  assert.ok(start>=0&&end>start,'Art history snapshot extraction anchor changed');
  const history=vm.runInContext(`(()=>{const cloneAuthoringValue=value=>HeartspaceDocsHistoryPatch.clone(value);${html.slice(start,end)};return {captureArtNeedState,replaceArtNeedState,artNeedStateEqual};})()`,context);
  let beforeSource=authoring.promoteVisualRepresentations(v9Source());const occurrence={documentId:beforeSource.documents[0].id,sequenceId:'room',elementId:'door-a'},targets=[occurrence];
  const before=history.captureArtNeedState(beforeSource,targets),next=clone(beforeSource),replacement={id:'replacement-test',art_need_id:'need-door',name:'Porta revista',description:'',asset:clone(image),origin:null};next.art_representations.push(replacement);
  const door=next.documents[0].narrative.sequences.find(item=>item.id==='room').presentation.elements.find(item=>item.id==='door-a');door.visual_representation_id=replacement.id;door.visual_representation_origin={kind:'native',native_id:'door',name:'Porta A'};door.width=31;door.x=28;
  const region=next.documents[0].narrative.sequences.find(item=>item.id==='room').presentation.elements.find(item=>item.id==='region');region.x=37;
  const after=history.captureArtNeedState(authoring.validate(next),targets);
  const undone=history.replaceArtNeedState(next,before),undoneDoor=undone.documents[0].narrative.sequences.find(item=>item.id==='room').presentation.elements.find(item=>item.id==='door-a');
  assert.equal(undone.schema_version,10,'Undo da operação não deve rebaixar o formato');assert.equal(undone.art_representations.some(item=>item.id==='replacement-test'),false);assert.equal(undoneDoor.visual_representation_id,'rep-a');assert.equal(undoneDoor.width,25);assert.equal(undoneDoor.x,24);assert.equal(undone.documents[0].narrative.sequences.find(item=>item.id==='room').presentation.elements.find(item=>item.id==='region').x,37,'Undo não deve reverter edição não relacionada');
  const redone=history.replaceArtNeedState(undone,after),redoneDoor=redone.documents[0].narrative.sequences.find(item=>item.id==='room').presentation.elements.find(item=>item.id==='door-a');
  assert.equal(redone.art_representations.find(item=>item.id==='replacement-test').name,'Porta revista');assert.equal(redoneDoor.visual_representation_id,'replacement-test');assert.equal(redoneDoor.visual_representation_origin.native_id,'door');assert.equal(redoneDoor.width,31);assert.equal(redoneDoor.x,28);assert.equal(redone.documents[0].narrative.sequences.find(item=>item.id==='room').presentation.elements.find(item=>item.id==='region').x,37);
});

test('B5.2 P05: the asynchronous history action serializes toolbar Undo/Redo and moves one entry after persistence',async()=>{
  const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),start=html.indexOf('      let artNeedHistoryBusy=false;'),end=html.indexOf('      HeartspaceSceneWorkspace.create',start);
  assert.ok(start>=0&&end>start,'Art history action extraction anchor changed');
  const mounted=vm.runInContext(`(()=>{const mutation={kind:'art-need'},narrativeMutationHistory=[mutation],narrativeMutationRedo=[],buttons=[{dataset:{},disabled:false},{dataset:{},disabled:false}];let applied=[];const document={querySelector:()=>({dispatchEvent(){}}),querySelectorAll:()=>buttons},CustomEvent=function(){},statusMessage=()=>{},applyArtNeedHistory=async(entry,redo)=>{await Promise.resolve();applied.push(redo?'redo':'undo');return true;};${html.slice(start,end)};return {undo:()=>moveArtNeedHistory(mutation,false),redo:()=>moveArtNeedHistory(mutation,true),history:narrativeMutationHistory,redoStack:narrativeMutationRedo,buttons,applied:()=>applied};})()`,context);
  const undo=mounted.undo();assert.equal(mounted.buttons.every(button=>button.disabled),true,'Controls devem aguardar a gravação antes de aceitar outro comando');assert.equal(await undo,true);assert.equal(mounted.history.length,0);assert.equal(mounted.redoStack.length,1);assert.equal(mounted.buttons.every(button=>button.disabled),false);
  assert.equal(await mounted.redo(),true);assert.equal(mounted.history.length,1);assert.equal(mounted.redoStack.length,0);assert.equal(JSON.stringify(mounted.applied()),JSON.stringify(['undo','redo']));
});

test('B5.2 P05: geometry-aware history validation passes an unprojected source baseline to persistence',async()=>{
  const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  const start=html.indexOf('const applyArtNeedHistory=async('),end=html.indexOf('      let artNeedHistoryBusy=',start);
  assert.ok(start>=0&&end>start,'Art history action extraction anchor changed');
  const harness=vm.runInContext(`(()=>{const mutation={stateAfter:'full',stateBefore:'before',geometryTargets:[{id:'door'}]},narrativeMutationHistory=[mutation],narrativeMutationRedo=[],activeDocumentId='doc',cache={source:{snapshot:'current'}};let persisted=null;const syncNarrativeHistoryContext=()=> 'context',desktopBlocked=false,authoringStorageError='',currentProjectId='',canEditProject=()=>true,settleArtNeedWrite=async()=>{},authoringCache=()=>cache,captureArtNeedState=(source,targets=[])=>targets.length?'full':'base',artNeedStateEqual=(a,b)=>a===b,replaceArtNeedState=(source,state)=>({snapshot:state}),persistArtNeedSource=async(next,expected,draft,options)=>{persisted={next,expected,options};},statusMessage=()=>{};${html.slice(start,end)};return {apply:()=>applyArtNeedHistory(mutation,false),persisted:()=>persisted};})()`,context);
  assert.equal(await harness.apply(),true);
  assert.equal(harness.persisted().expected,'base','Persistence guard must compare snapshots at the same unprojected scope');
  assert.equal(harness.persisted().next.snapshot,'before','Undo must target the previous full representation state');
  assert.equal(harness.persisted().options.settled,true);
});

test('B5.2 P05: import persists the available image without consuming the composition history',async()=>{
  const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),start=html.indexOf('      const commitArtRepresentationChange=async('),end=html.indexOf('      const addArtRepresentation=',start);
  assert.ok(start>=0&&end>start,'Representation transaction extraction anchor changed');
  const events=[],owner={documentId:'initiating-document',session:{generation:9}},expected='before',next={snapshot:'intended'},targets=[];
  const transaction=vm.runInContext(`(()=>{let current={snapshot:${JSON.stringify(expected)}};const settleArtNeedWrite=async()=>events.push('settle'),captureArtNeedState=source=>source.snapshot,artNeedStateEqual=(a,b)=>JSON.stringify(a)===JSON.stringify(b),HeartspaceDocsAuthoring={validate:value=>value},authoringCache=()=>({source:current}),captureNarrativeHistoryOwner=()=>{events.push('capture-owner');return owner;},persistArtNeedSource=async(value,baseline,draft,options)=>{events.push(['persist',options?.settled===true]);current={snapshot:'canonical-after-restore'};},rememberArtNeedHistory=(before,after,geometry,receivedOwner)=>{events.push(['append-history',before,after,receivedOwner===owner]);},cloneAuthoringValue=value=>value;${html.slice(start,end)};return {commitArtRepresentationChange,setCurrent:value=>current=value,historyEvents:events};})()`,vm.createContext({events,owner}));
  assert.equal(await transaction.commitArtRepresentationChange(expected,next,{imported:true},{targets,historyBefore:expected,recordHistory:false}),true);
  assert.equal(JSON.stringify(events),JSON.stringify(['settle',['persist',true]]),'library import must persist once without appending a history entry');
  events.length=0;transaction.setCurrent({snapshot:'before'});
  assert.equal(await transaction.commitArtRepresentationChange(expected,next,{apply:true},{targets,historyBefore:expected}),true);
  assert.equal(JSON.stringify(events),JSON.stringify(['settle','capture-owner',['persist',true],['append-history','before','canonical-after-restore',true]]),'reversible operation must record the exact source restored after a single settled persistence pass');
});
