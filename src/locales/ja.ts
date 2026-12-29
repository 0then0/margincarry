import type { Message, UiKey } from './en.ts';

export const ui: Record<UiKey, string> = {
  title: 'MarginCarry · PDF注釈の移行',
  menu: 'MarginCarry: PDF注釈を移行…',
  noteCopyMenu: 'MarginCarry: 新しいPDFへのリンクでノートを複製…',
  noteCopyTitle: '新しいPDFへのリンクでノートを複製',
  noteCopyOperation: '完了した移行',
  noteCopyPreview: 'リンクをプレビュー',
  noteCopySave: 'コピーを保存',
  noteCopyOpen: '複製したノートを表示',
  noteCopyReview: 'リンクを確認してからコピーを保存してください。',
  noteCopyNoOperations:
    'このノートの親アイテムに添付されたPDFを移行元とする、完了済みの移行がありません。',
  noteCopySourcePDF: '移行元のPDF：{pdf}',
  noteCopyTargetPDF: '移行先のPDF：{pdf}',
  noteCopyDestination: 'ノートのコピーは{item}の下に保存されます。',
  noteCopySourceCitations: '引用先は引き続き{item}で、元のページ番号が保持されます。',
  noteCopySameItemCitations:
    '{item}への引用のうち該当するものは、移行先のPDFのページ番号に更新されます。',
  splitMethod: '2 件のハイライト',
  acceptSplit: '両方のハイライトを承認',
  splitPart: '{page} ページ · 【{text}】',
  splitInfo:
    '{page} ページのページ番号「{number}」を除いて、ハイライトを 2 件作成します。コメントとタグは最初のハイライトにのみ付きます。',
  noteCopySplit:
    '{page} ページ · 引用が 2 件のハイライトに分かれるため、元のリンクを保持します · {text}',
  noteCopyNoPair: '{page}ページ · 対応する注釈を確認できないため、元のリンクを保持 · {text}',
  noteCopyCreated: 'ノートのコピーを保存しました。',
  subtitle: 'PDFの新しい版へ注釈を移します。書き込む前に、各位置を確認してください。',
  language: '言語',
  direction: '移行の方向',
  old: '旧PDF',
  new: '新PDF',
  swap: '方向を入れ替え',
  analyze: '候補を検索',
  cancel: '解析をキャンセル',
  preparing: '準備中…',
  annotations: '注釈',
  sourceColor: '元の注釈の色',
  allColors: 'すべての色',
  yellow: '黄色',
  red: '赤',
  green: '緑',
  blue: '青',
  purple: '紫',
  magenta: 'マゼンタ',
  orange: 'オレンジ',
  gray: 'グレー',
  black: '黒',
  uniqueVisible: '表示中の一意の候補を選択',
  selectedSplit: '選択した元の注釈: {count}件 · コピー: {copies}件',
  hiddenSelected: 'フィルターで非表示: {hidden}件',
  showAll: 'すべての色を表示',
  confirmHidden: 'フィルターで非表示になっている選択済みの注釈（{hidden}件）も転送されます。',
  unique: '一意の候補を選択',
  sourceList: '移行元の注釈',
  proposal: '候補の位置',
  source: '移行元',
  target: '移行先',
  openSource: 'リーダーで移行元を開く',
  openTarget: 'リーダーで移行先を開く',
  sourceImage: '実際のPDFページ上の移行元の選択範囲',
  targetImage: '実際のPDFページ上の候補の選択範囲',
  accept: '候補を採用',
  skip: 'スキップ',
  selectionOnly: '選択しただけでは何も書き込まれません。',
  selected: '書き込み対象: {count}件',
  apply: '選択を適用',
  undo: '直前の移行を元に戻す',
  review: '選択した移行',
  openResult: '作成された注釈を開く',
  links: 'コピーには新しいキーが付きます。既存のノート内のリンクは、引き続き元の注釈を開きます。',
  cancelling: '解析をキャンセルしています…',
  cancelled: '解析をキャンセルしました。何も書き込まれていません。',
  ready: '移行の方向を選んで解析を開始してください。注釈が自動的に書き込まれることはありません。',
  choosePair:
    'このウィンドウを閉じて、同じライブラリからPDF添付ファイルを2つ、またはPDFが複数ある文献アイテムを1つ選択してください。',
  uniqueSelected: '一意の候補を選択しました。適用する前に内容を確認してください。',
  undoConfirm:
    '直前の移行を元に戻しますか？ その移行で作成されたコピーだけがゴミ箱に移動します。コピーが編集されている場合は、競合として中止されます。',
  undone: '移行を元に戻しました。ゴミ箱に移動したコピー: {count}件',
  analyzed: '処理した注釈: {count}件。候補を採用する前にPDFを確認してください。',
  analysisFailed: '解析が完了しませんでした: {error}。候補は適用できません。',
  type: '種類: {type}',
  typeHighlight: 'ハイライト',
  typeUnderline: '下線',
  typeNote: 'ノート',
  typeImage: '画像',
  typeInk: 'インク',
  typeText: 'テキスト',
  accepted: '選択済み · ',
  skipped: 'スキップ済み · ',
  'unique candidate': '一意の候補',
  'multiple candidates': '複数の候補',
  'doubtful candidate': '疑わしい候補',
  'not found': '見つかりません',
  unsupported: '非対応',
  'processing error': '処理エラー',
  reviewLine: '{old}ページ → {new}ページ · {text}',
  remove: '削除',
  removeLabel: '削除: {text}',
  noComment: 'コメントなし',
  metadata: '{type} · 色 {color} · タグ: {tags}',
  noTags: 'なし',
  sourcePage: '移行元 · {page}ページ',
  chooseCandidate: '確認する候補を選んでください…',
  variant: '候補 {index} · ',
  candidate: '{page}ページ · {method}',
  exact: '完全一致',
  normalized: '正規化して一致',
  hyphenation: '単語が分割された可能性',
  hyphenLineBreak: '{page}ページ · 改行 · {before}{mark} ↵ {after} · {reading}',
  hyphenPageBreak: '{page}ページ · 改ページ · {before}{mark} ↵ {after} · {reading}',
  softHyphen: '［ソフトハイフン U+00AD］',
  hyphenRemoved: '照合時にハイフンを除外',
  hyphenKept: '照合時にハイフンを保持',
  contextMatch: ' · 前後の文脈が一致',
  outcome: '{status}：{reason}',
  boundaryDiffers: ' · 語または数値の区切りが異なる',
  noGeometry: ' · 信頼できる座標なし',
  targetPage: '移行先 · {page}ページ（ファイル内 {sheet}ページ目）',
  chooseTarget: '移行先の位置を選んでください',
  noTarget: '移行先の位置がありません',
  loading: 'PDFを読み込み中…',
  previewFailed: 'プレビューを表示できません: {error}。リーダーでこの位置を開いてください。',
  noPreview: 'プレビューできる検証済みの位置がありません。',
  sourcePages: '移行元 · {page}ページ',
  targetPages: '移行先 · {page}ページ（ファイル内 {sheet}ページ目）',
  candidatePages: '{page}ページ（2ページにまたがる）· {method}',
  nextPage: '{page}ページに続く',
  openSourceNext: 'リーダーで移行元の次のページを開く',
  openTargetNext: 'リーダーで移行先の次のページを開く',
  sourceImageNext: '次のPDFページに続く移行元の選択範囲',
  targetImageNext: '次のPDFページに続く候補の選択範囲',
  applyConfirm:
    '選択した{count}件を「{title}」に適用しますか？ 元の注釈は残ります。コピーには新しいキーが付きます。',
  applyConfirmBetweenItems:
    '選択した注釈{count}件を、別のZoteroアイテムにコピーしますか？\n\nコピー元のPDF\n{source}\n\nコピー先のPDF\n{target}',
  groupLibrary: 'グループ「{group}」',
  applyConfirmInGroup:
    'グループ「{group}」内で選択した注釈{count}件をコピーしますか？\n\nコピー元のPDF\n{source}\n\nコピー先のPDF\n{target}',
  crossItemNoteCopy:
    '注釈を移行した後、移行元アイテムの子ノートを選び、「ツール」メニューからMarginCarryのノートコピーコマンドを実行します。',
  writing: '変更を確認して書き込み中…',
  created: 'Zotero注釈を{count}件作成しました。移行内容はローカル履歴に保存されました。',
  applied: '移行しました: {count}件。新しいPDFを開くか、直前の移行を元に戻せます。',
  sourceProgress: '移行元のページ: {current}/{total}',
  targetProgress: '移行先のページ: {current}/{total}',
  annotationProgress: '注釈: {current}/{total}',
  extractionFailed: 'PDFからテキストを取得できませんでした: {error}',
  limit: '候補を{limit}件に制限しました。候補が1件だけかどうかは不明です。',
  incompletePage: '{page}ページの抽出データが不完全です。',
  duplicate:
    '移行元の注釈 {key} はすでに移行済みです。もう一度コピーするには、先にその移行を元に戻してください。',
  conflict:
    '元に戻せません: {keys} が編集、移動、または削除されています。コピーは1件も削除されていません。',
};

