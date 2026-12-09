/* Portable scene/media rules shared by authoring, preview and exported games. */
(function (root) {
  function createNarrativeMedia() {
    const limits = { image:4 * 1024 * 1024, audio:8 * 1024 * 1024 };
    const extensions = { 'image/png':'png','image/jpeg':'jpg','image/webp':'webp','audio/mpeg':'mp3','audio/ogg':'ogg','audio/wav':'wav','audio/webm':'webm','audio/mp4':'m4a' };
    const validated = new Map();
    // Authoring provenance only. Playback always uses the included data/src snapshot.
    const projectRef = value => {
      if (!value || value.schema_version !== 1 || !['file','artifact'].includes(value.kind) || value.policy !== 'pinned') return null;
      const identity = text => typeof text === 'string' && text.length > 0 && text.length <= 200 && !/[\x00-\x1f\x7f]/.test(text);
      const path = value.path;
      if (!identity(value.project_id) || typeof path !== 'string' || !path || path.length > 1024 || /[\\:%?#\x00-\x1f\x7f]/.test(path) || path.split('/').some(part => !part || part === '.' || part === '..') || !/^[a-f0-9]{64}$/.test(value.sha256 || '')) return null;
      const ref = {schema_version:1,kind:value.kind,project_id:value.project_id,path,sha256:value.sha256,policy:'pinned'};
      if (value.kind === 'artifact') {
        if (!identity(value.artifact_id) || !identity(value.type) || !/^[a-z][a-z0-9_-]{0,79}$/.test(value.source_app_id || '') || !Number.isSafeInteger(value.revision) || value.revision < 1) return null;
        Object.assign(ref,{artifact_id:value.artifact_id,type:value.type,source_app_id:value.source_app_id,revision:value.revision});
      }
      return ref;
    };
    const sniff = bytes => {
      const ascii = (offset,text) => [...text].every((letter,index) => bytes[offset + index] === letter.charCodeAt(0));
      if (bytes[0] === 137 && ascii(1,'PNG\r\n\x1a\n')) return 'image/png';
      if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
      if (ascii(0,'RIFF') && ascii(8,'WEBP')) return 'image/webp';
      if (ascii(0,'RIFF') && ascii(8,'WAVE')) return 'audio/wav';
      if (ascii(0,'OggS')) return 'audio/ogg';
      if (ascii(0,'ID3') || (bytes[0] === 255 && (bytes[1] & 224) === 224)) return 'audio/mpeg';
      if (ascii(4,'ftyp')) return 'audio/mp4';
      if ([26,69,223,163].every((value,index) => bytes[index] === value)) return 'audio/webm';
      return '';
    };
    const normalize = (value,kind,packaged = false) => {
      if (!value || typeof value !== 'object') return null;
      const name = String(value.name || '').replace(/[\x00-\x1f]/g,'').slice(0,160);
      const ref = value.project_ref === undefined ? null : projectRef(value.project_ref);
      if (value.project_ref !== undefined && !ref) return null;
      const provenance = ref ? {project_ref:ref} : {};
      if (packaged && typeof value.src === 'string' && /^assets\/[a-z0-9_-]+\.(png|jpg|webp|mp3|ogg|wav|webm|m4a)$/.test(value.src)) {
        if (!extensions[value.mime] || !value.mime.startsWith(kind + '/') || !value.src.endsWith('.' + extensions[value.mime])) return null;
        return { name,mime:value.mime,src:value.src,...provenance };
      }
      if (typeof value.data !== 'string' || value.data.length > Math.ceil(limits[kind] * 4 / 3) + 100) return null;
      if (validated.has(value.data)) {
        const mime = validated.get(value.data);
        return mime.startsWith(kind + '/') ? {name,mime,data:value.data,...provenance} : null;
      }
      const match = value.data.match(/^data:([a-z]+\/[a-z0-9.+-]+);base64,([a-z0-9+/]+={0,2})$/i);
      if (!match || !extensions[match[1]] || !match[1].startsWith(kind + '/') || match[2].length % 4) return null;
      const size = match[2].length * 3 / 4 - (match[2].endsWith('==') ? 2 : match[2].endsWith('=') ? 1 : 0);
      if (size > limits[kind]) return null;
      let mime;
      try { mime = sniff(Uint8Array.from(atob(match[2].slice(0,64)),character => character.charCodeAt(0))); }
      catch (_) { return null; }
      if (mime !== match[1]) return null;
      if (validated.size >= 24) validated.delete(validated.keys().next().value);
      validated.set(value.data,mime);
      return {name,mime,data:value.data,...provenance};
    };
    const source = (value,kind) => {
      const asset = normalize(value,kind,true);
      return asset?.data || asset?.src || '';
    };
    const position = value => ['left','center','right'].includes(value) ? value : 'left';
    const viewportPresets = { '16:9':[1280,720], '4:3':[1024,768], '9:16':[720,1280], '1:1':[1080,1080] };
    const viewport = value => {
      const input = value && typeof value === 'object' ? value : {};
      const aspect = ['free','custom',...Object.keys(viewportPresets)].includes(input.aspect) ? input.aspect : 'free';
      const dimension = (candidate,fallback) => Number.isFinite(Number(candidate)) && Number(candidate) > 0 ? Math.max(320,Math.min(4096,Math.round(Number(candidate)))) : fallback;
      const [width,height] = viewportPresets[aspect] || [dimension(input.width,1280),dimension(input.height,720)];
      return {aspect,width,height};
    };
    const number = (value,fallback,min,max) => value !== null && value !== '' && Number.isFinite(Number(value)) ? Math.max(min,Math.min(max,Number(value))) : fallback;
    const has = (object,key) => Object.prototype.hasOwnProperty.call(object || {},key);
    const element = (input,index = 0) => {
      input = input && typeof input === 'object' ? input : {};
      const type = ['image','character','text','button','hotspot','rectangle','ellipse','line','arrow','native','sketch'].includes(input.type) ? input.type : 'image';
      const compact = ['text','button','hotspot'].includes(type);
      const normalized = {
        id:String(input.id || `element-${index + 1}`).replace(/[^a-z0-9_.-]/gi,'').slice(0,80) || `element-${index + 1}`,
        name:String(input.name || ({image:'Imagem',character:'Personagem',text:'Texto',button:'Botão',hotspot:'Região clicável',rectangle:'Retângulo',ellipse:'Elipse',line:'Linha',arrow:'Seta',sketch:'Esboço'})[type]).slice(0,120), type,
        choice_block_id:String(input.choice_block_id || '').slice(0,160), choice_option_id:String(input.choice_option_id || '').slice(0,160),
        parallax_x:number(input.parallax_x,0,-15,15), parallax_y:number(input.parallax_y,0,-15,15),
        asset:normalize(input.asset,'image',true), character_id:String(input.character_id || '').slice(0,160),
        text:String(input.text || '').slice(0,10000), visible:input.visible !== false,
        x:number(input.x,50,-100,200), y:number(input.y,compact ? 30 : 100,-100,200),
        width:number(input.width,type === 'button' ? 24 : compact ? 60 : 40,1,300), height:number(input.height,type === 'button' ? 10 : compact ? 20 : 65,1,300),
        scale:number(input.scale,1,.05,8), rotation:number(input.rotation,0,-360,360), opacity:number(input.opacity,1,0,1),
        flip_x:input.flip_x === true, flip_y:input.flip_y === true,
        anchor_x:number(input.anchor_x,50,0,100), anchor_y:number(input.anchor_y,compact ? 50 : 100,0,100),
        fit:['contain','cover','original'].includes(input.fit) ? input.fit : 'contain',
        focus_x:number(input.focus_x,50,0,100), focus_y:number(input.focus_y,type === 'character' ? 100 : 50,0,100),
        font_size:number(input.font_size,36,12,160), color:/^#[0-9a-f]{6}$/i.test(input.color || '') ? input.color : '#ffffff',
        align:['left','center','right'].includes(input.align) ? input.align : 'center'
      };
      const nativeIds=['door','window','table','chair','phone','book','key','box','portrait-silhouette','full-body-silhouette','group-silhouette'];
      if(type==='native') normalized.native_id=nativeIds.includes(input.native_id)?input.native_id:'box';
      if(input.visual_representation&&typeof input.visual_representation==='object'){
        const raw=input.visual_representation,origin=raw.origin&&typeof raw.origin==='object'?raw.origin:{};
        const originId=String(origin.id||'').replace(/[^a-z0-9_.-]/gi,'').slice(0,100),representationId=String(raw.id||'').replace(/[^a-z0-9_.-]/gi,'').slice(0,100);
        const originNativeIds=['door','window','table','chair','phone','book','key','box','portrait-silhouette','full-body-silhouette','group-silhouette'];
        const asset=normalize(raw.asset,'image',true);
        // Schema v10 representations are identified by the project catalog and may
        // have no origin (for example, an image imported independently). Keep the
        // occurrence projection renderable without inventing an origin identity.
        if(representationId&&(raw.kind===undefined||raw.kind==='image')&&asset){
          const nativeOrigin=origin.kind==='native'&&originNativeIds.includes(origin.native_id)?{...(originId?{id:originId}:{}),kind:'native',native_id:origin.native_id}:null;
          normalized.visual_representation={id:representationId,kind:'image',asset,...(nativeOrigin?{origin:nativeOrigin}:{})};
        }
      }
      const representationId=String(input.visual_representation_id||'').replace(/[^a-z0-9_.-]/gi,'').slice(0,100);
      if(representationId)normalized.visual_representation_id=representationId;
      if(input.visual_representation_origin&&input.visual_representation_origin.kind==='native'&&nativeIds.includes(input.visual_representation_origin.native_id))normalized.visual_representation_origin={kind:'native',native_id:input.visual_representation_origin.native_id,name:String(input.visual_representation_origin.name||'').slice(0,120),...(input.visual_representation_origin.id?{id:String(input.visual_representation_origin.id).slice(0,100)}:{})};
      const needId=String(input.art_need_id||'').replace(/[^a-z0-9_.-]/gi,'').slice(0,80);
      if(needId)normalized.art_need_id=needId;
      if (['rectangle','ellipse','line','arrow'].includes(type)) {
        normalized.fill=/^#[0-9a-f]{6}$/i.test(input.fill || '') ? input.fill.toLowerCase() : '#477b9b';
        normalized.stroke=/^#[0-9a-f]{6}$/i.test(input.stroke || '') ? input.stroke.toLowerCase() : '#f2cf72';
        normalized.stroke_width=number(input.stroke_width,2,.5,20);
        normalized.x1=number(input.x1,0,0,100); normalized.y1=number(input.y1,0,0,100);
        normalized.x2=number(input.x2,100,0,100); normalized.y2=number(input.y2,100,0,100);
      }
      if(type==='sketch'||has(input,'points')){
        normalized.stroke=/^#[0-9a-f]{6}$/i.test(input.stroke||'')?input.stroke.toLowerCase():'#f2cf72';
        normalized.stroke_width=number(input.stroke_width,2,.5,20);
        normalized.points=(Array.isArray(input.points)?input.points:[]).slice(0,2048).map(point=>({x:number(point?.x,0,0,100),y:number(point?.y,0,0,100)}));
      }
      const groupId = String(input.group_id || '').replace(/[^a-z0-9_.-]/gi,'').slice(0,80);
      if (groupId) normalized.group_id = groupId;
      if (has(input,'authoring_visible')) normalized.authoring_visible = input.authoring_visible !== false;
      if (has(input,'locked')) normalized.locked = input.locked === true;
      return normalized;
    };
    const elements = value => {
      const seen = new Set();
      return (Array.isArray(value) ? value : []).slice(0,80).map(element).filter(item => { if (seen.has(item.id)) return false; seen.add(item.id); return true; });
    };
    const sceneState = value => {
      const input = value && typeof value === 'object' ? value : {};
      const color = (candidate,fallback) => /^#[0-9a-f]{6}$/i.test(String(candidate || '')) ? String(candidate).toLowerCase() : fallback;
      const result = {
        viewport:viewport(input.viewport), // Legacy input only; current games override this with their global viewport.
        elements:elements(input.elements), dialogue_visible:input.dialogue_visible !== false,
        parallax_enabled:input.parallax_enabled === true,
        parallax_strength:number(input.parallax_strength,1,0,2), parallax_smoothing_ms:number(input.parallax_smoothing_ms,160,0,1000),
        model:['panel','subtitle','card'].includes(input.model) ? input.model : 'panel',
        position:['top','center','bottom'].includes(input.position) ? input.position : 'bottom',
        accent:color(input.accent,'#0c8ce9'),surface:color(input.surface,'#10161d'),text:color(input.text,'#edf3f7'),scene:color(input.scene,'#111923'),
        speed:[0,12,24,42].includes(Number(input.speed)) ? Number(input.speed) : 24,
        background:normalize(input.background,'image',true),music:normalize(input.music,'audio',true),
        background_fit:input.background_fit === 'contain' ? 'contain' : 'cover',
        background_focus:['top','center','bottom'].includes(input.background_focus) ? input.background_focus : 'center',
        background_dim:Number.isFinite(Number(input.background_dim)) ? Math.max(0,Math.min(.8,Number(input.background_dim))) : .3,
        portrait_position:['left','center','right'].includes(input.portrait_position) ? input.portrait_position : 'auto',
        portrait_size:[35,50,65,80].includes(Number(input.portrait_size)) ? Number(input.portrait_size) : 65,
        transition:['none','fade','slide'].includes(input.transition) ? input.transition : 'fade',
        transition_ms:[200,400,700].includes(Number(input.transition_ms)) ? Number(input.transition_ms) : 400
      };
      if (input.scene_primitives_version === 1) result.scene_primitives_version = 1;
      if (input.art_needs_version === 1) result.art_needs_version = 1;
      if (input.scene_ink_version === 1) result.scene_ink_version = 1;
      if(input.visual_representations_version===1)result.visual_representations_version=1;
      if (Array.isArray(input.art_needs)) result.art_needs=input.art_needs.slice(0,1000).filter(item=>item&&typeof item==='object').map(item=>({
        id:String(item.id||'').replace(/[^a-z0-9_.-]/gi,'').slice(0,80),name:String(item.name||'').slice(0,120),
        category:['object','character','environment','other'].includes(item.category)?item.category:'',description:String(item.description||'').slice(0,2000)
      })).filter(item=>item.id);
      return result;
    };
    const sceneKeys = Object.keys(sceneState()).filter(key => !['elements','viewport','scene_primitives_version','scene_ink_version','art_needs_version','art_needs','visual_representations_version'].includes(key));
    const elementKeys = [...new Set([...Object.keys(element()),'fill','stroke','stroke_width','x1','y1','x2','y2','points','group_id','art_need_id','native_id','visual_representation','visual_representation_id','visual_representation_origin'])].filter(key => key !== 'id' && !['authoring_visible','locked'].includes(key));
    const elementId = value => String(value || '').replace(/[^a-z0-9_.-]/gi,'').slice(0,80);
    const idList = value => [...new Set((Array.isArray(value) ? value : []).slice(0,80).map(elementId).filter(Boolean))];
    const motionKeys = ['x','y','width','height','scale','rotation','opacity','anchor_x','anchor_y'];
    const motionEasings = {'linear':'linear','ease':'ease','ease-in':'ease-in','ease-out':'ease-out','ease-in-out':'ease-in-out','back':'cubic-bezier(.34,1.56,.64,1)'};
    const sceneAnimations = value => {
      const tracks = new Map();
      (Array.isArray(value) ? value : []).slice(0,80).forEach(raw => {
        const element_id = elementId(raw?.element_id); if (!element_id) return;
        const frames = new Map();
        (Array.isArray(raw.keyframes) ? raw.keyframes : []).slice(0,32).forEach(frame => {
          if (!frame || !Number.isFinite(Number(frame.at)) || Number(frame.at) < 0 || Number(frame.at) >= 100) return;
          const at = Math.round(Number(frame.at)), normalized = element(frame);
          if (at >= 100) return;
          frames.set(at,{at,...Object.fromEntries(motionKeys.filter(key => has(frame,key)).map(key => [key,normalized[key]]))});
        });
        tracks.set(element_id,{element_id,enabled:raw.enabled !== false,duration_ms:Math.round(number(raw.duration_ms,700,50,60000)),delay_ms:Math.round(number(raw.delay_ms,0,0,60000)),
          easing:has(motionEasings,raw.easing) ? raw.easing : 'ease-in-out',keyframes:[...frames.values()].sort((left,right) => left.at - right.at)});
      });
      return [...tracks.values()];
    };
    const sceneCues = input => {
      const byBlock = new Map();
      (Array.isArray(input) ? input : []).slice(0,1000).forEach(raw => {
        const block_id = String(raw?.block_id || '').slice(0,160); if (!block_id) return;
        const settings = sceneState(raw.settings), patches = new Map();
        (Array.isArray(raw.set) ? raw.set : []).slice(0,80).forEach(patch => {
          const id = elementId(patch?.id); if (!id) return;
          const normalized = element(patch);
          patches.set(id,{id,...Object.fromEntries(elementKeys.filter(key => has(patch,key)).map(key => [key,normalized[key]]))});
        });
        byBlock.set(block_id,{
          block_id,reset:raw.reset === true,animations:sceneAnimations(raw.animations),
          settings:Object.fromEntries(sceneKeys.filter(key => has(raw.settings,key)).map(key => [key,settings[key]])),
          set:[...patches.values()],remove:idList(raw.remove),order:Array.isArray(raw.order) ? idList(raw.order) : null
        });
      });
      return [...byBlock.values()];
    };
    const layerGroups = value => {
      const ids = new Set(), groups = [];
      (Array.isArray(value) ? value : []).slice(0,80).forEach(raw => {
        const id = elementId(raw?.id), parent_id = raw?.parent_id ? elementId(raw.parent_id) : '';
        if (!id || ids.has(id)) return;
        ids.add(id);
        const group={id,name:String(raw?.name || 'Grupo').trim().slice(0,120) || 'Grupo',parent_id,element_ids:idList(raw?.element_ids)};
        if (has(raw,'authoring_visible')) group.authoring_visible=raw.authoring_visible!==false;
        if (has(raw,'locked')) group.locked=raw.locked===true;
        groups.push(group);
      });
      const groupIds = new Set(groups.map(group => group.id));
      return groups.filter(group => (!group.parent_id || groupIds.has(group.parent_id)) && !group.element_ids.some(id => groupIds.has(id)));
    };
    const presentation = value => {
      const input = value && typeof value === 'object' ? value : {}, result = {...sceneState(input),cues:sceneCues(input.cues)};
      if (input.scene_primitives_version === 1) result.scene_primitives_version = 1;
      if (input.layer_groups_version === 1) result.layer_groups_version = 1;
      if (input.authoring_controls_version === 1) result.authoring_controls_version = 1;
      if (Object.prototype.hasOwnProperty.call(input,'groups') || input.layer_groups_version === 1) result.groups = layerGroups(input.groups);
      if(input.art_needs_version===1)result.art_needs_version=1;
      if(Array.isArray(input.art_needs))result.art_needs=sceneState(input).art_needs||[];
      if(input.scene_ink_version===1)result.scene_ink_version=1;
      if(input.visual_representations_version===1)result.visual_representations_version=1;
      if(typeof input.annotations_visible==='boolean')result.annotations_visible=input.annotations_visible;
      if(Array.isArray(input.annotations))result.annotations=input.annotations.slice(0,500).filter(item=>item&&typeof item==='object').map(item=>({
        id:String(item.id||'').replace(/[^a-z0-9_.-]/gi,'').slice(0,80),type:['arrow','note','mark'].includes(item.type)?item.type:'note',
        x:number(item.x,0,0,100),y:number(item.y,0,0,100),width:number(item.width,0,item.type==='arrow'?-100:0,100),height:number(item.height,0,item.type==='arrow'?-100:0,100),
        color:/^#[0-9a-f]{6}$/i.test(item.color||'')?item.color.toLowerCase():'#f2cf72',text:String(item.text||'').slice(0,1000),
        ...(item.anchor_element_id?{anchor_element_id:String(item.anchor_element_id).replace(/[^a-z0-9_.-]/gi,'').slice(0,80),anchor:{x:number(item.anchor?.x,50,-300,300),y:number(item.anchor?.y,50,-300,300)}}:{})
      })).filter(item=>item.id);
      return result;
    };
    const same = (left,right) => left === right || Boolean(left && right && typeof left === 'object' && typeof right === 'object' && Object.keys(left).length === Object.keys(right).length && Object.keys(left).every(key => has(right,key) && left[key] === right[key]));
    const sceneDiff = (previous,next) => {
      const before = sceneState(previous), after = sceneState(next), byId = new Map(before.elements.map(item => [item.id,item]));
      return {
        reset:false,
        settings:Object.fromEntries(sceneKeys.filter(key => !same(before[key],after[key])).map(key => [key,after[key]])),
        set:after.elements.flatMap(item => {
          const old = byId.get(item.id);
          const values = Object.fromEntries(elementKeys.filter(key => key !== 'group_id' && (!old || !same(old[key],item[key]))).map(key => [key,item[key]]));
          return Object.keys(values).length ? [{id:item.id,...values}] : [];
        }),
        remove:before.elements.filter(item => !after.elements.some(candidate => candidate.id === item.id)).map(item => item.id),
        order:same(before.elements.map(item => item.id),after.elements.map(item => item.id)) ? null : after.elements.map(item => item.id)
      };
    };
    const preserveSceneCueOverrides = (patch,existing,resolved) => {
      const cue=sceneCues(existing?[existing]:[])[0];if(!cue)return patch;
      const elements=new Map(sceneState(resolved).elements.map(item=>[item.id,item]));
      const entries=new Map((patch.set||[]).map(item=>[item.id,{...item}]));
      for(const prior of cue.set){
        const current=elements.get(prior.id);if(!current)continue;
        const next=entries.get(prior.id)||{id:prior.id};
        for(const key of Object.keys(prior))if(key!=='id'&&!has(next,key)&&has(current,key))next[key]=current[key];
        entries.set(prior.id,next);
      }
      patch.set=[...entries.values()];return patch;
    };
    const removeSceneCueProperty = (input,blockId,elementId,property) => {
      const result=presentation(input),cue=result.cues.find(item=>item.block_id===blockId);if(!cue)return result;
      const patch=cue.set.find(item=>item.id===elementId);if(!patch||!has(patch,property))return result;
      delete patch[property];cue.set=cue.set.filter(item=>item.id!==elementId||Object.keys(item).some(key=>key!=='id'));
      result.cues=result.cues.filter(item=>item.block_id!==blockId||item.reset||item.animations.length||Object.keys(item.settings).length||item.set.length||item.remove.length||item.order);
      return result;
    };
    const applySceneCue = (current,cue,base) => {
      const start = cue.reset ? sceneState(base) : sceneState(current);
      const byId = new Map(start.elements.filter(item => !cue.remove.includes(item.id)).map(item => [item.id,item]));
      cue.set.forEach(patch => {
        // A transform of a removed base element must not recreate an empty image.
        if (byId.has(patch.id) || has(patch,'type')) byId.set(patch.id,element({...byId.get(patch.id),...patch}));
      });
      const rank = new Map((cue.order || []).map((id,index) => [id,index]));
      const list = [...byId.values()];
      if (cue.order) list.sort((left,right) => (rank.get(left.id) ?? 1000) - (rank.get(right.id) ?? 1000));
      return sceneState({...start,...cue.settings,elements:list});
    };
    const resolveScene = (raw,nodes = [],index = -1) => {
      const base = sceneState(raw), cues = new Map(sceneCues(raw?.cues).map(cue => [cue.block_id,cue]));
      let current = base;
      const end = Math.min(nodes.length - 1,Number.isFinite(index) ? Math.floor(index) : -1);
      for (let cursor = 0; cursor <= end; cursor += 1) {
        const cue = cues.get(nodes[cursor]?.id);
        if (cue) current = applySceneCue(current,cue,base);
      }
      return current;
    };
    const sceneMotion = (raw,nodes = [],index = -1) => {
      const cue = sceneCues(raw?.cues).find(item => item.block_id === nodes[index]?.id);
      const before = resolveScene(raw,nodes,index - 1), after = resolveScene(raw,nodes,index);
      const tracks = (cue?.animations || []).filter(track => track.enabled).flatMap(track => {
        const old = before.elements.find(item => item.id === track.element_id);
        const target = after.elements.find(item => item.id === track.element_id);
        if ((!old?.visible && !target?.visible) || (!old && !target)) return [];
        const from = {...(old || target),opacity:old?.visible ? old.opacity : 0};
        const to = {...(target || old),opacity:target?.visible ? target.opacity : 0};
        const initial = track.keyframes.find(frame => frame.at === 0);
        const pose = item => Object.fromEntries(motionKeys.map(key => [key,item[key]]));
        const first = {...from,...initial};
        return [{...track,from:old || target,to:target || null,
          frames:[{at:0,...pose(first)},...track.keyframes.filter(frame => frame.at > 0).map(frame => ({...pose(first),...frame})),{at:100,...pose(to)}]}];
      });
      return {before,after,tracks,duration:tracks.reduce((max,track) => Math.max(max,track.delay_ms + track.duration_ms),0)};
    };
    const resolveSceneCharacter = (nodes = [],index = -1,characters = []) => {
      let cursor = Math.min(index,nodes.length - 1);
      while (cursor >= 0 && ['pause','signal'].includes(nodes[cursor]?.type)) cursor -= 1;
      const node = nodes[cursor];
      return node?.type === 'dialogue' ? characters.find(character => character.id === node.character_id) || null : null;
    };
    const sceneStates = raw => {
      const base = presentation(raw);
      return [sceneState(base),...base.cues.map(cue => ({...cue.settings,elements:cue.set}))];
    };
    const sceneInteractionIssues = (raw,nodes = []) => {
      const base = sceneState(raw), cues = new Map(sceneCues(raw?.cues).map(cue => [cue.block_id,cue]));
      const issues = [], seen = new Set();
      const nodesById = new Map();
      nodes.forEach(node => { const group = nodesById.get(node.id) || []; group.push(node); nodesById.set(node.id,group); });
      const inspect = state => state.elements.forEach(item => {
        const linked = Boolean(item.choice_block_id || item.choice_option_id);
        if (!linked && (!item.visible || !['button','hotspot'].includes(item.type))) return;
        const key = JSON.stringify([item.id,item.choice_block_id,item.choice_option_id]);
        if (seen.has(key)) return;
        seen.add(key);
        const matches = nodesById.get(item.choice_block_id) || [];
        const options = matches.length === 1 && matches[0].type === 'choice' ? (matches[0].options || []).filter(option => option.id && option.id === item.choice_option_id) : [];
        const reason = !linked ? 'unlinked' : matches.length > 1 || options.length > 1 ? 'ambiguous' : matches.length !== 1 || options.length !== 1 ? 'missing' : '';
        if (!reason) return;
        issues.push({element_id:item.id,name:item.name,reason});
      });
      let state = base;
      if (!nodes.length) inspect(state);
      nodes.forEach(node => { const cue = cues.get(node.id); if (cue) state = applySceneCue(state,cue,base); inspect(state); });
      return issues;
    };
    const orientation = value => ['landscape','landscape-left','portrait'].includes(value) ? value : 'auto';
    const listenMedia = (query,listener) => {
      if (query?.addEventListener) { query.addEventListener('change',listener); return () => query.removeEventListener('change',listener); }
      query?.addListener?.(listener); return () => query?.removeListener?.(listener);
    };
    const frameClock = win => ({
      request:win.requestAnimationFrame ? callback => win.requestAnimationFrame(callback) : callback => win.setTimeout(() => callback(Date.now()),16),
      cancel:win.cancelAnimationFrame ? id => win.cancelAnimationFrame(id) : id => win.clearTimeout(id)
    });
    // Rotate the application frame, never the authored scene or the operating system.
    const createOrientation = (frame,options = {}) => {
      const doc = frame.ownerDocument, win = doc.defaultView, clock = frameClock(win);
      const host = doc.createElement('div'); host.className = 'player-orientation-host';
      frame.before(host); host.append(frame); frame.classList.add('player-orientation-frame');
      let mode = orientation(options.mode), pending = 0;
      const fit = () => {
        const width = host.clientWidth, height = host.clientHeight;
        if (!width || !height) return;
        const sideways = mode.startsWith('landscape') && height > width || mode === 'portrait' && width > height;
        const angle = sideways ? mode === 'landscape-left' ? -90 : 90 : 0;
        frame.dataset.playerRotation = String(angle); host.dataset.orientation = mode;
        frame.style.width = `${sideways ? height : width}px`; frame.style.height = `${sideways ? width : height}px`;
        frame.style.transform = angle === 90 ? `translateX(${width}px) rotate(90deg)` : angle === -90 ? `translateY(${height}px) rotate(-90deg)` : 'translate(0,0)';
        frame.style.setProperty('--player-width',`${sideways ? height : width}px`);
        frame.style.setProperty('--player-height',`${sideways ? width : height}px`);
        options.onResize?.();
      };
      const schedule = () => { clock.cancel(pending); pending = clock.request(fit); };
      const observer = win.ResizeObserver ? new win.ResizeObserver(schedule) : null; observer?.observe(host);
      win.addEventListener('resize',schedule); win.addEventListener('orientationchange',schedule);
      win.visualViewport?.addEventListener('resize',schedule);
      fit(); schedule();
      return {host,fit:schedule,set:value => { mode = orientation(value); fit(); schedule(); },
        dispose:() => { clock.cancel(pending); observer?.disconnect(); win.removeEventListener('resize',schedule); win.removeEventListener('orientationchange',schedule); win.visualViewport?.removeEventListener('resize',schedule); frame.classList.remove('player-orientation-frame'); ['width','height','transform','--player-width','--player-height'].forEach(name => frame.style.removeProperty(name)); delete frame.dataset.playerRotation; host.replaceWith(frame); }};
    };
    // An in-frame modal also rotates with the player. It works without HTMLDialogElement.
    const createPlayerDialog = (dialog,background) => {
      const doc = dialog.ownerDocument;
      const previousAriaHidden = background.getAttribute('aria-hidden'), previousInert = Boolean(background.inert);
      const overlay = doc.createElement('div'); overlay.className = 'player-modal-overlay'; overlay.hidden = true;
      dialog.before(overlay); overlay.append(dialog); dialog.hidden = true;
      dialog.setAttribute('role','dialog'); dialog.setAttribute('aria-modal','true');
      let opened = false;
      const controls = () => [...dialog.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')].filter(node => !node.disabled && node.tabIndex >= 0 && node.getClientRects().length);
      const focusFirst = () => (controls()[0] || dialog).focus({preventScroll:true});
      const keydown = event => {
        if (!opened) return;
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); api.close(); }
        else if (event.key === 'Tab') {
          const items = controls(), first = items[0], last = items[items.length - 1];
          if (!items.length) { event.preventDefault(); dialog.focus(); }
          else if (event.shiftKey && (doc.activeElement === first || !dialog.contains(doc.activeElement))) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && (doc.activeElement === last || !dialog.contains(doc.activeElement))) { event.preventDefault(); first.focus(); }
        }
      };
      const focusin = event => { if (opened && !dialog.contains(event.target)) focusFirst(); };
      const blockBackground = event => { if (opened && background.contains(event.target)) { event.preventDefault(); event.stopPropagation(); focusFirst(); } };
      doc.addEventListener('keydown',keydown,true); doc.addEventListener('focusin',focusin); background.addEventListener('click',blockBackground,true);
      dialog.tabIndex = -1;
      const api = {get open() { return opened; },showModal:() => { opened = true; overlay.hidden = dialog.hidden = false; dialog.setAttribute('open',''); focusFirst(); background.setAttribute('aria-hidden','true'); background.inert = true; },
        close:() => { if (!opened) return; opened = false; overlay.hidden = dialog.hidden = true; dialog.removeAttribute('open'); if (previousAriaHidden === null) background.removeAttribute('aria-hidden'); else background.setAttribute('aria-hidden',previousAriaHidden); background.inert = previousInert; dialog.dispatchEvent(new doc.defaultView.Event('close')); }};
      return api;
    };
    const playerProfile = value => value === 'eink' ? 'eink' : 'standard';
    const createViewport = (surface,options = {}) => {
      const doc = surface.ownerDocument, win = doc.defaultView, clock = frameClock(win);
      const host = doc.createElement('div'); host.className = 'scene-viewport'; host.dataset.sceneHost = options.kind || 'player';
      surface.before(host); host.append(surface); surface.classList.add('scene-canvas');
      const guide = doc.createElement('div'); guide.className = 'scene-safe-area'; guide.setAttribute('aria-hidden','true'); guide.hidden = true; surface.append(guide);
      const readerArt = doc.createElement('div'); readerArt.className = 'scene-reader-art';
      let value = presentation(), frame = 0, profile = 'standard', readingPanel = options.panel || null, manualScale = null;
      const layout = () => {
        host.dataset.sceneProfile = surface.dataset.sceneProfile = profile;
        // The authoring sample always represents the configured scene frame.
        // Its size must not be inferred from dialogue or artwork content when
        // the player's aspect mode is free; the player itself remains fluid.
        const fixed = options.kind === 'sample' || profile === 'eink' || value.viewport.aspect !== 'free';
        host.dataset.sceneFixed = surface.dataset.sceneFixed = String(fixed);
        if (profile === 'eink') {
          if (readerArt.parentElement !== host) host.prepend(readerArt);
          if (surface.parentElement !== readerArt) readerArt.append(surface);
          if (readingPanel && readingPanel.parentElement !== host) host.append(readingPanel);
          readerArt.style.aspectRatio = `${value.viewport.width} / ${value.viewport.height}`;
        } else {
          if (surface.parentElement !== host) host.prepend(surface);
          if (readingPanel && readingPanel.parentElement !== surface) surface.append(readingPanel);
          readerArt.remove();
        }
      };
      const fit = () => {
        host.hidden = surface.hidden;
        if (profile === 'eink') readerArt.hidden = surface.dataset.sceneArtwork === 'false';
        const fixed = options.kind === 'sample' || profile === 'eink' || value.viewport.aspect !== 'free';
        if (surface.hidden || !fixed) return;
        if (profile === 'eink') readerArt.style.height = `${Math.max(120,Math.min(host.clientWidth * value.viewport.height / value.viewport.width,host.clientHeight / 2))}px`;
        const frameHost = profile === 'eink' ? readerArt : host;
        const width = frameHost.clientWidth, height = frameHost.clientHeight;
        if (!width || !height) return;
        const fitScale = Math.min(width / value.viewport.width,height / value.viewport.height);
        const scale = manualScale === null ? fitScale : manualScale;
        surface.style.setProperty('--frame-scale',String(scale));
        surface.style.setProperty('--frame-left',`${Math.max(0,(width - value.viewport.width * scale) / 2)}px`);
        surface.style.setProperty('--frame-top',`${Math.max(0,(height - value.viewport.height * scale) / 2)}px`);
      };
      const schedule = () => { clock.cancel(frame); frame = clock.request(fit); };
      const observer = win.ResizeObserver ? new win.ResizeObserver(schedule) : null; observer?.observe(host); observer?.observe(readerArt);
      const visibilityObserver = win.MutationObserver ? new win.MutationObserver(schedule) : null; visibilityObserver?.observe(surface,{attributes:true,attributeFilter:['hidden','data-scene-artwork']});
      win.addEventListener('resize',schedule);
      const update = raw => {
        value = presentation(raw);
        layout();
        surface.dataset.model = value.model; surface.dataset.position = value.position;
        surface.style.setProperty('--frame-width',`${value.viewport.width}px`);
        surface.style.setProperty('--frame-height',`${value.viewport.height}px`);
        Object.entries({accent:value.accent,surface:value.surface,text:value.text,scene:value.scene}).forEach(([key,color]) => surface.style.setProperty(`--frame-${key}`,color));
        fit(); schedule();
      };
      update(value);
      return {host,guide,update,fit:schedule,get panel() { return readingPanel; },
        setViewScale:raw => { manualScale = Number.isFinite(raw) && raw > 0 ? Math.max(.03,Math.min(4,raw)) : null; fit(); schedule(); },
        getViewScale:() => manualScale,
        setProfile:raw => { profile = playerProfile(raw); layout(); fit(); schedule(); },
        setReadingPanel:panel => { if (readingPanel !== panel && readingPanel?.parentElement === host) readingPanel.remove(); readingPanel = panel || null; layout(); schedule(); },
        setGuide:enabled => { guide.hidden = !Boolean(enabled); },
        dispose:() => { profile = 'standard'; layout(); clock.cancel(frame); observer?.disconnect(); visibilityObserver?.disconnect(); win.removeEventListener('resize',schedule); guide.remove(); host.replaceWith(surface); surface.classList.remove('scene-canvas'); delete surface.dataset.sceneFixed; delete surface.dataset.sceneProfile; }};
    };
    const createPlayerShell = (container,options = {}) => {
      const doc = container.ownerDocument, win = doc.defaultView, fullscreenRoot = options.fullscreenRoot || doc.documentElement;
      container.classList.add('narrative-player-shell');
      const reveal = doc.createElement('button'); reveal.type = 'button'; reveal.className = 'player-interface-reveal'; reveal.textContent = 'Mostrar interface'; reveal.hidden = true;
      reveal.setAttribute('aria-label','Mostrar interface · H ou Esc');
      reveal.setAttribute('aria-keyshortcuts','H Escape');
      const notice = doc.createElement('div'); notice.className = 'player-shell-notice'; notice.setAttribute('role','status'); notice.hidden = true;
      (options.overlayHost || container).append(reveal,notice);
      let hidden = false, noticeTimer = 0, enteredFullscreen = false, busy = false;
      const active = () => options.isActive?.() !== false;
      const tell = message => {
        win.clearTimeout(noticeTimer); notice.textContent = message; notice.hidden = false;
        if (container.dataset.playerProfile !== 'eink') noticeTimer = win.setTimeout(() => { notice.hidden = true; },5500);
      };
      const sync = () => {
        const full = doc.fullscreenElement === fullscreenRoot;
        container.querySelectorAll('[data-player-fullscreen]').forEach(button => {
          button.textContent = full ? 'Sair da tela cheia' : 'Tela cheia'; button.setAttribute('aria-pressed',String(full));
          button.setAttribute('aria-keyshortcuts','F');
          button.disabled = busy || typeof fullscreenRoot.requestFullscreen !== 'function' || doc.fullscreenEnabled === false;
          button.title = button.disabled ? 'Tela cheia indisponível neste navegador ou incorporação. Use Ocultar interface.' : 'Tela cheia · F';
        });
        container.querySelectorAll('[data-player-chrome]').forEach(button => { button.textContent = hidden ? 'Mostrar interface' : 'Ocultar interface'; button.setAttribute('aria-pressed',String(hidden)); button.setAttribute('aria-keyshortcuts','H'); button.title = 'Alternar interface · H'; });
      };
      const setChromeHidden = (value,announce = false) => {
        const focused = doc.activeElement;
        hidden = Boolean(value); container.dataset.playerChromeHidden = String(hidden); reveal.hidden = !hidden; reveal.classList.remove('player-reveal-visible');
        if (!hidden) { win.clearTimeout(noticeTimer); notice.hidden = true; }
        sync(); options.onResize?.(); options.onChromeChange?.(hidden);
        if (!options.isModalOpen?.() && (hidden && focused?.closest('[data-player-chrome-ui],[data-player-minimal-control],[data-player-chrome],[data-player-fullscreen]') || focused === reveal && !hidden)) options.focusTarget?.()?.focus({preventScroll:true});
        if (announce && hidden) tell('Interface oculta. Pressione H ou Esc, ou toque no canto superior direito, para mostrar os controles.');
      };
      const toggleFullscreen = async () => {
        if (!active() || busy) return;
        if (doc.fullscreenElement === fullscreenRoot) { try { await doc.exitFullscreen(); } catch (_) { tell('Use Esc ou o controle do navegador para sair da tela cheia.'); } return; }
        if (typeof fullscreenRoot.requestFullscreen !== 'function' || doc.fullscreenEnabled === false) { setChromeHidden(true); tell('Tela cheia indisponível. A interface está oculta; use H, Esc ou o canto superior direito para mostrar.'); return; }
        busy = true; setChromeHidden(true);
        try {
          await fullscreenRoot.requestFullscreen({navigationUI:'hide'}); enteredFullscreen = doc.fullscreenElement === fullscreenRoot;
          if (!active()) { await doc.exitFullscreen(); enteredFullscreen = false; }
          else tell('H mostra a interface. Esc sai da tela cheia. No toque, use o canto superior direito.');
        } catch (_) { if (active()) tell('O navegador não permitiu tela cheia. A interface está oculta; use H, Esc ou o canto superior direito para mostrar.'); }
        finally { busy = false; sync(); }
      };
      const fullscreenChanged = () => {
        if (doc.fullscreenElement !== fullscreenRoot) { if (enteredFullscreen && active()) setChromeHidden(false); enteredFullscreen = false; }
        sync(); options.onResize?.();
      };
      const click = event => {
        if (event.target.closest('[data-player-fullscreen]')) { event.preventDefault(); event.stopPropagation(); void toggleFullscreen(); }
        else if (event.target.closest('[data-player-chrome]') || event.target === reveal) { event.preventDefault(); event.stopPropagation(); setChromeHidden(!hidden,true); }
        else if (container.dataset.playerProfile === 'eink' && event.target.closest('button')) notice.hidden = true;
      };
      const handleKey = event => {
        if (!active() || event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.target.closest?.('input,textarea,select,[contenteditable=true]')) return false;
        const key = event.key.toLowerCase();
        const consume = () => { event.preventDefault(); event.stopPropagation(); };
        if (key === 'f') { consume(); void toggleFullscreen(); return true; }
        if (key === 'h') { consume(); setChromeHidden(!hidden,true); return true; }
        if (key === 'escape' && doc.fullscreenElement === fullscreenRoot) { consume(); void toggleFullscreen(); return true; }
        if (key === 'escape' && hidden) { consume(); setChromeHidden(false); return true; }
        return false;
      };
      const close = () => {
        win.clearTimeout(noticeTimer); notice.hidden = true; setChromeHidden(false);
        if (enteredFullscreen && doc.fullscreenElement === fullscreenRoot) void doc.exitFullscreen().catch(() => {});
        enteredFullscreen = false;
      };
      reveal.addEventListener('pointerenter',() => reveal.classList.add('player-reveal-visible'));
      reveal.addEventListener('pointerleave',() => reveal.classList.remove('player-reveal-visible'));
      container.addEventListener('click',click); doc.addEventListener('fullscreenchange',fullscreenChanged); sync();
      return {setChromeHidden,toggleFullscreen,handleKey,tell,close,
        dispose:() => { close(); container.removeEventListener('click',click); doc.removeEventListener('fullscreenchange',fullscreenChanged); reveal.remove(); notice.remove(); container.classList.remove('narrative-player-shell'); delete container.dataset.playerChromeHidden; }};
    };
    const createScene = (container,options = {}) => {
      const doc = container.ownerDocument || document;
      const layer = doc.createElement('div'); layer.className = 'narrative-scene-media'; layer.setAttribute('aria-hidden','true');
      const shade = doc.createElement('div'); shade.className = 'scene-shade';
      const audio = doc.createElement('audio'); audio.loop = true; audio.preload = 'none'; audio.hidden = true;
      let background = doc.createElement('img'), portrait = doc.createElement('img');
      background.className = 'scene-background'; portrait.className = 'scene-portrait'; background.alt = ''; portrait.alt = '';
      background.hidden = true; portrait.hidden = true;
      const objects = doc.createElement('div'); objects.className = 'scene-elements-layer';
      // Text elements carry content, while the legacy art is decorative.
      layer.removeAttribute('aria-hidden');
      [background,shade,portrait].forEach(node => node.setAttribute('aria-hidden','true'));
      layer.append(background,shade,portrait,objects,audio); container.prepend(layer);
      const elementNodes = new Map();
      let finalElements = new Map(), interactionNode = null, interactionOptions = [];
      const win = doc.defaultView, clock = frameClock(win);
      let parallaxSettings = {enabled:false,strength:1,smoothing:160}, parallaxElements = new Map(), parallaxPreview = false;
      let parallaxFrame = 0, parallaxTime = 0, parallaxHeld = false, parallaxDisposed = false;
      let parallaxWidth = 0, parallaxHeight = 0;
      const parallaxTarget = {x:0,y:0}, parallaxCurrent = {x:0,y:0};
      const hoverPointer = win.matchMedia?.('(any-hover: hover) and (any-pointer: fine)');
      const parallaxSupported = win.CSS?.supports?.('translate','1px 1px') === true;
      const canParallax = () => !parallaxDisposed && parallaxSettings.enabled && parallaxSettings.strength > 0 && parallaxElements.size > 0 &&
        (options.authoring ? parallaxPreview : active) && !doc.hidden && !options.reducedMotion?.() && hoverPointer?.matches && parallaxSupported;
      // Independent translation composes with timeline transforms and carries the hit target too.
      const paintParallax = () => elementNodes.forEach((node,id) => {
        const item = parallaxElements.get(id);
        if (!item || (!parallaxCurrent.x && !parallaxCurrent.y)) { node.style.removeProperty('translate'); return; }
        const x = -parallaxCurrent.x * item.parallax_x * parallaxWidth * parallaxSettings.strength / 100;
        const y = -parallaxCurrent.y * item.parallax_y * parallaxHeight * parallaxSettings.strength / 100;
        node.style.translate = `${x}px ${y}px`;
      });
      const resetParallax = () => {
        clock.cancel(parallaxFrame); parallaxFrame = 0; parallaxTime = 0; parallaxHeld = false;
        parallaxTarget.x = parallaxTarget.y = parallaxCurrent.x = parallaxCurrent.y = 0; paintParallax();
      };
      const tickParallax = time => {
        parallaxFrame = 0;
        if (!canParallax()) { resetParallax(); return; }
        if (parallaxHeld) return;
        const elapsed = Math.max(0,Math.min(64,parallaxTime ? time - parallaxTime : 16)); parallaxTime = time;
        const amount = parallaxSettings.smoothing ? 1 - Math.exp(-elapsed / parallaxSettings.smoothing) : 1;
        parallaxCurrent.x += (parallaxTarget.x - parallaxCurrent.x) * amount;
        parallaxCurrent.y += (parallaxTarget.y - parallaxCurrent.y) * amount;
        const settled = Math.max(Math.abs(parallaxTarget.x - parallaxCurrent.x),Math.abs(parallaxTarget.y - parallaxCurrent.y)) < .0005;
        if (settled) { parallaxCurrent.x = parallaxTarget.x; parallaxCurrent.y = parallaxTarget.y; }
        paintParallax();
        if (!settled) parallaxFrame = clock.request(tickParallax); else parallaxTime = 0;
      };
      const scheduleParallax = () => {
        if (!canParallax()) { resetParallax(); return; }
        if (!parallaxHeld && !parallaxFrame) parallaxFrame = clock.request(tickParallax);
      };
      const leaveParallax = () => { parallaxTarget.x = parallaxTarget.y = 0; scheduleParallax(); };
      const moveParallax = event => {
        if (event.pointerType === 'touch') { resetParallax(); return; }
        if (!['mouse','pen'].includes(event.pointerType) || event.buttons || !canParallax()) return;
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height || event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) { leaveParallax(); return; }
        parallaxWidth = container.clientWidth; parallaxHeight = container.clientHeight;
        const x = (event.clientX - rect.left) / rect.width, y = (event.clientY - rect.top) / rect.height;
        const rotation = Number(container.closest('.player-orientation-frame')?.dataset.playerRotation) || 0;
        const localX = rotation === 90 ? y : rotation === -90 ? 1 - y : x;
        const localY = rotation === 90 ? 1 - x : rotation === -90 ? x : y;
        parallaxTarget.x = Math.max(-1,Math.min(1,localX * 2 - 1));
        parallaxTarget.y = Math.max(-1,Math.min(1,localY * 2 - 1)); scheduleParallax();
      };
      const holdParallax = event => {
        if (event.pointerType === 'touch') { resetParallax(); return; }
        if (!['mouse','pen'].includes(event.pointerType) || !canParallax()) return;
        parallaxHeld = true; clock.cancel(parallaxFrame); parallaxFrame = 0; parallaxTime = 0;
      };
      const releaseParallax = event => { if (parallaxHeld) { parallaxHeld = false; moveParallax(event); scheduleParallax(); } };
      const measureParallax = () => { parallaxWidth = container.clientWidth; parallaxHeight = container.clientHeight; paintParallax(); };
      container.addEventListener('pointermove',moveParallax,{passive:true});
      container.addEventListener('pointerleave',leaveParallax,{passive:true});
      container.addEventListener('pointerdown',holdParallax,{passive:true});
      container.addEventListener('pointercancel',resetParallax,{passive:true});
      win.addEventListener('pointerup',releaseParallax,{passive:true});
      win.addEventListener('blur',resetParallax);
      win.addEventListener('resize',measureParallax);
      doc.addEventListener('visibilitychange',resetParallax);
      const unlistenHover = listenMedia(hoverPointer,resetParallax);
      const parallaxObserver = typeof win.ResizeObserver === 'function' ? new win.ResizeObserver(measureParallax) : null;
      parallaxObserver?.observe(container);
      let motion = null, motionFrame = 0, motionClock = null, motionPlaying = false, motionSuspended = false, motionGeneration = 0;
      const moving = new Map();
      const transform = item => `translate(${-item.anchor_x}%,${-item.anchor_y}%) rotate(${item.rotation}deg) scale(${item.scale})`;
      const motionStyle = item => ({left:`${item.x}%`,top:`${item.y}%`,width:`${item.width}%`,height:`${item.height}%`,transform:transform(item),transformOrigin:`${item.anchor_x}% ${item.anchor_y}%`,opacity:item.opacity});
      const motionTime = () => motionClock ? Math.max(0,Math.min(motion?.duration || 0,Number(motionClock.currentTime) || 0)) : 0;
      const interactionOption = item => {
        if (!item?.choice_option_id || interactionNode?.type !== 'choice' || item.choice_block_id !== interactionNode.id) return null;
        const matches = interactionOptions.filter(option => option.id === item.choice_option_id);
        return matches.length === 1 ? matches[0] : null;
      };
      const refreshInteractions = () => {
        elementNodes.forEach((node,id) => {
          const item = finalElements.get(id), option = interactionOption(item);
          const linked = Boolean(options.onInteraction && item?.choice_block_id && item.choice_option_id && interactionNode?.type === 'choice' && item.choice_block_id === interactionNode.id);
          let hit = node.querySelector('.scene-element-hit');
          if (!linked) { hit?.remove(); node.firstElementChild?.removeAttribute('aria-hidden'); delete node.dataset.sceneChoice; return; }
          if (!hit) {
            hit = doc.createElement('button'); hit.type = 'button'; hit.className = 'scene-element-hit';
            hit.addEventListener('click',event => {
              event.preventDefault(); event.stopPropagation();
              const current = finalElements.get(id), choice = interactionOption(current);
              if (!active || hit.disabled || !choice?.enabled || !current?.visible || node.hidden || node.firstElementChild.hidden || Number(win.getComputedStyle(node).opacity) <= .01) return;
              options.onInteraction?.({block_id:interactionNode.id,option_id:choice.id});
            });
            node.append(hit);
          }
          const track = moving.get(id)?.track;
          const waiting = Boolean(track && motionTime() < track.delay_ms + track.duration_ms);
          hit.disabled = !active || !option?.enabled || !item.visible || item.opacity <= .01 || node.firstElementChild.hidden || waiting;
          hit.setAttribute('aria-label',item.text || option?.text || item.name);
          node.firstElementChild.setAttribute('aria-hidden','true');
          hit.title = option?.enabled ? (option.text || item.name) : 'Esta escolha não está disponível neste caminho';
          node.dataset.sceneChoice = hit.disabled ? 'unavailable' : 'available';
          if (item.type === 'button' && !item.text && option?.text && node.firstElementChild.textContent !== option.text) node.firstElementChild.textContent = option.text;
        });
      };
      // The runner supplies availability; scene objects never execute their own routes or effects.
      const setInteractions = (node = null,choices = []) => {
        interactionNode = node; interactionOptions = choices; refreshInteractions();
      };
      const notifyMotion = () => options.onAnimationState?.({active:Boolean(motion),playing:motionPlaying,time:motionTime(),duration:motion?.duration || 0});
      const syncMotionVisibility = time => { moving.forEach(({node,track}) => { const hidden = !track.to?.visible && time >= track.delay_ms + track.duration_ms; if (node.hidden !== hidden) node.hidden = hidden; }); refreshInteractions(); };
      const tickMotion = () => {
        if (!motion || !motionPlaying) return;
        syncMotionVisibility(motionTime()); notifyMotion();
        motionFrame = clock.request(tickMotion);
      };
      const stopAnimations = (notify = true) => {
        motionGeneration += 1; clock.cancel(motionFrame); motionClock?.cancel(); motionClock = null;
        moving.forEach(({animation,node,track}) => {
          animation.cancel();
          if (track.to) node.hidden = !track.to.visible;
          else { node.remove(); elementNodes.delete(track.element_id); parallaxElements.delete(track.element_id); }
        });
        moving.clear(); motion = null; motionPlaying = false; motionSuspended = false;
        refreshInteractions();
        if (notify) notifyMotion();
      };
      const pauseAnimations = () => {
        const time = motionTime();
        motionClock?.pause(); if (motionClock) motionClock.currentTime = time; moving.forEach(({animation}) => { animation.pause(); animation.currentTime = time; }); motionPlaying = false; motionSuspended = false;
        clock.cancel(motionFrame); notifyMotion();
      };
      const resumeAnimations = () => {
        if (!motion || options.reducedMotion?.()) { stopAnimations(); return; }
        if (motionTime() >= motion.duration) return;
        const time = motionTime(), start = doc.timeline?.currentTime;
        motionPlaying = true; motionSuspended = false; motionClock?.play();
        if (Number.isFinite(start)) motionClock.startTime = start - time;
        moving.forEach(({animation,track}) => {
          animation.currentTime = time;
          // Completed tracks stay settled when a longer track is resumed.
          if (time < track.delay_ms + track.duration_ms) { animation.play(); if (Number.isFinite(start)) animation.startTime = start - time; }
        });
        clock.cancel(motionFrame); tickMotion();
      };
      const seekAnimations = time => {
        if (!motion) return;
        pauseAnimations();
        const value = number(time,0,0,motion.duration);
        motionClock.currentTime = value; moving.forEach(({animation}) => { animation.currentTime = value; });
        syncMotionVisibility(value); notifyMotion();
      };
      const updateElements = list => {
        parallaxElements = new Map(list.filter(item => item.parallax_x || item.parallax_y).map(item => [item.id,item]));
        const ids = new Set(list.map(item => item.id));
        elementNodes.forEach((node,id) => { if (!ids.has(id)) { node.remove(); elementNodes.delete(id); } });
        list.forEach((item,index) => {
          let node = elementNodes.get(item.id);
          const renderKind=item.type==='native'&&item.visual_representation?.kind==='image'?'image':item.type==='native'?'native':(['image','character'].includes(item.type)?'image':(['rectangle','ellipse','line','arrow','sketch'].includes(item.type)?'shape':'text'));
          if (!node || node.dataset.elementType !== item.type || node.dataset.renderKind!==renderKind) {
            node?.remove(); node = doc.createElement('div'); node.className = 'scene-element';
            node.dataset.sceneElement = item.id; node.dataset.elementType = item.type;node.dataset.renderKind=renderKind;
            const art = ['image','character'].includes(item.type)||Boolean(item.type==='native'&&item.visual_representation?.kind==='image'), shape = ['rectangle','ellipse','line','arrow','sketch'].includes(item.type);
            const nativeVector=item.type==='native'&&item.visual_representation?.kind!=='image';
            const content = shape || nativeVector ? doc.createElementNS('http://www.w3.org/2000/svg','svg') : doc.createElement(art ? 'img' : 'div');
            if (shape || nativeVector) content.setAttribute('class','scene-element-content'); else content.className = 'scene-element-content';
            if (shape || nativeVector) { content.setAttribute('viewBox','0 0 100 100'); content.setAttribute('preserveAspectRatio',item.type==='native'?'xMidYMid meet':'none'); content.setAttribute('aria-hidden','true'); }
            if (art) { content.alt = ''; content.draggable = false; content.addEventListener('error',() => { content.hidden = true; refreshInteractions(); options.onImageIssue?.('Uma imagem da composição não pôde ser exibida.'); }); }
            node.append(content); objects.append(node); elementNodes.set(item.id,node);
          }
          node.hidden = !item.visible;
          const content = node.firstElementChild;
          Object.assign(node.style,{left:`${item.x}%`,top:`${item.y}%`,width:`${item.width}%`,height:`${item.height}%`,
            transform:transform(item),
            transformOrigin:`${item.anchor_x}% ${item.anchor_y}%`,opacity:String(item.opacity),zIndex:String(index + 1)});
          node.style.setProperty('--element-anchor-x',`${item.anchor_x}%`); node.style.setProperty('--element-anchor-y',`${item.anchor_y}%`);
          if (item.type==='sketch') {
            const ns='http://www.w3.org/2000/svg',path=doc.createElementNS(ns,'path'),points=(item.points||[]);
            content.replaceChildren();content.setAttribute('viewBox','0 0 100 100');content.setAttribute('preserveAspectRatio','none');
            path.setAttribute('d',points.map((point,index)=>`${index?'L':'M'}${point.x} ${point.y}`).join(' '));
            path.setAttribute('fill','none');path.setAttribute('stroke',item.stroke);path.setAttribute('stroke-width',String(item.stroke_width));path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');path.setAttribute('vector-effect','non-scaling-stroke');content.append(path);
          } else if (['rectangle','ellipse','line','arrow'].includes(item.type)) {
            const ns='http://www.w3.org/2000/svg', make=(name,attrs)=>{const child=doc.createElementNS(ns,name);Object.entries(attrs).forEach(([key,value])=>child.setAttribute(key,String(value)));return child;};
            content.replaceChildren();
            if(item.type==='rectangle') content.append(make('rect',{x:1,y:1,width:98,height:98,fill:item.fill,stroke:item.stroke,'stroke-width':item.stroke_width,vectorEffect:'non-scaling-stroke'}));
            else if(item.type==='ellipse') content.append(make('ellipse',{cx:50,cy:50,rx:48,ry:48,fill:item.fill,stroke:item.stroke,'stroke-width':item.stroke_width,vectorEffect:'non-scaling-stroke'}));
            else {
              content.append(make('line',{x1:item.x1,y1:item.y1,x2:item.x2,y2:item.y2,stroke:item.stroke,'stroke-width':item.stroke_width,'stroke-linecap':'round',vectorEffect:'non-scaling-stroke'}));
              if(item.type==='arrow') {
                const canvasRect=surface.getBoundingClientRect(),localWidth=Math.max(1,canvasRect.width*item.width/100*item.scale),localHeight=Math.max(1,canvasRect.height*item.height/100*item.scale),scaleX=localWidth/100,scaleY=localHeight/100,dx=(item.x2-item.x1)*scaleX,dy=(item.y2-item.y1)*scaleY,lineLength=Math.hypot(dx,dy),ux=dx/Math.max(1,lineLength),uy=dy/Math.max(1,lineLength),headLength=Math.min(lineLength*.4,Math.max(6,Math.min(localWidth,localHeight)*.16)),halfWidth=headLength*.52,baseX=item.x2-ux*headLength/scaleX,baseY=item.y2-uy*headLength/scaleY,leftX=baseX-uy*halfWidth/scaleX,leftY=baseY+ux*halfWidth/scaleY,rightX=baseX+uy*halfWidth/scaleX,rightY=baseY-ux*halfWidth/scaleY;
                const points=`${item.x2},${item.y2} ${leftX},${leftY} ${rightX},${rightY}`;
                content.append(make('polygon',{points,fill:item.stroke}));
              }
            }
          } else if(item.type==='native'&&item.visual_representation?.kind==='image'){
            const src=source(item.visual_representation.asset,'image');
            if(content.getAttribute('src')!==src){if(src)content.src=src;else content.removeAttribute('src');content.hidden=!src;}
            Object.assign(content.style,{objectFit:'contain',objectPosition:`${item.focus_x}% ${item.focus_y}%`});
          } else if(item.type==='native'){
            const ns='http://www.w3.org/2000/svg',make=(name,attrs)=>{const child=doc.createElementNS(ns,name);Object.entries(attrs).forEach(([key,value])=>child.setAttribute(key,String(value)));return child;};
            content.replaceChildren();content.setAttribute('viewBox','0 0 100 100');content.setAttribute('preserveAspectRatio','xMidYMid meet');content.setAttribute('aria-hidden','true');
            const stroke='#263747',fill='#d6bd8a',accent='#567a94',line=(x1,y1,x2,y2,w=5)=>content.append(make('line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-linecap':'round'})),rect=(x,y,width,height,rx=2,color=fill)=>content.append(make('rect',{x,y,width,height,rx,fill:color,stroke,'stroke-width':3})),circle=(cx,cy,r,color=fill)=>content.append(make('circle',{cx,cy,r,fill:color,stroke,'stroke-width':3}));
            switch(item.native_id){
              case'door':rect(22,8,56,84);circle(67,52,3,accent);break;
              case'window':rect(12,14,76,70);line(50,15,50,83,4);line(14,49,86,49,4);break;
              case'table':rect(12,27,76,12,3);line(22,40,18,88);line(78,40,82,88);break;
              case'chair':rect(27,14,46,38,5);rect(20,52,60,12,3,accent);line(26,64,20,90);line(74,64,80,90);break;
              case'phone':rect(31,8,38,84,9,accent);rect(36,18,28,52,2,'#f1ead9');circle(50,80,4);break;
              case'book':rect(18,12,64,76,4);line(50,14,50,86,3);line(29,25,43,25,2);line(57,25,71,25,2);break;
              case'key':circle(31,42,19,'none');line(49,42,88,42,7);line(72,43,72,59,5);line(84,43,84,54,5);break;
              case'portrait-silhouette':circle(50,30,17,accent);content.append(make('path',{d:'M18 92c2-23 15-37 32-37s30 14 32 37z',fill:accent,stroke,'stroke-width':3}));break;
              case'full-body-silhouette':circle(50,17,13,accent);content.append(make('path',{d:'M39 33h22l9 34-8 2-2 27H40l-2-27-8-2z',fill:accent,stroke,'stroke-width':3}));line(35,43,17,68,8);line(65,43,83,68,8);break;
              case'group-silhouette':circle(31,27,13,accent);circle(69,27,13,accent);content.append(make('path',{d:'M7 83c1-22 9-34 24-34 8 0 14 4 19 12 5-8 11-12 19-12 15 0 23 12 24 34z',fill:accent,stroke,'stroke-width':3}));break;
              default:rect(18,20,64,64,8);
            }
          } else if (!['image','character'].includes(item.type)) {
            content.textContent = item.type === 'hotspot' ? item.name : item.text || (item.type === 'button' ? item.name : '');
            Object.assign(content.style,{fontSize:`${item.font_size}px`,color:item.color,textAlign:item.align,justifyContent:item.align === 'left' ? 'flex-start' : item.align === 'right' ? 'flex-end' : 'center'});
          } else {
            const character = item.type === 'character' ? options.characters?.().find(candidate => candidate.id === item.character_id) : null;
            const src = source(item.type === 'character' ? character?.portrait : item.asset,'image');
            if (content.getAttribute('src') !== src) { if (src) content.src = src; else content.removeAttribute('src'); content.hidden = !src; }
            Object.assign(content.style,{objectFit:item.fit === 'original' ? 'none' : item.fit,objectPosition:`${item.focus_x}% ${item.focus_y}%`});
          }
          content.style.transform = `scale(${item.flip_x ? -1 : 1},${item.flip_y ? -1 : 1})`;
        });
        refreshInteractions();
        measureParallax();
      };
      const playAnimations = plan => {
        stopAnimations(false);
        if (!plan?.tracks?.length || options.reducedMotion?.() || typeof objects.animate !== 'function') { notifyMotion(); return; }
        const generation = motionGeneration;
        motion = plan;
        const list = [...plan.after.elements];
        plan.tracks.forEach(track => { if (!list.some(item => item.id === track.element_id)) list.push(track.from); });
        updateElements(list);
        try {
          plan.tracks.forEach(track => {
            const node = elementNodes.get(track.element_id); if (!node) return;
            node.hidden = false;
            const animation = node.animate(track.frames.map(frame => ({...motionStyle(frame),offset:frame.at / 100,easing:motionEasings[track.easing]})),
              {duration:track.duration_ms,delay:track.delay_ms,easing:'linear',fill:'both'});
            animation.onfinish = () => { if (generation === motionGeneration) syncMotionVisibility(motionTime()); };
            moving.set(track.element_id,{node,track,animation});
          });
          // One invisible clock keeps tracks with different delays aligned for scrubbing.
          motionClock = objects.animate([{opacity:1},{opacity:1}],{duration:plan.duration,fill:'both'});
          motionClock.onfinish = () => {
            if (generation !== motionGeneration || !motion) return;
            motionPlaying = false; clock.cancel(motionFrame); syncMotionVisibility(plan.duration); notifyMotion();
          };
          const start = doc.timeline?.currentTime;
          if (Number.isFinite(start)) { motionClock.startTime = start; moving.forEach(({animation}) => { animation.startTime = start; }); }
          motionPlaying = true; tickMotion();
        } catch (_) { stopAnimations(); updateElements(plan.after.elements); }
      };
      let lastBackground = '', lastPortrait = '', lastMusic = '', active = false, muted = false, volume = .5, attempting = false, attemptGeneration = 0;
      const reduced = () => options.reducedMotion?.() || false;
      const play = () => {
        audio.muted = muted; audio.volume = volume;
        if (!active || muted || !lastMusic) { attemptGeneration += 1; attempting = false; audio.pause(); return; }
        if (attempting || !audio.paused) return;
        attempting = true; const generation = ++attemptGeneration;
        try {
          Promise.resolve(audio.play()).then(() => {
            if (!active || muted) audio.pause();
            if (generation === attemptGeneration) attempting = false;
          },() => {
            if (generation !== attemptGeneration) return;
            attempting = false; options.onAudioIssue?.('O navegador não iniciou o áudio. Tente ativar o som nas opções.');
          });
        } catch (_) { attempting = false; options.onAudioIssue?.('Não foi possível reproduzir o áudio desta cena.'); }
      };
      const replaceImage = (image,src,className,transition) => {
        const next = doc.createElement('img'); next.className = className; next.alt = ''; next.hidden = !src;
        next.dataset.transition = 'none';
        next.addEventListener('load',() => { next.dataset.transition = reduced() ? 'none' : transition; });
        next.addEventListener('error',() => { next.hidden = true; options.onImageIssue?.('Não foi possível exibir uma imagem desta cena.'); });
        if (src) next.src = src;
        image.replaceWith(next);
        return next;
      };
      const update = (raw,character) => {
        resetParallax();
        setInteractions();
        stopAnimations();
        if (!container.contains(layer)) container.prepend(layer);
        const value = presentation(raw);
        parallaxSettings = {enabled:value.parallax_enabled,strength:value.parallax_strength,smoothing:value.parallax_smoothing_ms};
        finalElements = new Map(value.elements.map(item => [item.id,item]));
        const nextBackground = source(value.background,'image');
        const nextPortrait = value.elements.some(item => item.type === 'character') ? '' : source(character?.portrait,'image');
      container.dataset.sceneArtwork = String(Boolean(nextBackground || nextPortrait || value.elements.some(item => item.visible && item.opacity > 0 && (['rectangle','ellipse','line','arrow','button'].includes(item.type) || item.type === 'text' && item.text || item.type === 'image' && source(item.asset,'image') || item.type === 'native' && source(item.visual_representation?.asset,'image') || item.type === 'character' && source(options.characters?.().find(candidate => candidate.id === item.character_id)?.portrait,'image')))));
        container.dataset.dialogueVisible = String(value.dialogue_visible);
        updateElements(value.elements);
        const nextMusic = source(value.music,'audio');
        shade.hidden = !nextBackground;
        layer.style.setProperty('--scene-transition',`${value.transition_ms}ms`);
        layer.style.setProperty('--scene-dim',String(value.background_dim));
        layer.style.setProperty('--portrait-size',`${value.portrait_size}%`);
        layer.dataset.portraitPosition = value.portrait_position === 'auto' ? position(character?.portrait_position) : value.portrait_position;
        layer.dataset.motion = reduced() ? 'reduce' : 'normal';
        if (nextBackground !== lastBackground) { background = replaceImage(background,nextBackground,'scene-background',value.transition); lastBackground = nextBackground; }
        background.style.objectFit = value.background_fit; background.style.objectPosition = value.background_focus;
        if (nextPortrait !== lastPortrait) { portrait = replaceImage(portrait,nextPortrait,'scene-portrait',value.transition); lastPortrait = nextPortrait; }
        if (nextMusic !== lastMusic) {
          attemptGeneration += 1; attempting = false; audio.pause(); lastMusic = nextMusic;
          if (nextMusic) audio.src = nextMusic;
          else { audio.removeAttribute('src'); audio.load?.(); }
        }
        play();
      };
      return {
        layer,update,setInteractions,playAnimations,pauseAnimations,resumeAnimations,seekAnimations,stopAnimations,
        setParallaxPreview:enabled => { parallaxPreview = options.authoring === true && Boolean(enabled); resetParallax(); },
        refreshMotion:() => { resetParallax(); if (reduced()) stopAnimations(); },
        setActive:value => {
          active = Boolean(value);
          if (!active) resetParallax();
          refreshInteractions();
          if (!active) { const wasPlaying = motionPlaying || motionSuspended; pauseAnimations(); motionSuspended = wasPlaying; }
          else if (motionSuspended) resumeAnimations();
          play();
        },
        setSound:(enabled,level = .5) => { muted = !enabled; volume = Math.max(0,Math.min(1,Number(level) || 0)); play(); },
        dispose:() => {
          parallaxDisposed = true; resetParallax(); parallaxObserver?.disconnect();
          container.removeEventListener('pointermove',moveParallax); container.removeEventListener('pointerleave',leaveParallax);
          container.removeEventListener('pointerdown',holdParallax); container.removeEventListener('pointercancel',resetParallax);
          win.removeEventListener('pointerup',releaseParallax); win.removeEventListener('blur',resetParallax); win.removeEventListener('resize',measureParallax);
          doc.removeEventListener('visibilitychange',resetParallax); unlistenHover();
          stopAnimations(); active = false; audio.pause(); audio.removeAttribute('src'); audio.load?.(); layer.remove();
        }
      };
    };
    return {limits,extensions,normalize,projectRef,source,presentation,position,viewport,element,elements,sceneState,sceneCues,sceneDiff,preserveSceneCueOverrides,removeSceneCueProperty,resolveScene,sceneAnimations,sceneMotion,motionKeys,resolveSceneCharacter,sceneStates,sceneInteractionIssues,playerProfile,orientation,listenMedia,createOrientation,createPlayerDialog,createViewport,createPlayerShell,createScene,sniff};
  }
  const media = createNarrativeMedia();
  media.sourceCode = createNarrativeMedia.toString();
  media.readFile = async (file,kind,options = {}) => {
    if (kind === 'image') {
      if (!root.HeartspaceImageOptimizer) throw new Error('A otimização de imagens não está disponível. Recarregue o Docs.');
      file = await root.HeartspaceImageOptimizer.prepare(file,options);
    }
    if (!file || file.size > media.limits[kind]) throw new Error(kind === 'image' ? 'Use uma imagem de até 4 MB (PNG, JPEG ou WebP).' : 'Use um áudio de até 8 MB (MP3, OGG, WAV, WebM ou M4A).');
    const bytes = new Uint8Array(await file.arrayBuffer());
    // Infer from signatures; names and browser-provided MIME types are not trusted.
    const mime = media.sniff(bytes);
    if (!mime.startsWith(kind + '/')) throw new Error(kind === 'image' ? 'Formato não reconhecido. Use PNG, JPEG ou WebP.' : 'Formato de áudio não reconhecido.');
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 16384) binary += String.fromCharCode(...bytes.subarray(offset,offset + 16384));
    const base64 = btoa(binary);
    const asset = media.normalize({name:file.name,data:`data:${mime};base64,${base64}`},kind);
    if (asset) return asset;
    throw new Error(kind === 'image' ? 'Formato não reconhecido. Use PNG, JPEG ou WebP.' : 'Formato de áudio não reconhecido.');
  };
  media.styles = `
    .player-orientation-host{position:relative;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;isolation:isolate}
    .player-orientation-frame{position:absolute!important;left:0;top:0;min-width:0;min-height:0;max-width:none;max-height:none;transform-origin:0 0;overflow:hidden}
    .player-orientation-frame>.shell{height:100%;min-height:0}
    .player-modal-overlay{position:absolute;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:12px;background:#03070dcc}
    .player-modal-overlay[hidden],.player-modal-overlay dialog[hidden]{display:none!important}
    .player-modal-overlay>.player-dialog{display:block;position:relative;inset:auto;width:100%;max-width:640px;max-height:100%;margin:0}
    .player-orientation-frame .scene-reader-art{max-height:none!important}
    .player-orientation-frame .utility-layout{max-height:calc(var(--player-height) - 28px)}
    .player-orientation-frame .history-list{max-height:calc(var(--player-height) * .6)}
    [data-player-profile=eink] .player-modal-overlay{background:#fff}

    .narrative-player-shell[data-player-chrome-hidden=true] [data-player-chrome-ui],.narrative-player-shell[data-player-chrome-hidden=true] .scene-safe-area{display:none!important}
    .narrative-player-shell[data-player-chrome-hidden=true] [data-player-controls]{display:contents}
    .narrative-player-shell[data-player-chrome-hidden=true] [data-player-minimal-control]{position:fixed!important;top:auto!important;left:auto!important;right:16px!important;bottom:16px!important;width:1px!important;height:1px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;overflow:hidden!important;clip-path:inset(50%)!important;opacity:0!important;pointer-events:none!important}
    .narrative-player-shell[data-player-chrome-hidden=true] [data-player-minimal-control]:focus-visible{width:auto!important;height:auto!important;min-height:44px!important;padding:10px 16px!important;clip-path:none!important;opacity:1!important;pointer-events:auto!important;z-index:30}
    .narrative-player-shell .player-interface-reveal{position:fixed;z-index:100;top:max(6px,env(safe-area-inset-top));right:max(6px,env(safe-area-inset-right));width:48px;height:48px;min-height:44px;border:1px solid #ffffff50;border-radius:8px;background:#10161de6;color:#fff;padding:4px;font:11px/1.3 system-ui;opacity:0;cursor:pointer;touch-action:manipulation}
    .narrative-player-shell .player-interface-reveal:focus-visible,.narrative-player-shell .player-reveal-visible{opacity:1;outline:2px solid #81cfff;outline-offset:2px}
    .narrative-player-shell .player-shell-notice{position:fixed;z-index:101;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:calc(100% - 32px);padding:10px 14px;border:1px solid #ffffff30;border-radius:8px;color:#edf3f7;background:#10161df5;font:13px/1.5 system-ui;text-align:center;pointer-events:none}
    .narrative-scene-media{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;border-radius:inherit}.scene-background{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.scene-shade{position:absolute;inset:0;background:#000;opacity:var(--scene-dim,.3)}.scene-portrait{position:absolute;bottom:0;left:2%;width:40%;max-width:480px;height:var(--portrait-size,65%);object-fit:contain;object-position:bottom center}.narrative-scene-media[data-portrait-position=right] .scene-portrait{left:auto;right:2%}.narrative-scene-media[data-portrait-position=center] .scene-portrait{left:25%;width:50%;max-width:none}.scene-background[data-transition=fade],.scene-background[data-transition=slide]{animation:scene-fade var(--scene-transition,400ms) ease-out}.scene-portrait[data-transition=fade]{animation:scene-fade var(--scene-transition,400ms) ease-out}.scene-portrait[data-transition=slide]{animation:scene-slide var(--scene-transition,400ms) ease-out}.narrative-scene-media[data-motion=reduce] img{animation:none!important}@keyframes scene-fade{from{opacity:0}to{opacity:1}}@keyframes scene-slide{from{opacity:0;translate:0 12px}to{opacity:1;translate:0 0}}@media(prefers-reduced-motion:reduce){.narrative-scene-media img{animation:none!important}}@media(max-width:480px){.scene-portrait{width:58%;left:0}.narrative-scene-media[data-portrait-position=right] .scene-portrait{right:0}.narrative-scene-media[data-portrait-position=center] .scene-portrait{left:15%;width:70%}}
  `;
  media.styles += `
    .scene-viewport{display:contents}.scene-viewport[hidden],.scene-safe-area[hidden]{display:none!important}
    .scene-viewport[data-scene-fixed=true]{display:block;position:relative;isolation:isolate;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;background:#090909}
    .scene-viewport[data-scene-host=player][data-scene-fixed=true]{flex:1;height:auto}
    .scene-safe-area{position:absolute;z-index:4;inset:5%;border:2px dashed #fff9;box-shadow:0 0 0 1px #0008;pointer-events:none}
    .scene-viewport[data-scene-fixed=true]>.scene-canvas,.scene-viewport[data-scene-profile=eink]>.scene-reader-art>.scene-canvas{position:absolute!important;inset:auto!important;left:var(--frame-left,0px)!important;top:var(--frame-top,0px)!important;width:var(--frame-width)!important;height:var(--frame-height)!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;margin:0!important;box-sizing:border-box;transform:scale(var(--frame-scale,0));transform-origin:top left;display:flex;flex-direction:column;align-items:center!important;justify-content:flex-end;padding:48px 64px;border:0;border-radius:0;overflow:hidden;background:radial-gradient(ellipse at 50% 35%,color-mix(in srgb,var(--frame-scene) 70%,#506070),var(--frame-scene) 75%);box-shadow:none;isolation:isolate}
    .scene-canvas[data-scene-fixed=true][data-position=top]{justify-content:flex-start}.scene-canvas[data-scene-fixed=true][data-position=center]{justify-content:center}
    .scene-canvas[data-scene-fixed=true]>:is(.narrative-presentation-card,.narrative-player-box,.card){position:relative;z-index:2;display:grid;gap:12px;flex:0 1 auto;width:min(980px,100%);min-height:0;max-height:100%;margin:0;padding:28px;overflow:auto;border:1px solid #ffffff30;border-left:3px solid var(--frame-accent);border-radius:12px;color:var(--frame-text);background:var(--frame-surface);box-shadow:0 18px 70px #0008;backdrop-filter:none;text-align:left;font-size:23px}
    .scene-canvas[data-scene-fixed=true][data-model=subtitle]>:is(.narrative-presentation-card,.narrative-player-box,.card){border:0;background:transparent;box-shadow:none;text-align:center;text-shadow:0 2px 8px #000}
    .scene-canvas[data-scene-fixed=true][data-model=card]>:is(.narrative-presentation-card,.narrative-player-box,.card){width:min(620px,100%);border-left-width:1px;border-top:3px solid var(--frame-accent);text-align:center}
    .scene-canvas[data-scene-fixed=true] :is(.speaker,.narrative-test-speaker,.narrative-presentation-card>strong){font-size:12px;line-height:1.4;color:var(--frame-accent);letter-spacing:.08em}
    .scene-canvas[data-scene-fixed=true] :is(.copy,.narrative-test-copy,.narrative-presentation-card>span){font-size:calc(23px * var(--text-scale,1));line-height:1.6;min-height:3.1em;overflow-wrap:anywhere}
    .scene-canvas[data-scene-fixed=true] :is(.choices,.narrative-test-choices){display:grid;gap:8px;margin-top:5px}
    .scene-canvas[data-scene-fixed=true] :is(.choices,.narrative-test-choices) button{font-size:18px;line-height:1.45;min-height:44px;padding:12px 15px}
    .scene-canvas[data-scene-fixed=true] :is(.hint,.narrative-test-advance-hint){font-size:11px}.scene-canvas[data-scene-fixed=true] .next{font-size:14px}
    .scene-canvas[data-scene-fixed=true] .scene-portrait{left:2%;right:auto;width:40%;max-width:480px}
    .scene-canvas[data-scene-fixed=true] .narrative-scene-media[data-portrait-position=right] .scene-portrait{left:auto;right:2%}
    .scene-canvas[data-scene-fixed=true] .narrative-scene-media[data-portrait-position=center] .scene-portrait{left:25%;right:auto;width:50%;max-width:none}
  `;
  media.styles += `
    .scene-elements-layer{position:absolute;inset:0;pointer-events:none}.scene-element{position:absolute;box-sizing:border-box;pointer-events:none;overflow:visible}.scene-element[hidden],.scene-element-content[hidden]{display:none!important}
    .scene-element-content{display:block;width:100%;height:100%;max-width:none!important;max-height:none!important;box-sizing:border-box;transform-origin:center}
    svg.scene-element-content{overflow:visible}
    div.scene-element-content{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.3;overflow:hidden}
    .scene-element[data-element-type=button]>.scene-element-content{display:flex;align-items:center;justify-content:center;padding:12px;border:2px solid currentColor;border-radius:10px;background:#10161de6;box-shadow:0 3px 12px #0005}
    .scene-element[data-element-type=hotspot]>.scene-element-content{visibility:hidden}
    .narrative-scene-media .scene-element>.scene-element-hit{display:block;position:absolute;inset:0;width:100%;height:100%;min-width:0;min-height:0;max-width:none;margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;color:transparent;pointer-events:auto;cursor:pointer;transform:none;touch-action:manipulation}
    .narrative-scene-media .scene-element>.scene-element-hit:disabled{cursor:default}
    .narrative-scene-media .scene-element>.scene-element-hit:focus-visible{outline:3px solid #ffe09b;outline-offset:3px;box-shadow:0 0 0 2px #121212}
    .scene-editing .scene-element>.scene-element-hit{display:none!important}
    .scene-editing .scene-element[data-element-type=hotspot]>.scene-element-content{visibility:visible;display:flex;align-items:center;justify-content:center;padding:8px;border:2px dashed #ffe09baa;background:#ffe09b15;color:#ffe09b!important}
    .scene-canvas[data-dialogue-visible=false]>.narrative-presentation-card{display:none!important}
    .scene-canvas[data-dialogue-visible=false]>:is(.narrative-player-box,.card){background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}
    .scene-canvas[data-dialogue-visible=false]>:is(.narrative-player-box,.card)>:is(.speaker,.copy,.narrative-test-speaker,.narrative-test-copy){display:none!important}
  `;
  media.styles += `
    .scene-viewport[data-scene-profile=eink]{display:flex!important;flex-direction:column;flex:1;min-width:0;min-height:0;height:100%;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-gutter:stable;background:#fff;color:#000;color-scheme:light;scroll-behavior:auto!important}
    @supports not (scrollbar-gutter:stable){.scene-viewport[data-scene-profile=eink]{overflow-y:scroll!important}}
    .scene-viewport[data-scene-profile=eink] [hidden]{display:none!important}
    .scene-viewport[data-scene-profile=eink]>.scene-reader-art{position:relative;flex:0 0 auto;width:100%;min-height:120px;max-height:50vh;max-height:50dvh;overflow:hidden;background:#fff}
    .scene-viewport[data-scene-profile=eink]>.scene-reader-art>.scene-canvas{filter:grayscale(1)}
    .scene-viewport[data-scene-profile=eink]>.scene-reader-art[hidden]{display:none!important}
    .scene-viewport[data-scene-profile=eink]>.scene-safe-area,.scene-viewport[data-scene-profile=eink] .scene-safe-area{display:none!important}
    .scene-viewport[data-scene-profile=eink]>:is(.card,.narrative-player-box,.narrative-presentation-card){position:relative!important;display:grid!important;flex:0 0 auto;width:100%!important;min-width:0;max-width:none;min-height:0;max-height:none;margin:0!important;padding:20px!important;gap:14px;overflow:visible;border:0!important;border-top:1px solid #000!important;border-radius:0!important;background:#fff!important;color:#000!important;box-shadow:none!important;backdrop-filter:none!important;text-shadow:none!important;text-align:left!important;transform:none!important;font-size:20px;line-height:1.7;outline:0}
    .scene-viewport[data-scene-profile=eink] :is(.speaker,.narrative-test-speaker,.narrative-presentation-card>strong){color:#000!important;font-size:16px!important;letter-spacing:normal;text-transform:none}
    .scene-viewport[data-scene-profile=eink] :is(.copy,.narrative-test-copy,.narrative-presentation-card>span){color:#000!important;font-size:calc(20px * var(--text-scale,1))!important;line-height:1.7!important;min-height:0;overflow-wrap:anywhere;white-space:pre-wrap}
    .scene-viewport[data-scene-profile=eink] :is(.choices,.narrative-test-choices){display:grid;gap:12px}
    .scene-viewport[data-scene-profile=eink] :is(.choices,.narrative-test-choices) button{min-height:48px;padding:12px 16px!important;border:2px solid #000!important;border-radius:0!important;background:#fff!important;color:#000!important;font-size:20px!important;line-height:1.5;text-align:left;opacity:1!important;box-shadow:none!important;transform:none!important}
    .scene-viewport[data-scene-profile=eink] :is(.choices,.narrative-test-choices) button:disabled{border-style:dashed!important;color:#555!important}
    .scene-viewport[data-scene-profile=eink] :is(.choices,.narrative-test-choices) button:disabled::after{content:' · indisponível'}
    .scene-viewport[data-scene-profile=eink] :is(.hint,.narrative-test-advance-hint,.narrative-test-note){color:#333!important;font-size:16px!important;line-height:1.5;letter-spacing:normal}
    .scene-viewport[data-scene-profile=eink] .narrative-test-advance-hint::after{content:none}
    [data-player-profile=eink]{color-scheme:light!important;background:#fff!important;color:#000!important}
    [data-player-profile=eink] :is(.shell,.menu,.topbar,.player-dialog,.utility-heading,.utility-view,.narrative-test-panel,.narrative-test-heading){background:#fff!important;color:#000!important;border-color:#000!important;box-shadow:none!important;backdrop-filter:none!important;text-shadow:none!important}
    [data-player-profile=eink] :is(.topbar button,.menu button,.utility-view button,.utility-heading button,.narrative-test-heading button,select,.share-url){min-height:44px;border:1px solid #000!important;border-radius:0!important;background:#fff!important;color:#000!important;box-shadow:none!important;font-size:16px}
    [data-player-profile=eink] :is(.title,.menu p,.utility-view p,.history-list p,.history-list strong,.eyebrow,.narrative-test-status,.narrative-test-shortcuts){color:#000!important;opacity:1}
    [data-player-profile=eink] .player-dialog::backdrop{background:#fff;backdrop-filter:none}
    .narrative-test-dialog[data-player-profile=eink]::backdrop{background:#fff;backdrop-filter:none}
    [data-player-profile=eink] :is(.utility-view p,.menu p){font-size:16px!important;line-height:1.6}
    [data-player-profile=eink] .history-list li{border-color:#000}
    [data-player-profile=eink] :focus-visible{outline:2px solid #000!important;outline-offset:3px}
    .narrative-player-shell[data-player-profile=eink] [data-player-controls]{display:flex!important;flex-wrap:wrap;gap:12px}
    .narrative-player-shell[data-player-profile=eink] [data-player-minimal-control]{position:static!important;width:auto!important;height:auto!important;min-width:44px!important;min-height:48px!important;padding:12px 16px!important;margin:0!important;overflow:visible!important;clip-path:none!important;opacity:1!important;pointer-events:auto!important;color:#000!important;background:#fff!important;border:2px solid #000!important;border-radius:0!important;font-size:20px!important}
    .narrative-player-shell[data-player-profile=eink] .player-interface-reveal{opacity:1!important;color:#000!important;background:#fff!important;border:2px solid #000!important;border-radius:0!important}
    .narrative-player-shell[data-player-profile=eink] .player-shell-notice{color:#000;background:#fff;border:2px solid #000;border-radius:0;box-shadow:none}
    .narrative-test-dialog[data-player-profile=eink] .narrative-test-panel{grid-template-rows:auto minmax(0,1fr) auto;gap:8px}
    .narrative-test-dialog[data-player-profile=eink][data-player-chrome-hidden=true] .narrative-test-panel{grid-template-rows:minmax(0,1fr) auto}
    .scene-viewport[data-scene-profile=eink] *,.scene-viewport[data-scene-profile=eink] *::before,.scene-viewport[data-scene-profile=eink] *::after,[data-player-profile=eink] *,[data-player-profile=eink] *::before,[data-player-profile=eink] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;caret-color:transparent}
  `;
  root.HeartspaceNarrativeMedia = media;
})(globalThis);
