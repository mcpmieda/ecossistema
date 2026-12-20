// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { expect, it } from 'vitest';
import { SECURITY_HEADERS } from '../../server/http/security';
import { PUBLIC_DEMO_SECURITY_HEADERS_V1 } from '../../shared/public-demo-control-v1';

/*
 * React Aria (under HeroUI) injects two <style>: one for pressable elements (it skips it under
 * tests, so the text is read from the installed source) and, on iOS while an overlay is open, one
 * that keeps the page behind it from scrolling. The apps keep style-src 'self' and allow exactly
 * those two elements by their sha256. If a library update changes a text, this fails: update the
 * hash in every policy below.
 */
const reactAriaSourceV1 = (file: string) =>
  readFileSync(
    join(dirname(createRequire(import.meta.url).resolve('react-aria/package.json')), file),
    'utf8',
  );
function pressableStyleTextV1() {
  const source = reactAriaSourceV1('dist/private/interactions/usePress.mjs');
  const attribute = source.match(/PRESSABLE_ATTRIBUTE = ['"]([^'"]+)['"]/u)?.[1];
  const template = source.match(/style\.textContent = `([\s\S]*?)`\.trim\(\)/u)?.[1];
  expect(attribute, 'React Aria pressable attribute').toBe('data-react-aria-pressable');
  expect(template, 'React Aria pressable style').toBeTruthy();
  return template!.replace(/\$\{[^}]+\}/u, attribute!).trim();
}
function preventScrollStyleTextV1() {
  const source = reactAriaSourceV1('dist/private/overlays/usePreventScroll.mjs');
  const template = source.match(/style\.textContent = `([\s\S]*?)`\.trim\(\)/u)?.[1];
  expect(template, 'React Aria prevent-scroll style').toContain('overscroll-behavior: contain');
  return template!.trim();
}
const hashOfV1 = (text: string) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

it("allows React Aria's two injected styles by their exact hashes, and nothing inline beyond them", () => {
  const hashes = `${hashOfV1(pressableStyleTextV1())} ${hashOfV1(preventScrollStyleTextV1())}`;
  const portal = readFileSync('workers/student-portal/edge/[[path]].ts', 'utf8');
  const policies = {
    'public/_headers': readFileSync('public/_headers', 'utf8'),
    'server/http/security.ts': SECURITY_HEADERS['Content-Security-Policy']!,
    'Portal edge': portal.match(/'Content-Security-Policy',\s*"([^"]+)"/u)?.[1] ?? '',
    // The Portal's hashed assets get the same policy from Pages (issue #1450, 17a).
    'Portal assets (build-edge.mjs)':
      readFileSync('workers/student-portal/build-edge.mjs', 'utf8').match(
        /const ASSET_CSP_V1 =\s*"([^"]+)"/u,
      )?.[1] ?? '',
    'Public demo (shared/public-demo-control-v1.ts)':
      PUBLIC_DEMO_SECURITY_HEADERS_V1['Content-Security-Policy'],
  };
  for (const [where, policy] of Object.entries(policies)) {
    expect(policy.match(/style-src ([^;]+)/u)?.[1], where).toBe(`'self' ${hashes}`);
    expect(policy, where).not.toContain('unsafe-inline');
  }
});

it('keeps the static error page inside the same policy (no inline style or script)', () => {
  const page = readFileSync('public/404.html', 'utf8');
  expect(page).not.toMatch(/<style|\sstyle=|<script(?![^>]*\ssrc=)/u);
  expect(page).toContain('<link rel="stylesheet" href="/404.css" />');
  expect(readFileSync('public/404.css', 'utf8')).toContain('main {');
});
