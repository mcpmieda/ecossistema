import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { TestYearBarV1 } from './shared/test-year/test-year-bar-v1';
import { AreaErrorBoundaryV1 } from './shared/ui/area-error-boundary-v1';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TestYearBarV1 />
    <AreaErrorBoundaryV1 label="Centro de Administração" whole>
      <App />
    </AreaErrorBoundaryV1>
  </StrictMode>,
);
