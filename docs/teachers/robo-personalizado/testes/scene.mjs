// The portal's own scene (scene.ts), alive without a screen: time goes only when it is asked to.
import { createCanvas as glCanvas } from 'gl'; import { createCanvas, loadImage, fs, errors } from './kit.mjs';
let now = 0, queue = []; globalThis.performance = { now: () => now }; globalThis.requestAnimationFrame = (f) => (queue.push(f), queue.length); globalThis.cancelAnimationFrame = () => { queue = []; };
export const pass = (seconds) => { for (let t = 0; t < seconds; t += 0.12) { now += 120; const q = queue; queue = []; q.forEach((f) => f(now)); } };
export async function alive(M, w, h, dense = 2) {
  const cv = glCanvas(w * dense, h * dense); cv.style = {}; cv.addEventListener ??= () => {}; cv.removeEventListener ??= () => {};
  const get = cv.getContext.bind(cv); let gl; cv.getContext = (kind, more) => (gl ??= get(kind, { ...more, preserveDrawingBuffer: true }));
  const robot = M.mountRobot(cv, false, !!process.env.LIGHT); robot.fit(w, h, dense); robot.live(true);
  const take = () => { gl.finish(); const W = cv.width, H = cv.height, p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); const im = createCanvas(W, H), c = im.getContext('2d'), d = c.createImageData(W, H); for (let y = 0; y < H; y++) for (let k = 0; k < W; k++) { const o = ((H - 1 - y) * W + k) * 4, e = (y * W + k) * 4, al = p[o + 3]; d.data[e + 3] = al; for (let z = 0; z < 3; z++) d.data[e + z] = al ? Math.min(255, p[o + z] * 255 / al) : 0; } c.putImageData(d, 0, 0); return im; };
  return { robot, take };
}
export { createCanvas, loadImage, fs, errors };
