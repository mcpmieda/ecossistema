import { renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  useSwipeWindowV1,
  useTabFollowV1,
} from '../../../../src/features/student-portal/shared/drag-swipe-v1';

afterEach(() => document.body.replaceChildren());

function tabsV1() {
  const list = document.body.appendChild(document.createElement('div'));
  list.className = 'bar';
  const tabs = [0, 1].map((index) => {
    const tab = list.appendChild(document.createElement('div'));
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(index === 0));
    const indicator = tab.appendChild(document.createElement('span'));
    indicator.className = 'tabs__indicator';
    return tab;
  });
  return { tabs, indicator: tabs[0]!.querySelector<HTMLElement>('.tabs__indicator')! };
}

it('hides the highlight left on the tab given up, so the bar never shows two', () => {
  const { tabs, indicator } = tabsV1();
  const follow = renderHook(() => useTabFollowV1('.bar [role="tab"]')).result.current;
  follow.move(0.5);
  follow.release(1, 200);
  tabs[0]!.setAttribute('aria-selected', 'false');
  tabs[1]!.setAttribute('aria-selected', 'true');
  follow.clear();
  expect(indicator.style.visibility).toBe('hidden');
});

it('puts the highlight back in place when the drag springs back', () => {
  const { indicator } = tabsV1();
  const follow = renderHook(() => useTabFollowV1('.bar [role="tab"]')).result.current;
  follow.move(0.5);
  follow.release(0, 200);
  follow.clear();
  expect(indicator.getAttribute('style')).toBeNull();
});

it('keeps the neighbours of the item shown mounted beside it', () => {
  const items = ['T1', 'T2', 'T3', 'T4'] as const;
  const view = renderHook(({ active }) => useSwipeWindowV1(items, active), {
    initialProps: { active: 'T2' as (typeof items)[number] },
  });
  const places = () => view.result.current.map(({ item, place }) => `${item}:${place}`);
  expect(places()).toEqual(['T1:prev', 'T2:live', 'T3:next']);
  view.rerender({ active: 'T3' });
  expect(places()).toEqual(['T2:prev', 'T3:live', 'T4:next']);
});
