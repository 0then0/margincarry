import assert from 'node:assert/strict';
import test from 'node:test';
import { propose } from '../src/matching.ts';
import type {
  Copy,
  Created,
  Page,
  Plan,
  Rect,
  Snapshot,
  Store,
  TransferRecord,
} from '../src/model.ts';
import { TransferService } from '../src/transfer.ts';

function fixture() {
  const annotation = {
    key: 'OLDKEY01',
    type: 'highlight',
    text: 'old text',
    comment: 'do not alter',
    color: '#ffd400',
    tags: ['one', 'two'],
    position: { pageIndex: 0, rects: [[1, 2, 8, 12]] },
    external: false,
    fingerprint: 'old fingerprint',
  };
  const source: Snapshot = {
    id: 1,
    key: 'PDFOLD01',
    parentID: 9,
    parentTitle: 'Paper',
    parentType: 'Journal Article',
    libraryID: 1,
    title: 'old',
    filename: 'old.pdf',
    itemFingerprint: 'old item',
    file: { path: 'old.pdf', hash: 'old hash', size: 10, modified: 1 },
    annotations: [annotation],
  } as Snapshot;
  const target: Snapshot = {
    ...structuredClone(source),
    id: 2,
    key: 'PDFNEW01',
    title: 'new',
    filename: 'new.pdf',
    itemFingerprint: 'new item',
    annotations: [],
  };
  const plan: Plan = {
    id: 'plan-1',
    source: structuredClone(source),
    target: structuredClone(target),
    state: 'review',
    proposals: [
      {
        source: annotation,
        status: 'unique candidate',
        reason: 'one',
        sourcePrefix: '',
        sourceSuffix: '',
        truncated: false,
        recommendedID: '3:1:9',
        candidates: [
          {
            id: '3:1:9',
            pageIndex: 3,
            pageLabel: 'iv',
            start: 1,
            end: 9,
            text: 'new\ntext',
            prefix: '',
            suffix: '',
            method: 'normalized',
            contextMatches: false,
            boundary: { left: 'kept', right: 'kept' },
            position: { pageIndex: 3, rects: [[10, 20, 100, 30]] },
            geometryError: null,
          },
        ],
      },
    ],
  };
  const store = new MemoryStore(source, target);
  return {
    store,
    plan,
    service: new TransferService(store),
    selected: [{ sourceKey: 'OLDKEY01', candidateID: '3:1:9' }],
  };
}
class MemoryStore implements Store {
  rows = new Map<string, string>([['EXISTING', 'existing fingerprint']]);
  records: TransferRecord[] = [];
  copies: Copy[] = [];
  failAt = 0;
  key = 0;
  writeCount = 0;
  failWriteOn = 0;
  source: Snapshot;
  target: Snapshot;
  constructor(source: Snapshot, target: Snapshot) {
    this.source = source;
    this.target = target;
  }
  async snapshot(id: number) {
    return structuredClone(id === 1 ? this.source : this.target);
  }
  async pair(sourceID: number, targetID: number): Promise<[Snapshot, Snapshot]> {
    return [await this.snapshot(sourceID), await this.snapshot(targetID)];
  }
  async transaction<T>(work: () => Promise<T>): Promise<T> {
    const before = new Map(this.rows),
      copies = [...this.copies];
    try {
      return await work();
    } catch (e) {
      this.rows = before;
      this.copies = copies;
      throw e;
    }
  }
  newKey() {
    return `NEWKEY${++this.key}`;
  }
  async create(_id: number, copy: Copy): Promise<Created> {
    if (this.failAt === this.copies.length + 1) throw new Error('write failed');
    this.copies.push(structuredClone(copy));
    this.rows.set(copy.key, JSON.stringify(copy));
    return { key: copy.key, sourceKey: copy.sourceKey, fingerprint: JSON.stringify(copy) };
  }
  async fingerprint(_lib: number, key: string) {
    return this.rows.get(key) ?? null;
  }
  checkTrash() {}
  async trash(_lib: number, copy: Created) {
    this.rows.set(copy.key, 'trashed');
    return 'trashed';
  }
  async readJournal() {
    return structuredClone(this.records);
  }
  async writeJournal(records: TransferRecord[]) {
    if (++this.writeCount === this.failWriteOn) throw new Error('journal write failed');
    this.records = structuredClone(records);
  }
}
test('copy retains comment, color and tags and uses actual new text and a fresh key', async () => {
  const { service, store, plan, selected } = fixture();
  const original = structuredClone(store.source);
  const r = await service.apply(plan, selected);
  assert.equal(r.status, 'committed');
  assert.equal(store.copies[0]!.text, 'new text');
  assert.equal(store.copies[0]!.comment, 'do not alter');
  assert.deepEqual(store.copies[0]!.tags, ['one', 'two']);
  assert.equal(store.copies[0]!.color, '#ffd400');
  assert.notEqual(store.copies[0]!.key, 'OLDKEY01');
  assert.deepEqual(store.source, original);
  assert.equal(store.rows.get('EXISTING'), 'existing fingerprint');
});
test('changed file invalidates the analyzed plan', async () => {
  const { service, store, plan, selected } = fixture();
  store.target.file.hash = 'changed';
  await assert.rejects(service.apply(plan, selected), /changed since analysis/);
  assert.equal(store.copies.length, 0);
});
test('changed original annotation invalidates the plan', async () => {
  const { service, store, plan, selected } = fixture();
  store.source.annotations[0]!.comment = 'edited';
  await assert.rejects(service.apply(plan, selected), /changed since analysis/);
  assert.equal(store.copies.length, 0);
});
test('concurrent clicks and repeated application create one set of copies', async () => {
  const { service, store, plan, selected } = fixture();
  const first = service.apply(plan, selected);
  await assert.rejects(service.apply(plan, selected), /busy/);
  await first;
  await assert.rejects(service.apply(plan, selected), /applied/);
  assert.equal(store.copies.length, 1);
});
test('a write error rolls back the whole set and recovers a failed journal', async () => {
  const { service, store, plan, selected } = fixture();
  const p = structuredClone(plan.proposals[0]!);
  p.source.key = 'OLDKEY02';
  store.source.annotations.push(p.source);
  plan.source = structuredClone(store.source);
  plan.proposals.push(p);
  store.failAt = 2;
  await assert.rejects(
    service.apply(plan, [...selected, { sourceKey: 'OLDKEY02', candidateID: '3:1:9' }]),
    /write failed/,
  );
  assert.equal(store.copies.length, 0);
  assert.equal(store.rows.size, 1);
  assert.equal((await service.journal())[0]!.status, 'failed');
});
test('different source keys with identical quotes remain independent', async () => {
  const { service, store, plan, selected } = fixture();
  const p = structuredClone(plan.proposals[0]!);
  p.source.key = 'OLDKEY02';
  store.source.annotations.push(p.source);
  plan.source = structuredClone(store.source);
  plan.proposals.push(p);
  await service.apply(plan, [...selected, { sourceKey: 'OLDKEY02', candidateID: '3:1:9' }]);
  assert.equal(store.copies.length, 2);
});
test('journal blocks reapplication after restart or recalculation', async () => {
  const { service, store, plan, selected } = fixture();
  await service.apply(plan, selected);
  const again = structuredClone(plan);
  again.id = 'new plan';
  again.state = 'review';
  await assert.rejects(new TransferService(store).apply(again, selected), /already transferred/);
  assert.equal(store.copies.length, 1);
});
test('a transfer between items blocks repeats by attachment and source keys, then undoes only its copy', async () => {
  const { service, store, plan, selected } = fixture();
  store.target.parentID = plan.target.parentID = 10;
  store.target.parentTitle = plan.target.parentTitle = 'Published paper';
  const create = store.create.bind(store);
  store.create = async (id, copy) => {
    assert.equal(id, plan.target.id);
    return create(id, copy);
  };
  const original = structuredClone(store.source);
  const record = await service.apply(plan, selected);
  assert.equal(record.betweenItems, true);
  assert.equal(record.sourceKey, plan.source.key);
  assert.equal(record.targetKey, plan.target.key);
  assert.equal(record.created[0]!.sourceKey, selected[0]!.sourceKey);

  // A new analysis after moving the target back to the source item sees the same attachment pair.
  store.target.parentID = store.source.parentID;
  store.target.parentTitle = store.source.parentTitle;
  const again: Plan = { ...plan, id: 'reanalyzed', target: store.target, state: 'review' };
  const restarted = new TransferService(store);
  await assert.rejects(restarted.apply(again, selected), /already transferred/);
  assert.equal(store.copies.length, 1);
  assert.equal(store.records.length, 1);
  assert.deepEqual(await restarted.undoLast(), { id: plan.id, count: 1 });
  assert.equal(store.rows.get(record.created[0]!.key), 'trashed');
  assert.equal(store.rows.get('EXISTING'), 'existing fingerprint');
  assert.deepEqual(store.source, original);
  assert.equal(store.target.parentID, original.parentID);
});

