import { z } from 'zod';

export const PUBLIC_DEMO_ADMIN_PATH_V1 = '/api/platform/public-demo';
export const PUBLIC_DEMO_URL_V1 = 'https://portal-aluno-demo-publica.adminn-40c.workers.dev/';
export const publicDemoStateSchemaV1 = z
  .object({ enabled: z.boolean(), revision: z.number().int().nonnegative() })
  .strict();
export const publicDemoChangeSchemaV1 = z
  .object({ enabled: z.boolean(), expectedRevision: z.number().int().nonnegative() })
  .strict();
export type PublicDemoStateV1 = z.infer<typeof publicDemoStateSchemaV1>;
export const publicDemoAuthoritySchemaV1 = z
  .object({
    actorId: z.uuid(),
    tenantId: z.uuid(),
    requestId: z.uuid(),
    authenticatedAt: z.iso.datetime({ offset: true }),
    capability: z.enum(['platform.settings.read', 'platform.settings.write']),
  })
  .strict();
export type PublicDemoAuthorityV1 = z.infer<typeof publicDemoAuthoritySchemaV1>;
/**
 * Every response of the demo (Worker) and its local `vite preview`. The style-src hashes are React
 * Aria's injected <style>, checked by tests/frontend-security/react-aria-style-csp.test.ts.
 */
export const PUBLIC_DEMO_SECURITY_HEADERS_V1 = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self' 'sha256-38RhXrc7EdReTKsOm23ZPOCUgniTUUcjky8QOOrQx6o=' 'sha256-gYiS/BvZvRcK27JIXTuwhZ3hs2+VJ1X+2gUlE+farlg='; img-src 'self' data:; font-src 'self'; connect-src 'none'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
} as const;
export type PublicDemoControlBindingV1 = {
  getState(authority: PublicDemoAuthorityV1): Promise<PublicDemoStateV1>;
  setEnabled(
    authority: PublicDemoAuthorityV1,
    change: z.infer<typeof publicDemoChangeSchemaV1>,
  ): Promise<{ ok: boolean; state: PublicDemoStateV1 }>;
};
