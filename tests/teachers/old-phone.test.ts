// @vitest-environment node
import { build, type Rolldown } from 'vite';
import { expect, it } from 'vitest';

/** What an iPhone before iOS 16.4 does not read, wherever it is: the page that has it does not open at all. */
const LOOKS_BEHIND = /\(\?<[=!]/u;

it('opens the door in a phone that cannot read the pages, or nobody would tell the teacher why', async () => {
  const { output } = (await build({
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'without-the-looks',
        enforce: 'pre',
        load: (id) => (/\.(?:css|webp|png)(?:\?|$)/u.test(id) ? 'export default "";' : null),
      },
    ],
    build: {
      write: false,
      minify: false,
      target: ['es2022', 'safari15'],
      // The pages come after it, and what they say when they are not read is in `door.test.tsx`.
      rolldownOptions: { input: 'professores.html', external: /home\/portal$/u },
    },
  })) as Rolldown.RolldownOutput;
  const chunks = output.filter((one) => one.type === 'chunk');
  const door = chunks.find(({ isEntry }) => isEntry)!;
  const withIt = [door.fileName, ...door.imports];
  const unread = chunks.filter(
    ({ fileName, code }) => withIt.includes(fileName) && LOOKS_BEHIND.test(code),
  );
  expect(door.code).toContain('Atualização de Software');
  expect(unread.map(({ fileName }) => fileName)).toEqual([]);
});
