import { z } from 'zod';
import { TEACHERS_ADDRESS_V1 } from '../shared/teachers/portal-v1';

const RUNTIME_ENVIRONMENTS = ['local', 'preview', 'production'] as const;
export type RuntimeEnvironment = (typeof RUNTIME_ENVIRONMENTS)[number];

export type RuntimeSecrets = {
  WEB_CREDENTIAL_A?: string;
  WEB_CREDENTIAL_B?: string;
  GRAPH_CREDENTIAL_A?: string;
  GRAPH_CREDENTIAL_B?: string;
  /** The Contas app (#1744), kept apart from the Graph Backend: only server/platform/accounts reads it. */
  CONTAS_CLIENT_ID?: string;
  CONTAS_CREDENTIAL_A?: string;
  CONTAS_CREDENTIAL_B?: string;
  PHOTO_STORAGE_SERVICE_KEY?: string;
  /** Of the robot of the teachers' portal: without it, the robot goes on by itself. */
  ANTHROPIC_API_KEY?: string;
  /** Of the robot's voice, by Google: without it, it speaks with the browser's. */
  GOOGLE_TTS_API_KEY?: string;
  /** Of the figures of the internet, by Brave: without it, nobody looks for them. */
  BRAVE_SEARCH_API_KEY?: string;
  SESSION_SECRET: string;
};

export type RuntimeEnv = Omit<
  Cloudflare.Env,
  | 'GRADEBOOK_STORAGE_PROVIDER'
  | 'GRAPH_CLIENT_ID'
  | 'OFFICIAL_ORIGIN'
  | 'PROD_DB'
  | 'COUNCIL_ROOM'
  | 'PORTAL_SERVICE'
  | 'PUBLIC_DEMO_CONTROL'
  | 'NOTAS_SYNC_SERVICE'
  | 'RUNTIME_ENVIRONMENT'
> &
  RuntimeSecrets & {
    /** Of the app the Graph client speaks for: the Graph Backend, or Contas in its module. */
    GRAPH_CLIENT_ID: string;
    OFFICIAL_ORIGIN: string;
    /** The teachers' portal at an address of its own (teachers-address-v1). */
    TEACHERS_ORIGIN?: string;
    RUNTIME_ENVIRONMENT?: RuntimeEnvironment;
    GRADEBOOK_STORAGE_PROVIDER?: 'd1' | 'postgres';
    GRADEBOOK_DATABASE?: unknown;
    PROD_DB?: unknown;
    COUNCIL_ROOM?: unknown;
    PORTAL_SERVICE?: unknown;
    PUBLIC_DEMO_CONTROL?: unknown;
    NOTAS_SYNC_SERVICE?: unknown;
    /** The OneDrive of the Secretaria, where the teachers have their folders. */
    NOTAS_SITE_ID?: string;
    /** An invented OneDrive, in the preview and in the tests. */
    TEACHERS_DRIVE?: unknown;
    /** Workers AI, which writes down what is said to the robot of the teachers' portal. */
    AI?: unknown;
    COLLECTOR_ENABLED?: 'true' | 'false';
    COLLECTOR_DB?: unknown;
    /** The account that owns every group created by the Centro (#1513), so it can delete them. */
    GROUPS_OWNER_ID?: string;
    /** The tenant's Global Administrator directory role object, for who may delete a group. */
    GLOBAL_ADMIN_ROLE_ID?: string;
    /** The site and lists of the flow "Grupos por Cargo": rules (write), state and log (read). */
    GROUP_RULES_SITE_ID?: string;
    GROUP_RULES_LIST_ID?: string;
    GROUP_STATE_LIST_ID?: string;
    GROUP_LOG_LIST_ID?: string;
  };

const PRODUCTION_ORIGIN = 'https://admin.escolaieda.com';

