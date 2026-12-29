import geist from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url';
import type { ToRobot } from './awake';
import { mountRobot, type RobotScene } from './scene';

/** Where the robot lives: a line of work of its own, which the page being put together never stops. */
let robot: RobotScene | undefined;

const face = new FontFace('Geist Variable', `url(${geist})`, { weight: '100 900' });
(self as unknown as { fonts: FontFaceSet }).fonts.add(face);
void face.load();

self.onmessage = ({ data }: MessageEvent<ToRobot>) => {
  if ('call' in data) {
    (robot![data.call] as (...said: readonly unknown[]) => void)(...data.said);
    return;
  }
  try {
    robot = mountRobot(data.canvas, data.still);
    self.postMessage('awake');
  } catch {
    self.postMessage('no 3D here');
  }
};
