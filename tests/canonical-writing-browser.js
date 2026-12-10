/* Disposable browser proof for canonical writing projection. */
'use strict';

const report = document.createElement('aside');
report.id = 'canonical-writing-test-report';
report.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:99999;width:min(420px,calc(100vw - 24px));max-height:45vh;overflow:auto;padding:12px;border:1px solid #d6ad76;border-radius:8px;background:#181818;color:#eee;font:12px/1.5 sans-serif';
report.innerHTML = '<strong>Validação canônica · fixture descartável</strong><p>Importa um projeto sintético com escolha e dois destinos literários; não altera documentos autorais.</p><button type="button" id="canonical-writing-run">Executar validação</button><pre id="canonical-writing-result" style="white-space:pre-wrap"></pre>';
document.body.append(report);

const query = selector => { const node = document.querySelector(selector); if (!node) throw new Error(`Controle ausente: ${selector}`); return node; };
const pause = () => new Promise(resolve => setTimeout(resolve, 40));
async function until(predicate, attempts = 250) {
  for (let index = 0; index < attempts; index += 1) { if (predicate()) return; await pause(); }
  throw new Error('O estado esperado não foi alcançado.');
}
const resultNode = query('#canonical-writing-result');
const writeResult = value => { resultNode.textContent = typeof value === 'string' ? value : JSON.stringify(value, null, 2); };
const readState = () => window.Stage0EditorRead();
const block = id => query(`#editor .narrative-block[data-narrative-id="${id}"]`);
const isVisible = node => getComputedStyle(node).display !== 'none' && node.dataset.canonicalVisible !== 'false';

async function buildDisposableFixture() {
  const response = await fetch('/tests/fixtures/stage0-current.hdocs');
  if (!response.ok) throw new Error('Fixture local não carregou.');
  const packed = await HeartspaceDocsProjectFiles.read(new Blob([await response.arrayBuffer()], {type:'application/json'}), {document});
  const source = structuredClone(packed.source);
  const authored = source.documents[0];
  const sequences = authored.narrative.sequences;
  const entry = sequences.find(sequence => sequence.id === 'room');
  const ending = sequences.find(sequence => sequence.id === 'ending');
  if (!entry || !ending) throw new Error('Fixture não contém as sequências esperadas.');
  entry.id = 'entry';
  ending.id = 'canonical-ending';
  ending.title = 'Desfecho canônico';
  authored.narrative.entrySequenceId = 'entry';
  authored.narrative.active_event_id = 'entry';
  const alternate = {id:'alternate-ending', title:'Desfecho alternativo', presentation:{}};
  authored.narrative.sequences = [alternate, entry, ending];

  const root = document.createElement('div');
  root.innerHTML = authored.content.body;
  root.querySelectorAll('.narrative-block').forEach(node => {
    if (node.dataset.narrativeSequenceId === 'room') node.dataset.narrativeSequenceId = 'entry';
    else if (node.dataset.narrativeSequenceId === 'ending') node.dataset.narrativeSequenceId = 'canonical-ending';
  });
  const choice = root.querySelector('.narrative-block[data-narrative-type="choice"]');
  const options = [...choice.querySelectorAll('.narrative-choice-option')];
  if (options.length < 2) throw new Error('Fixture não contém duas possibilidades preenchidas.');
  options[0].dataset.canonical = 'true';
  delete options[1].dataset.canonical;
  options[0].querySelector('.narrative-choice-target').textContent = 'canonical-ending';
  options[1].querySelector('.narrative-choice-target').textContent = 'alternate-ending';
  root.querySelector('.narrative-block[data-narrative-id="end"] .narrative-text').textContent = 'Desfecho canônico original.';
  const alternateBlock = document.createElement('section');
  alternateBlock.className = 'narrative-block';
  alternateBlock.dataset.narrativeType = 'narration';
  alternateBlock.dataset.narrativeId = 'alternate-end';
  alternateBlock.dataset.localizationId = 'loc-alternate-end';
  alternateBlock.dataset.narrativeSequenceId = 'alternate-ending';
  alternateBlock.innerHTML = '<div class="narrative-meta"><span class="narrative-kind">Narração</span></div><div class="narrative-text narrative-reading" contenteditable="true" role="textbox" aria-label="Texto da narração">Desfecho alternativo preservado.</div>';
  root.append(alternateBlock);
  authored.content.body = root.innerHTML;
  return HeartspaceDocsProjectFiles.build(source, {document});
}

