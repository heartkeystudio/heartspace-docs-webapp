const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const composer=fs.readFileSync(path.join(__dirname,'..','scene-composer.js'),'utf8');
const mediaContext=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(__dirname,'..','narrative-media.js'),'utf8'),mediaContext);
const inline=(startToken,endToken,source=html)=>{
  const start=source.indexOf(startToken),end=source.indexOf(endToken,start);
  assert.ok(start>=0&&end>start,`Não foi possível localizar ${startToken}`);
  return source.slice(start,end);
};
const fakeDocument={createElement(){return {content:{querySelectorAll:()=>[]},set innerHTML(value){this._html=value;},get innerHTML(){return this._html||'';}};}};

function usageFor(source,id,nodes=[]){
  const code=inline('      const artRepresentationUsage=', '      const artRepresentationsForNeed=');
  const context=vm.createContext({document:fakeDocument,collectNarrativeNodesFromRoot:()=>nodes});
  return vm.runInContext(`(()=>{${code};return artRepresentationUsage;})()`,context)(source,id);
}

function collectiveHarness(externalUpdate=source=>source){
  const makeDocument=(id,title,elementId)=>({id,title,body:'',narrative:{sequences:[{id:`seq-${id}`,title:`Sequência ${id}`,presentation:{groups:[],elements:[{id:elementId,name:elementId,type:'image',asset:{name:'source.png',data:'source'},art_need_id:'need-a',visual_representation_id:'rep-source',x:20,y:20,width:25,height:30}],cues:[]}}]}});
  let source={schema_version:10,project:{id:'project-a'},art_representations:[
    {id:'rep-source',art_need_id:'need-a',name:'Origem',asset:{name:'source.png',data:'source'},origin:null},
    {id:'rep-target',art_need_id:'need-a',name:'Proposta',asset:{name:'target.png',data:'target'},origin:null}
  ],documents:[makeDocument('doc-a','Documento A','door-a'),makeDocument('doc-b','Documento B','door-b'),makeDocument('doc-c','Documento C','door-c')]};
  source=JSON.parse(JSON.stringify(source));
  const baseline=JSON.stringify(source),durable=JSON.parse(JSON.stringify(externalUpdate(JSON.parse(JSON.stringify(source))))),writes=[],owner={context:'context-a',documentId:'doc-a',session:{generation:4,history:[],redo:[]},visit:9};
  const helpers=inline('      const artRepresentationHistoryFields=', '      const updateArtNeed=');
  const apply=inline('      const applyArtRepresentationCollectively=', '      const createAndApplyArtRepresentation=');
  const context=vm.createContext({
    source,durable,baseline,writes,owner,
    artNeedHistoryBusy:false,artNeedsStaleConflict:null,desktopBlocked:false,authoringStorageError:false,currentProjectId:'',projectCapabilities:{},
    canEditProject:()=>true,storageKey:'local-a',projectContextEpoch:3,authoringProject:{id:'project-a'},activeDocumentId:'doc-a',authoringSourceBaseline:baseline,
    cloneAuthoringValue:value=>JSON.parse(JSON.stringify(value)),
    authoringCache:()=>({source:context.source,workspace:{documents:[]}}),
    captureArtNeedState:value=>JSON.parse(JSON.stringify(value)),artNeedStateEqual:(a,b)=>JSON.stringify(a)===JSON.stringify(b),
    settleArtNeedWrite:async(_draft,{allowUnrelatedConcurrent}={})=>allowUnrelatedConcurrent&&JSON.stringify(context.source)===context.baseline&&JSON.stringify(context.durable)!==context.baseline?{source:context.durable}:null,
    persistArtNeedSource:async(next,expected,_draft,{baseCache=null,expectedSource=null}={})=>{
      assert.equal(JSON.stringify(context.source),JSON.stringify(expected),'the in-memory source remains the operation snapshot');
      if(expectedSource!==null)assert.equal(JSON.stringify(context.durable),expectedSource,'the durable base still matches the rebase guard');
      const saved={...(baseCache||{}),source:next};context.durable=JSON.parse(JSON.stringify(saved.source));context.source=JSON.parse(JSON.stringify(next));context.writes.push(saved);return true;
    },
    appendAuthoringEntry:(mutation,entryOwner)=>{if(entryOwner!==context.owner)return false;entryOwner.session.history.push(mutation);return true;},
    captureNarrativeHistoryOwner:()=>context.owner,
    artRepresentationUsage:(value,id)=>value.documents.flatMap(record=>record.narrative.sequences.flatMap(sequence=>sequence.presentation.elements.filter(item=>item.visual_representation_id===id).map(item=>({documentId:record.id,documentTitle:record.title,sequenceId:sequence.id,sequenceTitle:sequence.title,elementId:item.id,elementName:item.name,locked:item.locked===true})))),
    artNeedOccurrenceKey:item=>JSON.stringify([item.documentId,item.sequenceId,item.elementId]),
    artNeedItemsForOccurrence:(value,occurrence)=>{const record=value.documents.find(item=>item.id===occurrence.documentId),sequence=record?.narrative.sequences.find(item=>item.id===occurrence.sequenceId),item=sequence?.presentation.elements.find(row=>row.id===occurrence.elementId);return item?{document:record,sequence,items:[item]}:null;},
    artRepresentationStateTargets:(value,occurrence,id)=>{const entry={documentId:occurrence.documentId,sequenceId:occurrence.sequenceId,elementId:occurrence.elementId,blockId:''},item=value.documents.find(row=>row.id===entry.documentId)?.narrative.sequences.find(row=>row.id===entry.sequenceId)?.presentation.elements.find(row=>row.id===entry.elementId);return item?.visual_representation_id===id?[entry]:[];},
    findArtRepresentationStateTarget:(value,target)=>value.documents.find(row=>row.id===target.documentId)?.narrative.sequences.find(row=>row.id===target.sequenceId)?.presentation.elements.find(row=>row.id===target.elementId)||null,
    artRepresentationEffectiveState:(value,target)=>value.documents.find(row=>row.id===target.documentId)?.narrative.sequences.find(row=>row.id===target.sequenceId)?.presentation.elements.find(row=>row.id===target.elementId)||null,
    artRepresentationItemLocked:(_presentation,item)=>item.locked===true,
    readRepresentationDimensions:async()=>({width:100,height:80}),resizeOccurrenceToRepresentation:(item,_asset,dimensions)=>{const ratio=dimensions.width/dimensions.height*(720/1280),width=item.height*ratio,anchor=Number(item.anchor_x??50)/100;item.x=Number(item.x||0)+(item.width-width)*anchor;item.width=width;item.fit='contain';},
    HeartspaceNarrativeMedia:{normalize:asset=>asset},HeartspaceDocsAuthoring:{validate:value=>value},
    document:{querySelector(selector){if(selector==='.app')return {inert:false};if(selector==='.scene-workspace-composer')return {dispatchEvent(){}};return null;},createElement(){return {innerHTML:''};}},
    CustomEvent:function(){},statusMessage:()=>{}
  });
  const helpersApi=vm.runInContext(`(()=>{${helpers};return {captureArtRepresentationFields,captureArtRepresentationGeometry,artRepresentationFieldsEqual,changedArtRepresentationFields,artRepresentationFieldsMatch,assignArtRepresentationFields};})()`,context);
  Object.assign(context,helpersApi);
  const run=vm.runInContext(`(()=>{${apply};return applyArtRepresentationCollectively;})()`,context);
  return {context,run,helpersApi};
}

