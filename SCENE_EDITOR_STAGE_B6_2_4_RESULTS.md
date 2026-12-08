# Heartspace Docs — B6.2.4 implementation results

**Base:** `0.1.0-internal.19`
**Candidate:** `0.1.0-internal.20`
**Status:** founder validation accepted; authorized for local consolidation.
**Authoring format:** v10

## Follow-up: B6.2.4-P01

- Reproduced the symptom in the already-open authoring tab: the expanded Insert menu did not expose “Biblioteca contextual…”.
- In a fresh tab on the same project URL, the command was present and clicking “Abrir biblioteca contextual de recursos” opened the library. This isolated the discrepancy to the previously loaded workspace instance, rather than the current menu click handler.
- Reloaded the original tab while its document was marked saved. The Insert menu then exposed the command, and clicking it opened the contextual library with focus in its search field.
- Bumped the scene workspace script and stylesheet cache keys in `index.html` (`b62-p12` and `b62-25`) so subsequent page loads request the current assets.
- No authoring content was changed during this reproduction. The document was saved before reload and remained saved afterwards.

## Follow-up: B6.2.4-P04

- Reproduced the reported failure in the stale workspace tab: with “Porta” selected, the Insert family menu closed but the contextual library did not appear.
- The cause was the unchanged JavaScript cache key. The tab still ran `scene-workspace.js?v=b62-p12`, so it did not receive the current library-opening handler. This is the same stale-asset issue encountered in P01; the selected object itself was not the cause.
- Bumped the workspace script key in `index.html` from `b62-p12` to `b62-p13` so the browser fetches the corrected handler.
- In the real Docs UI on the disposable browser fixture, opened the Insert menu and activated “Abrir biblioteca contextual de recursos” with “Porta” selected. The library opened and the selection remained `door`.
- Closed the library; `door` remained selected. Reopened it, chose “Janela”, and verified the prior selection remained while consulting the resource. After “Inserir no centro” completed, the library closed and the new `Janela` occurrence became selected.
- Undid the test insertion through the authoring Undo command and confirmed the fixture returned to its original elements. No founder-authored document was used.
- No authoring format, contract, synchronization, or selection-clearing workaround was introduced. Changes remain local and uncommitted.

## Implemented

### B6.2.4-A — Contextual library

- Added “Abrir biblioteca contextual de recursos” to the Insert family.
- The library groups only available resources into Images, Objects, and Characters. It reads existing project characters and art representations, and uses the existing project asset picker. It does not create a second persistent catalog.
- Added category-local search, grid/list views, on-demand details, contextual empty states, session-only selection and scroll memory, and viewport-aware positioning.
- An existing representation can be added as a variant through the current art-need flow. Import returns to contextual consultation and does not insert an occurrence automatically.
- Closing with Escape, a context change, or cancellation leaves the composition unchanged.

### B6.2.4-B — Insertion and continuity

- Added positioning, drag-and-drop, and center insertion for library items.
- Point insertion now presents a temporary preview while the pointer moves. It uses the same size and placement rules as the committed result and is removed on cancellation or context invalidation.
- Every successful insertion goes through the existing composer commit path, receives a new occurrence identity, and retains existing representation, art-need, or character references where applicable.
- Character occurrences retain the existing character ID and use the portrait already held by the shared character record; the portrait bytes are not copied into each occurrence.
- Selecting a reusable representation does not copy another occurrence’s pose, conditions, effects, or narrative links.
- Successful insertions return to Select and leave the new occurrence selected. Inserted characters are resolved by the selected character ID; a stale ID no longer falls back silently to another character.
- The existing project image picker remains a separate import step. Imported assets are offered in the contextual library for this session; the author chooses when and where to create an occurrence.

### B6.2.4-C — Discovery and learning

- Added two-level tooltips for tool identification and follow-up guidance, with small demonstrations for tools whose gesture benefits from a visual example.
- Tooltips are available on hover and keyboard focus, do not intercept pointer events, and describe existing controls and gestures. The family menu identifies available alternatives; it does not imply that reserved Panel or other unavailable tools exist.
- The contextual library is reachable from the Insert family. No shortcut or persistent preference was added.

## Validation performed

### Browser, disposable fixture

- Opened the real Docs interface on `tests/.stage0-output/editor.html`, not the founder’s authoring tab.
- Confirmed the Insert family opens the contextual library; Images showed a contextual empty state and Objects showed eight available items.
- Consulted details, changed category, and switched between grid and list during the first pass.
- Selecting an item did not alter the stage. “Position on stage” armed placement; Escape canceled without creating an occurrence. “Insert in center” created one occurrence; Undo removed it and Redo restored it.
- Reopened the fixture and confirmed the redone occurrence remained after local reloading.
- Opened the existing project asset picker and canceled it; focus returned to the contextual library and no occurrence was inserted.
- After adding the live pointer preview, reopened the library, selected “Porta”, positioned it on the stage, and confirmed the operation returned to Select with the new element selected.
- The browser automation can only inspect the preview after a complete pointer action; it cannot pause a real pointer mid-gesture. The preview’s in-progress visual appearance was therefore not independently assessed by the automation.
- No authoring project in the founder’s open tab was changed.

