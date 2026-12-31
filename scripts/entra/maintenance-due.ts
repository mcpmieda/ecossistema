import { readFileSync } from 'node:fs';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import type { EntraMaintenancePlan } from './maintenance-plan.ts';

/** Eight Sundays before the end, and two before Saúde says that a key is ending (45 days). */
const RENEW_BEFORE_MS = 60 * 24 * 60 * 60 * 1000;

/**
 * What the weekly run renews: the first certificate to end, once it is near; null with none. Of each
 * target it is the older of the two, the only one `rotate` accepts. A target out of that state has a
 * renewal that did not end: nothing is renewed until somebody looks.
 */
export function renewalDue(
  targets: EntraMaintenancePlan['targets'],
  now: Date,
): { target: string; slot: string } | null {
  const [next] = Object.entries(targets)
    .map(([target, { keyCredentials }]) => {
      const keys = keyCredentials
        .map((key) => ({
          target,
          slot: new RegExp(`^automatic-${target}-slot-([AB])-`, 'u').exec(
            key.displayName ?? '',
          )?.[1],
          start: Date.parse(key.startDateTime ?? ''),
          end: Date.parse(key.endDateTime ?? ''),
        }))
        .sort((left, right) => left.start - right.start);
      const [first, second] = keys;
      if (keys.length !== 2 || !first?.slot || !second?.slot || first.slot === second.slot)
        throw new Error(`The last renewal of ${target} did not end`);
      return { ...first, slot: first.slot };
    })
    .sort((left, right) => left.end - right.end);
  return next && next.end - now.getTime() <= RENEW_BEFORE_MS
    ? { target: next.target, slot: next.slot }
    : null;
}

// Reads the plan of maintenance-plan.ts from its input; answers "target slot", or nothing.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const plan = JSON.parse(readFileSync(0, 'utf8')) as EntraMaintenancePlan;
  const due = renewalDue(plan.targets, new Date());
  if (due) process.stdout.write(`${due.target} ${due.slot}\n`);
}