test('B5.3 usage list groups one occurrence and reports base, inherited, explicit and preserved states',()=>{
  const source={documents:[
    {id:'doc-a',title:'Documento A',body:'',narrative:{sequences:[{id:'seq-a',title:'Sequência A',presentation:{groups:[{id:'outer',locked:true}],elements:[{id:'door-a',name:'Porta',type:'native',native_id:'door',visual_representation_id:'rep-source',group_id:'outer'}],cues:[
      {block_id:'beat-preserved',set:[{id:'door-a',visual_representation_id:'rep-other'}]},
      {block_id:'beat-inherited',set:[{id:'door-a',x:41}]},
      {block_id:'beat-explicit',set:[{id:'door-a',visual_representation_id:'rep-source'}]}
    ]}}]}},
    {id:'doc-b',title:'Documento B',body:'',narrative:{sequences:[{id:'seq-b',title:'Sequência B',presentation:{elements:[{id:'door-b',name:'Porta B',type:'native',native_id:'door',visual_representation_id:'rep-source'}],cues:[]}}]}}
  ]};
  const rows=usageFor(source,'rep-source',[{id:'beat-preserved',sequence_id:'seq-a',title:'Momento preservado'},{id:'beat-inherited',sequence_id:'seq-a',title:'Momento herdado'},{id:'beat-explicit',sequence_id:'seq-a',title:'Momento explícito'}].map(node=>({node})));
  assert.equal(rows.length,2,'momentos are states of an occurrence, not additional occurrences');
  const a=rows.find(row=>row.elementId==='door-a');
  assert.ok(a.affectedStates.includes('Composição base'));
  assert.ok(a.affectedStates.some(value=>value.includes('Momento explícito')));
  assert.ok(a.inheritedMoments.includes('Momento herdado'));
  assert.ok(a.preservedMoments.some(value=>value.includes('Momento preservado')));
  assert.equal(a.locked,true,'an ancestor group lock must prevent silent inclusion');
  assert.equal(rows.find(row=>row.elementId==='door-b').documentId,'doc-b');
});

