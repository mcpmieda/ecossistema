import { trimEndCharsV1 } from '../../../../shared/trim-chars-v1';

/** NFC, with C0 controls and DEL as spaces: file names and the labels printed on the cards. */
export function replaceControlCharsV1(value: string) {
  return Array.from(value.normalize('NFC'), (character) => {
    const point = character.codePointAt(0)!;
    return point <= 31 || point === 127 ? ' ' : character;
  }).join('');
}

export function qrFilenameV1(label: string | undefined, extension: 'pdf' | 'png') {
  const normalized = replaceControlCharsV1(label ?? '');
  const spaced = normalized
    .replace(/[\\/:*?"<>|]/gu, ' ')
    .replace(/[_\s]+/gu, ' ')
    .trim();
  const clean = trimEndCharsV1(spaced, '. ').slice(0, 100).trim();
  return (clean ? `QR DO ${clean}` : 'QR DE ACESSO').toLocaleUpperCase('pt-BR') + '.' + extension;
}
