import type { Message, UiKey } from './en.ts';

export const ui: Record<UiKey, string> = {
  title: 'MarginCarry · перенос PDF-аннотаций',
  menu: 'MarginCarry: перенести PDF-аннотации…',
  noteCopyMenu: 'MarginCarry: создать копию заметки со ссылками на новый PDF…',
  noteCopyTitle: 'Создать копию заметки со ссылками на новый PDF',
  noteCopyOperation: 'Завершённый перенос',
  noteCopyPreview: 'Предпросмотр ссылок',
  noteCopySave: 'Сохранить копию',
  noteCopyOpen: 'Показать копию заметки',
  noteCopyReview: 'Проверьте ссылки и сохраните копию.',
  noteCopyNoOperations:
    'Нет доступного завершённого переноса из PDF, прикреплённого к записи этой заметки.',
  noteCopySourcePDF: 'Исходный PDF: {pdf}',
  noteCopyTargetPDF: 'Целевой PDF: {pdf}',
  noteCopyDestination: 'Копия заметки появится под записью {item}.',
  noteCopySourceCitations: 'Цитаты по-прежнему ссылаются на {item} и сохраняют исходные страницы.',
  noteCopySameItemCitations:
    'В совпавших цитатах к записи {item} будут указаны страницы целевого PDF.',
  splitMethod: 'две подсветки',
  acceptSplit: 'Принять обе подсветки',
  splitPart: 'Стр. {page} · 【{text}】',
  splitInfo:
    'На стр. {page} пропустим номер «{number}». Будут созданы две подсветки. Комментарий и теги получит только первая.',
  noteCopySplit:
    'Стр. {page} · Ссылка останется на исходной подсветке, так как цитата разделена на две подсветки · {text}',
  noteCopyNoPair: 'стр. {page} · Совпадение не подтверждено, исходная ссылка сохранена · {text}',
  noteCopyCreated: 'Копия заметки сохранена.',
  subtitle: 'Ваши аннотации на новой версии PDF. Проверьте каждое место перед записью.',
  language: 'Язык',
  direction: 'Направление переноса',
  old: 'Старый PDF',
  new: 'Новый PDF',
  swap: 'Поменять направление',
  analyze: 'Найти места',
  cancel: 'Отменить анализ',
  preparing: 'Подготовка…',
  annotations: 'Аннотации',
  sourceColor: 'Цвет исходной аннотации',
  allColors: 'Все цвета',
  yellow: 'Жёлтый',
  red: 'Красный',
  green: 'Зелёный',
  blue: 'Синий',
  purple: 'Фиолетовый',
  magenta: 'Пурпурный',
  orange: 'Оранжевый',
  gray: 'Серый',
  black: 'Чёрный',
  uniqueVisible: 'Выбрать однозначные среди видимых',
  selectedSplit: 'Выбрано исходных аннотаций: {count} · Копий: {copies}',
  hiddenSelected: 'Скрыто фильтром: {hidden}',
  showAll: 'Показать все цвета',
  confirmHidden: 'Выбранные аннотации, скрытые фильтром, тоже будут перенесены ({hidden}).',
  unique: 'Выбрать однозначные',
  sourceList: 'Исходные аннотации',
  proposal: 'Предлагаемое место',
  source: 'Источник',
  target: 'Цель',
  openSource: 'Открыть источник в просмотре',
  openTarget: 'Открыть цель в просмотре',
  sourceImage: 'Исходное выделение на настоящей странице PDF',
  targetImage: 'Предлагаемое выделение на настоящей странице PDF',
  accept: 'Принять предложение',
  skip: 'Пропустить',
  selectionOnly: 'Выбор ничего не записывает.',
  selected: 'Выбрано для записи: {count}',
  apply: 'Применить выбранное',
  undo: 'Отменить последний перенос',
  review: 'Выбранные переносы',
  openResult: 'Открыть созданную аннотацию',
  links:
    'Копии получают новые ключи. Ссылки в существующих заметках по-прежнему открывают исходные аннотации.',
  cancelling: 'Отмена анализа…',
  cancelled: 'Анализ отменён. Ничего не записано.',
  ready:
    'Выберите направление переноса и запустите анализ. Аннотации никогда не записываются автоматически.',
  choosePair:
    'Закройте окно и выберите два PDF-вложения в одной библиотеке или одну запись с несколькими PDF.',
  uniqueSelected: 'Однозначные предложения выбраны. Проверьте набор перед применением.',
  undoConfirm:
    'Отменить последний перенос? В корзину попадут только созданные им копии. Если копию изменили, отмена остановится из-за конфликта.',
  undone: 'Перенос отменён: копий в корзине — {count}.',
  analyzed: 'Учтено аннотаций: {count}. Прежде чем принимать предложения, проверьте PDF.',
  analysisFailed: 'Анализ не завершён: {error}. Предложения нельзя применять.',
  type: 'Тип: {type}',
  typeHighlight: 'выделение',
  typeUnderline: 'подчёркивание',
  typeNote: 'заметка',
  typeImage: 'область',
  typeInk: 'рисунок',
  typeText: 'текст',
  accepted: 'Выбрано · ',
  skipped: 'Пропущено · ',
  'unique candidate': 'Один кандидат',
  'multiple candidates': 'Несколько кандидатов',
  'doubtful candidate': 'Сомнительный кандидат',
  'not found': 'Не найдено',
  unsupported: 'Не поддерживается',
  'processing error': 'Ошибка обработки',
  reviewLine: 'стр. {old} → {new} · {text}',
  remove: 'Убрать',
  removeLabel: 'Убрать: {text}',
  noComment: 'Без комментария',
  metadata: '{type} · цвет {color} · теги: {tags}',
  noTags: 'нет',
  sourcePage: 'Источник · страница {page}',
  chooseCandidate: 'Выберите вариант для проверки…',
  variant: 'Вариант {index} · ',
  candidate: 'Страница {page} · {method}',
  exact: 'точное совпадение',
  normalized: 'нормализованное совпадение',
  hyphenation: 'возможный перенос слова',
  hyphenLineBreak: 'Страница {page} · перенос строки · {before}{mark} ↵ {after} · {reading}',
  hyphenPageBreak: 'Страницы {page} · разрыв страницы · {before}{mark} ↵ {after} · {reading}',
  softHyphen: '[мягкий дефис U+00AD]',
  hyphenRemoved: 'дефис пропущен при поиске',
  hyphenKept: 'дефис сохранён при поиске',
  contextMatch: ' · контекст совпадает',
  outcome: '{status}: {reason}',
  boundaryDiffers: ' · граница слова или числа отличается',
  noGeometry: ' · нет надёжных координат',
  targetPage: 'Цель · страница {page} (лист {sheet})',
  chooseTarget: 'Выберите место в цели',
  noTarget: 'Места в цели нет',
  loading: 'Загрузка PDF…',
  previewFailed: 'Предпросмотр недоступен: {error}. Откройте место в просмотре Zotero.',
  noPreview: 'Нет проверенного места для предпросмотра.',
  sourcePages: 'Источник · страницы {page}',
  targetPages: 'Цель · страницы {page} (листы {sheet})',
  candidatePages: 'Страницы {page} · {method}',
  nextPage: 'Продолжение на странице {page}',
  openSourceNext: 'Открыть источник на следующей странице',
  openTargetNext: 'Открыть цель на следующей странице',
  sourceImageNext: 'Продолжение исходного выделения на следующей странице PDF',
  targetImageNext: 'Продолжение предлагаемого выделения на следующей странице PDF',
  applyConfirm:
    'Применить выбранное ({count}) к «{title}»? Исходные аннотации останутся. Копии получат новые ключи.',
  applyConfirmBetweenItems:
    'Скопировать выбранные аннотации ({count}) в другую запись Zotero?\n\nИсходный PDF\n{source}\n\nЦелевой PDF\n{target}',
  groupLibrary: 'Группа «{group}»',
  applyConfirmInGroup:
    'Скопировать выбранные аннотации ({count}) в группе «{group}»?\n\nИсходный PDF\n{source}\n\nЦелевой PDF\n{target}',
  crossItemNoteCopy:
    'После переноса аннотаций выберите дочернюю заметку исходной записи и запустите команду копирования заметки MarginCarry в меню «Инструменты».',
  writing: 'Проверка изменений и запись…',
  created: 'Создано аннотаций Zotero: {count}. Перенос сохранён в локальном журнале.',
  applied: 'Перенесено: {count}. Откройте новый PDF или отмените последний перенос.',
  sourceProgress: 'Страницы источника: {current}/{total}',
  targetProgress: 'Страницы цели: {current}/{total}',
  annotationProgress: 'Аннотации: {current}/{total}',
  extractionFailed: 'Не удалось извлечь текст PDF: {error}',
  limit: 'Список ограничен {limit} кандидатами; единственность неизвестна.',
  incompletePage: 'Для страницы {page} получены неполные данные.',
  duplicate:
    'Исходная аннотация {key} уже перенесена. Отмените тот перенос, прежде чем копировать её снова.',
  conflict: 'Конфликт отмены: {keys} изменены, перемещены или удалены. Ни одна копия не удалена.',
};

