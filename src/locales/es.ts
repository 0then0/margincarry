import type { Message, UiKey } from './en.ts';

export const ui: Record<UiKey, string> = {
  title: 'MarginCarry · transferencia de anotaciones PDF',
  menu: 'MarginCarry: transferir anotaciones PDF…',
  noteCopyMenu: 'MarginCarry: copiar la nota con enlaces al PDF nuevo…',
  noteCopyTitle: 'Copiar la nota con enlaces al PDF nuevo',
  noteCopyOperation: 'Transferencia completada',
  noteCopyPreview: 'Previsualizar los enlaces',
  noteCopySave: 'Guardar una copia',
  noteCopyOpen: 'Mostrar la copia de la nota',
  noteCopyReview: 'Revise los enlaces y guarde la copia.',
  noteCopyNoOperations:
    'No hay una transferencia completada que parta de un PDF adjunto al elemento de esta nota.',
  noteCopySourcePDF: 'PDF de origen: {pdf}',
  noteCopyTargetPDF: 'PDF de destino: {pdf}',
  noteCopyDestination: 'La copia de la nota se guardará en el elemento {item}.',
  noteCopySourceCitations:
    'Las citas de {item} seguirán apuntando a ese elemento y conservarán sus páginas originales.',
  noteCopySameItemCitations:
    'Las citas coincidentes de {item} usarán las páginas del PDF de destino.',
  splitMethod: 'dos resaltados',
  acceptSplit: 'Aceptar ambos resaltados',
  splitPart: 'Pág. {page} · 【{text}】',
  splitInfo:
    'Se omitirá el número «{number}» de la página {page}. Se crearán dos resaltados. Solo el primero recibirá el comentario y las etiquetas.',
  noteCopySplit:
    'Pág. {page} · Se conserva el enlace original porque la cita se divide en dos resaltados · {text}',
  noteCopyNoPair:
    'p. {page} · Sin correspondencia confirmada, se conserva el enlace original · {text}',
  noteCopyCreated: 'Se guardó la copia de la nota.',
  subtitle: 'Sus anotaciones en una nueva versión del PDF. Revise cada posición antes de escribir.',
  language: 'Idioma',
  direction: 'Dirección de la transferencia',
  old: 'PDF antiguo',
  new: 'PDF nuevo',
  swap: 'Invertir dirección',
  analyze: 'Buscar propuestas',
  cancel: 'Cancelar análisis',
  preparing: 'Preparando…',
  annotations: 'Anotaciones',
  sourceColor: 'Color de la anotación original',
  allColors: 'Todos los colores',
  yellow: 'Amarillo',
  red: 'Rojo',
  green: 'Verde',
  blue: 'Azul',
  purple: 'Morado',
  magenta: 'Magenta',
  orange: 'Naranja',
  gray: 'Gris',
  black: 'Negro',
  uniqueVisible: 'Seleccionar las únicas visibles',
  selectedSplit: 'Originales seleccionados: {count} · Copias: {copies}',
  hiddenSelected: 'Ocultas por el filtro: {hidden}',
  showAll: 'Mostrar todos los colores',
  confirmHidden:
    'También se transferirán las anotaciones seleccionadas que oculta el filtro ({hidden}).',
  unique: 'Seleccionar las únicas',
  sourceList: 'Anotaciones de origen',
  proposal: 'Posición propuesta',
  source: 'Origen',
  target: 'Destino',
  openSource: 'Abrir origen en el lector',
  openTarget: 'Abrir destino en el lector',
  sourceImage: 'Selección de origen en la página real del PDF',
  targetImage: 'Selección propuesta en la página real del PDF',
  accept: 'Aceptar propuesta',
  skip: 'Omitir',
  selectionOnly: 'Seleccionar no escribe nada.',
  selected: 'Seleccionadas para escribir: {count}',
  apply: 'Aplicar selección',
  undo: 'Deshacer última transferencia',
  review: 'Transferencias seleccionadas',
  openResult: 'Abrir la anotación creada',
  links:
    'Las copias reciben claves nuevas. Los enlaces de las notas existentes siguen abriendo las anotaciones originales.',
  cancelling: 'Cancelando el análisis…',
  cancelled: 'Análisis cancelado. No se escribió nada.',
  ready:
    'Elija la dirección de la transferencia e inicie el análisis. Ninguna anotación se escribe automáticamente.',
  choosePair:
    'Cierre esta ventana y seleccione dos PDF adjuntos de una misma biblioteca o un elemento con varios PDF.',
  uniqueSelected: 'Propuestas únicas seleccionadas. Revise el conjunto antes de aplicar.',
  undoConfirm:
    '¿Deshacer la última transferencia? Solo sus copias pasarán a la Papelera. Si alguna copia se ha editado, se producirá un conflicto y no se deshará nada.',
  undone: 'Transferencia deshecha: {count} copias movidas a la Papelera.',
  analyzed: 'Anotaciones contabilizadas: {count}. Revise el PDF antes de aceptar las propuestas.',
  analysisFailed: 'El análisis no terminó: {error}. Las propuestas no se pueden aplicar.',
  type: 'Tipo: {type}',
  typeHighlight: 'resaltado',
  typeUnderline: 'subrayado',
  typeNote: 'nota',
  typeImage: 'imagen',
  typeInk: 'dibujo',
  typeText: 'texto',
  accepted: 'Seleccionada · ',
  skipped: 'Omitida · ',
  'unique candidate': 'Candidato único',
  'multiple candidates': 'Varios candidatos',
  'doubtful candidate': 'Candidato dudoso',
  'not found': 'No encontrado',
  unsupported: 'No compatible',
  'processing error': 'Error de procesamiento',
  reviewLine: 'pág. {old} → {new} · {text}',
  remove: 'Quitar',
  removeLabel: 'Quitar: {text}',
  noComment: 'Sin comentario',
  metadata: '{type} · color {color} · etiquetas: {tags}',
  noTags: 'ninguna',
  sourcePage: 'Origen · página {page}',
  chooseCandidate: 'Elija un candidato para revisarlo…',
  variant: 'Candidato {index} · ',
  candidate: 'Página {page} · {method}',
  exact: 'exacta',
  normalized: 'normalizada',
  hyphenation: 'posible división de palabra',
  hyphenLineBreak: 'Página {page} · salto de línea · {before}{mark} ↵ {after} · {reading}',
  hyphenPageBreak: 'Páginas {page} · salto de página · {before}{mark} ↵ {after} · {reading}',
  softHyphen: '[guion discrecional U+00AD]',
  hyphenRemoved: 'guion omitido en la búsqueda',
  hyphenKept: 'guion conservado en la búsqueda',
  contextMatch: ' · el contexto coincide',
  outcome: '{status}: {reason}',
  boundaryDiffers: ' · el límite de palabra o número difiere',
  noGeometry: ' · sin coordenadas fiables',
  targetPage: 'Destino · página {page} (hoja {sheet})',
  chooseTarget: 'Elija una ubicación de destino',
  noTarget: 'Sin ubicación de destino',
  loading: 'Cargando PDF…',
  previewFailed: 'Vista previa no disponible: {error}. Abra la ubicación en el lector.',
  noPreview: 'No hay ninguna ubicación verificada que previsualizar.',
  sourcePages: 'Origen · páginas {page}',
  targetPages: 'Destino · páginas {page} (hojas {sheet})',
  candidatePages: 'Páginas {page} · {method}',
  nextPage: 'Continúa en la página {page}',
  openSourceNext: 'Abrir origen en la página siguiente',
  openTargetNext: 'Abrir destino en la página siguiente',
  sourceImageNext: 'Continuación de la selección de origen en la página siguiente del PDF',
  targetImageNext: 'Continuación de la selección propuesta en la página siguiente del PDF',
  applyConfirm:
    '¿Aplicar la selección ({count}) a «{title}»? Las anotaciones originales se conservan. Las copias reciben claves nuevas.',
  applyConfirmBetweenItems:
    '¿Copiar la selección ({count}) a otro elemento de Zotero?\n\nPDF de origen\n{source}\n\nPDF de destino\n{target}',
  groupLibrary: 'Grupo «{group}»',
  applyConfirmInGroup:
    '¿Copiar las anotaciones seleccionadas ({count}) en el grupo «{group}»?\n\nPDF de origen\n{source}\n\nPDF de destino\n{target}',
  crossItemNoteCopy:
    'Tras transferir las anotaciones, selecciona una nota del elemento de origen y utiliza el comando de MarginCarry para copiar notas en el menú Herramientas.',
  writing: 'Comprobando cambios y escribiendo…',
  created:
    'Anotaciones de Zotero creadas: {count}. La transferencia se guardó en el registro local.',
  applied: 'Transferidas: {count}. Abra el PDF nuevo o deshaga la última transferencia.',
  sourceProgress: 'Páginas de origen: {current}/{total}',
  targetProgress: 'Páginas de destino: {current}/{total}',
  annotationProgress: 'Anotaciones: {current}/{total}',
  extractionFailed: 'No se pudo extraer el texto del PDF: {error}',
  limit: 'Lista limitada a {limit} candidatos; se desconoce si hay un candidato único.',
  incompletePage: 'La página {page} tiene datos de extracción incompletos.',
  duplicate:
    'La anotación de origen {key} ya se transfirió. Deshaga esa operación antes de copiarla de nuevo.',
  conflict: 'Conflicto al deshacer: {keys} se editó, movió o eliminó. No se eliminó ninguna copia.',
};

