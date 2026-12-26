import { preparePage, propose } from './matching.ts';
import type {
  Candidate,
  Copy,
  Created,
  Plan,
  Selection,
  Snapshot,
  Store,
  TransferRecord,
} from './model.ts';

export function snapshotEqual(a: Snapshot, b: Snapshot): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
export class UndoConflict extends Error {
  constructor(keys: string[]) {
    super(
      `Undo conflict: ${keys.join(', ')} was edited, moved or deleted. No copies were removed.`,
    );
  }
}
export class TransferService {
  private busy = false;
  private readonly store: Store;
  constructor(store: Store) {
    this.store = store;
  }

  async journal(): Promise<TransferRecord[]> {
    return this.withJournal(async (records) => records);
  }

  async withJournal<T>(work: (records: TransferRecord[]) => Promise<T>): Promise<T> {
    if (this.busy) throw new Error('A transfer operation is in progress.');
    this.busy = true;
    try {
      return await work(await this.recoverJournal());
    } finally {
      this.busy = false;
    }
  }

  private async recoverJournal(): Promise<TransferRecord[]> {
    const records = await this.store.readJournal();
    let changed = false;
    for (const record of records.filter((r) => r.status === 'prepared')) {
      const fingerprints = await Promise.all(
        record.copies.map((c) => this.store.fingerprint(record.libraryID, c.key)),
      );
      if (fingerprints.every((f) => f === null)) record.status = 'failed';
      else if (
        record.created.length === record.copies.length &&
        fingerprints.every((f) => f !== null)
      )
        record.status = 'committed';
      else
        throw new Error(
          'An incomplete transfer journal needs inspection. No further copies will be created.',
        );
      changed = true;
    }
    for (const record of records.filter((r) => r.status === 'undo-prepared')) {
      const current = await Promise.all(
        record.created.map((c) => this.store.fingerprint(record.libraryID, c.key)),
      );
      if (current.every((f, i) => f === record.created[i]?.fingerprint))
        record.status = 'committed';
      else if (
        record.undoneCreated?.length === record.created.length &&
        current.every((f, i) => f === record.undoneCreated?.[i]?.fingerprint)
      )
        record.status = 'undone';
      else throw new Error('An interrupted undo needs inspection. No copies will be removed.');
      changed = true;
    }
    if (changed) await this.store.writeJournal(records);
    return records;
  }

  private async validateReviewedPair(plan: Plan, splits: Map<string, Candidate>): Promise<void> {
    try {
      const [source, target] = await this.store.pair(plan.source.id, plan.target.id);
      if (source.parentID !== plan.source.parentID || target.parentID !== plan.target.parentID)
        throw new Error(
          'A PDF moved to another Zotero item. Check the pair and run analysis again.',
        );
      if (!snapshotEqual(source, plan.source) || !snapshotEqual(target, plan.target))
        throw new Error('PDF or annotations changed since analysis. Recalculate the plan.');
      if (!splits.size) return;
      if (
        source.groupName !== undefined ||
        target.groupName !== undefined ||
        !this.store.reviewedPages
      )
        throw new Error('Selected proposal has no verified geometry.');
      const old = await this.store.reviewedPages(source.id);
      const pages = await this.store.reviewedPages(target.id);
      const prepared = new Map(pages.map((page) => [page.index, preparePage(page)]));
      for (const [key, reviewed] of splits) {
        const original = source.annotations.find((a) => a.key === key);
        if (!original) throw new Error('Selected proposal has no verified geometry.');
        const index = original.position.pageIndex;
        const current = propose(original, old[index], pages, 200, prepared, old[index + 1])
          .candidates[0];
        if (
          !current?.split ||
          current.id !== reviewed.id ||
          JSON.stringify(current.split) !== JSON.stringify(reviewed.split)
        )
          throw new Error('The two highlights could not be verified again. Run analysis again.');
      }
    } catch (error) {
      plan.state = 'failed';
      throw error;
    }
  }

  private async rejectRepeats(
    records: TransferRecord[],
    plan: Plan,
    selectedKeys: Set<string>,
  ): Promise<void> {
    for (const record of records.filter(
      (r) =>
        r.status === 'committed' &&
        r.libraryID === plan.target.libraryID &&
        r.sourceID === plan.source.id &&
        r.sourceKey === plan.source.key &&
        r.targetID === plan.target.id &&
        r.targetKey === plan.target.key &&
        r.targetFile.hash === plan.target.file.hash,
    )) {
      for (const original of record.originals) {
        if (!selectedKeys.has(original.key)) continue;
        const current = plan.source.annotations.find((a) => a.key === original.key);
        const copies = record.created.filter((copy) => copy.sourceKey === original.key);
        // A metadata edit changes the fingerprint but would recreate the same split quote.
        const sameSplit = copies.length === 2 && current?.text === original.text;
        if (!sameSplit && current?.fingerprint !== original.fingerprint) continue;
        for (const copy of copies) {
          if ((await this.store.fingerprint(record.libraryID, copy.key)) === null) continue;
          throw new Error(
            `Source annotation ${original.key} was already transferred. Undo that operation before copying it again.`,
          );
        }
      }
    }
  }

