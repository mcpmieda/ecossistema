// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  FRONTEND_DIAGNOSTIC_ROUTE_V1,
  inspectFrontendDiagnosticSubmissionV1,
} from '../../shared/frontend-diagnostic-v1';

const valid = { version: 1, category: 'read' } as const;

describe('frontend diagnostic contract V1', () => {
  it('fixes one shared route', () => {
    expect(FRONTEND_DIAGNOSTIC_ROUTE_V1).toBe('/api/observability/frontend-diagnostic');
  });

  it('accepts only the version and the category', () => {
    expect(inspectFrontendDiagnosticSubmissionV1(valid)).toBe(true);
  });

  it.each([
    ['studentName', 'ALUNO SINTETICO'],
    ['studentId', '123'],
    ['className', 'TURMA SINTETICA'],
    ['grade', 10000],
    ['birthDate', '2000-01-01'],
    ['token', 'SYNTHETIC_SECRET_MARKER'],
    ['url', 'https://example.invalid/private?q=sensitive'],
    ['stack', 'Error: SYNTHETIC_STACK_MARKER'],
    ['message', 'SYNTHETIC_RAW_ERROR_MARKER'],
    ['requestBody', { private: 'SYNTHETIC_BODY_MARKER' }],
    ['formDraft', 'SYNTHETIC_DRAFT_MARKER'],
    ['recordedAt', '2026-09-20T00:00:00.000Z'],
    ['area', 'student-portal'],
    ['release', '2026.09.20-136979be'],
    ['correlationId', '11111111-1111-4111-8111-111111111111'],
  ])('rejects forbidden or server-owned field %s', (field, value) => {
    expect(inspectFrontendDiagnosticSubmissionV1({ ...valid, [field]: value })).toBe(false);
  });

  it('rejects an unknown category or version', () => {
    expect(inspectFrontendDiagnosticSubmissionV1({ ...valid, category: 'raw-error' })).toBe(false);
    expect(inspectFrontendDiagnosticSubmissionV1({ ...valid, version: 2 })).toBe(false);
  });
});
