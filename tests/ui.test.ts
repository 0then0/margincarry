import assert from 'node:assert/strict';
import test from 'node:test';
import { type Locale, Localization, localeNames, locales } from '../src/l10n.ts';
import type { Glyph, Position, Rect, Selection, Snapshot } from '../src/model.ts';
import { initNoteCopy } from '../src/note-copy-ui.ts';
import type { TransferService } from '../src/transfer.ts';
import { TransferWindow } from '../src/ui.ts';
import type { ZoteroAdapter } from '../src/zotero.ts';

// Small DOM boundary double: tests drive actual UI event handlers and asynchronous state transitions.
class Element {
  value = '';
  textContent = '';
  disabled = false;
  hidden = false;
  selectedIndex = 0;
  src = '';
  style = { backgroundColor: '' };
  children: Element[] = [];
  dataset: Record<string, string> = {};
  attributes = new Map<string, string>();
  onclick: (() => void) | null = null;
  onchange: (() => void) | null = null;
  get selectedOptions() {
    return this.children.filter((child) => child.value === this.value);
  }
  append(...children: Element[]) {
    this.children.push(...children);
  }
  replaceChildren() {
    this.children = [];
  }
  setAttribute(name: string, value: string) {
    this.attributes.set(name, value);
  }
  getAttribute(name: string) {
    return this.attributes.get(name) ?? null;
  }
  removeAttribute(name: string) {
    this.attributes.delete(name);
    if (name === 'src') this.src = '';
  }
}

test('reopening the transfer command reuses the window after its initial blank document unloads', async (t) => {
  let opened = 0;
  let focused = 0;
  const dialog = Object.assign(new EventTarget(), {
    closed: false,
    close() {},
    focus() {
      focused++;
    },
  });
  Object.assign(globalThis, {
    PathUtils: { join: (...parts: string[]) => parts.join('/') },
    Zotero: {
      DataDirectory: { dir: '/profile' },
      getMainWindows: () => [],
      getMainWindow: () => ({
        openDialog: () => {
          opened++;
          return dialog;
        },
      }),
    },
  });
  const { open, stop } = await import('../src/index.ts');
  t.after(() => {
    stop();
    Reflect.deleteProperty(globalThis, 'PathUtils');
    Reflect.deleteProperty(globalThis, 'Zotero');
  });

  await open([1, 2]);
  dialog.dispatchEvent(new Event('unload'));
  await open([1, 2]);
  assert.equal(opened, 1);
  assert.equal(focused, 1);
});

test('rebinding the note copy dialog discards ready and in-flight previews for earlier notes', async () => {
  const nodes = new Map<string, Element>();
  const el = (id: string) => {
    let node = nodes.get(id);
    if (!node) {
      node = new Element();
      nodes.set(id, node);
    }
    return node;
  };
  const document = {
    documentElement: { lang: 'en' },
    getElementById: el,
    createElement: () => new Element(),
    querySelectorAll: () => [],
  };
  const saved: number[] = [];
  const source = {
    id: 11,
    key: 'OLD',
    parentID: 1,
    parentKey: 'SOURCE',
    parentTitle: 'Earlier Version',
    parentType: 'Preprint',
    title: 'old.pdf',
    filename: 'old.pdf',
  };
  const target = {
    id: 12,
    key: 'NEW',
    parentID: 2,
    parentKey: 'TARGET',
    parentTitle: 'Final Version',
    parentType: 'Journal Article',
    title: 'new.pdf',
    filename: 'new.pdf',
  };
  let currentTarget = target;
  const { promise: held, resolve: release } = Promise.withResolvers<void>();
  const { promise: started, resolve: enter } = Promise.withResolvers<void>();
  const bind = initNoteCopy(
    { document, closed: false } as unknown as Window,
    { locale: () => 'en', log: () => {}, selectItem: async () => {} },
    {
      choices: async (id) => ({
        noteTitle: `Note ${id}`,
        operations: [{ id: 'transfer', date: '2026-11-07', source, target }],
      }),
      preview: async (id, operationID) => {
        if (id === 2) {
          enter();
          await held;
        }
        return {
          note: {
            id,
            key: '',
            title: '',
            libraryID: 1,
            isGroup: false,
            parentID: 1,
            html: '',
            editorHTMLs: [],
          },
          operationID,
          html: '',
          rows: [
            { text: `Quote ${id}`, oldPage: '1', newPage: '2' },
            { text: 'Unpaired', oldPage: '7' },
            { text: '', oldPage: '8', image: true },
          ],
          pdfs: {
            source,
            target: currentTarget,
            sourceURIs: [],
            parentURIs: [],
            targetURI: '',
            fingerprints: [],
          },
          annotationFingerprints: [],
        };
      },
      save: async ({ note }) => saved.push(note.id),
    },
  );
  const until = async (done: () => boolean) => {
    for (let i = 0; i < 100 && !done(); i++) await new Promise((r) => setTimeout(r, 0));
    assert.ok(done(), 'Note copy dialog did not finish');
  };
  const preview = () => {
    el('operation').value = 'transfer';
    el('preview').onclick!();
  };
  bind([1]);
  await until(() => !el('preview').disabled);
  preview();
  await until(() => !el('save').disabled);
  const saveFirst = el('save').onclick!;
  bind([2]);
  saveFirst();
  assert.equal(el('save').disabled, true);
  assert.deepEqual(el('note-copy-links').children, []);
  assert.equal(el('note-copy-details').hidden, true);
  await until(() => !el('preview').disabled);
  preview();
  await started;
  bind([3]);
  release();
  await until(() => el('note-copy-source').textContent.includes('Note 3'));
  assert.equal(el('save').disabled, true);
  assert.deepEqual(el('note-copy-links').children, []);
  assert.equal(el('note-copy-details').hidden, true);
  assert.deepEqual(saved, []);
  assert.match(el('operation').children[0]!.textContent, /Final Version \(Journal Article\)/u);
  currentTarget = { ...target, parentID: 3, parentKey: 'MOVED', parentTitle: 'Updated Version' };
  preview();
  await until(() => !el('save').disabled);
  assert.match(el('operation').children[0]!.textContent, /Updated Version \(Journal Article\)/u);
  assert.deepEqual(
    el('note-copy-links').children.map(({ textContent }) => textContent),
    [
      'p. 1 → 2 · Quote 3',
      'p. 7 · No confirmed match, original link kept · Unpaired',
      'p. 8 · No confirmed match, original link kept · image',
    ],
  );
  assert.deepEqual(
    el('note-copy-details').children.map(({ textContent }) => textContent),
    [
      'Source PDF: Earlier Version (Preprint) · old.pdf',
      'Target PDF: Updated Version (Journal Article) · new.pdf',
      'The copied note will appear under Updated Version (Journal Article).',
      'Citations to Earlier Version (Preprint) stay with that item and keep their original pages.',
    ],
  );
  el('save').onclick!();
  await until(() => saved.length === 1);
  assert.deepEqual(saved, [3]);
});

