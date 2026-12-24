import { act } from '@testing-library/react';
import {
  studentPortalHref,
  type StudentPortalSection,
} from '../../../src/platform/student-portal-module';

/** Opens an area of the Painel do Aluno by its address, as the menu of the Centro does. */
export function openPanelAreaV1(area: StudentPortalSection) {
  window.history.replaceState(null, '', '/' + studentPortalHref(area));
  act(() => void window.dispatchEvent(new HashChangeEvent('hashchange')));
}
