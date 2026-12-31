import geist from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url';
import type { FromRobot, ToRobot } from './awake';
import { mountRobot, type OneRobot } from './scene';

/** Where the robot lives: a line of work of its own, which the page being put together never stops. */
let robot: OneRobot | undefined;

const tell = (news: FromRobot) => self.postMessage(news);
const face = new FontFace('Geist Variable', `url(${geist})`, { weight: '100 900' });
(self as unknown as { fonts: FontFaceSet }).fonts.add(face);
// Without it the words on its chest are in another letter, and nothing more.
face.load().catch(() => undefined);

self.onmessage = ({ data }: MessageEvent<ToRobot>) => {
  if ('ask' in data) return tell({ is: 'here', ask: data.ask, drawn: robot?.drawn() ?? 0 });
  if ('call' in data) {
    // One thing that fails is told, and the robot goes on.
    try {
      (robot![data.call] as (...said: readonly unknown[]) => void)(...data.said);
    } catch (error) {
      tell({ is: 'failed', what: `${data.call}: ${String(error)}` });
    }
    return;
  }
  try {
    robot = mountRobot(data.canvas, data.still, data.light, tell);
    tell({ is: 'awake' });
  } catch (error) {
    tell({ is: 'broken', what: String(error) });
  }
};
