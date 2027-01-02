import { Button, Input, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  mapOfV1,
  MAP_IDS_V1,
  MAPS_V1,
  type MapDataV1,
  type MapIdV1,
  type MapV1,
} from '../../../../shared/teachers/maps-v1';
import { MadePreview } from './made-preview';
import { mapData, placeAt, placesOf } from './map';

const NAMES: readonly { id: MapV1['names']; label: string }[] = [
  { id: 'all', label: 'Com nomes' },
  { id: 'none', label: 'Sem nomes' },
  { id: 'numbers', label: 'Com números' },
];
const PAINT = 'orange';
/** A true map, with what the teacher wants on it. */
export function MapForm({
  map = mapOfV1('bahia'),
  verb,
  isBusy,
  onMap,
}: Readonly<{
  map?: MapV1;
  verb: string;
  isBusy: boolean;
  onMap: (map: MapV1) => void;
}>) {
  const [made, setMade] = useState(map);
  const [data, setData] = useState<MapDataV1 | null>(null);
  const [typed, setTyped] = useState('');
  const [told, setTold] = useState<string | null>(null);
  const { of, names, mark, paint, regions, cities } = made;
  const change = (more: Partial<MapV1>) => setMade((now) => ({ ...now, ...more }));
  useEffect(() => {
    let isHere = true;
    setData(null);
    void mapData(of).then((next) => isHere && setData(next));
    return () => {
      isHere = false;
    };
  }, [of]);
  const isOnly = mark.length > 0;
  /** What is painted is also what has a name, when only that has one. */
  const painted = (next: MapV1['paint']) =>
    change({ paint: next, mark: isOnly ? next.map(({ place }) => place) : mark });
  const turn = (place: string) =>
    painted(
      paint.some((one) => one.place === place)
        ? paint.filter((one) => one.place !== place)
        : [...paint, { place, color: PAINT }],
    );
  const type = () => {
    const name = typed.trim();
    if (!data || !name) return;
    if (!placesOf(data, name).length) return setTold(`Não achei “${name}” nesse mapa.`);
    setTold(null);
    setTyped('');
    turn(name);
  };
  const groups = new Set(data?.areas.flatMap(({ group }) => group ?? []));
  const option = (label: string, isOn: boolean, more: Partial<MapV1>) => (
    <ToggleButton size="sm" isSelected={isOn} onChange={() => change(more)}>
      {label}
    </ToggleButton>
  );
  return (
    <div className="ls-form">
      <ToggleButtonGroup
        aria-label="Qual mapa"
        size="sm"
        isDetached
        selectionMode="single"
        disallowEmptySelection
        className="ls-chips"
        selectedKeys={[of]}
        onSelectionChange={(keys) => {
          const [id] = [...keys] as MapIdV1[];
          if (id && id !== of) setMade({ ...mapOfV1(id), names });
        }}
      >
        {MAP_IDS_V1.map((id) => (
          <ToggleButton key={id} id={id}>
            {MAPS_V1[id]}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <ToggleButtonGroup
        aria-label="O que vai escrito"
        fullWidth
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[names]}
        onSelectionChange={(keys) => change({ names: ([...keys] as MapV1['names'][])[0] ?? names })}
      >
        {NAMES.map(({ id, label }) => (
          <ToggleButton key={id} id={id}>
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <div className="ls-chips">
        {groups.size > 1
          ? option(of === 'mundo' ? 'Cor por continente' : 'Cor por região', regions, {
              regions: !regions,
            })
          : null}
        {data?.points
          ? option(of === 'brasil' ? 'Capitais' : 'Cidades', cities, { cities: !cities })
          : null}
        {names === 'none' || !paint.length
          ? null
          : option('Só nos pintados', isOnly, {
              mark: isOnly ? [] : paint.map(({ place }) => place),
            })}
      </div>
      <MadePreview
        made={{ is: 'map', ...made }}
        label="Como fica o mapa: toque num lugar para pintar"
        onTouch={(at) => {
          const place = data && placeAt(data, at);
          if (place) turn(place);
        }}
      />
      <div className="nv-name">
        <Input
          aria-label="Lugar para pintar"
          placeholder="Toque no mapa, ou escreva o lugar para pintar"
          value={typed}
          onChange={({ target }) => setTyped(target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            type();
          }}
        />
        <Button size="sm" variant="secondary" isDisabled={!typed.trim()} onPress={type}>
          Pintar
        </Button>
      </div>
      {told ? <output className="ls-told">{told}</output> : null}
      {paint.length ? (
        <div className="ls-chips">
          {paint.map(({ place }) => (
            <Button key={place} size="sm" variant="secondary" onPress={() => turn(place)}>
              {place}
              <X size={14} aria-label="Tirar a cor" />
            </Button>
          ))}
        </div>
      ) : null}
      <Button fullWidth isDisabled={isBusy || !data} onPress={() => onMap(made)}>
        {verb}
      </Button>
    </div>
  );
}