interface Scenario {
  /** Text of the page, or of each consecutive page. */
  old: string | string[];
  new: string | string[];
  quotes: string[];
  colors?: string[];
  /** Source positions, when a quote is not simply found on the first old page. */
  positions?: Position[];
  /** Index of a new page that the host returned only partly. */
  partial?: number;
  footers?: boolean;
  betweenItems?: boolean;
  sameNames?: boolean;
  groupName?: string;
}
// Each test glyph has a 7-unit box; the default scenario is a single 'needle' glyph.
function glyphs(text: string) {
  const chars: Glyph[] = [];
  let x = 10,
    y = 700;
  for (const c of text) {
    if (c === '\n') {
      const previous = chars.at(-1);
      if (previous) previous.lineBreakAfter = true;
      x = 10;
      y -= 20;
      continue;
    }
    const rect: Rect = [x, y, x + 7, y + 10];
    chars.push({ c, rect, inlineRect: [...rect] });
    x += 7;
  }
  return chars;
}
async function fixture(locale: Locale = 'en', scenario?: Scenario) {
  const nodes = new Map<string, Element>();
  const el = (id: string) => {
    let node = nodes.get(id);
    if (!node) {
      node = new Element();
      nodes.set(id, node);
    }
    return node;
  };
  const subtitle = el('subtitle');
  subtitle.dataset.l10n = 'subtitle';
  const sourceImage = el('source-preview');
  sourceImage.setAttribute('data-l10n-alt', 'sourceImage');
  const document = {
    documentElement: { lang: 'en' },
    getElementById: el,
    createElement: () => new Element(),
    querySelectorAll: (selector: string) =>
      selector === '[data-l10n]' ? [subtitle] : selector === '[data-l10n-alt]' ? [sourceImage] : [],
  };
  const confirmations: string[] = [];
  const confirmation = { accepted: true };
  const win = {
    document,
    addEventListener() {},
    focus() {},
    confirm: (message: string) => {
      confirmations.push(message);
      return confirmation.accepted;
    },
  };
  const glyph = { c: 'needle', rect: [10, 700, 52, 710], inlineRect: [10, 700, 52, 710] };
  const pageOf = (chars: object[], index = 0) => ({
    index,
    label: String(index + 1),
    viewBox: [0, 0, 612, 792],
    chars,
  });
  const pagesOf = (text?: string | string[]) =>
    text === undefined ? [pageOf([glyph])] : [text].flat().map((t, i) => pageOf(glyphs(t), i));
  const oldPages = pagesOf(scenario?.old);
  const newPages = pagesOf(scenario?.new);
  if (scenario?.footers)
    for (const p of newPages) {
      const rect = [10, 40, 17, 50];
      Object.assign(p.chars.at(-1)!, { rect, inlineRect: rect });
    }
  if (scenario?.partial !== undefined)
    Object.assign(newPages[scenario.partial]!, { partial: true });
  const source = {
    id: 1,
    key: 'OLD',
    parentID: 3,
    parentTitle: 'Preprint',
    parentType: 'Preprint',
    libraryID: scenario?.groupName ? 12 : 1,
    ...(scenario?.groupName ? { groupName: scenario.groupName } : {}),
    title: 'old',
    filename: 'old.pdf',
    itemFingerprint: 'old',
    file: { path: 'old.pdf', hash: 'a', size: 1, modified: 1 },
    annotations: (scenario?.quotes ?? ['needle']).map((quote, i) => {
      const at = scenario ? [scenario.old].flat()[0]!.indexOf(quote) : 0;
      return {
        key: `ANN${i}`,
        type: 'highlight',
        text: quote,
        comment: '',
        color: scenario?.colors?.[i] ?? '#ffd400',
        tags: [],
        position: scenario?.positions?.[i] ?? {
          pageIndex: 0,
          rects: [scenario ? [10 + 7 * at, 700, 10 + 7 * (at + quote.length), 710] : glyph.rect],
        },
        external: false,
        fingerprint: 's',
      };
    }),
  } as Snapshot;
  const target = {
    ...source,
    id: 2,
    key: 'NEW',
    title: 'new',
    filename: 'new.pdf',
    annotations: [],
    ...(scenario?.betweenItems
      ? { parentID: 4, parentTitle: 'Published paper', parentType: 'Conference Paper' }
      : {}),
  };
  if (scenario?.sameNames) {
    source.parentTitle = target.parentTitle = 'Shared paper title';
    source.title = target.title = source.filename = target.filename = 'paper.pdf';
  }
  let release: () => void = () => {};
  let entered: () => void = () => {};
  const held = new Promise<void>((r) => {
    release = r;
  });
  const started = new Promise<void>((r) => {
    entered = r;
  });
  const extractions: number[] = [];
  const adapter = {
    locale: () => locale,
    choices: async () => [source, target],
    controller: () => new AbortController(),
    pair: async () => [source, target],
    pages: async (id: number) => {
      extractions.push(id);
      return id === 1 ? oldPages : newPages;
    },
    snapshot: async (id: number) => (id === 1 ? source : target),
    yield: async () => {},
    log() {},
    preview: async (id: number, position: Position) => {
      entered();
      await held;
      if (failing.page === position.pageIndex) throw new Error('render failed');
      previews.push([id, position]);
      return `data:image/png;base64,fixture${id}-${position.pageIndex}`;
    },
    navigate: async (id: number, position: Position, key?: string) => {
      navigations.push([id, position, key]);
    },
  } as unknown as ZoteroAdapter;
  const previews: [number, Position][] = [];
  const navigations: [number, Position, string | undefined][] = [];
  const failing: { page: number | null } = { page: null };
  const applied: Selection[][] = [];
  const ui = new TransferWindow(win as unknown as Window, adapter, {
    journal: async () => [],
    apply: async (_plan: unknown, selections: Selection[]) => {
      applied.push(selections);
      return { created: selections, copies: [] };
    },
  } as unknown as TransferService);
  await ui.init([1, 2]);
  el('old').value = '1';
  el('new').value = '2';
  el('new').onchange!();
  const until = async (done: () => boolean) => {
    for (let i = 0; i < 100 && !done(); i++) await new Promise((r) => setTimeout(r, 0));
    assert.ok(done(), 'UI did not finish');
  };
  return {
    el,
    source,
    extractions,
    color: (value: string) => el('color-filter').children.find((b) => b.value === value)!,
    document,
    started,
    release,
    until,
    applied,
    previews,
    navigations,
    failing,
    confirmation,
    confirmations,
  };
}

