import { expect, it } from 'vitest';
import '../../../../src/student-portal/preview-mouse-swipe-v1';

it('leaves the mouse and text selection alone where touches cannot be built', () => {
  expect(typeof Touch).toBe('undefined');
  const target = document.body.appendChild(document.createElement('p'));
  target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0, clientX: 0 }));
  target.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, buttons: 1, clientX: 40 }));
  target.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: 40 }));
  expect(document.body.style.userSelect).toBe('');
});
