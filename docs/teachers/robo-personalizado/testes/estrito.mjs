// The canvas of a browser refuses what the one of these tests lets by: this makes it refuse the same.
const bad = (kind, what) => { const e = new Error(what); e.name = kind; throw e; };
const COLOR = /^(#[0-9a-f]{3,4}|#[0-9a-f]{6}|#[0-9a-f]{8}|(rgb|hsl)a?\([^)]*\)|[a-z]+)$/i;
const gradient = (g) => { const was = g.addColorStop.bind(g); g.addColorStop = (at, color) => { if (!(at >= 0 && at <= 1)) bad('IndexSizeError', 'addColorStop ' + at); if (!COLOR.test(String(color))) bad('SyntaxError', 'addColorStop ' + color); return was(at, color); }; return g; };
export function strict(canvas) {
  const get = canvas.getContext.bind(canvas); let mine;
  canvas.getContext = (kind, more) => {
    if (kind !== '2d') return get(kind, more); if (mine) return mine; const pen = (mine = get(kind, more)); const over = (name, test) => { const was = pen[name].bind(pen); pen[name] = (...a) => { test(...a); return was(...a); }; };
    const under = (name, ...r) => r.forEach((v) => v < 0 && bad('IndexSizeError', `${name}: radius ${v}`)), fine = (name, a) => a.forEach((v) => typeof v === 'number' && !Number.isFinite(v) && bad('NotFinite', `${name} ${a}`));
    over('arc', (...a) => (fine('arc', a), under('arc', a[2]))); over('ellipse', (...a) => (fine('ellipse', a), under('ellipse', a[2], a[3]))); over('arcTo', (...a) => under('arcTo', a[4])); over('roundRect', (...a) => under('roundRect', ...[a[4]].flat().filter((v) => typeof v === 'number')));
    for (const name of ['lineTo', 'moveTo', 'fillRect', 'quadraticCurveTo', 'bezierCurveTo', 'translate', 'scale', 'rotate']) over(name, (...a) => fine(name, a));
    over('drawImage', (from) => { if (!from) bad('TypeError', 'drawImage of nothing'); if (!from.width || !from.height) bad('InvalidStateError', 'drawImage of an empty canvas'); });
    const radial = pen.createRadialGradient.bind(pen); pen.createRadialGradient = (...a) => (a.some((v) => !Number.isFinite(v)) && bad('TypeError', 'radial ' + a), under('radial', a[2], a[5]), gradient(radial(...a))); const linear = pen.createLinearGradient.bind(pen); pen.createLinearGradient = (...a) => (a.some((v) => !Number.isFinite(v)) && bad('TypeError', 'linear ' + a), gradient(linear(...a)));
    for (const name of ['createImageData', 'getImageData']) { const was = pen[name].bind(pen); pen[name] = (...a) => { const [w, h] = a.slice(-2); if (!w || !h) bad('IndexSizeError', name); return was(...a); }; }
    return pen;
  };
  return canvas;
}
