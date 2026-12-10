'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');

function extractDeclaration(name, nextName) {
  const start = html.indexOf(`const ${name} =`);
  assert.notEqual(start, -1, `${name} declaration must exist`);
  const end = html.indexOf(`\n      const ${nextName}`, start);
  assert.notEqual(end, -1, `${nextName} declaration must follow ${name}`);
  const source = html.slice(start, end).trim().replace(/;$/, '');
  return vm.runInNewContext(`(${source.replace(/^const\s+\w+\s*=\s*/, '')})`, sandbox);
}

const sandbox = vm.createContext({
  normalizedNarrativeSequenceId:value => String(value || '').trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '').replace(/\.{2,}/g, '.').replace(/^[._-]+|[._-]+$/g, ''),
  normalizeNarrativePresentation:value => value || {},
  uniqueNarrativeSequenceId:(_record,value) => value,
  narrativeSlug:value => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '_')
});

test('canonical writing preserves the configured entry sequence when it is not first in the list', () => {
  const ensureNarrativeSequences = extractDeclaration('ensureNarrativeSequences', 'activeNarrativeSequence');
  const record = {
    id:'doc', title:'Test', narrativeEventId:'entry', activeNarrativeSequenceId:'entry',
    narrativeSequences:[
      {id:'alternate', title:'Alternative'},
      {id:'entry', title:'Entry'},
      {id:'canonical-ending', title:'Canonical ending'}
    ]
  };

  ensureNarrativeSequences(record, null, false);

  assert.equal(record.narrativeEventId, 'entry');
  assert.equal(record.activeNarrativeSequenceId, 'entry');
});

test('canonical projection follows the canonical destination and leaves alternative sequence content hidden', () => {
  const ensureNarrativeSequences = extractDeclaration('ensureNarrativeSequences', 'activeNarrativeSequence');
  const applyCanonicalReadingPath = extractDeclaration('applyCanonicalReadingPath', 'syncCanonicalWritingProjection');
  const record = {
    id:'doc', title:'Test', narrativeEventId:'entry', activeNarrativeSequenceId:'entry',
    narrativeSequences:[
      {id:'alternate', title:'Alternative'},
      {id:'entry', title:'Entry'},
      {id:'canonical-ending', title:'Canonical ending'}
    ]
  };
  ensureNarrativeSequences(record, null, false);
  const blocks = [
    {dataset:{narrativeType:'choice', narrativeSequenceId:'entry'}},
    {dataset:{narrativeType:'narration', narrativeSequenceId:'entry'}},
    {dataset:{narrativeType:'narration', narrativeSequenceId:'canonical-ending'}},
    {dataset:{narrativeType:'narration', narrativeSequenceId:'alternate'}}
  ];
  const root = {querySelectorAll(selector) {
    if (selector === '.narrative-block') return blocks;
    if (selector === '[data-reading-active]') return [];
    if (selector === '.narrative-block[data-narrative-type="choice"]') return [blocks[0]];
    return [];
  }};
  const nodes = [
    {type:'choice', sequence_id:'entry', options:[
      {canonical:true, target_event:'canonical-ending'},
      {canonical:false, target_event:'alternate'}
    ]},
    {type:'narration', sequence_id:'entry'},
    {type:'narration', sequence_id:'canonical-ending'},
    {type:'narration', sequence_id:'alternate'}
  ];
  const context = vm.createContext({
    document:{body:{classList:{contains:()=>false}}},
    refreshCanonicalChoiceOptions:() => {},
    ensureNarrativeSequences:() => record.narrativeSequences,
    collectNarrativeNodesFromRoot:() => nodes.map(node => ({node})),
    initialNarrativeVariableState:() => ({}),
    resolveNarrativeVariation:() => null,
    applyNarrativeEffects:() => {}
  });
  const apply = vm.runInContext(`(${html.slice(html.indexOf('const applyCanonicalReadingPath ='), html.indexOf('\n      const syncCanonicalWritingProjection')).trim().replace(/^const\s+applyCanonicalReadingPath\s*=\s*/, '').replace(/;$/, '')})`, context);

  apply(root, record, true);

  assert.equal(blocks[0].dataset.canonicalVisible, 'true');
  assert.equal(blocks[1].dataset.canonicalVisible, 'true');
  assert.equal(blocks[2].dataset.canonicalVisible, 'true');
  assert.equal(blocks[3].dataset.canonicalVisible, 'false');
});