test('reparenting invalidates a reviewed pair even if the selected annotation was already copied', async () => {
  const { service, store, plan, selected } = fixture();
  store.target.parentID = plan.target.parentID = 10;
  await service.apply(plan, selected);
  const review: Plan = { ...structuredClone(plan), id: 'reanalyzed', state: 'review' };
  const writes = store.writeCount;
  store.target.parentID = 11;

  await assert.rejects(service.apply(review, selected), /Check the pair and run analysis again/);
  assert.equal(review.state, 'failed');
  assert.equal(store.copies.length, 1);
  assert.equal(store.writeCount, writes);
});

test('an attachment that becomes unavailable after preview invalidates the plan without writing', async () => {
  const { service, store, plan, selected } = fixture();
  store.target.parentID = plan.target.parentID = 10;
  const snapshot = store.snapshot.bind(store);
  store.snapshot = async (id) => {
    if (id === plan.target.id)
      throw new Error('Choose local PDFs attached to items in a personal or group library.');
    return snapshot(id);
  };

  await assert.rejects(service.apply(plan, selected), /Choose local PDFs attached to items/u);
  assert.equal(plan.state, 'failed');
  assert.equal(store.copies.length, 0);
  assert.equal(store.writeCount, 0);
});

for (const side of ['source', 'target'] as const) {
  test(`moving the ${side} PDF after preview invalidates the plan before any write`, async () => {
    const { service, store, plan, selected } = fixture();
    store.target.parentID = plan.target.parentID = 10;
    store[side].parentID = 11;
    await assert.rejects(service.apply(plan, selected), /Check the pair and run analysis again/);
    assert.equal(plan.state, 'failed');
    assert.equal(store.copies.length, 0);
    assert.equal(store.writeCount, 0);
  });
}
test('a word-break proposal requires explicit confirmation at the write boundary', async () => {
  const { service, store, plan, selected } = fixture();
  plan.proposals[0]!.candidates[0]!.hyphenation = [
    {
      side: 'target',
      pageIndex: 3,
      pageLabel: 'iv',
      pageBreak: false,
      mark: '-',
      offset: 4,
      glyphIndex: 4,
      reading: 'removed',
      fragment: { before: 'some', after: 'word' },
    },
  ];
  await assert.rejects(service.apply(plan, selected), /Choose and accept the word-break candidate/);
  assert.equal(store.records.length, 0);
  assert.equal(store.copies.length, 0);
  const record = await service.apply(plan, [{ ...selected[0]!, manuallyConfirmed: true }]);
  assert.equal(record.status, 'committed');
  assert.equal(record.created.length, 1);
  assert.equal((await service.undoLast()).count, 1);
  assert.ok(store.rows.has('EXISTING'));
});

