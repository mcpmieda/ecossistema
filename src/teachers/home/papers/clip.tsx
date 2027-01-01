import { Button, Dropdown, Label } from '@heroui/react';
import {
  Camera,
  FilePenLine,
  FileText,
  Image,
  Mic,
  Paperclip,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useRef } from 'react';
import { PAPER_TYPES_V1 } from '../../../../shared/teachers/paper-v1';
import type { Aloud } from '../aloud/use-aloud';
import { go } from '../pages';

/** By the type and by the end of the name: a phone knows some files only by one of them. */
const DOCUMENTS = Object.entries(PAPER_TYPES_V1)
  .flatMap(([end, type]) => (end === 'jpg' ? [] : [type, `.${end}`]))
  .join(',');
const FILES = [
  { id: 'camera', label: 'Tirar foto', icon: Camera, accept: 'image/*' },
  { id: 'photo', label: 'Escolher foto', icon: Image, accept: 'image/*' },
  { id: 'document', label: 'Documento', icon: FileText, accept: DOCUMENTS },
  // A computer has no camera to open, and says so.
].filter(({ id }) => id !== 'camera' || 'capture' in HTMLInputElement.prototype);
const LIVE = { id: 'live', label: 'Voz ao vivo', icon: Mic };
const SPEAK = { id: 'aloud', label: 'Responder em voz alta', icon: Volume2 };
/** The sheet that is there, or a blank one that says what may be asked. */
const WRITE = { id: 'write', label: 'Prova ou atividade', icon: FilePenLine };
const HUSH = { id: 'aloud', label: 'Parar de falar', icon: VolumeX };

/** The clip in the robot's box: to talk to it live, to hear its answers, to write for a lesson or, for it to read, a photo or a document with the grades of a
 * class. The camera is the phone's own, and needs no permission of the page. Each is there only where it can be. */
export function Clip({
  isDisabled,
  aloud,
  onLive,
  onFile,
}: Readonly<{
  isDisabled: boolean;
  aloud: Aloud;
  onLive: (() => void) | null;
  onFile: ((file: File) => void) | null;
}>) {
  const input = useRef<HTMLInputElement>(null);
  const isQuiet = aloud.voice === 'off';
  // A click that is too quick is taken by the first of them: never the one that opens the microphone.
  const ways = [WRITE, ...(onLive ? [LIVE] : []), isQuiet ? SPEAK : HUSH, ...(onFile ? FILES : [])];
  const choose = (id: unknown) => {
    if (id === LIVE.id) return onLive!();
    if (id === WRITE.id) return go('folha');
    if (id === SPEAK.id) return isQuiet ? aloud.speak() : aloud.quiet();
    const field = input.current!;
    field.accept = FILES.find((way) => way.id === id)!.accept;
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
          aria-label="Voz, foto ou documento"
          isDisabled={isDisabled}
        >
          <Paperclip size={18} />
        </Button>
        <Dropdown.Popover placement="top end" className="ta-ways">
          <Dropdown.Menu aria-label="Outros jeitos de pedir" onAction={choose}>
            {ways.map(({ id, label, icon: Icon }) => (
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
          if (file) onFile?.(file);
        }}
      />
    </>
  );
}
