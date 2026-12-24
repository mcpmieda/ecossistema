import type { ReactNode } from 'react';
import { Button, Popover } from '@heroui/react';
import { Info } from 'lucide-react';

/** What a page no longer explains in place: behind a round "i", opened when asked for. */
export function InfoV1({
  title,
  children,
}: Readonly<{
  /** Names the button and heads what it opens. */
  title: string;
  children: ReactNode;
}>) {
  return (
    <Popover>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        className="size-6 min-w-0 text-muted"
        aria-label={title}
      >
        <Info size={15} aria-hidden="true" />
      </Button>
      <Popover.Content placement="bottom" className="max-w-88">
        <Popover.Dialog className="grid gap-2 rounded-[inherit] text-xs leading-normal">
          <Popover.Heading className="text-sm font-semibold">{title}</Popover.Heading>
          {children}
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