export const messages: Record<Message, string> = {
  'Part of the quote occurs more than once. The two highlights cannot be placed reliably.':
    'Часть цитаты повторяется. Нельзя однозначно определить места для обеих подсветок.',
  'Check both pages and confirm the two highlights manually.':
    'Проверьте обе страницы и подтвердите две подсветки вручную.',
  'The two highlights could not be verified again. Run analysis again.':
    'Не удалось повторно проверить обе подсветки. Запустите анализ заново.',
  'Several ways to split the quote were found. No highlights can be created.':
    'Цитату можно разделить несколькими способами. Создать подсветки нельзя.',
  'Choose one child note in a personal or group library.':
    'Выберите одну дочернюю заметку в личной или групповой библиотеке.',
  'You do not have permission to copy notes in this library.':
    'У вас нет прав на копирование заметок в этой библиотеке.',
  'Group notes with embedded images cannot be copied.':
    'В групповой библиотеке нельзя копировать заметки со встроенными изображениями.',
  'The selected transfer is no longer available for this note.':
    'Выбранный перенос больше недоступен для этой заметки.',
  'The note changed after the preview. Refresh the preview and try again.':
    'Заметка изменилась после предпросмотра. Обновите предпросмотр и попробуйте снова.',
  'The transfer links changed after the preview. Refresh the preview and try again.':
    'Ссылки переноса изменились после предпросмотра. Обновите предпросмотр и попробуйте снова.',
  'An embedded image in the source note is unavailable locally.':
    'Одно из встроенных изображений исходной заметки недоступно локально.',
  'There are no confirmed links to copy.': 'Для копирования нет ссылок с подтверждёнными парами.',
  'Only native highlights and underlines are supported.':
    'Поддерживаются только выделения и подчёркивания Zotero.',
  'The source page could not be extracted.': 'Не удалось извлечь страницу источника.',
  'The second source page could not be extracted.': 'Не удалось извлечь вторую страницу источника.',
  'Empty source text.': 'Исходный текст пуст.',
  'The target PDF has no usable text layer. OCR is not supported.':
    'В целевом PDF нет пригодного текстового слоя. Распознавание текста (OCR) не поддерживается.',
  'No exact or conservatively normalized quote on one target page or across two adjacent target pages.':
    'Точная или консервативно нормализованная цитата не найдена ни на одной странице цели, ни на двух соседних.',
  'One occurrence matches the complete available context; alternatives are retained.':
    'Одно вхождение совпадает со всем доступным контекстом; остальные варианты сохранены.',
  'One text occurrence; verify the PDF position.': 'Одно вхождение текста; проверьте место в PDF.',
  'One text occurrence; word boundaries cannot be checked for this script. Verify the PDF position.':
    'Одно вхождение текста; для этой письменности границы слов проверить нельзя. Проверьте место в PDF.',
  'The line-end hyphen may belong to the word. Compare both PDFs and confirm the location manually.':
    'Дефис на конце строки может быть частью слова. Сравните оба PDF и подтвердите место вручную.',
  'Choose and accept the word-break candidate before applying.':
    'Выберите и подтвердите кандидат с переносом слова перед применением.',
  'The quote occurs only where the word or number boundary differs from the source selection; no transfer is recommended. Check the PDF before choosing one manually.':
    'Цитата встречается только там, где граница слова или числа отличается от исходного выделения; перенос не рекомендуется. Проверьте PDF, прежде чем выбирать вручную.',
  'Several occurrences require a human choice.': 'Выберите нужное вхождение вручную.',
  'Text found, but none of the occurrences has reliable geometry.':
    'Текст найден, но ни у одного вхождения нет надёжных координат.',
  'The host returned partial page data.': 'Zotero вернул неполные данные страницы.',
  'The range does not align with complete PDF glyphs.':
    'Диапазон не совпадает с границами целых глифов PDF.',
  'Missing PDF glyph in selected range.': 'В выбранном диапазоне нет глифа PDF.',
  'Isolated, diagonal, rotated or unmapped text cannot be transferred.':
    'Изолированный, диагональный, повёрнутый или не сопоставленный текст перенести нельзя.',
  'The selected text extends beyond the PDF crop box.':
    'Выделенный текст выходит за область обрезки страницы PDF.',
  'The host text order has an unmarked line or column boundary.':
    'В порядке текста от Zotero есть неотмеченная граница строки или колонки.',
  'No usable text geometry.': 'Нет пригодных координат текста.',
  'Selection exceeds the native annotation position limit.':
    'Выделение превышает допустимый размер позиции аннотации Zotero.',
  'A page next to the page break has no selectable text.':
    'На странице рядом с разрывом нет текста, который можно выделить.',
  'A line-end hyphen next to the page break makes the text across the break ambiguous.':
    'Из-за знака переноса в конце строки рядом с разрывом страницы текст по обе стороны разрыва нельзя сопоставить однозначно.',
  'The selection does not continue directly from the end of one page to the start of the next: other text, such as a header, footer or page number, lies between its two parts.':
    'Выделение не продолжается непосредственно от конца одной страницы к началу следующей: между его частями есть другой текст, например колонтитул или номер страницы.',
  'Invalid source rectangles.': 'Некорректные прямоугольники источника.',
  'Not every source rectangle maps to text.':
    'Не каждому прямоугольнику источника соответствует текст.',
  'Empty source range.': 'Исходный диапазон пуст.',
  'Discontinuous source annotation.': 'Исходная аннотация состоит из разрозненных частей.',
  'Missing source text offsets.': 'Нет смещений исходного текста.',
  'Source text and source geometry disagree; the complete selection cannot be verified.':
    'Текст и координаты источника не совпадают; выделение целиком проверить нельзя.',
  'Documents or annotations changed during analysis. Run analysis again.':
    'Документы или аннотации изменились во время анализа. Запустите анализ снова.',
  'A transfer operation is in progress.': 'Идёт операция переноса.',
  'An incomplete transfer journal needs inspection. No further copies will be created.':
    'Незавершённый журнал переноса требует проверки. Новые копии создаваться не будут.',
  'An interrupted undo needs inspection. No copies will be removed.':
    'Прерванная отмена требует проверки. Копии удаляться не будут.',
  'This plan is busy, applied or invalid. Recalculate before another transfer.':
    'План занят, уже применён или недействителен. Повторите анализ перед новым переносом.',
  'Select at least one proposal.': 'Выберите хотя бы одно предложение.',
  'This plan has already been applied.': 'Этот план уже применён.',
  'One source annotation cannot select multiple occurrences.':
    'Для одной исходной аннотации нельзя выбрать несколько вхождений.',
  'Selected proposal has no verified geometry.':
    'У выбранного предложения нет проверенных координат.',
  'PDF or annotations changed since analysis. Recalculate the plan.':
    'PDF или аннотации изменились после анализа. Повторите анализ.',
  'A PDF moved to another Zotero item. Check the pair and run analysis again.':
    'Один из PDF перемещён в другую запись Zotero. Проверьте пару и повторите анализ.',
  'Documents or annotations changed during application. The operation was rolled back.':
    'Документы или аннотации изменились во время записи. Операция отменена, изменения откачены.',
  'Copies were committed, but the final journal update failed. Reopen MarginCarry to recover the journal; do not reapply.':
    'Копии записаны, но последнее обновление журнала не удалось. Откройте MarginCarry снова, чтобы восстановить журнал, и не применяйте план повторно.',
  'No completed transfer to undo.': 'Нет завершённого переноса, который можно отменить.',
  'Choose local PDFs attached to items in a personal or group library.':
    'Выберите локальные PDF-вложения записей в личной или групповой библиотеке.',
  'The PDF is not locally available. Download it first.':
    'PDF недоступен локально. Сначала скачайте его.',
  'The source and target PDFs must be in the same Zotero library.':
    'Исходный и целевой PDF должны находиться в одной библиотеке Zotero.',
  'You do not have permission to write annotations in the target PDF.':
    'У вас нет права сохранять аннотации в целевом PDF.',
  'Undo requires permission to edit the copied annotations in the target PDF.':
    'Для отмены переноса нужно право редактировать скопированные аннотации в целевом PDF.',
  'The source and target must be different attachments.':
    'Источник и цель должны быть разными вложениями.',
  'PDF reader initialization timed out. Open the PDF and retry.':
    'Истекло время запуска просмотра PDF. Откройте PDF и повторите попытку.',
  'Zotero could not open the PDF reader.': 'Zotero не смог открыть просмотр PDF.',
  'This Zotero reader does not expose the verified PDF adapter API.':
    'Просмотр PDF в этой версии Zotero не предоставляет нужный проверенный интерфейс.',
  'The PDF changed while loading. Run analysis again.':
    'PDF изменился во время загрузки. Запустите анализ снова.',
  'The loaded PDF changed. Run analysis again before reviewing or applying.':
    'Загруженный PDF изменился. Прежде чем проверять или применять, запустите анализ снова.',
  'Page too large for a safe preview. Open its reader position instead.':
    'Страница слишком велика для безопасного предпросмотра. Откройте это место в просмотре Zotero.',
  'Copies are in Trash, but an open reader could not refresh. Reopen the PDF and MarginCarry to recover the operation journal.':
    'Копии в корзине, но открытый просмотр не удалось обновить. Откройте PDF и MarginCarry снова, чтобы восстановить журнал операций.',
  'Generated key already exists.': 'Созданный ключ уже существует.',
  'Undo requires an active operation transaction.':
    'Для отмены нужна активная транзакция операции.',
  'Transfer journal has an unsupported format.': 'Формат журнала переноса не поддерживается.',
};
