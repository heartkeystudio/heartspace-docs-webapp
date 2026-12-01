/* Native authoring data. Storage, authentication and editor projections are adapters. */
(function (root) {
  'use strict';
  const FORMAT = 'heartspace.docs.authoring';
  const SCHEMA_VERSION = 10;
  const CACHE_VERSION = 3;
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const string = value => typeof value === 'string' ? value : '';
  const clone = value => value == null ? null : JSON.parse(JSON.stringify(value));
  const data = value => object(value) ? clone(value) : {};
  const list = value => Array.isArray(value) ? clone(value) : [];
  const fail = message => { throw new Error(`Projeto Docs: ${message}`); };
  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const id = value => string(value).trim();
  const newId = () => `docs-project-${root.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;

  function createProject(value = {}) {
    return {id:id(value.id) || newId(), name:string(value.name) || 'Projeto local'};
  }

  function registry(value) {
    return {characters:list(value?.characters), variables:list(value?.variables), glossary:list(value?.glossary), sceneSettings:data(value?.sceneSettings || value?.scene_settings)};
  }

  function validateMarginNotes(value) {
    if (value === undefined) return; // Sources written before margin notes remain valid.
    const colors=['amber','blue','rose','sage'], ids=new Set(), finite=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
    if (!Array.isArray(value) || value.length>200) fail('notas de margem inválidas.');
    for (const note of value) {
      if (!object(note)||!id(note.id)||note.id.length>100||ids.has(note.id)||typeof note.text!=='string'||note.text.length>4000||!colors.includes(note.color)||typeof note.resolved!=='boolean'||!['left','right'].includes(note.side)||!finite(note.offset,0,4000)||!finite(note.y,0,1000000)||typeof note.updatedAt!=='string') fail('nota de margem inválida.');
      ids.add(note.id);const a=note.anchor;
      if (a!==null && (!object(a)||typeof a.quote!=='string'||!a.quote||a.quote.length>800||typeof a.prefix!=='string'||a.prefix.length>40||typeof a.suffix!=='string'||a.suffix.length>40||!Number.isSafeInteger(a.start)||a.start<0||(a.textVersion!==undefined&&(typeof a.textVersion!=='string'||a.textVersion.length>40)))) fail('vínculo de nota inválido.');
    }
  }

  function validateBookDesign(value){
    if(value==null)return;
    if(!object(value)||value.schema_version!==1)fail('decoração editorial incompatível.');
    for(const [key,[min,max]] of Object.entries({ornamentSize:[14,48],ornamentSpace:[0,80],separatorSpace:[8,100],illustrationWidth:[20,100],illustrationSpace:[0,80],captionSize:[10,24],captionSpace:[0,40]}))if(value[key]!==undefined&&(!Number.isInteger(value[key])||value[key]<min||value[key]>max))fail('medida da decoração editorial inválida.');
    for(const [key,values] of Object.entries({openingOrnament:['none','dots','diamond','flourish'],separator:['line','dots','stars','diamond','space'],illustrationAlign:['left','center','right'],illustrationFrame:['none','line','soft'],captionFont:['body','italic']}))if(value[key]!==undefined&&!values.includes(value[key]))fail('opção da decoração editorial inválida.');
    if(value.illustrations!==undefined&&typeof value.illustrations!=='boolean')fail('opção das ilustrações inválida.');
  }
  function validateBookStyle(value) {
    if (value == null) return;
    if (!object(value) || value.schema_version !== 1) fail('versão dos estilos do livro incompatível.');
    const ranges={fontSize:[12,28],lineHeight:[1,2.5],paragraphSpace:[0,40],firstIndent:[0,4],headingSize:[18,64],openingSpace:[0,200],numberSize:[10,32],numberGap:[0,120],textGap:[0,200]};
    for (const [key,[min,max]] of Object.entries(ranges)) if (value[key] !== undefined && (typeof value[key] !== 'number' || !Number.isFinite(value[key]) || value[key]<min || value[key]>max)) fail('medida do estilo do livro inválida.');
    const enums={font:['serif','classic','sans'],headingFont:['serif','classic','sans'],align:['left','justify'],headingAlign:['left','center','right'],language:['pt-BR','pt-PT','en','es','fr','de'],numberFormat:['label','arabic','roman']};
    for (const [key,values] of Object.entries(enums)) if (value[key] !== undefined && !values.includes(value[key])) fail('opção do estilo do livro inválida.');
    for (const key of ['enabled','skipFirstIndent','hyphenate','smallCaps']) if (value[key] !== undefined && typeof value[key] !== 'boolean') fail('opção do estilo do livro inválida.');
    if (value.numberLabel !== undefined && (typeof value.numberLabel !== 'string' || value.numberLabel.length>40)) fail('nome da numeração inválido.');
    validateBookDesign(value.design);
    const edition=value.edition;
    if(edition!=null){
      if(!object(edition)||edition.schema_version!==1)fail('composição do livro incompatível.');
      for(const [key,[min,max]] of Object.entries({inner:[24,160],outer:[24,160],top:[32,160],bottom:[32,160],startNumber:[1,99999],frontStart:[1,99999]}))if(edition[key]!==undefined&&(!Number.isInteger(edition[key])||edition[key]<min||edition[key]>max))fail('medida da composição inválida.');
      for(const [key,values] of Object.entries({paper:['a4','a5','letter'],orientation:['portrait','landscape'],numberPosition:['outer','center'],headers:['none','book-chapter','chapter','custom'],footnoteNumbering:['book','section']}))if(edition[key]!==undefined&&!values.includes(edition[key]))fail('opção da composição inválida.');
      for(const key of ['mirrored','pageNumbers','frontRoman','hideOpening','contents','illustrations'])if(edition[key]!==undefined&&typeof edition[key]!=='boolean')fail('opção da composição inválida.');
      for(const key of ['leftHeader','rightHeader'])if(edition[key]!==undefined&&(typeof edition[key]!=='string'||edition[key].length>160))fail('cabeçalho da composição inválido.');
    }
  }
  function validateChapterHeading(value) {
    if (value == null) return;
    if (!object(value) || value.schema_version !== 1 || typeof value.enabled !== 'boolean' || value.alignment != null && !['left','center','right','justify'].includes(value.alignment) || !['auto','custom','none'].includes(value.numbering) || !Number.isInteger(value.number) || value.number<1 || value.number>9999) fail('abertura do capítulo inválida.');
  }
  function validateBookSection(value){
    if(value==null)return;
    if(!object(value)||value.schema_version!==1||!['cover','title','credits','dedication','epigraph','preface','part','prologue','chapter','epilogue','appendix'].includes(value.role)||!['next','recto','verso'].includes(value.start)||!['auto','arabic','roman','none'].includes(value.numbering)||typeof value.include!=='boolean'||typeof value.showHeading!=='boolean')fail('função editorial da seção inválida.');
  }

  function validateLayerGroups(presentation, schemaVersion) {
    const groups = presentation.groups, elements = Array.isArray(presentation.elements) ? presentation.elements : [];
    const usesGroups = Array.isArray(groups) && groups.length > 0 || elements.some(element => element?.group_id) || presentation.layer_groups_version === 1;
    const usesAuthoringControls = presentation.authoring_controls_version === 1 || groups?.some(group => own(group,'authoring_visible') || own(group,'locked')) || elements.some(element => own(element,'authoring_visible') || own(element,'locked'));
    if (schemaVersion === 1 && usesGroups) fail('grupos persistentes exigem a versão autoral 2. O conteúdo existente foi preservado.');
    if (schemaVersion < 3 && usesAuthoringControls) fail('visibilidade e bloqueio de autoria exigem a versão autoral 3. O conteúdo existente foi preservado.');
    if (schemaVersion >= 2 && presentation.layer_groups_version !== 1 && usesGroups) fail('marcador de hierarquia incompatível.');
    if (schemaVersion >= 3 && usesAuthoringControls && presentation.authoring_controls_version !== 1) fail('marcador de controles de autoria incompatível.');
    if (presentation.authoring_controls_version !== undefined && presentation.authoring_controls_version !== 1) fail('versão dos controles de autoria inválida.');
    if (schemaVersion < 2) return;
    if (presentation.layer_groups_version !== undefined && presentation.layer_groups_version !== 1) fail('versão de camadas inválida.');
    if (groups !== undefined && (!Array.isArray(groups) || groups.length > 80)) fail('hierarquia de camadas inválida.');
    const ids = new Set(elements.map(element => element?.id)), groupsById = new Map(), membership = new Map();
    for (const group of groups || []) {
      if (!object(group) || !id(group.id) || group.id.length > 80 || ids.has(group.id) || groupsById.has(group.id) || typeof group.name !== 'string' || !group.name.trim() || group.name.length > 120 || typeof group.parent_id !== 'string' || !Array.isArray(group.element_ids) || group.element_ids.length > 80) fail('grupo persistente inválido.');
      if (own(group,'authoring_visible') && typeof group.authoring_visible !== 'boolean' || own(group,'locked') && typeof group.locked !== 'boolean') fail('configuração de visibilidade ou bloqueio do grupo inválida.');
      groupsById.set(group.id,group);
      for (const elementId of group.element_ids) {
        if (!ids.has(elementId) || membership.has(elementId)) fail('um elemento possui vínculo de grupo inválido.');
        membership.set(elementId,group.id);
      }
    }
    for (const group of groupsById.values()) if (group.parent_id && (!groupsById.has(group.parent_id) || group.parent_id === group.id)) fail('hierarquia de grupos inválida.');
    for (const group of groupsById.values()) {
      const seen = new Set([group.id]); let parent = group.parent_id;
      while (parent) { if (seen.has(parent)) fail('ciclo na hierarquia de grupos.'); seen.add(parent); parent = groupsById.get(parent)?.parent_id || ''; }
    }
    for (const element of elements) {
      if (own(element,'authoring_visible') && typeof element.authoring_visible !== 'boolean' || own(element,'locked') && typeof element.locked !== 'boolean') fail('configuração de visibilidade ou bloqueio do elemento inválida.');
      const groupId = element?.group_id || '';
      if (groupId && (!groupsById.has(groupId) || membership.get(element.id) !== groupId)) fail('vínculo entre elemento e grupo inválido.');
      if (!groupId && membership.has(element?.id)) fail('composição de grupo inconsistente.');
    }
    for (const cue of presentation.cues || []) for (const patch of cue.set || []) if (Object.prototype.hasOwnProperty.call(patch,'group_id')) fail('a associação de grupo é estrutural e não pode variar por momento.');
  }

  function validateScenePrimitives(presentation, schemaVersion) {
    const types = new Set(['rectangle','ellipse','line','arrow']);
    const shapes = [
      ...(Array.isArray(presentation.elements) ? presentation.elements : []),
      ...(presentation.cues || []).flatMap(cue => Array.isArray(cue.set) ? cue.set : [])
    ].filter(element => types.has(element?.type));
    const hasMarker = presentation.scene_primitives_version !== undefined;
    if (hasMarker && presentation.scene_primitives_version !== 1) fail('versão das primitivas geométricas inválida.');
    if ((shapes.length || hasMarker) && schemaVersion < 4) fail('primitivas geométricas editáveis exigem a versão autoral 4. O conteúdo existente foi preservado.');
    if (shapes.length && presentation.scene_primitives_version !== 1) fail('primitivas geométricas sem marcador de versão.');
  }

  function validateArtNeeds(presentation,schemaVersion,projectArtNeeds = null) {
    const elements=[...(Array.isArray(presentation.elements)?presentation.elements:[]),...(presentation.cues||[]).flatMap(cue=>Array.isArray(cue.set)?cue.set:[])];
    const needs=presentation.art_needs,hasMarker=presentation.art_needs_version!==undefined;
    const uses=hasMarker||Array.isArray(needs)&&needs.length>0||elements.some(item=>item?.type==='native'||item?.art_need_id);
    if(hasMarker&&presentation.art_needs_version!==1)fail('versão das necessidades artísticas inválida.');
    if(uses&&schemaVersion<5)fail('objetos nativos e placeholders exigem a versão autoral 5. O conteúdo existente foi preservado.');
    if(schemaVersion>=5&&uses&&!hasMarker)fail('representações nativas ou placeholders sem marcador de versão.');
    if(needs!==undefined&&(!Array.isArray(needs)||needs.length>1000))fail('lista de necessidades artísticas inválida.');
    const byId=new Map();
    for(const need of (schemaVersion>=7 ? projectArtNeeds : needs)||[]){
      if(!object(need)||!id(need.id)||need.id.length>80||byId.has(need.id)||typeof need.name!=='string'||need.name.length>120||typeof need.description!=='string'||need.description.length>2000||typeof need.category!=='string'||need.category&&!['object','character','environment','other'].includes(need.category))fail('identificação de necessidade artística inválida.');
      byId.set(need.id,need);
    }
    if(schemaVersion>=7&&((hasMarker&&presentation.art_needs_version!==1)||needs!==undefined))fail('necessidades artísticas v7 devem ser mantidas no registro do projeto.');
    for(const item of elements){
      if(item?.type==='native'&&!['door','window','table','chair','phone','book','key','box','portrait-silhouette','full-body-silhouette','group-silhouette'].includes(item.native_id))fail('representação nativa desconhecida.');
      if(item?.art_need_id&&!byId.has(item.art_need_id))fail('ocorrência vinculada a uma necessidade artística inexistente.');
    }
  }

  function validateSceneInk(presentation,schemaVersion) {
    const sketches=[...(Array.isArray(presentation.elements)?presentation.elements:[]),...(presentation.cues||[]).flatMap(cue=>Array.isArray(cue.set)?cue.set:[])].filter(item=>item?.type==='sketch');
    const annotations=presentation.annotations;
    if(presentation.annotations_visible!==undefined&&typeof presentation.annotations_visible!=='boolean')fail('visibilidade das anotações inválida.');
    const uses=presentation.scene_ink_version===1||sketches.length>0||Array.isArray(annotations)&&annotations.length>0;
    if(presentation.scene_ink_version!==undefined&&presentation.scene_ink_version!==1)fail('versão de esboços e anotações inválida.');
    if(uses&&schemaVersion<6)fail('esboços e anotações autorais exigem a versão autoral 6. O conteúdo existente foi preservado.');
    if(uses&&presentation.scene_ink_version!==1)fail('esboços ou anotações sem marcador de versão.');
    const elementIds=new Set((presentation.elements||[]).map(item=>item?.id)),annotationIds=new Set();
    for(const sketch of sketches){
      if(!Array.isArray(sketch.points)||sketch.points.length<2||sketch.points.length>2048||!/^#[0-9a-f]{6}$/i.test(sketch.stroke||'')||typeof sketch.stroke_width!=='number'||!Number.isFinite(sketch.stroke_width)||sketch.stroke_width<.5||sketch.stroke_width>20)fail('traço de esboço inválido.');
      for(const point of sketch.points)if(!point||typeof point.x!=='number'||!Number.isFinite(point.x)||point.x<0||point.x>100||typeof point.y!=='number'||!Number.isFinite(point.y)||point.y<0||point.y>100)fail('ponto de esboço inválido.');
    }
    if(annotations!==undefined&&(!Array.isArray(annotations)||annotations.length>500))fail('lista de anotações inválida.');
    for(const note of annotations||[]){
      if(!note||typeof note!=='object'||!note.id||typeof note.id!=='string'||note.id.length>80||annotationIds.has(note.id)||elementIds.has(note.id)||!['arrow','note','mark'].includes(note.type)||typeof note.x!=='number'||!Number.isFinite(note.x)||note.x<0||note.x>100||typeof note.y!=='number'||!Number.isFinite(note.y)||note.y<0||note.y>100||typeof note.width!=='number'||!Number.isFinite(note.width)||note.width < (note.type==='arrow'?-100:0)||note.width>100||typeof note.height!=='number'||!Number.isFinite(note.height)||note.height < (note.type==='arrow'?-100:0)||note.height>100||!/^#[0-9a-f]{6}$/i.test(note.color||'')||typeof note.text!=='string'||note.text.length>1000)fail('anotação autoral inválida.');
      if(note.anchor_element_id&&(!elementIds.has(note.anchor_element_id)||!note.anchor||typeof note.anchor.x!=='number'||!Number.isFinite(note.anchor.x)||typeof note.anchor.y!=='number'||!Number.isFinite(note.anchor.y)))fail('vínculo de anotação inválido.');
      annotationIds.add(note.id);
    }
  }

  function validateArtNoteReferences(source) {
    const needs=source.schema_version>=7?source.art_needs:[];
    const hasReferences=(needs||[]).some(need=>Array.isArray(need?.annotation_refs)&&need.annotation_refs.length>0);
    if(source.schema_version<8&&(source.project_art_note_references_version!==undefined||hasReferences))fail('referências de anotações artísticas exigem a versão autoral 8. O conteúdo existente foi preservado.');
    if(source.schema_version>=8&&source.project_art_note_references_version!==1)fail('registro de referências de anotações v8 inválido.');
    if(source.project_art_note_references_version!==undefined&&source.project_art_note_references_version!==1)fail('versão das referências de anotações inválida.');
    for(const need of needs||[]){
      if(need.annotation_refs===undefined){if(source.schema_version>=8)fail('referências da necessidade artística inválidas.');continue;}
      if(!Array.isArray(need.annotation_refs)||need.annotation_refs.length>1000)fail('referências da necessidade artística inválidas.');
      const seen=new Set();
      for(const ref of need.annotation_refs){
        if(!object(ref)||!id(ref.document_id)||ref.document_id.length>100||!id(ref.sequence_id)||ref.sequence_id.length>100||!id(ref.annotation_id)||ref.annotation_id.length>80)fail('referência de anotação inválida.');
        const key=JSON.stringify([ref.document_id,ref.sequence_id,ref.annotation_id]);
        if(seen.has(key))fail('uma anotação não pode ser referenciada duas vezes pela mesma necessidade.');
        seen.add(key);
      }
    }
  }

  function validateVisualRepresentations(presentation,schemaVersion) {
    const baseItems=Array.isArray(presentation.elements)?presentation.elements:[],baseTypes=new Map(baseItems.map(item=>[item?.id,item?.type]));
    const items=[...baseItems,...(presentation.cues||[]).flatMap(cue=>Array.isArray(cue.set)?cue.set:[])];
    const hasMarker=presentation.visual_representations_version!==undefined;
    const uses=hasMarker||items.some(item=>item?.visual_representation!==undefined||item?.visual_representation_id!==undefined);
    if(hasMarker&&presentation.visual_representations_version!==1)fail('versão das representações visuais inválida.');
    if(uses&&schemaVersion<9)fail('identidades de representações visuais exigem a versão autoral 9. O conteúdo existente foi preservado.');
    if(schemaVersion>=9&&uses&&!hasMarker)fail('representações visuais sem marcador de versão.');
    const ids=new Map();
    for(const item of items){
      const rep=item?.visual_representation;if(rep===undefined)continue;
      if(!object(rep)||!id(rep.id)||rep.id.length>100||rep.kind!=='image'||!object(rep.asset)||typeof rep.asset.data!=='string'||!/^data:image\/(png|jpeg|webp);base64,/i.test(rep.asset.data)||typeof rep.asset.mime!=='string'||!['image/png','image/jpeg','image/webp'].includes(rep.asset.mime)||!object(rep.origin)||!id(rep.origin.id)||rep.origin.id.length>100||rep.origin.kind!=='native'||!['door','window','table','chair','phone','book','key','box','portrait-silhouette','full-body-silhouette','group-silhouette'].includes(rep.origin.native_id))fail('identidade ou conteúdo da representação visual inválido.');
      const signature=JSON.stringify(rep),prior=ids.get(rep.id);if(prior&&prior!==signature)fail('uma identidade de representação visual possui conteúdos diferentes.');ids.set(rep.id,signature);
      if((item.type||baseTypes.get(item.id))!=='native')fail('a representação visual substituída não corresponde à ocorrência provisória original.');
    }
  }

  const nativeRepresentationIds=new Set(['door','window','table','chair','phone','book','key','box','portrait-silhouette','full-body-silhouette','group-silhouette']);
  function validateArtRepresentations(source){
    if(source.schema_version<10){if(own(source,'project_art_representations_version')||own(source,'art_representations'))fail('representações artísticas independentes exigem uma versão mais recente do documento. O conteúdo existente foi preservado.');return;}
    if(source.project_art_representations_version!==1||!Array.isArray(source.art_representations)||source.art_representations.length>10000)fail('registro de representações artísticas inválido.');
    const needs=new Set((source.art_needs||[]).map(item=>item.id)),representations=new Map();
    for(const rep of source.art_representations){
      const asset=rep?.asset;
      if(!object(rep)||!id(rep.id)||rep.id.length>100||representations.has(rep.id)||typeof rep.name!=='string'||rep.name.length>160||typeof rep.description!=='string'||rep.description.length>2000||typeof rep.art_need_id!=='string'||rep.art_need_id&&!needs.has(rep.art_need_id)||!object(asset)||typeof asset.data!=='string'||!/^data:image\/(png|jpeg|webp);base64,/i.test(asset.data)||typeof asset.mime!=='string'||!['image/png','image/jpeg','image/webp'].includes(asset.mime))fail('identidade ou conteúdo da representação artística inválido.');
      if(rep.origin!==undefined&&rep.origin!==null&&(!object(rep.origin)||rep.origin.kind!=='native'||!nativeRepresentationIds.has(rep.origin.native_id)||typeof rep.origin.name!=='string'))fail('origem provisória da representação artística inválida.');
      representations.set(rep.id,rep);
    }
    for(const document of source.documents||[])for(const sequence of document.narrative?.sequences||[]){
      const presentation=sequence.presentation||[];
      for(const item of [...(presentation.elements||[]),...(presentation.cues||[]).flatMap(cue=>cue.set||[])]){
        if(item.visual_representation!==undefined)fail('a representação precisa estar registrada de forma independente. O conteúdo existente foi preservado.');
        if(item.visual_representation_id&&!representations.has(item.visual_representation_id))fail('uma ocorrência aponta para uma representação artística inexistente.');
        if(item.visual_representation_origin!==undefined&&item.visual_representation_origin!==null&&(!object(item.visual_representation_origin)||item.visual_representation_origin.kind!=='native'||!nativeRepresentationIds.has(item.visual_representation_origin.native_id)||typeof item.visual_representation_origin.name!=='string'))fail('origem provisória da ocorrência inválida.');
      }
    }
  }

  // This is a format/relationship check, not an HTML sanitizer or an authorization check.
  function validate(source) {
    if (!object(source) || source.format !== FORMAT) fail('formato autoral não reconhecido.');
    if (![1,2,3,4,5,6,7,8,9,10].includes(source.schema_version)) fail('versão autoral incompatível; o conteúdo existente deve ser preservado.');
    if(source.schema_version<7&&(own(source,'project_art_needs_version')||own(source,'art_needs')))fail('registro compartilhado de necessidades artísticas exige a versão autoral 7. O conteúdo existente foi preservado.');
    if(source.schema_version>=7&&(source.project_art_needs_version!==1||!Array.isArray(source.art_needs)||source.art_needs.length>10000))fail('registro compartilhado de necessidades artísticas v7 inválido.');
    const projectNeedsById=new Map();
    for(const need of source.schema_version>=7?source.art_needs:[]){
      if(!object(need)||!id(need.id)||need.id.length>80||projectNeedsById.has(need.id)||typeof need.name!=='string'||need.name.length>120||typeof need.description!=='string'||need.description.length>2000||typeof need.category!=='string'||need.category&&!['object','character','environment','other'].includes(need.category))fail('identificação compartilhada de necessidade artística inválida.');
      projectNeedsById.set(need.id,need);
    }
    if(source.schema_version<8&&source.project_art_note_references_version!==undefined)fail('referências de anotações artísticas exigem a versão autoral 8. O conteúdo existente foi preservado.');
    if(source.schema_version>=8&&source.project_art_note_references_version!==1)fail('registro de referências de anotações v8 inválido.');
    if(source.schema_version<9&&source.project_visual_representations_version!==undefined)fail('identidades de representações visuais exigem a versão autoral 9. O conteúdo existente foi preservado.');
    if(source.schema_version>=9&&source.project_visual_representations_version!==1)fail('registro de representações visuais v9 inválido.');
    validateArtRepresentations(source);
    if (!object(source.project) || !id(source.project.id) || typeof source.project.name !== 'string') fail('identidade do projeto inválida.');
    if (!Array.isArray(source.books) || !Array.isArray(source.documents) || !object(source.resources)) fail('estrutura autoral incompleta.');
    const books = new Map(), documents = new Set();
    for (const book of source.books) {
      if (!object(book) || !id(book.id) || books.has(book.id) || typeof book.name !== 'string' || !['book','board'].includes(book.kind)) fail('livro/prancheta inválido ou com ID repetido.');
      if (!object(book.planning) || !Array.isArray(book.preservedChapterPlans) || !Array.isArray(book.migratedChapterIds)) fail('planejamento de livro inválido.');
      if (typeof book.updatedAt !== 'string' || book.migratedChapterIds.some(value => !id(value)) || book.preservedChapterPlans.some(value => !object(value) || !id(value.documentId) || typeof value.title !== 'string' || !object(value.plan))) fail('fontes preservadas do planejamento inválidas.');
      validateBookStyle(book.bookStyle);
      books.set(book.id, book);
    }
    for (const document of source.documents) {
      if (!object(document) || !id(document.id) || documents.has(document.id)) fail('documento inválido ou com ID repetido.');
      documents.add(document.id);
      if (!['chapter','section','document','note'].includes(document.kind)) fail('tipo de documento inválido.');
      if (document.bookId !== null && (!id(document.bookId) || !books.has(document.bookId))) fail('o agrupador de um documento não existe.');
      const book = books.get(document.bookId);
      if ((book && document.kind !== (book.kind === 'book' ? 'chapter' : 'section')) || (!book && !['document','note'].includes(document.kind))) fail('tipo de documento incompatível com seu agrupador.');
      if (typeof document.title !== 'string' || typeof document.subtitle !== 'string' || !object(document.content) || document.content.format !== 'heartspace-html-v1' || typeof document.content.body !== 'string') fail('conteúdo de documento inválido.');
      if (!object(document.narrative) || !Array.isArray(document.narrative.sequences) || !object(document.page) || !object(document.appearance) || !object(document.editorial) || !object(document.typography) || !object(document.legacyPlanning)) fail('metadados de documento incompletos.');
      if (!['book','canvas'].includes(document.page.layout)) fail('layout de documento inválido.');
      if (!['a4','letter','a5'].includes(document.page.size) || !['portrait','landscape'].includes(document.page.orientation) || !['narrow','normal','wide'].includes(document.page.margin)) fail('configuração de página inválida.');
      if (![document.typography.titleAlign,document.typography.subtitleAlign].every(value => ['left','center','right','justify'].includes(value))) fail('alinhamento de documento inválido.');
      if (document.typography.introSpacing != null && (typeof document.typography.introSpacing !== 'number' || !Number.isFinite(document.typography.introSpacing) || document.typography.introSpacing < 0 || document.typography.introSpacing > 200)) fail('distância até o texto inválida.');
      validateBookStyle(document.typography.bookStyle); validateChapterHeading(document.typography.chapterHeading);
      validateMarginNotes(document.editorial.marginNotes);
      validateBookSection(document.editorial.bookSection);
      if (!['draft','production','final'].includes(document.editorial.status) || !Array.isArray(document.editorial.tags) || document.editorial.tags.some(value => typeof value !== 'string') || typeof document.editorial.notebook !== 'boolean') fail('estado editorial inválido.');
      if (![document.editorial.archivedAt,document.editorial.trashedAt,document.editorial.trashedBy,document.updatedAt].every(value => typeof value === 'string') || !Number.isFinite(document.order)) fail('metadados editoriais inválidos.');
      if (!['prose','script'].includes(document.narrative.readingProfile) || typeof document.narrative.entrySequenceId !== 'string' || !object(document.narrative.localization)) fail('configuração narrativa inválida.');
      const sequences = new Set();
      for (const sequence of document.narrative.sequences) {
        if (!object(sequence) || !id(sequence.id) || sequences.has(sequence.id) || typeof sequence.title !== 'string' || !object(sequence.presentation)) fail('sequência inválida ou com ID repetido no documento.');
        validateLayerGroups(sequence.presentation,source.schema_version);
        validateScenePrimitives(sequence.presentation,source.schema_version);
        validateArtNeeds(sequence.presentation,source.schema_version,source.art_needs);
        validateSceneInk(sequence.presentation,source.schema_version);
        validateVisualRepresentations(sequence.presentation,source.schema_version);
        sequences.add(sequence.id);
      }
    }
    validateArtNoteReferences(source);
    for (const key of ['characters','variables','glossary']) if (!Array.isArray(source.resources[key])) fail('recursos do projeto inválidos.');
    if (!object(source.resources.sceneSettings)) fail('configuração de cena inválida.');
    return source;
  }

  // Explicit, local conversion. Existing sequence-scoped identities remain distinct;
  // only colliding IDs are remapped, and only inside the affected sequence.
  function promoteArtNeeds(value) {
    const source=clone(validate(value));
    if(source.schema_version>=7)return source;
    const needs=[],used=new Set();
    for(let documentIndex=0;documentIndex<source.documents.length;documentIndex++){
      const document=source.documents[documentIndex];
      for(let sequenceIndex=0;sequenceIndex<document.narrative.sequences.length;sequenceIndex++){
        const sequence=document.narrative.sequences[sequenceIndex],presentation=sequence.presentation,local=Array.isArray(presentation.art_needs)?presentation.art_needs:[],remap=new Map();
        for(let needIndex=0;needIndex<local.length;needIndex++){
          const need=local[needIndex];let nextId=need.id;
          if(used.has(nextId)){
            const base=nextId.slice(0,48)||'art-need';let suffix=`-v7-${documentIndex+1}-${sequenceIndex+1}-${needIndex+1}`,candidate=`${base}${suffix}`.slice(0,80),counter=1;
            while(used.has(candidate)){suffix=`-v7-${documentIndex+1}-${sequenceIndex+1}-${needIndex+1}-${counter++}`;candidate=`${base}${suffix}`.slice(0,80);}
            nextId=candidate;
          }
          used.add(nextId);remap.set(need.id,nextId);needs.push({...need,id:nextId});
        }
        const rewrite=item=>{if(item?.art_need_id&&remap.has(item.art_need_id))item.art_need_id=remap.get(item.art_need_id);};
        (presentation.elements||[]).forEach(rewrite);(presentation.cues||[]).forEach(cue=>(cue.set||[]).forEach(rewrite));
        delete presentation.art_needs;presentation.art_needs_version=1;
      }
    }
    source.schema_version=7;source.project_art_needs_version=1;source.art_needs=needs;
    return validate(source);
  }

  function promoteArtNoteReferences(value) {
    const source=clone(validate(value));
    if(source.schema_version>=8)return source;
    if(source.schema_version<7)fail('as referências artísticas exigem primeiro identidades compartilhadas v7. O conteúdo existente foi preservado.');
    source.schema_version=8;source.project_art_note_references_version=1;
    for(const need of source.art_needs||[])if(!Array.isArray(need.annotation_refs))need.annotation_refs=[];
    return validate(source);
  }

  function promoteVisualRepresentations(value) {
    let source=clone(validate(value));if(source.schema_version>=10)return source;
    if(source.schema_version<7)source=promoteArtNeeds(source);
    if(source.schema_version<8)source=promoteArtNoteReferences(source);
    if(source.schema_version<9)source.project_visual_representations_version=1;
    const representations=new Map();
    for(const document of source.documents||[])for(const sequence of document.narrative?.sequences||[]){
      const presentation=sequence.presentation||{};
      for(const item of [...(presentation.elements||[]),...(presentation.cues||[]).flatMap(cue=>cue.set||[])]){
        const legacy=item.visual_representation;if(!legacy)continue;
        const candidate={id:legacy.id,art_need_id:'',name:item.name||'Representação provisória',description:'',asset:clone(legacy.asset),origin:{kind:'native',native_id:legacy.origin.native_id,name:item.name||legacy.origin.native_id,id:legacy.origin.id}};
        const existing=representations.get(legacy.id);if(existing&&JSON.stringify({kind:'image',asset:existing.asset,origin:{id:existing.origin.id,kind:'native',native_id:existing.origin.native_id}})!==JSON.stringify(legacy))fail('identidades de representação conflitantes; o documento anterior foi preservado.');
        if(!existing)representations.set(legacy.id,candidate);
        item.visual_representation_id=legacy.id;item.visual_representation_origin=candidate.origin;delete item.visual_representation;
      }
    }
    source.schema_version=10;source.project_visual_representations_version=1;source.project_art_representations_version=1;source.art_representations=[...representations.values()];
    return validate(source);
  }

  function reconcileProjectArtNeeds(state,documents) {
    const needs=new Map((Array.isArray(state.artNeeds)?state.artNeeds:[]).map(need=>[need.id,clone(need)]));
    const variants=new Map();
    for(const document of documents)for(const sequence of document.narrativeSequences||[])for(const need of sequence.presentation?.art_needs||[]){
      if(!need?.id)continue;const key=JSON.stringify([need.name,need.category,need.description]);
      if(!variants.has(need.id))variants.set(need.id,new Map());variants.get(need.id).set(key,need);
    }
    for(const [needId,versions] of variants){
      const current=needs.get(needId),baseKey=current?JSON.stringify([current.name,current.category,current.description]):'';
      const changed=[...versions.entries()].filter(([key])=>!current||key!==baseKey);
      if(new Set(changed.map(([key])=>key)).size>1||!current&&versions.size>1)fail('uma identidade artística compartilhada foi alterada de maneiras diferentes em mais de uma sequência; nenhuma versão foi sobrescrita.');
      if(changed.length){
        const candidate=changed[0][1];
        // Sequence projections carry only the editable ficha fields. Preserve
        // project-owned relationships and future metadata when a ficha changes.
        needs.set(needId,{...(current||{}),name:candidate.name,category:candidate.category,description:candidate.description});
      }
    }
    return [...needs.values()];
  }

  function fromEditor(state) {
    const folders = new Map();
    for (const folder of state.libraryFolders || []) {
      if (!object(folder) || !id(folder.id) || folders.has(folder.id)) fail('agrupador inválido ou repetido no editor.');
      folders.set(folder.id, folder);
    }
    // Old cloud records may be the only surviving copy of a collection.
    for (const record of state.documents || []) {
      if (!id(record.folderId) || folders.has(record.folderId)) continue;
      const candidates = state.documents.filter(item => item.folderId === record.folderId && item.collection?.id === record.folderId);
      candidates.sort((a,b) => (Date.parse(b.collection.updatedAt) || 0) - (Date.parse(a.collection.updatedAt) || 0));
      folders.set(record.folderId, candidates[0]?.collection || {id:record.folderId, name:record.folderName || 'Livro', layout:record.layout});
    }
    const books = [...folders.values()].map(folder => ({
      id:folder.id, name:string(folder.name) || 'Livro', kind:folder.layout === 'canvas' ? 'board' : 'book',bookStyle:folder.bookStyle == null ? null : data(folder.bookStyle),
      planning:data(folder.storyPlanning), preservedChapterPlans:list(folder.legacyPlans).map(value => ({documentId:string(value?.documentId),title:string(value?.title) || 'Capítulo',plan:data(value?.plan)})), migratedChapterIds:list(folder.migratedDocuments), updatedAt:string(folder.updatedAt)
    }));
    const documents = (state.documents || []).map(record => {
      const book = folders.get(record.folderId);
      return {
        id:record.id, bookId:book?.id || null,
        kind:book ? (book.layout === 'canvas' ? 'section' : 'chapter') : record.isNotebook ? 'note' : 'document',
        title:string(record.title), subtitle:string(record.subtitle),
        content:{format:'heartspace-html-v1', body:string(record.body)},
        // Preserved for migration/recovery; shared planning belongs to books[].planning.
        legacyPlanning:data(record.storyPlanning),
        narrative:{entrySequenceId:string(record.narrativeEventId), sequences:list(record.narrativeSequences).map((sequence,index) => ({id:string(sequence?.id || sequence?.event_id),title:string(sequence?.title) || `Sequência ${index + 1}`,presentation:data(sequence?.presentation || sequence?.preview || sequence?.player)})), readingProfile:['script','game'].includes(record.narrativeProfile) ? 'script' : 'prose', localization:data(record.localization)},
        page:{layout:record.layout === 'canvas' ? 'canvas' : 'book', size:string(record.paperSize) || 'a4', orientation:string(record.pageOrientation) || 'portrait', margin:string(record.pageMargin) || 'normal'},
        typography:{bookStyle:record.bookStyle == null ? null : data(record.bookStyle),chapterHeading:record.chapterHeading == null ? null : data(record.chapterHeading),introSpacing:record.introSpacing ?? null,titleAlign:string(record.titleAlign) || 'left', subtitleAlign:string(record.subtitleAlign) || 'left'},
        appearance:{ambience:data(record.ambience)},
        editorial:{bookSection:record.bookSection==null?null:data(record.bookSection),marginNotes:list(record.marginNotes),status:string(record.status) || 'draft', tags:list(record.tags), notebook:record.isNotebook === true, archivedAt:string(record.archivedAt), trashedAt:string(record.trashedAt), trashedBy:string(record.trashedBy)},
        order:Number.isFinite(record.sortOrder) ? record.sortOrder : 0, updatedAt:string(record.savedAt)
      };
    });
    const presentations=(state.documents||[]).flatMap(record=>record.narrativeSequences||[]).map(sequence=>sequence?.presentation||{});
    const usesV7=state.authoringSchemaVersion>=7;
    const projectArtNeeds=usesV7?reconcileProjectArtNeeds(state,state.documents||[]):[];
    if(usesV7)for(const document of documents)for(const sequence of document.narrative.sequences){delete sequence.presentation.art_needs;sequence.presentation.art_needs_version=1;}
    const usesV6=state.authoringSchemaVersion>=6||presentations.some(presentation=>presentation.scene_ink_version===1||(presentation.elements||[]).some(element=>element?.type==='sketch')||(presentation.annotations||[]).length);
    const usesV5=state.authoringSchemaVersion>=5||presentations.some(presentation=>presentation.art_needs_version===1||(presentation.art_needs||[]).length||(presentation.elements||[]).some(element=>element?.type==='native'||element?.art_need_id)||(presentation.cues||[]).some(cue=>(cue.set||[]).some(element=>element?.type==='native'||element?.art_need_id)));
    const usesV4=state.authoringSchemaVersion>=4||presentations.some(presentation=>presentation.scene_primitives_version===1||(presentation.elements||[]).some(element=>['rectangle','ellipse','line','arrow'].includes(element?.type))||(presentation.cues||[]).some(cue=>(cue.set||[]).some(element=>['rectangle','ellipse','line','arrow'].includes(element?.type))));
    const usesV3=state.authoringSchemaVersion>=3||presentations.some(presentation=>presentation.authoring_controls_version===1||(presentation.groups||[]).some(group=>own(group,'authoring_visible')||own(group,'locked'))||(presentation.elements||[]).some(element=>own(element,'authoring_visible')||own(element,'locked')));
    const usesV2=state.authoringSchemaVersion>=2||presentations.some(presentation=>presentation.layer_groups_version===1||(presentation.groups||[]).length||(presentation.elements||[]).some(element=>element?.group_id));
    const usesV8=state.authoringSchemaVersion>=8||projectArtNeeds.some(need=>Array.isArray(need.annotation_refs)&&need.annotation_refs.length>0);
    const schemaVersion=usesV8?8:usesV7?7:usesV6?6:usesV5?5:usesV4?4:usesV3?3:usesV2?2:1;
    const usesV9=state.authoringSchemaVersion>=9||presentations.some(presentation=>presentation.visual_representations_version===1||(presentation.elements||[]).some(item=>item?.visual_representation)||(presentation.cues||[]).some(cue=>(cue.set||[]).some(item=>item?.visual_representation)));
    const usesV10=state.authoringSchemaVersion>=10||Array.isArray(state.artRepresentations)&&state.artRepresentations.length>0||presentations.some(presentation=>[...(presentation.elements||[]),...(presentation.cues||[]).flatMap(cue=>cue.set||[])].some(item=>item?.visual_representation_id));
    const finalSchemaVersion=usesV10?10:usesV9?9:schemaVersion;
    let artRepresentations=[];
    if(usesV10){
      artRepresentations=list(state.artRepresentations);
      const byId=new Map(artRepresentations.map(rep=>[rep.id,rep]));
      for(const document of documents)for(const sequence of document.narrative.sequences){
        const presentation=sequence.presentation;
        for(const item of [...(presentation.elements||[]),...(presentation.cues||[]).flatMap(cue=>cue.set||[])]){
          if(item.visual_representation){
            const rep=item.visual_representation,origin=rep.origin&&typeof rep.origin==='object'?rep.origin:null;if(!byId.has(rep.id)){const record={id:rep.id,art_need_id:'',name:rep.name||item.name||'Representação',description:'',asset:rep.asset,origin:origin?{...origin,name:item.name||origin.native_id||'Representação provisória'}:null};artRepresentations.push(record);byId.set(record.id,record);}
            item.visual_representation_id=rep.id;if(!item.visual_representation_origin&&origin?.kind==='native')item.visual_representation_origin={...origin,name:item.name||origin.native_id};delete item.visual_representation;
          }
          if(item.visual_representation_id&&!byId.has(item.visual_representation_id))fail('uma ocorrência aponta para uma representação artística inexistente.');
        }
        presentation.visual_representations_version=1;
      }
    }
    return validate({format:FORMAT, schema_version:finalSchemaVersion, project:createProject(state.project), books, documents, resources:registry(state.registry),...(usesV7?{project_art_needs_version:1,art_needs:projectArtNeeds}:{}),...(usesV8?{project_art_note_references_version:1,art_needs:projectArtNeeds.map(need=>({...need,annotation_refs:Array.isArray(need.annotation_refs)?need.annotation_refs:[]}))}:{}),...(usesV9||usesV10?{project_visual_representations_version:1}:{}),...(usesV10?{project_art_representations_version:1,art_representations:artRepresentations}:{})});
  }

  function toEditor(value) {
    const source = clone(validate(value));
    const libraryFolders = source.books.map(book => ({id:book.id, name:book.name, layout:book.kind === 'board' ? 'canvas' : 'book', bookStyle:book.bookStyle ?? null, updatedAt:book.updatedAt, storyPlanning:book.planning, legacyPlans:book.preservedChapterPlans, migratedDocuments:book.migratedChapterIds}));
    const folders = new Map(libraryFolders.map(folder => [folder.id, folder]));
    const documents = source.documents.map(document => ({
      id:document.id, folderId:document.bookId || '', folderName:folders.get(document.bookId)?.name || '', collection:null,
      bookSection:document.editorial.bookSection??null,isNotebook:document.editorial.notebook === true || document.kind === 'note', title:document.title, subtitle:document.subtitle, body:document.content.body,
      storyPlanning:document.legacyPlanning, narrativeEventId:document.narrative.entrySequenceId, narrativeSequences:document.narrative.sequences,
      narrativeProfile:document.narrative.readingProfile, localization:document.narrative.localization,
      layout:document.page.layout, paperSize:document.page.size, pageOrientation:document.page.orientation, pageMargin:document.page.margin,
      bookStyle:document.typography.bookStyle ?? null, chapterHeading:document.typography.chapterHeading ?? null, introSpacing:document.typography.introSpacing ?? null, titleAlign:document.typography.titleAlign, subtitleAlign:document.typography.subtitleAlign, ambience:document.appearance.ambience,
      marginNotes:list(document.editorial.marginNotes), status:document.editorial.status, tags:document.editorial.tags, archivedAt:document.editorial.archivedAt, trashedAt:document.editorial.trashedAt, trashedBy:document.editorial.trashedBy,
      sortOrder:document.order, savedAt:document.updatedAt
    }));
    if(source.schema_version>=10){
      const representations=new Map(source.art_representations.map(rep=>[rep.id,rep]));
      for(const document of documents)for(const sequence of document.narrativeSequences){
        const presentation=sequence.presentation;
        for(const item of [...(presentation.elements||[]),...(presentation.cues||[]).flatMap(cue=>cue.set||[])])if(item.visual_representation_id){const rep=representations.get(item.visual_representation_id);if(rep){item.visual_representation=clone(rep);if(item.visual_representation_origin?.kind==='native')item.visual_representation.origin=item.visual_representation_origin;if(item.type!=='native')item.asset=clone(rep.asset);}}
      }
    }
    if(source.schema_version>=7){
      const byNeed=new Map(source.art_needs.map(need=>[need.id,need]));
      for(const document of documents)for(const sequence of document.narrativeSequences){
        const presentation=sequence.presentation,ids=new Set([...(presentation.elements||[]),...(presentation.cues||[]).flatMap(cue=>cue.set||[])].map(item=>item?.art_need_id).filter(Boolean));
        presentation.art_needs_version=1;presentation.art_needs=[...ids].map(needId=>byNeed.get(needId)).filter(Boolean).map(clone);
      }
    }
    return {project:source.project, documents, libraryFolders, registry:source.resources, artNeeds:source.schema_version>=7?source.art_needs:[], artRepresentations:source.schema_version>=10?source.art_representations:[], authoringSchemaVersion:source.schema_version};
  }

  const syncFields = ['remoteId','projectId','remoteUpdatedAt','remoteConflict','remoteVersion','lastEditor','lastEditedAt','dirty','editRevision','remoteCreateId','syncAttempt','remoteMissing','syncError'];
  function cacheFromEditor(state) {
    const source = fromEditor(state);
    return {
      version:CACHE_VERSION, source,
      workspace:{
        activeDocumentId:string(state.activeDocumentId), selectedCollectionId:string(state.selectedCollectionId),
        books:(state.libraryFolders || []).map(folder => ({id:folder.id, expanded:folder.expanded !== false})),
        documents:(state.documents || []).map(record => ({id:record.id, favorite:record.favorite === true, activeNarrativeSequenceId:string(record.activeNarrativeSequenceId), sync:Object.fromEntries(syncFields.filter(key => own(record,key)).map(key => [key,clone(record[key])]))})),
        registrySettingsDirty:state.registrySettingsDirty === true,
        sync:clone(state.syncWorkspace || {schema_version:1,registry:{},recovery:[]})
      }
    };
  }

  function readCache(value, context = {}) {
    if (value == null) return null;
    if (!object(value)) fail('armazenamento local inválido.');
    if (value.version === CACHE_VERSION) {
      const state = toEditor(value.source);
      if (!object(value.workspace) || !Array.isArray(value.workspace.documents) || !Array.isArray(value.workspace.books)) fail('estado local incompleto.');
      if (value.workspace.sync && value.workspace.sync.schema_version !== 1) fail('estado de sincronização de versão desconhecida.');
      const documents = new Map(value.workspace.documents.map(item => [item.id,item]));
      const books = new Map(value.workspace.books.map(item => [item.id,item]));
      state.documents.forEach(record => {
        const local = documents.get(record.id);
        if (local) {
          for (const key of syncFields) if (object(local.sync) && own(local.sync,key)) record[key] = clone(local.sync[key]);
          record.favorite = local.favorite === true;
          record.activeNarrativeSequenceId = string(local.activeNarrativeSequenceId);
        }
      });
      state.libraryFolders.forEach(folder => { folder.expanded = books.get(folder.id)?.expanded !== false; });
      state.activeDocumentId = string(value.workspace.activeDocumentId);
      state.selectedCollectionId = string(value.workspace.selectedCollectionId);
      state.registrySettingsDirty = value.workspace.registrySettingsDirty === true;
      state.syncWorkspace = clone(value.workspace.sync || {schema_version:1,registry:{dirty:state.registrySettingsDirty || Object.values(state.registry).some(value => Array.isArray(value) ? value.length > 0 : Object.keys(value || {}).length > 0)},recovery:[]});
      return state;
    }
    if (value.version !== undefined && value.version !== 1 && value.version !== 2) fail('versão de armazenamento incompatível; os dados não serão substituídos.');
    let documents;
    if (value.version === 2 && Array.isArray(value.documents)) documents = clone(value.documents);
    else if (typeof value.title === 'string' && typeof value.body === 'string') documents = [{id:`document-${newId()}`, title:value.title.replace(/<[^>]*>/g, '').trim() || 'Sem título', subtitle:string(value.subtitle), body:value.body, savedAt:string(value.savedAt)}];
    else fail('armazenamento antigo não reconhecido.');
    if (documents.some(record => !object(record) || !id(record.id) || typeof record.body !== 'string')) fail('documento antigo inválido; os dados não serão substituídos.');
    if (value.libraryFolders !== undefined && !Array.isArray(value.libraryFolders)) fail('agrupadores antigos inválidos; os dados não serão substituídos.');
    const state = {project:createProject(context.project), documents, libraryFolders:list(value.libraryFolders), registry:registry(context.registry), registrySettingsDirty:context.registrySettingsDirty === true, activeDocumentId:string(value.activeDocumentId) || documents[0]?.id || '', selectedCollectionId:''};
    state.syncWorkspace = {schema_version:1,registry:{dirty:state.registrySettingsDirty || Object.values(state.registry).some(value => Array.isArray(value) ? value.length > 0 : Object.keys(value || {}).length > 0)},recovery:[]};
    // Validate before the caller writes a migrated copy. Never silently discard documents.
    fromEditor(state);
    return state;
  }

  function serialize(source) { return JSON.stringify(validate(source), null, 2); }
  function parse(text) { return clone(validate(JSON.parse(text))); }
  const api = Object.freeze({FORMAT, SCHEMA_VERSION, CACHE_VERSION, createProject, validate, promoteArtNeeds, promoteArtNoteReferences, promoteVisualRepresentations, fromEditor, toEditor, cacheFromEditor, readCache, serialize, parse});
  root.HeartspaceDocsAuthoring = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
