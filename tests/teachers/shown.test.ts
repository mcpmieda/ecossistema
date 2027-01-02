import { describe, expect, it } from 'vitest';
import { actionSchemaV1 } from '../../server/gradebook/application/teachers/assistant-tools-v1';
import { ABOUT_SHOW_V1, SHOW_V1 } from '../../server/gradebook/application/teachers/show-tool-v1';
import { growsV1 } from '../../shared/teachers/grows-v1';
import {
  DRAWS_V1,
  FLOWS_V1,
  isChangeV1,
  LOOKS_V1,
  readShowV1,
  TONES_V1,
  withShowV1,
} from '../../shared/teachers/shown-v1';
import { z } from 'zod';

const PAGE = {
  title: 'O 8A cansou, e "a" chaveta } não fecha nada',
  tone: 'red',
  data: { a: { of: 'sum', classes: ['8A'], when: '1', top: 3 }, b: { by: 'terms', of: 'share' } },
  page: [
    { wide: 2, look: 'solid', draw: 'number', of: 'a.1.v', title: 'De {a.1}' },
    { text: 'Linha um.\nLinha dois, com \\ e "aspas".', size: 3 },
    { flow: 'side', has: [{ title: 'Um' }, { title: 'Dois', has: [{ text: 'dentro' }] }] },
    { flow: 'steps', has: [{ title: 'Primeiro' }, { title: 'Segundo' }] },
    { text: '12 {a.1} "true" [1, 2]', has: [{ text: '7 de 9, e null' }] },
    { text: 'E agora?', ways: ['Isto', 'Aquilo'], many: true },
  ],
};

describe('a page that Claude wrote', () => {
  it('has what is in its form, and the rest of it stays', () => {
    const { page, data, tone, begins } = readShowV1({
      title: 'Uma página',
      tone: 'magenta',
      data: {
        a: { of: 'sum', top: 3 },
        b: { of: 'idade' },
        c: { of: 'sum', where: [{ of: 'below', is: 'quase', value: 1 }] },
        '<b>': { of: 'sum' },
      },
      page: [
        { draw: 'bars', of: 'a', size: 9, wide: 2, look: 'vidro' },
        { draw: 'holograma' },
        'uma frase solta',
        { text: 'x'.repeat(2000) },
        { title: 'Fica', has: [null, { title: 'Dentro' }] },
      ],
    });
    expect([tone, begins]).toEqual(['blue', 'title']);
    // Without the condition it would be of everybody.
    expect(Object.keys(data)).toEqual(['a']);
    expect(page.map(({ title, draw }) => title || draw)).toEqual(['bars', 'Fica']);
    expect(page[0]).toMatchObject({ of: ['a'], size: 2, wide: 2, look: null });
    expect(page[1]!.has.map(({ title }) => title)).toEqual(['Dentro']);
  });

  it.each([null, 'uma página', 7, [], { page: 'nenhuma' }, { page: { title: 'só uma' } }])(
    'never fails, whatever comes: %j',
    (value) => {
      expect(readShowV1(value).page.length).toBeLessThan(2);
    },
  );

  it('holds so many boxes, and so deep', () => {
    let deep: object = { title: 'fundo' };
    for (let at = 0; at < 9; at += 1) deep = { title: String(at), has: [deep] };
    const { page } = readShowV1({
      page: [deep, ...Array.from({ length: 90 }, () => ({ text: 'a' }))],
    });
    expect(JSON.stringify(page)).not.toContain('fundo');
    expect(page.length).toBeLessThan(61);
  });

  it('changes in its place: one for another, one after, one out', () => {
    const shown = readShowV1({
      title: 'Antes',
      page: [{ title: 'um' }, { title: 'dois' }, { title: 'três' }],
    });
    const change = readShowV1({
      page: [
        { n: 2, title: 'outro' },
        { after: 1, title: 'novo' },
        { after: 0, title: 'zero' },
        { title: 'fim' },
      ],
      drop: [3],
    });
    expect([isChangeV1(shown), isChangeV1(change)]).toEqual([false, true]);
    const now = withShowV1(shown, change);
    expect(now.title).toBe('Antes');
    expect(now.page.map(({ title }) => title)).toEqual(['zero', 'um', 'novo', 'outro', 'fim']);
  });

  it('only grows while it is written: what is there already never changes', () => {
    const json = JSON.stringify(PAGE);
    const whole = readShowV1(PAGE).page;
    let most = 0;
    for (let at = 1; at <= json.length; at += 1) {
      const grown = growsV1(json.slice(0, at));
      if (!grown) continue;
      const { page } = readShowV1(grown);
      expect(page.length).toBeGreaterThanOrEqual(most);
      most = page.length;
      for (const [index, box] of page.entries()) {
        const { has, ...own } = box;
        const { has: all, ...its } = whole[index]!;
        expect(own).toEqual(its);
        expect(has).toEqual(
          all
            .slice(0, has.length)
            .map((one, place) => (has[place]!.has.length < one.has.length ? has[place] : one)),
        );
      }
    }
    expect(most).toBe(PAGE.page.length);
    expect(readShowV1(growsV1(json))).toEqual(readShowV1(PAGE));
  });

  it('does not show the first of some steps alone', () => {
    const json = JSON.stringify(PAGE);
    const until = json.slice(0, json.indexOf('Segundo'));
    expect(readShowV1(growsV1(until)).page).toHaveLength(3);
  });
});

describe('the tool of it', () => {
  it('takes what Claude wrote as the page reads it', () => {
    const { data } = SHOW_V1.safeParse({ ...PAGE, do: 'show' });
    expect(data).toEqual({ do: 'show', ...readShowV1(PAGE) });
    expect(SHOW_V1.safeParse({ do: 'show' }).success).toBe(true);
  });
  it('is remembered by what the page was called', () => {
    const did = { do: 'show', ...readShowV1(PAGE), data: {}, page: [] };
    expect(actionSchemaV1.parse(did)).toEqual(did);
  });
  it('has an example in its form, with nothing left out', () => {
    const example = JSON.parse(/^- Exemplo.*?: (\{.*\})$/mu.exec(ABOUT_SHOW_V1)![1]!) as object;
    const { page, data } = readShowV1(example);
    expect([page.length, Object.keys(data)]).toEqual([3, ['u']]);
  });
  it('says every drawing, way, look and colour there is', () => {
    for (const name of [...DRAWS_V1, ...FLOWS_V1, ...LOOKS_V1, ...TONES_V1])
      expect(ABOUT_SHOW_V1).toMatch(new RegExp(`\\b${name}\\b`, 'u'));
    const { properties } = z.toJSONSchema(SHOW_V1, { io: 'input' });
    expect(Object.keys(properties ?? {})).toEqual([
      'do',
      'title',
      'tone',
      'begins',
      'data',
      'page',
      'drop',
    ]);
  });
});
