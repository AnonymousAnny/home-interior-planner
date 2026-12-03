'use strict';

let view3dOpts = {
  floors: 'both',
  showRoof: false,
  tinRoof: true,
  cutWalls: true,
  yaw: -0.58,
  pitch: 0.74,
  zoom: 0.86,
  panX: 0,
  panY: 0,
  panZ: 0
};
let view3dGl = null;
let view3dDrag = null;
let view3dLastKey = '';
let view3dBuffers = null;

function hexRgb(hex, mul = 1) {
  const n = parseInt(hex.replace('#', ''), 16);
  const clamp01 = v => Math.max(0, Math.min(1, v));
  return [clamp01(((n >> 16) & 255) / 255 * mul), clamp01(((n >> 8) & 255) / 255 * mul), clamp01((n & 255) / 255 * mul)];
}

function makeMat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1
  ]);
}

function makeMat4Perspective(fovRad, aspect, near, far) {
  const f = 1 / Math.tan(fovRad / 2), nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0
  ]);
}

function mulMat4(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  return o;
}

class Scene3DBuilder {
  constructor(cx, cy) {
    this.cx = cx;
    this.cy = cy;
    this.pos = [];
    this.nrm = [];
    this.col = [];
    this.edgePos = [];
    this.objGroups = {};
    this.curGroup = 'House';
  }
  setGroup(name) {
    this.curGroup = name;
    if (!this.objGroups[name]) this.objGroups[name] = [];
  }
  pt(xIn, yTopIn, zUpIn) {
    return [xIn - this.cx, zUpIn, yTopIn - this.cy];
  }
  addQuad(p0, p1, p2, p3, rgb, addEdges = true) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    for (const p of [p0, p1, p2, p0, p2, p3]) {
      this.pos.push(p[0], p[1], p[2]);
      this.nrm.push(nx, ny, nz);
      this.col.push(rgb[0], rgb[1], rgb[2]);
    }
    this.objGroups[this.curGroup].push([p0, p1, p2, p3]);
    if (addEdges) {
      for (const [a, b] of [[p0, p1], [p1, p2], [p2, p3], [p3, p0]]) {
        this.edgePos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
    }
  }
  addBox(x, yTop, zBot, w, d, h, hex, topHex = null, addEdges = true) {
    if (w <= 0.05 || d <= 0.05 || h <= 0.05) return;
    const rgb = hexRgb(hex), topRgb = topHex ? hexRgb(topHex) : hexRgb(hex, 1.04);
    const x0 = x - this.cx, x1 = x + w - this.cx;
    const y0 = zBot, y1 = zBot + h;
    const z0 = yTop - this.cy, z1 = yTop + d - this.cy;
    const p000 = [x0, y0, z0], p100 = [x1, y0, z0], p101 = [x1, y0, z1], p001 = [x0, y0, z1];
    const p010 = [x0, y1, z0], p110 = [x1, y1, z0], p111 = [x1, y1, z1], p011 = [x0, y1, z1];
    this.addQuad(p010, p011, p111, p110, topRgb, addEdges); // +Y top
    this.addQuad(p000, p100, p101, p001, rgb, false);       // -Y bottom
    this.addQuad(p001, p101, p111, p011, rgb, addEdges);    // +Z south
    this.addQuad(p100, p000, p010, p110, rgb, addEdges);    // -Z north
    this.addQuad(p101, p100, p110, p111, rgb, addEdges);    // +X east
    this.addQuad(p000, p001, p011, p010, rgb, addEdges);    // -X west
  }
  addWallSpan(x1, y1, x2, y2, zBase, hTotal, thick, openings, wallHex, capHex) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 0.1) return;
    const horiz = Math.abs(dx) >= Math.abs(dy);
    const sorted = [...openings].sort((a, b) => a.t0 - b.t0);
    const addSlice = (t0, t1, z0, z1, hex, cap, edges = true) => {
      if (t1 - t0 < 0.05 || z1 - z0 < 0.05) return;
      if (horiz) {
        const ax = Math.min(x1, x2) + t0;
        this.addBox(ax, y1 - thick / 2, z0, t1 - t0, thick, z1 - z0, hex, cap, edges);
      } else {
        const ay = Math.min(y1, y2) + t0;
        this.addBox(x1 - thick / 2, ay, z0, thick, t1 - t0, z1 - z0, hex, cap, edges);
      }
    };
    let cursor = 0;
    for (const op of sorted) {
      const a = clamp(op.t0, 0, len), b = clamp(op.t1, a, len);
      addSlice(cursor, a, zBase, zBase + hTotal, wallHex, capHex);
      if (op.kind === 'win') {
        const sill = Math.min(op.sill ?? 34, Math.max(16, hTotal - 20));
        const head = Math.min(op.head ?? 82, hTotal);
        addSlice(a, b, zBase, zBase + sill, wallHex, '#9eb5b8');
        addSlice(a, b, zBase + sill, zBase + head, '#b8dce0', '#8faeb3', true);
        addSlice(a, b, zBase + head, zBase + hTotal, wallHex, capHex);
      } else {
        const dHead = Math.min(op.head ?? (op.kind === 'arch' ? 92 : 84), hTotal);
        addSlice(a, b, zBase + dHead, zBase + hTotal, wallHex, capHex);
        if (op.kind === 'door' || op.kind === 'balcony') {
          const swingCol = op.kind === 'balcony' ? '#a4c8c9' : '#c7ab88';
          const leafLen = Math.min(b - a, op.leafSpan ?? (b - a));
          if (horiz) {
            const hx = op.hingeEnd ? Math.min(x1, x2) + b : Math.min(x1, x2) + a;
            this.addBox(hx - 0.8, y1 + (op.outward ? -leafLen : 0), zBase, 1.6, leafLen, dHead, swingCol, swingCol, true);
          } else {
            const hy = op.hingeEnd ? Math.min(y1, y2) + b : Math.min(y1, y2) + a;
            this.addBox(x1 + (op.outward ? 0 : -leafLen), hy - 0.8, zBase, leafLen, 1.6, dHead, swingCol, swingCol, true);
          }
        }
      }
      cursor = Math.max(cursor, b);
    }
    addSlice(cursor, len, zBase, zBase + hTotal, wallHex, capHex);
  }
}

function addTinSheetRoof(b, x0, y0, x1, y1, z0, z1, thick = 1.4, ribStep = 12) {
  const topCol = hexRgb('#8fa3a9'), botCol = hexRgb('#73868c'), edgeCol = hexRgb('#62757b'), ribCol = hexRgb('#758a91');
  const t00 = b.pt(x0, y0, z0), t10 = b.pt(x1, y0, z1), t11 = b.pt(x1, y1, z1), t01 = b.pt(x0, y1, z0);
  const b00 = b.pt(x0, y0, z0 - thick), b10 = b.pt(x1, y0, z1 - thick), b11 = b.pt(x1, y1, z1 - thick), b01 = b.pt(x0, y1, z0 - thick);
  b.addQuad(t00, t01, t11, t10, topCol, true);
  b.addQuad(b00, b10, b11, b01, botCol, false);
  b.addQuad(b01, b11, t11, t01, edgeCol, true);
  b.addQuad(b10, b00, t00, t10, edgeCol, true);
  b.addQuad(b11, b10, t10, t11, edgeCol, true);
  b.addQuad(b00, b01, t01, t00, edgeCol, true);
  for (let yr = y0 + ribStep * 0.5; yr <= y1 - 2.5; yr += ribStep) {
    const r00 = b.pt(x0 + 0.4, yr - 1.1, z0 + 0.7), r10 = b.pt(x1 - 0.4, yr - 1.1, z1 + 0.7);
    const r11 = b.pt(x1 - 0.4, yr + 1.1, z1 + 0.7), r01 = b.pt(x0 + 0.4, yr + 1.1, z0 + 0.7);
    b.addQuad(r00, r01, r11, r10, ribCol, true);
  }
}

