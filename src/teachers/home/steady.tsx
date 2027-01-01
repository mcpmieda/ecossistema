import { memo, useLayoutEffect, useRef, type ComponentType } from 'react';

type Call = (...given: unknown[]) => unknown;
type Given = Readonly<Record<string, unknown>>;
const IS_CALL = /^on[A-Z]/u;

/**
 * A part of the page that is only drawn again when something that it shows has changed. The page is drawn at each key, at
 * each grade that is saved and at each answer of the robot, and what it gives to be called (`onStudent`) is new every
 * time: that alone does not count, and what is called is always the last one. Worth it only where there is a lot to draw.
 */
export function steady<Props extends object>(Part: ComponentType<Props>): ComponentType<Props> {
  const Kept = memo(Part) as unknown as ComponentType<Given>;
  return function Steady(props: Props) {
    const given = props as Given;
    const latest = useRef(given);
    useLayoutEffect(() => {
      latest.current = given;
    });
    const calls = useRef<Record<string, Call>>({});
    const callOf = (name: string) =>
      (calls.current[name] ??= (...all) => (latest.current[name] as Call)(...all));
    const shown = Object.entries(given).map(([name, value]) => [
      name,
      IS_CALL.test(name) && typeof value === 'function' ? callOf(name) : value,
    ]);
    return <Kept {...(Object.fromEntries(shown) as Given)} />;
  };
}
