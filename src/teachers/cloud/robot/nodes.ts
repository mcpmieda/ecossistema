/* What a Word document is made of, whatever the letters each program puts before the names. */
/** The first of these right inside it. */
export const inside = (node: Element | null | undefined, name: string): Element | undefined =>
  [...(node?.children ?? [])].find(({ localName }) => localName === name);
/** All of these, however deep. */
export const all = (node: Element | Document, name: string): Element[] => [
  ...node.getElementsByTagNameNS('*', name),
];
export const own = (node: Element | undefined, name: string): string | undefined =>
  [...(node?.attributes ?? [])].find(({ localName }) => localName === name)?.value;
export const valueOf = (node: Element | undefined): string | undefined => own(node, 'val');
/** The closest of these around it. */
export function around(node: Element, ...names: readonly string[]): Element | null {
  let above = node.parentElement;
  while (above && !names.includes(above.localName)) above = above.parentElement;
  return above;
}
/** A new one, of the same kind of letters as this. */
export function made(
  like: Element,
  name: string,
  values: Readonly<Record<string, string>> = {},
  within: readonly Element[] = [],
): Element {
  const { ownerDocument, namespaceURI, prefix } = like;
  const named = (one: string) => (prefix ? `${prefix}:${one}` : one);
  const node = ownerDocument.createElementNS(namespaceURI, named(name));
  for (const [key, value] of Object.entries(values))
    node.setAttributeNS(namespaceURI, named(key), value);
  node.append(...within);
  return node;
}
/** Writes another value where there is one. */
export const setValue = (node: Element, value: string): void =>
  node.setAttributeNS(node.namespaceURI, node.prefix ? `${node.prefix}:val` : 'val', value);
