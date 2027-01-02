import { Button } from '@heroui/react';
import { Camera, Cloud, Image } from 'lucide-react';
import { useRef } from 'react';
import type { FigureV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { SCHOOL } from '../../school';
import { altOf, figureFrom } from './figure-store';

const hasCamera = 'capture' in HTMLInputElement.prototype;
/** A picture of the teacher's own: of the camera, of this device or of the Nuvem. */
export function Mine({
  isBusy,
  onPicture,
  onCloud,
}: Readonly<{
  isBusy: boolean;
  onPicture: (bring: () => Promise<FigureV1>) => void;
  onCloud: () => void;
}>) {
  const input = useRef<HTMLInputElement>(null);
  const choose = (isCamera: boolean) => {
    const field = input.current!;
    if (isCamera) field.setAttribute('capture', 'environment');
    else field.removeAttribute('capture');
    field.click();
  };
  const way = (label: string, Icon: typeof Image, onPress: () => void) => (
    <Button variant="secondary" size="lg" fullWidth isDisabled={isBusy} onPress={onPress}>
      <Icon size={20} aria-hidden="true" />
      {label}
    </Button>
  );
  return (
    <div className="ls-ways">
      {hasCamera ? way('Tirar foto', Camera, () => choose(true)) : null}
      {way('Deste aparelho', Image, () => choose(false))}
      {SCHOOL.cloud ? way('Da minha Nuvem', Cloud, onCloud) : null}
      <input
        ref={input}
        hidden
        type="file"
        accept="image/*"
        aria-label="Figura para a folha"
        onChange={({ target }) => {
          const [file] = target.files ?? [];
          target.value = '';
          if (file) onPicture(() => figureFrom(file, altOf(file.name)));
        }}
      />
    </div>
  );
}
