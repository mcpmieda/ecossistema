import { trimEndCharsV1 } from '../../../../shared/trim-chars-v1';

/** NFC, with control characters and what a file name cannot have as spaces, in capitals. */
function fileLabelV1(label: string) {
  const spaced = Array.from(label.normalize('NFC'), (character) => {
    const point = character.codePointAt(0)!;
    return point <= 31 || point === 127 ? ' ' : character;
  })
    .join('')
    .replace(/[\\/:*?"<>|]/gu, ' ')
    .replace(/[_\s]+/gu, ' ')
    .trim();
  return trimEndCharsV1(spaced, '. ').slice(0, 100).trim().toLocaleUpperCase('pt-BR');
}

/** The class's sheet of cards. */
export function qrSheetFilenameV1(classLabel: string) {
  const label = fileLabelV1(classLabel);
  return (label ? `QR DO ${label}` : 'QR DE ACESSO') + '.pdf';
}
/** One student's card. */
export function qrCardFilenameV1(name: string) {
  const label = fileLabelV1(name);
  return (label ? `CARTÃO DE ACESSO - ${label}` : 'CARTÃO DE ACESSO') + '.png';
}
