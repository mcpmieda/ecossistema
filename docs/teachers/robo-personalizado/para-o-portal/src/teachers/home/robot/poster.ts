import { deviceStore, keepIn } from '../device';

/* Until the robot wakes, its picture is in its place. The one that comes with the portal is of the
 * school's robot; this one is of the teacher's, taken the last time it was here. It stays on the device. */

const NAME = 'portal-do-professor-robo-retrato';
/** As in robot.css: how much larger than its place it is drawn. */
const [WIDE, TALL] = [1.4, 1.2];

/** The last picture taken on this device, if there is one. */
export const posterOf = () => deviceStore()?.getItem(NAME) ?? null;
/** Takes its picture, as it is now: small, and only of its place. */
export function keepPoster(from: HTMLCanvasElement) {
  if (!from.clientWidth || !from.clientHeight || document.hidden) return;
  const to = Object.assign(document.createElement('canvas'), { width: 296, height: 314 });
  // The whole of it over a smaller place: how many dots it has is only for who draws it to know.
  const [across, tall] = [296 * WIDE, 314 * TALL];
  to.getContext('2d')!.drawImage(from, (296 - across) / 2, 314 - tall, across, tall);
  const taken = to.toDataURL('image/webp', 0.82);
  // An older browser draws it along with the page, and leaves nothing to take.
  if (taken.length > 3000) keepIn(deviceStore(), NAME, taken);
}
/** Another teacher on the same device begins with the school's. */
export const forgetPoster = () => deviceStore()?.removeItem(NAME);