export const messages: Record<Message, string> = {
  'Part of the quote occurs more than once. The two highlights cannot be placed reliably.':
    '引用の一部が複数回出現するため、両方のハイライトの位置を特定できません。',
  'Check both pages and confirm the two highlights manually.':
    '両方のページを確認し、2 件のハイライトを手動で承認してください。',
  'The two highlights could not be verified again. Run analysis again.':
    '両方のハイライトを再確認できませんでした。もう一度解析してください。',
  'Several ways to split the quote were found. No highlights can be created.':
    '引用を分割する位置が複数あるため、ハイライトを作成できません。',
  'Choose one child note in a personal or group library.':
    '個人ライブラリまたはグループライブラリで子ノートを1件選択してください。',
  'You do not have permission to copy notes in this library.':
    'このライブラリでノートをコピーする権限がありません。',
  'Group notes with embedded images cannot be copied.':
    'グループライブラリでは画像が埋め込まれたノートをコピーできません。',
  'The selected transfer is no longer available for this note.':
    '選択した移行はこのノートでは利用できなくなりました。',
  'The note changed after the preview. Refresh the preview and try again.':
    'プレビュー後にノートが変更されました。プレビューを更新してから再試行してください。',
  'The transfer links changed after the preview. Refresh the preview and try again.':
    'プレビュー後に移行先へのリンクが変更されました。プレビューを更新してから再試行してください。',
  'An embedded image in the source note is unavailable locally.':
    '元のノートに埋め込まれた画像をローカルで利用できません。',
  'There are no confirmed links to copy.': '対応する注釈を確認できるリンクがありません。',
  'Only native highlights and underlines are supported.':
    'Zotero標準のハイライトと下線のみ対応しています。',
  'The source page could not be extracted.': '移行元のページを取得できませんでした。',
  'The second source page could not be extracted.': '移行元の2ページ目を取得できませんでした。',
  'Empty source text.': '移行元のテキストが空です。',
  'The target PDF has no usable text layer. OCR is not supported.':
    '移行先のPDFには利用できるテキストレイヤーがありません。OCRには対応していません。',
  'No exact or conservatively normalized quote on one target page or across two adjacent target pages.':
    '移行先の1ページ内にも、連続する2ページにまたがる形でも、完全一致または控えめな正規化で一致する引用が見つかりません。',
  'One occurrence matches the complete available context; alternatives are retained.':
    '1件が、利用できる前後の文脈すべてと一致しました。ほかの候補も残してあります。',
  'One text occurrence; verify the PDF position.':
    'テキストが1か所で見つかりました。PDF上の位置を確認してください。',
  'One text occurrence; word boundaries cannot be checked for this script. Verify the PDF position.':
    'テキストが1か所で見つかりました。この文字体系では語の区切りを確認できません。PDF上の位置を確認してください。',
  'The line-end hyphen may belong to the word. Compare both PDFs and confirm the location manually.':
    '行末のハイフンは単語の一部かもしれません。両方のPDFを比較し、位置を手動で確定してください。',
  'Choose and accept the word-break candidate before applying.':
    '適用する前に、単語の分割を含む候補を選択して確定してください。',
  'The quote occurs only where the word or number boundary differs from the source selection; no transfer is recommended. Check the PDF before choosing one manually.':
    '引用は、語または数値の区切りが移行元の選択範囲と異なる場所にしかありません。移行は推奨されません。PDFを確認してから、手動で選んでください。',
  'Several occurrences require a human choice.': '正しい候補を手動で選んでください。',
  'Text found, but none of the occurrences has reliable geometry.':
    'テキストは見つかりましたが、信頼できる座標を持つ候補がありません。',
  'The host returned partial page data.': 'Zoteroから不完全なページデータが返されました。',
  'The range does not align with complete PDF glyphs.':
    '範囲がPDFの完全なグリフの境界と一致しません。',
  'Missing PDF glyph in selected range.': '選択範囲にPDFのグリフが欠けています。',
  'Isolated, diagonal, rotated or unmapped text cannot be transferred.':
    '孤立した文字、斜めや回転した文字、対応付けできない文字は移行できません。',
  'The selected text extends beyond the PDF crop box.':
    '選択したテキストがPDFのクロップボックスからはみ出しています。',
  'The host text order has an unmarked line or column boundary.':
    'Zoteroが返したテキスト順序に、印のない行または段の区切りがあります。',
  'No usable text geometry.': '利用できるテキストの座標がありません。',
  'Selection exceeds the native annotation position limit.':
    '選択範囲が、Zotero注釈の位置情報のサイズ上限を超えています。',
  'A page next to the page break has no selectable text.':
    '改ページに隣接するページに選択できるテキストがありません。',
  'A line-end hyphen next to the page break makes the text across the break ambiguous.':
    '改ページの隣に行末のハイフンがあるため、改ページをまたぐテキストを一意に対応づけられません。',
  'The selection does not continue directly from the end of one page to the start of the next: other text, such as a header, footer or page number, lies between its two parts.':
    '選択範囲がページの末尾から次のページの先頭へ直接続いていません。2つの部分の間に、ヘッダー、フッター、ページ番号などの別のテキストがあります。',
  'Invalid source rectangles.': '移行元の矩形が不正です。',
  'Not every source rectangle maps to text.': 'テキストに対応しない移行元の矩形があります。',
  'Empty source range.': '移行元の範囲が空です。',
  'Discontinuous source annotation.': '移行元の注釈が連続していません。',
  'Missing source text offsets.': '移行元テキストの位置情報がありません。',
  'Source text and source geometry disagree; the complete selection cannot be verified.':
    '移行元のテキストと座標が一致しないため、選択範囲全体を検証できません。',
  'Documents or annotations changed during analysis. Run analysis again.':
    '解析中に文書または注釈が変更されました。もう一度解析してください。',
  'A transfer operation is in progress.': '移行処理を実行中です。',
  'An incomplete transfer journal needs inspection. No further copies will be created.':
    '未完了の移行履歴を確認する必要があります。これ以上コピーは作成されません。',
  'An interrupted undo needs inspection. No copies will be removed.':
    '中断された取り消しを確認する必要があります。コピーは削除されません。',
  'This plan is busy, applied or invalid. Recalculate before another transfer.':
    'このプランは処理中、適用済み、または無効です。次の移行の前に、もう一度解析してください。',
  'Select at least one proposal.': '候補を1件以上選択してください。',
  'This plan has already been applied.': 'このプランはすでに適用済みです。',
  'One source annotation cannot select multiple occurrences.':
    '1つの移行元注釈で複数の候補を選ぶことはできません。',
  'Selected proposal has no verified geometry.': '選択した候補には検証済みの座標がありません。',
  'PDF or annotations changed since analysis. Recalculate the plan.':
    '解析後にPDFまたは注釈が変更されました。もう一度解析してください。',
  'A PDF moved to another Zotero item. Check the pair and run analysis again.':
    'PDFが別のZoteroアイテムに移動されました。2つのPDFを確認して、もう一度解析してください。',
  'Documents or annotations changed during application. The operation was rolled back.':
    '書き込み中に文書または注釈が変更されました。処理は取り消され、変更は元に戻されました。',
  'Copies were committed, but the final journal update failed. Reopen MarginCarry to recover the journal; do not reapply.':
    'コピーは保存されましたが、最後の履歴の更新に失敗しました。MarginCarryを開き直して履歴を復旧してください。プランを再適用しないでください。',
  'No completed transfer to undo.': '元に戻せる完了済みの移行がありません。',
  'Choose local PDFs attached to items in a personal or group library.':
    '個人ライブラリまたはグループライブラリの文献アイテムに添付された、ローカルのPDFを選択してください。',
  'The PDF is not locally available. Download it first.':
    'PDFがローカルにありません。先にダウンロードしてください。',
  'The source and target PDFs must be in the same Zotero library.':
    'コピー元とコピー先のPDFは同じZoteroライブラリにある必要があります。',
  'You do not have permission to write annotations in the target PDF.':
    'コピー先のPDFに注釈を書き込む権限がありません。',
  'Undo requires permission to edit the copied annotations in the target PDF.':
    '移行を取り消すには、コピー先のPDFにあるコピー済みの注釈を編集する権限が必要です。',
  'The source and target must be different attachments.':
    '移行元と移行先には別々の添付ファイルを指定してください。',
  'PDF reader initialization timed out. Open the PDF and retry.':
    'PDFリーダーの初期化がタイムアウトしました。PDFを開いてやり直してください。',
  'Zotero could not open the PDF reader.': 'ZoteroがPDFリーダーを開けませんでした。',
  'This Zotero reader does not expose the verified PDF adapter API.':
    'このバージョンのZoteroのリーダーには、必要な検証済みのインターフェースがありません。',
  'The PDF changed while loading. Run analysis again.':
    '読み込み中にPDFが変更されました。もう一度解析してください。',
  'The loaded PDF changed. Run analysis again before reviewing or applying.':
    '読み込んだPDFが変更されました。確認や適用の前に、もう一度解析してください。',
  'Page too large for a safe preview. Open its reader position instead.':
    'ページが大きすぎるため、安全にプレビューできません。リーダーでこの位置を開いてください。',
  'Copies are in Trash, but an open reader could not refresh. Reopen the PDF and MarginCarry to recover the operation journal.':
    'コピーはゴミ箱にありますが、開いているリーダーを更新できませんでした。PDFとMarginCarryを開き直して、操作履歴を復旧してください。',
  'Generated key already exists.': '生成したキーはすでに存在します。',
  'Undo requires an active operation transaction.':
    '元に戻すには、有効な操作トランザクションが必要です。',
  'Transfer journal has an unsupported format.': '移行履歴の形式に対応していません。',
};
