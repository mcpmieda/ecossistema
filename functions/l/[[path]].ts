import { SECURITY_HEADERS } from '../../server/http/security';

/**
 * /l/<código>: the address in every Biblioteca label's QR (spec §3.3). Anyone who finds the book
 * reads the same public page; nothing about the copy or a student is looked up or shown.
 */
const PAGE = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="theme-color" content="#173f63" />
    <title>Livro da Escola Iêda</title>
    <link rel="stylesheet" href="/404.css" />
  </head>
  <body>
    <main>
      <h1>Este livro pertence à Escola Iêda</h1>
      <p>
        Escola Municipal Professora Iêda Alves de Oliveira MCPM, Medeiros Neto – BA.<br />
        Se você o encontrou, por favor, devolva na escola. Obrigado!
      </p>
    </main>
  </body>
</html>
`;

export const onRequest: PagesFunction = () =>
  new Response(PAGE, {
    headers: {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
