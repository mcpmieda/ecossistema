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
// By the oldest names there are: the types of the Worker, which read this too, have others for the new ones.
export const putIn = (place: Element, nodes: readonly Node[]): void =>
  nodes.forEach((one) => place.appendChild(one));
export const putFirst = (place: Element, node: Node): void => {
  place.insertBefore(node, place.firstChild);
};
export const putBefore = (place: Element, nodes: readonly Node[]): void =>
  nodes.forEach((one) => place.parentNode!.insertBefore(one, place));
export const putAfter = (place: Element, nodes: readonly Node[]): void => {
  const { parentNode, nextSibling } = place;
  nodes.forEach((one) => parentNode!.insertBefore(one, nextSibling));
};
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
  putIn(node, within);
  return node;
}
/** Writes another value where there is one. */
export const setValue = (node: Element, value: string): void =>
  node.setAttributeNS(node.namespaceURI, node.prefix ? `${node.prefix}:val` : 'val', value);
/** What tells one paragraph, or one row, from another is of that one alone: a copy has none. */
export function withoutIds(copy: Element): Element {
  for (const node of [copy, ...all(copy, '*')])
    for (const { name } of [...node.attributes].filter((one) => /(?:para|text)Id$/u.test(one.name)))
      node.removeAttribute(name);
  return copy;
}