test('cancel while first previews load leaves no applicable plan or stale image', async () => {
  const { el, started, release, until } = await fixture();
  el('analyze').onclick!();
  await started;
  assert.equal(el('cancel').disabled, false);
  assert.equal(el('language-en').disabled, true);
  assert.equal(el('language-ru').disabled, true);
  assert.equal(el('accept').disabled, true);
  el('cancel').onclick!();
  release();
  await until(() => el('cancel').disabled);
  assert.equal(el('status').textContent, 'Analysis cancelled. Nothing was written.');
  assert.equal(el('selected-count').textContent, 'Selected to write: 0');
  assert.equal(el('detail').hidden, true);
  assert.equal(el('apply').disabled, true);
});

for (const locale of locales) {
  test(`direction change clears the visible review count (${locale})`, async () => {
    const { el, document, release, until } = await fixture(locale);
    release();
    el('analyze').onclick!();
    await until(() => el('cancel').disabled);
    el('accept').onclick!();
    assert.equal(
      el('selected-count').textContent,
      new Localization(locale).t('selected', { count: 1 }),
    );
    el('old').onchange!();
    assert.equal(
      el('selected-count').textContent,
      new Localization(locale).t('selected', { count: 0 }),
    );
    assert.equal(el('review').children.length, 0);
    assert.equal(el('apply').disabled, true);
    assert.equal(document.documentElement.lang, locale);
    assert.equal(el('subtitle').textContent, new Localization(locale).t('subtitle'));
    assert.equal(
      el('source-preview').getAttribute('alt'),
      new Localization(locale).t('sourceImage'),
    );
  });
}