const envSchema = z
  .object({
    RUNTIME_ENVIRONMENT: z.enum(RUNTIME_ENVIRONMENTS).default('production'),
    TENANT_ID: z.string().uuid(),
    WEB_CLIENT_ID: z.string().uuid(),
    GRAPH_CLIENT_ID: z.string().uuid(),
    GROUP_ADMIN_ID: z.string().uuid(),
    GROUP_PROFESSOR_ID: z.string().uuid(),
    GROUP_ALUNO_ID: z.string().uuid(),
    GROUP_APOIO_ID: z.string().uuid(),
    GROUP_VISITANTE_ID: z.string().uuid(),
    OFFICIAL_ORIGIN: z.string().url(),
    TEACHERS_ORIGIN: z.literal(TEACHERS_ADDRESS_V1).optional(),
    WEB_CREDENTIAL_A: z.string().min(256).optional(),
    WEB_CREDENTIAL_B: z.string().min(256).optional(),
    GRAPH_CREDENTIAL_A: z.string().min(256).optional(),
    GRAPH_CREDENTIAL_B: z.string().min(256).optional(),
    // Of any shape: a value pasted wrong leaves Contas off, never the whole Centro down.
    CONTAS_CLIENT_ID: z.string().optional(),
    CONTAS_CREDENTIAL_A: z.string().optional(),
    CONTAS_CREDENTIAL_B: z.string().optional(),
    PHOTO_STORAGE_SERVICE_KEY: z.string().min(40).optional(),
    ANTHROPIC_API_KEY: z.string().optional(),
    GOOGLE_TTS_API_KEY: z.string().optional(),
    BRAVE_SEARCH_API_KEY: z.string().optional(),
    SESSION_SECRET: z.string().min(43),
    GRADEBOOK_STORAGE_PROVIDER: z.enum(['d1', 'postgres']).optional(),
    GRADEBOOK_DATABASE: z.unknown().optional(),
    PROD_DB: z.unknown().optional(),
    /** The Conselho ao vivo's rooms, Durable Objects of the Portal's Worker (BN-DEC-062). */
    COUNCIL_ROOM: z.unknown().optional(),
    PORTAL_SERVICE: z.unknown().optional(),
    PUBLIC_DEMO_CONTROL: z.unknown().optional(),
    NOTAS_SYNC_SERVICE: z.unknown().optional(),
    NOTAS_SITE_ID: z
      .string()
      .regex(/^[a-z0-9.-]+\.sharepoint\.com,[0-9a-f-]{36},[0-9a-f-]{36}$/u)
      .optional(),
    COLLECTOR_ENABLED: z.enum(['true', 'false']).optional(),
    COLLECTOR_DB: z.unknown().optional(),
    AI: z.unknown().optional(),
    GROUPS_OWNER_ID: z.string().uuid().optional(),
    GLOBAL_ADMIN_ROLE_ID: z.string().uuid().optional(),
    GROUP_RULES_SITE_ID: z
      .string()
      .regex(/^[a-z0-9.-]+\.sharepoint\.com,[0-9a-f-]{36},[0-9a-f-]{36}$/u)
      .optional(),
    GROUP_RULES_LIST_ID: z.string().uuid().optional(),
    GROUP_STATE_LIST_ID: z.string().uuid().optional(),
    GROUP_LOG_LIST_ID: z.string().uuid().optional(),
  })
  .superRefine((value, context) => {
    let origin: URL;
    try {
      origin = new URL(value.OFFICIAL_ORIGIN);
    } catch {
      context.addIssue({
        code: 'custom',
        path: ['OFFICIAL_ORIGIN'],
        message: 'OFFICIAL_ORIGIN is invalid.',
      });
      return;
    }

    if (origin.origin !== value.OFFICIAL_ORIGIN) {
      context.addIssue({
        code: 'custom',
        path: ['OFFICIAL_ORIGIN'],
        message: 'OFFICIAL_ORIGIN must contain only an origin.',
      });
      return;
    }

    if (value.RUNTIME_ENVIRONMENT === 'production' && origin.origin !== PRODUCTION_ORIGIN) {
      context.addIssue({
        code: 'custom',
        path: ['OFFICIAL_ORIGIN'],
        message: 'Production origin is invalid.',
      });
      return;
    }

    if (
      value.RUNTIME_ENVIRONMENT === 'local' &&
      !['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
    ) {
      context.addIssue({
        code: 'custom',
        path: ['OFFICIAL_ORIGIN'],
        message: 'Local origin is invalid.',
      });
      return;
    }

    if (
      value.RUNTIME_ENVIRONMENT === 'preview' &&
      (origin.protocol !== 'https:' ||
        !origin.hostname.endsWith('.pages.dev') ||
        origin.hostname === 'pages.dev')
    ) {
      context.addIssue({
        code: 'custom',
        path: ['OFFICIAL_ORIGIN'],
        message: 'Preview origin is invalid.',
      });
    }
  });

class RuntimeEnvironmentValidationError extends Error {
  constructor() {
    super('Runtime environment is invalid.');
    this.name = 'RuntimeEnvironmentValidationError';
  }
}

export function validateEnv(env: RuntimeEnv): RuntimeEnv {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) throw new RuntimeEnvironmentValidationError();
  return parsed.data as RuntimeEnv;
}
