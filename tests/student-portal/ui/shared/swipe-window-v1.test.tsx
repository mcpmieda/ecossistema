// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import {
  useSwipeWindowV1,
  type SwipePlaceV1,
} from '../../../../src/features/student-portal/shared/drag-swipe-v1';

const ITEMS = [1, 2, 3, 4, 5];
const places = (list: readonly { item: number; place: SwipePlaceV1 }[]) =>
  list.map(({ item, place }) => `${item}:${place}`);

it('draws the one on screen and, once it has settled, its two neighbours', async () => {
  const { result } = renderHook(() => useSwipeWindowV1(ITEMS, 3));
  await waitFor(() => expect(places(result.current)).toEqual(['2:prev', '3:live', '4:next']));
});

it('an item called from farther away takes its side, and the neighbour it passes over waits hidden', async () => {
  const { result, rerender } = renderHook(
    ({ called }: { called: number | null }) => useSwipeWindowV1(ITEMS, 2, called),
    { initialProps: { called: null as number | null } },
  );
  await waitFor(() => expect(places(result.current)).toEqual(['1:prev', '2:live', '3:next']));

  // Three tabs ahead: it stands where the next one stood, which stays drawn but out of the way.
  rerender({ called: 5 });
  expect(places(result.current)).toEqual(['1:prev', '2:live', '3:rest', '5:next']);

  // The neighbour itself, called: nothing changes place.
  rerender({ called: 1 });
  expect(places(result.current)).toEqual(['1:prev', '2:live', '3:next']);

  // The one already on screen, called: the same as none.
  rerender({ called: 2 });
  expect(places(result.current)).toEqual(['1:prev', '2:live', '3:next']);
});
