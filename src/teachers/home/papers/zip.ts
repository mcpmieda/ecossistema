/*
 * What is inside a Word or an Excel file: a zip with some XML in it, and the list of it all at its end.
 */
type Inside = {
  name: string;
  /** Once it is open. */
  size: number;
  text: () => Promise<string>;
};
const END = 0x06054b50;
const [END_SIZE, ENTRY_SIZE, LOCAL_SIZE] = [22, 46, 30];
export function filesIn(bytes: ArrayBuffer): Inside[] {
  const view = new DataView(bytes);
  const [short, long] = [
    (at: number) => view.getUint16(at, true),
    (at: number) => view.getUint32(at, true),
  ];
  let end = bytes.byteLength - END_SIZE;
  while (long(end) !== END) end -= 1;
  let at = long(end + 16);
  return Array.from({ length: short(end + 10) }, () => {
    const [entry, named] = [at, short(at + 28)];
    at += ENTRY_SIZE + named + short(at + 30) + short(at + 32);
    return {
      name: new TextDecoder().decode(new Uint8Array(bytes, entry + ENTRY_SIZE, named)),
      size: long(entry + 24),
      text: () => {
        const own = long(entry + 42);
        const from = own + LOCAL_SIZE + short(own + 26) + short(own + 28);
        const packed = new Blob([new Uint8Array(bytes, from, long(entry + 20))]);
        const isPacked = short(entry + 10) !== 0;
        const open = new DecompressionStream('deflate-raw');
        return new Response(isPacked ? packed.stream().pipeThrough(open) : packed).text();
      },
    };
  });
}
