import { useMemo, useState } from 'react';
import { Button, Modal } from '@heroui/react';
import { Copy } from 'lucide-react';
import type { AccountViewV1 } from '../../shared/platform-accounts-v1';
import { canvasBlobSyncV1 } from '../features/student-portal-admin/credentials/canvas-encode-v1';
import { copyQrImageV1 } from '../features/student-portal-admin/credentials/qr-browser-v1';
import { qrPathV1 } from '../shared/ui/qr-path-v1';

/** Microsoft's own door to the Microsoft 365, with whose account it is: there is no password in it. */
const loginLinkV1 = (email: string) =>
  `https://www.office.com/login?login_hint=${encodeURIComponent(email)}`;

/** Each module of the copied picture, in pixels: some 500 of them on each side. */
const MODULE_PIXELS_V1 = 10;
/** The QR as a picture, to paste in a message. */
function qrPictureV1({ size, path }: ReturnType<typeof qrPathV1>): Blob {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size * MODULE_PIXELS_V1;
  const context = canvas.getContext('2d')!;
  context.scale(MODULE_PIXELS_V1, MODULE_PIXELS_V1);
  context.fillStyle = '#fff';
  context.fillRect(0, 0, size, size);
  context.fillStyle = '#000';
  context.fill(new Path2D(path));
  return canvasBlobSyncV1(canvas, 'image/png');
}
const COPY_LABELS_V1 = {
  ready: 'Copiar QR',
  copied: 'Copiado',
  'download-required': 'Não deu para copiar',
};

/** The QR a person reads with the phone to sign in: the e-mail comes filled in. */
export function LoginQrV1({ email }: Readonly<{ email: string }>) {
  const qr = useMemo(() => qrPathV1(loginLinkV1(email)), [email]);
  const [copy, setCopy] = useState<keyof typeof COPY_LABELS_V1>('ready');
  const { size, path } = qr;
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
      <Button
        size="sm"
        variant="secondary"
        onPress={() => void copyQrImageV1({ file: () => qrPictureV1(qr) }).then(setCopy)}
      >
        <Copy className="size-4" aria-hidden="true" />
        {COPY_LABELS_V1[copy]}
      </Button>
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
