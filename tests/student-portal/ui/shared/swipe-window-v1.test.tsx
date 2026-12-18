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

it('the one a tap has just left stays beside the one chosen, and nothing new is drawn until it is let go', async () => {
  const { result, rerender } = renderHook(
    ({ active, kept }: { active: number; kept: number | null }) =>
      useSwipeWindowV1(ITEMS, active, kept),
    { initialProps: { active: 2, kept: null as number | null } },
  );
  await waitFor(() => expect(places(result.current)).toEqual(['1:prev', '2:live', '3:next']));

  // Three tabs ahead: the one left stands beside it, the ones around it stay drawn out of the way.
  rerender({ active: 5, kept: 2 });
  expect(places(result.current)).toEqual(['1:rest', '2:prev', '3:rest', '5:live']);
  // However long it slides, the new neighbour waits.
  await new Promise((resolve) => setTimeout(resolve, 30));
  expect(places(result.current)).toEqual(['1:rest', '2:prev', '3:rest', '5:live']);

  // Let go: the window moves to the one on screen.
  rerender({ active: 5, kept: null });
  await waitFor(() => expect(places(result.current)).toEqual(['4:prev', '5:live']));

  // The neighbour left behind: it simply is the neighbour.
  rerender({ active: 4, kept: 5 });
  expect(places(result.current)).toEqual(['4:live', '5:next']);
});
