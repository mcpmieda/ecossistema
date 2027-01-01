import { isInTestYearV1, openTestYearV1 } from './test-year-v1';
import './test-year-bar-v1.css';

/** Says, over any page of the test year, that it is one, and leaves it. */
export function TestYearBarV1() {
  if (!isInTestYearV1) return null;
  return (
    <aside className="test-year-bar" aria-label="Ano de teste">
      <button type="button" onClick={() => openTestYearV1(null)}>
        Sair do teste
      </button>
      <span>Ano de teste</span>
    </aside>
  );
}