test('one source cannot silently combine multiple quote occurrences', async () => {
  const { service, plan, selected } = fixture();
  await assert.rejects(service.apply(plan, [...selected, ...selected]), /multiple occurrences/);
});
test('a candidate with no reliable geometry cannot be written', async () => {
  const { service, plan, selected } = fixture();
  plan.proposals[0]!.candidates[0]!.position = null;
  await assert.rejects(service.apply(plan, selected), /verified geometry/);
});
test('undo trashes only the operation copies', async () => {
  const { service, store, plan, selected } = fixture();
  await service.apply(plan, selected);
  const result = await service.undoLast();
  assert.equal(result.count, 1);
  assert.equal(store.rows.get('NEWKEY1'), 'trashed');
  assert.equal(store.rows.get('EXISTING'), 'existing fingerprint');
  assert.equal(store.records[0]!.status, 'undone');
});
test('edited copy stops undo before anything is removed', async () => {
  const { service, store, plan, selected } = fixture();
  await service.apply(plan, selected);
  store.rows.set('NEWKEY1', 'edited');
  await assert.rejects(service.undoLast(), /Undo conflict/);
  assert.equal(store.rows.get('NEWKEY1'), 'edited');
  assert.equal(store.records[0]!.status, 'committed');
});
test('prepared journal with durable saved fingerprints recovers committed copies', async () => {
  const { service, store, plan, selected } = fixture();
  await service.apply(plan, selected);
  store.records[0]!.status = 'prepared';
  assert.equal((await new TransferService(store).journal())[0]!.status, 'committed');
});

