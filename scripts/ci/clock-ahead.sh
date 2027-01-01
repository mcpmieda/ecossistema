#!/usr/bin/env bash
# Runs a part of the tests with the clock some days ahead, the same for Node, workerd and PostgreSQL:
#   scripts/ci/clock-ahead.sh <days> unit [vitest options] | runtime | postgres
# Only the calendar moves: timers and timeouts stay real. libfaketime does not serve, workerd hangs with it.
set -euo pipefail

days="$1" part="$2"
shift 2
export CLOCK_AHEAD_SECONDS=$((days * 86400))
clock="$(mktemp -d)/clock-ahead.so"
chmod 755 "$(dirname "$clock")"
# No _GNU_SOURCE: with it the library asks for a newer glibc than the one in the PostgreSQL image.
gcc -O2 -shared -fPIC -x c -o "$clock" - <<'C'
#include <stdlib.h>
#include <sys/syscall.h>
#include <sys/time.h>
#include <time.h>
#include <unistd.h>
static long ahead;
__attribute__((constructor)) static void start(void) {
  const char *seconds = getenv("CLOCK_AHEAD_SECONDS");
  ahead = seconds ? atol(seconds) : 0;
}
int clock_gettime(clockid_t clock, struct timespec *now) {
  int failed = syscall(SYS_clock_gettime, clock, now);
  if (!failed && (clock == CLOCK_REALTIME || clock == CLOCK_REALTIME_COARSE)) now->tv_sec += ahead;
  return failed;
}
int gettimeofday(struct timeval *restrict now, void *restrict zone) {
  struct timespec exact;
  (void)zone;
  clock_gettime(CLOCK_REALTIME, &exact);
  now->tv_sec = exact.tv_sec;
  now->tv_usec = exact.tv_nsec / 1000;
  return 0;
}
time_t time(time_t *now) {
  struct timespec exact;
  clock_gettime(CLOCK_REALTIME, &exact);
  if (now) *now = exact.tv_sec;
  return exact.tv_sec;
}
C
ahead() { LD_PRELOAD="$clock" "$@"; }

# A clock that did not move would pass everything and prove nothing.
moved() {
  local of="$1" found="$2" day
  day="$(date -u -d "+$days days" +%F)"
  echo "$of: $found"
  [[ "$found" == "$day" ]] || { echo "::error::The clock of $of is in $found, not in $day."; exit 1; }
}
moved Node "$(ahead node -p 'new Date().toISOString().slice(0, 10)')"

query() {
  local sql="$1"
  docker exec clock-ahead psql -U "$user" -d "$name" -v ON_ERROR_STOP=1 -qAtc "$sql"
}
# A new PostgreSQL for each suite, as in the pull requests: they make the same roles.
database() {
  user="$1" name="$2"
  docker rm --force clock-ahead >/dev/null 2>&1 || true
  docker run --detach --name clock-ahead --publish 127.0.0.1:5432:5432 \
    --volume "$clock:/clock-ahead.so:ro" --env LD_PRELOAD=/clock-ahead.so --env CLOCK_AHEAD_SECONDS \
    --env POSTGRES_USER="$user" --env POSTGRES_DB="$name" --env POSTGRES_HOST_AUTH_METHOD=trust \
    postgres:17.6 >/dev/null
  timeout 60 bash -c "until docker exec clock-ahead pg_isready -q -h 127.0.0.1 -U $user -d $name; do sleep 1; done"
  moved PostgreSQL "$(query "SELECT (now() AT TIME ZONE 'UTC')::date")"
}

case "$part" in
  unit) ahead npx vitest run "$@" ;;
  runtime) ahead npm run verify:build ;;
  postgres)
    trap 'docker rm --force clock-ahead >/dev/null 2>&1 || true' EXIT
    failed=0
    database portal_test_admin portal705_test
    PORTAL_TEST_DATABASE_URL=postgres://portal_test_admin@127.0.0.1:5432/portal705_test \
      ahead npm run test:student-portal-postgres || failed=1

    database gradebook_test_admin gradebook_recovery_ci
    export GRADEBOOK_RECOVERY_DATABASE_URL=postgres://gradebook_test_admin@127.0.0.1:5432/gradebook_recovery_ci
    ahead node --experimental-strip-types scripts/ci/gradebook-postgres-gate-v1.ts || failed=1
    ahead npm run gradebook:recovery-contention || failed=1
    unset GRADEBOOK_RECOVERY_DATABASE_URL

    school=attendance_ephemeral_00000000000000000000000000000000
    export ATTENDANCE_TEST_POSTGRES_URL="postgresql://attendance_ephemeral@127.0.0.1:5432/$school"
    export ATTENDANCE_TEST_POSTGRES_MARKER=00000000-0000-4000-8000-000000000001
    export ATTENDANCE_TEST_POSTGRES_DATA_DIRECTORY=/var/lib/postgresql/data
    for suite in tests/collector/pairing-admission-v2.integration.test.ts \
      tests/attendance/postgres-v2.test.ts tests/attendance/native-stack-v2.integration.test.ts; do
      database attendance_ephemeral "$school"
      query "CREATE TABLE public.attendance_test_sandbox_v1(marker uuid PRIMARY KEY);
        INSERT INTO public.attendance_test_sandbox_v1 VALUES ('$ATTENDANCE_TEST_POSTGRES_MARKER');"
      ahead npx vitest run "$suite" || failed=1
    done
    exit "$failed"
    ;;
  *) echo "Unknown part: $part" >&2 && exit 2 ;;
esac
