import type { EffectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import { singleSettingV1 } from './settings-values-v1';
export const RISK_LABELS_V1 = {
  persistentSeconds: 'Permanecer conectado',
  shortSeconds: 'Acesso sem permanecer conectado',
  challengeAfter: 'Pedir verificação após',
  blockAfter: 'Bloquear após',
  blockSeconds: 'Tempo de bloqueio',
  failureWindowSeconds: 'Contar tentativas feitas nos últimos',
  challengeTtlSeconds: 'Tempo para criar a senha',
} as const;
/** The security limits as they are typed. */
export type RiskDraftV1 = Record<keyof typeof RISK_LABELS_V1, string>;
export const riskDraftV1 = (risk: EffectiveSettingsV1['value']['risk']) =>
  Object.fromEntries(
    Object.entries(risk).map(([key, number]) => [key, String(number)]),
  ) as RiskDraftV1;
export function parseRiskDraftV1(draft: RiskDraftV1) {
  return singleSettingV1(
    'risk',
    Object.fromEntries(
      Object.keys(RISK_LABELS_V1).map((key) => {
        const value = draft[key as keyof RiskDraftV1];
        if (!/^\d+$/u.test(value))
          throw new Error('Use números inteiros nos limites de sessão e acesso.');
        return [key, Number(value)];
      }),
    ),
  );
}
