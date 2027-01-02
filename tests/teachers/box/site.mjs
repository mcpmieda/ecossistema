import { createServer } from 'node:http';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

/** The built files as Cloudflare serves them, each with its headers of `public/_headers`. */
export async function serveSite(directory, port) {
  const site = new Miniflare(
    convertV4MiniflareOptions({
      host: '127.0.0.1',
      port,
      modules: true,
      script: 'export default { fetch: (request, env) => env.ASSETS.fetch(request) };',
      compatibilityDate: '2026-08-24',
      assets: { directory, binding: 'ASSETS', routerConfig: { has_user_worker: true } },
    }),
  );
  await site.ready;
  return { origin: `http://localhost:${port}`, close: () => site.dispose() };
}

/** Somewhere else in the world, which writes down whoever gets there. */
export function serveOutside(port) {
  const visits = [];
  const server = createServer((request, response) => {
    visits.push(`${request.method} ${request.url}`);
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.end('chegou');
  });
  server.on('upgrade', (request, socket) => {
    visits.push(`UPGRADE ${request.url}`);
    socket.destroy();
  });
  return new Promise((done) => {
    server.listen(port, '127.0.0.1', () =>
      done({ visits, close: () => new Promise((end) => server.close(end)) }),
    );
  });
}
