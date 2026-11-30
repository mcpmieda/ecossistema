import { Component, type ReactNode } from 'react';
import { Alert } from '@heroui/react/alert';
import { Button } from '@heroui/react/button';
import { shouldReloadFailedModuleV1 } from '../shared/live-data/route-load-failure-v1';
import { isStudentModuleFailureV1, reportStudentDiagnosticV1 } from './diagnostics-v1';

/** `inline` keeps the failure inside a page of the Portal, without a second `<main>`. */
export class StudentDiagnosticBoundaryV1 extends Component<
  Readonly<{ children: ReactNode; inline?: boolean }>,
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  /** A file missing after a deploy reloads the page once by itself, as the Centro does. */
  override componentDidCatch(error: Error): void {
    if (!isStudentModuleFailureV1(error)) {
      reportStudentDiagnosticV1('render');
      return;
    }
    try {
      if (shouldReloadFailedModuleV1(error, window.history, Date.now())) window.location.reload();
    } catch {
      // The message below remains if the reload is blocked.
    }
  }
  override render() {
    if (!this.state.failed) return this.props.children;
    const alert = (
      <Alert status="warning">
        <Alert.Content>
          <Alert.Title>Não foi possível carregar esta área.</Alert.Title>
          <Button onPress={() => window.location.reload()}>Recarregar página</Button>
        </Alert.Content>
      </Alert>
    );
    return this.props.inline ? alert : <main className="pa-access-check">{alert}</main>;
  }
}
