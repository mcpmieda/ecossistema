import { validateEnv, type RuntimeEnv } from '../../../server/env';
import { envAtV1 } from '../../../server/http/teachers-address-v1';
import { serveLibrary } from '../../../server/library/http';

export const onRequest: PagesFunction<RuntimeEnv> = ({ request, env }) =>
  serveLibrary(request, envAtV1(validateEnv(env), request));
