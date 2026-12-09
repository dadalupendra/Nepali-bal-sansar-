/* Smart Scan: drag-and-drop crop editor (free, runs in the browser, no network).
   Pure geometry first (testable in Node), then a small pointer/touch editor.
   Crop values are stored as percentages of the ORIGINAL image, so the original upload is never changed.
   Rotation r is 0, 90, 180 or 270 degrees clockwise, the same as renderPage in smart-scan.js. */
(function(root){
'use strict';

/* Display point (u,v) in 0..1 of the rotated image -> point (x,y) in 0..1 of the original image. */
function toSource(u, v, r){
  switch (((r % 360) + 360) % 360){
    case 90: return { x: v, y: 1 - u };
    case 180: return { x: 1 - u, y: 1 - v };
    case 270: return { x: 1 - v, y: u };
    default: return { x: u, y: v };
  }
}
/* Inverse of toSource. */
function toDisplay(x, y, r){
  switch (((r % 360) + 360) % 360){
    case 90: return { u: 1 - y, v: x };
    case 180: return { u: 1 - x, v: 1 - y };
    case 270: return { u: y, v: 1 - x };
    default: return { u: x, v: y };
  }
}

/* Rect {x0,y0,x1,y1} in display coordinates (0..1) -> crop percentages of the original image. */
function rectToCrop(rect, r){
  const pts = [toSource(rect.x0, rect.y0, r), toSource(rect.x1, rect.y0, r), toSource(rect.x0, rect.y1, r), toSource(rect.x1, rect.y1, r)];
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { t: round1(y0 * 100), b: round1((1 - y1) * 100), l: round1(x0 * 100), r: round1((1 - x1) * 100) };
}
/* Crop percentages -> display rect for rotation r. */
function cropToRect(crop, r){
  const x0 = crop.l / 100, x1 = 1 - crop.r / 100, y0 = crop.t / 100, y1 = 1 - crop.b / 100;
  const pts = [toDisplay(x0, y0, r), toDisplay(x1, y0, r), toDisplay(x0, y1, r), toDisplay(x1, y1, r)];
  const us = pts.map(p => p.u), vs = pts.map(p => p.v);
  return { x0: Math.min(...us), y0: Math.min(...vs), x1: Math.max(...us), y1: Math.max(...vs) };
}
function round1(n){ return Math.round(n * 10) / 10; }

/* Keep a rect inside 0..1 and at least minSize wide/high. */
function clampRect(rect, minSize){
  const m = minSize === undefined ? 0.05 : minSize;
  let { x0, y0, x1, y1 } = rect;
  if (x0 > x1) [x0, x1] = [x1, x0];
  if (y0 > y1) [y0, y1] = [y1, y0];
  x0 = Math.max(0, Math.min(x0, 1)); x1 = Math.max(0, Math.min(x1, 1));
  y0 = Math.max(0, Math.min(y0, 1)); y1 = Math.max(0, Math.min(y1, 1));
  if (x1 - x0 < m){ if (x0 + m <= 1) x1 = x0 + m; else x0 = 1 - m; }
  if (y1 - y0 < m){ if (y0 + m <= 1) y1 = y0 + m; else y0 = 1 - m; }
  return { x0, y0, x1, y1 };
}
/* Move the whole rect by (dx,dy) in normalized units, staying inside the image. */
function moveRect(rect, dx, dy){
  const w = rect.x1 - rect.x0, h = rect.y1 - rect.y0;
  let x0 = rect.x0 + dx, y0 = rect.y0 + dy;
  x0 = Math.max(0, Math.min(x0, 1 - w)); y0 = Math.max(0, Math.min(y0, 1 - h));
  return { x0, y0, x1: x0 + w, y1: y0 + h };
}
/* Drag one handle: n, s, e, w, nw, ne, sw, se. */
function resizeRect(rect, handle, dx, dy, minSize){
  let { x0, y0, x1, y1 } = rect;
  if (handle.indexOf('w') >= 0) x0 += dx;
  if (handle.indexOf('e') >= 0) x1 += dx;
  if (handle.indexOf('n') >= 0) y0 += dy;
  if (handle.indexOf('s') >= 0) y1 += dy;
  return clampRect({ x0, y0, x1, y1 }, minSize);
}
/* Which handle (or 'move', or null) is under a point, with a tolerance in normalized units. */
function hitTest(rect, u, v, tol){
  const near = (a, b) => Math.abs(a - b) <= tol;
  const inX = u >= rect.x0 - tol && u <= rect.x1 + tol, inY = v >= rect.y0 - tol && v <= rect.y1 + tol;
  const left = near(u, rect.x0), right = near(u, rect.x1), top = near(v, rect.y0), bottom = near(v, rect.y1);
  if (top && left) return 'nw';
  if (top && right) return 'ne';
  if (bottom && left) return 'sw';
  if (bottom && right) return 'se';
  if (top && inX) return 'n';
  if (bottom && inX) return 's';
  if (left && inY) return 'w';
  if (right && inY) return 'e';
  if (u > rect.x0 && u < rect.x1 && v > rect.y0 && v < rect.y1) return 'move';
  return null;
}
function clampZoom(z){ return Math.max(1, Math.min(4, z)); }

const geometry = { toSource, toDisplay, rectToCrop, cropToRect, clampRect, moveRect, resizeRect, hitTest, clampZoom };

/* ---------- editor (needs the crop dialog markup in smart-scan.html) ---------- */
const HANDLE_PX = 22; /* touch-friendly hit area in CSS pixels */
const CURSORS = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', move: 'move' };

function open(opts){
  /* opts: { page, sourceCanvas(page)->canvas (original, unrotated), previewCanvas(page, rot, crop)->canvas, onApply(crop, rotation), t(key)->string } */
  const dlg = document.getElementById('ss-crop');
  const cv = document.getElementById('ss-crop-canvas');
  const pv = document.getElementById('ss-crop-preview');
  const status = document.getElementById('ss-crop-status');
  const ctx = cv.getContext('2d');
  const src = opts.sourceCanvas(opts.page);
  let rot = opts.page.rotation % 360;
  let rect = cropToRect(opts.page.crop, rot);
  let zoom = 1;
  let drag = null;
  const pointers = new Map();
  let pinchStart = null;
  let baseImg = null;

  function drawBase(){
    const r = ((rot % 360) + 360) % 360;
    const sw = r === 90 || r === 270;
    const maxSide = 1400;
    const k = Math.min(1, maxSide / Math.max(src.width, src.height));
    const w = Math.round((sw ? src.height : src.width) * k), h = Math.round((sw ? src.width : src.height) * k);
    baseImg = document.createElement('canvas');
    baseImg.width = w; baseImg.height = h;
    const g = baseImg.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2); g.rotate(r * Math.PI / 180);
    g.drawImage(src, -src.width * k / 2, -src.height * k / 2, src.width * k, src.height * k);
  }
  function fit(){
    const box = cv.parentElement;
    const avail = Math.max(200, Math.min(box.clientWidth || 360, 620));
    const ratio = baseImg.height / baseImg.width;
    cv.style.width = Math.round(avail * zoom) + 'px';
    cv.style.height = Math.round(avail * zoom * ratio) + 'px';
    cv.width = baseImg.width; cv.height = baseImg.height;
  }
  function draw(){
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(baseImg, 0, 0);
    const x0 = rect.x0 * cv.width, x1 = rect.x1 * cv.width, y0 = rect.y0 * cv.height, y1 = rect.y1 * cv.height;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, cv.width, y0); ctx.fillRect(0, y1, cv.width, cv.height - y1);
    ctx.fillRect(0, y0, x0, y1 - y0); ctx.fillRect(x1, y0, cv.width - x1, y1 - y0);
    ctx.strokeStyle = '#ffd400'; ctx.lineWidth = Math.max(2, cv.width / 300);
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = '#ffd400';
    const hs = Math.max(8, cv.width / 60);
    [[x0, y0], [x1, y0], [x0, y1], [x1, y1], [(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1], [x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]]
      .forEach(([x, y]) => ctx.fillRect(x - hs / 2, y - hs / 2, hs, hs));
    const crop = rectToCrop(rect, rot);
    status.textContent = opts.t('cropInfo', { t: crop.t, b: crop.b, l: crop.l, r: crop.r });
    drawPreview(crop);
  }
  function drawPreview(crop){
    const p = opts.previewCanvas(opts.page, rot, crop);
    pv.width = p.width; pv.height = p.height;
    pv.getContext('2d').drawImage(p, 0, 0);
  }
  function redraw(){ drawBase(); fit(); draw(); }

  function pointFromEvent(e){
    const b = cv.getBoundingClientRect();
    return { u: (e.clientX - b.left) / b.width, v: (e.clientY - b.top) / b.height, pxTol: HANDLE_PX / b.width };
  }
  function onDown(e){
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
    if (pointers.size === 2){
      const [a, b] = Array.from(pointers.values());
      pinchStart = { dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), zoom };
      drag = null; return;
    }
    const p = pointFromEvent(e);
    const hit = hitTest(rect, p.u, p.v, p.pxTol);
    if (hit){
      drag = { mode: hit, start: p, rect: Object.assign({}, rect) };
    } else {
      drag = { mode: 'new', start: p, rect: { x0: p.u, y0: p.v, x1: p.u, y1: p.v } };
      rect = { x0: p.u, y0: p.v, x1: p.u, y1: p.v };
    }
    cv.style.cursor = CURSORS[hit] || 'crosshair';
    e.preventDefault();
  }
  function onMove(e){
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, e);
    if (pointers.size === 2 && pinchStart){
      const [a, b] = Array.from(pointers.values());
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      zoom = clampZoom(pinchStart.zoom * d / Math.max(1, pinchStart.dist));
      fit(); draw(); return;
    }
    if (!drag) return;
    const p = pointFromEvent(e);
    const dx = p.u - drag.start.u, dy = p.v - drag.start.v;
    if (drag.mode === 'new') rect = clampRect({ x0: drag.start.u, y0: drag.start.v, x1: p.u, y1: p.v }, 0.03);
    else if (drag.mode === 'move') rect = moveRect(drag.rect, dx, dy);
    else rect = resizeRect(drag.rect, drag.mode, dx, dy, 0.03);
    draw();
  }
  function onUp(e){
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStart = null;
    if (drag){ drag = null; cv.style.cursor = 'default'; }
    draw();
  }
  function rotate(){
    const crop = rectToCrop(rect, rot);
    rot = (rot + 90) % 360;
    rect = cropToRect(crop, rot);
    redraw();
  }
  function reset(){
    rect = { x0: 0, y0: 0, x1: 1, y1: 1 };
    zoom = 1;
    redraw();
  }
  function apply(){
    const crop = rectToCrop(rect, rot);
    opts.onApply(crop, rot);
    close();
  }
  function close(){
    dlg.hidden = true;
    cv.removeEventListener('pointerdown', onDown);
    cv.removeEventListener('pointermove', onMove);
    cv.removeEventListener('pointerup', onUp);
    cv.removeEventListener('pointercancel', onUp);
    document.getElementById('ss-crop-rot').removeEventListener('click', rotate);
    document.getElementById('ss-crop-reset').removeEventListener('click', reset);
    document.getElementById('ss-crop-apply').removeEventListener('click', apply);
    document.getElementById('ss-crop-cancel').removeEventListener('click', close);
    document.getElementById('ss-crop-zoom-in').removeEventListener('click', zoomIn);
    document.getElementById('ss-crop-zoom-out').removeEventListener('click', zoomOut);
    if (opts.onClose) opts.onClose();
  }
  function zoomIn(){ zoom = clampZoom(zoom * 1.25); fit(); draw(); }
  function zoomOut(){ zoom = clampZoom(zoom / 1.25); fit(); draw(); }

  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
  document.getElementById('ss-crop-rot').addEventListener('click', rotate);
  document.getElementById('ss-crop-reset').addEventListener('click', reset);
  document.getElementById('ss-crop-apply').addEventListener('click', apply);
  document.getElementById('ss-crop-cancel').addEventListener('click', close);
  document.getElementById('ss-crop-zoom-in').addEventListener('click', zoomIn);
  document.getElementById('ss-crop-zoom-out').addEventListener('click', zoomOut);
  dlg.hidden = false;
  redraw();
  return { close };
}

const api = Object.assign({ open, HANDLE_PX }, geometry);
root.BalSmartCrop = api;
if (typeof module !== 'undefined' && module.exports) module.exports = geometry;
})(typeof window !== 'undefined' ? window : globalThis);
