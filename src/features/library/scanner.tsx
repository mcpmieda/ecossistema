import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Input, Modal, TextField } from '@heroui/react';
import { codeFromScan } from '../../../shared/library/library';
import { createCameraLeaseV1, createQrCameraDecoderV1 } from '../student-portal/auth/qr-media-v1';

type Detector = { detect(source: CanvasImageSource): Promise<{ rawValue: string }[]> };
type DetectorClass = (new (options: { formats: string[] }) => Detector) & {
  getSupportedFormats?: () => Promise<string[]>;
};
const NativeDetector = () => (globalThis as { BarcodeDetector?: DetectorClass }).BarcodeDetector;

/**
 * A book's barcode is small: brought close enough to fill the frame, the phone no longer focuses.
 * A 2.5 zoom (or the most the lens has) frames it from about a palm away, where it does.
 */
async function zoomForBarcode(stream: MediaStream) {
  const track = stream.getVideoTracks()[0];
  const can = track?.getCapabilities?.() as
    { zoom?: { min: number; max: number }; focusMode?: string[] } | undefined;
  if (!track || !can?.zoom || !Number.isFinite(can.zoom.max)) return;
  await track
    .applyConstraints({
      advanced: [
        {
          zoom: Math.max(can.zoom.min, Math.min(2.5, can.zoom.max)),
          ...(can.focusMode?.includes('continuous') ? { focusMode: 'continuous' } : {}),
        } as MediaTrackConstraintSet,
      ],
    })
    .catch(() => undefined);
}

/** Whether this device reads book barcodes (Chrome on Android does). */
export async function readsBarcodes(): Promise<boolean> {
  const formats = await NativeDetector()
    ?.getSupportedFormats?.()
    .catch((): string[] => []);
  return formats?.includes('ean_13') ?? false;
}

/**
 * The camera, reading one code after another until closed (or only one, with `single`). Labels are
 * QR codes; `barcode` reads a book's ISBN instead. A code can also be typed. Nothing leaves the phone.
 */
export function Scanner({
  open,
  onClose,
  onCode,
  barcode = false,
  single = false,
  title = 'Ler código',
  status,
  children,
}: Readonly<{
  open: boolean;
  onClose: () => void;
  onCode: (code: string) => void;
  barcode?: boolean;
  single?: boolean;
  title?: string;
  /** The last result, shown under the camera (e.g. "MAT7-0042 entregue"). */
  status?: string | null;
  /** Controls shown under the camera (e.g. the student being served). */
  children?: ReactNode;
}>) {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [typed, setTyped] = useState('');
  const handler = useRef(onCode);
  handler.current = onCode;
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const camera = createCameraLeaseV1(navigator.mediaDevices);
    const decode = createQrCameraDecoderV1();
    const abort = new AbortController();
    let last = { value: '', at: 0 };
    let timer = 0;
    const accept = (raw: string) => {
      const value = barcode ? raw.replaceAll(/\D/gu, '') : codeFromScan(raw);
      if (!value) return false;
      const now = Date.now();
      if (value === last.value && now - last.at < 2500) return false;
      last = { value, at: now };
      navigator.vibrate?.(60);
      handler.current(value);
      if (single) close.current();
      return true;
    };
    const start = async () => {
      setProblem(null);
      const stream = await camera.open('environment');
      if (abort.signal.aborted) return;
      if (!stream || !video.current) throw new Error('camera-unavailable');
      video.current.srcObject = stream;
      await video.current.play();
      setLive(true);
      // Close up, the phone may open its wide (0.6) lens, which does not focus: as in the Portal's
      // reader, a 1.5 zoom moves to the main lens and the label is read from where it focuses.
      void (barcode ? zoomForBarcode(stream) : camera.zoomForDistance());
      const Native = NativeDetector();
      const native = Native ? new Native({ formats: [barcode ? 'ean_13' : 'qr_code'] }) : null;
      if (barcode && !native) {
        setProblem('Este aparelho não lê código de barras. Digite o ISBN.');
        return;
      }
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { willReadFrequently: true });
      const tick = async () => {
        const player = video.current;
        if (abort.signal.aborted || !player || !context) return;
        try {
          if (native) {
            for (const code of await native.detect(player)) if (accept(code.rawValue)) break;
          } else if (player.videoWidth) {
            const side = Math.min(player.videoWidth, player.videoHeight, 1024);
            canvas.width = canvas.height = side;
            context.drawImage(
              player,
              (player.videoWidth - side) / 2,
              (player.videoHeight - side) / 2,
              side,
              side,
              0,
              0,
              side,
              side,
            );
            for (const code of await decode(context.getImageData(0, 0, side, side), abort.signal))
              if (accept(code)) break;
          }
        } catch {
          // A frame that fails is skipped; the next one is read.
        }
        if (!abort.signal.aborted) timer = window.setTimeout(() => void tick(), 150);
      };
      void tick();
    };
    start().catch(() => {
      if (!abort.signal.aborted)
        setProblem('Não foi possível abrir a câmera. Permita a câmera ou digite o código.');
    });
    return () => {
      abort.abort();
      setLive(false);
      window.clearTimeout(timer);
      camera.stop();
      decode.dispose();
    };
  }, [open, barcode, single]);

  const sendTyped = () => {
    const value = barcode ? typed.replaceAll(/\D/gu, '') : codeFromScan(typed);
    if (!value)
      return setProblem(
        barcode ? 'Digite os números do ISBN.' : 'Código inválido. Ex.: lit42 ou mat742',
      );
    setTyped('');
    onCode(value);
    if (single) onClose();
  };

  return (
    <Modal.Backdrop isOpen={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Modal.Container size="md" placement="center">
        <Modal.Dialog aria-label={title} className="lib-scanner">
          <Modal.CloseTrigger aria-label="Fechar câmera" />
          <Modal.Header>
            <Modal.Heading>{title}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="grid gap-2">
            <video ref={video} className="lib-scanner__video" muted playsInline hidden={!live} />
            {children}
            {status && <p className="lib-scanner__status">{status}</p>}
            {problem && <p className="text-sm text-danger">{problem}</p>}
            <form
              className="flex items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                sendTyped();
              }}
            >
              <TextField
                className="flex-1"
                value={typed}
                onChange={setTyped}
                aria-label="Digitar código"
              >
                <Input placeholder={barcode ? 'ISBN' : 'Digite o código, ex.: lit42 ou mat742'} />
              </TextField>
              <Button type="submit" variant="secondary">
                OK
              </Button>
            </form>
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
