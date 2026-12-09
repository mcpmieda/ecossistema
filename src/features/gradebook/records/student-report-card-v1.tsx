import './student-report-card-v1.css';
import { memo, type CSSProperties } from 'react';
import { Megaphone } from 'lucide-react';
import { SCHOOL_NAME_V1 } from '../../../shared/brand/school-name-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import {
  FAILED_RESULTS_V3,
  finalGradeV3,
  reportMarkV3,
  reportNumberV3,
  type CouncilComponentV3,
  type CouncilGradeV3,
} from '../council/council-marks-v3';
import type { StudentSheetV1 } from './use-student-records-v1';

/** How the report cards are drawn: in colour or for a black and white printer, the terms shown
 * (the next term's first marks hidden while the one before is handed out) and the texts written
 * once for all of them. */
export type ReportCardOptionsV1 = {
  readonly mono: boolean;
  /** The last term shown: 1, 2 or all three. */
  readonly upTo: 1 | 2 | 3;
  readonly notice: string;
  readonly footer: string;
  /** dd/mm/aaaa; empty: today. */
  readonly printedOn: string;
};

const TERMS_V1 = ['I trimestre', 'II trimestre', 'III trimestre'] as const;
const DATE_V1 = new Intl.DateTimeFormat('pt-BR');
const PERCENT_V1 = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });
/** "ED. FÍSICA" as the column says it: "Ed. Física". */
const subjectLabelV1 = (subject: string) =>
  subject
    .toLocaleLowerCase('pt-BR')
    .replace(
      /(^|[\s.])(\p{L})/gu,
      (_, before: string, letter: string) => before + letter.toLocaleUpperCase('pt-BR'),
    );

/** Of the components with a mark in the term, the share at or above its minimum; null without
 * any mark. */
