import type { Message, UiKey } from './en.ts';

export const ui: Record<UiKey, string> = {
  title: 'MarginCarry · PDF-Annotationen übertragen',
  menu: 'MarginCarry: PDF-Annotationen übertragen…',
  noteCopyMenu: 'MarginCarry: Notiz mit Links zur neuen PDF kopieren…',
  noteCopyTitle: 'Notiz mit Links zur neuen PDF kopieren',
  noteCopyOperation: 'Abgeschlossene Übertragung',
  noteCopyPreview: 'Linkvorschau anzeigen',
  noteCopySave: 'Kopie speichern',
  noteCopyOpen: 'Kopierte Notiz anzeigen',
  noteCopyReview: 'Prüfen Sie die Links und speichern Sie dann die Kopie.',
  noteCopyNoOperations:
    'Es gibt keine abgeschlossene Übertragung von einem PDF, das am Eintrag dieser Notiz hängt.',
  noteCopySourcePDF: 'Ausgangs-PDF: {pdf}',
  noteCopyTargetPDF: 'Ziel-PDF: {pdf}',
  noteCopyDestination: 'Die Kopie der Notiz wird unter {item} gespeichert.',
  noteCopySourceCitations:
    'Zitate zu {item} verweisen weiterhin auf diesen Eintrag und behalten ihre ursprünglichen Seitenangaben.',
  noteCopySameItemCitations:
    'Passende Zitate zu {item} übernehmen die Seitenangaben aus dem Ziel-PDF.',
  splitMethod: 'zwei Hervorhebungen',
  acceptSplit: 'Beide Hervorhebungen übernehmen',
  splitPart: 'Seite {page} · 【{text}】',
  splitInfo:
    'Die Seitenzahl „{number}“ auf Seite {page} wird ausgelassen. Es entstehen zwei Hervorhebungen. Nur die erste erhält den Kommentar und die Tags.',
  noteCopySplit:
    'S. {page} · Der ursprüngliche Link bleibt erhalten, da das Zitat auf zwei Hervorhebungen verteilt ist · {text}',
  noteCopyNoPair: 'S. {page} · Keine bestätigte Zuordnung, ursprünglicher Link bleibt · {text}',
  noteCopyCreated: 'Die Kopie der Notiz wurde gespeichert.',
  subtitle:
    'Ihre Annotationen auf einer neuen PDF-Fassung. Prüfen Sie jede Position, bevor etwas geschrieben wird.',
  language: 'Sprache',
  direction: 'Übertragungsrichtung',
  old: 'Altes PDF',
  new: 'Neues PDF',
  swap: 'Richtung tauschen',
  analyze: 'Vorschläge suchen',
  cancel: 'Analyse abbrechen',
  preparing: 'Wird vorbereitet…',
  annotations: 'Annotationen',
  sourceColor: 'Farbe der ursprünglichen Anmerkung',
  allColors: 'Alle Farben',
  yellow: 'Gelb',
  red: 'Rot',
  green: 'Grün',
  blue: 'Blau',
  purple: 'Violett',
  magenta: 'Magenta',
  orange: 'Orange',
  gray: 'Grau',
  black: 'Schwarz',
  uniqueVisible: 'Sichtbare eindeutige Vorschläge auswählen',
  selectedSplit: 'Ausgewählte Originale: {count} · Kopien: {copies}',
  hiddenSelected: 'Durch Filter ausgeblendet: {hidden}',
  showAll: 'Alle Farben anzeigen',
  confirmHidden:
    'Auch die vom Filter ausgeblendeten ausgewählten Anmerkungen werden übertragen ({hidden}).',
  unique: 'Eindeutige auswählen',
  sourceList: 'Quell-Annotationen',
  proposal: 'Vorgeschlagene Stelle',
  source: 'Quelle',
  target: 'Ziel',
  openSource: 'Quelle im Reader öffnen',
  openTarget: 'Ziel im Reader öffnen',
  sourceImage: 'Quellmarkierung auf der echten PDF-Seite',
  targetImage: 'Vorgeschlagene Markierung auf der echten PDF-Seite',
  accept: 'Vorschlag annehmen',
  skip: 'Überspringen',
  selectionOnly: 'Auswählen schreibt keine Daten.',
  selected: 'Zum Schreiben ausgewählt: {count}',
  apply: 'Auswahl anwenden',
  undo: 'Letzte Übertragung rückgängig machen',
  review: 'Ausgewählte Übertragungen',
  openResult: 'Erstellte Annotation öffnen',
  links:
    'Kopien erhalten neue Schlüssel. Links in vorhandenen Notizen öffnen weiterhin die ursprünglichen Annotationen.',
  cancelling: 'Analyse wird abgebrochen…',
  cancelled: 'Analyse abgebrochen. Es wurde nichts geschrieben.',
  ready:
    'Wählen Sie die Übertragungsrichtung und starten Sie die Analyse. Annotationen werden nie automatisch geschrieben.',
  choosePair:
    'Schließen Sie dieses Fenster und wählen Sie zwei PDF-Anhänge aus derselben Bibliothek oder einen Eintrag mit mehreren PDFs aus.',
  uniqueSelected: 'Eindeutige Vorschläge ausgewählt. Prüfen Sie die Auswahl vor dem Anwenden.',
  undoConfirm:
    'Letzte Übertragung rückgängig machen? Nur ihre Kopien kommen in den Papierkorb. Wurde eine Kopie bearbeitet, bricht das Rückgängigmachen mit einem Konflikt ab.',
  undone: 'Übertragung rückgängig gemacht: {count} Kopien in den Papierkorb verschoben.',
  analyzed: 'Erfasste Annotationen: {count}. Prüfen Sie das PDF, bevor Sie Vorschläge annehmen.',
  analysisFailed:
    'Die Analyse wurde nicht abgeschlossen: {error}. Die Vorschläge können nicht angewendet werden.',
  type: 'Typ: {type}',
  typeHighlight: 'Hervorhebung',
  typeUnderline: 'Unterstreichung',
  typeNote: 'Notiz',
  typeImage: 'Bild',
  typeInk: 'Freihandzeichnung',
  typeText: 'Text',
  accepted: 'Ausgewählt · ',
  skipped: 'Übersprungen · ',
  'unique candidate': 'Eindeutiger Kandidat',
  'multiple candidates': 'Mehrere Kandidaten',
  'doubtful candidate': 'Zweifelhafter Kandidat',
  'not found': 'Nicht gefunden',
  unsupported: 'Nicht unterstützt',
  'processing error': 'Verarbeitungsfehler',
  reviewLine: 'S. {old} → {new} · {text}',
  remove: 'Entfernen',
  removeLabel: 'Entfernen: {text}',
  noComment: 'Kein Kommentar',
  metadata: '{type} · Farbe {color} · Tags: {tags}',
  noTags: 'keine',
  sourcePage: 'Quelle · Seite {page}',
  chooseCandidate: 'Kandidaten zur Prüfung auswählen…',
  variant: 'Kandidat {index} · ',
  candidate: 'Seite {page} · {method}',
  exact: 'exakt',
  normalized: 'normalisiert',
  hyphenation: 'mögliche Worttrennung',
  hyphenLineBreak: 'Seite {page} · Zeilenumbruch · {before}{mark} ↵ {after} · {reading}',
  hyphenPageBreak: 'Seiten {page} · Seitenumbruch · {before}{mark} ↵ {after} · {reading}',
  softHyphen: '[bedingter Trennstrich U+00AD]',
  hyphenRemoved: 'Trennstrich bei der Suche ignoriert',
  hyphenKept: 'Trennstrich bei der Suche beibehalten',
  contextMatch: ' · Kontext stimmt überein',
  outcome: '{status}: {reason}',
  boundaryDiffers: ' · Wort- oder Zahlgrenze weicht ab',
  noGeometry: ' · keine verlässlichen Koordinaten',
  targetPage: 'Ziel · Seite {page} (Blatt {sheet})',
  chooseTarget: 'Zielstelle auswählen',
  noTarget: 'Keine Zielstelle',
  loading: 'PDF wird geladen…',
  previewFailed: 'Vorschau nicht verfügbar: {error}. Öffnen Sie die Stelle im Reader.',
  noPreview: 'Keine geprüfte Stelle für die Vorschau.',
  sourcePages: 'Quelle · Seiten {page}',
  targetPages: 'Ziel · Seiten {page} (Blätter {sheet})',
  candidatePages: 'Seiten {page} · {method}',
  nextPage: 'Fortsetzung auf Seite {page}',
  openSourceNext: 'Quelle auf der nächsten Seite öffnen',
  openTargetNext: 'Ziel auf der nächsten Seite öffnen',
  sourceImageNext: 'Fortsetzung der Quellmarkierung auf der nächsten PDF-Seite',
  targetImageNext: 'Fortsetzung der vorgeschlagenen Markierung auf der nächsten PDF-Seite',
  applyConfirm:
    'Auswahl ({count}) auf „{title}“ anwenden? Die ursprünglichen Annotationen bleiben erhalten. Kopien erhalten neue Schlüssel.',
  applyConfirmBetweenItems:
    'Auswahl ({count}) in einen anderen Zotero-Eintrag kopieren?\n\nQuell-PDF\n{source}\n\nZiel-PDF\n{target}',
  groupLibrary: 'Gruppe „{group}“',
  applyConfirmInGroup:
    'Die ausgewählten Anmerkungen ({count}) in der Gruppe „{group}“ kopieren?\n\nQuell-PDF\n{source}\n\nZiel-PDF\n{target}',
  crossItemNoteCopy:
    'Wählen Sie nach der Übertragung eine Notiz des Ausgangseintrags und verwenden Sie im Menü Werkzeuge den Befehl von MarginCarry zum Kopieren von Notizen.',
  writing: 'Änderungen werden geprüft und geschrieben…',
  created:
    'Zotero-Annotationen erstellt: {count}. Die Übertragung wurde im lokalen Protokoll gespeichert.',
  applied:
    'Übertragen: {count}. Öffnen Sie das neue PDF oder machen Sie die letzte Übertragung rückgängig.',
  sourceProgress: 'Quellseiten: {current}/{total}',
  targetProgress: 'Zielseiten: {current}/{total}',
  annotationProgress: 'Annotationen: {current}/{total}',
  extractionFailed: 'Text konnte nicht aus dem PDF gelesen werden: {error}',
  limit: 'Liste auf {limit} Kandidaten begrenzt; ob der Treffer eindeutig ist, ist unbekannt.',
  incompletePage: 'Seite {page} enthält unvollständige Extraktionsdaten.',
  duplicate:
    'Die Quell-Annotation {key} wurde bereits übertragen. Machen Sie diese Übertragung rückgängig, bevor Sie sie erneut kopieren.',
  conflict:
    'Konflikt beim Rückgängigmachen: {keys} wurde bearbeitet, verschoben oder gelöscht. Es wurden keine Kopien entfernt.',
};

