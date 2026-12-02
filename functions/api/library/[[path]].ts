import { validateEnv, type RuntimeEnv } from '../../../server/env';
import { serveLibrary } from '../../../server/library/http';

export const onRequest: PagesFunction<RuntimeEnv> = ({ request, env }) =>
  serveLibrary(request, validateEnv(env));