test('a final journal failure after commit recovers without allowing duplicate application', async () => {
  const { service, store, plan, selected } = fixture();
  store.failWriteOn = 3;
  await assert.rejects(service.apply(plan, selected), /Copies were committed/);
  assert.equal(store.copies.length, 1);
  assert.equal(plan.state, 'applied');
  assert.equal((await new TransferService(store).journal())[0]!.status, 'committed');
});
test('a failed final undo journal update recovers the already trashed copies', async () => {
  const { service, store, plan, selected } = fixture();
  await service.apply(plan, selected);
  store.failWriteOn = 6;
  await assert.rejects(service.undoLast(), /journal write failed/);
  assert.equal(store.rows.get('NEWKEY1'), 'trashed');
  assert.equal((await new TransferService(store).journal())[0]!.status, 'undone');
});
test('journal failure inside undo rolls back deletion and recovers committed state', async () => {
  const { service, store, plan, selected } = fixture();
  await service.apply(plan, selected);
  const original = store.rows.get('NEWKEY1');
  store.failWriteOn = 5;
  await assert.rejects(service.undoLast(), /journal write failed/);
  assert.equal(store.rows.get('NEWKEY1'), original);
  assert.equal((await new TransferService(store).journal())[0]!.status, 'committed');
});
test('a file changed while writing rolls back every newly created annotation', async () => {
  const { service, store, plan, selected } = fixture();
  const create = store.create.bind(store);
  store.create = async (...args) => {
    const result = await create(...args);
    store.target.file.hash = 'changed during write';
    return result;
  };
  await assert.rejects(service.apply(plan, selected), /changed during application/);
  assert.equal(store.copies.length, 0);
  assert.equal(store.rows.get('EXISTING'), 'existing fingerprint');
});

test('window initialization cannot recover the journal of an active apply', async () => {
  const { store, service, plan, selected } = fixture();
  let release: () => void = () => {};
  let entered: () => void = () => {};
  const held = new Promise<void>((r) => {
    release = r;
  });
  const started = new Promise<void>((r) => {
    entered = r;
  });
  const create = store.create.bind(store);
  store.create = async (id, copy) => {
    entered();
    await held;
    return create(id, copy);
  };
  const applying = service.apply(plan, selected);
  await started;
  await assert.rejects(service.journal(), /operation is in progress/);
  assert.equal(store.records[0]!.status, 'prepared');
  release();
  await applying;
  assert.equal(store.records[0]!.status, 'committed');
  assert.equal(store.records[0]!.created.length, 1);
  await assert.rejects(
    service.apply({ ...plan, id: 'recalculated', state: 'review' }, selected),
    /already transferred/,
  );
  await service.undoLast();
  assert.equal(store.records[0]!.status, 'undone');
  assert.equal(store.copies.length, 1);
});

