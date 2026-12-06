import { useRef, useState } from 'react';
import { Alert, Button, Card } from '@heroui/react';
import { saveSchoolLetterheadV1, useSchoolLetterheadV1 } from './school-letterhead-v1';

const REFUSAL_V1 = {
  size: 'A imagem precisa ter o tamanho do cabeçalho: cerca de 2769 × 353.',
  unreadable: 'Não foi possível ler esta imagem.',
  refused: 'O cabeçalho não foi salvo. Tente de novo.',
} as const;

/** Configurações › Cabeçalho dos documentos: the letterhead the Ficha carries, changed for
 * another picture of about the same size. */
export function SchoolLetterheadSettingV1() {
  const letterhead = useSchoolLetterheadV1();
  const input = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [refusal, setRefusal] = useState<keyof typeof REFUSAL_V1 | null>(null);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setSaving(true);
    setRefusal(null);
    const result = await saveSchoolLetterheadV1(file).catch(() => 'unreadable' as const);
    setRefusal(result === 'saved' ? null : result);
    setSaving(false);
  };

  return (
    <Card variant="default" className="mb-5 overflow-hidden">
      <Card.Header className="border-b border-border/60">
        <Card.Title>Cabeçalho dos documentos</Card.Title>
      </Card.Header>
      <Card.Content className="grid gap-4 p-5 sm:p-6">
        {letterhead ? (
          <img
            src={letterhead}
            alt="Cabeçalho atual"
            className="w-full max-w-3xl rounded-lg border border-border/60"
          />
        ) : null}
        {letterhead === null ? <p className="text-sm text-muted">Nenhum cabeçalho.</p> : null}
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Imagem do cabeçalho"
            className="sr-only"
            onChange={(event) => {
              void choose(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
          <Button variant="outline" isPending={saving} onPress={() => input.current?.click()}>
            Trocar imagem
          </Button>
          <span className="text-sm text-muted">2769 × 353 ou tamanho parecido</span>
        </div>
        {refusal ? (
          <Alert status="danger" role="alert">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{REFUSAL_V1[refusal]}</Alert.Title>
            </Alert.Content>
          </Alert>
        ) : null}
      </Card.Content>
    </Card>
  );
}