function termShareV1(components: readonly CouncilComponentV3[], term: number) {
  const marked = components.filter(
    (component) => component.terms[term]!.level !== 'not-classified',
  );
  if (!marked.length) return null;
  return (
    marked.filter((component) => component.terms[term]!.level === 'at-or-above').length /
    marked.length
  );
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

/** A mark in its cell: its colour says whether it reaches the minimum. */
function Mark({
  grade,
  shown,
  failed,
}: Readonly<{ grade: CouncilGradeV3; shown: boolean; failed: true | undefined }>) {
  const text = shown ? reportMarkV3(grade) : '';
  return <td data-failed={failed}>{text ? <span data-level={grade.level}>{text}</span> : null}</td>;
}
/** The column of a component not passed, or with its recovery still to come, is tinted. */
const failedV1 = (component: CouncilComponentV3) =>
  FAILED_RESULTS_V3.has(component.result) || undefined;

/** A term's ring: the share of its components at or above the minimum, the rest in red. */
function Ring({ label, share }: Readonly<{ label: string; share: number | null }>) {
  return (
    <figure
      className="report-ring"
      data-empty={share === null || undefined}
      style={{ '--share': share ?? 0 } as CSSProperties}
    >
      <figcaption>{label}</figcaption>
      <span>{PERCENT_V1.format(share ?? 0)}</span>
    </figure>
  );
}

/** One student's report card, a quarter of an A4 page: the same on screen and on paper. Every
 * measure follows the card's width. */
export const StudentReportCardV1 = memo(function StudentReportCardV1({
  sheet,
  options,
}: Readonly<{ sheet: StudentSheetV1; options: ReportCardOptionsV1 }>) {
  const { student, classGroup, year, regime } = sheet;
  const { components, profile } = student;
  const { upTo } = options;
  const minimumMilli = regime.reduce((sum, term) => sum + term.minimumMilli, 0);
  // Once the last term has marks the row gives the year's result; until then, what is missing.
  const final =
    upTo === 3 && components.some((component) => component.terms[2]!.valueMilli !== null);
  const birth = profile?.birthDate?.split('-').reverse().join('/');
  const parents = profile?.filiation.filter(Boolean) ?? [];
  return (
    <div className="report-page" data-mono={options.mono || undefined}>
      <article className="report-card" aria-label={`Boletim de ${student.name}`}>
        <header className="report-card__school">
          <strong>{SCHOOL_NAME_V1.toLocaleUpperCase('pt-BR')}</strong>
          <span aria-hidden="true">✪ ✪ ✪ ✪ ✪</span>
        </header>
        <div className="report-card__student">
          <strong>{student.name}</strong>
          <span>{classGroup.label}</span>
        </div>

        <div className="report-card__body">
          <div className="report-card__left">
            <div className="report-card__who">
              <LinkedStudentPhotoAvatarV1
                decorative
                size="lg"
                loading="eager"
                className="report-card__photo"
                fallbackTone={student.id % 6}
                subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
              />
              <dl>
                <div>
                  <dt>Nascimento</dt>
                  <dd>{birth ?? '–'}</dd>
                </div>
                <div>
                  <dt>Responsáveis</dt>
                  {parents.length ? (
                    parents.map((parent) => <dd key={parent}>{parent}</dd>)
                  ) : (
                    <dd>–</dd>
                  )}
                </div>
              </dl>
            </div>
            <div className="report-card__rings">
              {TERMS_V1.map((label, term) => (
                <Ring
                  key={label}
                  label={label}
                  share={term < upTo ? termShareV1(components, term) : null}
                />
              ))}
            </div>
            <p className="report-card__situation">{student.situation}</p>
          </div>

          <div className="report-card__right">
            <table className="report-table">
              <thead>
                <tr>
                  <th scope="col" colSpan={2} className="report-table__title">
                    Aproveitamento escolar {year}
                  </th>
                  {components.map((component) => (
                    <th
                      key={component.offerId}
                      scope="col"
                      className="report-table__subject"
                      data-failed={failedV1(component)}
                    >
                      <span>{subjectLabelV1(component.subject)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              {TERMS_V1.map((label, term) => (
                <tbody key={label}>
                  <tr>
                    <th scope="rowgroup" rowSpan={2}>
                      {label}
                    </th>
                    <th scope="row">Nota</th>
                    {components.map((component) => (
                      <Mark
                        key={component.offerId}
                        grade={component.terms[term]!}
                        shown={term < upTo}
                        failed={failedV1(component)}
                      />
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">REC</th>
                    {components.map((component) => (
                      <Mark
                        key={component.offerId}
                        grade={component.termRecoveries[term]!}
                        shown={term < upTo}
                        failed={failedV1(component)}
                      />
                    ))}
                  </tr>
                </tbody>
              ))}
              <tfoot>
                <tr data-kind={final ? 'final' : 'needed'}>
                  <th scope="row" colSpan={2}>
                    {final ? 'Nota final' : 'Nota necessária'}
                  </th>
                  {components.map((component) => {
                    if (final)
                      return (
                        <Mark
                          key={component.offerId}
                          grade={finalGradeV3(component)}
                          shown
                          failed={failedV1(component)}
                        />
                      );
                    const needed = neededV1(component, minimumMilli, upTo);
                    return (
                      <td key={component.offerId} data-failed={failedV1(component)}>
                        {needed === null ? '' : reportNumberV3(needed)}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
            <p className="report-card__footer">
              {options.footer ? (
                <span>
                  <Megaphone aria-hidden="true" />
                  {options.footer}
                </span>
              ) : (
                <span />
              )}
              <span>Nº {String(student.number).padStart(2, '0')}</span>
            </p>
            {options.notice ? <p className="report-card__notice">✪ {options.notice}</p> : null}
          </div>
          <p className="report-card__printed">
            Documento impresso em {options.printedOn || DATE_V1.format(new Date())}
          </p>
        </div>
      </article>
    </div>
  );
});