test('window initialization cannot recover an active undo', async () => {
  const { store, service, plan, selected } = fixture();
  await service.apply(plan, selected);
  let release: () => void = () => {};
  let entered: () => void = () => {};
  const held = new Promise<void>((r) => {
    release = r;
  });
  const started = new Promise<void>((r) => {
    entered = r;
  });
  const trash = store.trash.bind(store);
  store.trash = async (library, copy) => {
    entered();
    await held;
    return trash(library, copy);
  };
  const undoing = service.undoLast();
  await started;
  await assert.rejects(service.journal(), /operation is in progress/);
  release();
  await undoing;
  assert.equal(store.records[0]!.status, 'undone');
});

test('public recovery locks out apply and releases its lock after a read error', async () => {
  const { store, service, plan, selected } = fixture();
  let release: () => void = () => {};
  const held = new Promise<void>((r) => {
    release = r;
  });
  const read = store.readJournal.bind(store);
  store.readJournal = async () => {
    await held;
    throw new Error('read failed');
  };
  const recovering = service.journal();
  await assert.rejects(service.apply(plan, selected), /busy/);
  release();
  await assert.rejects(recovering, /read failed/);
  store.readJournal = read;
  await service.apply(plan, selected);
  assert.equal(store.records[0]!.status, 'committed');
});

test('a deliberately selected doubtful candidate is written as a copy and undone like any other', async () => {
  const { store, plan, service, selected } = fixture();
  const proposal = plan.proposals[0]!;
  proposal.status = 'doubtful candidate';
  proposal.recommendedID = null;
  proposal.candidates[0]!.boundary = { left: 'expanded', right: 'kept' };
  const record = await service.apply(plan, selected);
  assert.equal(record.status, 'committed');
  assert.equal(record.copies.length, 1);
  assert.deepEqual(record.copies[0]!.position, proposal.candidates[0]!.position);
  assert.equal(store.source.annotations[0]!.key, 'OLDKEY01');
  assert.equal((await service.undoLast()).count, 1);
  assert.equal(store.source.annotations[0]!.key, 'OLDKEY01');
});

test('a selection across a page break is one copy through apply, journal, repeat protection and undo', async () => {
  const { store, plan, service, selected } = fixture();
  // A record as v0.3.0 wrote it, for another pair of attachments, stays readable and untouched.
  const earlier: TransferRecord = {
    schema: 1,
    id: 'earlier',
    date: '2026-11-07T10:00:00.000Z',
    sourceID: 7,
    targetID: 8,
    libraryID: 1,
    sourceKey: 'PDFOLD07',
    targetKey: 'PDFNEW08',
    sourceFile: { path: 'a.pdf', hash: 'a', size: 1, modified: 1 },
    targetFile: { path: 'b.pdf', hash: 'b', size: 1, modified: 1 },
    status: 'committed',
    copies: [],
    created: [{ key: 'EXISTING', sourceKey: 'OTHER', fingerprint: 'existing fingerprint' }],
    originals: [],
  };
  store.records = [structuredClone(earlier)];
  const candidate = plan.proposals[0]!.candidates[0]!;
  const position = {
    pageIndex: 3,
    rects: [[10, 20, 100, 30]],
    nextPageRects: [[10, 700, 60, 712]],
  } as const;
  candidate.position = structuredClone(position) as unknown as typeof candidate.position;
  candidate.nextPage = { pageLabel: 'v', start: 0, end: 4 };
  candidate.text = 'new\ftext';
  const record = await service.apply(plan, selected);
  assert.equal(record.status, 'committed');
  // One native annotation with both parts, the text as the reader writes it, and the first label.
  assert.equal(store.copies.length, 1);
  assert.deepEqual(store.copies[0]!.position, position);
  assert.equal(store.copies[0]!.text, 'new text');
  assert.equal(store.copies[0]!.pageLabel, 'iv');
  assert.equal(store.copies[0]!.comment, 'do not alter');
  assert.deepEqual(store.copies[0]!.tags, ['one', 'two']);
  // The journal keeps schema 1; the position is stored whole and survives a reload.
  const journal = await new TransferService(store).journal();
  assert.deepEqual(journal[0], earlier);
  assert.equal(journal[1]!.schema, 1);
  assert.deepEqual(journal[1]!.copies[0]!.position, position);
  assert.deepEqual(JSON.parse(JSON.stringify(journal)), journal);
  const again = structuredClone(plan);
  again.id = 'recalculated';
  again.state = 'review';
  await assert.rejects(new TransferService(store).apply(again, selected), /already transferred/);
  assert.equal(store.copies.length, 1);
  // Undo removes the one created annotation and nothing else.
  assert.deepEqual(await service.undoLast(), { id: 'plan-1', count: 1 });
  assert.equal(store.rows.get('NEWKEY1'), 'trashed');
  assert.equal(store.rows.get('EXISTING'), 'existing fingerprint');
  assert.deepEqual(
    store.records.map((r) => r.status),
    ['committed', 'undone'],
  );
});

