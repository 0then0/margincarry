import assert from 'node:assert/strict';
import test from 'node:test';
import { analyze } from '../src/analysis.ts';
import type { Position, TransferRecord } from '../src/model.ts';
import { TransferService } from '../src/transfer.ts';
import { ZoteroAdapter } from '../src/zotero.ts';

function fixture() {
  const libraryID = 8;
  const currentUser = 42;
  let libraryLoaded = true;
  const group = {
    editable: true,
    filesEditable: true,
    isGroup: true,
    name: 'Research Team',
    async waitForDataLoad(type: string) {
      assert.equal(type, 'item');
      libraryLoaded = true;
    },
  };
  const libraries = new Map([
    [libraryID, group],
    [9, { ...group }],
  ]);
  const parent = (id: number, library: number, title: string) => ({
    id,
    libraryID: library,
    itemTypeID: id,
    getDisplayTitle: () => title,
    isRegularItem: () => true,
  });
  const preprint = parent(11, libraryID, 'Preprint');
  const article = parent(12, libraryID, 'Journal article');
  const other = parent(13, 9, 'Another group article');
  const parents = new Map([preprint, article, other].map((item) => [item.id, item]));
  const pdf = (id: number, initialParent: typeof preprint, filename: string) => ({
    id,
    key: `PDF${id}`,
    parentID: initialParent.id,
    libraryID: initialParent.libraryID,
    attachmentFilename: filename,
    get parentItem() {
      return parents.get(this.parentID);
    },
    isPDFAttachment: () => true,
    isAttachment: () => true,
    isEditable() {
      const library = libraries.get(this.libraryID);
      return library?.editable && library.filesEditable;
    },
    getFilePathAsync: async () => `/disposable/${filename}`,
    getField: () => 'PDF',
    async reload() {},
    getAnnotations: () =>
      [...annotations.values()]
        .filter((item) => item.parentID === id && !item.deleted)
        .map((item) => item.id),
    toJSON() {
      return { title: filename, parentID: this.parentID };
    },
  });
  const source = pdf(1, preprint, 'preprint.pdf');
  const target = pdf(2, article, 'published.pdf');
  const otherPDF = pdf(3, other, 'other.pdf');
  const attachments = new Map([source, target, otherPDF].map((item) => [item.id, item]));
  let nextItemID = 20;
  let savedDeletes = new Map<number, boolean>();
  const rollbackCallbacks: (() => Promise<void>)[] = [];
  class AnnotationItem {
    id = 0;
    libraryID = libraryID;
    parentID = 0;
    key = '';
    annotationType = 'highlight';
    annotationText = '';
    annotationComment = '';
    annotationColor = '#ffd400';
    annotationPosition = '';
    annotationPageLabel = '';
    annotationSortIndex = '';
    annotationAuthorName = '';
    annotationIsExternal = false;
    createdByUserID = 0;
    deleted = false;
    tags: { tag: string }[] = [];
    get parentItem() {
      return attachments.get(this.parentID);
    }
    isAnnotation() {
      return true;
    }
    isAttachment() {
      return false;
    }
    isEditable() {
      return (
        libraries.get(this.libraryID)?.editable &&
        (!this.createdByUserID || this.createdByUserID === currentUser)
      );
    }
    getTags() {
      return this.tags;
    }
    setTags(tags: { tag: string }[]) {
      this.tags = tags;
    }
    async loadPrimaryData(reload = false) {
      if (reload) this.deleted = savedDeletes.get(this.id) ?? false;
    }
    async save() {
      assert.ok(this.isEditable(), 'Zotero refuses to save a read-only annotation');
      if (!this.id) {
        assert.equal(this.annotationAuthorName, '');
        this.createdByUserID = currentUser;
        this.id = ++nextItemID;
        annotations.set(this.id, this);
      }
      savedDeletes.set(this.id, this.deleted);
    }
    toJSON() {
      return { ...this };
    }
  }
  const annotations = new Map<number, AnnotationItem>();
  const marked = (pdfID: number, type: string, text: string, left: number, right: number) => {
    const item = Object.assign(new AnnotationItem(), {
      id: ++nextItemID,
      key: `ANN${nextItemID}`,
      parentID: pdfID,
      annotationType: type,
      annotationText: text,
      annotationPosition: JSON.stringify({ pageIndex: 0, rects: [[left, 700, right, 710]] }),
      annotationPageLabel: '1',
      createdByUserID: 11,
    });
    annotations.set(item.id, item);
    return item;
  };
  const originals = [
    marked(1, 'highlight', 'alpha', 10, 45),
    marked(1, 'underline', 'beta', 52, 80),
  ];
  const existing = marked(2, 'highlight', 'introduction', 10, 94);
  const page = (text: string, left: number) => ({
    viewBox: [0, 0, 612, 792],
    chars: Array.from(text, (c, i) => {
      const rect = [left + 7 * i, 700, left + 7 * (i + 1), 710];
      return { c, rect, inlineRect: rect };
    }),
  });
  const reader = (itemID: number, pages: ReturnType<typeof page>[]) => ({
    itemID,
    _initPromise: Promise.resolve(),
    async reload() {},
    async unsetAnnotations() {},
    _internalReader: {
      _primaryView: {
        initializedPromise: Promise.resolve(),
        async _ensureBasicPageData() {},
        _pdfPages: pages,
        _iframeWindow: {
          PDFViewerApplication: {
            pdfDocument: { numPages: pages.length, getPageLabels2: async () => null },
          },
        },
        getAnnotationMeta: (position: Position) => ({
          pageLabel: String(position.pageIndex + 1),
          sortIndex: '00001|000010|00000',
        }),
      },
    },
  });
  const readers = [
    reader(1, [page('alpha beta', 10)]),
    reader(2, [page('introduction', 10), page('alpha beta', 20)]),
  ];
  const item = (id: number) => attachments.get(id) ?? parents.get(id) ?? annotations.get(id);
  const journal = { records: [] as TransferRecord[], writes: 0 };
  let nextKey = 0;
  Object.assign(globalThis, {
    PathUtils: { join: (...parts: string[]) => parts.join('/'), parent: () => '/disposable' },
    IOUtils: {
      stat: async () => ({ size: 1, lastModified: 1 }),
      read: async () => new Uint8Array([1]),
      exists: async () => journal.writes > 0,
      readJSON: async () => structuredClone(journal.records),
      makeDirectory: async () => {},
      async writeJSON(_path: string, records: TransferRecord[]) {
        journal.records = structuredClone(records);
        journal.writes++;
      },
    },
    Cu: { cloneInto: structuredClone },
    Zotero: {
      DataDirectory: { dir: '/disposable' },
      Libraries: { userLibraryID: 1, get: (id: number) => libraries.get(id) },
      Items: {
        getAsync: async (id: number | number[]) => (Array.isArray(id) ? id.map(item) : item(id)),
        getByLibraryAndKey: (id: number, key: string) => {
          assert.ok(libraryLoaded, 'Zotero has not loaded this group yet');
          return [...annotations.values()].find(
            (item) => item.libraryID === id && item.key === key,
          );
        },
      },
      ItemTypes: { getLocalizedString: () => 'Journal Article' },
      Item: AnnotationItem,
      Reader: { _readers: readers },
      Promise: { delay: async () => {} },
      DB: {
        addCurrentCallback(type: string, callback: () => Promise<void>) {
          assert.equal(type, 'rollback');
          rollbackCallbacks.push(callback);
        },
        async executeTransaction(work: () => Promise<unknown>) {
          const before = new Map(savedDeletes);
          try {
            return await work();
          } catch (error) {
            savedDeletes = before;
            for (const restore of rollbackCallbacks) await restore();
            throw error;
          } finally {
            rollbackCallbacks.length = 0;
          }
        },
      },
      DataObjectUtilities: { generateKey: () => `COPY${String(++nextKey).padStart(4, '0')}` },
    },
  });
  const adapter = new ZoteroAdapter();
  const service = new TransferService(adapter);
  return {
    adapter,
    service,
    group,
    libraryID,
    currentUser,
    originals,
    existing,
    journal,
    target,
    unloadGroup: () => {
      libraryLoaded = false;
    },
    targetAnnotations: () =>
      [...annotations.values()].filter((item) => item.parentID === target.id),
    async review() {
      const plan = await analyze(
        adapter,
        source.id,
        target.id,
        new AbortController().signal,
        () => {},
      );
      const selections = plan.proposals.map(({ source, recommendedID, reason }) => {
        assert.ok(recommendedID, reason);
        return { sourceKey: source.key, candidateID: recommendedID };
      });
      assert.equal(selections.length, 2);
      return { plan, selections };
    },
  };
}

