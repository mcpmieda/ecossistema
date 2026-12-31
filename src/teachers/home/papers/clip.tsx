import { Button } from '@heroui/react';
import { Paperclip } from 'lucide-react';
import { useRef } from 'react';
import { PAPER_TYPES_V1 } from '../../../../shared/teachers/paper-v1';

/** By the type and by the end of the name: a phone knows some files only by one of them. */
const DOCUMENTS = Object.entries(PAPER_TYPES_V1)
  .flatMap(([end, type]) => (end === 'jpg' ? [] : [type, `.${end}`]))
  .join(',');

/** The clip in the robot's box: a document with the grades of a class, for it to read. */
export function Clip({
  isDisabled,
  onFile,
}: Readonly<{ isDisabled: boolean; onFile: (file: File) => void }>) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        className="ta-clip"
        aria-label="Mandar Excel, Word ou PDF com as notas"
        isDisabled={isDisabled}
        onPress={() => input.current!.click()}
      >
        <Paperclip size={18} />
      </Button>
      <input
        ref={input}
        hidden
        type="file"
        aria-label="Documento com as notas"
        accept={DOCUMENTS}
        onChange={({ target }) => {
          const [file] = target.files ?? [];
          target.value = '';
          if (file) onFile(file);
        }}
      />
    </>
  );
}
