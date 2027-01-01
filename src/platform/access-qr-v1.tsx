import { useMemo, useState } from 'react';
import { Button, Modal, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { Copy } from 'lucide-react';
import type { AccountViewV1 } from '../../shared/platform-accounts-v1';
import { TEACHERS_ADDRESS_V1 } from '../../shared/teachers/portal-v1';
import { canvasBlobSyncV1 } from '../features/student-portal-admin/credentials/canvas-encode-v1';
import { copyQrImageV1 } from '../features/student-portal-admin/credentials/qr-browser-v1';
import { qrPathV1 } from '../shared/ui/qr-path-v1';

/** A page of Microsoft's own takes whose account it is: there is no password in the address. */
const ofAccountV1 = (link: string) => (email: string) =>
  `${link}?login_hint=${encodeURIComponent(email)}`;
/** Only Microsoft makes the QR its application reads to register the MFA; `mfa` opens where it does. */
const PAGES_V1 = {
  portal: {
    label: 'Portal do Professor',
    linkOf: () => TEACHERS_ADDRESS_V1,
    says: 'Aponte a câmera do celular: o portal abre, e a pessoa entra com a conta da Microsoft.',
  },
  login: {
    label: 'Entrar',
    linkOf: ofAccountV1('https://www.office.com/login'),
    says: 'Aponte a câmera do celular: o login abre com o e-mail preenchido.',
  },
  mfa: {
    label: 'Cadastrar o MFA',
    linkOf: ofAccountV1('https://mysignins.microsoft.com/security-info'),
    says: 'Aponte a câmera do celular: a pessoa entra e cadastra a digital ou o aplicativo.',
  },
} as const;
type PageV1 = keyof typeof PAGES_V1;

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

/** The QR a person reads with the phone. */
export function LoginQrV1({ email, page = 'login' }: Readonly<{ email: string; page?: PageV1 }>) {
  const { label, linkOf, says } = PAGES_V1[page];
  const qr = useMemo(() => qrPathV1(linkOf(email)), [linkOf, email]);
  const [copy, setCopy] = useState<keyof typeof COPY_LABELS_V1>('ready');
  const { size, path } = qr;
  return (
    <figure className="grid justify-items-center gap-2">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-48 rounded-xl bg-white"
        role="img"
        aria-label={`QR: ${label}, ${email}`}
      >
        <path d={path} fill="#000" shapeRendering="crispEdges" />
      </svg>
      <figcaption className="text-center text-sm text-muted">{says}</figcaption>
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

/** A person's QRs, one at a time. */
export function LoginQrsV1({
  email,
  pages,
}: Readonly<{ email: string; pages: readonly [PageV1, ...PageV1[]] }>) {
  const [page, setPage] = useState(pages[0]);
  return (
    <>
      <ToggleButtonGroup
        aria-label="Para quê"
        className="grid w-full grid-cols-2 gap-2"
        size="sm"
        isDetached
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[page]}
        onSelectionChange={(keys) => setPage(pages.find((id) => keys.has(id)) ?? page)}
      >
        {pages.map((id) => (
          <ToggleButton key={id} id={id} className="w-full">
            {PAGES_V1[id].label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {/* A QR of its own: "Copiado" is about the one on screen. */}
      <LoginQrV1 key={page} email={email} page={page} />
    </>
  );
}

/** The QRs of one account, to show to the person. */
export function AccessQrV1({
  account,
  isOpen,
  onClose,
}: Readonly<{ account: AccountViewV1; isOpen: boolean; onClose: () => void }>) {
  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={(open) => (open ? undefined : onClose())}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog aria-label={`QR de ${account.name}`}>
          <Modal.Header>
            <Modal.Heading>{account.name}</Modal.Heading>
            <p className="break-all text-sm text-muted">{account.email}</p>
          </Modal.Header>
          <Modal.Body className="grid gap-4">
            <LoginQrsV1 email={account.email} pages={['login', 'mfa']} />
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
