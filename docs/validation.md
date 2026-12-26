# Validation

This page states what has been verified, how, and what has not. It separates three kinds of evidence, because they answer different questions:

- **Automated tests** run in CI and on every contributor's machine, against fakes of the Zotero boundary.
- **Native checks** run the built plugin inside a real Zotero, in an isolated profile with a disposable library.
- **Corpus checks** compare the matcher with an independent oracle on two real pairs of paper revisions.

CI does not start Zotero. Native tests use disposable libraries, including an isolated personal library for the numbered control.

## Split highlights before v0.10.0, Zotero 10.0.9, macOS

The working tree based on v0.9.0 (`639a678`) produced an XPI with SHA-256 `7d650c6c9aa36d0edfe6b2566b1b114f0c46d32afc7c1de50093c6be98533c14`. The manifest still says 0.9.0. These results apply to the development build.

- In a fresh isolated profile, a mouse drag created one native highlight in `single.pdf`. The fixture script added one comment and two tags. In `footer.pdf`, the printed footers were 1 and 2. Bulk selection left the count at zero. Choosing the location displayed both fragments and both highlighted pages, the omitted 1 and the first-copy metadata rule. Manual acceptance and confirmation created two highlights.
- After closing and reopening the target PDF, the reader loaded two distinct single-page positions matching the independent lines in `expected.json`. Their text joined with a space matched the source, excluding the number. Both had the source color. Only the first had the comment and tags.
- A fresh plan refused a confirmed repeat. A child note preview explained why the link would stay on the original. That note contained no other link to update, so saving was disabled.
- After a full restart of the isolated Zotero process, one Undo moved both keys to Trash. The source matched its journal snapshot. Injecting a failure before the second save on another attempt left no copy and a recovered failed record. On a subsequent transfer, editing the second comment in the reader blocked Undo and left both copies unchanged.
- The 32-case LoRA and Attention corpus retained all 23 positive cases, zero wrong recommendations and the four known `lora-15` geometry discrepancies below. Status counts matched the historical baseline.
- `npm run check` passed with 236 tests. Playwright checked manual selection, removal, language switching and horizontal overflow at 900 and 1180 px in all seven languages using a simulated reader. The native split check used English and bottom numbering. Top numbering and a saved mixed-link note were checked in automated tests.

### Review build

The revised XPI (SHA-256 `922179f1607d9bba948505ef44abc7018fa4226eddf4a6f3d86d67dfab852781`) passed `npm run check` with 239 tests. New cases cover a page number mistaken for missing quote text, digits from separate columns or in reverse order, and a repeat after editing the original comment. Playwright repeated the seven-language check at both widths.

In the same isolated Zotero 10.0.9 profile, a fresh analysis after editing the original comment matched both sets of reference rectangles and skipped 1. Applying the repeat through the service left both existing copies and the journal unchanged. The score for all 32 corpus cases was identical to the first run. The mouse selection, write, rollback and restart checks above used the earlier XPI.

## Historical validation status

The following summary covers [v0.2.0](releases/v0.2.0.md). The v0.1.2 build named below was prepared but never published; its runtime code shipped in v0.2.0 with only the manifest version changed. These are historical checks of that build, not a new native validation of the v0.2.0 package. The older corpus and lifecycle results retain their own version limits.

- **Automated tests, strict TypeScript, Biome, XPI packaging:** pass for v0.1.2 (`npm run check`).
- **All seven interface languages in the real dialog:** checked for v0.1.2 on Zotero 10.0.7, macOS. No clipped text, overlap, or horizontal scrolling at 1180 and 900 px.
- **Native lifecycle (apply, repeat protection, Undo):** run through the real dialog for v0.1.2 on Zotero 10.0.7, macOS. Restart persistence and the edited-copy conflict were verified for the published v0.1.0 package on Zotero 10.0.6; the transfer code is the same.
- **Real revision corpus (32 cases):** recorded for the v0.1.0 matcher; not re-run for the v0.1.2 boundary check.
- **Windows, Linux, other Zotero releases:** not verified.

## Automated tests

`npm run check` runs Biome (formatting, imports, lint, warnings as errors), strict TypeScript, the `node:test` suite, and the XPI build. The tests cover:

- matching: exact and normalized quotes, repeats and context, the candidate limit, grapheme and glyph boundaries, geometry, and the word and number boundary model with Latin, Cyrillic, Chinese, and Japanese examples;
- selections across a page break: one page to two, two to one, and two to two, verification of both source parts, the page break as one space, ligatures and combining marks at the break, text between the parts, isolated glyphs, a line-end hyphen, a missing or partial second page, and the size limit for both parts;
- transfer: transactional writes, rollback, the journal and its recovery, repeat protection, and conflict-aware Undo;
- the dialog: cancellation, selection state, mass selection, manual choice of a doubtful candidate, and language switching with accepted proposals;
- localization: key and placeholder parity in every language, that every project-owned message in the code is translated, and the language selection from Zotero's locale;
- packaging: a build from a path with spaces and non-ASCII characters.

