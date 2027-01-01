import { useState } from 'react';
import { isInTestYearV1, openTestYearV1 } from './test-year-v1';
import './test-year-bar-v1.css';

/** Says, over any page of the test year, that it is one. Pressed, it shows the way out. */
export function TestYearBarV1() {
  const [isOpen, setIsOpen] = useState(false);
  if (!isInTestYearV1) return null;
  return (
    <aside className="test-year-bar" aria-label="Ano de teste">
      {isOpen ? (
        <button type="button" onClick={() => openTestYearV1(null)}>
          Sair do teste
        </button>
      ) : null}
      <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        Ano de teste
      </button>
    </aside>
  );
}
