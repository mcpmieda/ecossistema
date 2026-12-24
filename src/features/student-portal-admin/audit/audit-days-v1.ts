import { useEffect, useState } from 'react';
import {
  schoolClockOfV1,
  schoolIsoDateV1,
  schoolShortDateTimeTextV1,
  schoolWallClockV1,
} from '../../../../shared/locale-format-v1';

const DAY_MS_V1 = 86_400_000;
const NEAR_DAYS_V1: Readonly<Record<number, string>> = { [-1]: 'Ontem', 0: 'Hoje', 1: 'Amanhã' };
const WEEKDAY_V1 = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' });

/** The school's calendar day now ('AAAA-MM-DD'); a page left open turns with it at midnight. */
export function useSchoolDayV1(): string {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const untilMidnight = (86_400 - schoolClockOfV1(now).seconds) * 1000;
    const timer = setTimeout(() => setNow(Date.now()), untilMidnight + 1000);
    return () => clearTimeout(timer);
  }, [now]);
  return schoolIsoDateV1(new Date(now));
}

/** A school day some days from another: `daysFromV1('2026-12-24', -6)` is 18/12. */
export const daysFromV1 = (day: string, days: number) =>
  new Date(Date.parse(day) + days * DAY_MS_V1).toISOString().slice(0, 10);
const nearDayV1 = (day: string, today: string) =>
  NEAR_DAYS_V1[(Date.parse(day) - Date.parse(today)) / DAY_MS_V1];

/** The line over the events of a day: "Hoje · 24/12", "Terça-feira · 22/12". */
export function dayLineV1(day: string, today: string): string {
  const [year, month, date] = day.split('-');
  const weekday = WEEKDAY_V1.format(new Date(day));
  const name = nearDayV1(day, today) ?? weekday[0]!.toUpperCase() + weekday.slice(1);
  return `${name} · ${date}/${month}` + (today.startsWith(year!) ? '' : `/${year}`);
}

/** An instant as people say it: "Hoje, 01:56", "Ontem, 23:17", "22/01/2027, 23:17". */
export function instantTextV1(value: string, today: string): string {
  const at = schoolWallClockV1(Date.parse(value));
  const near = nearDayV1(at.slice(0, 10), today);
  return near ? `${near}, ${at.slice(11, 16)}` : schoolShortDateTimeTextV1(value);
}
