import { z } from 'zod';
import QRCode from 'qrcode';
import {
  COUNCIL_LIVE_LIMITS_V1,
  councilLiveRoomSchemaV1,
  type CouncilLiveCardV1,
  type CouncilLiveCommandV1,
  type CouncilLiveFailureV1,
  type CouncilLiveRoomV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import type { RelationalCouncilStudentV3 } from '../../../../../shared/gradebook-contracts/council/relational-council-v3';
import { connectLiveV1 } from '../../../../council-live/live-line-v1';
import { requestStudentRecordsV1 } from '../../records/use-student-records-v1';
import { FAILED_RESULTS_V3, finalGradeV3, reportMarkV3 } from '../council-marks-v3';

export type LiveResultV1 =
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

export async function commandLiveV1(command: CouncilLiveCommandV1): Promise<LiveResultV1> {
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
    const parsed = responseSchema.safeParse(await response.json().catch(() => null));
    return parsed.success ? parsed.data : { state: 'unavailable' };
  } catch {
    return { state: 'unavailable' };
  }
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

/** What the Ficha adds to a card: the student's number and the year's attendance. */
export type LiveRecordV1 = Pick<CouncilLiveCardV1, 'number' | 'presence' | 'absences'>;
const PERCENT_V1 = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** The number and attendance of each student of a class, as the Ficha reads them; empty when the
 * Ficha cannot be read (the card then goes without them). */
export async function readClassRecordsV1(
  year: number,
  classId: number,
  signal: AbortSignal,
): Promise<ReadonlyMap<number, LiveRecordV1>> {
  const records = await requestStudentRecordsV1(year, classId, signal).catch(() => null);
  if (records?.state !== 'ready') return new Map();
  return new Map(
    records.students.map((student) => {
      const frequency = student.frequency;
      const presence = frequency?.lessons
        ? PERCENT_V1.format((frequency.lessons - frequency.absences) / frequency.lessons)
        : null;
      return [
        student.id,
        { number: student.number, presence, absences: frequency?.absences ?? null },
      ];
    }),
  );
}

/** The card the phones see of a student. */
export function liveCardV1(input: {
  readonly student: RelationalCouncilStudentV3;
  readonly year: number;
  readonly classId: number;
  readonly classLabel: string;
  readonly situation: string;
  readonly record: LiveRecordV1 | undefined;
  readonly photo: string | null;
}): CouncilLiveCardV1 {
  const { student } = input;
  return {
    studentId: student.id,
    classId: input.classId,
    year: input.year,
    classLabel: input.classLabel.slice(0, 40),
    name: student.name.slice(0, 200),
    number: input.record?.number ?? null,
    situation: input.situation.slice(0, 120),
    photo: input.photo,
    components: student.components.slice(0, COUNCIL_LIVE_LIMITS_V1.components).map((component) => ({
      subject: component.subject.slice(0, 80),
      mark: reportMarkV3(finalGradeV3(component)).slice(0, 12),
      below: FAILED_RESULTS_V3.has(component.result),
    })),
    presence: input.record?.presence ?? null,
    absences: input.record?.absences ?? null,
  };
}

/** The photo the card on screen shows, made small for the phones (a JPEG of 160 px, encoded at
 * once: see AGENTS.md on `toBlob`); none while it has not arrived or when it is too heavy. */
export function screenPhotoV1(studentId: number): string | null {
  const image = document.querySelector<HTMLImageElement>(
    `.council-card[data-student-id="${studentId}"] img`,
  );
  if (!image?.complete || !image.naturalWidth) return null;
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