test('every language button switches the dialog and preserves accepted locations', async () => {
  const { el, document, release, until } = await fixture();
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  el('accept').onclick!();
  const buttons = el('language-options').children;
  assert.deepEqual(
    buttons.map((button) => button.textContent),
    locales.map((locale) => localeNames[locale]),
  );
  assert.deepEqual(
    buttons.map((button) => button.id),
    locales.map((locale) => `language-${locale}`),
  );
  for (const locale of [...locales.slice(1), 'en'] as const) {
    const l = new Localization(locale);
    el(`language-${locale}`).onclick!();
    await until(
      () =>
        document.documentElement.lang === locale &&
        el('status').textContent === l.t('analyzed', { count: 1 }),
    );
    assert.equal(el('selected-count').textContent, l.t('selected', { count: 1 }));
    assert.equal(el('subtitle').textContent, l.t('subtitle'));
    assert.ok(el('outcome').textContent.startsWith(l.t('unique candidate')), locale);
    assert.equal(el('source-preview').getAttribute('alt'), l.t('sourceImage'));
    assert.ok(el('metadata').textContent.startsWith(l.t('typeHighlight')), locale);
    assert.equal(el('apply').disabled, false);
    for (const other of locales)
      assert.equal(
        el(`language-${other}`).getAttribute('aria-pressed'),
        String(other === locale),
        `${locale}/${other}`,
      );
  }
});

test('Russian status text translates the reason of a proposal', async () => {
  const { el, release, until } = await fixture('ru');
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  assert.match(el('outcome').textContent, /Одно вхождение текста/);
});

for (const locale of locales) {
  test(`the initial review count and language button are localized before analysis (${locale})`, async () => {
    const { el } = await fixture(locale);
    assert.equal(
      el('selected-count').textContent,
      new Localization(locale).t('selected', { count: 0 }),
    );
    assert.equal(el('apply').disabled, true);
    for (const other of locales)
      assert.equal(el(`language-${other}`).getAttribute('aria-pressed'), String(other === locale));
  });
}

const mixed: Scenario = {
  old: 'see 41.0 and cat and not',
  new: 'see 41.03 and concatenate and cannot',
  quotes: ['see', '41.0', 'cat', 'not'],
};

test('colors count sources once, refresh the first visible preview and reset on reanalysis', async () => {
  const { el, color, release, until, source, previews, extractions } = await fixture('ru', {
    old: 'blue repeat missing cat sample',
    new: 'blue repeat repeat concatenate sample',
    quotes: ['blue', 'repeat', 'missing', 'cat', 'sample'],
    colors: ['#2ea8e5', '#ffd400', '#FFD400', '#ffd400', '#aBc123'],
  });
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  const labels = () => el('color-filter').children.map((b) => b.textContent);
  assert.deepEqual(labels(), ['Все цвета (5)', 'Синий (1)', 'Жёлтый (3)', '#ABC123 (1)']);
  assert.equal(color('').getAttribute('aria-pressed'), 'true');
  assert.equal(color('#abc123').children[0]!.style.backgroundColor, '#abc123');
  color('#ffd400').onclick!();
  assert.equal(el('accept-unique').textContent, 'Выбрать однозначные среди видимых');
  assert.deepEqual(
    el('list').children.map((r) => r.children[0]!.textContent),
    ['repeat', 'missing', 'cat'],
  );
  assert.equal(el('list').children[0]!.getAttribute('aria-current'), 'true');
  assert.equal(el('source-text').textContent, 'repeat');
  assert.equal(el('candidates').children.length, 3);
  assert.equal(el('target-preview').src, '');
  el('accept-unique').onclick!();
  assert.equal(el('apply').disabled, true);
  color('#abc123').onclick!();
  await until(() => !!el('target-preview').src);
  assert.equal(el('source-text').textContent, 'sample');
  assert.deepEqual(previews.at(-2), [1, source.annotations[4]!.position]);
  assert.match(el('target-context').textContent, /【sample】/);
  assert.deepEqual(extractions, [1, 2]);
  el('accept').onclick!();
  source.annotations.pop();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  assert.deepEqual(labels(), ['Все цвета (4)', 'Синий (1)', 'Жёлтый (3)']);
  assert.equal(color('').getAttribute('aria-pressed'), 'true');
  assert.equal(el('accept-unique').textContent, 'Выбрать однозначные');
  assert.equal(el('list').children.length, 4);
  assert.equal(el('apply').disabled, true);
  assert.equal(el('show-all').hidden, true);
});

