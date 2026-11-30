const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const vm = require('node:vm');
const {mountExportedHtml,scriptBlocks} = require('./player-dom.cjs');
const fixtures = require('./fixtures/stage0.js');
class TestFileReader{readAsDataURL(blob){blob.arrayBuffer().then(buffer=>{this.result=`data:${blob.type};base64,${Buffer.from(buffer).toString('base64')}`;this.onload?.();},()=>this.onerror?.());}}
const context = vm.createContext({atob,btoa,Uint8Array,Uint32Array,TextEncoder,TextDecoder,DataView,Blob,File,FileReader:TestFileReader,crypto:crypto.webcrypto,URL,console});
for (const file of ['authoring-project.js','narrative-runtime.js','narrative-media.js','narrative-html.js','narrative-package.js','project-files.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context,{filename:file});
context.HeartspaceImageOptimizer={validateOriginal:async blob=>({mime:blob.type,width:1,height:1})};
const authoring=context.HeartspaceDocsAuthoring,media=context.HeartspaceNarrativeMedia;
const clone=value=>JSON.parse(JSON.stringify(value));
const image={name:'porta-definitiva.png',mime:'image/png',data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='};
function v8Source(){
  const source=fixtures.legacy();source.schema_version=8;source.project_art_needs_version=1;source.project_art_note_references_version=1;
  source.art_needs=[{id:'need-door',name:'Porta antiga',category:'object',description:'Porta de madeira',annotation_refs:[]}];
  source.resources.sceneSettings={viewport:{aspect:'16:9',width:1280,height:720}};
  source.documents[0].narrative.sequences[0].presentation={authoring_controls_version:1,art_needs_version:1,elements:[{id:'door-occurrence',name:'Porta',type:'native',native_id:'door',art_need_id:'need-door',choice_block_id:'choose',choice_option_id:'open',x:31,y:42,width:20,height:30,scale:1.3,rotation:25,anchor_x:17,anchor_y:82,parallax_x:3,locked:true,authoring_visible:false}]};
  return source;
}
const extracted=html=>JSON.parse(scriptBlocks(html).find(script=>/id="story-data"/.test(script.attributes)).source);

test('B5 schema v9 is opt-in and round-trips the separate representation identity and provisional origin',()=>{
  const source=v8Source(),before=JSON.stringify(source),state=authoring.toEditor(source);
  assert.equal(JSON.stringify(source),before);
  assert.equal(state.authoringSchemaVersion,8);
  const unchanged=authoring.fromEditor(state);assert.equal(unchanged.schema_version,8);
  const p=media.presentation(state.documents[0].narrativeSequences[0].presentation),original=p.elements[0];
  p.visual_representations_version=1;
  p.elements[0]=media.element({...original,fit:'contain',visual_representation:{id:'rep-image-1',kind:'image',asset:image,origin:{id:'rep-native-1',kind:'native',native_id:'door'}}});
  state.documents[0].narrativeSequences[0].presentation=p;state.authoringSchemaVersion=9;
  const saved=authoring.fromEditor(state);
  assert.equal(saved.schema_version,9);assert.equal(saved.project_visual_representations_version,1);
  const roundTrip=authoring.fromEditor(authoring.toEditor(saved)),savedItem=roundTrip.documents[0].narrative.sequences[0].presentation.elements[0];
  assert.equal(savedItem.visual_representation.id,'rep-image-1');assert.equal(savedItem.visual_representation.origin.native_id,'door');
  assert.equal(savedItem.asset,null);assert.equal(savedItem.id,'door-occurrence');assert.equal(savedItem.art_need_id,'need-door');
  assert.equal(savedItem.choice_block_id,'choose');assert.equal(savedItem.choice_option_id,'open');
  for(const key of ['x','y','width','height','scale','rotation','anchor_x','anchor_y','parallax_x','locked','authoring_visible'])assert.equal(savedItem[key],original[key],`occurrence property ${key} changed`);
  assert.equal(roundTrip.documents[0].narrative.sequences[0].presentation.elements[0].visual_representation.asset.data,image.data);
  const recovered=authoring.readCache(authoring.cacheFromEditor(authoring.toEditor(roundTrip)));
  assert.equal(recovered.documents[0].narrativeSequences[0].presentation.elements[0].visual_representation.id,'rep-image-1');
  assert.equal(recovered.documents[0].narrativeSequences[0].presentation.elements[0].visual_representation.asset.data,image.data);
  recovered.documents[0].narrativeSequences[0].presentation.elements[0].visual_representation=undefined;
  assert.equal(authoring.fromEditor(recovered).schema_version,9,'removing the last B5 representation downgraded the authoring format');
});

test('B5 refuses v9 data without its explicit marker and prior schema readers reject v9',()=>{
  const source=v8Source(),state=authoring.toEditor(source),p=media.presentation(state.documents[0].narrativeSequences[0].presentation);
  p.elements[0]=media.element({...p.elements[0],visual_representation:{id:'rep-image-1',kind:'image',asset:image,origin:{id:'rep-native-1',kind:'native',native_id:'door'}}});
  state.documents[0].narrativeSequences[0].presentation=p;state.authoringSchemaVersion=8;
  assert.throws(()=>authoring.fromEditor(state),/marcador de versão/);
  p.visual_representations_version=1;const valid=authoring.fromEditor({...state,authoringSchemaVersion:9});
  assert.throws(()=>{const old=clone(valid);old.schema_version=8;delete old.project_visual_representations_version;authoring.validate(old);},/versão autoral 9/);
});

test('B5 visual representation changes are carried by scene patches and resolved without changing the occurrence ID',()=>{
  const source=v8Source(),p=source.documents[0].narrative.sequences[0].presentation,base=media.presentation(p),next=media.presentation(base);
  next.visual_representations_version=1;
  next.elements[0]=media.element({...next.elements[0],visual_representation:{id:'rep-image-1',kind:'image',asset:image,origin:{id:'rep-native-1',kind:'native',native_id:'door'}}});
  const patch=media.sceneDiff(base,next);
  assert.equal(patch.set.length,1);assert.equal(patch.set[0].id,'door-occurrence');assert.equal(patch.set[0].visual_representation.id,'rep-image-1');
  const resolved=media.resolveScene({...base,cues:[{...patch,block_id:'b'}]},[{id:'b'}],0);
  assert.equal(resolved.elements[0].id,'door-occurrence');assert.equal(resolved.elements[0].visual_representation.asset.data,image.data);
});

test('B5 export uses the embedded image and omits authoring-only identity and need metadata',()=>{
  const source=authoring.fromEditor(authoring.toEditor(v8Source())),p=source.documents[0].narrative.sequences[0].presentation;
  p.visual_representations_version=1;p.elements[0]=media.element({...p.elements[0],visual_representation:{id:'rep-image-private',kind:'image',asset:image,origin:{id:'rep-origin-private',kind:'native',native_id:'door'}}});
  source.schema_version=9;source.project_visual_representations_version=1;source.documents[0].narrative.sequences[0].presentation=p;
  authoring.validate(source);
  const story=fixtures.story(source);story.art_needs=clone(source.art_needs);story.project_visual_representations_version=1;
  const result=context.HeartspaceNarrativePackage.buildPackage(story),packed=result.story.sequences[0].presentation,element=packed.elements[0];
  assert.equal(element.type,'image');assert.equal(element.asset.src,'assets/image-001.png');
  for(const key of ['visual_representation','native_id','art_need_id','authoring_visible','locked'])assert.equal(Object.hasOwn(element,key),false,key);
  const data=extracted(context.HeartspaceNarrativeHtml.buildHtml(result.story));
  const json=JSON.stringify(data);
  for(const privateValue of ['rep-image-private','rep-origin-private','art_needs','visual_representation','annotation_refs'])assert.equal(json.includes(privateValue),false,privateValue);
});

test('B5 portable .hdocs file embeds the image, reopens v9 intact and rejects a corrupted asset',async()=>{
  const source=authoring.fromEditor(authoring.toEditor(v8Source())),p=source.documents[0].narrative.sequences[0].presentation;
  p.visual_representations_version=1;p.elements[0]=media.element({...p.elements[0],visual_representation:{id:'rep-physical',kind:'image',asset:image,origin:{id:'rep-origin-physical',kind:'native',native_id:'door'}}});
  source.schema_version=9;source.project_visual_representations_version=1;authoring.validate(source);
  const doc={querySelectorAll:()=>[],createElement:()=>({content:{querySelectorAll:()=>[]},set innerHTML(value){this._html=value;},get innerHTML(){return this._html||'';}})};
  const file=await context.HeartspaceDocsProjectFiles.build(source,{document:doc,resolveImage:async()=>null});
  const temporary=path.join(os.tmpdir(),`heartspace-b5-${process.pid}-${Date.now()}.hdocs`);
  try{
    const physical=JSON.parse(await file.text()),packedElement=physical.source.documents[0].narrative.sequences[0].presentation.elements[0];
    assert.equal(physical.source.schema_version,9);assert.equal(physical.source.project_visual_representations_version,1);assert.equal(packedElement.visual_representation.asset.projectAsset,'asset-1');
    fs.writeFileSync(temporary,Buffer.from(JSON.stringify(physical)));
    const reopened=await context.HeartspaceDocsProjectFiles.read(new Blob([fs.readFileSync(temporary)],{type:'application/json'}),{document:doc});
    const restored=authoring.fromEditor(authoring.toEditor(reopened.source)),item=restored.documents[0].narrative.sequences[0].presentation.elements[0];
    assert.equal(restored.schema_version,9);assert.equal(item.id,'door-occurrence');assert.equal(item.type,'native');assert.equal(item.visual_representation.id,'rep-physical');assert.equal(item.visual_representation.origin.native_id,'door');assert.equal(item.visual_representation.asset.data,image.data);
    for(const key of ['x','y','width','height','scale','rotation','anchor_x','anchor_y','parallax_x','locked','authoring_visible','art_need_id','choice_block_id','choice_option_id'])assert.equal(item[key],source.documents[0].narrative.sequences[0].presentation.elements[0][key],`physical .hdocs changed ${key}`);
    const tampered=JSON.parse(fs.readFileSync(temporary,'utf8'));tampered.assets[0].base64=`${tampered.assets[0].base64[0]==='A'?'B':'A'}${tampered.assets[0].base64.slice(1)}`;
    await assert.rejects(context.HeartspaceDocsProjectFiles.read(new Blob([JSON.stringify(tampered)],{type:'application/json'}),{document:doc}),/corrompida/);
    assert.equal(item.visual_representation.asset.data,image.data,'the reopened source used for recovery changed after a bad file');
  }finally{fs.rmSync(temporary,{force:true});}
});
