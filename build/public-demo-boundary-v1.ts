import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';
import { repositoryModuleIdV1 } from './browser-boundary-v1.ts';

/** Reviewed, versioned synthetic portrait and school artwork; never copy public/ wholesale. */
const PUBLIC_DEMO_IMAGES_V1: Readonly<Record<string, string>> = {
  'demo-student-boy.webp': '1e0847d737d8af5155831e48fb9c8f7bcc79eefb54dc16f55a5cf843d661b8ae',
  'school-logo.webp': 'b0e5400916b47cd150696cc21b5945422dfec290e21da5007d7da2d8b3f19302',
  'hero-cover.webp': 'd714a51b2eea46515e83d87c86ae7f989c05b4e572515d2d41c6fd1f99bc5b3d',
  'hero-cover-mobile.webp': '8d73753333166e4706292c784e8ba6a93b6c86aa24b72e8d5ac27f9522f596d5',
};
const REVIEWED_IMAGE_HASHES_V1 = new Set(Object.values(PUBLIC_DEMO_IMAGES_V1));

export function publicDemoBoundaryV1(): Plugin {
  return {
    name: 'public-demo-boundary',
    // Checks what is really emitted (JS import, new URL(..., import.meta.url) and CSS url()).
    // index.html is emitted after this hook.
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        // Raster images inlined by ?inline (CSS url(), new URL()) always carry base64.
        // shortcut: a vector SVG inlined there is URL-encoded like the stylesheet's own icons and
        // is not detected; improve if the demo ever inlines SVG.
        if (output.type === 'chunk' || output.fileName.endsWith('.css')) {
          const text = output.type === 'chunk' ? output.code : String(output.source);
          if (text.includes(';base64,'))
            this.error(`Inline image data in public demo: ${output.fileName}`);
        } else if (
          !output.fileName.endsWith('.woff2') &&
          !REVIEWED_IMAGE_HASHES_V1.has(createHash('sha256').update(output.source).digest('hex'))
        )
          this.error(`Unreviewed asset in public demo: ${output.fileName}`);
      }
    },
    moduleParsed(info) {
      if (/[?&](?:inline|raw)(?:[&=]|$)/u.test(info.id))
        this.error(`Inline or raw import in public demo: ${info.id}`);
      const file = repositoryModuleIdV1(info.id);
      if (
        /\/local-test\//u.test(file) ||
        /\/src\/features\/student-portal\/(?:auth|photos|live)\//u.test(file)
      )
        this.error('Session, network or local-only module in public demo');
    },
  };
}