test('B6.5 narrative-state labels do not expose technical cue identifiers',()=>{
  const source={documents:[{id:'doc-a',title:'Documento A',body:'',narrative:{sequences:[{id:'seq-a',title:'Sequência A',presentation:{elements:[{id:'door-a',name:'Porta',type:'native',visual_representation_id:'rep-source'}],cues:[{block_id:'private-cue-id',set:[]}]}}]}}]};
  const rows=usageFor(source,'rep-source',[{id:'private-cue-id',sequence_id:'seq-a'}].map(node=>({node})));
  assert.ok(rows[0].inheritedMoments.includes('Momento 1'));
  assert.ok(!rows[0].inheritedMoments.includes('private-cue-id'));
  const unnamed={documents:[{id:'doc-a',title:'Documento A',body:'',narrative:{sequences:[{id:'seq-a',presentation:{elements:[{id:'private-element-id',type:'native',visual_representation_id:'rep-source'}],cues:[]}}]}}]};
  assert.equal(usageFor(unnamed,'rep-source')[0].elementName,'Elemento da composição');
  assert.notEqual(usageFor(unnamed,'rep-source')[0].elementName,'private-element-id');
});

test('B6.5 usage fixture keeps same-named occurrences distinct across sequences and documents',()=>{
  const make=(id,title,element)=>({id,title,body:'',narrative:{sequences:[{id:`seq-${id}-1`,title:'Interior',presentation:{elements:[{id:element,name:'Porta',visual_representation_id:'rep-source'}],cues:[]}}]}});
  const source={documents:[make('doc-a','Documento A','door-a'),make('doc-b','Documento B','door-b')]};
  source.documents[0].narrative.sequences.push({id:'seq-a-2',title:'Exterior',presentation:{elements:[{id:'door-a-2',name:'Porta',visual_representation_id:'rep-source'}],cues:[]}});
  const rows=usageFor(source,'rep-source');
  assert.equal(rows.length,3);
  assert.equal(new Set(rows.map(row=>JSON.stringify([row.documentId,row.sequenceId,row.elementId]))).size,3);
  assert.equal(JSON.stringify(rows.map(row=>`${row.documentTitle} · ${row.sequenceTitle}`).sort()),JSON.stringify(['Documento A · Exterior','Documento A · Interior','Documento B · Interior']));
  assert.ok(rows.every(row=>row.elementName==='Porta'));
});