function addFurn3D(b, x, y, w, h, zBase, id, fullObj, opts = view3dOpts) {
  const cut = opts.cutWalls ?? view3dOpts.cutWalls;
  const showTinRoof = opts.tinRoof !== false;
  const maxZ = z => cut ? Math.min(z, 43) : z;
  const rotBox = (lx, ly, lw, lh, z0, zh, col, top = null) => {
    const r = fullObj.r || 0;
    const rw = r % 180 ? lh : lw, rh = r % 180 ? lw : lh;
    let bx = x + lx, by = y + ly;
    if (r === 90) { bx = x + (fullObj.h - ly - lh); by = y + lx; }
    else if (r === 180) { bx = x + (fullObj.w - lx - lw); by = y + (fullObj.h - ly - lh); }
    else if (r === 270) { bx = x + ly; by = y + (fullObj.w - lx - lw); }
    const zStart = Math.min(z0, cut ? 38 : z0);
    const zTop = maxZ(z0 + zh);
    b.addBox(bx, by, zBase + zStart, rw, rh, Math.max(1.5, zTop - zStart), col, top);
  };
  if (id === 'bed' || id === 'bed1' || id === 'bed2' || id === 'tvBed' || id === 'f1Bed3') {
    const fw = fullObj.w, fh = fullObj.h;
    rotBox(0, 0, fw, fh, 0, 14, '#8d6f54', '#c5ab8e');
    rotBox(1.5, 1.5, fw - 3, fh - 3, 14, 7, '#f4efe3', '#f4efe3');
    rotBox(1.5, fh * 0.28, fw - 3, fh * 0.70, 21, 1.5, '#deb49b', '#deb49b');
    rotBox(0, 0, fw, 3.5, 14, 24, '#7d6249', '#957759');
    const pw = (fw - 11) / 2;
    rotBox(4, 5, pw, 12, 21, 4, '#fff9eb', '#fff9eb');
    rotBox(fw - 4 - pw, 5, pw, 12, 21, 4, '#fff9eb', '#fff9eb');
    if (id === 'bed') {
      // Smoked-oak surround + sage upholstered headboard panel
      rotBox(-9, 0, fw + 18, 2.5, 0, 82, '#735340', '#87654c');
      rotBox(-2.5, 2.5, fw + 5, 2.5, 22, 42, '#8b9b82', '#9fb096');
    }
    return;
  }
  if (id === 'desk') {
    rotBox(0, 0, 84, 24, 28, 2, '#9a7e60', '#b39574');
    rotBox(1, 1, 3, 22, 0, 28, '#685542');
    rotBox(80, 1, 3, 22, 0, 28, '#685542');
    rotBox(15, 7, 18, 2.5, 32, 12, '#2d3b35');
    rotBox(51, 7, 18, 2.5, 32, 12, '#2d3b35');
    return;
  }
  if (id === 'chair1' || id === 'chair2' || id === 'tvChair' || id === 'tvChair2') {
    const fw = fullObj.w, fh = fullObj.h;
    rotBox(2, 2, fw - 4, fh - 4, 14, 4, '#9eb39e', '#cad8c8');
    rotBox(2, 0, fw - 4, 5, 18, 16, '#849b85', '#9eb39e');
    rotBox(0, 2, 3, fh - 5, 18, 8, '#778f78');
    rotBox(fw - 3, 2, 3, fh - 5, 18, 8, '#778f78');
    rotBox(fw / 2 - 2, fh / 2 - 2, 4, 4, 0, 14, '#596b59');
    return;
  }
  if (id === 'wardrobe' || id === 'f1Bed3Ward') {
    b.addBox(x, y, zBase, w, h, view3dOpts.cutWalls ? 42 : 86, '#cfc2a6', '#ded1b4');
    return;
  }
  if (id === 'vanity') {
    rotBox(0, 0, fullObj.w, fullObj.h, 24, 2, '#cba9a8', '#e3c7c6');
    rotBox(1, 1, 2, fullObj.h - 2, 0, 24, '#8d7372');
    rotBox(fullObj.w - 3, 1, 2, fullObj.h - 2, 0, 24, '#8d7372');
    rotBox(4, 0.5, 16, 1.5, view3dOpts.cutWalls ? 27 : 36, view3dOpts.cutWalls ? 16 : 26, '#c7dfe2', '#dceef0');
    return;
  }
  if (id === 'kitchen') {
    b.addBox(x, y, zBase, w, h, 34, '#c7d6c5', '#d5e2d3');
    b.addBox(x + 3, y + h * 0.55, zBase + 34, w - 7, 22, 1.5, '#33403c');
    return;
  }
  if (id === 'tvTable') {
    b.addBox(x, y, zBase, w, h, 24, '#cfbda0', '#dfd2bc');
    b.addBox(x + w * 0.65, y + 4, zBase + 24, 2.5, h - 8, view3dOpts.cutWalls ? 18 : 22, '#24302c');
    return;
  }
  if (id === 'tvFridge') {
    b.addBox(x, y, zBase, w, h, view3dOpts.cutWalls ? 42 : 62, '#d0dce1', '#e5eef2');
    return;
  }
  if (id === 'dining') {
    b.addBox(x + 2, y + 6, zBase + 28, w - 4, h - 12, 2, '#d5bf9c', '#ead9bc');
    b.addBox(x + 5, y + 9, zBase, 3, 3, 28, '#8d7455');
    b.addBox(x + w - 8, y + h - 12, zBase, 3, 3, 28, '#8d7455');
    b.addBox(x + 5, y + h - 12, zBase, 3, 3, 28, '#8d7455');
    b.addBox(x + w - 8, y + 9, zBase, 3, 3, 28, '#8d7455');
    const xs = w >= 54 ? [x + w * 0.2 - 6, x + w * 0.5 - 6, x + w * 0.8 - 6] : [x + w * 0.28 - 6, x + w * 0.72 - 6];
    for (const cx of xs) {
      b.addBox(cx, y, zBase, 12, 6, 18, '#b5c7b2');
      b.addBox(cx, y + 0.5, zBase + 18, 12, 2, 14, '#889e86');
      b.addBox(cx, y + h - 6, zBase, 12, 6, 18, '#b5c7b2');
      b.addBox(cx, y + h - 2.5, zBase + 18, 12, 2, 14, '#889e86');
    }
    return;
  }
  if (id === 'diningBasin') {
    b.addBox(x + 0.5, y + 0.5, zBase, w - 1, h - 1, 31, '#b6a183', '#cab79b');
    b.addBox(x, y, zBase + 31, w, h, 2, '#dfd3be', '#ebe4d6');
    b.addBox(x + w * 0.22, y + 2.5, zBase + 33, w * 0.56, h - 6, 3.5, '#f2f7f8', '#ffffff');
    b.addBox(x + w * 0.48, y + h - 4, zBase + 36, 2, 2.5, 5, '#7f8c8d');
    b.addBox(x + 3, y + h - 1.5, zBase + (cut ? 34 : 38), w - 6, 1.5, cut ? 10 : 28, '#bcd8de', '#dcf0f4');
    return;
  }
  if (id === 'washer') {
    b.addBox(x, y, zBase, w, h, 34, '#cfdbde', '#e3ecef');
    return;
  }
  if (id === 'reservoir') {
    b.addBox(x, y + 1, zBase, w, h * 0.40, 28, '#dce9ec', '#eef6f8');
    b.addBox(x, y + h * 0.43, zBase, w, h * 0.56, 36, '#9ac1cc', '#cbe0e4');
    return;
  }
  if (id === 'bikeShed') {
    const fh = house.floorH || 120;
    const eaveH = showTinRoof ? Math.max(96, fh - 8) : 46;
    const ridgeH = showTinRoof ? Math.max(106, fh + 2) : 46;
    const sideH = cut ? 42 : Math.max(30, eaveH - 4);
    b.addBox(x, y, zBase, w, h, 1.5, '#cfd4cf', '#e1e5e0');
    for (const [px, py, ph] of [
      [x + 1, y + 1, ridgeH - 1.5],
      [x + 1, y + h - 4, ridgeH - 1.5],
      [x + w - 4, y + 1, eaveH - 1.5],
      [x + w - 4, y + h - 4, eaveH - 1.5]
    ]) {
      b.addBox(px, py, zBase + 1.5, 3, 3, ph, '#4c5b50', '#607264');
    }
    // South corrugated tin cladding (cut at 42" in cutaway so parked bikes remain clearly visible) + low west skirt + roof tie purlins
    b.addBox(x + 1.5, y + h - 2.5, zBase + 1.5, w - 3, 2, sideH, '#97a8ae', '#75888e');
    b.addBox(x + 0.5, y + 4, zBase + 1.5, 1.8, h - 8, 24, '#8b9ca2', '#708288');
    if (showTinRoof) {
      b.addBox(x + 3.5, y + 1, zBase + eaveH - 4.5, w - 7, 2, 4, '#6a7d84', '#7f939a');
      b.addBox(x + w - 3, y + 3, zBase + eaveH - 3.5, 2, h - 6, 3.5, '#6a7d84', '#7f939a');
      b.addBox(x + 1.5, y + h - 3, zBase + eaveH - 4.5, w - 4, 2, 4, '#6a7d84', '#7f939a');
    }
    const nBikes = h >= 68 ? 2 : 1;
    const ys = nBikes === 2 ? [y + h * 0.34, y + h * 0.72] : [y + h * 0.54];
    const bl = Math.min(54, w * 0.68), bx0 = x + (w - bl) / 2;
    for (const cy of ys) {
      b.addBox(bx0, cy - 2, zBase + 1.5, 13, 4, 13, '#2b3430', '#3d4a44');
      b.addBox(bx0 + bl - 13, cy - 2, zBase + 1.5, 13, 4, 13, '#2b3430', '#3d4a44');
      b.addBox(bx0 + 10, cy - 3.5, zBase + 9, bl - 20, 7, 13, '#4c6257', '#617a6e');
      b.addBox(bx0 + 14, cy - 4, zBase + 22, bl * 0.38, 8, 4, '#7d5f46', '#947357');
      b.addBox(bx0 + bl - 16, cy - 9, zBase + 25, 2.5, 18, 3, '#333f39');
    }
    if (showTinRoof) {
      addTinSheetRoof(b, x - 2, y - 2, x + w + 2, y + h + 2, zBase + ridgeH, zBase + eaveH, 1.4, 12);
    }
    return;
  }
  if (id === 'f1LivingSofa') {
    b.addBox(x, y, zBase, w, h, 16, '#9eb39e', '#c6d5c5');
    b.addBox(x, y + h - 7, zBase + 16, w, 7, 16, '#849b85');
    return;
  }
  if (id === 'f1Lounge') {
    b.addBox(x, y, zBase, w, h, 32, '#cad8c4', '#dce6d8');
    return;
  }
  if (id === 'homeTemple') {
    b.addBox(x, y, zBase, w, h, 24, '#c9aa76', '#e6d3ad');
    b.addBox(x + 2, y + 2, zBase + 24, w - 4, h - 4, 14, '#efe1be', '#caa86f');
    b.addBox(x + 4, y + 4, zBase + 38, w - 8, h - 8, 5, '#d4af6e', '#99743a');
    return;
  }
  if (id === 'tvAC' || id === 'bed2AC') {
    const acZ = view3dOpts.cutWalls ? 36 : 88;
    b.addBox(x, y, zBase + acZ, w, h, 10, '#d7e6ea', '#eef5f7');
  }
}

