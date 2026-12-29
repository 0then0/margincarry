import { analyze } from './analysis.ts';
import { SOFT_HYPHEN } from './hyphenation.ts';
import { Localization, localeNames, locales, type UiKey } from './l10n.ts';
import { boundaryDiffers, doubtful } from './matching.ts';
import type {
  AttachmentChoice,
  Candidate,
  HyphenJoin,
  Plan,
  Position,
  Proposal,
  Selection,
} from './model.ts';
import { PAGE_BREAK } from './text.ts';
import type { TransferService } from './transfer.ts';
import type { ZoteroAdapter } from './zotero.ts';

const colorNames = new Map<string, UiKey>([
  ['#ffd400', 'yellow'],
  ['#ff6666', 'red'],
  ['#5fb236', 'green'],
  ['#2ea8e5', 'blue'],
  ['#a28ae5', 'purple'],
  ['#e56eee', 'magenta'],
  ['#f19837', 'orange'],
  ['#aaaaaa', 'gray'],
  ['#000000', 'black'],
]);

export class TransferWindow {
  private plan: Plan | null = null;
  private controller: AbortController | null = null;
  private readonly accepted = new Map<string, Selection>();
  private readonly skipped = new Set<string>();
  private colorFilter = '';
  private activeIndex = 0;
  private previewVersion = 0;
  private applying = false;
  private closed = false;
  private choices: AttachmentChoice[] = [];
  private readonly l10n: Localization;
  private readonly win: Window;
  private readonly adapter: ZoteroAdapter;
  private readonly service: TransferService;
  constructor(win: Window, adapter: ZoteroAdapter, service: TransferService) {
    this.win = win;
    this.adapter = adapter;
    this.service = service;
    this.l10n = new Localization(adapter.locale());
  }
  private t(key: UiKey, params: Record<string, string | number> = {}): string {
    return this.l10n.t(key, params);
  }
  /** The annotation type as a person would name it; an unknown type is shown as Zotero reports it. */
  private typeName(type: string): string {
    const keys: Record<string, UiKey> = {
      highlight: 'typeHighlight',
      underline: 'typeUnderline',
      note: 'typeNote',
      image: 'typeImage',
      ink: 'typeInk',
      text: 'typeText',
    };
    const key = keys[type];
    return key ? this.t(key) : type;
  }
  /** The parts of a text position, one per page: a selection may continue on the following page. */
  private parts(position: Position): Position[] {
    const first = { pageIndex: position.pageIndex, rects: position.rects };
    return position.nextPageRects?.length
      ? [first, { pageIndex: position.pageIndex + 1, rects: position.nextPageRects }]
      : [first];
  }
  private targetParts(c = this.chosen()): Position[] {
    return (
      c?.split?.parts.map((part) => part.position) ?? (c?.position ? this.parts(c.position) : [])
    );
  }
  private canAccept(): boolean {
    const candidate = this.chosen();
    if (this.applying || this.controller || this.plan?.state !== 'review') return false;
    if (!candidate?.split) return !!candidate?.position;
    return ['target-preview', 'target-next-preview'].every(
      (id) => !!this.el<HTMLImageElement>(id).src,
    );
  }
  private selectionCounts() {
    let copies = this.accepted.size;
    let hidden = 0;
    for (const p of this.plan?.proposals ?? []) {
      const selection = this.accepted.get(p.source.key);
      if (!selection) continue;
      if (!this.visible(p)) hidden++;
      if (p.candidates.some((c) => c.id === selection.candidateID && c.split)) copies++;
    }
    return { count: this.accepted.size, copies, hidden };
  }
  private sourcePages(p: Proposal): string {
    const first = p.source.pageLabel ?? p.source.position.pageIndex + 1;
    return p.source.position.nextPageRects?.length
      ? `${first}–${p.sourceNextPageLabel ?? p.source.position.pageIndex + 2}`
      : String(first);
  }
  private candidatePages(c: Candidate): string {
    return c.nextPage ? `${c.pageLabel}–${c.nextPage.pageLabel}` : c.pageLabel;
  }
  private hyphen(j: HyphenJoin): string {
    return this.t(j.pageBreak ? 'hyphenPageBreak' : 'hyphenLineBreak', {
      page: j.pageBreak ? `${j.pageLabel}–${j.nextPageLabel}` : j.pageLabel,
      before: j.fragment.before,
      mark: j.mark === SOFT_HYPHEN ? this.t('softHyphen') : j.mark,
      after: j.fragment.after,
      reading: this.t(j.reading === 'removed' ? 'hyphenRemoved' : 'hyphenKept'),
    });
  }
  private el<T extends HTMLElement>(id: string): T {
    return this.win.document.getElementById(id) as T;
  }
  private text(id: string, value: string): void {
    this.el(id).textContent = value;
  }
  private status(value: string): void {
    this.text('status', this.l10n.message(value));
  }
  private handle(work: () => Promise<void>): () => void {
    return () => {
      void work().catch((e) => {
        this.status(e instanceof Error ? e.message : String(e));
        this.adapter.log(e);
      });
    };
  }
  async init(ids: number[]): Promise<void> {
    for (const locale of locales) {
      const button = this.win.document.createElement('button');
      button.id = `language-${locale}`;
      button.type = 'button';
      button.lang = locale;
      button.textContent = localeNames[locale];
      this.el('language-options').append(button);
    }
    this.l10n.apply(this.win.document);
    this.reviewSet();
    this.languageState();
    for (const locale of locales) {
      this.el<HTMLButtonElement>(`language-${locale}`).onclick = this.handle(async () => {
        if (this.applying || this.controller || this.l10n.locale === locale) return;
        this.l10n.locale = locale;
        this.languageState();
        this.l10n.apply(this.win.document);
        this.renderDirection();
        this.renderColors();
        this.renderList();
        await this.show();
        this.status(
          this.plan ? this.t('analyzed', { count: this.plan.proposals.length }) : this.t('ready'),
        );
        if (this.plan?.state === 'applied')
          this.text('apply-result', this.t('applied', { count: this.selectionCounts().copies }));
      });
    }
    this.choices = await this.adapter.choices(ids);
    for (const id of ['old', 'new']) {
      const select = this.el<HTMLSelectElement>(id);
      for (const choice of this.choices) {
        const option = this.win.document.createElement('option');
        option.value = String(choice.id);
        option.textContent = this.choices.some(
          (other) => other.id !== choice.id && other.title === choice.title,
        )
          ? this.pdfLabel(choice, this.choices)
          : choice.title;
        select.append(option);
      }
    }
    if (this.choices.length > 1) this.el<HTMLSelectElement>('new').selectedIndex = 1;
    this.renderDirection();
    this.el('analyze').onclick = this.handle(() => this.runAnalysis());
    this.el('cancel').onclick = () => {
      this.controller?.abort();
      this.status(this.t('cancelling'));
    };
    this.el('swap').onclick = () => {
      if (this.applying || this.controller) return;
      const old = this.el<HTMLSelectElement>('old'),
        target = this.el<HTMLSelectElement>('new');
      [old.value, target.value] = [target.value, old.value];
      this.clearPlan();
    };
    for (const id of ['old', 'new']) this.el(id).onchange = () => this.clearPlan();
    this.el('show-all').onclick = this.handle(() => this.filterByColor(''));
    this.el('accept').onclick = () => this.accept();
    this.el('skip').onclick = () => {
      const p = this.current();
      if (!p) return;
      this.accepted.delete(p.source.key);
      this.skipped.add(p.source.key);
      this.renderList();
      this.next();
    };
    this.el('accept-unique').onclick = () => {
      for (const p of this.plan?.proposals ?? []) {
        if (!this.visible(p) || this.accepted.has(p.source.key)) continue;
        const c = p.candidates.find((c) => c.id === p.recommendedID);
        if (c && !doubtful(c) && p.status === 'unique candidate' && !this.skipped.has(p.source.key))
          this.accepted.set(p.source.key, { sourceKey: p.source.key, candidateID: c.id });
      }
      this.renderList();
      this.status(this.t('uniqueSelected'));
    };
    this.el('apply').onclick = this.handle(() => this.apply());
    this.el('undo').onclick = this.handle(async () => {
      if (this.applying || this.controller) return;
      if (!this.win.confirm(this.t('undoConfirm'))) return;
      this.lock(true);
      try {
        const result = await this.service.undoLast();
        this.clearPlan();
        this.status(this.t('undone', { count: result.count }));
      } finally {
        this.lock(false);
      }
    });
    this.win.addEventListener('unload', () => {
      this.closed = true;
      this.controller?.abort();
      this.previewVersion++;
    });
    await this.service.journal();
    this.status(this.choices.length >= 2 ? this.t('ready') : this.t('choosePair'));
  }
  private pdfLabel(pdf: AttachmentChoice, choices: readonly AttachmentChoice[]): string {
    const sameName = choices.some(
      (other) =>
        other.id !== pdf.id &&
        other.parentTitle === pdf.parentTitle &&
        other.filename === pdf.filename,
    );
    return sameName
      ? `${pdf.parentTitle} (${pdf.parentType}) · ${pdf.filename} [${pdf.key}]`
      : `${pdf.parentTitle} · ${pdf.filename}`;
  }
  private renderDirection(): void {
    const choices = this.plan ? [this.plan.source, this.plan.target] : this.choices;
    const [source, target] = ['old', 'new'].map((id) => {
      const selectedID = Number(this.el<HTMLSelectElement>(id).value);
      return choices.find((choice) => choice.id === selectedID);
    });
    this.text('old-pdf', source ? this.pdfLabel(source, choices) : '');
    this.text('new-pdf', target ? this.pdfLabel(target, choices) : '');
    this.text(
      'transfer-group',
      target?.groupName ? this.t('groupLibrary', { group: target.groupName }) : '',
    );
    this.el('cross-item-note-copy').hidden =
      !source || !target || source.parentID === target.parentID;
  }
  private languageState(): void {
    for (const locale of locales)
      this.el(`language-${locale}`).setAttribute(
        'aria-pressed',
        String(this.l10n.locale === locale),
      );
  }
  private lock(value: boolean): void {
    this.applying = value;
    this.updateCandidateAvailability();
    for (const id of [
      ...locales.map((locale) => `language-${locale}`),
      'old',
      'new',
      'swap',
      'analyze',
      'undo',
      'color-filter',
      'show-all',
      'accept-unique',
      'accept',
      'skip',
      'apply',
    ])
      this.el<HTMLButtonElement>(id).disabled = value;
    if (!value) {
      this.reviewSet();
      const reviewing = this.plan?.state === 'review';
      this.el<HTMLButtonElement>('accept-unique').disabled = !reviewing;
      this.el<HTMLButtonElement>('accept').disabled = !this.canAccept();
      this.el<HTMLButtonElement>('skip').disabled = !reviewing || !this.current();
    }
  }
  private updateCandidateAvailability(): void {
    this.el<HTMLSelectElement>('candidates').disabled =
      this.applying ||
      !!this.controller ||
      this.plan?.state !== 'review' ||
      !this.current()?.candidates.length;
  }
  private clearPlan(): void {
    this.plan = null;
    this.renderDirection();
    this.accepted.clear();
    this.skipped.clear();
    this.colorFilter = '';
    this.renderColors();
    this.previewVersion++;
    this.renderList();
    this.el('detail').hidden = true;
    this.text('apply-result', '');
    this.el('open-result').hidden = true;
    this.el<HTMLButtonElement>('apply').disabled = true;
    this.el<HTMLButtonElement>('accept-unique').disabled = true;
  }
  private async runAnalysis(): Promise<void> {
    if (this.controller || this.applying) return;
    this.clearPlan();
    this.lock(true);
    const controller = this.adapter.controller();
    this.controller = controller;
    this.el<HTMLButtonElement>('cancel').disabled = false;
    try {
      this.plan = await analyze(
        this.adapter,
        Number(this.el<HTMLSelectElement>('old').value),
        Number(this.el<HTMLSelectElement>('new').value),
        controller.signal,
        (value) => this.status(value),
      );
      if (this.closed) return;
      this.renderDirection();
      this.activeIndex = 0;
      this.renderColors();
      this.renderList();
      await this.show();
      controller.signal.throwIfAborted();
      this.status(this.t('analyzed', { count: this.plan.proposals.length }));
    } catch (e) {
      this.clearPlan();
      this.status(
        controller.signal.aborted
          ? this.t('cancelled')
          : this.t('analysisFailed', {
              error: this.l10n.message(e instanceof Error ? e.message : String(e)),
            }),
      );
      if (!controller.signal.aborted) this.adapter.log(e);
    } finally {
      this.controller = null;
      this.lock(false);
      this.el<HTMLButtonElement>('cancel').disabled = true;
      this.el<HTMLButtonElement>('accept-unique').disabled = !this.plan;
      // Initializing a native PDF tab can bring the main window forward.
      if (!this.closed) this.win.focus();
    }
  }
  private current(): Proposal | undefined {
    return this.plan?.proposals[this.activeIndex];
  }
  private visible(p: Proposal): boolean {
    return !this.colorFilter || p.source.color.toLowerCase() === this.colorFilter;
  }
  private renderColors(): void {
    const filter = this.el('color-filter');
    filter.replaceChildren();
    filter.hidden = !this.plan;
    if (!this.plan) return;
    const counts = new Map([['', this.plan.proposals.length]]);
    for (const p of this.plan.proposals) {
      const color = p.source.color.toLowerCase();
      counts.set(color, (counts.get(color) ?? 0) + 1);
    }
    for (const [color, count] of counts) {
      const button = this.win.document.createElement('button');
      button.value = color;
      const name = color ? colorNames.get(color) : 'allColors';
      button.textContent = `${name ? this.t(name) : color.toUpperCase()} (${count})`;
      if (color) {
        const swatch = this.win.document.createElement('span');
        swatch.className = 'color-swatch';
        swatch.style.backgroundColor = color;
        button.append(swatch);
      }
      button.onclick = this.handle(() => this.filterByColor(color));
      filter.append(button);
    }
  }
  private async filterByColor(color: string): Promise<void> {
    if (!this.plan || this.applying || this.controller || color === this.colorFilter) return;
    this.colorFilter = color;
    const current = this.current();
    const changeRow = current && !this.visible(current);
    if (changeRow) this.activeIndex = this.plan.proposals.findIndex((p) => this.visible(p));
    this.renderList();
    if (changeRow) await this.show();
  }
  private chosen(): Candidate | undefined {
    return this.current()?.candidates.find(
      (c) => c.id === this.el<HTMLSelectElement>('candidates').value,
    );
  }
  private renderList(): void {
    for (const button of this.el('color-filter').children)
      button.setAttribute(
        'aria-pressed',
        String((button as HTMLButtonElement).value === this.colorFilter),
      );
    this.text('accept-unique', this.t(this.colorFilter ? 'uniqueVisible' : 'unique'));
    const list = this.el('list');
    list.replaceChildren();
    for (const [index, p] of (this.plan?.proposals ?? []).entries()) {
      if (!this.visible(p)) continue;
      const button = this.win.document.createElement('button');
      button.className = 'annotation-row';
      button.setAttribute('aria-current', String(index === this.activeIndex));
      const title = this.win.document.createElement('span');
      title.textContent = p.source.text || this.t('type', { type: this.typeName(p.source.type) });
      const state = this.win.document.createElement('small');
      state.textContent = `${this.accepted.has(p.source.key) ? this.t('accepted') : this.skipped.has(p.source.key) ? this.t('skipped') : ''}${this.t(p.status)}`;
      button.append(title, state);
      button.onclick = this.handle(async () => {
        this.activeIndex = index;
        this.renderList();
        await this.show();
      });
      list.append(button);
    }
    this.reviewSet();
  }
  private reviewSet(): void {
    const review = this.el('review');
    review.replaceChildren();
    for (const [key, { candidateID }] of this.accepted) {
      const proposal = this.plan?.proposals.find((p) => p.source.key === key),
        c = proposal?.candidates.find((x) => x.id === candidateID);
      if (!proposal || !c) continue;
      const line = this.win.document.createElement('li');
      line.textContent = this.t('reviewLine', {
        old: this.sourcePages(proposal),
        new: this.candidatePages(c),
        text: c.text.replaceAll(PAGE_BREAK, ' ').slice(0, 110),
      });
      if (c.split) line.textContent += ` · ${this.t('splitMethod')}`;
      const remove = this.win.document.createElement('button');
      remove.className = 'remove';
      remove.textContent = this.t('remove');
      remove.setAttribute(
        'aria-label',
        this.t('removeLabel', { text: proposal.source.text.slice(0, 50) }),
      );
      remove.onclick = () => {
        this.accepted.delete(key);
        this.renderList();
      };
      line.append(remove);
      review.append(line);
    }
    const counts = this.selectionCounts();
    const selected = this.t(counts.count === counts.copies ? 'selected' : 'selectedSplit', counts);
    this.text(
      'selected-count',
      this.colorFilter ? `${selected} · ${this.t('hiddenSelected', counts)}` : selected,
    );
    this.el('show-all').hidden = !counts.hidden;
    this.el<HTMLButtonElement>('apply').disabled =
      this.applying || !this.accepted.size || this.plan?.state !== 'review';
  }
  private async show(): Promise<void> {
    const p = this.current();
    this.el('detail').hidden = !p;
    if (!p || !this.plan) return;
    this.text('source-text', p.source.text);
    this.text('comment', p.source.comment || this.t('noComment'));
    this.text(
      'metadata',
      this.t('metadata', {
        type: this.typeName(p.source.type),
        color: p.source.color,
        tags: p.source.tags.join(', ') || this.t('noTags'),
      }),
    );
    const sourceParts = this.parts(p.source.position);
    this.text(
      'source-page',
      this.t(sourceParts.length > 1 ? 'sourcePages' : 'sourcePage', {
        page: this.sourcePages(p),
      }),
    );
    this.text(
      'outcome',
      this.t('outcome', { status: this.t(p.status), reason: this.l10n.message(p.reason) }),
    );
    const select = this.el<HTMLSelectElement>('candidates');
    this.updateCandidateAvailability();
    select.replaceChildren();
    // Nothing doubtful or ambiguous is ever preselected.
    const mustChoose =
      p.status === 'multiple candidates' ||
      p.status === 'doubtful candidate' ||
      (p.recommendedID === null && p.candidates.some(doubtful));
    if (mustChoose && !this.accepted.has(p.source.key)) {
      const placeholder = this.win.document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = this.t('chooseCandidate');
      placeholder.disabled = true;
      select.append(placeholder);
    }
    for (const [index, c] of p.candidates.entries()) {
      const option = this.win.document.createElement('option');
      option.value = c.id;
      option.textContent = `${p.candidates.length > 1 ? this.t('variant', { index: index + 1 }) : ''}${this.t(c.nextPage ? 'candidatePages' : 'candidate', { page: this.candidatePages(c), method: this.t(c.split ? 'splitMethod' : c.hyphenation ? 'hyphenation' : c.method) })}${c.contextMatches ? this.t('contextMatch') : ''}${boundaryDiffers(c) ? this.t('boundaryDiffers') : ''}${c.geometryError ? this.t('noGeometry') : ''}`;
      select.append(option);
    }
    select.value =
      this.accepted.get(p.source.key)?.candidateID ??
      p.recommendedID ??
      (mustChoose ? '' : (p.candidates[0]?.id ?? ''));
    select.onchange = this.handle(async () => {
      // Changing an alternative revokes the old confirmation until Accept is clicked again.
      this.accepted.delete(p.source.key);
      this.renderList();
      await this.previews();
    });
    this.el('open-source').onclick = this.handle(async () => {
      if (this.plan)
        await this.adapter.navigate(this.plan.source.id, p.source.position, p.source.key);
    });
    const sourceNext = sourceParts[1];
    this.el('open-source-next').hidden = !sourceNext;
    this.el('open-source-next').onclick = this.handle(async () => {
      if (this.plan && sourceNext) await this.adapter.navigate(this.plan.source.id, sourceNext);
    });
    for (const [index, id] of ['open-target', 'open-target-next'].entries())
      this.el(id).onclick = this.handle(async () => {
        const part = this.targetParts()[index];
        if (part && this.plan) await this.adapter.navigate(this.plan.target.id, part);
      });
    await this.previews();
  }
  private async previews(): Promise<void> {
    const p = this.current(),
      c = this.chosen(),
      plan = this.plan;
    if (!p || !plan) return;
    const version = ++this.previewVersion;
    const targetParts = this.targetParts(c);
    this.text('accept', this.t(c?.split ? 'acceptSplit' : 'accept'));
    this.el('split-info').hidden = !c?.split;
    this.text(
      'split-info',
      c?.split ? this.t('splitInfo', { number: c.split.skipped, page: c.split.pageLabel }) : '',
    );
    this.el<HTMLButtonElement>('accept').disabled = !!c?.split || !this.canAccept();
    this.el<HTMLButtonElement>('open-target').disabled = !targetParts.length;
    this.el('open-target-next').hidden = !c?.nextPage;
    this.el<HTMLButtonElement>('open-target-next').disabled = !targetParts.length;
    this.text(
      'target-page',
      c
        ? c.nextPage
          ? this.t('targetPages', {
              page: this.candidatePages(c),
              sheet: `${c.pageIndex + 1}–${c.pageIndex + 2}`,
            })
          : this.t('targetPage', { page: c.pageLabel, sheet: c.pageIndex + 1 })
        : p.candidates.length
          ? this.t('chooseTarget')
          : this.t('noTarget'),
    );
    this.text(
      'source-context',
      `${p.sourcePrefix}【${(p.sourcePrintedText ?? p.source.text).replaceAll(PAGE_BREAK, '\n')}】${p.sourceSuffix}`,
    );
    this.text(
      'target-context',
      c?.split
        ? c.split.parts
            .map((part) => this.t('splitPart', { page: part.pageLabel, text: part.text }))
            .join('\n')
        : c
          ? `${c.prefix}【${(c.printedText ?? c.text).replaceAll(PAGE_BREAK, '\n')}】${c.suffix}`
          : '',
    );
    for (const side of ['source', 'target'] as const) {
      const details = c?.hyphenation?.filter((j) => j.side === side) ?? [];
      this.text(`${side}-hyphens`, details.map((j) => this.hyphen(j)).join('\n'));
      this.el(`${side}-hyphens`).hidden = !details.length;
    }
    this.text('geometry', c?.geometryError ? this.l10n.message(c.geometryError) : '');
    const sourceParts = this.parts(p.source.position);
    // A selection crossing a page break shows both pages. A candidate without a verified position
    // still shows that a second page is involved, with the reason instead of an image.
    this.el('source-next').hidden = sourceParts.length < 2;
    this.el('target-next').hidden = !c?.nextPage;
    this.text(
      'source-next-page',
      this.t('nextPage', { page: p.sourceNextPageLabel ?? p.source.position.pageIndex + 2 }),
    );
    this.text(
      'target-next-page',
      c?.nextPage ? this.t('nextPage', { page: c.nextPage.pageLabel }) : '',
    );
    for (const side of ['source', 'source-next', 'target', 'target-next']) {
      this.el<HTMLImageElement>(`${side}-preview`).removeAttribute('src');
      this.text(`${side}-preview-status`, this.t('loading'));
    }
    const render = async (side: string, attachmentID: number, position: Position) => {
      try {
        const data = await this.adapter.preview(
          attachmentID,
          position,
          p.source.color,
          p.source.type,
        );
        if (version !== this.previewVersion || this.closed) return;
        this.el<HTMLImageElement>(`${side}-preview`).src = data;
        this.text(`${side}-preview-status`, '');
      } catch (e) {
        if (version === this.previewVersion)
          this.text(
            `${side}-preview-status`,
            this.t('previewFailed', { error: this.l10n.message(String(e)) }),
          );
      }
    };
    const jobs: Promise<void>[] = [];
    for (const [side, id, parts] of [
      ['source', plan.source.id, sourceParts],
      ['target', plan.target.id, targetParts],
    ] as const) {
      for (const [index, suffix] of ['', '-next'].entries()) {
        const part = parts[index];
        if (part) jobs.push(render(side + suffix, id, part));
        else this.text(`${side}${suffix}-preview-status`, this.t('noPreview'));
      }
    }
    await Promise.all(jobs);
    if (c?.split && version === this.previewVersion && !this.closed)
      this.el<HTMLButtonElement>('accept').disabled = !this.canAccept();
  }
  private accept(): void {
    const p = this.current(),
      c = this.chosen();
    if (!p || !c || !this.canAccept()) return;
    this.accepted.set(p.source.key, {
      sourceKey: p.source.key,
      candidateID: c.id,
      ...(c.split || c.hyphenation ? { manuallyConfirmed: true } : {}),
    });
    this.skipped.delete(p.source.key);
    this.renderList();
    this.next();
  }
  private next(): void {
    const next = this.plan?.proposals.findIndex(
      (p, index) => index > this.activeIndex && this.visible(p),
    );
    if (next !== undefined && next >= 0) {
      this.activeIndex = next;
      this.renderList();
      void this.show().catch((e) => this.status(String(e)));
    }
  }
  private async apply(): Promise<void> {
    if (this.plan?.state !== 'review' || this.applying || this.controller || !this.accepted.size)
      return;
    const selections = [...this.accepted.values()];
    const { source, target } = this.plan;
    const pair = [source, target];
    const counts = this.selectionCounts();
    const { count } = counts;
    let prompt =
      !target.groupName && source.parentID === target.parentID
        ? this.t('applyConfirm', { count, title: target.title })
        : this.t(target.groupName ? 'applyConfirmInGroup' : 'applyConfirmBetweenItems', {
            count,
            source: this.pdfLabel(source, pair),
            target: this.pdfLabel(target, pair),
            group: target.groupName ?? '',
          });
    if (counts.copies !== count) prompt += `\n\n${this.t('selectedSplit', counts)}`;
    if (counts.hidden) prompt += `\n\n${this.t('confirmHidden', counts)}`;
    if (!this.win.confirm(prompt)) return;
    this.lock(true);
    this.status(this.t('writing'));
    try {
      const record = await this.service.apply(this.plan, selections);
      this.status(this.t('created', { count: record.created.length }));
      this.text('apply-result', this.t('applied', { count: record.created.length }));
      const first = record.copies[0];
      this.el<HTMLButtonElement>('open-result').hidden = !first;
      this.el('open-result').onclick = this.handle(async () => {
        if (first) await this.adapter.navigate(record.targetID, first.position, first.key);
      });
    } finally {
      this.lock(false);
      this.el<HTMLButtonElement>('accept-unique').disabled = this.plan.state !== 'review';
    }
  }
}