test('B5.3 replacement targets only base and explicit references to the source representation',()=>{
  const code=inline('      const artRepresentationStateTargets=', '      const artRepresentationItemLocked=');
  const context=vm.createContext({});
  const getTargets=vm.runInContext(`(()=>{${code};return artRepresentationStateTargets;})()`,context);
  const source={documents:[{id:'doc-a',narrative:{sequences:[{id:'seq-a',presentation:{elements:[
    {id:'door',visual_representation_id:'rep-source'}
  ],cues:[
    {block_id:'inherits',set:[{id:'door',x:22}]},
    {block_id:'explicit-source',set:[{id:'door',visual_representation_id:'rep-source'}]},
    {block_id:'other-art',set:[{id:'door',visual_representation_id:'rep-other'}]}
  ]}}]}}]};
  const targets=getTargets(source,{documentId:'doc-a',sequenceId:'seq-a',elementId:'door'},'rep-source');
  assert.deepEqual(Array.from(targets,item=>item.blockId),['','explicit-source']);
  assert.equal(source.documents[0].narrative.sequences[0].presentation.cues[0].set[0].visual_representation_id,undefined,
    'inherited moments stay inherited rather than receiving a materialized override');
  assert.equal(source.documents[0].narrative.sequences[0].presentation.cues[2].set[0].visual_representation_id,'rep-other',
    'moments using another representation stay untouched');
});

test('B5.3 context comparison substitutes only the selected occurrence and retains each narrative state',()=>{
  const code=inline('      const artRepresentationContexts=', '      const artNeedLocation=');
  const nodes=[{id:'beat-other',sequence_id:'seq-a',title:'Outro desenho'},{id:'beat-source',sequence_id:'seq-a',title:'Retorno à origem'}];
  const source={art_representations:[
    {id:'rep-source',asset:{name:'origem.png',data:'data:image/png;base64,AA=='},art_need_id:'need'},
    {id:'rep-target',asset:{name:'nova.png',data:'data:image/png;base64,BB=='},art_need_id:'need'},
    {id:'rep-other',asset:{name:'outra.png',data:'data:image/png;base64,CC=='},art_need_id:'need'}
  ],documents:[{id:'doc-a',body:'',narrative:{sequences:[{id:'seq-a',presentation:{scene:'#112233',elements:[
    {id:'door-a',type:'native',native_id:'door',visual_representation_id:'rep-source',x:10,y:20,width:30,height:40},
    {id:'door-b',type:'image',asset:{name:'old.png',data:'old'},visual_representation_id:'rep-source',x:50,y:20,width:20,height:30}
  ],cues:[
    {block_id:'beat-other',set:[{id:'door-a',visual_representation_id:'rep-other'}]},
    {block_id:'beat-source',set:[{id:'door-a',visual_representation_id:'rep-source'}]}
  ]}}]}}]};
  const context=vm.createContext({
    authoringCache:()=>({source}),document:fakeDocument,cloneAuthoringValue:value=>JSON.parse(JSON.stringify(value)),
    collectNarrativeNodesFromRoot:()=>nodes.map(node=>({node})),
    HeartspaceNarrativeMedia:vm.runInContext('HeartspaceNarrativeMedia',mediaContext)
  });
  const result=vm.runInContext(`(()=>{${code};return artRepresentationContexts;})()`,context)({documentId:'doc-a',sequenceId:'seq-a',elementId:'door-a'},'rep-source','rep-target');
  const initial=result.find(item=>item.label==='Composição inicial'),other=result.find(item=>item.label==='Outro desenho'),returned=result.find(item=>item.label==='Retorno à origem');
  assert.ok(initial&&other&&returned);
  assert.equal(initial.affected,true);assert.equal(initial.target.visual_representation_id,'rep-source');
  assert.equal(initial.presentation.elements.find(item=>item.id==='door-a').visual_representation.asset.name,'nova.png');
  assert.equal(initial.presentation.elements.find(item=>item.id==='door-b').asset.name,'origem.png','unselected occurrence must remain unchanged in the preview');
  assert.equal(other.affected,false);assert.equal(other.presentation.elements.find(item=>item.id==='door-a').visual_representation.id,'rep-other');
  assert.equal(returned.affected,true);assert.equal(returned.presentation.elements.find(item=>item.id==='door-a').visual_representation.asset.name,'nova.png');
});