function buildHouse3DScene(opts = view3dOpts) {
  const g = houseGeometry();
  const z = g.zones;
  const b = new Scene3DBuilder(g.totalW / 2, g.totalH / 2);
  const fh = house.floorH;
  const wh = opts.cutWalls ? 46 : fh;
  const showG = opts.floors === 'both' || opts.floors === 'ground';
  const show1 = opts.floors === 'both' || opts.floors === 'first';
  const noInt = opts.noInteriors ?? (typeof municipalityMode !== 'undefined' && municipalityMode);
  const bedX0 = g.leftW + HOUSE_RIGHT.kitchenW;
  const bedRightX = bedX0 + ROOM.w;

  if (showG) {
    const resDoorY = Math.min(g.upperLeftH - 28, Math.max(g.reservoirY + 2, g.upperLeftH - 28));
    if (house.showSite !== false) {
      const stp = g.site;
      const bwH = opts.cutWalls ? 18 : 30;
      b.setGroup('Surrounding_Plot_Garden_And_Lanes');
      if (g.backGardenW > 0) {
        b.addBox(stp.plotX0, stp.plotY0, -5.5, g.backGardenW, stp.plotH, 5.5, '#bdd3a2', '#d7e7c4');
        for (const [sx0, sy0] of [[-28, -20], [-28, 12], [-28, 44], [-28, 74], [-28, 96], [-54, 96]]) {
          if (sx0 >= stp.plotX0 + 8 && sy0 >= stp.plotY0 + 6) b.addBox(sx0, sy0, 0, 14, 10, 1, '#cfc8b6', '#e0dac9');
        }
        for (const [bx, by, br] of [[-98, -6, 14], [-104, 48, 16], [-94, 128, 15], [-100, 198, 16], [-72, 240, 13]]) {
          if (bx >= stp.plotX0 + 10 && by >= stp.plotY0 + 10 && by <= stp.plotY1 - 10) {
            b.addBox(bx - br * 0.65, by - br * 0.65, 0, br * 1.3, br * 1.3, 18, '#71915d', '#8fb178');
          }
        }
      }
      if (g.northLaneW > 0) {
        b.addBox(0, stp.plotY0, -5.5, g.totalW + g.frontYardW, g.northLaneW, 5.5, '#ddd7c9', '#ece8dc');
      }
      if (g.southDrainW > 0) {
        b.addBox(0, g.totalH, -6.5, g.totalW + g.frontYardW, g.southDrainW, 5.5, '#cdd0c9', '#dbddd7');
        b.addBox(18, g.totalH + g.southDrainW * 0.34, -1.0, g.totalW + g.frontYardW - 24, 2.2, 2.0, '#5a889e', '#6f9eb5');
        b.addBox(18, g.totalH + g.southDrainW * 0.64, -1.0, g.totalW + g.frontYardW - 24, 3.2, 2.2, '#626a65', '#78807a');
        for (const cxp of [g.utilityW + g.bath1W * 0.42, g.utilityW + g.bath1W + g.bath2W * 0.58]) {
          b.addBox(cxp - 6, g.totalH + g.southDrainW * 0.48 - 5, -0.5, 12, 10, 2.5, '#a6ada7', '#c5cbc5');
        }
      }
      if (g.frontYardW > 0) {
        b.addBox(g.totalW, 0, -5.5, g.frontYardW, g.totalH, 5.5, '#e2dfd4', '#efece2');
      }
      // Low perimeter compound wall along back, north & south boundaries (open at east front gate)
      b.addBox(stp.plotX0, stp.plotY0, -5, 4, stp.plotH, bwH, '#d8d4c8', '#566457');
      b.addBox(stp.plotX0, stp.plotY0, -5, stp.plotW, 4, bwH, '#d8d4c8', '#566457');
      b.addBox(stp.plotX0, stp.plotY1 - 4, -5, stp.plotW, 4, bwH, '#d8d4c8', '#566457');
    }
    b.setGroup('Ground_Slab_And_Floors');
    b.addBox(g.utilityW, 0, -6, g.coreW + HOUSE_RIGHT.totalW, g.totalH, 6, '#dcd9cd', '#efece2');
    b.addBox(0, 0, -5, g.utilityW, g.totalH, 5, '#d5dad6', '#e6eae6');
    b.addBox(g.blueX, 0, 0, g.blueW, g.upperLeftH, 0.35, '#ebeae0', '#ebeae0', false);
    b.addBox(z.veranda.x, 0, 0, z.veranda.w, z.veranda.h, 0.35, '#dde8dc', '#dde8dc', false);
    b.addBox(z.bath1.x, z.bath1.y, 0, g.bath1W + g.bath2W, g.bathH, 0.35, '#e2eff2', '#e2eff2', false);

    b.setGroup('Ground_Walls_And_Openings');
    const mainY = clamp(house.mainDoorY, 0, Math.max(0, HOUSE_RIGHT.topH - house.mainDoorW));
    const mainW = clamp(house.mainDoorW, 12, HOUSE_RIGHT.topH);
    const sideX = clamp(house.sideDoorX, 0, Math.max(0, g.blueW - house.sideDoorW));
    const sideW = clamp(house.sideDoorW, 12, g.blueW);
    const verWin = mainY >= 24 ? [{ kind: 'win', t0: Math.max(8, mainY - 46), t1: mainY - 4, sill: 32, head: 84 }] : [];

    // Ground concrete outer & interior walls (10" exterior, 5" internal)
    b.addWallSpan(g.utilityW, 0, g.totalW, 0, 0, wh, 9, [
      { kind: 'door', t0: g.blueX - g.utilityW + sideX, t1: g.blueX - g.utilityW + sideX + sideW, leafSpan: sideW / 2, outward: true },
      { kind: 'win', t0: g.leftW - g.utilityW + 14, t1: g.leftW - g.utilityW + 52, sill: 38, head: 82 },
      { kind: 'win', t0: g.leftW - g.utilityW + HOUSE_RIGHT.kitchenW + 88, t1: g.leftW - g.utilityW + HOUSE_RIGHT.kitchenW + 136, sill: 34, head: 82 }
    ], '#e9e6dc', '#35483e');
    b.addWallSpan(g.utilityW, g.totalH, g.totalW, g.totalH, 0, wh, 9, [
      { kind: 'win', t0: g.bath1W * 0.35, t1: g.bath1W * 0.35 + 22, sill: 56, head: 84 },
      { kind: 'win', t0: g.bath1W + g.bath2W * 0.35, t1: g.bath1W + g.bath2W * 0.35 + 22, sill: 56, head: 84 },
      { kind: 'win', t0: g.coreW + 50, t1: g.coreW + 106, sill: 34, head: 82 },
      { kind: 'win', t0: g.coreW + HOUSE_RIGHT.bed1W + 50, t1: g.coreW + HOUSE_RIGHT.bed1W + 106, sill: 34, head: 82 }
    ], '#e9e6dc', '#35483e');
    b.addWallSpan(g.utilityW, 0, g.utilityW, g.totalH, 0, wh, 9, [
      { kind: 'door', t0: resDoorY, t1: resDoorY + 26, head: 70 }
    ], '#e9e6dc', '#35483e');
    b.addWallSpan(g.totalW, 0, g.totalW, g.totalH, 0, wh, 9, [
      ...verWin,
      { kind: 'door', t0: mainY, t1: mainY + mainW, leafSpan: mainW / 2, outward: true },
      { kind: 'win', t0: HOUSE_RIGHT.topH + 38, t1: HOUSE_RIGHT.topH + 82, sill: 34, head: 82 }
    ], '#e9e6dc', '#35483e');
    b.addWallSpan(g.leftW, 0, g.leftW, g.totalH, 0, wh, 6, [{ kind: 'arch', t0: 76, t1: 110, head: 90 }], '#ebe8df', '#44594d');
    b.addWallSpan(g.leftW + HOUSE_RIGHT.kitchenW, 0, g.leftW + HOUSE_RIGHT.kitchenW, HOUSE_RIGHT.topH, 0, wh, 5, [
      { kind: 'door', t0: 87, t1: 111, hingeEnd: true }
    ], '#ebe8df', '#44594d');
    b.addWallSpan(g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, 0, g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, HOUSE_RIGHT.topH, 0, wh, 5, [
      { kind: 'win', t0: 14, t1: 52, sill: 34, head: 82 },
      { kind: 'door', t0: HOUSE_RIGHT.topH - 32, t1: HOUSE_RIGHT.topH - 2, hingeEnd: true }
    ], '#ebe8df', '#44594d');
    b.addWallSpan(g.leftW, HOUSE_RIGHT.topH, g.totalW, HOUSE_RIGHT.topH, 0, wh, 5, [
      { kind: 'door', t0: 40, t1: 70, hingeEnd: true },
      { kind: 'door', t0: HOUSE_RIGHT.totalW - 33, t1: HOUSE_RIGHT.totalW - 3, hingeEnd: true }
    ], '#ebe8df', '#44594d');
    b.addWallSpan(g.leftW + HOUSE_RIGHT.bed1W, HOUSE_RIGHT.topH, g.leftW + HOUSE_RIGHT.bed1W, g.totalH, 0, wh, 5, [
      { kind: 'door', t0: 4, t1: 32, outward: true }
    ], '#ebe8df', '#44594d');
    const b1Span = Math.min(26, g.bath1W - 8), b1T1 = g.bath1W - 3;
    const b2MinT = Math.max(g.blueX, g.utilityW + g.bath1W) - g.utilityW + 2, b2T1 = g.coreW - 3;
    const b2Openings = b2T1 - b2MinT >= 24 ? [{ kind: 'door', t0: b2T1 - Math.min(26, b2T1 - b2MinT - 2), t1: b2T1, hingeEnd: true }] : [];
    b.addWallSpan(g.utilityW, g.upperLeftH, g.leftW, g.upperLeftH, 0, wh, 5, [
      { kind: 'door', t0: Math.max(4, b1T1 - b1Span), t1: b1T1, hingeEnd: true },
      ...b2Openings
    ], '#ebe8df', '#44594d');
    b.addWallSpan(g.utilityW + g.bath1W, g.upperLeftH, g.utilityW + g.bath1W, g.totalH, 0, wh, 5, [], '#ebe8df', '#44594d');

    b.setGroup('Tin_Shed_Bay');
    const tinH = opts.cutWalls ? wh : Math.max(96, fh - 7);
    const tinDoorY = Math.min(82, g.reservoirY - 34);
    b.addWallSpan(0, 0, 0, g.totalH, 0, tinH, 5, [
      { kind: 'win', t0: 16, t1: 48, sill: 28, head: 42 },
      { kind: 'door', t0: tinDoorY, t1: tinDoorY + 26, outward: true }
    ], '#dce2df', '#617275');
    b.addBox(0, 0, 0, g.utilityW, 4, tinH, '#dce2df', '#617275');
    b.addBox(0, g.totalH - 4, 0, g.utilityW, 4, tinH, '#dce2df', '#617275');
    b.addWallSpan(0, g.reservoirY, g.utilityW, g.reservoirY, 0, tinH, 4, [{ kind: 'door', t0: 14, t1: 36 }], '#dce2df', '#617275');
    if (opts.tinRoof !== false) {
      const tinEaveZ = fh - 6;
      const tinRidgeZ = fh + 6;
      if (opts.cutWalls) {
        // Slender posts & eave purlins raise corrugated tin roof to 1st-floor height while keeping washer/wash/reservoir visible below
        for (const [px, py, pz] of [
          [0, 0, tinEaveZ],
          [0, g.reservoirY - 1.5, tinEaveZ],
          [0, g.totalH - 3, tinEaveZ],
          [g.utilityW - 3, 0, tinRidgeZ],
          [g.utilityW - 3, g.reservoirY - 1.5, tinRidgeZ],
          [g.utilityW - 3, g.totalH - 3, tinRidgeZ]
        ]) {
          b.addBox(px, py, wh, 3, 3, pz - wh - 1, '#4c5b50', '#607264');
        }
        b.addBox(0, 0, tinEaveZ - 4, 2.5, g.totalH, 3, '#6a7d84', '#7f939a');
        b.addBox(g.utilityW - 3, 0, tinRidgeZ - 4, 2.5, g.totalH, 3, '#6a7d84', '#7f939a');
      }
      addTinSheetRoof(b, -3.5, -2, g.utilityW + 1, g.totalH + 2, tinEaveZ, tinRidgeZ, 1.5, 14);
    }
    if (!show1 && !opts.cutWalls && g.stairInset >= 6) {
      b.setGroup('Washbasin_Ceiling_Soffit');
      b.addBox(g.utilityW, g.slabEdgeY, fh - 5, g.stairW + g.diningW, g.stairInset, 5, '#dcd9cd', '#efece2');
    }

    if (!noInt) {
      b.setGroup('Ground_Furniture_And_AC');
      for (const fid of houseFurnKeys.filter(k => houseFurnFloor[k] === 'ground' && (k !== 'bikeShed' || (house.showSite !== false && g.frontYardW >= 24)))) {
        const bf = groundFurnBounds(fid, g);
        addFurn3D(b, bf.x, bf.y, bf.w, bf.h, 0, fid, house.furn[fid], opts);
      }
      b.addBox(z.bath1.x + 4, z.bath1.y + 4, 0, 20, 20, 2, '#d5e6ea');
      b.addBox(z.bath2.x + 4, z.bath2.y + 4, 0, 20, 20, 2, '#d5e6ea');
      b.addBox(z.bath1.x + z.bath1.w - 16, z.bath1.y + z.bath1.h - 22, 0, 12, 16, 16, '#f6f9f9');
      b.addBox(z.bath2.x + z.bath2.w - 16, z.bath2.y + z.bath2.h - 22, 0, 12, 16, 16, '#f6f9f9');
    }

    b.setGroup('Staircase_U_Wrap');
    const st = g.stairs, sm = g.stairMetrics;
    const totalRun = 2 * g.diningW + g.diningH;
    const nTop = Math.max(2, Math.round(sm.treads * g.diningW / totalRun));
    const nBot = nTop;
    const nLeft = Math.max(2, sm.treads - nTop - nBot);
    let stepIdx = 0;
    const stepH = fh / (sm.risers || 17);
    const waistH = 6.5;
    const addFloatingTread = (tx, ty, tw, td, zTop) => {
      const zBot = Math.max(0, zTop - waistH - stepH);
      b.addBox(tx, ty, zBot, tw, td, zTop - zBot, '#dcd8ca', '#ece9dd');
    };
    for (let i = 0; i < nTop; i++) {
      stepIdx++;
      const sx0 = st.stairTop.x + st.stairTop.w - (i + 1) * (st.stairTop.w / nTop);
      addFloatingTread(sx0, st.stairTop.y, st.stairTop.w / nTop, st.stairTop.h, stepIdx * stepH);
    }
    const lTopZ = stepIdx * stepH;
    b.addBox(st.landingTop.x, st.landingTop.y, Math.max(0, lTopZ - 6), st.landingTop.w, st.landingTop.h, Math.min(6, lTopZ), '#d6d2c3', '#eae7da');
    for (let i = 0; i < nLeft; i++) {
      stepIdx++;
      const sy0 = st.stairLeft.y + i * (st.stairLeft.h / nLeft);
      addFloatingTread(st.stairLeft.x, sy0, st.stairLeft.w, st.stairLeft.h / nLeft, stepIdx * stepH);
    }
    const lBotZ = stepIdx * stepH;
    b.addBox(st.landingBot.x, st.landingBot.y, Math.max(0, lBotZ - 6), st.landingBot.w, st.landingBot.h, Math.min(6, lBotZ), '#d6d2c3', '#eae7da');
    for (let i = 0; i < nBot; i++) {
      stepIdx++;
      const sx0 = st.stairBot.x + i * (st.stairBot.w / nBot);
      addFloatingTread(sx0, st.stairBot.y, st.stairBot.w / nBot, st.stairBot.h, Math.min(fh, stepIdx * stepH));
    }
  }

  if (show1) {
    const z1 = showG ? fh : 0;
    const rightIsBed3 = house.firstFloorRight !== 'terrace';
    const bathsBuilt = house.firstFloorBaths !== 'terrace';
    b.setGroup('First_Floor_Slab');
    // Cast 1st floor slab leaving Open Well + shifted stairBot opening free, with solid ceiling over y=slabEdgeY..totalH (including Washbasin)
    b.addBox(g.utilityW, 0, z1 - 5, g.totalW - g.utilityW, g.stairW, 5, '#dcd9cd', '#efece2');
    b.addBox(g.utilityW, g.stairW, z1 - 5, g.stairW, g.diningH, 5, '#dcd9cd', '#efece2');
    b.addBox(g.blueX, g.stairW, z1 - 5, g.totalW - g.blueX, g.slabEdgeY - g.stairW, 5, '#dcd9cd', '#efece2');
    b.addBox(g.utilityW, g.slabEdgeY, z1 - 5, g.totalW - g.utilityW, g.totalH - g.slabEdgeY, 5, '#dcd9cd', '#efece2');
    b.addBox(g.blueX, 0, z1 + 0.1, g.blueW, g.f1UpperLeftH, 0.35, '#ebeae0', '#ebeae0', false);
    b.addBox(bedRightX, 0, z1 + 0.1, BALCONY.depth, ROOM.h, 0.4, '#dce6db', '#dce6db', false);

    // Open Well & Stair Railings + Front Balcony Railings
    b.setGroup('First_Floor_Railings');
    const rCol = '#354e3f', glCol = '#d7e3d8';
    for (const [rx, ry, rw, rd] of [
      [g.diningX, g.stairW, g.diningW, 1.5],
      [g.diningX, g.stairW, 1.5, g.slabEdgeY - g.stairW],
      [g.diningX, g.slabEdgeY - 1.5, g.diningW, 1.5],
      [g.blueX - 1.5, g.stairW, 1.5, g.diningH],
      [g.blueX - 1.5, 0, 1.5, g.stairW]
    ]) {
      b.addBox(rx, ry, z1, rw, rd, 34, glCol, rCol);
    }
    for (const [rx, ry, rw, rd] of [
      [bedRightX, 0, BALCONY.depth, 2],
      [g.totalW - 2, 0, 2, ROOM.h],
      [bedRightX, ROOM.h - 2, BALCONY.depth, 2]
    ]) {
      b.addBox(rx, ry, z1, rw, rd, 36, '#cad9c8', '#526b57');
    }

    b.setGroup('First_Floor_Walls');
    const topWin = state.topWindow, rWin = state.window, bDoor = state.balconyDoor, mDoor = state.door;
    // Top exterior wall
    b.addWallSpan(g.utilityW, 0, bedRightX, 0, z1, wh, 5, [
      { kind: 'win', t0: g.blueX - g.utilityW + 10, t1: g.leftW - g.utilityW - 10, sill: 34, head: 84 },
      { kind: 'win', t0: g.leftW - g.utilityW + 18, t1: g.leftW - g.utilityW + 66, sill: 34, head: 82 },
      { kind: 'win', t0: bedX0 - g.utilityW + topWin.offset, t1: bedX0 - g.utilityW + topWin.offset + topWin.span, sill: 36, head: 82 }
    ], '#efeae0', '#35483e');
    // Left concrete core wall
    b.addWallSpan(g.utilityW, 0, g.utilityW, g.totalH, z1, wh, 5, [], '#efeae0', '#35483e');
    // Bottom wall
    b.addWallSpan(g.utilityW, g.totalH, g.totalW, g.totalH, z1, wh, 5, [
      ...(bathsBuilt ? [
        { kind: 'win', t0: g.bath1W * 0.35, t1: g.bath1W * 0.35 + 22, sill: 56, head: 84 },
        { kind: 'win', t0: g.bath1W + g.bath2W * 0.35, t1: g.bath1W + g.bath2W * 0.35 + 22, sill: 56, head: 84 }
      ] : []),
      { kind: 'win', t0: g.coreW + 46, t1: g.coreW + 108, sill: 32, head: 84 },
      ...(rightIsBed3 ? [{ kind: 'win', t0: g.coreW + HOUSE_RIGHT.bed1W + 50, t1: g.coreW + HOUSE_RIGHT.bed1W + 106, sill: 32, head: 84 }] : [])
    ], '#efeae0', '#35483e');
    // Master bedroom right balcony wall & Front Bed east wall
    b.addWallSpan(bedRightX, 0, bedRightX, ROOM.h, z1, wh, 5, [
      { kind: 'win', t0: rWin.offset, t1: rWin.offset + rWin.span, sill: 32, head: 84 },
      { kind: 'balcony', t0: bDoor.offset, t1: bDoor.offset + bDoor.span, hingeEnd: bDoor.hinge === 'end', outward: bDoor.swing === 'out' }
    ], '#efeae0', '#35483e');
    if (rightIsBed3) {
      b.addWallSpan(g.totalW, HOUSE_RIGHT.topH, g.totalW, g.totalH, z1, wh, 5, [
        { kind: 'win', t0: 38, t1: 82, sill: 32, head: 84 }
      ], '#efeae0', '#35483e');
    } else {
      b.addBox(g.totalW - 2, HOUSE_RIGHT.topH, z1, 2, HOUSE_RIGHT.botH, 36, '#90a695', '#526b57');
    }
    // Internal partitions
    const livDoorY = HOUSE_RIGHT.topH + Math.min(28, Math.max(6, (g.f1UpperLeftH - HOUSE_RIGHT.topH - 30) / 2));
    b.addWallSpan(g.leftW, 0, g.leftW, g.totalH, z1, wh, 5, [
      { kind: 'arch', t0: 24, t1: 90, head: 90 },
      { kind: 'door', t0: livDoorY, t1: livDoorY + 30 }
    ], '#f1ede4', '#44594d');
    b.addWallSpan(bedX0, 0, bedX0, ROOM.h, z1, wh, 5, [
      { kind: 'door', t0: mDoor.offset, t1: mDoor.offset + mDoor.span, hingeEnd: mDoor.hinge === 'end', outward: mDoor.swing === 'out' }
    ], '#f1ede4', '#44594d');
    b.addWallSpan(g.leftW, HOUSE_RIGHT.topH, g.totalW, HOUSE_RIGHT.topH, z1, wh, 5, [], '#f1ede4', '#44594d');
    b.addWallSpan(g.leftW + HOUSE_RIGHT.bed1W, HOUSE_RIGHT.topH, g.leftW + HOUSE_RIGHT.bed1W, g.totalH, z1, wh, 5, [
      { kind: 'door', t0: rightIsBed3 ? 12 : 22, t1: rightIsBed3 ? 42 : 54 }
    ], '#f1ede4', '#44594d');
    if (bathsBuilt) {
      const b2Start = Math.max(g.blueX, g.utilityW + g.bath1W);
      b.addWallSpan(g.utilityW, g.f1UpperLeftH, g.leftW, g.f1UpperLeftH, z1, wh, 5, [
        { kind: 'door', t0: b2Start - g.utilityW + 4, t1: b2Start - g.utilityW + Math.min(28, g.leftW - b2Start - 4) + 4 }
      ], '#f1ede4', '#44594d');
      b.addWallSpan(g.utilityW + g.bath1W, g.f1UpperLeftH, g.utilityW + g.bath1W, g.totalH, z1, wh, 5, [
        { kind: 'door', t0: 10, t1: 36, outward: true }
      ], '#f1ede4', '#44594d');
    } else {
      b.addBox(g.utilityW, g.f1UpperLeftH - 2, z1, g.coreW, 2, 36, '#90a695', '#526b57');
    }

    if (!noInt) {
      b.setGroup('First_Floor_Master_Suite');
      for (const fid of ['bed', 'desk', 'chair1', 'chair2', 'wardrobe', 'vanity']) {
        const it = state[fid], br = bounds(it);
        addFurn3D(b, bedX0 + br.x, br.y, br.w, br.h, z1, fid, it);
      }
      const tv = state.tv;
      b.addBox(bedX0 + tv.offset, ROOM.h - tv.depth - 2, z1 + (opts.cutWalls ? 20 : 38), tv.span, 2.5, opts.cutWalls ? 22 : 28, '#26342f', '#384b44');
      const ac = state.ac;
      b.addBox(bedX0 + ac.offset, 0, z1 + (opts.cutWalls ? 36 : 88), ac.span, ac.depth, 10, '#d7e6ea', '#eef5f7');
      if (!opts.cutWalls) {
        b.addBox(bedX0 + state.fan.x - 2.5, state.fan.y - 2.5, z1 + wh - 16, 5, 5, 16, '#365040');
        b.addBox(bedX0 + state.fan.x - state.fan.span / 2, state.fan.y - 2.2, z1 + wh - 17, state.fan.span, 4.4, 1.2, '#69806c');
      }

      b.setGroup('First_Floor_Other_Rooms');
      const f1Keys = ['f1LivingSofa'];
      if (house.firstFloorLounge === 'lounge') f1Keys.push('f1Lounge');
      if (rightIsBed3) f1Keys.push('f1Bed3', 'f1Bed3Ward');
      for (const fid of f1Keys) {
        const bf = groundFurnBounds(fid, g);
        addFurn3D(b, bf.x, bf.y, bf.w, bf.h, z1, fid, house.furn[fid]);
      }
      b.addBox(z.f1Living.x + 48, z.f1Living.y + 3, z1 + (opts.cutWalls ? 18 : 36), 52, 2.5, opts.cutWalls ? 22 : 28, '#283631');
      if (bathsBuilt) {
        b.addBox(z.f1Bath2.x + 4, z.f1Bath2.y + 4, z1, 20, 20, 2, '#d5e6ea');
        b.addBox(z.f1Bath2.x + z.f1Bath2.w - 16, z.f1Bath2.y + z.f1Bath2.h - 22, z1, 12, 16, 16, '#f6f9f9');
        b.addBox(z.f1Bath1.x + 4, z.f1Bath1.y + 4, z1, 14, z.f1Bath1.h - 8, opts.cutWalls ? 42 : 72, '#ded4be', '#e8e0cc');
      }
    }

    if (opts.showRoof) {
      b.setGroup('Roof_Slab_And_Parapet');
      const rz = z1 + fh;
      b.addBox(g.utilityW, 0, rz, g.coreW + HOUSE_RIGHT.totalW, g.totalH, 5, '#dddad0', '#e9e6dc');
      b.addBox(g.utilityW, 0, rz + 5, g.coreW + HOUSE_RIGHT.totalW, 5, 34, '#e9e6dc', '#58695c');
      b.addBox(g.utilityW, g.totalH - 5, rz + 5, g.coreW + HOUSE_RIGHT.totalW, 5, 34, '#e9e6dc', '#58695c');
      b.addBox(g.utilityW, 0, rz + 5, 5, g.totalH, 34, '#e9e6dc', '#58695c');
      b.addBox(g.totalW - 5, 0, rz + 5, 5, g.totalH, 34, '#e9e6dc', '#58695c');
    }
  }
  return b;
}