test('switching from a missing result to another color enables manual candidate selection', async () => {
  const { el, color, release, until, applied } = await fixture('en', {
    old: 'missing repeat',
    new: 'repeat new repeat',
    quotes: ['missing', 'repeat'],
    colors: ['#2ea8e5', '#ffd400'],
  });
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  const candidates = el('candidates');
  assert.equal(candidates.disabled, true);
  color('#ffd400').onclick!();
  assert.equal(candidates.disabled, false);
  assert.equal(candidates.value, '');
  assert.equal(el('accept').disabled, true);
  candidates.value = candidates.children[2]!.value;
  candidates.onchange!();
  await until(() => !el('accept').disabled);
  el('accept').onclick!();
  color('#2ea8e5').onclick!();
  assert.equal(candidates.disabled, true);
  el('apply').onclick!();
  await until(() => applied.length === 1);
  assert.deepEqual(applied[0], [{ sourceKey: 'ANN1', candidateID: '0:11:17' }]);
});

test('filtered bulk selection respects skips, manual choices and cancellation in a group', async () => {
  const { el, color, release, until, applied, confirmation, confirmations } = await fixture('en', {
    old: 'skip blue take repeat',
    new: 'skip blue take repeat repeat',
    quotes: ['skip', 'blue', 'take', 'repeat'],
    colors: ['#ffd400', '#2ea8e5', '#ffd400', '#2ea8e5'],
    groupName: 'Team',
    betweenItems: true,
  });
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  color('#ffd400').onclick!();
  el('skip').onclick!();
  assert.equal(el('source-text').textContent, 'take');
  color('#2ea8e5').onclick!();
  el('accept').onclick!();
  assert.equal(el('source-text').textContent, 'repeat');
  const choice = el('candidates').children[2]!.value;
  el('candidates').value = choice;
  el('candidates').onchange!();
  el('accept').onclick!();
  color('#ffd400').onclick!();
  el('accept-unique').onclick!();
  assert.match(el('list').children[0]!.children[1]!.textContent, /^Skipped/);
  assert.equal(el('selected-count').textContent, 'Selected to write: 3 · Hidden by filter: 2');
  assert.equal(el('show-all').hidden, false);
  el('show-all').onclick!();
  assert.equal(el('list').children.length, 4);
  assert.equal(el('show-all').hidden, true);
  el('list').children[3]!.onclick!();
  assert.equal(el('candidates').value, choice);
  color('#ffd400').onclick!();
  confirmation.accepted = false;
  el('apply').onclick!();
  await until(() => confirmations.length === 1);
  assert.match(confirmations[0]!, /group “Team”/);
  assert.match(confirmations[0]!, /hidden by the filter will also be transferred \(2\)/);
  assert.deepEqual(applied, []);
  assert.equal(el('review').children.length, 3);
  confirmation.accepted = true;
  el('apply').onclick!();
  await until(() => applied.length === 1);
  assert.deepEqual(applied[0], [
    { sourceKey: 'ANN1', candidateID: '0:5:9' },
    { sourceKey: 'ANN3', candidateID: choice },
    { sourceKey: 'ANN2', candidateID: '0:10:14' },
  ]);
});

for (const locale of locales) {
  test(`mass selection skips doubtful word and number matches; manual choice still applies (${locale})`, async () => {
    const { el, release, until, applied } = await fixture(locale, mixed);
    const l = new Localization(locale);
    release();
    el('analyze').onclick!();
    await until(() => el('cancel').disabled);
    const rows = () => el('list').children.map((row) => row.children[1]!.textContent);
    assert.deepEqual(rows(), [
      l.t('unique candidate'),
      l.t('doubtful candidate'),
      l.t('doubtful candidate'),
      l.t('doubtful candidate'),
    ]);

    el('accept-unique').onclick!();
    assert.equal(el('selected-count').textContent, l.t('selected', { count: 1 }));
    assert.deepEqual(rows().slice(1), Array(3).fill(l.t('doubtful candidate')));

    // The doubtful row explains itself, preselects nothing and cannot be accepted blindly.
    el('list').children[1]!.onclick!();
    await until(() => el('outcome').textContent.startsWith(l.t('doubtful candidate')));
    assert.equal(el('candidates').value, '');
    assert.equal(el('accept').disabled, true);
    assert.match(el('candidates').children[1]!.textContent, new RegExp(l.t('boundaryDiffers')));

    // A person can still inspect and select it deliberately.
    el('candidates').value = '0:4:8';
    el('candidates').onchange!();
    await until(() => !el('accept').disabled);
    el('accept').onclick!();
    assert.equal(el('selected-count').textContent, l.t('selected', { count: 2 }));
    el('apply').onclick!();
    await until(() => applied.length === 1);
    assert.deepEqual(applied[0], [
      { sourceKey: 'ANN0', candidateID: '0:0:3' },
      { sourceKey: 'ANN1', candidateID: '0:4:8' },
    ]);
  });
}