async function importFixture() {
  const oldKey = readState().key;
  const file = await buildDisposableFixture();
  const input = [...document.querySelectorAll('input[type="file"]')].find(node => node.accept.includes('.hdocs'));
  if (!input) throw new Error('Entrada do formato portátil não está disponível.');
  const transfer = new DataTransfer();
  transfer.items.add(new File([file], 'canonical-writing-disposable.hdocs', {type:'application/json'}));
  input.files = transfer.files;
  input.dispatchEvent(new Event('change', {bubbles:true}));
  await until(() => readState().key !== oldKey && readState().source.documents?.[0]?.title === 'Capítulo de teste');
}

async function runInitial() {
  try {
    await until(() => typeof window.Stage0EditorRead === 'function');
    await importFixture();
    await until(() => document.body.dataset.workArea === 'writing' && document.body.classList.contains('canonical-writing-mode'));
    const canonical = block('end');
    const alternative = block('alternate-end');
    const choice = query('#editor .narrative-block[data-narrative-type="choice"]');
    if (!isVisible(canonical) || isVisible(alternative)) throw new Error('O destino canônico não foi projetado, ou o destino alternativo ficou visível.');
    if (canonical.querySelector('.narrative-text').textContent.trim() !== 'Desfecho canônico original.') throw new Error('O conteúdo literário do destino canônico está incorreto.');
    if (choice.querySelector('.narrative-choice-text').textContent.trim() === canonical.querySelector('.narrative-text').textContent.trim()) throw new Error('O rótulo da decisão foi confundido com o conteúdo do desfecho.');

    choice.querySelector('[data-narrative-inspector-toggle]').click();
    await until(() => document.body.classList.contains('writing-inspector-open'));
    const firstOption = choice.querySelector('.narrative-choice-option');
    const secondOption = firstOption.nextElementSibling;
    const firstDetails = query('#writing-inspector-fields details[data-inspector-item^="choice:"]');
    firstDetails.querySelector('summary').click();
    await until(() => document.querySelector('#writing-inspector-fields .writing-inspector-canonical-action'));
    query('#writing-inspector-fields .writing-inspector-canonical-action').click();
    await until(() => firstOption.dataset.canonical === 'true' && secondOption.dataset.canonical !== 'true');
    query('#undo').click();
    await until(() => firstOption.dataset.canonical !== 'true' && secondOption.dataset.canonical === 'true');
    query('#redo').click();
    await until(() => firstOption.dataset.canonical === 'true' && secondOption.dataset.canonical !== 'true');

    canonical.querySelector('.narrative-text').textContent = 'Desfecho canônico editado na página.';
    canonical.querySelector('.narrative-text').dispatchEvent(new Event('input', {bubbles:true}));
    await until(() => readState().body.includes('Desfecho canônico editado na página.'));

    const alternateOption = choice.querySelector('.narrative-choice-option:nth-child(2) [data-choice-canonical]');
    if (!alternateOption) throw new Error('A ação de redefinir o caminho canônico não está disponível.');
    alternateOption.click();
    await until(() => isVisible(alternative) && !isVisible(canonical));
    if (!readState().body.includes('Desfecho alternativo preservado.')) throw new Error('O conteúdo alternativo foi perdido.');
    if (!readState().body.includes('Desfecho canônico editado na página.')) throw new Error('A edição direta do antigo caminho canônico foi perdida.');

    const viewMode = query('#document-view-mode');
    viewMode.value = 'reading';
    viewMode.dispatchEvent(new Event('change', {bubbles:true}));
    await until(() => document.body.classList.contains('reading-mode'));
    if (!isVisible(alternative) || isVisible(canonical) || isVisible(choice)) throw new Error('A leitura não corresponde à alternativa canônica selecionada.');
    viewMode.value = 'writing';
    viewMode.dispatchEvent(new Event('change', {bubbles:true}));
    await until(() => document.body.classList.contains('canonical-writing-mode'));

    query('#story-export-open').click();
    if (query('#story-export-start').value !== 'entry') throw new Error('A exportação não selecionou a sequência inicial canônica do documento.');
    await until(() => query('#story-export-summary').textContent.includes('3 sequência(s)'));
    if ([...query('#story-export-issues').querySelectorAll('[data-severity="error"]')].length) throw new Error('A fixture teve impedimentos na validação da exportação.');
    query('#story-export-download').click();
    await until(() => document.querySelector('#stage0-observed-downloads a[data-stage0-copy][download$=".html"]'));
    const exportedLink = document.querySelector('#stage0-observed-downloads a[data-stage0-copy][download$=".html"]');
    const exportedHtml = await (await fetch(exportedLink.href)).text();
    const exportedStory = JSON.parse(new DOMParser().parseFromString(exportedHtml, 'text/html').querySelector('#story-data').textContent);
    const exportedEntry = exportedStory.sequences.find(sequence => sequence.event_id === 'entry');
    const exportedCanonical = exportedStory.sequences.find(sequence => sequence.event_id === 'canonical-ending');
    const exportedAlternative = exportedStory.sequences.find(sequence => sequence.event_id === 'alternate-ending');
    if (exportedStory.start_event_id !== 'entry' || !exportedEntry?.nodes.some(node => node.type === 'choice' && node.options.some(option => option.target_event === 'alternate-ending'))) throw new Error('A exportação não preservou o início e os vínculos das escolhas.');
    if (!exportedCanonical?.nodes.some(node => node.text === 'Desfecho canônico editado na página.') || !exportedAlternative?.nodes.some(node => node.text === 'Desfecho alternativo preservado.')) throw new Error('A exportação não preservou os dois conteúdos literários.');

    await until(() => query('#save-state').getAttribute('aria-label').includes('Salvo neste dispositivo'));
    const checkpoint = {project:readState().source.project.id,document:readState().documentId,edited:'Desfecho canônico editado na página.',canonical:'alternate-ending'};
    localStorage.setItem('canonical-writing-disposable-reopen', JSON.stringify(checkpoint));
    writeResult({status:'pass',visibleCanonicalOnWriting:true,directEditing:true,canonicalSwitch:true,alternativePreserved:true,decisionLabelDistinct:true,readingMatchesCanonical:true,exportPreservesEntryChoicesAndBothOutcomes:true,reopening:'in progress'});
    location.reload();
  } catch (error) {
    writeResult({status:'fail',error:error.message});
  }
}

