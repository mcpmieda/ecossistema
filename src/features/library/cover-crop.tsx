import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button, Modal, Slider } from '@heroui/react';
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { coverCrop, type CoverView } from '../../../shared/library/library';
import { Problem } from './ui';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const MAX_ZOOM = 4;
/** An angle kept between -180 and 180 degrees. */
const turned = (angle: number) => ((((angle + 180) % 360) + 360) % 360) - 180;
type Point = { x: number; y: number };
const middle = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/**
 * A cover photo cut to 3×4 on the screen: one finger moves it; two fingers zoom and turn it. The
 * bar under it zooms and the button turns it, for the mouse.
 */
export function CoverCrop({
  file,
  onDone,
  onCancel,
}: Readonly<{ file: Blob; onDone: (cover: Blob) => void; onCancel: () => void }>) {
  const [image, setImage] = useState<{ bitmap: ImageBitmap; url: string } | null>(null);
  const [view, setView] = useState<CoverView>({ x: 0.5, y: 0.5, zoom: 1, angle: 0 });
  const [problem, setProblem] = useState<string | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  /** The fingers on the photo, each where it was at its last move. */
  const fingers = useRef(new Map<number, Point>());

  useEffect(() => {
    let live = true;
    let loaded: ImageBitmap | null = null;
    const url = URL.createObjectURL(file);
    createImageBitmap(file).then(
      (bitmap) => {
        loaded = bitmap;
        if (live) setImage({ bitmap, url });
      },
      () => live && setProblem('Não foi possível ler esta foto. Tente outra.'),
    );
    return () => {
      live = false;
      loaded?.close();
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const points = fingers.current;
    const box = frame.current?.getBoundingClientRect();
    if (!points.has(event.pointerId) || !box || !image) return;
    const [a, b] = [...points.values()];
    points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const [c, d] = [...points.values()];
    if (!a || !c) return;
    // Two fingers: their middle moves the photo, their gap zooms it, the line between them turns it.
    const pair = b && d && Math.hypot(b.x - a.x, b.y - a.y) > 0;
    const from = pair ? middle(a, b) : a;
    const to = pair ? middle(c, d) : c;
    const ratio = pair ? Math.hypot(d.x - c.x, d.y - c.y) / Math.hypot(b.x - a.x, b.y - a.y) : 1;
    const turn = pair
      ? turned(
          ((Math.atan2(d.y - c.y, d.x - c.x) - Math.atan2(b.y - a.y, b.x - a.x)) * 180) / Math.PI,
        )
      : 0;
    setView((current) => {
      const zoom = Math.min(MAX_ZOOM, Math.max(1, current.zoom * ratio));
      const angle = turned(current.angle + turn);
      const crop = coverCrop(image.bitmap, { ...current, zoom, angle });
      // The photo follows the finger: the move in the photo's pixels, along its turned sides.
      const scale = crop.width / box.width;
      const [dx, dy] = [(to.x - from.x) * scale, (to.y - from.y) * scale];
      const rad = (angle * Math.PI) / 180;
      const alongX = dx * Math.cos(rad) + dy * Math.sin(rad);
      const alongY = dy * Math.cos(rad) - dx * Math.sin(rad);
      return {
        zoom,
        angle,
        x: crop.travelX ? clamp(current.x - alongX / crop.travelX) : current.x,
        y: crop.travelY ? clamp(current.y - alongY / crop.travelY) : current.y,
      };
    });
  };
  const lift = (event: PointerEvent<HTMLDivElement>) => fingers.current.delete(event.pointerId);

  const use = async () => {
    if (!image) return;
    const crop = coverCrop(image.bitmap, view);
    const scale = Math.min(1, 1000 / crop.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(crop.width * scale));
    canvas.height = Math.max(1, Math.round(crop.height * scale));
    // The photo turned around the cover's middle, as on the screen.
    const context = canvas.getContext('2d')!;
    context.translate(canvas.width / 2, canvas.height / 2);
    context.scale(scale, scale);
    context.rotate((view.angle * Math.PI) / 180);
    context.translate(-crop.x, -crop.y);
    context.drawImage(image.bitmap, -image.bitmap.width / 2, -image.bitmap.height / 2);
    // WebP comes at once (only PNG/JPEG encoding is delayed, docs/INTERFACES.md); the upload converts the rest.
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.9),
    );
    if (blob) onDone(blob);
    else setProblem('Este aparelho não converte a foto.');
  };

  const zoom = (value: number) =>
    setView((current) => ({ ...current, zoom: Math.min(MAX_ZOOM, Math.max(1, value)) }));

  const crop = image ? coverCrop(image.bitmap, view) : null;
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onCancel()}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog aria-label="Cortar a capa" className="lib-dialog">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>Cortar a capa</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="lib-stack">
            <div
              ref={frame}
              className="lib-crop"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
              }}
              onPointerMove={move}
              onPointerUp={lift}
              onPointerCancel={lift}
            >
              {image && crop && (
                <img
                  src={image.url}
                  alt="Capa"
                  draggable={false}
                  style={{
                    width: `${(image.bitmap.width / crop.width) * 100}%`,
                    height: `${(image.bitmap.height / crop.height) * 100}%`,
                    transform: `translate(-50%, -50%) rotate(${view.angle}deg) translate(${(-crop.x / image.bitmap.width) * 100}%, ${(-crop.y / image.bitmap.height) * 100}%)`,
                  }}
                />
              )}
            </div>
            <p className="lib-label text-center">
              Arraste a foto; com dois dedos, aproxime ou gire.
            </p>
            <div className="lib-zoom">
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Afastar"
                isDisabled={!image || view.zoom <= 1}
                onPress={() => zoom(view.zoom - 0.5)}
              >
                <ZoomOut className="size-5" />
              </Button>
              <Slider
                aria-label="Aproximar"
                value={view.zoom}
                minValue={1}
                maxValue={MAX_ZOOM}
                step={0.05}
                isDisabled={!image}
                onChange={(value) => typeof value === 'number' && zoom(value)}
              >
                <Slider.Track>
                  <Slider.Fill />
                  <Slider.Thumb />
                </Slider.Track>
              </Slider>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Aproximar"
                isDisabled={!image || view.zoom >= MAX_ZOOM}
                onPress={() => zoom(view.zoom + 0.5)}
              >
                <ZoomIn className="size-5" />
              </Button>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Girar"
                isDisabled={!image}
                onPress={() =>
                  setView((current) => ({
                    ...current,
                    angle: turned((Math.round(current.angle / 90) + 1) * 90),
                  }))
                }
              >
                <RotateCw className="size-5" />
              </Button>
            </div>
            <Problem message={problem} />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onPress={onCancel}>
              Cancelar
            </Button>
            <Button variant="primary" isDisabled={!image} onPress={() => void use()}>
              Usar
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