function buildHouseObj() {
  const scene = buildHouse3DScene({ ...view3dOpts, floors: 'both', tinRoof: true, cutWalls: false, noInteriors: false });
  const SCALE_M = 0.0254;
  const cx = scene.cx, cy = scene.cy;
  const out = [
    '# Complete House & Bedroom 3D Model (Wavefront OBJ)',
    '# Generated from Roomfold live planner | Units: metres (1 in = 0.0254 m)',
    '# Ground footprint: 46 ft x 19 ft 6 in | 1st floor: Option 1 Master Suite + 3 ft Balcony + Front Bed (No Balcony)',
    ''
  ];
  let vi = 1;
  for (const [grp, quads] of Object.entries(scene.objGroups)) {
    if (!quads.length) continue;
    out.push(`g ${grp}`);
    for (const [p0, p1, p2, p3] of quads) {
      for (const p of [p0, p1, p2, p3]) {
        const xm = ((p[0] + cx) * SCALE_M).toFixed(4);
        const ym = (p[1] * SCALE_M).toFixed(4);
        const zm = ((p[2] + cy) * SCALE_M).toFixed(4);
        out.push(`v ${xm} ${ym} ${zm}`);
      }
      out.push(`f ${vi} ${vi + 1} ${vi + 2} ${vi + 3}`);
      vi += 4;
    }
    out.push('');
  }
  return out.join('\n');
}