async function verifyReopen() {
  const checkpoint = JSON.parse(localStorage.getItem('canonical-writing-disposable-reopen') || 'null');
  if (!checkpoint) return;
  try {
    await until(() => typeof window.Stage0EditorRead === 'function' && readState().documentId === checkpoint.document);
    await until(() => document.body.classList.contains('canonical-writing-mode'));
    const canonical = block('end');
    const alternative = block('alternate-end');
    const choice = query('#editor .narrative-block[data-narrative-type="choice"]');
    if (readState().source.project.id !== checkpoint.project) throw new Error('O projeto sintético não foi recuperado.');
    if (!readState().body.includes(checkpoint.edited)) throw new Error('O texto editado não persistiu após recarregar.');
    if (!isVisible(alternative) || isVisible(canonical)) throw new Error('O caminho canônico selecionado não persistiu após recarregar.');
    if (choice.querySelector('.narrative-choice-option:nth-child(2)').dataset.canonical !== 'true') throw new Error('A referência canônica não persistiu após recarregar.');
    localStorage.removeItem('canonical-writing-disposable-reopen');
    writeResult({status:'pass',visibleCanonicalOnWriting:true,directEditing:true,canonicalSwitch:true,alternativePreserved:true,decisionLabelDistinct:true,readingMatchesCanonical:true,exportPreservesEntryChoicesAndBothOutcomes:true,reopening:'pass'});
  } catch (error) {
    localStorage.removeItem('canonical-writing-disposable-reopen');
    writeResult({status:'fail',reopening:'fail',error:error.message});
  }
}

query('#canonical-writing-run').addEventListener('click', runInitial);
void verifyReopen();
