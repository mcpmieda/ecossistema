import { validateEnv, type RuntimeEnv } from '../../../server/env';
import { envAtV1 } from '../../../server/http/teachers-address-v1';
import { servePhotoRuntimeV1 } from '../../../server/student-photos/http/runtime-v1';
import { runtimePhotoCodecV1 } from '../../../server/student-photos/runtime-codec-v1';

export const onRequest: PagesFunction<RuntimeEnv> = async ({ request, env }) => {
  try {
    return await servePhotoRuntimeV1(
      request,
      envAtV1(validateEnv(env), request),
      runtimePhotoCodecV1,
    );
  } catch (error) {
    console.error(
      JSON.stringify({
        message: 'student_photos_runtime_failed',
        error: error instanceof Error ? error.message.slice(0, 200) : 'unknown',
      }),
    );
    return Response.json(
      { state: 'unavailable' },
      {
        status: 503,
        headers: {
          'Cache-Control': 'private, no-store',
          Vary: 'Cookie',
          'X-Content-Type-Options': 'nosniff',
          'Cross-Origin-Resource-Policy': 'same-origin',
        },
      },
    );
  }
};