### Automated and static checks

- JavaScript syntax checks: passed for `scene-workspace.js` and `scene-composer.js`.
- `git diff --check` on the changed implementation files: passed.
- B6.2.4-P01 browser reproduction: failed in the pre-existing loaded tab; passed after reloading with the updated asset keys. The command appeared in the Insert menu and opened the contextual library.
- B6.2.4-P04 browser reproduction: failed on the stale `p12` bundle with a selected object; passed with the cache-busted `p13` bundle. Open, close, pre-insertion selection retention, successful insertion selection transfer, and Undo restoration were verified in the disposable fixture.
- `tests/stage0-compatibility.test.cjs`: 39/39 passed.
- `tests/b5-2-representations.test.cjs`: 15/15 passed.
- `tests/b5-3-collective.test.cjs`: 9/9 passed.

These existing suites check compatibility and existing representation behavior; they are not a complete automated acceptance suite for B6.2.4.

## Requirement correspondence

| Spec reference | Implementation | Evidence status |
|---|---|---|
| B624-11–25, 40–41 — contextual library | Categories, query, grid/list, details, empty states, existing import routes, session memory, adaptive placement, and no insertion on consultation | Categories, empty state, object list, details, and interaction were seen in the browser. Narrow-window placement and completed import remain unverified. |
| B624-26–39, 42–43 — insertion and continuity | Position, drag-and-drop, center insertion, preview, occurrence/reference identity, cancellation, context invalidation, return to Select, selected result, and existing family memory | Positioning, center insertion, Escape cancellation, Select return, selection, drag-and-drop, Undo/Redo, and local re-open were exercised. Image/character representation insertion and context change during a pending operation remain unverified in the browser. |
| B624-01–10 — discovery and learning | Two-level tooltip, progressive help, faithful tool samples, identification of available alternatives, existing Space-pan help, keyboard focus, reduced-motion-friendly static examples, and independence from authoring history | The library control and tooltip appeared in the accessibility tree. Keyboard-only discovery and reduced-motion behavior remain unverified manually. No new history operation is made by opening consultation UI. |

This correspondence records implementation and evidence coverage, not founder acceptance of every criterion.

## Founder acceptance and consolidation authorization

On 2026-12-07, the founder authorized consolidation after accepting the author
validation (12/12), complementary validation (2/2), final correction checks
(6/6), artistic-representation checks (15/15), and directed checks for the
updated insertion matrix (3/3). The browser matrix and the aggregate automated
runner remain **not executed** because of environment restrictions; neither is
counted as passing. The founder accepted these limits and authorized the
consolidation.

The founder accepted the documented partial modality coverage for P03, P05, and
P06 as sufficient for closing this increment. P01–P07 are closed; do not reopen
them without concrete regression evidence. Reserved proposals remain outside
this increment. Format v10, contracts, and synchronization are unchanged.

## Known validation limits

- The native file/project asset picker cancel path was exercised and returned to the contextual library without insertion. A completed import remains unverified because it requires choosing an actual file or folder.
- Insertion of an image representation and a portrait-bearing character was not directly exercised through the browser. Existing representation round-trip tests passed, but they do not validate these new interface paths.
- Viewport-size adaptation, narrow-window behavior, reduced-motion behavior, and tooltips by keyboard were not manually exercised in this pass.
- Export and physical `.hdocs` reopen were not run against a resource inserted through the new library. Existing format and export suites passed; that does not replace an end-to-end check of this path.
- A legacy B2 browser matrix was opened during investigation and reported 0/10. Its cases assume the earlier immediate-insertion behavior, while current insertion tools arm placement first. These results are not a pass and are not evidence against the new library flow; the matrix needs to be updated before it can serve as a valid check of current insertion behavior.
- The initial creation of a native object from the disposable legacy fixture prompted its existing local v5 upgrade notice. The notice was accepted only in that fixture. No format or contract code was changed for B6.2.4.

## Scope and repository state

- The implementation changes are confined to `scene-workspace.js`, `scene-composer.js`, `assets/docs/scene-workspace.css`, and a small `index.html` dependency injection for reading the existing character registry.
- No authoring format, synchronization, shared contract, or persistent catalog was added or changed.
- `index.html`, `production-workspaces.js`, `tests/prepare-stage0.cjs`, and `tests/run-stage0.cjs` already had unrelated local changes before this work. They were preserved. Other pre-existing untracked continuity-proof files were also left untouched.
- The changes remain uncommitted and untagged. No push or publication was made. The candidate `.20` awaits founder validation; B6.2.5 was not started.
