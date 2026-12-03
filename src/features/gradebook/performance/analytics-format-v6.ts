import {
  PT_BR_UP_TO_1_DECIMAL_V1 as formatter,
  PT_BR_UP_TO_3_DECIMALS_V1 as gradeFormatter,
} from '../../../../shared/locale-format-v1';

export const analyticsNumberV6 = (value: number | null) =>
  value === null ? '—' : formatter.format(value);
export const analyticsPercentV6 = (value: number | null) =>
  value === null ? '—' : `${formatter.format(value)}%`;
export const analyticsDeltaV6 = (value: number | null) => {
  if (value === null) {
    return '—';
  }
  // ASCII '-' like the Intl negatives below; the PDF font (Helvetica) has no U+2212.
  if (value !== 0 && Math.abs(value) < 0.05) {
    return `${value > 0 ? '+' : '-'}<0,1 p.p.`;
  }
  return `${value > 0 ? '+' : ''}${formatter.format(value)} p.p.`;
};
export const analyticsGradeV6 = (value: number | null) =>
  value === null ? '—' : gradeFormatter.format(value / 1000);
export const analyticsPeriodV6 = (period: 1 | 2 | 3 | 'annual') =>
  period === 'annual' ? 'Ano completo' : `${period}º trimestre`;
/** A component is highlighted when its class mean is under the school minimum. */
export const analyticsMeanBelowV6 = (mean: number | null, minimumPercent: number) =>
  mean !== null && mean < minimumPercent;
