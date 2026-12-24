import './import-panel-v1.css';
import { useState } from 'react';
import { Button } from '@heroui/react';
import { ArrowRightLeft } from 'lucide-react';
import type {
  GradebookRelationMovementConfirmationV9,
  GradebookRelationMovementPositionV9,
  GradebookRelationMovementReviewV9,
} from '../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { DeskCardV1, DeskPersonV1 } from '../../../shared/ui/desk-v1';
import { ImportNoticeV1 } from './import-notice-v1';

type ReviewGroupV9 = GradebookRelationMovementReviewV9['groups'][number];
type SelectedPairsV9 = Readonly<Record<string, string>>;

function positionKey(position: GradebookRelationMovementPositionV9): string {
  return JSON.stringify([position.classCode, position.number]);
}

const positionLabel = (position: ReviewGroupV9['destinations'][number]) =>
  `${position.name} · ${position.classCode} · nº ${position.number}`;

/** The exits of one class, each with the entry of the other it is the same student of. */
function MovementGroupV9({
  group,
  busy,
  selected,
  onSelect,
}: Readonly<{
  group: ReviewGroupV9;
  busy: boolean;
  selected: SelectedPairsV9;
  onSelect: (origin: string, destination: string) => void;
}>) {
  const [from, to] = [group.origins[0]?.classCode, group.destinations[0]?.classCode];
  return (
    <fieldset disabled={busy} className="import-pairs">
      <legend className="sr-only">
        {from} → {to}
      </legend>
      {group.origins.length === group.destinations.length ? null : (
        <ImportNoticeV1 tone="danger">
          Saídas e entradas em quantidade diferente. Corrija a Relação e reenvie.
        </ImportNoticeV1>
      )}
      <div className="table-root table-root--primary import-form">
        <table className="table__content" aria-label={`Movimentações da ${from} para a ${to}`}>
          <thead className="table__header">
            <tr>
              <th className="table__column">Saiu da {from}</th>
              <th className="table__column">Entrou na {to}</th>
            </tr>
          </thead>
          <tbody className="table__body">
            {group.origins.map((origin) => {
              const originKey = positionKey(origin);
              const chosen = group.destinations.find(
                (destination) => positionKey(destination) === selected[originKey],
              );
              const taken = new Set(
                group.origins
                  .filter((item) => positionKey(item) !== originKey)
                  .map((item) => selected[positionKey(item)]),
              );
              return (
                <tr
                  key={originKey}
                  className="table__row desk-line"
                  data-tone={chosen ? 'success' : 'warning'}
                >
                  <td className="table__cell desk-line__lead">
                    <DeskPersonV1
                      name={origin.name}
                      note={`FOI PARA · ${origin.classCode} · nº ${origin.number}`}
                    />
                  </td>
                  <td className="table__cell">
                    <select
                      aria-label={`Destino para ${origin.name}, ${origin.classCode} nº ${origin.number}`}
                      className="import-select import-select--wide"
                      value={selected[originKey] ?? ''}
                      onChange={(event) => onSelect(originKey, event.target.value)}
                    >
                      <option value="">Escolha o destino</option>
                      {group.destinations.map((destination) => (
                        <option
                          key={positionKey(destination)}
                          value={positionKey(destination)}
                          disabled={taken.has(positionKey(destination))}
                        >
                          {positionLabel(destination)}
                        </option>
                      ))}
                    </select>
                    <span aria-live="polite" className="import-pairs__chosen">
                      {chosen ? positionLabel(chosen) : null}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </fieldset>
  );
}

export function RelationMovementReviewV9({
  review,
  busy,
  onConfirm,
  onCancel,
}: {
  readonly review: GradebookRelationMovementReviewV9;
  readonly busy: boolean;
  readonly onConfirm: (confirmation: GradebookRelationMovementConfirmationV9) => void;
  readonly onCancel: () => void;
}) {
  const [selected, setSelected] = useState<SelectedPairsV9>({});
  const pairs = review.groups.flatMap((group) =>
    group.origins.flatMap((origin) => {
      const destination = group.destinations.find(
        (item) => positionKey(item) === selected[positionKey(origin)],
      );
      return destination
        ? [
            {
              origin: { classCode: origin.classCode, number: origin.number },
              destination: { classCode: destination.classCode, number: destination.number },
            },
          ]
        : [];
    }),
  );
  const complete =
    review.groups.length > 0 &&
    review.groups.every((group) => {
      const choices = group.origins.map((origin) => selected[positionKey(origin)]);
      return (
        group.origins.length === group.destinations.length &&
        choices.every((key) => group.destinations.some((item) => positionKey(item) === key)) &&
        new Set(choices).size === group.destinations.length
      );
    });

  return (
    <DeskCardV1
      icon={ArrowRightLeft}
      tone="warning"
      title="Conferência de movimentações"
      count={review.groups.reduce((total, group) => total + group.origins.length, 0)}
      note="Escolha o destino de cada saída. A Relação inteira será aplicada após a confirmação."
      reading={busy}
    >
      {review.groups.map((group) => (
        <MovementGroupV9
          key={group.origins.map(positionKey).join('|')}
          group={group}
          busy={busy}
          selected={selected}
          onSelect={(origin, destination) =>
            setSelected((current) => ({ ...current, [origin]: destination }))
          }
        />
      ))}
      <div className="import-form__end">
        <Button size="sm" variant="secondary" isDisabled={busy} onPress={onCancel}>
          Cancelar conferência
        </Button>
        <Button
          size="sm"
          isDisabled={busy || !complete}
          onPress={() => onConfirm({ digest: review.digest, pairs })}
        >
          Confirmar pares e aplicar Relação
        </Button>
      </div>
    </DeskCardV1>
  );
}
