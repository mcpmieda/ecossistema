import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button, Modal, Slider } from '@heroui/react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { coverCrop, type CoverView } from '../../../shared/library/library';
import { Problem } from './ui';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const MAX_ZOOM = 4;

/** A cover photo cut to 3×4 on the screen: the finger moves it, the bar under it zooms. */
export function CoverCrop({
  file,
  onDone,
  onCancel,
}: Readonly<{ file: Blob; onDone: (cover: Blob) => void; onCancel: () => void }>) {
  const [image, setImage] = useState<{ bitmap: ImageBitmap; url: string } | null>(null);
  const [view, setView] = useState<CoverView>({ x: 0.5, y: 0.5, zoom: 1 });
  const [problem, setProblem] = useState<string | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; view: CoverView } | null>(null);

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
    const start = drag.current;
    const box = frame.current?.getBoundingClientRect();
    if (!start || !box || !image) return;
    const crop = coverCrop(image.bitmap, start.view);
    // The photo follows the finger: its free travel, in screen pixels.
    const travelX = ((image.bitmap.width - crop.width) * box.width) / crop.width;
    const travelY = ((image.bitmap.height - crop.height) * box.height) / crop.height;
    setView({
      ...start.view,
      x: travelX ? clamp(start.view.x - (event.clientX - start.x) / travelX) : start.view.x,
      y: travelY ? clamp(start.view.y - (event.clientY - start.y) / travelY) : start.view.y,
    });
  };

  const use = async () => {
    if (!image) return;
    const crop = coverCrop(image.bitmap, view);
    const scale = Math.min(1, 1000 / crop.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(crop.width * scale));
    canvas.height = Math.max(1, Math.round(crop.height * scale));
    canvas
      .getContext('2d')!
      .drawImage(
        image.bitmap,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        canvas.width,
        canvas.height,
      );
    // WebP comes at once (only PNG/JPEG encoding is delayed, AGENTS.md); the upload converts the rest.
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
        <Modal.Dialog aria-label="Cortar a capa" className="lib-form">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>Cortar a capa</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="grid gap-2">
            <div
              ref={frame}
              className="lib-crop"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, y: event.clientY, view };
              }}
              onPointerMove={move}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            >
              {image && crop && (
                <img
                  src={image.url}
                  alt="Capa"
                  draggable={false}
                  style={{
                    width: `${(image.bitmap.width / crop.width) * 100}%`,
                    height: `${(image.bitmap.height / crop.height) * 100}%`,
                    left: `${(-crop.x / crop.width) * 100}%`,
                    top: `${(-crop.y / crop.height) * 100}%`,
                  }}
                />
              )}
            </div>
            <p className="text-center text-xs text-muted">Arraste a foto para ajustar.</p>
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