test('a failed write of a selection across a page break leaves no annotation and a failed record', async () => {
  const { store, plan, service, selected } = fixture();
  plan.proposals[0]!.candidates[0]!.position = {
    pageIndex: 3,
    rects: [[10, 20, 100, 30]],
    nextPageRects: [[10, 700, 60, 712]],
  };
  store.failAt = 1;
  await assert.rejects(service.apply(plan, selected), /write failed/);
  assert.equal(store.copies.length, 0);
  assert.deepEqual([...store.rows.keys()], ['EXISTING']);
  assert.equal((await service.journal())[0]!.status, 'failed');
  // A final journal failure after the commit is recovered instead of leaving the copy unrecorded.
  const next = fixture();
  next.plan.proposals[0]!.candidates[0]!.position = {
    pageIndex: 3,
    rects: [[10, 20, 100, 30]],
    nextPageRects: [[10, 700, 60, 712]],
  };
  next.store.failWriteOn = 3;
  await assert.rejects(next.service.apply(next.plan, next.selected), /Copies were committed/);
  const recovered = await new TransferService(next.store).journal();
  assert.equal(recovered[0]!.status, 'committed');
  assert.equal(recovered[0]!.created.length, 1);
});

function splitFixture() {
  const { store, plan, service } = fixture();
  const page = (index: number, word: string, number?: string): Page => {
    const rect: Rect = [1, 2, 8, 12],
      footer: Rect = [1, -85, 8, -75];
    return {
      index,
      label: String(index + 1),
      viewBox: [0, -90, 100, 100],
      chars: [
        { c: word, rect, inlineRect: rect, lineBreakAfter: true },
        ...(number ? [{ c: number, rect: footer, inlineRect: footer }] : []),
      ],
    };
  };
  const old = page(0, 'old text');
  const pages = [page(0, 'old', '11'), page(1, 'text', '12')];
  Object.assign(store, { reviewedPages: async (id: number) => (id === 1 ? [old] : pages) });
  const original = plan.source.annotations[0]!;
  const proposal = propose(original, old, pages);
  plan.proposals = [proposal];
  const c = proposal.candidates[0]!;
  assert.ok(c.split);
  const selection = {
    sourceKey: original.key,
    candidateID: c.id,
    manuallyConfirmed: true as const,
  };
  return { store, plan, service, pages, selection, old };
}