test('B5.3 applies one cross-document operation and rebases unrelated durable edits',async()=>{
  const {context,run}=collectiveHarness(source=>{source.documents[2].title='Documento C · editado em outra aba';return source;});
  const result=await run('rep-source','rep-target',[
    {documentId:'doc-a',sequenceId:'seq-doc-a',elementId:'door-a',fit:'contain'},
    {documentId:'doc-b',sequenceId:'seq-doc-b',elementId:'door-b',fit:'cover'}
  ]);
  assert.equal(result,true);
  const saved=context.durable;
  assert.equal(saved.documents[0].narrative.sequences[0].presentation.elements[0].visual_representation_id,'rep-target');
  assert.equal(saved.documents[1].narrative.sequences[0].presentation.elements[0].visual_representation_id,'rep-target');
  assert.equal(saved.documents[1].narrative.sequences[0].presentation.elements[0].fit,'cover','per-occurrence cover framing is retained');
  assert.equal(saved.documents[2].narrative.sequences[0].presentation.elements[0].visual_representation_id,'rep-source','unselected occurrence remains unchanged');
  assert.equal(saved.documents[2].title,'Documento C · editado em outra aba','unrelated durable edit is retained');
  assert.equal(context.owner.session.history.length,1,'cross-document replacement is one action in the initiating document history');
  assert.equal(context.writes.length,1);
});

test('B6.5 collective resize applies the same anchor-preserving geometry rule as the contextual preview',async()=>{
  const {context,run}=collectiveHarness();
  assert.equal(await run('rep-source','rep-target',[{documentId:'doc-a',sequenceId:'seq-doc-a',elementId:'door-a',fit:'resize'}]),true);
  const item=context.durable.documents[0].narrative.sequences[0].presentation.elements[0];
  assert.equal(item.width,30*(100/80)*(720/1280));
  assert.equal(item.x,20+(25-item.width)*.5);
  assert.equal(item.height,30);
  assert.equal(item.fit,'contain');
  assert.equal(context.owner.session.history.length,1);
});

test('B5.3 cancels the full operation when one selected target changed concurrently',async()=>{
  const {context,run}=collectiveHarness(source=>{source.documents[1].narrative.sequences[0].presentation.elements[0].visual_representation_id='rep-other';return source;});
  await assert.rejects(()=>run('rep-source','rep-target',[
    {documentId:'doc-a',sequenceId:'seq-doc-a',elementId:'door-a',fit:'contain'},
    {documentId:'doc-b',sequenceId:'seq-doc-b',elementId:'door-b',fit:'contain'}
  ]),/estados narrativos|mudou/);
  assert.equal(context.writes.length,0,'no selected subset is persisted');
  assert.equal(context.owner.session.history.length,0);
  assert.equal(context.durable.documents[0].narrative.sequences[0].presentation.elements[0].visual_representation_id,'rep-source');
  assert.equal(context.durable.documents[1].narrative.sequences[0].presentation.elements[0].visual_representation_id,'rep-other');
});

test('B5.3 history reverses only fields touched by the operation and preserves unrelated current project edits',async()=>{
  const code=inline('      const artRepresentationHistoryFields=', '      const updateArtNeed=');
  const source={schema_version:10,documents:[{id:'doc-a',narrative:{sequences:[{id:'seq-a',presentation:{elements:[{id:'door-a',visual_representation_id:'rep-new',fit:'contain',x:21}],cues:[]}}]}},{id:'doc-b',title:'renamed elsewhere',narrative:{sequences:[]}}],art_representations:[]};
  let current=JSON.parse(JSON.stringify(source));
  const persisted=[];
  const context=vm.createContext({
    cloneAuthoringValue:value=>JSON.parse(JSON.stringify(value)),
    authoringCache:()=>({source:current}),
    captureArtNeedState:value=>JSON.parse(JSON.stringify(value)),
    artNeedStateEqual:(a,b)=>JSON.stringify(a)===JSON.stringify(b),
    HeartspaceDocsAuthoring:{validate:value=>value},
    persistArtNeedSource:async(next)=>{persisted.push(next);current=next;},
    statusMessage:()=>{}
  });
  const helpers=vm.runInContext(`(()=>{${code};return {captureArtRepresentationFields,artRepresentationFieldsEqual,assignArtRepresentationFields,findArtRepresentationStateTarget,applyArtRepresentationCollectiveHistory};})()`,context);
  const before=helpers.captureArtRepresentationFields({visual_representation_id:'rep-old',x:10}),after=helpers.captureArtRepresentationFields({visual_representation_id:'rep-new',fit:'contain',x:10});
  const mutation={representationChanges:[{documentId:'doc-a',sequenceId:'seq-a',elementId:'door-a',blockId:'',before,after,changedFields:['visual_representation_id','visual_representation_origin','fit']}]};
  current.documents[0].narrative.sequences[0].presentation.elements[0].x=99;
  assert.equal(await helpers.applyArtRepresentationCollectiveHistory(mutation,false,current),true);
  const door=current.documents[0].narrative.sequences[0].presentation.elements[0];
  assert.equal(door.visual_representation_id,'rep-old');assert.equal(door.x,99);assert.equal(Object.hasOwn(door,'fit'),false);
  assert.equal(current.documents[1].title,'renamed elsewhere','unrelated document changes survive history reversal');
  assert.equal(await helpers.applyArtRepresentationCollectiveHistory(mutation,true,current),true);
  assert.equal(current.documents[0].narrative.sequences[0].presentation.elements[0].visual_representation_id,'rep-new');
  assert.equal(current.documents[0].narrative.sequences[0].presentation.elements[0].x,99);
  assert.equal(persisted.length,2);
});

