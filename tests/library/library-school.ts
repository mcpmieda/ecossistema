import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import {
  codeFromScan,
  type ClassDetail,
  type ClassRow,
  type CopyDetail,
  type Kind,
  type OpenLoan,
  type Overview,
  type Question,
  type Reader,
  type ReaderDetail,
  type Status,
  type TitleDetail,
  type TitleRow,
} from '../../shared/library/library';
import type { LibraryContextValue } from '../../src/features/library/ui';

/*
 * An invented school behind the Biblioteca's screens: it answers what the server answers
 * (server/library, tested by itself in library.test.ts) and keeps what the screens change.
 */

export const uid = (id: number) => `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`;
export const student = (
  id: number,
  name: string,
  group: string | null,
  away: Partial<Reader> = {},
): Reader => ({
  person: { type: 'student', id: uid(id) },
  name,
  group,
  left: false,
  withoutClassIn: null,
  photo: { year: 2027, studentId: id },
  ...away,
});

type Copy = {
  id: number;
  code: string;
  titleId: number;
  status: Status;
  condition: CopyDetail['condition'];
  labelPrinted: boolean;
  /** Who has it, by the number of the person. */
  holder: number | null;
  loanId: number;
  dueOn: string | null;
};
type ClassKit = { row: ClassRow; kit: ClassDetail['kit']; students: number[] };

export const bookRow = (id: number, kind: Kind, name: string, more: Partial<TitleRow> = {}) =>
  ({
    id,
    kind,
    name,
    authors: [],
    isbn: null,
    subject: null,
    grade: null,
    cycleStart: kind === 'did' ? 2024 : null,
    cycleEnd: kind === 'did' ? 2027 : null,
    place: null,
    placeIds: [],
    copies: 1,
    available: 1,
    out: 0,
    missing: 0,
    lost: 0,
    unlabeled: 0,
    placeless: false,
    expired: false,
    coverId: null,
    ...more,
  }) satisfies TitleRow;

export const NOTHING: Overview = {
  lit: {
    titles: 0,
    copies: 0,
    available: 0,
    out: 0,
    overdue: 0,
    missing: 0,
    lost: 0,
    noPhoto: 0,
    noPlace: 0,
    noLabel: 0,
  },
  did: {
    titles: 0,
    copies: 0,
    available: 0,
    delivered: 0,
    missing: 0,
    lost: 0,
    expired: 0,
    noLabel: 0,
  },
  away: [],
};

/** A part of the Biblioteca alone, without the page around it. */
export const context: LibraryContextValue = {
  version: 0,
  changed: () => undefined,
  openCopy: () => undefined,
  openTitle: () => undefined,
  openReader: () => undefined,
  back: null,
  lists: { places: [], subjects: [], grades: [] },
  listsChanged: () => undefined,
};

type Asked = { method: string; path: string; body: unknown };
type Answer = [status: number, value: unknown];

export class LibrarySchool {
  people: Reader[] = [];
  titles: TitleRow[] = [];
  copies: Copy[] = [];
  classes: ClassKit[] = [];
  /** What the screens asked for, in order. */
  asked: Asked[] = [];
  /** What an address waits for before it answers. */
  waits: Record<string, Promise<unknown> | undefined> = {};
  /** What an address answers instead of the school; a status 0 is no network. */
  forced: Record<string, Answer | undefined> = {};
  /** What the camera sees now: the codes in sight, by space. */
  sight = '';
  private nextLoan = 100;

  book(title: TitleRow, codes: readonly string[]): void {
    this.titles.push(title);
    for (const code of codes)
      this.copies.push({
        id: this.copies.length + 1,
        code,
        titleId: title.id,
        status: 'disponivel',
        condition: 'bom',
        labelPrinted: true,
        holder: null,
        loanId: 0,
        dueOn: null,
      });
  }

  copy(code: string): Copy {
    return this.copies.find((item) => item.code === code)!;
  }

  give(code: string, person: number, loanId: number, dueOn: string | null = null): void {
    Object.assign(this.copy(code), { status: 'emprestado', holder: person, loanId, dueOn });
  }

