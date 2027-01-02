import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { build, type Plugin, type Rolldown } from 'vite';

const from = (file: string) => path.resolve(import.meta.dirname, '..', file);

/** The ones of /tela in the site, for the page to be as closed here as it is there. */
function headersV1(): [string, string][] {
  const [, rule = ''] = readFileSync(from('public/_headers'), 'utf8').split(/^\/tela$/mu);
  const lines = rule.split(/\r?\n\r?\n/u)[0]!.matchAll(/^ {2}([\w-]+): (.+)$/gmu);
  return [...lines].map(([, name, value]) => [name!, value!.trim()]);
}

async function pageV1(): Promise<string> {
  const { output } = (await build({
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: 'silent',
    build: {
      write: false,
      target: ['es2022', 'safari15'],
      rolldownOptions: { input: from('src/teachers/home/box/motor/motor.ts'), output: { format: 'iife' } },
    },
  })) as Rolldown.RolldownOutput;
  const motor = output[0].code;
  const sum = createHash('sha256').update(motor).digest('base64');
  // The header of /tela lets a script inside the page run; here it is said which one, and no other does.
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="script-src 'sha256-${sum}'; worker-src blob:">
<title>Tela</title>
<style>
html,body{margin:0;height:100%;overflow:hidden}
svg{display:block;width:100%;height:100%;user-select:none;-webkit-user-select:none;animation:abre .25s backwards}
@keyframes abre{from{opacity:0}}
@media(prefers-reduced-motion:reduce){svg,svg *{animation:none!important;transition:none!important}}
</style>
</head>
<body><script>${motor}</script></body>
</html>
`;
}

/**
 * The closed box where the screens of the Lousa are shown (docs/teachers/LOUSA-E-LABORATORIO.md, 5.4). It has no origin,
 * and could not read a file of its own: the motor is written inside the page.
 */
export function boxPageV1(): Plugin {
  return {
    name: 'box-page',
    configureServer(server) {
      server.middlewares.use('/tela', (_, response, next) => {
        pageV1().then((page) => {
          for (const [name, value] of headersV1()) response.setHeader(name, value);
          response.setHeader('Content-Type', 'text/html; charset=utf-8').end(page);
        }, next);
      });
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'tela.html', source: await pageV1() });
    },
  };
}
