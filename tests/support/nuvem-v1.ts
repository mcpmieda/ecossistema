import type {
  CloudFolderV1,
  CloudItemV1,
  CloudOutcomeV1,
  CloudRequestV1,
  CloudTrailV1,
} from '../../shared/teachers/cloud-v1';
import { LESSON_KEY_V1 } from '../../shared/teachers/lesson-sheet-v1';
import type * as CloudServer from '../../src/teachers/cloud/cloud-server';

/*
 * An invented Nuvem, in memory, in the place of the page's own requests:
 * `vi.mock('…/cloud-server', async (original) => (await import('…/nuvem-v1')).NUVEM.instead(original))`.
 */
type Thing = { id: string; name: string; parent: string; body: Blob | null; version: number };
const TOP_ID = 'top';
function nuvemV1() {
  const things = new Map<string, Thing>();
  /** What was asked of it, one after the other. */
  const asked: string[] = [];
  const now = { isAway: false };
  const inside = (parent: string) => [...things.values()].filter((one) => one.parent === parent);
  const idOf = ({ ids }: CloudTrailV1) => ids.at(-1) ?? TOP_ID;
  const itemOf = ({ id, name, body, version }: Thing): CloudItemV1 => ({
    id,
    name,
    kind: body ? 'file' : 'folder',
    children: null,
    size: body?.size ?? 0,
    changedAt: '',
    changedBy: null,
    version: String(version),
    web: null,
    program: null,
    canChange: true,
  });
  const add = (parent: string, name: string, body: Blob | null = null) => {
    const id = `n${things.size + 1}`;
    things.set(id, { id, name, parent, body, version: 1 });
    return id;
  };
  const instead = async (original: () => Promise<typeof CloudServer>) => {
    const real = await original();
    const { CloudError } = real;
    const answering = () => {
      if (now.isAway) throw new CloudError('away');
    };
    const thingAt = (trail: CloudTrailV1) => {
      const thing = things.get(idOf(trail));
      if (!thing) throw new CloudError('gone');
      return thing;
    };
    const done = (thing: Thing): CloudOutcomeV1 => ({ done: true, item: itemOf(thing) });
    return {
      ...real,
      readFolder: async (trail: CloudTrailV1): Promise<CloudFolderV1> => {
        answering();
        const items = inside(idOf(trail)).map(itemOf);
        return {
          state: 'folder',
          name: '',
          way: [],
          isCut: false,
          isReadOnly: false,
          web: null,
          items,
        };
      },
      change: async (request: CloudRequestV1): Promise<readonly CloudOutcomeV1[]> => {
        answering();
        asked.push(request.operation);
        switch (request.operation) {
          case 'folder':
            return [done(things.get(add(idOf(request.into), request.name))!)];
          case 'rename': {
            const thing = thingAt(request.at);
            const isTaken = [...things.values()].some(
              (one) => one !== thing && one.parent === thing.parent && one.name === request.name,
            );
            if (isTaken) return [{ done: false, reason: 'taken' }];
            const key = [...things.values()].find(
              (one) => one.parent === thing.parent && one.name === LESSON_KEY_V1 + thing.name,
            );
            // The answers of a test get its name too. Nothing is written in them, and the version is another one.
            if (key)
              Object.assign(key, { name: LESSON_KEY_V1 + request.name, version: key.version + 1 });
            return [done(Object.assign(thing, { name: request.name, version: thing.version + 1 }))];
          }
          case 'move':
            return request.items.map((one) =>
              done(Object.assign(thingAt(one), { parent: idOf(request.into) })),
            );
          case 'drop': {
            const gone = request.items.map((one) =>
              done(Object.assign(thingAt(one), { parent: 'bin' })),
            );
            real.tellDrops(request, gone);
            return gone;
          }
          default:
            throw new CloudError('off');
        }
      },
      sendFile: async (into: CloudTrailV1, { name, body }: { name: string; body: Blob }) => {
        answering();
        asked.push('send');
        const taken = new Set(inside(idOf(into)).map((one) => one.name));
        let free = name;
        for (let more = 1; taken.has(free); more += 1)
          free = name.replace(/(\.\w+)$/u, ` ${more}$1`);
        return itemOf(things.get(add(idOf(into), free, body))!);
      },
      readContent: async (at: CloudTrailV1) => {
        answering();
        return thingAt(at).body!.arrayBuffer();
      },
      writeOver: async (at: CloudTrailV1, version: string, body: Blob) => {
        answering();
        const thing = thingAt(at);
        if (thing.parent === 'bin') throw new CloudError('gone');
        if (String(thing.version) !== version) throw new CloudError('changed');
        asked.push(`write ${thing.name}`);
        return itemOf(Object.assign(thing, { body, version: thing.version + 1 }));
      },
    };
  };
  /** Everything there is in it, by its way: "ATIVIDADES 2027/I TRIMESTRE/Prova.docx". */
  const all = (parent = TOP_ID, before = ''): string[] =>
    inside(parent).flatMap(({ id, name, body }) =>
      body ? [before + name] : all(id, `${before}${name}/`),
    );
  return {
    now,
    asked,
    add,
    things,
    all,
    instead,
    clear: () => {
      things.clear();
      asked.length = 0;
      now.isAway = false;
    },
  };
}
export const NUVEM = nuvemV1();