  holderOf(code: string): string | null {
    const { holder } = this.copy(code);
    return holder === null ? null : this.person(holder).name;
  }

  person(id: number): Reader {
    return this.people.find((item) => item.person.id === uid(id))!;
  }

  /** What was sent to one address. */
  sent(path: string): unknown[] {
    return this.asked.filter((item) => item.path === path).map(({ body }) => body);
  }

  requests(): string[] {
    return this.asked.map(({ method, path }) => `${method} ${path}`);
  }

  private title(id: number): TitleRow {
    return this.titles.find((item) => item.id === id)!;
  }

  private held(person: number): Copy[] {
    return this.copies.filter((item) => item.holder === person);
  }

  private copyDetail(item: Copy): CopyDetail {
    const holder = item.holder === null ? null : this.person(item.holder);
    return {
      id: item.id,
      code: item.code,
      status: item.status,
      condition: item.condition,
      place: null,
      labelPrinted: item.labelPrinted,
      title: this.title(item.titleId),
      holder: holder && {
        loanId: item.loanId,
        person: holder.person,
        name: holder.name,
        group: holder.group,
        photo: holder.photo,
        outOn: '2027-01-10',
        dueOn: item.dueOn,
      },
      history: [],
      photos: [],
    };
  }

  titleDetail(id: number): TitleDetail {
    const copyList = this.copies
      .filter((item) => item.titleId === id)
      .map((item) => this.copyDetail(item));
    return {
      ...this.title(id),
      copies: copyList.length,
      publisher: null,
      year: null,
      volume: null,
      placeId: null,
      subjectId: null,
      copyList,
      photos: [],
    };
  }

  private readerDetail(person: Reader): ReaderDetail {
    return {
      ...person,
      open: this.held(this.idOf(person)).map((item) => {
        const title = this.title(item.titleId);
        return {
          loanId: item.loanId,
          copyId: item.id,
          code: item.code,
          status: item.status,
          title: title.name,
          kind: title.kind,
          name: person.name,
          outOn: '2027-01-10',
          dueOn: item.dueOn,
          returnedOn: null,
          condition: null,
          note: null,
          outBy: 'SECRETARIA',
          inBy: null,
        };
      }),
      history: [],
    };
  }

  private idOf = (person: Reader) => Number(person.person.id.slice(-12));

  private classDetail({ row, kit, students }: ClassKit): ClassDetail {
    return {
      grade: row.grade,
      year: row.year,
      returnOnly: row.returnOnly,
      kit,
      students: students.map((id, index) => ({
        ...this.person(id),
        number: index + 1,
        books: this.held(id)
          .filter((item) => this.title(item.titleId).kind === 'did')
          .map(({ titleId, loanId, code, status }) => ({ titleId, loanId, code, status })),
      })),
    };
  }

  private classRow(entry: ClassKit): ClassRow {
    const detail = this.classDetail(entry);
    const active = detail.students.filter((item) => !item.left);
    const out = detail.students.flatMap(({ books }) =>
      books.filter(({ status }) => status === 'emprestado'),
    );
    return {
      ...entry.row,
      expected: entry.row.returnOnly ? 0 : active.length * entry.kit.length,
      missing: entry.row.returnOnly
        ? 0
        : active.flatMap(({ books }) =>
            entry.kit.filter(({ id }) => !books.some((book) => book.titleId === id)),
          ).length,
      open: out.length,
    };
  }

  private loans(): OpenLoan[] {
    return this.copies
      .filter((item) => item.holder !== null && this.title(item.titleId).kind === 'lit')
      .map((item) => ({
        loanId: item.loanId,
        copyId: item.id,
        code: item.code,
        title: this.title(item.titleId).name,
        status: item.status,
        reader: this.person(item.holder!),
        outOn: '2027-01-10',
        dueOn: item.dueOn,
        overdue: item.status === 'emprestado' && item.dueOn !== null && item.dueOn < '2027-01-01',
      }));
  }

