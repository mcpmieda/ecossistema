// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const workflow = readFileSync('.github/workflows/validate-pull-request.yml', 'utf8');

/** Direct `needs` of each job, read from the two-space job keys under `jobs:`. */
function jobNeeds(): Map<string, string[]> {
  const jobs = new Map<string, string[]>();
  let current: string | null = null;
  for (const line of workflow.slice(workflow.indexOf('\njobs:\n')).split('\n')) {
    const job = /^ {2}([a-z0-9-]+):$/u.exec(line)?.[1];
    if (job) {
      current = job;
      jobs.set(job, []);
    }
    const needs = /^ {4}needs: \[?([^\]]+)\]?$/u.exec(line)?.[1];
    if (needs && current) jobs.set(current, needs.split(/,\s*/u));
  }
  return jobs;
}

describe('pull request validation gate', () => {
  it('fails the final gate unless every other job ran and passed', () => {
    const jobs = jobNeeds();
    const reached = new Set<string>();
    const visit = (name: string) => {
      for (const need of jobs.get(name) ?? []) {
        if (reached.has(need)) continue;
        reached.add(need);
        visit(need);
      }
    };
    visit('gate');
    expect([...reached].sort()).toEqual([...jobs.keys()].filter((name) => name !== 'gate').sort());
    expect(workflow).toContain('if [ "$result" != "success" ]; then');
  });

  it('validates the browser routes of the Pages artifact it uploads', () => {
    expect(workflow).toContain('production-inputs/dist/_routes.json');
    expect(workflow).toContain('/frequency-collector/*');
  });
});
