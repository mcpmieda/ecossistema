import { z } from 'zod';
import QRCode from 'qrcode';
import {
  COUNCIL_LIVE_LIMITS_V1,
  councilLiveRoomSchemaV1,
  councilLiveSummarySchemaV1,
  type CouncilLiveCardV1,
  type CouncilLiveCommandV1,
  type CouncilLiveFailureV1,
  type CouncilLiveIncidentV1,
  type CouncilLiveRoomV1,
  type CouncilLiveSummaryV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import type { StudentIncidentV1 } from '../../../../../shared/gradebook-contracts/records/student-records-v1';
import type { RelationalCouncilStudentV3 } from '../../../../../shared/gradebook-contracts/council/relational-council-v3';
import { connectLiveV1 } from '../../../../council-live/live-line-v1';
import { readSheetsV1, requestStudentIncidentsV1 } from '../../records/student-records-read-v1';
import type { PerformanceResponseV2 } from '../../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { requestRelationalPerformanceV2 } from '../../performance/relational-performance-client-v2';
import { meetsAnnualMinimumMilliV1 } from '../../../../gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1';
import {
  FAILED_RESULTS_V3,
  finalGradeV3,
  reportMarkV3,
  reportNumberV3,
  type CouncilComponentV3,
} from '../council-marks-v3';

type LiveResultV1 =
  | { readonly state: 'ready'; readonly room: CouncilLiveRoomV1 }
  | { readonly state: CouncilLiveFailureV1 };

const responseSchema = z.union([
  z.object({ state: z.literal('ready'), room: councilLiveRoomSchemaV1 }),
  z.object({
    state: z.enum([
      'invalid-request',
      'not-found',
      'not-authorized',
      'full',
      'ended',
      'unavailable',
    ]),
  }),
]);
const messageSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('room'), room: councilLiveRoomSchemaV1 }),
  z.object({ type: z.literal('ended') }),
]);

