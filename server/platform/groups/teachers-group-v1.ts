import { healthDeadlineV1 } from '../../../shared/health-io-v1';
import type { RuntimeEnv } from '../../env';
import { createSharedReadCacheV1 } from '../../http/shared-flight-v1';
import { graphGroupsPortV1 } from './groups-graph-v1';

export type TeacherAccountV1 = {
  id: string;
  name: string;
  email: string | null;
  /** Whether the account is on, when Microsoft says it. */
  enabled?: boolean;
};

/** How long the group is waited for, and how long what it answered, or its silence, is kept. */
const GROUP_WAIT_MS = 3_000;
const GROUP_KEPT_MS = 5 * 60_000;
const GROUP_AWAY_MS = 10_000;
// Joined for a little longer than a read lasts: who waits with it takes its answer, not another wait.
const groupReads = createSharedReadCacheV1<TeacherAccountV1[] | null>(GROUP_WAIT_MS + 500);

/**
 * The PROFESSORES group of Microsoft 365, kept for some minutes. Null when it cannot be read (no
 * group configured, Entra away or slow): unknown, never taken for an empty group.
 */
export async function teachersGroupV1(env: RuntimeEnv): Promise<TeacherAccountV1[] | null> {
  const group = env.GROUP_PROFESSOR_ID;
  if (!group) return null;
  return groupReads.read(
    group,
    Date.now(),
    async () => {
      const read = () => graphGroupsPortV1(env).members(group);
      return (await healthDeadlineV1(read, GROUP_WAIT_MS))
        .filter((member) => member.name)
        .map(({ id, name, email, enabled }) => ({
          id: id.toLowerCase(),
          name: name!,
          email,
          ...(enabled !== null && { enabled }),
        }))
        .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR'));
    },
    (outcome) => {
      if ('value' in outcome) return { value: outcome.value, until: Date.now() + GROUP_KEPT_MS };
      const error = (outcome.error as Error).name;
      console.warn(JSON.stringify({ event: 'teachers_group_unavailable', error }));
      return { value: null, until: Date.now() + GROUP_AWAY_MS };
    },
  );
}
