import { Button } from '@heroui/react';

/** What did not go through, and asking for it again. */
export function RetryV1({ message, onRetry }: Readonly<{ message: string; onRetry: () => void }>) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-danger">{message}</span>
      <Button size="sm" variant="secondary" onPress={onRetry}>
        Tentar novamente
      </Button>
    </div>
  );
}
