import './student-report-card-v1.css';
import { memo, useMemo, useSyncExternalStore } from 'react';
import { Gavel } from 'lucide-react';
import QRCode from 'qrcode';
import { SCHOOL_NAME_V1 } from '../../../shared/brand/school-name-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import { qrLayerPathsV1 } from '../../student-portal-admin/credentials/qr-shapes-v1';
import {
  finalGradeV3,
  reportMarkV3,
  reportNumberV3,
  type CouncilComponentV3,
  type CouncilGradeV3,
} from '../council/council-marks-v3';
import { AWAITING_COUNCIL_V2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { knownSealsV1, subscribeSealsV1, type StudentSheetV1 } from './student-records-read-v1';
import type { ReportCardNoticeSizeV1 } from '../../../../shared/gradebook-contracts/records/report-card-notice-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';

/** How the report cards are drawn: in colour or for a black and white printer, the terms shown
 * (the next term's first marks hidden while the one before is handed out) and the texts written
 * once for all of them. */
export type ReportCardOptionsV1 = {
  readonly mono: boolean;
  /** The last term shown: 1, 2 or all three. */
  readonly upTo: 1 | 2 | 3;
  /** The notices and information, in a box under the table, and their letter size. */
  readonly notice: string;
  readonly noticeSize: ReportCardNoticeSizeV1;
  /** dd/mm/aaaa; empty: today. */
  readonly printedOn: string;
};

const TERMS_V1 = ['I trimestre', 'II trimestre', 'III trimestre'] as const;
const DATE_V1 = new Intl.DateTimeFormat('pt-BR', { timeZone: SCHOOL_TIME_ZONE_V1 });
/** On screen the card carries a QR that opens nothing: the student's own goes only to paper. */
const SAMPLE_QR_V1 = 'Boletim escolar: exemplo de QR, sem acesso ao Portal do Aluno.';
/** "ED. FÍSICA" as the column says it: "Ed. Física". */
const subjectLabelV1 = (subject: string) =>
  subject
    .toLocaleLowerCase('pt-BR')
    .replace(
      /(^|[\s.])(\p{L})/gu,
      (_, before: string, letter: string) => before + letter.toLocaleUpperCase('pt-BR'),
    );

/** The situation's colour: green straight through, yellow in recovery or passed through it or
 * the Conselho, red for any failure; any other (em curso, a transfer) keeps the column's blue. */
const MID_V1 = new Set(['em recuperação', 'aprovado pela recuperação', 'aprovado pelo conselho']);
function toneV1(situation: string) {
  const text = situation.toLocaleLowerCase('pt-BR');
  if (text.startsWith('reprovado')) return 'bad';
  if (MID_V1.has(text)) return 'mid';
  if (text.startsWith('aprovado')) return 'good';
  return undefined;
}

/** What is still needed to reach the year's minimum: the minimum less the year's total as the
 * Banco adds it (the terms hidden left out); nothing once it is reached. */
function neededV1(component: CouncilComponentV3, minimumMilli: number, upTo: number) {
  const total = component.annual.valueMilli;
  if (total === null) return null;
  const hidden = component.terms
    .slice(upTo)
    .reduce((sum, grade) => sum + (grade.valueMilli ?? 0), 0);
  return Math.max(0, minimumMilli - (total - hidden));
}

/** A mark in its chip, blue at or above the minimum and red below it; a dot on its corner, as in the
 * Desempenho, when some assessment was not done, and the Conselho's gavel after a total it raised. */
function Mark({
  grade,
  shown,
  council,
}: Readonly<{ grade: CouncilGradeV3; shown: boolean; council?: boolean }>) {
  const text = shown ? reportMarkV3(grade) : '';
  const partial = grade.state === 'partial';
  return (
    <td>
      {text ? (
        <span data-level={grade.level} data-partial={partial || undefined}>
          {text}
          {council ? <Gavel aria-hidden="true" /> : null}
          {council ? <span className="sr-only"> (após o Conselho)</span> : null}
          {partial ? <span className="sr-only"> (parcial)</span> : null}
        </span>
      ) : null}
    </td>
  );
}

function qrDrawingV1(value: string) {
  const matrix = QRCode.create(value, { errorCorrectionLevel: 'M' }).modules;
  return { size: matrix.size + 2, layers: qrLayerPathsV1(matrix, 1) };
}
/** The screen's QR is the same on every card: drawn once. */
let sampleQrV1: ReturnType<typeof qrDrawingV1> | undefined;
function sampleQrDrawingV1() {
  sampleQrV1 ??= qrDrawingV1(SAMPLE_QR_V1);
  return sampleQrV1;
}

/** The QR drawn as vectors, sharp at any size on paper. */
function ReportQrV1({ value }: Readonly<{ value: string }>) {
  const { size, layers } = useMemo(
    () => (value === SAMPLE_QR_V1 ? sampleQrDrawingV1() : qrDrawingV1(value)),
    [value],
  );
  return (
    <svg className="report-card__qr" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {layers.map((layer) => (
        <path key={layer.path} d={layer.path} data-dark={layer.dark || undefined} />
      ))}
    </svg>
  );
}

/** The selos brilhantes under the class. With none, the Portal's own "0 selos Brilhante", dimmed and
 * its star hollow. While the count is read, and for who the Portal has no count for, its line is
 * there unseen, so every card keeps the name in the same place and nothing moves when it comes.
 * Each pill reads its own count: one that comes draws the pill alone, not the card nor the page. */
function ReportSealsV1({ studentId }: Readonly<{ studentId: number }>) {
  const seals = useSyncExternalStore(subscribeSealsV1, () => knownSealsV1().get(studentId));
  const none = seals === undefined;
  return (
    <small
      className="report-card__seals"
      data-none={none || undefined}
      data-empty={seals === 0 || undefined}
      aria-hidden={none}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.6l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.3l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z" />
      </svg>
      {/* As the Portal writes it: "Brilhante" is the name of the seal's level. */}
      {seals === 1 ? '1 selo Brilhante' : `${seals ?? 0} selos Brilhante`}
    </small>
  );
}

/** One student's report card, a quarter of an A4 page: the same on screen and on paper. Every
 * measure follows the card's width. `qr` is the student's Portal login, given only to paper. */
export const StudentReportCardV1 = memo(function StudentReportCardV1({
  sheet,
  options,
  qr,
}: Readonly<{
  sheet: StudentSheetV1;
  options: ReportCardOptionsV1;
  qr?: string | null;
}>) {
  const { student, classGroup, year, regime } = sheet;
  const { components } = student;
  const { upTo } = options;
  // The family reads here what the Portal tells it: in recovery until the Conselho decides.
  const situation =
    student.situation === AWAITING_COUNCIL_V2 ? 'EM RECUPERAÇÃO' : student.situation;
  const minimumMilli = regime.reduce((sum, term) => sum + term.minimumMilli, 0);
  // Once the last term has marks the row gives the year's result; until then, what is missing.
  const final =
    upTo === 3 && components.some((component) => component.terms[2]!.valueMilli !== null);
  // The totals the Conselho raised by approving the student: the final grade of their components,
  // under the total the marks left.
  const raised = new Map(student.councilTotals?.map((item) => [item.offerId, item.valueMilli]));
  const finalGrade = (component: CouncilComponentV3): CouncilGradeV3 => {
    const valueMilli = raised.get(component.offerId);
    return valueMilli === undefined
      ? finalGradeV3(component)
      : { valueMilli, state: 'complete', level: 'at-or-above' };
  };
  return (
    <div className="report-page" data-mono={options.mono || undefined}>
      <article className="report-card" aria-label={`Boletim de ${student.name}`}>
        <header className="report-card__band">
          <span className="report-card__crest" aria-hidden="true" />
          <strong>{SCHOOL_NAME_V1.toLocaleUpperCase('pt-BR')}</strong>
          <span className="report-card__title">
            <b>BOLETIM</b>
            <small>ANO LETIVO {year}</small>
          </span>
        </header>

        <div className="report-card__id">
          <div className="report-card__who">
            <LinkedStudentPhotoAvatarV1
              decorative
              size="lg"
              loading="eager"
              className="report-card__photo"
              fallbackTone={student.id % 6}
              subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
            />
            <div className="report-card__name">
              <strong data-long={student.name.length > 32 || undefined}>{student.name}</strong>
              <span>{classGroup.label}</span>
              <ReportSealsV1 studentId={student.id} />
            </div>
          </div>
          {qr === null ? (
            <span className="report-card__qr" />
          ) : (
            <ReportQrV1 value={qr ?? SAMPLE_QR_V1} />
          )}
          <p className="report-card__situation" data-tone={toneV1(situation)}>
            <small>Situação</small>
            <strong>{situation}</strong>
          </p>
        </div>

        <div className="report-card__main">
          <div className="report-card__table">
            <table className="report-table">
              <thead>
                <tr>
                  <td />
                  {components.map((component) => (
                    <th key={component.offerId} scope="col">
                      <span>{subjectLabelV1(component.subject)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              {TERMS_V1.map((label, term) => (
                <tbody key={label}>
                  <tr>
                    <th scope="row">{label}</th>
                    {components.map((component) => (
                      <Mark
                        key={component.offerId}
                        grade={component.terms[term]!}
                        shown={term < upTo}
                      />
                    ))}
                  </tr>
                  <tr className="report-table__recovery">
                    <th scope="row">Recuperação</th>
                    {components.map((component) => (
                      <Mark
                        key={component.offerId}
                        grade={component.termRecoveries[term]!}
                        shown={term < upTo}
                      />
                    ))}
                  </tr>
                </tbody>
              ))}
              <tfoot>
                {final && raised.size ? (
                  <tr>
                    <th scope="row">Total</th>
                    {components.map((component) => (
                      <Mark key={component.offerId} grade={finalGradeV3(component)} shown />
                    ))}
                  </tr>
                ) : null}
                <tr>
                  <th scope="row">{final ? 'Nota final' : 'Nota necessária'}</th>
                  {components.map((component) => {
                    if (final)
                      return (
                        <Mark
                          key={component.offerId}
                          grade={finalGrade(component)}
                          council={raised.has(component.offerId)}
                          shown
                        />
                      );
                    const needed = neededV1(component, minimumMilli, upTo);
                    return (
                      <td key={component.offerId}>
                        {needed === null ? null : (
                          <span data-level="needed">{reportNumberV3(needed)}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
          </div>
          {options.notice ? (
            <div className="report-card__message" data-size={options.noticeSize}>
              <p>{options.notice}</p>
            </div>
          ) : null}
        </div>

        <p className="report-card__printed">
          Impresso em {options.printedOn || DATE_V1.format(new Date())}
        </p>
        <span className="report-card__number">{String(student.number).padStart(2, '0')}</span>
      </article>
    </div>
  );
});
