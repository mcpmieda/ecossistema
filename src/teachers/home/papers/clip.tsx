import { Button, Dropdown, Label } from '@heroui/react';
import { Camera, FileText, Image, Paperclip } from 'lucide-react';
import { useRef } from 'react';
import { PAPER_TYPES_V1 } from '../../../../shared/teachers/paper-v1';

/** By the type and by the end of the name: a phone knows some files only by one of them. */
const DOCUMENTS = Object.entries(PAPER_TYPES_V1)
  .flatMap(([end, type]) => (end === 'jpg' ? [] : [type, `.${end}`]))
  .join(',');
const WAYS = [
  { id: 'camera', label: 'Tirar foto', icon: Camera, accept: 'image/*' },
  { id: 'photo', label: 'Escolher foto', icon: Image, accept: 'image/*' },
  { id: 'document', label: 'Documento', icon: FileText, accept: DOCUMENTS },
  // A computer has no camera to open, and says so.
].filter(({ id }) => id !== 'camera' || 'capture' in HTMLInputElement.prototype);

/** The clip in the robot's box: a photo or a document with the grades of a class, for it to read. The camera is the
 * phone's own, and needs no permission of the page. */
export function Clip({
  isDisabled,
  onFile,
}: Readonly<{ isDisabled: boolean; onFile: (file: File) => void }>) {
  const input = useRef<HTMLInputElement>(null);
  const choose = (id: unknown) => {
    const field = input.current!;
    field.accept = WAYS.find((way) => way.id === id)!.accept;
    if (id === 'camera') field.setAttribute('capture', 'environment');
    else field.removeAttribute('capture');
    field.click();
  };
  return (
    <>
      <Dropdown>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          className="ta-clip"
          aria-label="Mandar foto ou documento com as notas"
          isDisabled={isDisabled}
        >
          <Paperclip size={18} />
        </Button>
        <Dropdown.Popover placement="top end" className="ta-ways">
          <Dropdown.Menu aria-label="Mandar as notas" onAction={choose}>
            {WAYS.map(({ id, label, icon: Icon }) => (
              <Dropdown.Item key={id} id={id} textValue={label}>
                <Icon size={18} aria-hidden="true" />
                <Label>{label}</Label>
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
      <input
        ref={input}
        hidden
        type="file"
        aria-label="Foto ou documento com as notas"
        onChange={({ target }) => {
          const [file] = target.files ?? [];
          target.value = '';
          if (file) onFile(file);
        }}
      />
    </>
  );
}
