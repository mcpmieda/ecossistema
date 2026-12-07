import { describe, expect, it } from 'vitest';
import { qrPathV1 } from '../../src/features/gradebook/council/live/council-live-client-v1';

describe('Conselho ao vivo: the coordinator', () => {
  it('draws the room link as a QR with its quiet margin', () => {
    const { size, path } = qrPathV1('https://admin.escolaieda.com/conselho#ABC234');
    // Version 3 or 4 for a link this long, with four modules of margin on each side.
    expect([29 + 8, 33 + 8]).toContain(size);
    expect(path.startsWith('M')).toBe(true);
    expect(path).not.toMatch(/M[0-3] /u);
  });
});
