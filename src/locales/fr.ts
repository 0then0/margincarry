import type { Message, UiKey } from './en.ts';

export const ui: Record<UiKey, string> = {
  title: 'MarginCarry · transfert d’annotations PDF',
  menu: 'MarginCarry : transférer des annotations PDF…',
  noteCopyMenu: 'MarginCarry : copier la note avec des liens vers le nouveau PDF…',
  noteCopyTitle: 'Copier la note avec des liens vers le nouveau PDF',
  noteCopyOperation: 'Transfert terminé',
  noteCopyPreview: 'Prévisualiser les liens',
  noteCopySave: 'Enregistrer une copie',
  noteCopyOpen: 'Afficher la note copiée',
  noteCopyReview: 'Vérifiez les liens, puis enregistrez la copie.',
  noteCopyNoOperations:
    'Aucun transfert terminé ne part d’un PDF rattaché au document de cette note.',
  noteCopySourcePDF: 'PDF source : {pdf}',
  noteCopyTargetPDF: 'PDF cible : {pdf}',
  noteCopyDestination: 'La copie de la note sera rattachée au document {item}.',
  noteCopySourceCitations:
    'Les citations de {item} continuent de renvoyer à ce document et conservent leurs pages d’origine.',
  noteCopySameItemCitations:
    'Les citations correspondantes de {item} reprennent les pages du PDF cible.',
  splitMethod: 'deux surlignages',
  acceptSplit: 'Accepter les deux surlignages',
  splitPart: 'Page {page} · 【{text}】',
  splitInfo:
    'Le numéro « {number} » de la page {page} sera ignoré. Deux surlignages seront créés. Seul le premier recevra le commentaire et les marqueurs.',
  noteCopySplit:
    'P. {page} · Le lien d’origine est conservé car la citation est répartie sur deux surlignages · {text}',
  noteCopyNoPair: 'p. {page} · Aucune correspondance confirmée, lien d’origine conservé · {text}',
  noteCopyCreated: 'La copie de la note a été enregistrée.',
  subtitle:
    'Vos annotations sur une nouvelle version du PDF. Vérifiez chaque position avant d’écrire.',
  language: 'Langue',
  direction: 'Sens du transfert',
  old: 'Ancien PDF',
  new: 'Nouveau PDF',
  swap: 'Inverser le sens',
  analyze: 'Chercher des propositions',
  cancel: 'Annuler l’analyse',
  preparing: 'Préparation…',
  annotations: 'Annotations',
  sourceColor: 'Couleur de l’annotation d’origine',
  allColors: 'Toutes les couleurs',
  yellow: 'Jaune',
  red: 'Rouge',
  green: 'Vert',
  blue: 'Bleu',
  purple: 'Violet',
  magenta: 'Magenta',
  orange: 'Orange',
  gray: 'Gris',
  black: 'Noir',
  uniqueVisible: 'Sélectionner les propositions uniques visibles',
  selectedSplit: 'Annotations d’origine sélectionnées : {count} · Copies : {copies}',
  hiddenSelected: 'Masquées par le filtre : {hidden}',
  showAll: 'Afficher toutes les couleurs',
  confirmHidden:
    'Les annotations sélectionnées masquées par le filtre seront également transférées ({hidden}).',
  unique: 'Sélectionner les uniques',
  sourceList: 'Annotations source',
  proposal: 'Position proposée',
  source: 'Source',
  target: 'Cible',
  openSource: 'Ouvrir la source dans le lecteur',
  openTarget: 'Ouvrir la cible dans le lecteur',
  sourceImage: 'Sélection source sur la page PDF réelle',
  targetImage: 'Sélection proposée sur la page PDF réelle',
  accept: 'Accepter la proposition',
  skip: 'Ignorer',
  selectionOnly: 'Sélectionner n’écrit aucune donnée.',
  selected: 'Sélectionnées pour l’écriture : {count}',
  apply: 'Appliquer la sélection',
  undo: 'Annuler le dernier transfert',
  review: 'Transferts sélectionnés',
  openResult: 'Ouvrir l’annotation créée',
  links:
    'Les copies reçoivent de nouvelles clés. Les liens des notes existantes continuent d’ouvrir les annotations d’origine.',
  cancelling: 'Annulation de l’analyse…',
  cancelled: 'Analyse annulée. Rien n’a été écrit.',
  ready:
    'Choisissez le sens du transfert et lancez l’analyse. Aucune annotation n’est écrite automatiquement.',
  choosePair:
    'Fermez cette fenêtre et sélectionnez deux pièces jointes PDF de la même bibliothèque ou un document comportant plusieurs PDF.',
  uniqueSelected: 'Propositions uniques sélectionnées. Vérifiez la sélection avant de l’appliquer.',
  undoConfirm:
    'Annuler le dernier transfert ? Seules ses copies seront placées dans la corbeille. Si une copie a été modifiée, l’annulation s’arrête avec un conflit.',
  undone: 'Transfert annulé : {count} copies placées dans la corbeille.',
  analyzed:
    'Annotations prises en compte : {count}. Vérifiez le PDF avant d’accepter les propositions.',
  analysisFailed:
    'L’analyse ne s’est pas terminée : {error}. Les propositions ne peuvent pas être appliquées.',
  type: 'Type : {type}',
  typeHighlight: 'surlignage',
  typeUnderline: 'soulignement',
  typeNote: 'note',
  typeImage: 'image',
  typeInk: 'dessin',
  typeText: 'texte',
  accepted: 'Sélectionnée · ',
  skipped: 'Ignorée · ',
  'unique candidate': 'Candidat unique',
  'multiple candidates': 'Plusieurs candidats',
  'doubtful candidate': 'Candidat douteux',
  'not found': 'Introuvable',
  unsupported: 'Non pris en charge',
  'processing error': 'Erreur de traitement',
  reviewLine: 'p. {old} → {new} · {text}',
  remove: 'Retirer',
  removeLabel: 'Retirer : {text}',
  noComment: 'Aucun commentaire',
  metadata: '{type} · couleur {color} · étiquettes : {tags}',
  noTags: 'aucune',
  sourcePage: 'Source · page {page}',
  chooseCandidate: 'Choisissez un candidat à examiner…',
  variant: 'Candidat {index} · ',
  candidate: 'Page {page} · {method}',
  exact: 'exacte',
  normalized: 'normalisée',
  hyphenation: 'coupure de mot possible',
  hyphenLineBreak: 'Page {page} · saut de ligne · {before}{mark} ↵ {after} · {reading}',
  hyphenPageBreak: 'Pages {page} · saut de page · {before}{mark} ↵ {after} · {reading}',
  softHyphen: '[trait d’union conditionnel U+00AD]',
  hyphenRemoved: 'trait d’union ignoré dans la recherche',
  hyphenKept: 'trait d’union conservé dans la recherche',
  contextMatch: ' · le contexte correspond',
  outcome: '{status} : {reason}',
  boundaryDiffers: ' · la limite du mot ou du nombre diffère',
  noGeometry: ' · coordonnées non fiables',
  targetPage: 'Cible · page {page} (feuille {sheet})',
  chooseTarget: 'Choisissez un emplacement cible',
  noTarget: 'Aucun emplacement cible',
  loading: 'Chargement du PDF…',
  previewFailed: 'Aperçu indisponible : {error}. Ouvrez l’emplacement dans le lecteur.',
  noPreview: 'Aucun emplacement vérifié à prévisualiser.',
  sourcePages: 'Source · p. {page}',
  targetPages: 'Cible · pages {page} (feuilles {sheet})',
  candidatePages: 'P. {page} · {method}',
  nextPage: 'Suite à la page {page}',
  openSourceNext: 'Ouvrir la source à la page suivante',
  openTargetNext: 'Ouvrir la cible à la page suivante',
  sourceImageNext: 'Suite de la sélection source sur la page PDF suivante',
  targetImageNext: 'Suite de la sélection proposée sur la page PDF suivante',
  applyConfirm:
    'Appliquer la sélection ({count}) à « {title} » ? Les annotations d’origine sont conservées. Les copies reçoivent de nouvelles clés.',
  applyConfirmBetweenItems:
    'Copier la sélection ({count}) dans un autre document Zotero ?\n\nPDF source\n{source}\n\nPDF cible\n{target}',
  groupLibrary: 'Groupe « {group} »',
  applyConfirmInGroup:
    'Copier les annotations sélectionnées ({count}) dans le groupe « {group} » ?\n\nPDF source\n{source}\n\nPDF cible\n{target}',
  crossItemNoteCopy:
    'Après le transfert des annotations, sélectionnez une note rattachée au document source et utilisez la commande de copie de note de MarginCarry dans le menu Outils.',
  writing: 'Vérification des modifications et écriture…',
  created:
    'Annotations Zotero créées : {count}. Le transfert est enregistré dans le journal local.',
  applied: 'Transférées : {count}. Ouvrez le nouveau PDF ou annulez le dernier transfert.',
  sourceProgress: 'Pages source : {current}/{total}',
  targetProgress: 'Pages cible : {current}/{total}',
  annotationProgress: 'Annotations : {current}/{total}',
  extractionFailed: 'Impossible d’extraire le texte du PDF : {error}',
  limit: 'Liste limitée à {limit} candidats ; l’unicité du résultat est inconnue.',
  incompletePage: 'La page {page} contient des données d’extraction incomplètes.',
  duplicate:
    'L’annotation source {key} a déjà été transférée. Annulez ce transfert avant de la copier à nouveau.',
  conflict:
    'Conflit d’annulation : {keys} a été modifiée, déplacée ou supprimée. Aucune copie n’a été supprimée.',
};

