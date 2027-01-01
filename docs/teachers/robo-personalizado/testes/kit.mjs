import { createCanvas as glCanvas } from 'gl'; import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'; import fs from 'fs';
globalThis.self = globalThis; globalThis.OffscreenCanvas = function (w, h) { return createCanvas(w, h); };
globalThis.createImageBitmap = async () => createCanvas(1, 1);
globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => {};
export { createCanvas, loadImage, fs };
export const errors = []; console.error = (...a) => errors.push(a.join(' ').slice(0, 900)); console.warn = (...a) => errors.push('W ' + a.join(' ').slice(0, 300));
/** A renderer without a screen, and a way to take what it drew. */
export function studio(T, RoomEnvironment, w, h, dense = 1.5) {
  const cv = glCanvas(Math.round(w * dense), Math.round(h * dense)); cv.style = {}; cv.addEventListener ??= () => {}; cv.removeEventListener ??= () => {};
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  const R = new T.WebGLRenderer({ canvas: cv, context: gl, antialias: true, alpha: true }); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 0.94; R.setPixelRatio(dense); R.setSize(w, h, false);
  const S = new T.Scene(), P = new T.PMREMGenerator(R); S.environment = P.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.55;
  const sun = new T.DirectionalLight('#fff4df', 2.1), rim = new T.DirectionalLight('#8fb4ff', 1.6); sun.position.set(-1.4, 2.6, 2.4); rim.position.set(2, 1.4, -1.6); S.add(sun, rim);
  const cam = new T.PerspectiveCamera(20, w / h, 0.2, 30);
  const take = () => { R.render(S, cam); gl.finish(); const W = cv.width, H = cv.height, p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); const im = createCanvas(W, H), c = im.getContext('2d'), d = c.createImageData(W, H); for (let y = 0; y < H; y++) for (let k = 0; k < W; k++) { const o = ((H - 1 - y) * W + k) * 4, e = (y * W + k) * 4, al = p[o + 3]; d.data[e + 3] = al; for (let z = 0; z < 3; z++) d.data[e + z] = al ? Math.min(255, p[o + z] * 255 / al) : 0; } c.putImageData(d, 0, 0); return im; };
  const aim = (middle, tall, side = 0, away = 4.2) => { cam.position.set(side, middle + 0.34, away); cam.lookAt(side, middle, 0); cam.zoom = 2 * away * Math.tan(Math.PI / 18) / tall; cam.updateProjectionMatrix(); };
  return { R, S, cam, take, aim, gl };
}
