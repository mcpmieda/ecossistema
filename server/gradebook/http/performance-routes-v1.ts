import { createPerformanceAnalyticsV6 } from '../application/read-models/performance/performance-analytics-v6';
import { createPerformanceAnalysisV3 } from '../application/read-models/performance/performance-analysis-v3';
import { createPerformanceDashboardV5 } from '../application/read-models/performance/performance-dashboard-v5';
import { createPerformanceTermComparisonV4 } from '../application/read-models/performance/performance-term-comparison-v4';
import { createRelationalPerformanceV2 } from '../application/read-models/performance/relational-performance-v2';
import type { GradebookPostgresWritePortV1 } from '../persistence/postgres/postgres-database-v1';
import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  noStoreJsonV1,
  noStoreResponseV1,
  readBoundedJson,
} from '../../http/security';
import { requestErrorStatusV1 } from '../../http/request-error-v1';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import { retiredGradebookRequestV1 } from './retired-request-v1';

const GRADEBOOK_PERFORMANCE_ROUTE_V1 = '/api/gradebook/performance';

interface PerformanceRequestHandlerDependenciesV1 {
  authorizeRequest(request: Request, env: RuntimeEnv): Promise<void>;
}

const defaultDependencies: PerformanceRequestHandlerDependenciesV1 = {
  async authorizeRequest(request, env) {
    const session = await requireAuth(request, env);
    authorizeGradebookRuntimeV1(session, ['desempenho']);
  },
};

/** Each current transport and its read model; the read model validates its own request. */
const CURRENT_PERFORMANCE_SERVICES_V1 = {
  2: createRelationalPerformanceV2,
  3: createPerformanceAnalysisV3,
  4: createPerformanceTermComparisonV4,
  5: createPerformanceDashboardV5,
  6: createPerformanceAnalyticsV6,
} as const;

type CurrentPerformanceVersionV1 = keyof typeof CURRENT_PERFORMANCE_SERVICES_V1;

function currentPerformanceVersionV1(payload: unknown): CurrentPerformanceVersionV1 | null {
  const version =
    payload !== null && typeof payload === 'object' && 'transportVersion' in payload
      ? payload.transportVersion
      : null;
  return typeof version === 'number' && Object.hasOwn(CURRENT_PERFORMANCE_SERVICES_V1, version)
    ? (version as CurrentPerformanceVersionV1)
    : null;
}

function currentPerformanceStatusV1(state: string): number {
  switch (state) {
    case 'ready':
      return 200;
    case 'not-found':
      return 404;
    case 'invalid-request':
      return 400;
    case 'ambiguous-offers':
      return 409;
    case 'scope-too-large':
      return 422;
    default:
      return 503;
  }
}

async function executeCurrentPerformanceReadV1(
  version: CurrentPerformanceVersionV1,
  payload: unknown,
  env: RuntimeEnv,
): Promise<Response> {
  const unavailable = () => noStoreJsonV1({ transportVersion: version, state: 'unavailable' }, 503);
  if (!env.GRADEBOOK_DATABASE) return unavailable();
  try {
    const response = await CURRENT_PERFORMANCE_SERVICES_V1[version](
      env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
    ).execute(payload);
    return noStoreJsonV1(response, currentPerformanceStatusV1(response.state));
  } catch {
    return unavailable();
  }
}

export function createPerformanceRequestHandlerV1(
  dependencies: PerformanceRequestHandlerDependenciesV1 = defaultDependencies,
): (request: Request, env: RuntimeEnv) => Promise<Response | null> {
  return async (request, env) => {
    if (new URL(request.url).pathname !== GRADEBOOK_PERFORMANCE_ROUTE_V1) return null;

    enforceOfficialOrigin(request, env);
    if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    enforceWriteOrigin(request, env);

    try {
      await dependencies.authorizeRequest(request, env);
    } catch (cause) {
      const status = requestErrorStatusV1(cause, 500);
      return noStoreJsonV1(
        { transportVersion: 1, state: status >= 500 ? 'unavailable' : 'not-authorized' },
        status,
      );
    }

    let payload: unknown;
    try {
      payload = await readBoundedJson(request, 32_768);
    } catch (cause) {
      return noStoreResponseV1(null, cause instanceof HttpError ? cause.status : 400);
    }
    const version = currentPerformanceVersionV1(payload);
    if (version !== null) return executeCurrentPerformanceReadV1(version, payload, env);

    return retiredGradebookRequestV1(payload);
  };
}

export const handlePerformanceRequestV1 = createPerformanceRequestHandlerV1();
