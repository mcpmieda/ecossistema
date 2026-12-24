import './account-detail-v1.css';
import { Button } from '@heroui/react';
import type { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';

export function AccountsErrorV1({
  error,
  onReload,
  canReload = true,
}: Readonly<{
  error: PortalClientErrorV1;
  onReload: () => void;
  canReload?: boolean;
}>) {
  let message:
    | 'Sessão administrativa expirada. Entre novamente.'
    | 'Sem permissão para esta consulta.'
    | 'Os dados mudaram. Recarregue antes de continuar.'
    | 'A consulta ou a página expirou. Volte à primeira página ou recarregue.'
    | 'Limite temporário. Aguarde para consultar novamente.'
    | 'Consulta indisponível. Tente novamente.';
  if (error.state === 'unauthenticated') {
    message = 'Sessão administrativa expirada. Entre novamente.';
  } else if (error.state === 'forbidden') {
    message = 'Sem permissão para esta consulta.';
  } else if (error.state === 'conflict') {
    message = 'Os dados mudaram. Recarregue antes de continuar.';
  } else if (error.state === 'invalid-request') {
    message = 'A consulta ou a página expirou. Volte à primeira página ou recarregue.';
  } else if (error.state === 'rate-limited') {
    message = 'Limite temporário. Aguarde para consultar novamente.';
  } else {
    message = 'Consulta indisponível. Tente novamente.';
  }
  return (
    <div role="alert" className="pa-account-notice">
      <p>{message}</p>
      <Button variant="secondary" isDisabled={!canReload} onPress={onReload}>
        Tentar novamente
      </Button>
    </div>
  );
}
