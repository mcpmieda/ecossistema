import { describe, expect, it } from 'vitest';
import { actionSchemaV1 } from '../../../server/gradebook/application/teachers/assistant-tools-v1';

describe('a new activity as Claude reads it', () => {
  const read = (action: object) => actionSchemaV1.parse({ do: 'activity', ...action });
  it('has only what was said', () => {
    expect(read({ name: 'Maquete', max: 3.5, from: '2027-03-12' })).toEqual({
      do: 'activity',
      classes: [],
      when: '',
      name: 'Maquete',
      ideas: [],
      max: 3.5,
      from: '2027-03-12',
      to: '',
    });
  });
  it('has no day that is none', () => {
    for (const from of ['2027-02-30', 'sexta', '12/03/2027', null, 12])
      expect(read({ name: 'Maquete', from })).toMatchObject({ name: 'Maquete', from: '', to: '' });
  });
});
