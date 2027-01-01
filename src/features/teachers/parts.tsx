import type { ReactNode } from 'react';
import {
  Alert,
  AlertDialog,
  Avatar,
  Button,
  Input,
  Label,
  ListBox,
  Select,
  Switch,
  TextField,
} from '@heroui/react';
import { Pencil, X, type LucideIcon } from 'lucide-react';
import type { TeacherV1 } from '../../../shared/teachers/panel-v1';
import { teacherPhotoSrcV1 } from '../../../shared/teachers/portal-v1';
import { DeskEmptyV1, DeskLinesSkeletonV1 } from '../../shared/ui/desk-v1';
import { firstNames, initials, type Pages } from './panel-data';

/** A choice from a list, on one line. */
export function Pick<Id extends string>({
  label,
  hidden = false,
  items,
  value,
  empty,
  tone,
  isDisabled,
  onChange,
}: Readonly<{
  label: string;
  /** Its name is only for who hears the page. */
  hidden?: boolean;
  items: readonly { id: Id; name: string }[];
  value: Id | null;
  /** What it says while nothing is chosen. */
  empty: string;
  tone?: 'warning';
  isDisabled?: boolean;
  onChange: (id: Id) => void;
}>) {
  return (
    <Select
      className="tpanel-pick"
      data-tone={tone}
      aria-label={hidden ? label : undefined}
      placeholder={empty}
      selectedKey={value}
      isDisabled={isDisabled}
      onSelectionChange={(key) => {
        const next = items.find(({ id }) => id === key);
        if (next && next.id !== value) onChange(next.id);
      }}
    >
      {hidden ? null : <Label>{label}</Label>}
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {items.map(({ id, name }) => (
            <ListBox.Item key={id} id={id} textValue={name}>
              {name}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

/** On or off, with its name at the left when it is a line of its own. */
export function Toggle({
  label,
  hidden = false,
  value,
  isDisabled,
  onChange,
}: Readonly<{
  label: string;
  hidden?: boolean;
  value: boolean;
  isDisabled?: boolean;
  onChange: (on: boolean) => void;
}>) {
  return (
    <Switch
      size="sm"
      className="tpanel-toggle"
      aria-label={hidden ? label : undefined}
      isSelected={value}
      isDisabled={isDisabled}
      onChange={onChange}
    >
      <Switch.Content>
        {hidden ? null : <span>{label}</span>}
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
      </Switch.Content>
    </Switch>
  );
}

/** A number typed with a comma, as the school writes it. */
export function NumberBox({
  label,
  value,
  isWrong,
  onChange,
}: Readonly<{
  label: string;
  value: string;
  isWrong: boolean;
  onChange: (value: string) => void;
}>) {
  return (
    <TextField
      className="tpanel-number"
      value={value}
      isInvalid={isWrong}
      onChange={(text) => onChange(text.replace(/[^\d,]/gu, ''))}
    >
      <Label>{label}</Label>
      <Input inputMode="decimal" />
    </TextField>
  );
}
export const written = (value: number) =>
  value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const numberIn = (text: string) =>
  /^\d+(,\d+)?$/u.test(text) ? Number(text.replace(',', '.')) : null;

/** The teacher's picture, the one of their Microsoft account. */
export function TeacherAvatar({
  oid,
  name,
  className,
}: Readonly<{ oid: string; name: string; className?: string }>) {
  return (
    <Avatar size="sm" className={className}>
      <Avatar.Image src={teacherPhotoSrcV1(oid)} alt="" loading="lazy" />
      <Avatar.Fallback>{initials(name)}</Avatar.Fallback>
    </Avatar>
  );
}
export const nameOf = (teachers: readonly TeacherV1[], oid: string) =>
  firstNames(teachers.find((item) => item.oid === oid)?.name ?? '—');

/** What a change takes with it, for who asked for it to say yes. */
export function Confirm({
  title,
  yes,
  onYes,
  onClose,
  children,
}: Readonly<{
  title: string;
  yes: string;
  onYes: () => void;
  onClose: () => void;
  children: ReactNode;
}>) {
  return (
    <AlertDialog.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>{title}</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p>{children}</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button variant="secondary" onPress={onClose}>
              Voltar
            </Button>
            <Button
              variant="danger"
              onPress={() => {
                onClose();
                onYes();
              }}
            >
              {yes}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** A line of a short list, with the button that takes it away and, where it is written here, the one that
 * puts it right. */
export function Line({
  children,
  edit,
  onEdit,
  remove,
  onRemove,
}: Readonly<{
  children: ReactNode;
  edit?: string;
  onEdit?: () => void;
  remove: string;
  onRemove: () => void;
}>) {
  return (
    <li>
      <span>{children}</span>
      {onEdit ? (
        <Button isIconOnly size="sm" variant="ghost" aria-label={edit} onPress={onEdit}>
          <Pencil size={15} aria-hidden="true" />
        </Button>
      ) : null}
      <Button isIconOnly size="sm" variant="ghost" aria-label={remove} onPress={onRemove}>
        <X size={16} aria-hidden="true" />
      </Button>
    </li>
  );
}

/** The day and the hour of something. */
export const when = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
/** When a teacher last came into their portal. */
export const seenAt = ({ lastSeen }: TeacherV1) => (lastSeen ? when(lastSeen) : 'Nunca entrou');
/** A list that comes a page at a time: its lines, that there are none or that they could not be read, and
 * the way to the ones before. */
export function PagedLines<Line>({
  pages: { lines, failed, more, next },
  icon,
  empty,
  failed: why,
  children,
}: Readonly<{
  pages: Pages<Line>;
  icon: LucideIcon;
  empty: string;
  failed: string;
  children: (lines: readonly Line[]) => ReactNode;
}>) {
  return (
    <>
      {failed ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{why}</Alert.Title>
          </Alert.Content>
          <Button size="sm" variant="secondary" onPress={next}>
            Tentar de novo
          </Button>
        </Alert>
      ) : null}
      {lines?.length ? children(lines) : null}
      {lines?.length === 0 ? <DeskEmptyV1 icon={icon}>{empty}</DeskEmptyV1> : null}
      {lines || failed ? null : <DeskLinesSkeletonV1 lines={4} />}
      {more ? (
        <Button size="sm" variant="secondary" onPress={next}>
          Mostrar mais
        </Button>
      ) : null}
    </>
  );
}