async function askRoomV1<T>(command: CouncilLiveCommandV1, schema: z.ZodType<T>) {
  try {
    const response = await fetch('/api/gradebook/council-live', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(command),
      // A request that hangs gives up: the screen says the room did not answer.
      signal: AbortSignal.timeout(10_000),
    });
    const parsed = schema.safeParse(await response.json().catch(() => null));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export const commandLiveV1 = async (command: CouncilLiveCommandV1): Promise<LiveResultV1> =>
  (await askRoomV1(command, responseSchema)) ?? { state: 'unavailable' };

const summarySchema = z.object({
  state: z.literal('ready'),
  summary: councilLiveSummarySchemaV1,
});
/** What the meeting just ended came to; asked once more when there is no answer, null after it. */
export async function readSummaryV1(code: string): Promise<CouncilLiveSummaryV1 | null> {
  const command = { operation: 'summary', code } as const;
  const answer =
    (await askRoomV1(command, summarySchema)) ?? (await askRoomV1(command, summarySchema));
  return answer?.summary ?? null;
}

/** The coordinator's live line on the room (see `connectLiveV1`). */
export function followRoomV1(
  code: string,
  on: {
    readonly room: (room: CouncilLiveRoomV1) => void;
    readonly ended: () => void;
    readonly connected: (connected: boolean) => void;
    readonly poll: () => Promise<boolean>;
  },
) {
  return connectLiveV1(`/api/gradebook/council-live/socket?code=${code}`, {
    connected: on.connected,
    poll: on.poll,
    message: (data) => {
      const message = messageSchema.safeParse(data);
      if (!message.success) return;
      if (message.data.type === 'ended') on.ended();
      else on.room(message.data.room);
    },
  });
}

/** The link the room's QR opens. */
export const roomLinkV1 = (code: string) => `${location.origin}/conselho#${code}`;

/** The QR of a link as one SVG path of its dark modules, with the margin the readers need. */
export function qrPathV1(link: string): { size: number; path: string } {
  const modules = QRCode.create(link, { errorCorrectionLevel: 'M' }).modules;
  const quiet = 4;
  let path = '';
  for (let row = 0; row < modules.size; row++)
    for (let column = 0; column < modules.size; column++)
      if (modules.get(row, column)) path += `M${column + quiet} ${row + quiet}h1v1h-1z`;
  return { size: modules.size + quiet * 2, path };
}

/** What the Ficha adds to a card: the student's number, the year's attendance and the disciplinary
 * records. */
export type LiveRecordV1 = Pick<
  CouncilLiveCardV1,
  'number' | 'presence' | 'attendance' | 'incidents'
>;
const PERCENT_V1 = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** The disciplinary records as the room takes them: "SUSPENSÃO" as "Suspensão", and the account
 * without the signs it refuses. */
const incidentsOfV1 = (incidents: readonly StudentIncidentV1[]): CouncilLiveIncidentV1[] =>
  incidents.map((item) => ({
    kind: (item.kind.charAt(0) + item.kind.slice(1).toLocaleLowerCase('pt-BR')).slice(0, 80),
    date: item.date,
    days: item.days,
    text: item.description.replace(/[\0<>]/gu, ' ').trim() || null,
  }));
/** The number, the attendance and the disciplinary records of each student of a class, as the Ficha
 * reads them (its sheets in their turn, and kept for it); empty when the Ficha cannot be read (the
 * card then goes without them). The records are a reading of their own: without them the rest
 * still goes. */
export async function readClassRecordsV1(
  year: number,
  classId: number,
): Promise<ReadonlyMap<number, LiveRecordV1>> {
  const [records, incidents] = await Promise.all([
    readSheetsV1(year, classId).catch(() => null),
    requestStudentIncidentsV1(year, classId).catch(() => null),
  ]);
  if (records?.state !== 'ready') return new Map();
  return new Map(
    records.students.map((student) => {
      const frequency = student.frequency;
      const presence = frequency?.lessons
        ? PERCENT_V1.format((frequency.lessons - frequency.absences) / frequency.lessons)
        : null;
      return [
        student.id,
        {
          number: student.number,
          presence,
          attendance: frequency?.days ?? null,
          // Not known (no link in the Conciliação) is "—" on the card, not none.
          incidents:
            incidents && !incidents.unknown.has(student.id)
              ? incidentsOfV1(incidents.byStudent.get(student.id) ?? [])
              : null,
        },
      ];
    }),
  );
}

type TermsReadV1 = NonNullable<
  Extract<PerformanceResponseV2, { operation: 'student-detail' }>['trajectory'][number]['detail']
>;
type TermReadV1 = TermsReadV1[number];
/** A trimester as the Desempenho reads it, each assessment marked when it is below the year's
 * minimum in proportion to its maximum (`low`; absent without a value or a maximum). */
type TermDetailV1 = Omit<TermReadV1, 'instruments'> & {
  readonly instruments: readonly (TermReadV1['instruments'][number] & { readonly low?: boolean })[];
};
type TermDetailsV1 = readonly [TermDetailV1, TermDetailV1, TermDetailV1];
/** Each component's three trimesters in full (the Desempenho's reading of one student), by offer;
 * empty when it cannot be read (the phones then show the final marks only). */
export async function readStudentDetailV1(
  year: number,
  classId: number,
  studentId: number,
): Promise<ReadonlyMap<number, TermDetailsV1>> {
  const response = await requestRelationalPerformanceV2({
    transportVersion: 2,
    year,
    classId,
    period: 'annual',
    mode: 'regular',
    operation: 'student-detail',
    studentId,
    detail: true,
  }).catch(() => null);
  if (response?.state !== 'ready' || response.operation !== 'student-detail') return new Map();
  const minimum = response.context.minimumApprovalMilli;
  const term = (read: TermReadV1): TermDetailV1 => ({
    ...read,
    instruments: read.instruments.map((item) =>
      item.valueMilli === null || item.maximumMilli === null
        ? item
        : {
            ...item,
            low: !meetsAnnualMinimumMilliV1(item.valueMilli, item.maximumMilli, minimum),
          },
    ),
  });
  return new Map(
    response.trajectory.flatMap((value) =>
      value.detail
        ? [[value.offerId, [term(value.detail[0]), term(value.detail[1]), term(value.detail[2])]]]
        : [],
    ),
  );
}

/** A trimester's recovery as the report card writes it; none where it does not apply. */
function recoveryOfV1(grade: CouncilComponentV3['termRecoveries'][number]) {
  if (grade.state === 'not-applicable') return null;
  if (grade.state === 'recovery-pending') return 'Pendente';
  return reportMarkV3(grade) || null;
}
/** An assessment's name as the room takes it: no `<` or `>`, cut with "…" past 40 characters. */
function itemLabelV1(text: string) {
  const plain = text
    .replace(/[\0<>]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
  if (plain.length <= 40) return plain || 'Avaliação';
  const cut = plain.slice(0, 39);
  const space = cut.lastIndexOf(' ');
  return `${(space > 20 ? cut.slice(0, space) : cut).trimEnd()}…`;
}
function itemValueV1(item: TermDetailsV1[number]['instruments'][number]) {
  if (item.notDone) return 'Não fez';
  return item.valueMilli === null ? null : reportNumberV3(item.valueMilli);
}
/** Said of a mark only when some assessment was not done. */
const partialOfV1 = (grade: CouncilComponentV3['annual']) =>
  grade.state === 'partial' ? { partial: true as const } : {};
/** The three trimesters of a component, with the assessments of each. */
function termsOfV1(component: CouncilComponentV3, detail: TermDetailsV1 | undefined) {
  if (!detail) return undefined;
  return detail.map((term, index) => {
    const grade = component.terms[index]!;
    return {
      mark: reportMarkV3(grade) || null,
      max: reportNumberV3(term.regular.maximumMilli),
      rec: recoveryOfV1(component.termRecoveries[index]!),
      low: grade.level === 'below',
      ...partialOfV1(grade),
      // As the Desempenho shows them: the parallel test only where it applies.
      items: term.instruments
        .filter((item) => item.slot !== 3 || term.showParallel === true)
        .slice(0, 16)
        .map((item) => ({
          label: itemLabelV1(item.label),
          max: item.maximumMilli === null ? null : reportNumberV3(item.maximumMilli),
          value: itemValueV1(item),
          ...(item.low === undefined ? {} : { low: item.low }),
        })),
    };
  });
}
/** What the room takes in one command; the photo has its own limit inside it. */
const CARD_BYTES_V1 = 80_000;

/** The card the phones see of a student. */
export function liveCardV1(input: {
  readonly student: RelationalCouncilStudentV3;
  readonly year: number;
  readonly classId: number;
  readonly classLabel: string;
  readonly situation: string;
  readonly notice?: string;
  readonly record: LiveRecordV1 | undefined;
  readonly photo: string | null;
  readonly detail?: ReadonlyMap<number, TermDetailsV1>;
  /** The cards behind it on the pile, as the Centro draws them. */
  readonly pile?: CouncilLiveCardV1['pile'];
}): CouncilLiveCardV1 {
  const { student } = input;
  const card: CouncilLiveCardV1 = {
    studentId: student.id,
    classId: input.classId,
    year: input.year,
    classLabel: input.classLabel.slice(0, 40),
    name: student.name.slice(0, 200),
    number: input.record?.number ?? null,
    situation: input.situation.slice(0, 120),
    notice: input.notice,
    photo: input.photo,
    components: student.components.slice(0, COUNCIL_LIVE_LIMITS_V1.components).map((component) => ({
      subject: component.subject.slice(0, 80),
      mark: reportMarkV3(finalGradeV3(component)).slice(0, 12),
      below: FAILED_RESULTS_V3.has(component.result),
      ...partialOfV1(finalGradeV3(component)),
      terms: termsOfV1(component, input.detail?.get(component.offerId)),
    })),
    presence: input.record?.presence ?? null,
    attendance: input.record?.attendance ?? null,
    incidents: input.record?.incidents ?? null,
    pile: input.pile,
  };
  // A card too heavy for the room goes without the assessments (the trimesters stay); still too
  // heavy, without the accounts of the disciplinary records (what and when each was stays).
  if (JSON.stringify(card).length <= CARD_BYTES_V1) return card;
  const lighter: CouncilLiveCardV1 = {
    ...card,
    components: card.components.map((component) => ({
      ...component,
      terms: component.terms?.map((term) => ({ ...term, items: null })),
    })),
  };
  if (JSON.stringify(lighter).length <= CARD_BYTES_V1) return lighter;
  return {
    ...lighter,
    incidents: lighter.incidents?.map((item) => ({ ...item, text: null })) ?? null,
  };
}

/** The student's photo as the Conselho shows it, made small for the phones (a JPEG of 160 px,
 * encoded at once: see docs/INTERFACES.md on `toBlob`); none while it has not arrived or when it is too
 * heavy. The queue shows every student's photo, so it is usually there before the card is. */
export function screenPhotoV1(studentId: number): string | null {
  const image = [
    ...document.querySelectorAll<HTMLImageElement>(
      `.council-page [data-student-id="${studentId}"] img`,
    ),
  ].find((item) => item.complete && item.naturalWidth > 0);
  if (!image) return null;
  const side = 160;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const context = canvas.getContext('2d');
  if (!context) return null;
  // The middle square of the photo, as the avatar shows it.
  const crop = Math.min(image.naturalWidth, image.naturalHeight);
  context.drawImage(
    image,
    (image.naturalWidth - crop) / 2,
    (image.naturalHeight - crop) / 2,
    crop,
    crop,
    0,
    0,
    side,
    side,
  );
  try {
    const data = canvas.toDataURL('image/jpeg', 0.72);
    return data.startsWith('data:image/jpeg;base64,') && data.length <= COUNCIL_LIVE_LIMITS_V1.photo
      ? data
      : null;
  } catch {
    return null;
  }
}