test('a writable group transfers both marks, blocks a fresh repeat, and undoes only its copies', async () => {
  const f = fixture();
  const choices = await f.adapter.choices([1, 2]);
  assert.deepEqual(
    choices.map(({ groupName, filename }) => [groupName, filename]),
    [
      ['Research Team', 'preprint.pdf'],
      ['Research Team', 'published.pdf'],
    ],
  );
  const originalState = f.originals.map((item) => item.toJSON());
  const { plan, selections } = await f.review();
  const record = await f.service.apply(plan, selections);
  assert.equal(record.libraryID, f.libraryID);
  assert.equal(record.betweenItems, true);
  assert.equal(record.status, 'committed');
  const copies = f.targetAnnotations().filter((item) => item !== f.existing);
  assert.deepEqual(
    copies.map((item) => item.key),
    record.created.map((item) => item.key),
  );
  assert.deepEqual(
    copies.map((item) => item.annotationType),
    ['highlight', 'underline'],
  );
  assert.deepEqual(
    copies.map((item) => JSON.parse(item.annotationPosition)),
    [
      { pageIndex: 1, rects: [[20, 700, 55, 710]] },
      { pageIndex: 1, rects: [[62, 700, 90, 710]] },
    ],
  );
  assert.ok(
    copies.every(
      (item) =>
        item.libraryID === f.libraryID &&
        item.createdByUserID === f.currentUser &&
        !item.annotationIsExternal,
    ),
  );
  const repeat = await f.review();
  const before = structuredClone(f.journal);
  await assert.rejects(f.service.apply(repeat.plan, repeat.selections), /already transferred/u);
  assert.deepEqual(f.journal, before);
  assert.deepEqual(await f.service.undoLast(), { id: plan.id, count: 2 });
  assert.deepEqual(
    f.targetAnnotations().filter((item) => !item.deleted),
    [f.existing],
  );
  assert.deepEqual(
    f.originals.map((item) => item.toJSON()),
    originalState,
  );
  assert.equal(f.journal.records[0]?.status, 'undone');
});

