import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

/**
 * In the seconds of a publication, a page can reach a server that does not have its files yet (or no
 * longer has those of the page before): nothing would show until the person thought of reloading. The
 * page opens again by itself for as long as one of its own files is missing.
 * shortcut: always every 3 s; space the attempts if a page ever stays without its files for long.
 */
const SCRIPT_V1 = `{
  const again = ({ target }) => {
    const file = target.rel === 'stylesheet' ? target.href : target.src;
    if (file?.startsWith(location.origin + '/assets/')) setTimeout(() => location.reload(), 3000);
  };
  addEventListener('error', again, true);
  // Once the page has started, its screens look after what they load.
  addEventListener('DOMContentLoaded', () => removeEventListener('error', again, true));
}
`;

/** Before every other file of the page. Its name comes from its content, so a publication that does
 * not change it finds it already there. */
export function openAgainV1(): Plugin {
  const fileName = `assets/open-again-${createHash('sha256').update(SCRIPT_V1).digest('hex').slice(0, 8)}.js`;
  return {
    name: 'open-again',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName, source: SCRIPT_V1 });
    },
    transformIndexHtml: () => [
      { tag: 'script', attrs: { src: `/${fileName}` }, injectTo: 'head-prepend' },
    ],
  };
}
