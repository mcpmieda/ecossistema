import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Input, Modal, TextField } from '@heroui/react';
import { codeFromScan, isbnDigits } from '../../../shared/library/library';
import { createCameraLeaseV1, createQrCameraDecoderV1 } from '../student-portal/auth/qr-media-v1';
import { errorText, unanswered } from './api';
import { canAutoFocus } from './ui';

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

/** What the last code did, under the camera. */
export type ScanNote = {
  tone: 'success' | 'warning' | 'danger';
  text: string;
  /** It did not get there: the label is read again while it stays in view. */
  again?: boolean;
};
/** Short for a book that went through; a longer one, twice, for a refusal. */
const VIBRATIONS = { success: 60, warning: [90, 60, 90], danger: [90, 60, 90] };
/** A label still in front of the camera is the same reading, not another one. */
const SAME_LABEL_MS = 2500;

/**
 * The camera, reading one code after another until closed (or only one, with `single`). Labels are
 * QR codes; `barcode` reads a book's ISBN instead. A code can also be typed, by hand or by a USB
 * reader. Each code waits for the answer (and the question) of the one before. Nothing leaves the
 * phone.
 */
export function Scanner({
  open,
  onClose,
  onCode,
  barcode = false,
  single = false,
  title = 'Ler código',
  children,
}: Readonly<{
  open: boolean;
  onClose: () => void;
  /** What to do with a code, and what to say of it; a failure thrown here is said by itself. */
  onCode: (code: string) => ScanNote | void | Promise<ScanNote | void>;
  barcode?: boolean;
  single?: boolean;
  title?: string;
  /** Controls shown under the camera (e.g. the student being served). */
  children?: ReactNode;
}>) {
  const video = useRef<HTMLVideoElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [camera, setCamera] = useState<'opening' | 'live' | 'none'>('opening');
  const [typed, setTyped] = useState('');
  const [note, setNote] = useState<ScanNote | null>(null);
  const [busy, setBusy] = useState(false);
  const line = useRef<Promise<ScanNote | void>>(Promise.resolve());

  const read = (code: string): Promise<ScanNote | void> => {
    if (single) {
      navigator.vibrate?.(VIBRATIONS.success);
      onClose();
      return Promise.resolve(onCode(code));
    }
    // One at a time, in the order read, each for whoever was being served when it was read.
    line.current = line.current.then(async () => {
      setBusy(true);
      let said: ScanNote | void;
      try {
        said = await onCode(code);
      } catch (error) {
        said = { tone: 'danger', text: `${code}: ${errorText(error)}`, again: unanswered(error) };
      }
      setBusy(false);
      setNote(said ?? null);
      if (said) navigator.vibrate?.(VIBRATIONS[said.tone]);
      return said;
    });
    return line.current;
  };
  const reader = useRef(read);
  reader.current = read;

  useEffect(() => {
    if (!open) return;
    const lease = createCameraLeaseV1(navigator.mediaDevices);
    const decode = createQrCameraDecoderV1();
    const abort = new AbortController();
    /** Every label: when it was last in sight and, of one that failed, when and by which reading. */
    const seen = new Map<string, { at: number; failed?: { at: number; read: typeof read } }>();
    let timer = 0;
    const accept = async (raw: string) => {
      const value = barcode ? isbnDigits(raw) : codeFromScan(raw);
      if (!value || abort.signal.aborted) return;
      const last = seen.get(value);
      const now = Date.now();
      const still = last !== undefined && now - last.at < SAME_LABEL_MS;
      if (last) last.at = now;
      if (still && !(last.failed && now - last.failed.at >= SAME_LABEL_MS)) return;
      // Never out of sight: it is still of whoever was being served when it was first read.
      const by = (still && last.failed?.read) || reader.current;
      const said = await by(value);
      const at = Date.now();
      // Not looked at while this one waited: that is not leaving the picture.
      for (const other of seen.values()) other.at += at - now;
      seen.set(value, { at, failed: said?.again ? { at, read: by } : undefined });
      // Only one is wanted: the other labels of this picture are not read.
      if (single) abort.abort();
    };
    const start = async () => {
      setNote(null);
      setTyped('');
      setCamera('opening');
      const stream = await lease.open('environment');
      if (abort.signal.aborted) return;
      if (!stream || !video.current) throw new Error('camera-unavailable');
      video.current.srcObject = stream;
      await video.current.play();
      setCamera('live');
      // Close up, the phone may open its wide (0.6) lens, which does not focus: as in the Portal's
      // reader, a 1.5 zoom moves to the main lens and the label is read from where it focuses.
      void (barcode ? zoomForBarcode(stream) : lease.zoomForDistance());
      const Native = NativeDetector();
      const native = Native ? new Native({ formats: [barcode ? 'ean_13' : 'qr_code'] }) : null;
      if (barcode && !native) {
        setNote({
          tone: 'warning',
          text: 'Este aparelho não lê código de barras. Digite o ISBN.',
        });
        return;
      }
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { willReadFrequently: true });
      const tick = async () => {
        const player = video.current;
        if (abort.signal.aborted || !player || !context) return;
        try {
          if (native) {
            for (const code of await native.detect(player)) await accept(code.rawValue);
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
              await accept(code);
          }
        } catch {
          // A frame that fails is skipped; the next one is read.
        }
        if (!abort.signal.aborted) timer = window.setTimeout(() => void tick(), 150);
      };
      void tick();
    };
    start().catch(() => {
      if (abort.signal.aborted) return;
      setCamera('none');
      setNote({
        tone: 'warning',
        text: 'Não foi possível abrir a câmera. Permita a câmera ou digite o código.',
      });
    });
    return () => {
      abort.abort();
      window.clearTimeout(timer);
      lease.stop();
      decode.dispose();
    };
  }, [open, barcode, single]);

  // A USB reader types: wherever the focus is in this window, the code goes to its field.
  useEffect(() => {
    if (!open) return;
    const toField = (event: KeyboardEvent) => {
      const at = event.target;
      if (event.key.length !== 1 || event.key === ' ' || event.ctrlKey || event.metaKey) return;
      if (!(at instanceof Element) || at.closest('input, [role="listbox"]')) return;
      if (at === document.body || field.current?.closest('[role="dialog"]')?.contains(at))
        field.current?.focus();
    };
    document.addEventListener('keydown', toField, true);
    return () => document.removeEventListener('keydown', toField, true);
  }, [open]);

  const sendTyped = () => {
    const value = barcode ? isbnDigits(typed) : codeFromScan(typed);
    if (!value)
      return setNote({
        tone: 'danger',
        text: barcode ? 'Digite os números do ISBN.' : 'Código inválido. Ex.: lit42 ou mat742',
      });
    setTyped('');
    void read(value);
  };

  return (
    <Modal.Backdrop isOpen={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Modal.Container size="md" placement="center">
        <Modal.Dialog aria-label={title} className="lib-scanner">
          <Modal.CloseTrigger aria-label="Fechar câmera" />
          <Modal.Header>
            <Modal.Heading>{title}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="lib-stack">
            {/* The picture and its line keep their place from the start: nothing under them moves. */}
            <div className="lib-scanner__view" data-busy={busy || undefined}>
              <video ref={video} muted playsInline hidden={camera === 'none'} />
              <output className="lib-scanner__note" data-tone={note?.tone}>
                {note?.text}
              </output>
            </div>
            {children}
            <form
              className="lib-inline"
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
                <Input
                  ref={field}
                  autoFocus={canAutoFocus()}
                  placeholder={barcode ? 'ISBN' : 'Código, ex.: lit42'}
                />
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
