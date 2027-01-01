/** A JPEG that is only its header: enough to say its size, as the upload is checked. */
export function jpeg(width: number, height: number, bytes = 0): Uint8Array<ArrayBuffer> {
  const head = [
    [0xff, 0xd8],
    [0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0],
    [0xff, 0xc0, 0, 17, 8, height >> 8, height & 255, width >> 8, width & 255],
    [3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1],
  ].flat();
  const image = new Uint8Array(Math.max(bytes, head.length + 2));
  image.set(head);
  image.set([0xff, 0xd9], image.length - 2);
  return image;
}
