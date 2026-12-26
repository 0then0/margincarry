import { validRect } from './geometry.ts';
import type { Annotation, AttachmentChoice, Rect, TransferRecord } from './model.ts';
import type { TransferService } from './transfer.ts';

export interface NoteSnapshot {
  id: number;
  key: string;
  title: string;
  libraryID: number;
  isGroup: boolean;
  groupMetadata?: string;
  parentID: number;
  html: string;
  editorHTMLs: string[];
}

export type NoteCopyPDF = AttachmentChoice & { parentKey: string };

export interface TransferPDFs {
  source: NoteCopyPDF;
  target: NoteCopyPDF;
  sourceURIs: string[];
  targetURI: string;
  parentURIs: string[];
  fingerprints: string[];
}

export type TargetAnnotation = Pick<
  Annotation,
  'key' | 'type' | 'position' | 'pageLabel' | 'fingerprint'
>;

export function parseNoteHTML(document: Document, html: string): HTMLTemplateElement {
  // A template parses HTML without loading note resources or activating any of its elements.
  const template = document.implementation.createHTMLDocument().createElement('template');
  template.innerHTML = html;
  return template;
}

export interface NoteCopyStore {
  readNote(id: number): Promise<NoteSnapshot>;
  transferPDFs(
    note: NoteSnapshot,
    record: TransferRecord,
    verifyFiles: boolean,
  ): Promise<TransferPDFs | null>;
  targetAnnotation(record: TransferRecord, key: string): Promise<TargetAnnotation | null>;
  transaction<T>(work: () => Promise<T>): Promise<T>;
  createNoteCopy(noteID: number, parentID: number, html: string): Promise<number>;
}

interface PreviewRow {
  text: string;
  oldPage?: string;
  newPage?: string;
  image?: true;
  split?: true;
}

export interface NoteCopyPreview {
  rows: PreviewRow[];
  html: string;
  note: NoteSnapshot;
  operationID: string;
  pdfs: TransferPDFs;
  annotationFingerprints: string[];
}