export const messages: Record<Message, string> = {
  'Part of the quote occurs more than once. The two highlights cannot be placed reliably.':
    'Ein Teil des Zitats kommt mehrfach vor. Die Positionen der beiden Hervorhebungen sind nicht eindeutig.',
  'Check both pages and confirm the two highlights manually.':
    'Prüfen Sie beide Seiten und bestätigen Sie beide Hervorhebungen manuell.',
  'The two highlights could not be verified again. Run analysis again.':
    'Beide Hervorhebungen konnten nicht erneut geprüft werden. Starten Sie die Analyse erneut.',
  'Several ways to split the quote were found. No highlights can be created.':
    'Das Zitat lässt sich auf mehrere Arten teilen. Es können keine Hervorhebungen erstellt werden.',
  'Choose one child note in a personal or group library.':
    'Wählen Sie eine untergeordnete Notiz in einer persönlichen oder einer Gruppenbibliothek aus.',
  'You do not have permission to copy notes in this library.':
    'Sie haben keine Berechtigung, Notizen in dieser Bibliothek zu kopieren.',
  'Group notes with embedded images cannot be copied.':
    'In Gruppenbibliotheken können Notizen mit eingebetteten Bildern nicht kopiert werden.',
  'The selected transfer is no longer available for this note.':
    'Die gewählte Übertragung ist für diese Notiz nicht mehr verfügbar.',
  'The note changed after the preview. Refresh the preview and try again.':
    'Die Notiz hat sich seit der Vorschau geändert. Aktualisieren Sie die Vorschau und versuchen Sie es erneut.',
  'The transfer links changed after the preview. Refresh the preview and try again.':
    'Die Links der Übertragung haben sich seit der Vorschau geändert. Aktualisieren Sie die Vorschau und versuchen Sie es erneut.',
  'An embedded image in the source note is unavailable locally.':
    'Ein in die Quellnotiz eingebettetes Bild ist lokal nicht verfügbar.',
  'There are no confirmed links to copy.': 'Es gibt keine Links mit bestätigter Zuordnung.',
  'Only native highlights and underlines are supported.':
    'Es werden nur Hervorhebungen und Unterstreichungen von Zotero unterstützt.',
  'The source page could not be extracted.': 'Die Quellseite konnte nicht gelesen werden.',
  'The second source page could not be extracted.':
    'Die zweite Quellseite konnte nicht gelesen werden.',
  'Empty source text.': 'Der Quelltext ist leer.',
  'The target PDF has no usable text layer. OCR is not supported.':
    'Das Ziel-PDF hat keine nutzbare Textebene. Texterkennung (OCR) wird nicht unterstützt.',
  'No exact or conservatively normalized quote on one target page or across two adjacent target pages.':
    'Weder auf einer Zielseite noch über zwei aufeinanderfolgende Zielseiten gibt es ein exaktes oder vorsichtig normalisiertes Zitat.',
  'One occurrence matches the complete available context; alternatives are retained.':
    'Ein Treffer stimmt mit dem gesamten verfügbaren Kontext überein; Alternativen bleiben erhalten.',
  'One text occurrence; verify the PDF position.':
    'Ein Texttreffer; prüfen Sie die Position im PDF.',
  'One text occurrence; word boundaries cannot be checked for this script. Verify the PDF position.':
    'Ein Texttreffer; Wortgrenzen lassen sich in dieser Schrift nicht prüfen. Prüfen Sie die Position im PDF.',
  'The line-end hyphen may belong to the word. Compare both PDFs and confirm the location manually.':
    'Der Strich am Zeilenende kann zum Wort gehören. Vergleichen Sie beide PDFs und bestätigen Sie die Stelle manuell.',
  'Choose and accept the word-break candidate before applying.':
    'Wählen und bestätigen Sie den Vorschlag mit Worttrennung, bevor Sie ihn anwenden.',
  'The quote occurs only where the word or number boundary differs from the source selection; no transfer is recommended. Check the PDF before choosing one manually.':
    'Das Zitat kommt nur dort vor, wo die Wort- oder Zahlgrenze von der Quellmarkierung abweicht; es wird keine Übertragung empfohlen. Prüfen Sie das PDF, bevor Sie manuell eine Stelle wählen.',
  'Several occurrences require a human choice.':
    'Bitte wählen Sie die passende Stelle manuell aus.',
  'Text found, but none of the occurrences has reliable geometry.':
    'Der Text wurde gefunden, aber kein Treffer hat verlässliche Koordinaten.',
  'The host returned partial page data.': 'Zotero hat unvollständige Seitendaten geliefert.',
  'The range does not align with complete PDF glyphs.':
    'Der Bereich stimmt nicht mit vollständigen PDF-Glyphen überein.',
  'Missing PDF glyph in selected range.': 'Im gewählten Bereich fehlt ein PDF-Glyph.',
  'Isolated, diagonal, rotated or unmapped text cannot be transferred.':
    'Isolierter, diagonaler, gedrehter oder nicht zuordenbarer Text kann nicht übertragen werden.',
  'The selected text extends beyond the PDF crop box.':
    'Der gewählte Text ragt über den Beschnittrahmen der PDF-Seite hinaus.',
  'The host text order has an unmarked line or column boundary.':
    'In der von Zotero gelieferten Textreihenfolge fehlt die Markierung einer Zeilen- oder Spaltengrenze.',
  'No usable text geometry.': 'Keine verwertbaren Textkoordinaten.',
  'Selection exceeds the native annotation position limit.':
    'Die Auswahl überschreitet die zulässige Positionsgröße einer Zotero-Annotation.',
  'A page next to the page break has no selectable text.':
    'Eine Seite neben dem Seitenumbruch enthält keinen markierbaren Text.',
  'A line-end hyphen next to the page break makes the text across the break ambiguous.':
    'Ein Trennstrich am Zeilenende neben dem Seitenumbruch macht den Text über den Umbruch hinweg mehrdeutig.',
  'The selection does not continue directly from the end of one page to the start of the next: other text, such as a header, footer or page number, lies between its two parts.':
    'Die Markierung setzt sich nicht unmittelbar vom Ende einer Seite zum Anfang der nächsten fort: Zwischen ihren beiden Teilen steht anderer Text, etwa eine Kopfzeile, Fußzeile oder Seitenzahl.',
  'Invalid source rectangles.': 'Ungültige Quellrechtecke.',
  'Not every source rectangle maps to text.': 'Nicht jedes Quellrechteck entspricht Text.',
  'Empty source range.': 'Der Quellbereich ist leer.',
  'Discontinuous source annotation.': 'Die Quell-Annotation ist nicht zusammenhängend.',
  'Missing source text offsets.': 'Die Positionen des Quelltexts fehlen.',
  'Source text and source geometry disagree; the complete selection cannot be verified.':
    'Quelltext und Quellkoordinaten stimmen nicht überein; die vollständige Auswahl lässt sich nicht prüfen.',
  'Documents or annotations changed during analysis. Run analysis again.':
    'Dokumente oder Annotationen haben sich während der Analyse geändert. Starten Sie die Analyse erneut.',
  'A transfer operation is in progress.': 'Eine Übertragung läuft gerade.',
  'An incomplete transfer journal needs inspection. No further copies will be created.':
    'Ein unvollständiges Übertragungsprotokoll muss geprüft werden. Es werden keine weiteren Kopien erstellt.',
  'An interrupted undo needs inspection. No copies will be removed.':
    'Ein unterbrochenes Rückgängigmachen muss geprüft werden. Es werden keine Kopien entfernt.',
  'This plan is busy, applied or invalid. Recalculate before another transfer.':
    'Dieser Plan ist belegt, bereits angewendet oder ungültig. Analysieren Sie erneut, bevor Sie weiter übertragen.',
  'Select at least one proposal.': 'Wählen Sie mindestens einen Vorschlag aus.',
  'This plan has already been applied.': 'Dieser Plan wurde bereits angewendet.',
  'One source annotation cannot select multiple occurrences.':
    'Eine Quell-Annotation kann nicht mehrere Treffer auswählen.',
  'Selected proposal has no verified geometry.':
    'Der gewählte Vorschlag hat keine geprüften Koordinaten.',
  'PDF or annotations changed since analysis. Recalculate the plan.':
    'PDF oder Annotationen haben sich seit der Analyse geändert. Analysieren Sie erneut.',
  'A PDF moved to another Zotero item. Check the pair and run analysis again.':
    'Eines der PDFs wurde in einen anderen Zotero-Eintrag verschoben. Prüfen Sie das Paar und starten Sie die Analyse erneut.',
  'Documents or annotations changed during application. The operation was rolled back.':
    'Dokumente oder Annotationen haben sich während des Schreibens geändert. Der Vorgang wurde zurückgerollt.',
  'Copies were committed, but the final journal update failed. Reopen MarginCarry to recover the journal; do not reapply.':
    'Die Kopien wurden gespeichert, aber die letzte Aktualisierung des Protokolls ist fehlgeschlagen. Öffnen Sie MarginCarry erneut, um das Protokoll wiederherzustellen, und wenden Sie den Plan nicht noch einmal an.',
  'No completed transfer to undo.':
    'Es gibt keine abgeschlossene Übertragung zum Rückgängigmachen.',
  'Choose local PDFs attached to items in a personal or group library.':
    'Wählen Sie lokale PDF-Anhänge von Einträgen in einer persönlichen Bibliothek oder Gruppenbibliothek aus.',
  'The PDF is not locally available. Download it first.':
    'Das PDF ist lokal nicht verfügbar. Laden Sie es zuerst herunter.',
  'The source and target PDFs must be in the same Zotero library.':
    'Quell- und Ziel-PDF müssen sich in derselben Zotero-Bibliothek befinden.',
  'You do not have permission to write annotations in the target PDF.':
    'Sie haben keine Berechtigung, Anmerkungen im Ziel-PDF zu speichern.',
  'Undo requires permission to edit the copied annotations in the target PDF.':
    'Zum Rückgängigmachen müssen Sie die kopierten Anmerkungen im Ziel-PDF bearbeiten dürfen.',
  'The source and target must be different attachments.':
    'Quelle und Ziel müssen verschiedene Anhänge sein.',
  'PDF reader initialization timed out. Open the PDF and retry.':
    'Zeitüberschreitung beim Start des PDF-Readers. Öffnen Sie das PDF und versuchen Sie es erneut.',
  'Zotero could not open the PDF reader.': 'Zotero konnte den PDF-Reader nicht öffnen.',
  'This Zotero reader does not expose the verified PDF adapter API.':
    'Der Reader dieser Zotero-Version stellt die benötigte geprüfte Schnittstelle nicht bereit.',
  'The PDF changed while loading. Run analysis again.':
    'Das PDF hat sich beim Laden geändert. Starten Sie die Analyse erneut.',
  'The loaded PDF changed. Run analysis again before reviewing or applying.':
    'Das geladene PDF hat sich geändert. Starten Sie die Analyse erneut, bevor Sie prüfen oder anwenden.',
  'Page too large for a safe preview. Open its reader position instead.':
    'Die Seite ist für eine sichere Vorschau zu groß. Öffnen Sie die Stelle stattdessen im Reader.',
  'Copies are in Trash, but an open reader could not refresh. Reopen the PDF and MarginCarry to recover the operation journal.':
    'Die Kopien liegen im Papierkorb, aber ein geöffneter Reader ließ sich nicht aktualisieren. Öffnen Sie das PDF und MarginCarry erneut, um das Vorgangsprotokoll wiederherzustellen.',
  'Generated key already exists.': 'Der erzeugte Schlüssel existiert bereits.',
  'Undo requires an active operation transaction.':
    'Rückgängigmachen erfordert eine aktive Vorgangstransaktion.',
  'Transfer journal has an unsupported format.':
    'Das Übertragungsprotokoll hat ein nicht unterstütztes Format.',
};
