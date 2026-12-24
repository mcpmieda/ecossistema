import { useRef, type ChangeEvent } from 'react';
import { Button } from '@heroui/react';
import { Camera, ImagePlus } from 'lucide-react';

/** "Tirar foto" opens the phone's camera; "Galeria" picks a picture already there. */
export function PhotoPick({
  onPick,
  label = 'Tirar foto',
}: Readonly<{ onPick: (file: File) => void; label?: string }>) {
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const take = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (file) onPick(file);
  };
  return (
    <>
      <input
        ref={camera}
        hidden
        type="file"
        accept="image/*"
        capture="environment"
        onChange={take}
      />
      <input ref={gallery} hidden type="file" accept="image/*" onChange={take} />
      <Button size="sm" variant="secondary" onPress={() => camera.current?.click()}>
        <Camera className="size-4" /> {label}
      </Button>
      <Button size="sm" variant="ghost" onPress={() => gallery.current?.click()}>
        <ImagePlus className="size-4" /> Galeria
      </Button>
    </>
  );
}
