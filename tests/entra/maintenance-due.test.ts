// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';
import { renewalDue } from '../../scripts/entra/maintenance-due';
import type { EntraMaintenancePlan } from '../../scripts/entra/maintenance-plan';

type Targets = EntraMaintenancePlan['targets'];
const DAY = 86_400_000;
const NOW = new Date('2027-01-24T07:20:00.000Z');
/** A certificate of 180 days that ends in so many days, as the workflow names it. */
const key = (target: string, slot: string, endsInDays: number) => {
  const end = NOW.getTime() + endsInDays * DAY;
  const start = new Date(end - 180 * DAY).toISOString();
  return {
    displayName: `automatic-${target}-slot-${slot}-${start}`,
    startDateTime: start,
    endDateTime: new Date(end).toISOString(),
  };
};
const targets = (days: Record<string, Record<string, number>>) =>
  Object.fromEntries(
    Object.entries(days).map(([target, slots]) => [
      target,
      { keyCredentials: Object.entries(slots).map(([slot, ends]) => key(target, slot, ends)) },
    ]),
  ) as unknown as Targets;

it('renews the first certificate to end, from sixty days before', () => {
  const far = { web: { A: 61, B: 156 }, graph: { A: 108, B: 108.01 }, contas: { A: 155, B: 156 } };
  expect(renewalDue(targets(far), NOW)).toBeNull();
  expect(renewalDue(targets({ ...far, web: { A: 60, B: 156 } }), NOW)).toEqual({
    target: 'web',
    slot: 'A',
  });
  // Two near: the one that ends first, and the other in the week after.
  expect(renewalDue(targets({ web: { A: 50, B: 156 }, graph: { A: 40.01, B: 40 } }), NOW)).toEqual({
    target: 'graph',
    slot: 'B',
  });
  // One already ended is still renewed.
  expect(renewalDue(targets({ web: { A: -3, B: 90 }, graph: { A: 100, B: 120 } }), NOW)).toEqual({
    target: 'web',
    slot: 'A',
  });
});

it('renews nothing while an earlier renewal has not ended, or by a name it does not know', () => {
  const unfinished = targets({ web: { A: 50, B: 180 }, graph: { A: 100, B: 120 } });
  unfinished.web.keyCredentials.push(key('web', 'B', 30) as never);
  expect(() => renewalDue(unfinished, NOW)).toThrow('The last renewal of web did not end');
  expect(() => renewalDue(targets({ web: { A: 50 } }), NOW)).toThrow('web');
  const named = targets({ web: { A: 50, B: 120 } });
  named.web.keyCredentials[0]!.displayName = 'made by hand';
  expect(() => renewalDue(named, NOW)).toThrow('web');
});

it('answers the workflow with the target and the slot, or with nothing', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'maintenance-due-'));
  const answer = (days: Record<string, Record<string, number>>) => {
    const plan = path.join(folder, 'plan.json');
    // Counted from today, as the script does.
    const shift = (Date.now() - NOW.getTime()) / DAY;
    const today = Object.fromEntries(
      Object.entries(days).map(([target, slots]) => [
        target,
        Object.fromEntries(Object.entries(slots).map(([slot, ends]) => [slot, ends + shift])),
      ]),
    );
    writeFileSync(plan, JSON.stringify({ targets: targets(today) }));
    const run = spawnSync(
      process.execPath,
      ['--experimental-strip-types', 'scripts/entra/maintenance-due.ts', plan],
      { encoding: 'utf8' },
    );
    return [run.status, run.stdout];
  };
  try {
    expect(answer({ web: { A: 20, B: 156 }, graph: { A: 108, B: 109 } })).toEqual([0, 'web A\n']);
    expect(answer({ web: { A: 90, B: 156 }, graph: { A: 108, B: 109 } })).toEqual([0, '']);
    expect(answer({ web: { A: 20 } })).toEqual([1, '']);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