  private lend(
    body: { person: Reader['person']; codes: string[]; confirmed?: string[] } & object,
  ): Answer {
    const to = Number(body.person.id.slice(-12));
    const reader = this.person(to);
    const items = body.codes.map((code) =>
      this.copies.find((item) => item.code === codeFromScan(code)),
    );
    if (items.some((item) => !item)) return [404, { message: 'Nenhum livro com esse código.' }];
    const questions: Question[] = [];
    for (const item of items as Copy[]) {
      const title = this.title(item.titleId);
      if (item.holder !== null && item.holder !== to)
        questions.push({
          key: `holder:${item.loanId}`,
          title: 'Este livro ainda está com outra pessoa',
          name: this.person(item.holder).name,
          detail: `${item.code}: marcar como devolvido e entregar para o novo leitor?`,
        });
      if (
        title.kind === 'did' &&
        this.held(to).some((has) => has !== item && has.titleId === title.id)
      )
        questions.push({
          key: `same:${item.code}`,
          title: `${reader.name} já tem este livro`,
          name: null,
          detail: title.name,
        });
      const grade = this.classes.find(({ students }) => students.includes(to))?.row.grade;
      if (title.kind === 'did' && grade && title.grade !== grade)
        questions.push({
          key: `grade:${item.code}`,
          title: `${item.code} é do ${title.grade}º ano`,
          name: null,
          detail: `${reader.name} está no ${grade}º ano.`,
        });
    }
    const open = questions.filter(({ key }) => !body.confirmed?.includes(key));
    if (open.length) return [409, { message: 'Confirme antes de entregar.', questions: open }];
    return [
      200,
      {
        loans: (items as Copy[]).map((item) => {
          if (item.holder !== to) item.loanId = this.nextLoan++;
          Object.assign(item, { holder: to, status: 'emprestado' });
          if ('dueOn' in body) item.dueOn = body.dueOn as string | null;
          return { loanId: item.loanId, code: item.code, titleId: item.titleId };
        }),
      },
    ];
  }

  private answer(method: string, path: string, body: never): Answer {
    const [route = '', query = ''] = path.split('?');
    const asked = new URLSearchParams(query);
    const words = (asked.get('q') ?? '').toUpperCase().split(' ').filter(Boolean);
    const named = (text: string) => words.length > 0 && words.every((word) => text.includes(word));
    /** Of the book with a copy of the number asked for. */
    const numbered = (id: number) =>
      this.copies.some(
        (item) => item.titleId === id && String(Number(item.code.split('-')[1])) === words.join(),
      );
    const [area, second, third] = route.split('/');
    const loanIds = (body as { loanIds?: number[] } | undefined)?.loanIds;
    const open = () =>
      this.copies.filter((item) => item.holder !== null && loanIds?.includes(item.loanId));
    if (route === 'lists') return [200, { places: [], subjects: [], grades: [6, 7, 8, 9] }];
    if (route === 'overview') return [200, NOTHING];
    if (route === 'titles' && method === 'GET')
      return [200, this.titles.filter(({ kind }) => kind === asked.get('kind'))];
    if (area === 'titles' && second && method === 'GET') return [200, this.titleDetail(+second)];
    if (route === 'search') {
      const code = codeFromScan(asked.get('q') ?? '');
      const copy = this.copies.find((item) => item.code === code);
      return [
        200,
        {
          copy: copy
            ? {
                ...this.copyDetail(copy),
                title: this.title(copy.titleId).name,
                kind: this.title(copy.titleId).kind,
              }
            : null,
          titles: this.titles.filter(({ id, name }) => named(name) || numbered(id)),
          more: 0,
          people: this.people.filter(({ name }) => named(name)),
          morePeople: 0,
        },
      ];
    }
    if (route === 'people')
      return [200, { people: this.people.filter(({ name }) => named(name)), morePeople: 0 }];
    if (area === 'people') {
      const person = this.people.find((item) => item.person.id === third);
      return person ? [200, this.readerDetail(person)] : [404, {}];
    }
    if (route === 'classes') return [200, this.classes.map((entry) => this.classRow(entry))];
    if (area === 'classes') {
      const entry = this.classes.find(({ row }) => row.id === Number(second));
      return entry ? [200, this.classDetail(entry)] : [404, {}];
    }
    if (route === 'loans') return [200, this.loans()];
    if (route === 'lend') return this.lend(body);
    // As the server: only the loans still open change.
    if (route === 'loans/renew') {
      const renewed = open();
      for (const item of renewed) item.dueOn = (body as { dueOn: string }).dueOn;
      return [200, { loanIds: renewed.map((item) => item.loanId) }];
    }
    if (route === 'return') {
      const ended = open().map((item) => item.loanId);
      for (const item of open()) Object.assign(item, { holder: null, status: 'disponivel' });
      return [200, { loanIds: ended }];
    }
    if (route === 'copies/status') {
      const { copyIds, status } = body as {
        copyIds: number[];
        status: 'found' | 'perdido' | 'sumiu';
      };
      const changed = this.copies.filter(
        (item) =>
          copyIds.includes(item.id) &&
          (loanIds ? loanIds.includes(item.loanId) : true) &&
          (status === 'sumiu' ? item.holder === null : true),
      );
      for (const item of changed)
        Object.assign(
          item,
          status === 'found' ? { status: 'disponivel', holder: null } : { status },
        );
      return [200, { changed: changed.length }];
    }
    if (route === 'copies/labels') {
      const { copyIds, printed } = body as { copyIds: number[]; printed: boolean };
      for (const item of this.copies) if (copyIds.includes(item.id)) item.labelPrinted = printed;
      return [200, { ok: true }];
    }
    if (area === 'copies' && method === 'GET') {
      const item = this.copies.find(({ code }) => code === second);
      return item
        ? [200, this.copyDetail(item)]
        : [404, { message: `Nenhum livro com o código ${second}.` }];
    }
    if (area === 'reports') return [200, []];
    if (route === 'photos') return [200, { id: 900 }];
    return [404, { message: 'Não encontrado.' }];
  }

