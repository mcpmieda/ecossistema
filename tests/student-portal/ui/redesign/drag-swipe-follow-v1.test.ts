import { renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { useTabFollowV1 } from '../../../../src/features/student-portal/shared/drag-swipe-v1';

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
  follow.release(1);
  tabs[0]!.setAttribute('aria-selected', 'false');
  tabs[1]!.setAttribute('aria-selected', 'true');
  follow.clear();
  expect(indicator.style.visibility).toBe('hidden');
});

it('puts the highlight back in place when the drag springs back', () => {
  const { indicator } = tabsV1();
  const follow = renderHook(() => useTabFollowV1('.bar [role="tab"]')).result.current;
  follow.move(0.5);
  follow.release(0);
  follow.clear();
  expect(indicator.getAttribute('style')).toBeNull();
});