function initWebGL3D(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const vsSrc = `attribute vec3 aPos,aNrm,aCol;uniform mat4 uMvp;uniform float uEdge;varying vec3 vCol,vNrm;void main(){gl_Position=uMvp*vec4(aPos,1.0);gl_Position.z-=uEdge;vCol=aCol;vNrm=aNrm;}`;
  const fsSrc = `precision mediump float;uniform float uIsEdge;varying vec3 vCol,vNrm;void main(){if(uIsEdge>0.5){gl_FragColor=vec4(0.18,0.25,0.20,1.0);return;}vec3 n=normalize(vNrm);float k=max(dot(n,normalize(vec3(0.55,0.85,0.45))),0.0);float b=max(dot(n,normalize(vec3(-0.45,0.35,-0.55))),0.0);vec3 c=vCol*(0.66+0.28*k+0.12*b);gl_FragColor=vec4(min(c,1.0),1.0);}`;
  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  return {
    gl, prog,
    aPos: gl.getAttribLocation(prog, 'aPos'),
    aNrm: gl.getAttribLocation(prog, 'aNrm'),
    aCol: gl.getAttribLocation(prog, 'aCol'),
    uMvp: gl.getUniformLocation(prog, 'uMvp'),
    uEdge: gl.getUniformLocation(prog, 'uEdge'),
    uIsEdge: gl.getUniformLocation(prog, 'uIsEdge'),
    posBuf: gl.createBuffer(),
    nrmBuf: gl.createBuffer(),
    colBuf: gl.createBuffer(),
    edgeBuf: gl.createBuffer()
  };
}

