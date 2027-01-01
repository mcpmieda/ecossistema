import { useEffect, useRef, useState } from 'react';
import type { CloudFoundV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { keyOf, search } from './cloud-server';

/** A letter alone finds everything, and who types waits for nothing in between. */
const LEAST = 2;
const SEARCH_MS = 350;
/** What was found so far with a name, from a folder down, and whether there is still somewhere to look. */
export function useSearch(at: CloudTrailV1 | null) {
  const [text, setText] = useState('');
  const [found, setFound] = useState<CloudFoundV1['found'] | null>(null);
  const [isLooking, setLooking] = useState(false);
  const turn = useRef(0);
  const wanted = text.trim();
  const isOn = wanted.length >= LEAST;
  const key = at && keyOf(at);
  useEffect(() => {
    turn.current += 1;
    const mine = turn.current;
    setFound(null);
    setLooking(isOn && at !== null);
    if (!isOn || !at) return;
    const look = async () => {
      const all: CloudFoundV1['found'][number][] = [];
      let next: string | null = null;
      do {
        // What did not come leaves what was already found.
        const some: CloudFoundV1 = await search(at, wanted, next).catch(() => ({
          found: [],
          next: null,
        }));
        if (mine !== turn.current) return;
        all.push(...some.found);
        setFound([...all]);
        next = some.next;
      } while (next);
      setLooking(false);
    };
    const timer = setTimeout(look, SEARCH_MS);
    return () => clearTimeout(timer);
  }, [wanted, key]);
  return { text, setText, found, isLooking, isOn };
}
export type Search = ReturnType<typeof useSearch>;