const breakRect = (from: number, to: number) => [10 + 7 * from, 700, 10 + 7 * to, 710];

test('the choices and confirmation distinguish identically named PDFs from different items', async () => {
  const { el, release, until, confirmation, confirmations } = await fixture('en', {
    old: 'intro needle',
    new: 'intro needle',
    quotes: ['needle'],
    betweenItems: true,
    sameNames: true,
  });
  const source = 'Shared paper title (Preprint) · paper.pdf [OLD]';
  const target = 'Shared paper title (Conference Paper) · paper.pdf [NEW]';
  assert.deepEqual(
    el('old').children.map((option) => option.textContent),
    [source, target],
  );
  assert.equal(el('old-pdf').textContent, source);
  assert.equal(el('new-pdf').textContent, target);

  confirmation.accepted = false;
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  el('accept-unique').onclick!();
  el('apply').onclick!();
  await until(() => confirmations.length === 1);
  assert.ok(confirmations[0]!.includes(`Source PDF\n${source}\n\nTarget PDF\n${target}`));
});

test('a group review and confirmation name the group and both PDFs', async () => {
  const { el, release, until, confirmation, confirmations, applied } = await fixture('en', {
    old: 'intro needle',
    new: 'intro needle',
    quotes: ['needle'],
    groupName: 'Research Team',
    betweenItems: true,
  });
  assert.equal(el('old-pdf').textContent, 'Preprint · old.pdf');
  assert.equal(el('new-pdf').textContent, 'Published paper · new.pdf');
  assert.equal(el('cross-item-note-copy').hidden, false);
  assert.equal(el('transfer-group').textContent, 'Group “Research Team”');
  el('language-ru').onclick!();
  await until(() => el('transfer-group').textContent === 'Группа «Research Team»');

  confirmation.accepted = false;
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  el('accept-unique').onclick!();
  el('apply').onclick!();
  await until(() => confirmations.length === 1);
  assert.match(confirmations[0]!, /группе «Research Team»/u);
  assert.match(confirmations[0]!, /Исходный PDF\nPreprint · old\.pdf/u);
  assert.match(confirmations[0]!, /Целевой PDF\nPublished paper · new\.pdf/u);
  assert.deepEqual(applied, []);
});

test('batch apply skips an ambiguous word break even after its location is previewed', async () => {
  const { el, release, until, applied, navigations, confirmation, confirmations } = await fixture(
    'en',
    {
      old: 'intro international',
      new: ['intro inter\u00ad\n', 'national conclusion', 'inter\u00ad\nnational'],
      quotes: ['intro', 'international'],
      betweenItems: true,
    },
  );
  assert.equal(el('old-pdf').textContent, 'Preprint · old.pdf');
  assert.equal(el('new-pdf').textContent, 'Published paper · new.pdf');
  assert.equal(el('cross-item-note-copy').hidden, false);
  el('swap').onclick!();
  assert.equal(el('old-pdf').textContent, 'Published paper · new.pdf');
  assert.equal(el('new-pdf').textContent, 'Preprint · old.pdf');
  el('swap').onclick!();
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  el('accept-unique').onclick!();
  assert.equal(el('selected-count').textContent, 'Selected to write: 1');
  el('list').children[1]!.onclick!();
  await until(() => el('outcome').textContent.startsWith('Multiple candidates'));
  assert.equal(el('candidates').value, '');
  assert.equal(el('accept').disabled, true);
  const choice = el('candidates').children.find((option) => option.value.includes('+'))!;
  el('candidates').value = choice.value;
  el('candidates').onchange!();
  await until(() => !el('accept').disabled);
  assert.match(el('source-context').textContent, /【international】/);
  assert.match(el('target-context').textContent, /【inter\u00ad\nnational】/);
  assert.match(el('target-hyphens').textContent, /Pages 1–2.*soft hyphen U\+00AD/);
  el('open-target-next').onclick!();
  await until(() => navigations.length === 1);
  assert.deepEqual(navigations[0]?.[1], { pageIndex: 1, rects: [breakRect(0, 8)] });
  confirmation.accepted = false;
  el('apply').onclick!();
  await until(() => confirmations.length === 1);
  assert.match(
    confirmations[0]!,
    /Source PDF\nPreprint · old\.pdf\n\nTarget PDF\nPublished paper · new\.pdf/u,
  );
  assert.deepEqual(applied, []);
  confirmation.accepted = true;
  el('apply').onclick!();
  await until(() => applied.length === 1);
  assert.deepEqual(applied[0], [{ sourceKey: 'ANN0', candidateID: '0:0:5' }]);
});