export const messages: Record<Message, string> = {
  'Part of the quote occurs more than once. The two highlights cannot be placed reliably.':
    'Une partie de la citation apparaît plusieurs fois. Les deux surlignages ne peuvent pas être placés avec certitude.',
  'Check both pages and confirm the two highlights manually.':
    'Vérifiez les deux pages et confirmez manuellement les deux surlignages.',
  'The two highlights could not be verified again. Run analysis again.':
    'Impossible de vérifier à nouveau les deux surlignages. Relancez l’analyse.',
  'Several ways to split the quote were found. No highlights can be created.':
    'Plusieurs découpages de la citation sont possibles. Les surlignages ne peuvent pas être créés.',
  'Choose one child note in a personal or group library.':
    'Sélectionnez une seule note rattachée à un document dans une bibliothèque personnelle ou de groupe.',
  'You do not have permission to copy notes in this library.':
    'Vous n’avez pas l’autorisation de copier des notes dans cette bibliothèque.',
  'Group notes with embedded images cannot be copied.':
    'Les notes contenant des images intégrées ne peuvent pas être copiées dans une bibliothèque de groupe.',
  'The selected transfer is no longer available for this note.':
    'Le transfert sélectionné n’est plus disponible pour cette note.',
  'The note changed after the preview. Refresh the preview and try again.':
    'La note a changé depuis l’aperçu. Actualisez l’aperçu, puis réessayez.',
  'The transfer links changed after the preview. Refresh the preview and try again.':
    'Les liens du transfert ont changé depuis l’aperçu. Actualisez l’aperçu, puis réessayez.',
  'An embedded image in the source note is unavailable locally.':
    'Une image intégrée à la note d’origine est indisponible localement.',
  'There are no confirmed links to copy.':
    'Aucun lien à copier ne présente de correspondance confirmée.',
  'Only native highlights and underlines are supported.':
    'Seuls les surlignages et soulignements natifs de Zotero sont pris en charge.',
  'The source page could not be extracted.': 'La page source n’a pas pu être extraite.',
  'The second source page could not be extracted.':
    'La deuxième page source n’a pas pu être extraite.',
  'Empty source text.': 'Le texte source est vide.',
  'The target PDF has no usable text layer. OCR is not supported.':
    'Le PDF cible n’a pas de couche de texte exploitable. La reconnaissance de texte (OCR) n’est pas prise en charge.',
  'No exact or conservatively normalized quote on one target page or across two adjacent target pages.':
    'Aucune citation exacte ou normalisée de façon prudente sur une page cible ni à cheval sur deux pages cibles consécutives.',
  'One occurrence matches the complete available context; alternatives are retained.':
    'Une occurrence correspond à tout le contexte disponible ; les alternatives sont conservées.',
  'One text occurrence; verify the PDF position.':
    'Une occurrence du texte ; vérifiez la position dans le PDF.',
  'One text occurrence; word boundaries cannot be checked for this script. Verify the PDF position.':
    'Une occurrence du texte ; les limites de mots ne peuvent pas être vérifiées pour cette écriture. Vérifiez la position dans le PDF.',
  'The line-end hyphen may belong to the word. Compare both PDFs and confirm the location manually.':
    'Le trait d’union en fin de ligne peut faire partie du mot. Comparez les deux PDF et confirmez l’emplacement manuellement.',
  'Choose and accept the word-break candidate before applying.':
    'Choisissez et acceptez la proposition avec coupure de mot avant de l’appliquer.',
  'The quote occurs only where the word or number boundary differs from the source selection; no transfer is recommended. Check the PDF before choosing one manually.':
    'La citation n’apparaît que là où la limite du mot ou du nombre diffère de la sélection source ; aucun transfert n’est recommandé. Vérifiez le PDF avant d’en choisir un manuellement.',
  'Several occurrences require a human choice.': 'Choisissez manuellement l’occurrence voulue.',
  'Text found, but none of the occurrences has reliable geometry.':
    'Le texte a été trouvé, mais aucune occurrence n’a de coordonnées fiables.',
  'The host returned partial page data.': 'Zotero a renvoyé des données de page incomplètes.',
  'The range does not align with complete PDF glyphs.':
    'La plage ne correspond pas à des glyphes PDF complets.',
  'Missing PDF glyph in selected range.': 'Un glyphe PDF manque dans la plage sélectionnée.',
  'Isolated, diagonal, rotated or unmapped text cannot be transferred.':
    'Un texte isolé, en diagonale, pivoté ou sans correspondance ne peut pas être transféré.',
  'The selected text extends beyond the PDF crop box.':
    'Le texte sélectionné dépasse la zone de rognage du PDF.',
  'The host text order has an unmarked line or column boundary.':
    'L’ordre du texte fourni par Zotero comporte une limite de ligne ou de colonne non marquée.',
  'No usable text geometry.': 'Aucune coordonnée de texte exploitable.',
  'Selection exceeds the native annotation position limit.':
    'La sélection dépasse la taille de position maximale d’une annotation Zotero.',
  'A page next to the page break has no selectable text.':
    'Une page voisine du saut de page ne contient aucun texte sélectionnable.',
  'A line-end hyphen next to the page break makes the text across the break ambiguous.':
    'Un trait d’union en fin de ligne à côté du saut de page rend ambigu le texte de part et d’autre du saut.',
  'The selection does not continue directly from the end of one page to the start of the next: other text, such as a header, footer or page number, lies between its two parts.':
    'La sélection ne se poursuit pas directement de la fin d’une page au début de la suivante : un autre texte, par exemple un en-tête, un pied de page ou un numéro de page, se trouve entre ses deux parties.',
  'Invalid source rectangles.': 'Rectangles source non valides.',
  'Not every source rectangle maps to text.':
    'Tous les rectangles source ne correspondent pas à du texte.',
  'Empty source range.': 'La plage source est vide.',
  'Discontinuous source annotation.': 'L’annotation source est discontinue.',
  'Missing source text offsets.': 'Les positions du texte source sont manquantes.',
  'Source text and source geometry disagree; the complete selection cannot be verified.':
    'Le texte source et ses coordonnées ne concordent pas ; la sélection complète ne peut pas être vérifiée.',
  'Documents or annotations changed during analysis. Run analysis again.':
    'Des documents ou des annotations ont changé pendant l’analyse. Relancez l’analyse.',
  'A transfer operation is in progress.': 'Un transfert est en cours.',
  'An incomplete transfer journal needs inspection. No further copies will be created.':
    'Un journal de transfert incomplet doit être examiné. Aucune autre copie ne sera créée.',
  'An interrupted undo needs inspection. No copies will be removed.':
    'Une annulation interrompue doit être examinée. Aucune copie ne sera supprimée.',
  'This plan is busy, applied or invalid. Recalculate before another transfer.':
    'Ce plan est occupé, déjà appliqué ou non valide. Relancez l’analyse avant un nouveau transfert.',
  'Select at least one proposal.': 'Sélectionnez au moins une proposition.',
  'This plan has already been applied.': 'Ce plan a déjà été appliqué.',
  'One source annotation cannot select multiple occurrences.':
    'Une annotation source ne peut pas sélectionner plusieurs occurrences.',
  'Selected proposal has no verified geometry.':
    'La proposition sélectionnée n’a pas de coordonnées vérifiées.',
  'PDF or annotations changed since analysis. Recalculate the plan.':
    'Le PDF ou les annotations ont changé depuis l’analyse. Relancez l’analyse.',
  'A PDF moved to another Zotero item. Check the pair and run analysis again.':
    'Un PDF a été déplacé vers un autre document Zotero. Vérifiez les deux PDF et relancez l’analyse.',
  'Documents or annotations changed during application. The operation was rolled back.':
    'Des documents ou des annotations ont changé pendant l’écriture. L’opération a été annulée.',
  'Copies were committed, but the final journal update failed. Reopen MarginCarry to recover the journal; do not reapply.':
    'Les copies ont été enregistrées, mais la dernière mise à jour du journal a échoué. Rouvrez MarginCarry pour récupérer le journal et n’appliquez pas le plan une seconde fois.',
  'No completed transfer to undo.': 'Aucun transfert terminé à annuler.',
  'Choose local PDFs attached to items in a personal or group library.':
    'Choisissez des PDF disponibles localement et rattachés à des documents dans une bibliothèque personnelle ou de groupe.',
  'The PDF is not locally available. Download it first.':
    'Le PDF n’est pas disponible localement. Téléchargez-le d’abord.',
  'The source and target PDFs must be in the same Zotero library.':
    'Le PDF source et le PDF cible doivent se trouver dans la même bibliothèque Zotero.',
  'You do not have permission to write annotations in the target PDF.':
    'Vous n’avez pas l’autorisation d’enregistrer des annotations dans le PDF cible.',
  'Undo requires permission to edit the copied annotations in the target PDF.':
    'Pour annuler le transfert, vous devez pouvoir modifier les annotations copiées dans le PDF cible.',
  'The source and target must be different attachments.':
    'La source et la cible doivent être des pièces jointes différentes.',
  'PDF reader initialization timed out. Open the PDF and retry.':
    'Le démarrage du lecteur PDF a expiré. Ouvrez le PDF et réessayez.',
  'Zotero could not open the PDF reader.': 'Zotero n’a pas pu ouvrir le lecteur PDF.',
  'This Zotero reader does not expose the verified PDF adapter API.':
    'Le lecteur de cette version de Zotero n’expose pas l’interface vérifiée nécessaire.',
  'The PDF changed while loading. Run analysis again.':
    'Le PDF a changé pendant son chargement. Relancez l’analyse.',
  'The loaded PDF changed. Run analysis again before reviewing or applying.':
    'Le PDF chargé a changé. Relancez l’analyse avant de vérifier ou d’appliquer.',
  'Page too large for a safe preview. Open its reader position instead.':
    'La page est trop grande pour un aperçu sûr. Ouvrez plutôt cette position dans le lecteur.',
  'Copies are in Trash, but an open reader could not refresh. Reopen the PDF and MarginCarry to recover the operation journal.':
    'Les copies sont dans la corbeille, mais un lecteur ouvert n’a pas pu être actualisé. Rouvrez le PDF et MarginCarry pour récupérer le journal des opérations.',
  'Generated key already exists.': 'La clé générée existe déjà.',
  'Undo requires an active operation transaction.':
    'L’annulation nécessite une transaction d’opération active.',
  'Transfer journal has an unsupported format.':
    'Le journal des transferts a un format non pris en charge.',
};