## Native checks

Native checks use a separate Zotero profile and data directory under `.local/`, driven by the developer harness described in the [development guide](development.md#isolated-zotero-profile). The harness is never part of the XPI.

### Published v0.1.0, Zotero 10.0.6, macOS

The [October 7 report](native-v010-validation.md) and the [October 8 follow-up](native-v010-followup.md) record checks of the published v0.1.0 package, identified by its SHA-256:

- the Tools menu item and the dialog, with the original and proposed locations rendered from the real PDFs;
- creating copies through the dialog, their comments, colors, and tags, and the unchanged source annotations, PDFs, and pre-existing target annotations;
- repeat blocking, including after a restart;
- Undo, including the refusal when a copy was edited, and the reader refresh after Undo;
- ordinary mouse-created annotations, and live highlight and underline overlays for the four known geometry outliers.

Result: **pass with risks**. The risks are the geometry discrepancies listed below. The earlier [Zotero 10.0.5 development reports](../validation/README.md) describe a different build and are retained as history only.

### v0.1.2, Zotero 10.0.7, macOS

The dialog was opened in an isolated profile with a small synthetic item (two PDF revisions, eight source annotations, one for each outcome plus a long quote and a long comment). In each of the seven languages, at widths of 1180 and 900 px, the check selected the unique, doubtful, ambiguous, and long cases and recorded screenshots and layout metrics. No element had text wider than its box, no page scrolled horizontally, and no button wrapped onto more than two lines. The screenshots were also read for natural wording and visual balance. The method is [in the development guide](development.md#checking-the-dialog-in-every-language), and the result is recorded in [`validation/v0.1.2/ui-languages.json`](../validation/v0.1.2/ui-languages.json).

A second script then drove the real dialog through the whole lifecycle on the same item: **Select unique proposals** took the two unique proposals and skipped every doubtful one, a doubtful candidate was preselected for nobody and could be chosen by hand, and applying three selections created three highlights with the original comments, colors, and tags. The source annotations and both PDF files were unchanged. A repeat attempt after a new analysis was refused, and **Undo last transfer** moved the three copies to the Trash. The record is [`validation/v0.1.2/ui-lifecycle.json`](../validation/v0.1.2/ui-lifecycle.json). The restart and edited-copy conflict cases were not repeated for v0.1.2; the v0.1.0 evidence covers them with identical transfer code.

### v0.1.2: text in the supported languages

The matcher was also run on real PDFs written in Russian, Spanish, German, French, Japanese, and Brazilian Portuguese. For each language, an old and a new revision were printed to PDF with Chrome, so the fonts are embedded and Zotero extracts the text as it would from any PDF. The new revision has a different column width and an extra first paragraph, so lines re-wrap and a paragraph moves. In an isolated Zotero profile, one source highlight per quote was created from the plugin's own glyph rectangles, the plugin's analysis ran, and every outcome was compared with the expectation written down beforehand: a moved paragraph, a re-wrapped passage, a number that grows (`41,0` into `41,03`), a word that becomes part of a longer word, a removed sentence, an accent or letter that changed, and a word broken across lines at a soft hyphen. All 45 cases gave the expected outcome ([`validation/v0.1.2/languages.json`](../validation/v0.1.2/languages.json)).

Two real extraction behaviors came out of this check. Chrome's text layer delivered some Cyrillic and Japanese text in decomposed form, which the NFC normalization handles. Soft-hyphen breaks left no hyphen in the text layer, so those words matched normally.

The generator is one tool, so the check does not speak for every PDF producer. LaTeX output, for example, can keep break hyphens and put accents in separate glyphs. The same cases also run as unit tests (`tests/languages.test.ts`) with synthetic pages, including decomposed accents, which real PDFs from other producers will contain.

### v0.4.0 code: selections across a page break, Zotero 10.0.9, macOS

This check ran the code that became v0.4.0, before its version number changed, built as an XPI with SHA-256 `9518d55e1b9fbe8eb15a6d9bd7e5fafda2d24ca909914df1155a996977cc078e`, in a new isolated profile. It is not a check of the published v0.4.0 package, whose manifest version and therefore checksum differ. The method is [in the development guide](development.md#checking-selections-across-a-page-break).

- A highlight was created in the reader by dragging the mouse from the last line of page 1 to the second line of page 2 of a fixture PDF. Zotero stored one annotation with one rectangle on the first page, two under `nextPageRects`, the page label of the first page, and the two parts of the text joined by one space.
- The real dialog proposed one unique location in a revision with the page break one line later. Both source pages and both target pages were rendered with their highlighted lines and read on screen. After acceptance and confirmation, one highlight existed in the target with the quote, comment, color, and tags of the source and with rectangles equal to the independently computed ones on both pages. A recalculated plan refused a repeat.
- After closing and reopening the target, the reader loaded the same annotation and displayed it on both pages.
- A note made from the source annotation was copied through the note dialog. The copied link named the target attachment, the created annotation, and its whole position with both parts, and opening it with the call the note editor makes opened the target at page 1 with that annotation.
- **Undo last transfer** moved only the created annotation to the Trash.
- Controls: the same source to a revision with the passage on one page, and a mouse-created underline on one page to the revision with a page break. Both created one annotation with the expected rectangles and were undone. Against a revision with page numbers, the dialog reported the text between the two parts, showed no position, and offered nothing to accept.
- At 1180 and 900 px, the dialog with two page previews had no horizontal page scroll.

After a later matcher correction and an icon change, the build with SHA-256 `5e062e39da62e683cce0b97a3be53a4efdf6b717c50e9895f7cdb5011b99c75a` repeated the page-number refusal and one transfer across a page break with repeat refusal and Undo, with the same results. Extraction of each two-page fixture, including the wait for the reader's processed page data, took about one second.

Not covered: following the copied link by clicking it in the note editor, a restart of Zotero between apply and Undo, PDFs in which the reader marks headers or footers as isolated, other interface languages on screen, and any real paper. The 32-case corpus was not re-run.

### Unreleased word-break review, Zotero 10.0.9, macOS

A mouse-created highlight on `significantly fewer` on page 4 of [LoRA v1](https://arxiv.org/pdf/2106.09685v1) produced a manual candidate on page 5 of [LoRA v2](https://arxiv.org/pdf/2106.09685v2). **Select unique proposals** left the selection empty. After choosing the location and applying, the reopened reader showed the highlight on exactly `signifi-` and `cantly fewer`. Undo moved the target annotation to the Trash and the original highlight remained. The native run covered a line break inside one page. Automated tests also cover breaks between adjacent pages, the reverse direction, and soft hyphens.

The 32-case corpus run found a correct proposal for all 23 positive cases and produced zero wrong recommendations. Four alternative locations in `lora-15` still differ from the reference geometry by more than two PDF points, as in the recorded baseline.

## Real revision corpus

Two genuine revision pairs were chosen independently of the matcher: [LoRA v1](https://arxiv.org/pdf/2106.09685v1) to [v2](https://arxiv.org/pdf/2106.09685v2) (20 to 26 pages) and [Attention v1](https://arxiv.org/pdf/1706.03762v1) to [v2](https://arxiv.org/pdf/1706.03762v2) (15 to 16 pages), with 16 source cases each. The URLs and SHA-256 values are in [`validation/corpus.json`](../validation/corpus.json), the PDFs are not stored in the repository, and a download is verified against its hash.

The selections were frozen before the first matcher run. The expected ranges and rectangles come from an independent oracle (pdfplumber 0.11.9), and the comparison tolerance of two PDF points was never adjusted.

For the v0.1.0 matcher:

- **LoRA, 16 annotations:** 9 unique, 1 multiple, 5 not found, 1 unsupported. Each of the 10 positive cases has a correct candidate. The short quote `lora-15` has 120 candidates and no recommendation.
- **Attention, 16 annotations:** 13 unique, 2 not found, 1 unsupported. Each of the 13 positive cases has a correct candidate. Changed numbers are not matched to the old quote.
- **Overall:** 23 positive cases with a correct proposal, 9 untransferred cases, and 0 wrong recommended locations.

The v0.1.2 boundary check can only turn a recommendation into a doubtful candidate; it cannot add a recommendation. The corpus has not been re-run with it, because that needs the Zotero host to extract the PDFs, so how many of the 23 positive cases remain recommended is unmeasured. Recorded v0.1.0 candidates, replayed through the new check, show no expansion on any of the 9 candidates whose context was recorded ([`validation/v0.1.2/offline-evidence.json`](../validation/v0.1.2/offline-evidence.json)). That is partial, indirect evidence and not a corpus run.

## Known discrepancies

- **Geometry.** The independent comparison flags 4 of the 120 `lora-15` candidates (`0:1691:1695`, `5:4305:4309`, `5:4332:4336`, `7:2107:2111`). Their horizontal boundaries identify the intended occurrence, but their vertical font-metric boundaries differ from the oracle by more than two PDF points. Native reader geometry agrees with the plugin, and live overlays show the intended four letters. None of them is recommended automatically. The scorer and its tolerance are unchanged.
- **Hyphenation.** A quote split by a line-end hyphen (`pa-` and `rameters`) is found, but the independent range includes the hyphen and ends 3.3 points away from the plugin's first rectangle.
- **Reader internals.** The integration uses internal Zotero reader APIs. A different Zotero release may need changes, which is why the manifest accepts only 10.0.x.

## Not verified

Windows and Linux, Zotero versions other than 10.0.5 to 10.0.7 (and 10.0.9 for the page-break check above), very large or encrypted PDFs, unusual fonts, difficult reading order, and group libraries. Text matches, including unique ones, still require a look at the preview.

## Evidence index

The [`validation/`](../validation/README.md) directory holds the frozen selections, oracle, recorded results, and native reports. Frozen files are never edited to make a result pass; new evidence goes into a separate file with its version and package hash. Fresh run output stays in the ignored `.local/` directory until it is deliberately promoted.