test('split requires confirmation, preserves one schema-1 operation and undoes both after restart', async () => {
  const { store, plan, service, selection } = splitFixture();
  const legacy = fixture();
  const earlier = await legacy.service.apply(legacy.plan, legacy.selected);
  earlier.id = 'legacy';
  earlier.targetID = 55;
  store.records = [structuredClone(earlier)];
  await assert.rejects(
    service.apply(plan, [{ sourceKey: selection.sourceKey, candidateID: selection.candidateID }]),
    /confirm/,
  );
  assert.equal(store.copies.length, 0);
  const r = await service.apply(plan, [selection]);
  assert.equal(r.originals.length, 1);
  assert.equal(r.schema, 1);
  assert.deepEqual(
    r.created.map((a) => a.sourceKey),
    ['OLDKEY01', 'OLDKEY01'],
  );
  assert.deepEqual(
    store.copies.map((c) => [
      c.text,
      c.position.pageIndex,
      c.position.nextPageRects,
      c.color,
      c.comment,
      c.tags,
    ]),
    [
      ['old', 0, undefined, '#ffd400', 'do not alter', ['one', 'two']],
      ['text', 1, undefined, '#ffd400', '', []],
    ],
  );
  const restarted = new TransferService(store);
  assert.deepEqual(await restarted.journal(), [earlier, r]);
  const again: Plan = { ...structuredClone(plan), state: 'review', id: 'again' };
  await assert.rejects(restarted.apply(again, [selection]), /already transferred/);
  assert.deepEqual(await restarted.undoLast(), { id: plan.id, count: 2 });
  assert.deepEqual(
    r.created.map((c) => store.rows.get(c.key)),
    ['trashed', 'trashed'],
  );
  assert.equal(store.records[0]!.status, 'committed');
  assert.deepEqual(store.source, plan.source);
});

test('editing the source comment cannot duplicate a split on reanalysis', async () => {
  const { store, service, plan, selection, old, pages } = splitFixture();
  await service.apply(plan, [selection]);
  const original = store.source.annotations[0]!;
  original.comment = 'Updated after transfer';
  original.fingerprint = 'new fingerprint';
  const again: Plan = {
    ...plan,
    id: 'reanalyzed',
    state: 'review',
    source: structuredClone(store.source),
    proposals: [propose(original, old, pages)],
  };
  await assert.rejects(new TransferService(store).apply(again, [selection]), /already transferred/);
  assert.equal(store.copies.length, 2);
  assert.equal(store.records.length, 1);
});

test('failed second highlight rolls back both and an edited half prevents the whole Undo', async () => {
  const failed = splitFixture();
  failed.store.failAt = 2;
  await assert.rejects(failed.service.apply(failed.plan, [failed.selection]), /write failed/);
  assert.equal(failed.store.copies.length, 0);
  assert.deepEqual([...failed.store.rows.keys()], ['EXISTING']);
  assert.equal((await failed.service.journal())[0]!.status, 'failed');
  const { store, service, plan, selection } = splitFixture();
  const r = await service.apply(plan, [selection]);
  store.rows.set(r.created[1]!.key, 'edited by hand');
  const before = new Map(store.rows);
  await assert.rejects(service.undoLast(), /edited.*No copies were removed/);
  assert.deepEqual(store.rows, before);
  assert.equal(store.records[0]!.status, 'committed');
  store.rows.delete(r.created[0]!.key);
  await assert.rejects(
    service.apply({ ...plan, id: 'repeat', state: 'review' }, [selection]),
    /already transferred/,
  );
});

test('a split is rechecked against both PDFs and both positions before either write', async () => {
  for (const change of ['source', 'file', 'first', 'second', 'number', 'group']) {
    const { store, service, selection, plan, old, pages } = splitFixture();
    if (change === 'source') old.chars[0]!.c = 'edited';
    if (change === 'file') store.target.file.hash = 'new revision';
    if (change === 'group') store.target.groupName = plan.target.groupName = 'Team';
    if (change === 'number') pages[1]!.chars[1]!.c = '19';
    if (change === 'first' || change === 'second')
      pages[Number(change === 'second')]!.chars[0]!.inlineRect = [1, 2, 9, 12];
    await assert.rejects(service.apply(plan, [selection]), /verified|changed/, change);
    assert.equal(store.copies.length, 0);
    assert.equal(store.records.length, 0);
  }
});