test('B5.3 history refuses partial reversal if any affected state changed',async()=>{
  const code=inline('      const artRepresentationHistoryFields=', '      const updateArtNeed=');
  const source={schema_version:10,documents:[{id:'doc-a',narrative:{sequences:[{id:'seq-a',presentation:{elements:[{id:'door-a',visual_representation_id:'rep-someone-else'}],cues:[]}}]}}],art_representations:[]};
  let writes=0;
  const context=vm.createContext({
    cloneAuthoringValue:value=>JSON.parse(JSON.stringify(value)),
    captureArtNeedState:value=>JSON.parse(JSON.stringify(value)),
    artNeedStateEqual:(a,b)=>JSON.stringify(a)===JSON.stringify(b),
    statusMessage:()=>{},
    authoringCache:()=>({source}),
    persistArtNeedSource:async()=>{writes++;},
    HeartspaceDocsAuthoring:{validate:value=>value}
  });
  const helpers=vm.runInContext(`(()=>{${code};return {captureArtRepresentationFields,applyArtRepresentationCollectiveHistory};})()`,context);
  const mutation={representationChanges:[{documentId:'doc-a',sequenceId:'seq-a',elementId:'door-a',blockId:'',before:helpers.captureArtRepresentationFields({visual_representation_id:'rep-old'}),after:helpers.captureArtRepresentationFields({visual_representation_id:'rep-new'})}]};
  assert.equal(await helpers.applyArtRepresentationCollectiveHistory(mutation,false,source),false);
  assert.equal(writes,0,'no subset of a collective operation is persisted');
  assert.equal(source.documents[0].narrative.sequences[0].presentation.elements[0].visual_representation_id,'rep-someone-else');
});

test('B5.3 durable rebase writes against the newer source while preserving the initiating session cache',async()=>{
  const code=inline('      const persistArtNeedSource=', '      const makeArtNeedId=');
  const oldSource={schema_version:10,project:{id:'project-a'},documents:[{id:'doc-a',title:'A'},{id:'doc-b',title:'B'}]},baseline=JSON.stringify(oldSource);
  const durableSource={...JSON.parse(JSON.stringify(oldSource)),documents:[{id:'doc-a',title:'A'},{id:'doc-b',title:'B · alterado em outra aba'}]};
  let cache={source:oldSource,workspace:{documents:[{id:'workspace-a'}]}},written=null,writeBaseline='';
  const context=vm.createContext({
    storageKey:'local-a',projectContextEpoch:3,currentProjectId:'',authoringProject:{id:'project-a'},activeDocumentId:'doc-a',authoringSourceBaseline:baseline,
    authoringCache:()=>cache,captureArtNeedState:source=>JSON.parse(JSON.stringify(source)),artNeedStateEqual:(a,b)=>JSON.stringify(a)===JSON.stringify(b),
    HeartspaceDocsAuthoring:{readCache:value=>value},writeLibraryCache:async()=>{},waitForLocalWrites:async()=>{},clearTimeout:()=>{},saveTimer:0,pendingEditorSave:false,
    document:{querySelector:()=>({dispatchEvent:()=>{}})},CustomEvent:function(){},localStorage:{setItem:()=>{}},
    HeartspaceDocsProjectStorage:{writeIfSourceUnchanged:async(_key,value,expected)=>{written=value;writeBaseline=expected;}},
    localProjects:{changed:()=>{}},restoreLibrary:value=>{cache=value;},setSaveStatus:()=>{},renderNarrativePresentation:()=>{}
  });
  const persist=vm.runInContext(`(()=>{${code};return persistArtNeedSource;})()`,context);
  const next={...JSON.parse(JSON.stringify(durableSource)),art_representations:[{id:'rep-next'}]};
  await persist(next,JSON.parse(JSON.stringify(durableSource)),{collectiveReplacement:true},{settled:true,baseCache:{...cache,source:durableSource},expectedSource:JSON.stringify(durableSource)});
  assert.equal(writeBaseline,JSON.stringify(durableSource),'the durable compare-and-write uses the latest source snapshot');
  assert.equal(written.source.documents[1].title,'B · alterado em outra aba');
  assert.deepEqual(JSON.parse(JSON.stringify(written.workspace)),{documents:[{id:'workspace-a',sync:{dirty:true,syncError:'Este projeto usa uma estrutura que ainda não pode ser sincronizada. As alterações permanecem salvas neste dispositivo.'}}]},'the initiating session workspace and local-only status are retained');
  assert.equal(JSON.parse(context.authoringSourceBaseline).documents[1].title,'B · alterado em outra aba');
  assert.equal(JSON.parse(context.authoringSourceBaseline).art_representations[0].id,'rep-next');
});

