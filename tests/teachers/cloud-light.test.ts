// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { expect, it, vi } from 'vitest';
import { lightCopy, type Drawing } from '../../src/teachers/cloud/robot/light';
import { linesOfPages } from '../../src/teachers/cloud/robot/pages';
import { withParts, type Bytes } from '../../src/teachers/cloud/robot/zip-write';
import { filesIn } from '../../src/teachers/home/papers/zip';
import { faultsIn, figure, line, partOf, text, wordOf } from './word-exam';

// The one of the test's page does not open what is packed, as a browser's does.
vi.stubGlobal('Blob', NodeBlob);

const KB = 1024;
/** What no packing makes smaller. */
const noise = (size: number): Bytes => {
  let seed = size;
  return Uint8Array.from({ length: size }, () => {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
    return seed >>> 16;
  });
};
/** An exam with a picture of this size, and another that no browser opens. */
async function heavy(size: number): Promise<ArrayBuffer> {
  const file = await wordOf(text('1) Veja:') + line(figure('Foto')) + text('____'));
  const made = await withParts(
    file,
    new Map<string, Bytes>([
      ['word/media/image1.png', noise(size)],
      ['word/media/image2.emf', noise(4 * KB)],
    ]),
  );
  return made.arrayBuffer();
}
let open = 0;
/** One that takes so much at each of its sizes. */
const drawing = (sizeAt: (side: number) => number | null) => async (): Promise<Drawing> => {
  open += 1;
  return {
    draw: async ({ side }) => {
      const size = sizeAt(side);
      return size === null ? null : noise(size);
    },
    close: () => {
      open -= 1;
    },
  };
};
const sizesIn = (file: ArrayBuffer) =>
  Object.fromEntries(filesIn(file).map(({ name, size }) => [name, size]));

it('has its pictures as small as it takes, and everything else as it was', async () => {
  const before = await heavy(300 * KB);
  const light = await lightCopy(
    before,
    100 * KB,
    drawing((side) => side * 100),
  );
  const after = await light!.arrayBuffer();
  expect(after.byteLength).toBeLessThanOrEqual(100 * KB);
  // 1400 would be too much, and 700 is the first that fits.
  expect(sizesIn(after)).toMatchObject({
    'word/media/image1.png': 70_000,
    'word/media/image2.emf': 4 * KB,
  });
  expect(await linesOfPages(after)).toEqual(await linesOfPages(before));
  expect(await partOf(after, 'word/document.xml')).toBe(await partOf(before, 'word/document.xml'));
  // It is a JPEG by now, with the name of a PNG.
  expect(await partOf(after, '[Content_Types].xml')).toContain(
    '<Override PartName="/word/media/image1.png" ContentType="image/jpeg"/></Types>',
  );
  // Told of once, also where the program that made it told of it already.
  const told = await withParts(
    before,
    new Map([
      [
        '[Content_Types].xml',
        (await partOf(before, '[Content_Types].xml')).replace(
          '</Types>',
          '<Override PartName="/word/media/image1.png" ContentType="image/png"/></Types>',
        ),
      ],
    ]),
  );
  const again = await lightCopy(
    await told.arrayBuffer(),
    100 * KB,
    drawing((side) => side * 50),
  );
  expect(
    (await partOf(await again!.arrayBuffer(), '[Content_Types].xml')).match(/image1\.png/gu),
  ).toHaveLength(1);
  expect((await faultsIn(after)).filter((one) => !one.includes('image2.emf'))).toEqual([]);
  expect(open).toBe(0);
});
it('is the same file when it is small, and none when it does not get to be', async () => {
  const small = await heavy(20 * KB);
  const same = await lightCopy(
    small,
    100 * KB,
    drawing(() => 1),
  );
  expect(new Uint8Array(await same!.arrayBuffer())).toEqual(new Uint8Array(small));
  const large = await heavy(300 * KB);
  expect(
    await lightCopy(
      large,
      100 * KB,
      drawing(() => 200 * KB),
    ),
  ).toBeNull();
  // Without a page to draw it on, or in a way the browser does not know.
  expect(
    await lightCopy(
      large,
      100 * KB,
      drawing(() => null),
    ),
  ).toBeNull();
  expect(await lightCopy(large, 100 * KB, async () => null)).toBeNull();
  expect(
    await lightCopy(
      large,
      3 * KB,
      drawing(() => 1),
    ),
  ).toBeNull();
  expect(open).toBe(0);
});
