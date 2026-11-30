import { afterAll, expect, it } from 'vitest';
import { groupsStoreV1, type GroupsStorePortV1 } from '../server/platform/groups/groups-store-v1';
import { testEnv } from './fixtures';

// Audit BUG-013: the rules lock runs on the store's real pool (2 connections, lock_timeout 5 s and
// statement_timeout 3 s per connection). No table is needed: only the advisory lock is exercised.
const target = new URL(process.env.PORTAL_TEST_DATABASE_URL ?? 'http://missing.invalid');
if (
  target.protocol !== 'postgres:' ||
  target.hostname !== '127.0.0.1' ||
  target.pathname !== '/portal705_test' ||
  target.search ||
  target.hash
)
  throw new Error('Groups lock tests require disposable local PostgreSQL.');

const stores: GroupsStorePortV1[] = [];
function requestStore(): GroupsStorePortV1 {
  const store = groupsStoreV1({ ...testEnv, PROD_DB: { connectionString: target.toString() } });
  if (!store) throw new Error('groups store missing');
  stores.push(store);
  return store;
}
afterAll(() => Promise.all(stores.map((store) => store.close())));

it('a second rule save waits past the 5 s lock_timeout of the connection for the first one', async () => {
  let holding!: () => void;
  const held = new Promise<void>((resolve) => (holding = resolve));
  let firstEnded = 0;
  const first = requestStore().serializeRuleSaves(async () => {
    holding();
    await new Promise((resolve) => setTimeout(resolve, 7000));
    firstEnded = performance.now();
    return 'first';
  });
  await held;
  const asked = performance.now();
  let secondRan = 0;
  const second = await requestStore().serializeRuleSaves(async () => {
    secondRan = performance.now();
    return 'second';
  });
  expect(second).toBe('second');
  await expect(first).resolves.toBe('first');
  expect(secondRan).toBeGreaterThanOrEqual(firstEnded);
  expect(secondRan - asked).toBeGreaterThan(5500);
}, 20_000);