  async apply(plan: Plan, selections: Selection[]): Promise<TransferRecord> {
    if (this.busy || plan.state !== 'review')
      throw new Error(
        'This plan is busy, applied or invalid. Recalculate before another transfer.',
      );
    if (!selections.length) throw new Error('Select at least one proposal.');
    this.busy = true;
    plan.state = 'applying';
    let prepared = false;
    try {
      const records = await this.recoverJournal();
      if (records.some((r) => r.id === plan.id && r.status !== 'failed'))
        throw new Error('This plan has already been applied.');
      const seen = new Set<string>();
      const splits = new Map<string, Candidate>();
      const copies = selections.flatMap((selection): Copy[] => {
        if (seen.has(selection.sourceKey))
          throw new Error('One source annotation cannot select multiple occurrences.');
        seen.add(selection.sourceKey);
        const proposal = plan.proposals.find((p) => p.source.key === selection.sourceKey);
        const candidate = proposal?.candidates.find((c) => c.id === selection.candidateID);
        if (!proposal || !candidate || !['highlight', 'underline'].includes(proposal.source.type))
          throw new Error('Selected proposal has no verified geometry.');
        if (candidate.hyphenation?.length && selection.manuallyConfirmed !== true)
          throw new Error('Choose and accept the word-break candidate before applying.');
        const source = proposal.source;
        if (candidate.split) {
          if (selection.manuallyConfirmed !== true)
            throw new Error('Check both pages and confirm the two highlights manually.');
          if (
            source.type !== 'highlight' ||
            source.external ||
            JSON.stringify(source) !==
              JSON.stringify(plan.source.annotations.find((a) => a.key === source.key))
          )
            throw new Error('Selected proposal has no verified geometry.');
          splits.set(source.key, candidate);
        }
        const parts = candidate.split?.parts ?? [candidate];
        return parts.map((part, index) => {
          if (!part.position) throw new Error('Selected proposal has no verified geometry.');
          return {
            key: this.store.newKey(),
            sourceKey: source.key,
            type: source.type as Copy['type'],
            text: part.text.replace(/\s+/gu, ' ').trim(),
            comment: index ? '' : source.comment,
            color: source.color,
            tags: index ? [] : [...source.tags],
            position: part.position,
            pageLabel: part.pageLabel,
          };
        });
      });
      const record: TransferRecord = {
        schema: 1,
        id: plan.id,
        date: new Date().toISOString(),
        sourceID: plan.source.id,
        targetID: plan.target.id,
        libraryID: plan.target.libraryID,
        sourceKey: plan.source.key,
        targetKey: plan.target.key,
        ...(plan.source.parentID !== plan.target.parentID ? { betweenItems: true } : {}),
        sourceFile: plan.source.file,
        targetFile: plan.target.file,
        status: 'prepared',
        copies,
        created: [],
        originals: plan.source.annotations.filter((a) => seen.has(a.key)),
      };
      // Local write-ahead journal joins the file and Zotero transaction across crashes.
      await this.store.transaction(async () => {
        await this.validateReviewedPair(plan, splits);
        await this.rejectRepeats(records, plan, seen);
        records.push(record);
        await this.store.writeJournal(records);
        prepared = true;
        for (const copy of copies)
          record.created.push(await this.store.create(plan.target.id, copy));
        const [sourceLast, targetLast] = await this.store.pair(plan.source.id, plan.target.id);
        const createdKeys = new Set(record.created.map((c) => c.key));
        targetLast.annotations = targetLast.annotations.filter((a) => !createdKeys.has(a.key));
        if (!snapshotEqual(sourceLast, plan.source) || !snapshotEqual(targetLast, plan.target))
          throw new Error(
            'Documents or annotations changed during application. The operation was rolled back.',
          );
        // Saved fingerprints must be durable before database commit, including a failed final journal write.
        await this.store.writeJournal(records);
      });
      plan.state = 'applied';
      record.status = 'committed';
      try {
        await this.store.writeJournal(records);
      } catch {
        throw new Error(
          'Copies were committed, but the final journal update failed. Reopen MarginCarry to recover the journal; do not reapply.',
        );
      }
      return record;
    } catch (e) {
      if (plan.state === 'applying') plan.state = prepared ? 'failed' : 'review';
      throw e;
    } finally {
      this.busy = false;
    }
  }

  async undoLast(): Promise<{ id: string; count: number }> {
    if (this.busy) throw new Error('A transfer operation is in progress.');
    this.busy = true;
    try {
      const records = await this.recoverJournal();
      const record = [...records].reverse().find((r) => r.status === 'committed');
      if (!record) throw new Error('No completed transfer to undo.');
      const undoneCreated: Created[] = [];
      const undoRecord: TransferRecord = { ...record, status: 'undo-prepared', undoneCreated };
      const undoRecords = records.map((entry) => (entry === record ? undoRecord : entry));
      let prepared = false;
      try {
        await this.store.transaction(async () => {
          const conflicts: string[] = [];
          for (const copy of record.created) {
            if ((await this.store.fingerprint(record.libraryID, copy.key)) !== copy.fingerprint)
              conflicts.push(copy.key);
          }
          if (conflicts.length) throw new UndoConflict(conflicts);
          for (const copy of record.created) this.store.checkTrash(record.libraryID, copy.key);
          await this.store.writeJournal(undoRecords);
          prepared = true;
          for (const copy of record.created)
            undoneCreated.push({
              ...copy,
              fingerprint: await this.store.trash(record.libraryID, copy),
            });
          await this.store.writeJournal(undoRecords);
        });
      } catch (error) {
        if (prepared && error instanceof UndoConflict) {
          // The transaction rolled back. Preserve the committed record so an edit remains a conflict.
          await this.store.writeJournal(records);
        }
        throw error;
      }
      undoRecord.status = 'undone';
      await this.store.writeJournal(undoRecords);
      return { id: record.id, count: record.created.length };
    } finally {
      this.busy = false;
    }
  }
}