function render3DFallback2D(canvas, scene) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#f5f4ec';
  ctx.fillRect(0, 0, w, h);
  const cy = Math.cos(view3dOpts.yaw), sy = Math.sin(view3dOpts.yaw);
  const cp = Math.cos(view3dOpts.pitch), sp = Math.sin(view3dOpts.pitch);
  const scale = (Math.min(w, h) / 680) * view3dOpts.zoom;
  const proj = p => {
    const x1 = p[0] * cy - p[2] * sy;
    const z1 = p[0] * sy + p[2] * cy;
    const y2 = (p[1] - 90) * cp - z1 * sp;
    return [w / 2 + x1 * scale + view3dOpts.panX, h / 2 - y2 * scale + view3dOpts.panY];
  };
  ctx.strokeStyle = '#33483c';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < scene.edgePos.length; i += 6) {
    const a = proj([scene.edgePos[i], scene.edgePos[i + 1], scene.edgePos[i + 2]]);
    const b = proj([scene.edgePos[i + 3], scene.edgePos[i + 4], scene.edgePos[i + 5]]);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
}

function renderHouse3D() {
  const canvas = $('view3dCanvas');
  if (!canvas || view !== 'view3d') return;
  const rectBox = canvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.max(320, Math.round(rectBox.width * dpr));
  const ph = Math.max(240, Math.round(rectBox.height * dpr));
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }

  const cacheKey = JSON.stringify({ house, state, f: view3dOpts.floors, r: view3dOpts.showRoof, t: view3dOpts.tinRoof, c: view3dOpts.cutWalls, ni: typeof municipalityMode !== 'undefined' && municipalityMode });
  if (!view3dBuffers || view3dLastKey !== cacheKey) {
    const scene = buildHouse3DScene(view3dOpts);
    view3dBuffers = {
      scene,
      pos: new Float32Array(scene.pos),
      nrm: new Float32Array(scene.nrm),
      col: new Float32Array(scene.col),
      edges: new Float32Array(scene.edgePos),
      triCount: scene.pos.length / 3,
      edgeCount: scene.edgePos.length / 3
    };
    view3dLastKey = cacheKey;
    if (view3dGl) {
      const { gl, posBuf, nrmBuf, colBuf, edgeBuf } = view3dGl;
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, view3dBuffers.pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, nrmBuf); gl.bufferData(gl.ARRAY_BUFFER, view3dBuffers.nrm, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferData(gl.ARRAY_BUFFER, view3dBuffers.col, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, edgeBuf); gl.bufferData(gl.ARRAY_BUFFER, view3dBuffers.edges, gl.STATIC_DRAW);
    }
  }

  if (!view3dGl) {
    view3dGl = initWebGL3D(canvas);
    if (view3dGl) {
      const { gl, posBuf, nrmBuf, colBuf, edgeBuf } = view3dGl;
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, view3dBuffers.pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, nrmBuf); gl.bufferData(gl.ARRAY_BUFFER, view3dBuffers.nrm, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferData(gl.ARRAY_BUFFER, view3dBuffers.col, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, edgeBuf); gl.bufferData(gl.ARRAY_BUFFER, view3dBuffers.edges, gl.STATIC_DRAW);
    }
  }
  if (!view3dGl) { render3DFallback2D(canvas, view3dBuffers.scene); return; }

  const { gl, aPos, aNrm, aCol, uMvp, uEdge, uIsEdge, posBuf, nrmBuf, colBuf, edgeBuf } = view3dGl;
  gl.viewport(0, 0, pw, ph);
  gl.clearColor(0.968, 0.965, 0.941, 1.0);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  const dist = 760 / view3dOpts.zoom;
  const targetY = view3dOpts.floors === 'both' ? 85 : 30;
  const tx = view3dOpts.panX, ty = targetY + view3dOpts.panY, tz = view3dOpts.panZ || 0;
  const eye = [
    tx + dist * Math.cos(view3dOpts.pitch) * Math.sin(view3dOpts.yaw),
    ty + dist * Math.sin(view3dOpts.pitch),
    tz + dist * Math.cos(view3dOpts.pitch) * Math.cos(view3dOpts.yaw)
  ];
  const mvp = mulMat4(makeMat4Perspective(0.68, pw / ph, 10, 4000), makeMat4LookAt(eye, [tx, ty, tz], [0, 1, 0]));
  gl.uniformMatrix4fv(uMvp, false, mvp);

  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, nrmBuf); gl.enableVertexAttribArray(aNrm); gl.vertexAttribPointer(aNrm, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.enableVertexAttribArray(aCol); gl.vertexAttribPointer(aCol, 3, gl.FLOAT, false, 0, 0);
  gl.uniform1f(uEdge, 0.0);
  gl.uniform1f(uIsEdge, 0.0);
  gl.drawArrays(gl.TRIANGLES, 0, view3dBuffers.triCount);

  gl.bindBuffer(gl.ARRAY_BUFFER, edgeBuf); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
  gl.disableVertexAttribArray(aNrm);
  gl.disableVertexAttribArray(aCol);
  gl.uniform1f(uEdge, 0.0005);
  gl.uniform1f(uIsEdge, 1.0);
  gl.drawArrays(gl.LINES, 0, view3dBuffers.edgeCount);
}