test('B5.3 comparison exposes explicit occurrence selection, framing, state consultation and collective action',()=>{
  assert.match(composer,/data-collective-target/);assert.match(composer,/data-collective-fit/);
  assert.match(composer,/data-collective-occurrences/);assert.match(composer,/Estado narrativo para comparação/);
  assert.match(composer,/applyArtRepresentationCollectively/);
  assert.match(composer,/sourceRepresentationId/);
  assert.match(html,/kind:'art-representation-collective'/);
  assert.match(html,/representationChanges:changes/);
});

test('B6.5 comparison supports hierarchical reach, independent consultation, live summary, attention filters and contextual hotspot display',()=>{
  assert.match(composer,/data-collective-summary/);
  assert.match(composer,/Filtrar ocorrências por atenção/);
  assert.match(composer,/data-document-group/);
  assert.match(composer,/data-sequence-group/);
  assert.match(composer,/ocorrência \$\{ordinal\}/);
  assert.match(composer,/textContent='Consultar'/);
  assert.match(composer,/collectiveConsultedKey=check\.value/);
  assert.match(composer,/data-occurrence-check/);
  assert.match(composer,/collectiveConsultedKey,occurrence=/,'a prévia só deve acompanhar uma ocorrência explicitamente consultada');
  assert.match(composer,/Clique em Consultar em uma ocorrência disponível para ver seus estados narrativos e regiões interativas/,'a prévia inicial explica como consultar');
  assert.match(composer,/candidate=replacementDialog\.querySelector\('\[data-proposed-representation\]'\),candidateId=/,'a imagem escolhida deve existir no escopo da atualização da prévia');
  assert.match(composer,/data-collective-consult-status role="status" aria-live="polite"/);
  assert.match(composer,/scene-collective-preview \.scene-element\[data-element-type=hotspot\]/,'as regiões devem estar visíveis na prévia contextual sem ativar a edição');
  assert.match(composer,/collectivePreviewRenderer\.layer\.classList\.add\('scene-collective-preview'\)/);
  assert.doesNotMatch(composer,/frame\.querySelector\('\.scene-canvas'\)/,'o preview renderer não contém um scene-canvas dentro do frame');
  assert.match(composer,/check\.addEventListener\('change',\(\)=>\{updateCollectiveSelection\(\);validateReplacementFit\(\);\}\)/,'consultar e selecionar são ações independentes');
  assert.match(composer,/target\.fit=selectedMode/);
  assert.match(composer,/Number\(target\.width\)-width\)\*ax/);
  assert.match(composer,/data-collective-summary/);
  assert.match(composer,/data-occurrence-fit/);
  assert.match(composer,/refreshCollectiveContextPreview\(\);updateCollectiveSelection\(\);validateReplacementFit\(\)/);
});
