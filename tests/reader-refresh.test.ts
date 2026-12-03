import assert from 'node:assert/strict';
import test from 'node:test';
import { ZoteroAdapter } from '../src/zotero.ts';

function fixture(failRefresh = false) {
  const events: string[] = [];
  const item = {
    key: 'OWNED001',
    parentID: 15,
    parentItem: { libraryID: 1, isEditable: () => true, reload: async () => {} },
    deleted: false,
    isAnnotation: () => true,
    isAttachment: () => false,
    isEditable: () => true,
    async loadPrimaryData() {},
    async save() {
      events.push('save');
    },
    toJSON() {
      return { key: this.key, deleted: this.deleted };
    },
  };
  const reader = (id: number, closed = false) => ({
    itemID: id,
    _isTabClosed: closed,
    _internalReader: {},
    async unsetAnnotations(keys: string[]) {
      events.push(`hide:${id}:${keys.join(',')}`);
      if (failRefresh) throw new Error('View refresh failed');
    },
  });
  Object.assign(globalThis, {
    PathUtils: { join: (...parts: string[]) => parts.join('/') },
    Zotero: {
      DataDirectory: { dir: '/disposable' },
      Libraries: { get: () => ({ editable: true }) },
      Items: { getByLibraryAndKey: () => item },
      Reader: { _readers: [reader(15), reader(99), reader(15, true)] },
      logError: () => events.push('log'),
      DB: {
        addCurrentCallback() {},
        async executeTransaction<T>(work: () => Promise<T>) {
          const wasDeleted = item.deleted;
          try {
            const result = await work();
            events.push('commit');
            return result;
          } catch (error) {
            item.deleted = wasDeleted;
            events.push('rollback');
            throw error;
          }
        },
      },
    },
  });
  const adapter = new ZoteroAdapter();
  const copy = { key: item.key, sourceKey: 'SOURCE01', fingerprint: JSON.stringify(item.toJSON()) };
  return { adapter, item, events, trash: () => adapter.trash(1, copy) };
}

test('soft undo hides only owned keys in matching readers after database commit', async () => {
  const { adapter, item, events, trash } = fixture();
  await adapter.transaction(trash);
  assert.equal(item.deleted, true);
  assert.deepEqual(events, ['save', 'commit', 'hide:15:OWNED001']);
});

test('failed undo transaction leaves reader annotations visible', async () => {
  const { adapter, item, events, trash } = fixture();
  await assert.rejects(
    adapter.transaction(async () => {
      await trash();
      throw new Error('Journal failed');
    }),
    /Journal failed/,
  );
  assert.equal(item.deleted, false);
  assert.deepEqual(events, ['save', 'rollback']);
});

test('reader refresh failure reports committed Trash state instead of complete success', async () => {
  const { adapter, item, events, trash } = fixture(true);
  await assert.rejects(adapter.transaction(trash), /Copies are in Trash/);
  assert.equal(item.deleted, true);
  assert.deepEqual(events, ['save', 'commit', 'hide:15:OWNED001', 'log']);
});
