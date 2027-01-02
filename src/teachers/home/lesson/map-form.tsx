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
import { knownIn, mapData, placeAt, strangerIn } from './map';

const NAMES: readonly { id: MapV1['names']; label: string }[] = [
  { id: 'all', label: 'Com nomes' },
  { id: 'none', label: 'Sem nomes' },
  { id: 'numbers', label: 'Com números' },
];
const PAINT = 'light-orange';
const notIn = (name: string) => `Não achei “${name}” nesse mapa.`;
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
    void mapData(of).then((next) => {
      if (!isHere) return;
      setData(next);
      const stranger = strangerIn(next, made);
      setTold(stranger && notIn(stranger));
      change({
        mark: knownIn(next, mark),
        paint: paint.flatMap(({ place, color }) =>
          knownIn(next, [place]).map((name) => ({ place: name, color })),
        ),
      });
    });
    return () => {
      isHere = false;
    };
  }, [of]);
  const isOnly = mark.length > 0;
  /** Paints it, or takes the paint off. Its name comes and goes with it, when only some have one. */
  const turn = (place: string) => {
    const rest = paint.filter((one) => one.place !== place);
    const isOff = rest.length < paint.length;
    const others = mark.filter((name) => name !== place);
    change({
      paint: isOff ? rest : [...rest, { place, color: PAINT }],
      ...(isOnly && { mark: isOff ? others : [...others, place] }),
    });
  };
  const type = () => {
    const name = typed.trim();
    if (!data || !name) return;
    const [place] = knownIn(data, [name]);
    setTold(place ? null : notIn(name));
    if (!place) return;
    setTyped('');
    turn(place);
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
        {names === 'none' || !(paint.length || isOnly)
          ? null
          : option(paint.length ? 'Só nos pintados' : 'Só em alguns', isOnly, {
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
          placeholder="Toque no mapa ou escreva"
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