function object(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function decode(value: string | null): Record<string, unknown> | undefined {
  try {
    return value ? object(JSON.parse(decodeURIComponent(value))) : undefined;
  } catch {
    return undefined;
  }
}

function encode(value: Record<string, unknown>): string {
  return encodeURIComponent(JSON.stringify(value));
}

/**
 * Number of the page where a text position starts. A selection that continues on the following
 * page is located by its first page, as Zotero does for the annotation's own page label.
 */
function textPageNumber(value: unknown): string | undefined {
  const position = object(value);
  const pageIndex = position?.pageIndex;
  const rects = position?.rects;
  const nextPageRects = position?.nextPageRects;
  const valid = (list: unknown[]) =>
    list.every((rect) => Array.isArray(rect) && validRect(rect as Rect));
  if (
    typeof pageIndex === 'number' &&
    Number.isSafeInteger(pageIndex) &&
    pageIndex >= 0 &&
    Array.isArray(rects) &&
    rects.length > 0 &&
    valid(rects) &&
    (nextPageRects === undefined || (Array.isArray(nextPageRects) && valid(nextPageRects)))
  )
    return String(pageIndex + 1);
}

function locatorText(page: string, label: unknown): string {
  const abbreviation =
    typeof label === 'string' && label ? label : /[-–,]/u.test(page) ? 'pp.' : 'p.';
  return `, ${abbreviation} ${page}`;
}

function updateCitation(
  span: Element,
  data: Record<string, unknown>,
  parentURIs: string[],
  oldPage: string | undefined,
  newPage: string,
): void {
  const item = object(data.citationItem);
  const uris = item?.uris;
  if (
    !oldPage ||
    oldPage === newPage ||
    !item ||
    item.locator !== oldPage ||
    !Array.isArray(uris) ||
    !uris.some((uri) => parentURIs.includes(uri))
  )
    return;

  data.citationItem = { ...item, locator: newPage };
  // Zotero pairs an immediately following citation with the annotation, ignoring spaces and breaks.
  let sibling = span.nextSibling;
  while (
    sibling &&
    ((sibling.nodeType === 3 && !sibling.textContent?.trim()) ||
      (sibling.nodeType === 1 && (sibling as Element).localName === 'br'))
  ) {
    sibling = sibling.nextSibling;
  }
  const element = sibling?.nodeType === 1 ? (sibling as Element) : undefined;
  if (!element?.matches('span.citation[data-citation]')) return;
  const citation = decode(element.getAttribute('data-citation'));
  if (!citation || !Array.isArray(citation.citationItems) || citation.citationItems.length !== 1)
    return;
  const other = object(citation.citationItems[0]);
  if (
    !other ||
    !Array.isArray(other.uris) ||
    !other.uris.some((uri) => uris.includes(uri) && parentURIs.includes(uri))
  )
    return;
  const { uris: _oldURIs, ...oldFields } = item;
  const { uris: _newURIs, ...newFields } = other;
  const fields = Object.keys(oldFields);
  if (
    fields.length !== Object.keys(newFields).length ||
    !fields.every((field) => JSON.stringify(oldFields[field]) === JSON.stringify(newFields[field]))
  )
    return;

  other.locator = newPage;
  element.setAttribute('data-citation', encode(citation));
  const last = element.querySelector('span.citation-item')?.lastChild;
  const oldLocator = locatorText(oldPage, other.label);
  if (last?.nodeType === 3 && (last as Text).data.endsWith(oldLocator)) {
    const text = last as Text;
    text.data = text.data.slice(0, -oldLocator.length) + locatorText(newPage, other.label);
  }
}

export class NoteCopyService {
  private readonly store: NoteCopyStore;
  private readonly transfers: Pick<TransferService, 'withJournal'>;

  constructor(store: NoteCopyStore, transfers: Pick<TransferService, 'withJournal'>) {
    this.store = store;
    this.transfers = transfers;
  }

  private available(records: TransferRecord[], note: NoteSnapshot): TransferRecord[] {
    return records.filter(
      (record) =>
        record.status === 'committed' &&
        record.libraryID === note.libraryID &&
        record.sourceID !== record.targetID &&
        record.created.length > 0 &&
        records.filter((entry) => entry.id === record.id).length === 1,
    );
  }

  async choices(noteID: number): Promise<{
    noteTitle: string;
    operations: { id: string; date: string; source: NoteCopyPDF; target: NoteCopyPDF }[];
  }> {
    return this.transfers.withJournal(async (records) => {
      const note = await this.store.readNote(noteID);
      const choices = [];
      for (const record of this.available(records, note).reverse()) {
        const pdfs = await this.store.transferPDFs(note, record, false);
        if (pdfs)
          choices.push({
            id: record.id,
            date: record.date,
            source: pdfs.source,
            target: pdfs.target,
          });
      }
      return { noteTitle: note.title, operations: choices };
    });
  }

  private async render(
    records: TransferRecord[],
    note: NoteSnapshot,
    operationID: string,
    document: Document,
  ): Promise<NoteCopyPreview> {
    const record = this.available(records, note).find((record) => record.id === operationID);
    const pdfs = record && (await this.store.transferPDFs(note, record, true));
    if (!record || !pdfs)
      throw new Error('The selected transfer is no longer available for this note.');

    const template = parseNoteHTML(document, note.html);
    if (note.isGroup && template.content.querySelector('img'))
      throw new Error('Group notes with embedded images cannot be copied.');
    const rows: PreviewRow[] = [];
    const annotationFingerprints: string[] = [];
    const sameItem = pdfs.source.parentID === pdfs.target.parentID;
    const textLinks = 'span.highlight[data-annotation], span.underline[data-annotation]';
    for (const link of template.content.querySelectorAll(
      sameItem ? textLinks : '[data-annotation]',
    )) {
      const row: PreviewRow =
        link.localName === 'img'
          ? { text: link.getAttribute('alt') ?? '', image: true }
          : { text: link.textContent ?? '' };
      rows.push(row);
      const data = decode(link.getAttribute('data-annotation'));
      if (!data) continue;
      const oldNumber = textPageNumber(data.position);
      const oldPage =
        typeof data.pageLabel === 'string' && data.pageLabel ? data.pageLabel : oldNumber;
      if (oldPage !== undefined) row.oldPage = oldPage;
      const highlight = link.classList.contains('highlight');
      const underline = link.classList.contains('underline');
      if (
        link.localName !== 'span' ||
        highlight === underline ||
        data.uri !== undefined ||
        !oldNumber ||
        typeof data.annotationKey !== 'string' ||
        typeof data.attachmentURI !== 'string' ||
        !pdfs.sourceURIs.includes(data.attachmentURI)
      )
        continue;
      const pairs = record.created.filter((entry) => entry?.sourceKey === data.annotationKey);
      if (
        highlight &&
        pairs.length === 2 &&
        pairs[0]?.key !== pairs[1]?.key &&
        record.copies.filter((c) => c.sourceKey === data.annotationKey && c.type === 'highlight')
          .length === 2
      )
        row.split = true;
      const pair = pairs[0];
      if (
        pairs.length !== 1 ||
        typeof pair?.key !== 'string' ||
        !pair.key ||
        record.created.filter((entry) => entry?.key === pair.key).length !== 1
      )
        continue;
      const target = await this.store.targetAnnotation(record, pair.key);
      if (!target || target.type !== (highlight ? 'highlight' : 'underline')) continue;
      const number = textPageNumber(target.position);
      if (!number) continue;
      const newPage = target.pageLabel || number;
      if (sameItem) updateCitation(link, data, pdfs.parentURIs, oldPage, newPage);
      Object.assign(data, {
        attachmentURI: pdfs.targetURI,
        annotationKey: target.key,
        position: target.position,
        pageLabel: newPage,
      });
      link.setAttribute('data-annotation', encode(data));
      row.newPage = newPage;
      annotationFingerprints.push(target.fingerprint);
    }
    return { rows, html: template.innerHTML, note, operationID, pdfs, annotationFingerprints };
  }

  async preview(noteID: number, operationID: string, document: Document): Promise<NoteCopyPreview> {
    return this.transfers.withJournal(async (records) =>
      this.render(records, await this.store.readNote(noteID), operationID, document),
    );
  }

  async save(preview: NoteCopyPreview, document: Document): Promise<number> {
    if (!preview.rows.some((row) => row.newPage !== undefined))
      throw new Error('There are no confirmed links to copy.');

    const checkNote = async () => {
      const note = await this.store.readNote(preview.note.id);
      if (JSON.stringify(note) !== JSON.stringify(preview.note))
        throw new Error('The note changed after the preview. Refresh the preview and try again.');
      return note;
    };
    return this.transfers.withJournal((records) =>
      this.store.transaction(async () => {
        const current = await this.render(
          records,
          await checkNote(),
          preview.operationID,
          document,
        );
        if (
          current.html !== preview.html ||
          JSON.stringify(current.rows) !== JSON.stringify(preview.rows) ||
          JSON.stringify(current.pdfs) !== JSON.stringify(preview.pdfs) ||
          JSON.stringify(current.annotationFingerprints) !==
            JSON.stringify(preview.annotationFingerprints)
        )
          throw new Error(
            'The transfer links changed after the preview. Refresh the preview and try again.',
          );
        await checkNote();
        const id = await this.store.createNoteCopy(
          current.note.id,
          current.pdfs.target.parentID,
          current.html,
        );
        await checkNote();
        return id;
      }),
    );
  }
}
