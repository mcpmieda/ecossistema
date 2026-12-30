import { useMemo } from 'react';
import { Button, Modal } from '@heroui/react';
import type { AccountViewV1 } from '../../shared/platform-accounts-v1';
import { qrPathV1 } from '../shared/ui/qr-path-v1';

/** Microsoft's own door to the Microsoft 365, with whose account it is: there is no password in it. */
const loginLinkV1 = (email: string) =>
  `https://www.office.com/login?login_hint=${encodeURIComponent(email)}`;

/** The QR a person reads with the phone to sign in: the e-mail comes filled in. */
export function LoginQrV1({ email }: Readonly<{ email: string }>) {
  const { size, path } = useMemo(() => qrPathV1(loginLinkV1(email)), [email]);
  return (
    <figure className="grid justify-items-center gap-2">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-48 rounded-xl bg-white"
        role="img"
        aria-label={`QR para entrar com ${email}`}
      >
        <path d={path} fill="#000" shapeRendering="crispEdges" />
      </svg>
      <figcaption className="text-center text-sm text-muted">
        Aponte a câmera do celular: o login abre com o e-mail preenchido.
      </figcaption>
    </figure>
  );
}

/** The QR of one account, to show to the person. */
export function AccessQrV1({
  account,
  isOpen,
  onClose,
}: Readonly<{ account: AccountViewV1; isOpen: boolean; onClose: () => void }>) {
  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={(open) => (open ? undefined : onClose())}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog aria-label={`QR para entrar de ${account.name}`}>
          <Modal.Header>
            <Modal.Heading>{account.name}</Modal.Heading>
            <p className="break-all text-sm text-muted">{account.email}</p>
          </Modal.Header>
          <Modal.Body>
            <LoginQrV1 email={account.email} />
          </Modal.Body>
          <Modal.Footer>
            <Button autoFocus variant="secondary" onPress={onClose}>
              Fechar
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