test('accepting a specific word break supplies manual confirmation to apply', async () => {
  const { el, release, until, applied } = await fixture('en', {
    old: 'international',
    new: 'inter-\nnational',
    quotes: ['international'],
  });
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  assert.equal(el('candidates').value, '');
  const option = el('candidates').children[1]!;
  el('candidates').value = option.value;
  el('candidates').onchange!();
  await until(() => !el('accept').disabled);
  el('accept').onclick!();
  el('apply').onclick!();
  await until(() => applied.length === 1);
  assert.deepEqual(applied[0], [
    { sourceKey: 'ANN0', candidateID: option.value, manuallyConfirmed: true },
  ]);
});

for (const locale of locales) {
  test(`a proposal across a page break shows, opens and applies both pages (${locale})`, async () => {
    const { el, release, until, applied, previews, navigations } = await fixture(locale, {
      old: 'intro alpha beta outro',
      new: ['intro alpha', 'beta outro'],
      quotes: ['alpha beta'],
    });
    const l = new Localization(locale);
    release();
    el('analyze').onclick!();
    await until(() => el('cancel').disabled);
    assert.equal(el('target-page').textContent, l.t('targetPages', { page: '1–2', sheet: '1–2' }));
    assert.equal(
      el('candidates').children[0]!.textContent,
      l.t('candidatePages', { page: '1–2', method: l.t('exact') }),
    );
    assert.equal(el('source-page').textContent, l.t('sourcePage', { page: 1 }));
    assert.equal(el('target-next-page').textContent, l.t('nextPage', { page: '2' }));
    // One image per affected page; the one-page source has no second image or button.
    assert.equal(el('source-next').hidden, true);
    assert.equal(el('open-source-next').hidden, true);
    assert.equal(el('target-next').hidden, false);
    assert.equal(el('open-target-next').hidden, false);
    assert.equal(el('target-preview').src, 'data:image/png;base64,fixture2-0');
    assert.equal(el('target-next-preview').src, 'data:image/png;base64,fixture2-1');
    assert.equal(el('target-next-preview-status').textContent, '');
    assert.deepEqual(
      previews.filter(([id]) => id === 2).map(([, position]) => position),
      [
        { pageIndex: 0, rects: [breakRect(6, 11)] },
        { pageIndex: 1, rects: [breakRect(0, 4)] },
      ],
    );
    el('open-target').onclick!();
    el('open-target-next').onclick!();
    await until(() => navigations.length === 2);
    assert.deepEqual(navigations, [
      [2, { pageIndex: 0, rects: [breakRect(6, 11)] }, undefined],
      [2, { pageIndex: 1, rects: [breakRect(0, 4)] }, undefined],
    ]);
    // Nothing is written by the analysis: the candidate still needs Accept and a confirmed Apply.
    assert.equal(el('selected-count').textContent, l.t('selected', { count: 0 }));
    assert.equal(el('apply').disabled, true);
    el('accept').onclick!();
    assert.equal(
      el('review').children[0]!.textContent,
      l.t('reviewLine', { old: '1', new: '1–2', text: 'alpha beta' }),
    );
    el('apply').onclick!();
    await until(() => applied.length === 1);
    assert.deepEqual(applied[0], [{ sourceKey: 'ANN0', candidateID: '0:6:11+0:4' }]);
  });
}

test('a source across a page break shows and opens both of its pages', async () => {
  const position = { pageIndex: 0, rects: [breakRect(6, 11)], nextPageRects: [breakRect(0, 4)] };
  const { el, release, until, previews, navigations } = await fixture('en', {
    old: ['intro alpha', 'beta outro'],
    new: 'intro alpha beta outro',
    quotes: ['alpha beta'],
    positions: [position as Position],
  });
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  assert.match(el('outcome').textContent, /^Unique candidate/);
  assert.equal(el('source-page').textContent, 'Source · pages 1–2');
  assert.equal(el('source-next-page').textContent, 'Continues on page 2');
  assert.equal(el('target-page').textContent, 'Target · page 1 (sheet 1)');
  assert.equal(el('source-next').hidden, false);
  assert.equal(el('target-next').hidden, true);
  assert.equal(el('open-target-next').hidden, true);
  assert.equal(el('source-next-preview').src, 'data:image/png;base64,fixture1-1');
  assert.deepEqual(
    previews.filter(([id]) => id === 1).map(([, part]) => part),
    [
      { pageIndex: 0, rects: position.rects },
      { pageIndex: 1, rects: position.nextPageRects },
    ],
  );
  el('open-source').onclick!();
  el('open-source-next').onclick!();
  await until(() => navigations.length === 2);
  // The first part opens the annotation itself; the second its rectangles on the next page.
  assert.deepEqual(navigations, [
    [1, position, 'ANN0'],
    [1, { pageIndex: 1, rects: position.nextPageRects }, undefined],
  ]);
  el('accept').onclick!();
  assert.equal(el('review').children[0]!.textContent, 'p. 1–2 → 1 · alpha beta');
});