function view3dInspector() {
  return `
    <div class="aside-heading"><span class="kicker">3D Architecture Model</span>${svgIcon('plan')}</div>
    <div class="item-selector"><div class="item-mark" style="background:#d9e8dc">${svgIcon('bed')}</div><div><div class="item-name">Complete 3D House</div><div class="item-dims">Synced live to 2D plans</div></div></div>
    ${section('Floor visibility', 'live model', `
      <label style="grid-column:1/-1">Floors to show
        <select id="v3dFloors">
          <option value="both" ${view3dOpts.floors === 'both' ? 'selected' : ''}>Both floors (Ground + 1st)</option>
          <option value="ground" ${view3dOpts.floors === 'ground' ? 'selected' : ''}>Ground floor only</option>
          <option value="first" ${view3dOpts.floors === 'first' ? 'selected' : ''}>1st floor only</option>
        </select>
      </label>
      <label><input id="v3dCutWalls" type="checkbox" ${view3dOpts.cutWalls ? 'checked' : ''} style="width:auto;height:auto;display:inline;margin-right:6px">Cutaway half-walls</label>
      <label><input id="v3dTinRoof" type="checkbox" ${view3dOpts.tinRoof !== false ? 'checked' : ''} style="width:auto;height:auto;display:inline;margin-right:6px">Show both tin roofs</label>
      <label><input id="v3dRoof" type="checkbox" ${view3dOpts.showRoof ? 'checked' : ''} style="width:auto;height:auto;display:inline;margin-right:6px">Show 1st-fl roof slab</label>
    `)}
    ${section('Camera views', 'orbit & zoom', `
      <button type="button" class="rotate" data-cam="iso">Hero Iso</button>
      <button type="button" class="rotate" data-cam="front">East Front</button>
      <button type="button" class="rotate" data-cam="suite">Master Suite</button>
      <button type="button" class="rotate" data-cam="top">Top Plan</button>
    `)}
    ${section('Export 3D CAD', 'Wavefront OBJ', `
      <button type="button" id="exportObjBtn" class="primary" style="grid-column:1/-1;width:100%">${svgIcon('download')}Download .OBJ 3D Model</button>
    `)}
    <div class="item-hint"><strong>Controls:</strong> Drag canvas to orbit, scroll to zoom, Shift+drag to pan. Reflects your plot garden/lanes, proposed front tin-shed bike garage, ground-floor beds/ACs/chairs/fridge, hanging U-wrap stairs, and Option 1 master bedroom in real time.</div>
  `;
}