export const messages: Record<Message, string> = {
  'Part of the quote occurs more than once. The two highlights cannot be placed reliably.':
    'Parte de la cita se repite. No se pueden ubicar los dos resaltados con certeza.',
  'Check both pages and confirm the two highlights manually.':
    'Revise ambas páginas y confirme manualmente los dos resaltados.',
  'The two highlights could not be verified again. Run analysis again.':
    'No se pudieron volver a verificar los dos resaltados. Repita el análisis.',
  'Several ways to split the quote were found. No highlights can be created.':
    'Hay varias maneras de dividir la cita. No se pueden crear los resaltados.',
  'Choose one child note in a personal or group library.':
    'Seleccione una nota hija en una biblioteca personal o de grupo.',
  'You do not have permission to copy notes in this library.':
    'No tiene permiso para copiar notas en esta biblioteca.',
  'Group notes with embedded images cannot be copied.':
    'No se pueden copiar notas con imágenes incrustadas en una biblioteca de grupo.',
  'The selected transfer is no longer available for this note.':
    'La transferencia seleccionada ya no está disponible para esta nota.',
  'The note changed after the preview. Refresh the preview and try again.':
    'La nota cambió después de la vista previa. Actualice la vista previa e inténtelo de nuevo.',
  'The transfer links changed after the preview. Refresh the preview and try again.':
    'Los enlaces de la transferencia cambiaron después de la vista previa. Actualícela e inténtelo de nuevo.',
  'An embedded image in the source note is unavailable locally.':
    'Una imagen incrustada en la nota original no está disponible localmente.',
  'There are no confirmed links to copy.':
    'No hay enlaces con correspondencia confirmada para copiar.',
  'Only native highlights and underlines are supported.':
    'Solo se admiten resaltados y subrayados nativos de Zotero.',
  'The source page could not be extracted.': 'No se pudo extraer la página de origen.',
  'The second source page could not be extracted.':
    'No se pudo extraer la segunda página de origen.',
  'Empty source text.': 'El texto de origen está vacío.',
  'The target PDF has no usable text layer. OCR is not supported.':
    'El PDF de destino no tiene una capa de texto utilizable. No se admite el OCR.',
  'No exact or conservatively normalized quote on one target page or across two adjacent target pages.':
    'No hay una cita exacta ni normalizada de forma conservadora en una página de destino ni entre dos páginas de destino contiguas.',
  'One occurrence matches the complete available context; alternatives are retained.':
    'Una coincidencia concuerda con todo el contexto disponible; se conservan las alternativas.',
  'One text occurrence; verify the PDF position.':
    'Una coincidencia de texto; verifique la posición en el PDF.',
  'One text occurrence; word boundaries cannot be checked for this script. Verify the PDF position.':
    'Una coincidencia de texto; en esta escritura no se pueden comprobar los límites de palabra. Verifique la posición en el PDF.',
  'The line-end hyphen may belong to the word. Compare both PDFs and confirm the location manually.':
    'El guion al final de la línea puede formar parte de la palabra. Compara ambos PDF y confirma la ubicación manualmente.',
  'Choose and accept the word-break candidate before applying.':
    'Elige y acepta la propuesta con división de palabra antes de aplicarla.',
  'The quote occurs only where the word or number boundary differs from the source selection; no transfer is recommended. Check the PDF before choosing one manually.':
    'La cita solo aparece donde el límite de palabra o número difiere de la selección de origen; no se recomienda ninguna transferencia. Revise el PDF antes de elegir una manualmente.',
  'Several occurrences require a human choice.': 'Elija manualmente la coincidencia correcta.',
  'Text found, but none of the occurrences has reliable geometry.':
    'Se encontró el texto, pero ninguna coincidencia tiene coordenadas fiables.',
  'The host returned partial page data.': 'Zotero devolvió datos de página incompletos.',
  'The range does not align with complete PDF glyphs.':
    'El intervalo no coincide con glifos completos del PDF.',
  'Missing PDF glyph in selected range.': 'Falta un glifo del PDF en el intervalo seleccionado.',
  'Isolated, diagonal, rotated or unmapped text cannot be transferred.':
    'No se puede transferir texto aislado, en diagonal, girado o sin correspondencia.',
  'The selected text extends beyond the PDF crop box.':
    'El texto seleccionado sale del área de recorte del PDF.',
  'The host text order has an unmarked line or column boundary.':
    'El orden del texto que devuelve Zotero tiene un límite de línea o columna sin marcar.',
  'No usable text geometry.': 'No hay coordenadas de texto utilizables.',
  'Selection exceeds the native annotation position limit.':
    'La selección supera el límite de tamaño de posición de una anotación de Zotero.',
  'A page next to the page break has no selectable text.':
    'Una página contigua al salto de página no tiene texto seleccionable.',
  'A line-end hyphen next to the page break makes the text across the break ambiguous.':
    'Un guion de final de línea junto al salto de página hace ambiguo el texto a ambos lados del salto.',
  'The selection does not continue directly from the end of one page to the start of the next: other text, such as a header, footer or page number, lies between its two parts.':
    'La selección no continúa directamente desde el final de una página hasta el principio de la siguiente: entre sus dos partes hay otro texto, como un encabezado, un pie de página o un número de página.',
  'Invalid source rectangles.': 'Rectángulos de origen no válidos.',
  'Not every source rectangle maps to text.':
    'No todos los rectángulos de origen corresponden a texto.',
  'Empty source range.': 'El intervalo de origen está vacío.',
  'Discontinuous source annotation.': 'La anotación de origen es discontinua.',
  'Missing source text offsets.': 'Faltan los desplazamientos del texto de origen.',
  'Source text and source geometry disagree; the complete selection cannot be verified.':
    'El texto y las coordenadas de origen no coinciden; no se puede verificar la selección completa.',
  'Documents or annotations changed during analysis. Run analysis again.':
    'Los documentos o las anotaciones cambiaron durante el análisis. Ejecute el análisis de nuevo.',
  'A transfer operation is in progress.': 'Hay una operación de transferencia en curso.',
  'An incomplete transfer journal needs inspection. No further copies will be created.':
    'Un registro de transferencia incompleto requiere revisión. No se crearán más copias.',
  'An interrupted undo needs inspection. No copies will be removed.':
    'Una operación de deshacer interrumpida requiere revisión. No se eliminará ninguna copia.',
  'This plan is busy, applied or invalid. Recalculate before another transfer.':
    'Este plan está ocupado, ya se aplicó o no es válido. Vuelva a analizar antes de otra transferencia.',
  'Select at least one proposal.': 'Seleccione al menos una propuesta.',
  'This plan has already been applied.': 'Este plan ya se aplicó.',
  'One source annotation cannot select multiple occurrences.':
    'Una anotación de origen no puede seleccionar varias coincidencias.',
  'Selected proposal has no verified geometry.':
    'La propuesta seleccionada no tiene coordenadas verificadas.',
  'PDF or annotations changed since analysis. Recalculate the plan.':
    'El PDF o las anotaciones cambiaron después del análisis. Vuelva a calcular el plan.',
  'A PDF moved to another Zotero item. Check the pair and run analysis again.':
    'Uno de los PDF se movió a otro elemento de Zotero. Compruebe el par y vuelva a iniciar el análisis.',
  'Documents or annotations changed during application. The operation was rolled back.':
    'Los documentos o las anotaciones cambiaron durante la escritura. La operación se revirtió.',
  'Copies were committed, but the final journal update failed. Reopen MarginCarry to recover the journal; do not reapply.':
    'Las copias se guardaron, pero falló la última actualización del registro. Vuelva a abrir MarginCarry para recuperarlo y no aplique el plan otra vez.',
  'No completed transfer to undo.': 'No hay ninguna transferencia completada que deshacer.',
  'Choose local PDFs attached to items in a personal or group library.':
    'Elija PDF locales adjuntos a elementos de una biblioteca personal o de grupo.',
  'The PDF is not locally available. Download it first.':
    'El PDF no está disponible localmente. Descárguelo primero.',
  'The source and target PDFs must be in the same Zotero library.':
    'Los PDF de origen y de destino deben estar en la misma biblioteca de Zotero.',
  'You do not have permission to write annotations in the target PDF.':
    'No tiene permiso para guardar anotaciones en el PDF de destino.',
  'Undo requires permission to edit the copied annotations in the target PDF.':
    'Para deshacer la transferencia, necesita permiso para editar las anotaciones copiadas en el PDF de destino.',
  'The source and target must be different attachments.':
    'El origen y el destino deben ser adjuntos distintos.',
  'PDF reader initialization timed out. Open the PDF and retry.':
    'Se agotó el tiempo de inicio del lector de PDF. Abra el PDF y vuelva a intentarlo.',
  'Zotero could not open the PDF reader.': 'Zotero no pudo abrir el lector de PDF.',
  'This Zotero reader does not expose the verified PDF adapter API.':
    'El lector de esta versión de Zotero no ofrece la interfaz verificada que se necesita.',
  'The PDF changed while loading. Run analysis again.':
    'El PDF cambió mientras se cargaba. Ejecute el análisis de nuevo.',
  'The loaded PDF changed. Run analysis again before reviewing or applying.':
    'El PDF cargado cambió. Ejecute el análisis de nuevo antes de revisar o aplicar.',
  'Page too large for a safe preview. Open its reader position instead.':
    'La página es demasiado grande para una vista previa segura. Abra esa posición en el lector.',
  'Copies are in Trash, but an open reader could not refresh. Reopen the PDF and MarginCarry to recover the operation journal.':
    'Las copias están en la Papelera, pero no se pudo actualizar un lector abierto. Vuelva a abrir el PDF y MarginCarry para recuperar el registro de operaciones.',
  'Generated key already exists.': 'La clave generada ya existe.',
  'Undo requires an active operation transaction.':
    'Deshacer requiere una transacción de operación activa.',
  'Transfer journal has an unsupported format.':
    'El registro de transferencias tiene un formato no admitido.',
};