test('a failed preview of the second page is reported next to it', async () => {
  const { el, release, until, failing } = await fixture('en', {
    old: 'intro alpha beta outro',
    new: ['intro alpha', 'beta outro'],
    quotes: ['alpha beta'],
  });
  failing.page = 1;
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  assert.equal(el('target-preview').src, 'data:image/png;base64,fixture2-0');
  assert.equal(el('target-preview-status').textContent, '');
  assert.equal(el('target-next').hidden, false);
  assert.equal(el('target-next-preview').src, '');
  assert.match(
    el('target-next-preview-status').textContent,
    /^Preview unavailable: .*render failed/,
  );
});

test('a candidate whose second page was only partly extracted cannot be accepted or mass-selected', async () => {
  const { el, release, until } = await fixture('en', {
    old: 'intro alpha beta outro',
    new: ['intro alpha', 'beta outro'],
    quotes: ['alpha beta'],
    partial: 1,
  });
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  assert.match(el('outcome').textContent, /^Processing error/);
  // It is still shown as a two-page occurrence, with the reason instead of an image.
  assert.equal(el('target-page').textContent, 'Target · pages 1–2 (sheets 1–2)');
  assert.match(el('candidates').children[0]!.textContent, /no reliable geometry/);
  assert.equal(el('geometry').textContent, 'The host returned partial page data.');
  assert.equal(el('target-next').hidden, false);
  for (const id of ['target-preview', 'target-next-preview']) {
    assert.equal(el(id).src, '');
    assert.equal(el(`${id}-status`).textContent, 'No verified location to preview.');
  }
  assert.equal(el('accept').disabled, true);
  assert.equal(el('open-target').disabled, true);
  assert.equal(el('open-target-next').disabled, true);
  el('accept-unique').onclick!();
  assert.equal(el('selected-count').textContent, 'Selected to write: 0');
  assert.equal(el('apply').disabled, true);
});

test('numbered gap preview requires a fresh manual choice and counts both copies', async () => {
  const { el, color, release, until, applied, confirmations } = await fixture('en', {
    old: 'alpha beta missing',
    new: ['alpha\n1', 'beta\n2'],
    quotes: ['alpha beta', 'missing'],
    colors: ['#ffd400', '#2ea8e5'],
    footers: true,
  });
  release();
  el('analyze').onclick!();
  await until(() => el('cancel').disabled);
  assert.equal(color('#ffd400').textContent, 'Yellow (1)');
  color('#ffd400').onclick!();
  assert.equal(el('candidates').value, '');
  assert.equal(el('accept').disabled, true);
  const choice = el('candidates').children[1]!.value;
  const choose = async () => {
    el('candidates').value = choice;
    el('candidates').onchange!();
    await until(() => !el('accept').disabled);
  };
  await choose();
  assert.match(el('split-info').textContent, /“1”.*Two highlights.*first.*comment and tags/);
  assert.match(el('target-context').textContent, /Page 1 · 【alpha】\nPage 2 · 【beta】/);
  assert.equal(el('target-preview').src, 'data:image/png;base64,fixture2-0');
  assert.equal(el('target-next-preview').src, 'data:image/png;base64,fixture2-1');
  el('accept-unique').onclick!();
  assert.equal(el('apply').disabled, true);
  el('accept').onclick!();
  assert.equal(
    el('selected-count').textContent,
    'Selected originals: 1 · Copies: 2 · Hidden by filter: 0',
  );
  el('candidates').value = '';
  el('candidates').onchange!();
  assert.equal(el('apply').disabled, true);
  assert.equal(el('split-info').hidden, true);
  await choose();
  el('accept').onclick!();
  color('#2ea8e5').onclick!();
  assert.equal(
    el('selected-count').textContent,
    'Selected originals: 1 · Copies: 2 · Hidden by filter: 1',
  );
  el('apply').onclick!();
  await until(() => applied.length === 1);
  assert.match(confirmations[0]!, /Selected originals: 1 · Copies: 2/);
  assert.match(confirmations[0]!, /hidden by the filter will also be transferred \(1\)/);
  assert.deepEqual(applied[0], [
    { sourceKey: 'ANN0', candidateID: choice, manuallyConfirmed: true },
  ]);
});