for (const permission of ['editable', 'filesEditable'] as const) {
  test(`local group PDFs cannot be transferred when ${permission} is disabled`, async () => {
    const f = fixture();
    f.group[permission] = false;
    assert.equal((await f.adapter.choices([1, 2])).length, 2);
    await assert.rejects(f.adapter.pair(1, 2), /permission to write annotations/u);
    assert.equal(f.journal.writes, 0);
  });
}

test('PDFs in different groups are refused even when the groups have the same name', async () => {
  const f = fixture();
  await assert.rejects(f.adapter.pair(1, 3), /same Zotero library/u);
});

test('revoking group editing after review refuses apply without a copy or journal write', async () => {
  const f = fixture();
  const { plan, selections } = await f.review();
  f.group.editable = false;
  await assert.rejects(f.service.apply(plan, selections), /permission to write annotations/u);
  assert.equal(plan.state, 'failed');
  assert.deepEqual(f.targetAnnotations(), [f.existing]);
  assert.equal(f.journal.writes, 0);
});

test('moving a group target to another item after review refuses apply without a write', async () => {
  const f = fixture();
  const { plan, selections } = await f.review();
  f.target.parentID = plan.source.parentID;
  await assert.rejects(f.service.apply(plan, selections), /moved to another Zotero item/u);
  assert.deepEqual(f.targetAnnotations(), [f.existing]);
  assert.equal(f.journal.writes, 0);
});

test('revoking group permissions or editing a copy blocks the whole undo and preserves its journal', async () => {
  const f = fixture();
  const { plan, selections } = await f.review();
  await f.service.apply(plan, selections);
  const journal = structuredClone(f.journal);
  const before = f.targetAnnotations().map((item) => item.toJSON());
  for (const permission of ['editable', 'filesEditable'] as const) {
    f.group[permission] = false;
    await assert.rejects(f.service.undoLast(), /Undo requires permission/u);
    assert.deepEqual(
      f.targetAnnotations().map((item) => item.toJSON()),
      before,
    );
    assert.deepEqual(f.journal, journal);
    f.group[permission] = true;
  }
  const copy = f.targetAnnotations().at(-1)!;
  copy.annotationComment = 'Edited after transfer';
  const edited = f.targetAnnotations().map((item) => item.toJSON());
  await assert.rejects(f.service.undoLast(), /Undo conflict/u);
  assert.deepEqual(
    f.targetAnnotations().map((item) => item.toJSON()),
    edited,
  );
  assert.deepEqual(f.journal, journal);
});

test('undo loads a group whose library has not been opened since restart', async () => {
  const f = fixture();
  const { plan, selections } = await f.review();
  await f.service.apply(plan, selections);
  f.unloadGroup();
  assert.deepEqual(await new TransferService(f.adapter).undoLast(), { id: plan.id, count: 2 });
  assert.equal(f.targetAnnotations().filter((item) => !item.deleted).length, 1);
});

test('an edit during undo preparation preserves every copy and the committed journal', async () => {
  const f = fixture();
  const { plan, selections } = await f.review();
  const record = await f.service.apply(plan, selections);
  const edited = f.targetAnnotations().find((item) => item.key === record.created[1]?.key)!;
  const committed = structuredClone(f.journal.records);
  const writeJournal = f.adapter.writeJournal.bind(f.adapter);
  f.adapter.writeJournal = async (records) => {
    await writeJournal(records);
    if (records[0]?.status === 'undo-prepared') edited.annotationComment = 'Queued reader edit';
  };
  await assert.rejects(f.service.undoLast(), /Undo conflict/u);
  assert.equal(edited.annotationComment, 'Queued reader edit');
  assert.ok(f.targetAnnotations().every((item) => !item.deleted));
  assert.deepEqual(f.journal.records, committed);
});
