import { describe, expect, it } from 'vitest';
import {
  AUDIT_REASON_LABELS_V1,
  auditChangeV1,
  auditDetailRowsV1,
  auditReasonLineV1,
} from '../../../../src/features/student-portal-admin/audit/audit-reasons-v1';

describe('audit refusal reason labels (#1207)', () => {
  it('shows a neutral label for a retry, without claiming the data changed', () => {
    expect(auditReasonLineV1({ reason: 'retry-needed', step: 'create' })).toBe(
      'Nova tentativa necessária',
    );
    expect(auditDetailRowsV1({ reason: 'retry-needed', step: 'create' }, (value) => value)).toEqual(
      [
        { label: 'Motivo', value: 'Nova tentativa necessária' },
        { label: 'Como orientar', value: 'Ler o cartão novamente.' },
        { label: 'Etapa', value: 'Criação da senha' },
      ],
    );
    expect(JSON.stringify(AUDIT_REASON_LABELS_V1)).not.toContain('Dados alterados');
  });

  it('keeps the expired deadline label for a proven expiry at the birth year step', () => {
    expect(auditReasonLineV1({ reason: 'password-window-expired', step: 'pin' })).toBe(
      'Prazo para criar a senha esgotado',
    );
    expect(
      auditDetailRowsV1({ reason: 'password-window-expired', step: 'pin' }, (value) => value),
    ).toContainEqual({
      label: 'Etapa',
      value: 'Ano de nascimento',
    });
  });

  it('speaks of the birth year the Portal asks for, never of a PIN the card does not have', () => {
    expect(auditReasonLineV1({ reason: 'wrong-pin', failures: 3, blockAfter: 5 })).toBe(
      'Ano de nascimento incorreto (3 de 5)',
    );
    expect(JSON.stringify(AUDIT_REASON_LABELS_V1)).not.toContain('PIN');
  });
});

describe('what a decision was about (owner decision 24/12/2026)', () => {
  it('names the trimester, the options and what each became', () => {
    expect(auditChangeV1({ period: 'T2' })).toBe('2º trimestre');
    expect(
      auditChangeV1({ changed: [{ field: 'showFrequency', on: true }, { field: 'risk' }] }),
    ).toBe('Frequência no Portal: Ativado, Segurança do acesso');
    expect(auditChangeV1({ changed: [{ field: 'school-calendar' }] })).toBe('Calendário escolar');
    expect(auditChangeV1({ period: 'T1', inherited: true })).toBe('Voltou ao padrão: 1º trimestre');
    expect(auditDetailRowsV1({ period: 'T3' }, (value) => value)).toEqual([
      { label: 'O que mudou', value: '3º trimestre' },
    ]);
  });

  it('says nothing for an event from before it was recorded', () => {
    expect(auditChangeV1(undefined)).toBeNull();
    expect(auditChangeV1({ keepConnected: true })).toBeNull();
  });
});