  /** Puts the school behind `fetch`, and what `sight` says in front of the camera. */
  open(): void {
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      const path = decodeURIComponent(String(url).replace('/api/library/', ''));
      const method = init?.method ?? 'GET';
      const body = (typeof init?.body === 'string' ? JSON.parse(init.body) : undefined) as never;
      this.asked.push({ method, path, body });
      const gone = init?.signal;
      await Promise.race([
        this.waits[path],
        new Promise((_, refuse) => gone?.addEventListener('abort', () => refuse(gone.reason))),
      ]);
      const [status, value] =
        this.forced[`${method} ${path}`] ?? this.forced[path] ?? this.answer(method, path, body);
      if (status === 0) throw new TypeError('Failed to fetch');
      return Response.json(value, { status });
    });
    const inSight = () => this.sight.split(' ').filter(Boolean);
    vi.stubGlobal(
      'BarcodeDetector',
      class {
        detect = async () =>
          inSight().map((code) => ({ rawValue: 'https://ecossistema.example/l/' + code }));
      },
    );
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: async () => ({
          getTracks: () => [{ stop: () => undefined }],
          getVideoTracks: () => [],
        }),
      },
    });
    HTMLMediaElement.prototype.play = async () => undefined;
    // A photo is read, reduced and turned into WebP: here, one that is already so.
    const nothing = () => undefined;
    HTMLCanvasElement.prototype.getContext = (() => ({
      drawImage: nothing,
      translate: nothing,
      scale: nothing,
      rotate: nothing,
    })) as never;
    HTMLCanvasElement.prototype.toBlob = (done) => done(new Blob(['x'], { type: 'image/webp' }));
    vi.stubGlobal('createImageBitmap', async () => ({
      width: 3,
      height: 4,
      close: () => undefined,
    }));
    URL.createObjectURL = () => 'blob:invented';
    URL.revokeObjectURL = () => undefined;
  }
}

export const press = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }));
export const choose = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('tab', { name }));
/** A line of a table, a list or a card, by what is in it. */
export const line = async (text: string | RegExp) =>
  (await screen.findAllByText(text)).map((item) => item.closest('tr, li')).find(Boolean)!;
/** The result of an action, over the page. */
export const said = () => document.querySelector('.lib-toast')?.textContent ?? null;
/** What the camera's line says. */
export const noted = () => document.querySelector('.lib-scanner__note')?.textContent ?? null;
export const question = () => screen.queryByRole('alertdialog')?.textContent ?? null;
export const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
