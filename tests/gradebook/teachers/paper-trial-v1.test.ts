// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import {
  paperTrialSchemaV1,
  tryReaderV1,
} from '../../../server/gradebook/application/teachers/paper-trial-v1';
import type { PortalPersonV1 } from '../../../server/gradebook/application/teachers/portal-v1';
import {
  classGridsV1,
  syncAccountsV1,
  syncSmecelTeachersV1,
  writeOffersV1,
} from '../../../server/gradebook/application/teachers/sync-teachers-v1';
import type { EarV1 } from '../../../server/gradebook/application/teachers/voice-v1';
import { lockResetWriterV1 } from '../../../server/student-portal/integration/year-reset/writer-v1';
import {
  gradebookDatabaseV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedGridV1,
  seedSchoolYearV1,
} from '../../support/school-database-v1';

const YEAR = Number(schoolDayV1(-1).slice(0, 4));
const HELENA = { id: '22222222-2222-4222-8222-000000000001', name: 'Helena Duarte', email: null };
const teacher: PortalPersonV1 = { oid: HELENA.id, name: HELENA.name, admin: false };
const office: PortalPersonV1 = {
  oid: '11111111-1111-4111-8111-111111111111',
  name: 'Secretaria Inventada',
  admin: true,
  as: HELENA.id,
};
const TRIAL = {
  photo: 'AAAA',
  prices: [0.1, 0.5],
  reader: {
    by: 'cloudflare',
    model: '@cf/escola/leitor',
    input: { messages: [{ content: [{ image_url: { url: '{{foto}}' } }] }] },
  },
};

let school: PGlite;
const run = vi.fn<EarV1['run']>();
const attempt = (person: PortalPersonV1) =>
  tryReaderV1(
    gradebookDatabaseV1(school),
    { ai: { run }, apiKey: undefined },
    person,
    paperTrialSchemaV1.parse(TRIAL),
  );
const used = async () =>
  (await school.query('SELECT oid,custo_micros::int AS cost FROM gradebook.assistente_uso')).rows;

beforeEach(async () => {
  school = await schoolDatabaseV1();
  await seedSchoolYearV1(school, YEAR, schoolDayV1(-30));
  await seedGridV1(school, YEAR, [
    ['LÍNGUA PORTUGUESA', { sourceId: '101', name: 'HELENA DUARTE' }],
  ]);
  await gradebookDatabaseV1(school).transaction(async (tx) => {
    await lockResetWriterV1(tx, YEAR);
    await syncAccountsV1(tx, [HELENA]);
    await syncSmecelTeachersV1(tx, await classGridsV1(tx, YEAR));
    await writeOffersV1(tx, YEAR);
  });
  await school.exec(`UPDATE gradebook.ano_letivo SET notas_no_site=true;
    UPDATE gradebook.professor_conta SET acesso=true;
    UPDATE gradebook.painel_professores SET portal_aberto=true,assistente=true`);
  run.mockReset().mockResolvedValue({ usage: { prompt_tokens: 1000, completion_tokens: 100 } });
});

describe('who reads a photo of a list, compared', () => {
  it('is asked only by the administration, with the photo in its place, and paid in the month', async () => {
    await expect(attempt(teacher)).rejects.toThrow();
    expect(run).not.toHaveBeenCalled();
    expect(await attempt(office)).toMatchObject({ state: 'read', cost: 150 });
    expect(run).toHaveBeenCalledWith('@cf/escola/leitor', {
      messages: [{ content: [{ image_url: { url: 'data:image/jpeg;base64,AAAA' } }] }],
    });
    expect(await used()).toEqual([{ oid: office.oid, cost: 150 }]);
  });
  it('says why it could not, and is only of the models of the school', async () => {
    run.mockRejectedValue(new Error('sem vaga'));
    expect(await attempt(office)).toMatchObject({ state: 'away', why: 'Error: sem vaga' });
    expect(await used()).toEqual([]);
    const other = { ...TRIAL, reader: { ...TRIAL.reader, model: 'outra/empresa' } };
    expect(paperTrialSchemaV1.safeParse(other).success).toBe(false);
  });
});