function view3dMetrics() {
  const g = houseGeometry();
  const objCount = view3dBuffers ? Object.keys(view3dBuffers.scene.objGroups).length : 0;
  const triCount = view3dBuffers ? Math.round(view3dBuffers.triCount) : 0;
  const cells = [
    ['Plot & building', `${ft(g.site.plotW)} × ${ft(g.site.plotH)}`, `House ${ft(g.totalW)} × 19′ 6″ · 1,632 sq ft plot`],
    ['Clear slab height', ft(house.floorH), 'Ground & 1st floor'],
    ['Tin shed + Bike shed', `${ft(g.utilityW)} + ${ft(house.furn.bikeShed.w)}`, 'Utility bay + front bike shed'],
    ['U-wrap stairs', `${g.stairMetrics.risers} risers`, `${ft(g.stairW)} hanging flights`],
    ['Master bedroom', '16′ × 9′ 6″ + 3′', 'Option 1 synced'],
    ['3D mesh output', `${triCount} tris`, `${objCount} named groups`]
  ];
  $('metricGrid').innerHTML = cells.map(([n, v, s]) =>
    `<div class="metric"><span class="metric-name">${n}</span><span class="metric-value">${v}</span><span class="metric-sub">${s}</span></div>`
  ).join('');
  $('status').className = 'status-line';
  $('status').innerHTML = svgIcon('check') + 'Interactive 3D view synced with all 2D plan edits';
  $('alerts').hidden = true;
}

function setup3DEvents() {
  const host = $('view3dHost');
  if (!host || host.dataset.wired) return;
  host.dataset.wired = '1';
  host.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.button !== 2) return;
    host.setPointerCapture(e.pointerId);
    view3dDrag = { x: e.clientX, y: e.clientY, yaw: view3dOpts.yaw, pitch: view3dOpts.pitch, panX: view3dOpts.panX, panY: view3dOpts.panY, pan: e.shiftKey || e.button === 2 };
  });
  host.addEventListener('pointermove', e => {
    if (!view3dDrag) return;
    const dx = e.clientX - view3dDrag.x, dy = e.clientY - view3dDrag.y;
    if (view3dDrag.pan) {
      view3dOpts.panX = clamp(view3dDrag.panX - dx * 0.45, -340, 340);
      view3dOpts.panY = clamp(view3dDrag.panY + dy * 0.45, -200, 240);
    } else {
      view3dOpts.yaw = view3dDrag.yaw - dx * 0.008;
      view3dOpts.pitch = clamp(view3dDrag.pitch + dy * 0.008, 0.08, 1.48);
    }
    renderHouse3D();
  });
  host.addEventListener('pointerup', () => { view3dDrag = null; });
  host.addEventListener('wheel', e => {
    e.preventDefault();
    view3dOpts.zoom = clamp(view3dOpts.zoom * (e.deltaY > 0 ? 0.92 : 1.09), 0.45, 2.8);
    renderHouse3D();
  }, { passive: false });
}
