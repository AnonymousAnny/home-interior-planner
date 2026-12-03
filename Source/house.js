'use strict';

function houseGeometry() {
  const utilityW = house.utilityW;
  const stairW = house.stairW;
  const diningW = house.diningW;
  const blueW = house.blueW;
  const bathH = house.bathH;
  const bath1W = house.bath1W;
  const coreW = stairW + diningW + blueW;
  const bath2W = coreW - bath1W;
  const leftW = utilityW + coreW;
  const totalW = leftW + HOUSE_RIGHT.totalW;
  const totalH = HOUSE_RIGHT.totalH;
  const upperLeftH = totalH - bathH;
  const slabEdgeY = Math.min(upperLeftH, totalH - Math.max(bathH, 78));
  const stairInset = upperLeftH - slabEdgeY;
  const f1BathH = Math.max(bathH, 72);
  const f1UpperLeftH = totalH - f1BathH;
  const reservoirY = Math.max(84, upperLeftH - 30);
  const diningH = Math.max(36, slabEdgeY - 2 * stairW);
  const stairX = utilityW;
  const diningX = utilityW + stairW;
  const blueX = diningX + diningW;
  const backGardenW = house.backGardenW ?? 120;
  const northLaneW = house.northLaneW ?? 36;
  const southDrainW = house.southDrainW ?? 36;
  const frontYardW = house.frontYardW ?? 96;
  const plotX0 = -backGardenW;
  const plotY0 = -northLaneW;
  const plotX1 = totalW + frontYardW;
  const plotY1 = totalH + southDrainW;
  const plotW = plotX1 - plotX0;
  const plotH = plotY1 - plotY0;

  const risers = Math.round(house.floorH / 7);
  const treads = risers - 1;
  const riserIn = house.floorH / risers;
  const totalRun = 2 * diningW + diningH;
  const treadIn = totalRun / treads;

  return {
    utilityW, stairW, diningW, blueW, bathH, bath1W, bath2W, coreW, leftW,
    totalW, totalH, upperLeftH, slabEdgeY, stairInset, f1BathH, f1UpperLeftH, reservoirY, diningH, stairX, diningX, blueX,
    backGardenW, northLaneW, southDrainW, frontYardW,
    site: { plotX0, plotY0, plotX1, plotY1, plotW, plotH },
    zones: {
      tinWasher:    { x: 0, y: 0, w: utilityW, h: reservoirY },
      tinReservoir: { x: 0, y: reservoirY, w: utilityW, h: totalH - reservoirY },
      tinRoofBelow: { x: 0, y: 0, w: utilityW, h: totalH },
      backGarden:   { x: plotX0, y: plotY0, w: backGardenW, h: plotH },
      northLane:    { x: 0, y: plotY0, w: totalW + frontYardW, h: northLaneW },
      southDrain:   { x: 0, y: totalH, w: totalW + frontYardW, h: southDrainW },
      frontYard:    { x: totalW, y: 0, w: frontYardW, h: totalH },
      dining:       { x: diningX, y: stairW, w: diningW, h: slabEdgeY - stairW },
      blue:         { x: blueX, y: 0, w: blueW, h: upperLeftH },
      bath1:        { x: utilityW, y: upperLeftH, w: bath1W, h: bathH },
      bath2:        { x: utilityW + bath1W, y: upperLeftH, w: bath2W, h: bathH },
      kitchen:      { x: leftW, y: 0, w: HOUSE_RIGHT.kitchenW, h: HOUSE_RIGHT.topH },
      tvRoom:       { x: leftW + HOUSE_RIGHT.kitchenW, y: 0, w: HOUSE_RIGHT.tvRoomW, h: HOUSE_RIGHT.topH },
      veranda:      { x: leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, y: 0, w: HOUSE_RIGHT.verandaW, h: HOUSE_RIGHT.topH },
      bed1:         { x: leftW, y: HOUSE_RIGHT.topH, w: HOUSE_RIGHT.bed1W, h: HOUSE_RIGHT.botH },
      bed2:         { x: leftW + HOUSE_RIGHT.bed1W, y: HOUSE_RIGHT.topH, w: HOUSE_RIGHT.bed2W, h: HOUSE_RIGHT.botH },
      upperLounge:  { x: leftW, y: 0, w: HOUSE_RIGHT.kitchenW, h: HOUSE_RIGHT.topH },
      newBedroom:   { x: leftW + HOUSE_RIGHT.kitchenW, y: 0, w: ROOM.w, h: ROOM.h },
      newBalcony:   { x: leftW + HOUSE_RIGHT.kitchenW + ROOM.w, y: 0, w: BALCONY.depth, h: ROOM.h },
      f1Living:     { x: leftW, y: HOUSE_RIGHT.topH, w: HOUSE_RIGHT.bed1W, h: HOUSE_RIGHT.botH },
      f1Bed3:       { x: leftW + HOUSE_RIGHT.bed1W, y: HOUSE_RIGHT.topH, w: HOUSE_RIGHT.bed2W, h: HOUSE_RIGHT.botH },
      f1Bath1:      { x: utilityW, y: f1UpperLeftH, w: bath1W, h: f1BathH },
      f1Bath2:      { x: utilityW + bath1W, y: f1UpperLeftH, w: bath2W, h: f1BathH },
      terraceMain:  { x: leftW, y: HOUSE_RIGHT.topH, w: HOUSE_RIGHT.totalW, h: HOUSE_RIGHT.botH },
      terraceBaths: { x: utilityW, y: f1UpperLeftH, w: coreW, h: f1BathH }
    },
    stairs: {
      landingTop: { x: stairX, y: 0, w: stairW, h: stairW },
      stairTop:   { x: diningX, y: 0, w: diningW, h: stairW },
      stairLeft:  { x: stairX, y: stairW, w: stairW, h: diningH },
      landingBot: { x: stairX, y: stairW + diningH, w: stairW, h: stairW },
      stairBot:   { x: diningX, y: stairW + diningH, w: diningW, h: stairW }
    },
    stairMetrics: { risers, treads, riserIn, treadIn }
  };
}

function houseFurnRoom(id, g = houseGeometry()) {
  if (id === 'dining' || id === 'diningBasin') return { x: g.diningX, y: g.stairW, w: g.diningW + g.blueW, h: g.upperLeftH - g.stairW };
  if (id === 'tvFridge') return { x: g.stairX, y: g.stairW, w: g.coreW, h: g.upperLeftH - g.stairW };
  const map = {
    kitchen: g.zones.kitchen,
    tvChair: g.zones.tvRoom,
    tvChair2: g.zones.tvRoom,
    tvTable: g.zones.tvRoom,
    tvBed: g.zones.tvRoom,
    tvAC: g.zones.tvRoom,
    bed1: g.zones.bed1,
    bed2: g.zones.bed2,
    bed2AC: g.zones.bed2,
    homeTemple: g.zones.bed2,
    washer: g.zones.tinWasher,
    reservoir: g.zones.tinReservoir,
    bikeShed: g.zones.frontYard,
    f1Lounge: g.zones.upperLounge,
    f1LivingSofa: g.zones.f1Living,
    f1Bed3: g.zones.f1Bed3,
    f1Bed3Ward: g.zones.f1Bed3
  };
  return map[id];
}

function groundFurnBounds(id, g = houseGeometry()) {
  const o = house.furn[id], room = houseFurnRoom(id, g);
  const w = o.r % 180 ? o.h : o.w, h = o.r % 180 ? o.w : o.h;
  const rx = clamp(o.dx, 0, Math.max(0, room.w - w));
  const ry = clamp(o.dy, 0, Math.max(0, room.h - h));
  return { x: room.x + rx, y: room.y + ry, w, h, rx, ry, room };
}

function fitHouseFurn(id) {
  const g = houseGeometry(), o = house.furn[id], room = houseFurnRoom(id, g), swap = o.r % 180;
  o.w = clamp(Math.round(o.w), 12, Math.max(12, swap ? room.h : room.w));
  o.h = clamp(Math.round(o.h), 12, Math.max(12, swap ? room.w : room.h));
  const b = groundFurnBounds(id, g);
  o.dx = Math.round(b.rx);
  o.dy = Math.round(b.ry);
}

function houseDim(x1, y1, x2, y2, txt, vertical = false) {
  const s = 1.75;
  return `<g transform="scale(${s})">${dimensionLine(x1 / s, y1 / s, x2 / s, y2 / s, txt, vertical)}</g>`;
}

function houseSelectBox(x, y, w, h, pad = 2.2) {
  return rect(x - pad, y - pad, w + 2 * pad, h + 2 * pad, 'none', '#9a5d3b', 1.2, 2)
    .replace('fill="none"', 'stroke-dasharray="3.2 2.2" fill="none"');
}

function houseSwingDoor(hx, hy, span, ax, ay, bx, by, accent = null) {
  const closed = [hx + span * ax, hy + span * ay];
  const open = [hx + span * bx, hy + span * by];
  const sweep = ax * by - ay * bx > 0 ? 1 : 0;
  const arc = `M${closed[0]} ${closed[1]} A${span} ${span} 0 0 ${sweep} ${open[0]} ${open[1]}`;
  return line(hx, hy, closed[0], closed[1], '#f9f8f2', 4.2) +
    path(`M${hx} ${hy} L${closed[0]} ${closed[1]} A${span} ${span} 0 0 ${sweep} ${open[0]} ${open[1]}Z`, 'none', 0, '#be865914') +
    path(arc, accent || '#a18666', .75, 'none', 'stroke-dasharray="2.4 1.8"') +
    line(hx, hy, open[0], open[1], accent || '#7a6349', 1.45) +
    `<circle cx="${hx}" cy="${hy}" r="1.4" fill="#68523c"/>`;
}

function houseDoubleDoor(id, x, y, span, nx, ny, tx, ty, labelText, showSelection) {
  const r = span / 2;
  const accent = showSelection ? '#a45e3d' : null;
  const x2 = x + tx * span, y2 = y + ty * span;
  const midX = x + tx * r, midY = y + ty * r;
  const hitMinX = Math.min(x, x2, x + nx * r, x2 + nx * r) - 3;
  const hitMinY = Math.min(y, y2, y + ny * r, y2 + ny * r) - 3;
  const hitW = Math.abs(tx * span) + Math.abs(nx * r) + 6;
  const hitH = Math.abs(ty * span) + Math.abs(ny * r) + 6;
  let s = `<g data-hid="${id}" class="movable" aria-label="${labelText}"><title>${labelText} · ${ft(span)} double door</title>`;
  s += rect(hitMinX, hitMinY, hitW, hitH, 'transparent');
  s += line(x, y, x2, y2, '#f9f8f2', 4.5);
  s += houseSwingDoor(x, y, r, tx, ty, nx, ny, accent);
  s += houseSwingDoor(x2, y2, r, -tx, -ty, nx, ny, accent);
  s += line(midX + nx * 1.2, midY + ny * 1.2, midX - nx * 1.2, midY - ny * 1.2, accent || '#8c765a', .7);
  if (showSelection) s += houseSelectBox(hitMinX + 2, hitMinY + 2, hitW - 4, hitH - 4, 1.5);
  const lx = midX + nx * (r + 5.5), ly = midY + ny * (r + 5.5);
  const labelStyle = `fill="${showSelection ? '#9a5d3b' : '#584a39'}" font-weight="650"`;
  s += Math.abs(nx) > 0
    ? `<g transform="translate(${lx} ${ly}) rotate(-90)">${wording(0, 0, labelText, 6.2, labelStyle)}</g>`
    : wording(lx, ly, labelText, 6.2, labelStyle);
  return s + '</g>';
}

function houseWin(x1, y1, x2, y2, nx, ny) {
  let s = line(x1, y1, x2, y2, '#f9f8f2', 4.2);
  for (const d of [-1.4, 0, 1.4]) {
    s += line(x1 + nx * d, y1 + ny * d, x2 + nx * d, y2 + ny * d, '#548389', d === 0 ? .55 : .85);
  }
  for (const f of [0, .5, 1]) {
    const px = x1 + (x2 - x1) * f, py = y1 + (y2 - y1) * f;
    s += line(px - nx * 1.6, py - ny * 1.6, px + nx * 1.6, py + ny * 1.6, '#486d72', .95);
  }
  return s;
}

function houseBathArt(z, flipX = false) {
  const shSize = Math.min(20, z.w * .34, z.h * .33);
  const bx = flipX ? z.x + z.w - 17 : z.x + 4;
  const sx = flipX ? z.x + 4 : z.x + z.w - 22;
  const by = z.y + z.h - 19;
  let s = '<g opacity=".82">';
  // WC
  s += rect(bx, by + 9, 12, 5.5, '#f6f9f9', '#6e8386', .65, 1.2);
  s += `<ellipse cx="${bx + 6}" cy="${by + 4.5}" rx="4.6" ry="5.5" fill="#fbfdfd" stroke="#6e8386" stroke-width=".65"/>`;
  // Wash basin
  s += rect(sx, z.y + z.h - 14.5, 18, 11.5, '#f6f9f9', '#6e8386', .65, 2);
  s += `<circle cx="${sx + 9}" cy="${z.y + z.h - 8.8}" r="1.9" fill="none" stroke="#859a9c" stroke-width=".55"/>`;
  // Shower corner grid
  const shX = flipX ? z.x + 4 : z.x + z.w - shSize - 4;
  s += rect(shX, z.y + 4, shSize, shSize, '#dce8ea', '#8da4a8', .55, 1.5);
  s += `<circle cx="${shX + shSize / 2}" cy="${z.y + 4 + shSize / 2}" r="1.7" fill="#7c9498"/>`;
  return s + '</g>';
}

function houseStairsSvg(g, floor) {
  const { stairTop, landingTop, stairLeft, landingBot, stairBot } = g.stairs;
  const { treads } = g.stairMetrics;
  const totalRun = 2 * g.diningW + g.diningH;
  const nTop = Math.max(2, Math.round(treads * g.diningW / totalRun));
  const nBot = nTop;
  const nLeft = Math.max(2, treads - nTop - nBot);

  let s = `<g aria-label="U-wrap hanging concrete staircase"${floor === 'ground' ? ' opacity=".56"' : ''}>`;
  for (const b of [landingTop, stairTop, stairLeft, landingBot, stairBot]) {
    s += rect(b.x, b.y, b.w, b.h, '#ebe8dc', '#8f9689', .6, 0).replace('/>', floor === 'ground' ? ' stroke-dasharray="2.5 1.8"/>' : '/>');
  }
  for (const b of [landingTop, landingBot]) {
    s += rect(b.x + 2, b.y + 2, b.w - 4, b.h - 4, '#e3dfd1', '#b4b8aa', .45);
  }

  for (let i = 1; i < nTop; i++) {
    const x = stairTop.x + (stairTop.w * i) / nTop;
    s += line(x, stairTop.y, x, stairTop.y + stairTop.h, '#888f82', .55);
  }
  for (let i = 1; i < nLeft; i++) {
    const y = stairLeft.y + (stairLeft.h * i) / nLeft;
    s += line(stairLeft.x, y, stairLeft.x + stairLeft.w, y, '#888f82', .55);
  }
  for (let i = 1; i < nBot; i++) {
    const x = stairBot.x + (stairBot.w * i) / nBot;
    s += line(x, stairBot.y, x, stairBot.y + stairBot.h, '#888f82', .55);
  }

  // Directional climb arrows (top <-, left v, bottom ->)
  const arrowCol = '#476152';
  const ty = stairTop.y + stairTop.h / 2;
  s += line(stairTop.x + stairTop.w - 7, ty, stairTop.x + 8, ty, arrowCol, 1.05);
  s += path(`M${stairTop.x + 13} ${ty - 4} L${stairTop.x + 7.5} ${ty} L${stairTop.x + 13} ${ty + 4}`, arrowCol, 1.1);

  const lx = stairLeft.x + stairLeft.w / 2;
  s += line(lx, stairLeft.y + 8, lx, stairLeft.y + stairLeft.h - 8, arrowCol, 1.05);
  s += path(`M${lx - 4} ${stairLeft.y + stairLeft.h - 13} L${lx} ${stairLeft.y + stairLeft.h - 7.5} L${lx + 4} ${stairLeft.y + stairLeft.h - 13}`, arrowCol, 1.1);

  const by = stairBot.y + stairBot.h / 2;
  s += line(stairBot.x + 8, by, stairBot.x + stairBot.w - 7, by, arrowCol, 1.05);
  s += path(`M${stairBot.x + stairBot.w - 13} ${by - 4} L${stairBot.x + stairBot.w - 7.5} ${by} L${stairBot.x + stairBot.w - 13} ${by + 4}`, arrowCol, 1.1);

  if (floor === 'ground') {
    s += rect(g.blueX - 18, ty - 5.5, 15, 11, '#f7f5eb', '#5d7362', .5, 1.5);
    s += wording(g.blueX - 10.5, ty, 'UP', 6, 'fill="#354e3f" font-weight="700"');
    s += wording(stairBot.x + stairBot.w * .46, stairBot.y + 6.5, 'HANGING · OPEN BELOW', 4.1, 'fill="#556657" font-weight="650"');
  } else {
    s += rect(g.blueX - 18, by - 5.5, 15, 11, '#eef1e7', '#486654', .6, 1.5);
    s += wording(g.blueX - 10.5, by, 'DN', 6, 'fill="#31493c" font-weight="700"');
    const railPts = [
      [g.diningX, g.stairW, g.blueX, g.stairW],
      [g.diningX, g.stairW, g.diningX, g.slabEdgeY],
      [g.diningX, g.slabEdgeY, g.blueX, g.slabEdgeY],
      [g.blueX, g.stairW, g.blueX, g.stairW + g.diningH],
      [g.blueX, 0, g.blueX, g.stairW]
    ];
    for (const [x1, y1, x2, y2] of railPts) {
      s += line(x1, y1, x2, y2, '#486654', 2.1) + line(x1, y1, x2, y2, '#eef2eb', .8);
    }
    for (const [px, py] of [[g.diningX, g.stairW], [g.blueX, g.stairW], [g.diningX, g.slabEdgeY], [g.blueX, g.slabEdgeY], [g.blueX, g.stairW + g.diningH], [g.blueX, 0]]) {
      s += rect(px - 1.5, py - 1.5, 3, 3, '#31493c');
    }
  }
  return s + '</g>';
}

function groundFurnArt(id, w, h) {
  if (id === 'dining') {
    const ci = Math.min(5.5, h * .16), xs = w >= 54 ? [w * .2, w * .5, w * .8] : [w * .28, w * .72];
    const cw = Math.min(12.5, w / xs.length * .54);
    let s = '';
    for (const cx of xs) {
      s += rect(cx - cw / 2, .4, cw, ci + 1.5, '#c8d6c4', '#637862', .7, 1.6);
      s += line(cx - cw / 2 + 1.5, 1.8, cx + cw / 2 - 1.5, 1.8, '#556a54', 1.2);
      s += rect(cx - cw / 2, h - ci - 1.9, cw, ci + 1.5, '#c8d6c4', '#637862', .7, 1.6);
      s += line(cx - cw / 2 + 1.5, h - 1.8, cx + cw / 2 - 1.5, h - 1.8, '#556a54', 1.2);
    }
    s += rect(1, ci, w - 2, h - 2 * ci, '#ead9bc', '#7b6447', .85, 2.2);
    s += rect(3, ci + 2, w - 6, h - 2 * ci - 4, 'none', '#c4ae8c', .45, 1.4);
    return s;
  }

  if (id === 'diningBasin') {
    let s = rect(.4, .4, w - .8, h - .8, '#dfd3be', '#6c5a44', .9, 1.6);
    s += line(w / 2, h - 3.5, w / 2, h - .8, '#8d7961', .65);
    s += line(2, h - 1.5, w - 2, h - 1.5, '#9ec3c8', 1.2);
    const bw = Math.min(20, w * .58), bh = Math.max(8, h - 6);
    s += rect((w - bw) / 2, 2.4, bw, bh, '#f4f9fa', '#5a787e', .75, 2.2);
    s += `<circle cx="${w / 2}" cy="${2.4 + bh * .48}" r="1.6" fill="#4f6c72"/>`;
    s += line(w / 2, 2.4 + bh - 1, w / 2, 2.4 + bh - 4.2, '#415a60', 1.1);
    return s;
  }

  if (id === 'kitchen') {
    let s = rect(.4, .4, w - .8, h - .8, '#d2dfd0', '#5a6f5b', .85, 1);
    s += line(w - 2.2, 1.5, w - 2.2, h - 1.5, '#7e937f', .8);
    const sy = h * .1, sh = Math.min(22, h * .28), sw = Math.max(8, w - 7);
    s += rect(3, sy, sw, sh, '#eef4f3', '#617675', .7, 1.5);
    s += rect(4.8, sy + 2, sw - 3.6, sh - 4, '#dde8e7', '#899e9d', .45, 1);
    s += `<circle cx="${3 + sw / 2}" cy="${sy + sh / 2}" r="1.7" fill="#637978"/>`;
    s += line(w - 2.4, sy + sh / 2, w - 6.8, sy + sh / 2, '#4d6160', 1.1);
    const hy = h * .55, hh = Math.min(24, h * .3), hw = Math.max(8, w - 7);
    s += rect(3.2, hy, hw, hh, '#3c4a45', '#242e2b', .65, 1.4);
    for (const cy of [hy + hh * .3, hy + hh * .72]) {
      const cx = 3.2 + hw * .48, br = Math.min(hw, hh) * .22;
      s += `<circle cx="${cx}" cy="${cy}" r="${br}" fill="#2b3633" stroke="#9eb0a8" stroke-width=".65"/>`;
      s += line(cx - br * .8, cy, cx + br * .8, cy, '#83968e', .45) + line(cx, cy - br * .8, cx, cy + br * .8, '#83968e', .45);
    }
    return s;
  }

  if (id === 'f1Lounge') {
    let s = rect(.4, .4, w - .8, h - .8, '#cad8c4', '#5b6e59', .85, 1.5);
    s += rect(4, 4, Math.min(20, w * .34), Math.max(8, h - 8), '#e6ede3', '#738574', .6, 1.2);
    s += `<circle cx="${4 + Math.min(10, w * .17)}" cy="${h / 2}" r="1.8" fill="#5e7361"/>`;
    if (w >= 40) {
      s += rect(w * .52, 5, w * .38, Math.max(6, h * .45), '#dfe6da', '#708272', .55, 1);
      s += rect(w * .6, h - 2.5, w * .22, 4.5, '#9cb09a', '#5b6f5c', .55, 1.4);
    }
    return s;
  }

  if (id === 'f1Bed3Ward') {
    let s = rect(.4, .4, w - .8, h - .8, '#ded1b4', '#7a6c54', .85, 1);
    s += rect(2, 2, w - 4, h - 6, '#eae1cc', '#9c8b70', .55);
    s += line(w / 2, 2, w / 2, h - 4, '#8d7d63', .7);
    s += rect(1.5, h - 4, w * .52, 1.5, '#bfac8c', '#7f7058', .4);
    s += rect(w * .45, h - 2.3, w * .53, 1.5, '#d4c1a0', '#7f7058', .4);
    return s;
  }

  if (id === 'tvBed' || id === 'bed1' || id === 'bed2' || id === 'f1Bed3') {
    const hb = Math.min(4.2, h * .06), py = hb + 2.2, ph = Math.min(13, h * .17), pw = (w - 11) / 2;
    let s = rect(.4, .4, w - .8, h - .8, '#c5ab8e', '#766550', .85, 2);
    s += rect(.4, .4, w - .8, hb, '#957759', '#65503b', .7, 1);
    s += rect(2, hb + .8, w - 4, h - hb - 2.6, '#f4efe3', '#a6957e', .55, 1.8);
    for (const px of [4.2, w - 4.2 - pw]) {
      s += rect(px, py, pw, ph, '#fff9eb', '#9b8c74', .65, 2.2);
    }
    const duvY = Math.min(py + ph + 3, h * .36);
    s += rect(1.8, duvY, w - 3.6, h - duvY - 2, '#deb49b', '#93735f', .7, 1.8);
    s += rect(1.8, duvY, w - 3.6, Math.min(8, h * .1), '#efd2ba', '#a3806a', .55, 1.2);
    if (id !== 'tvBed' && h >= 44) {
      s += rect(2, h - 16, w - 4, 9.5, '#8fa188', '#687962', .55, .8);
    }
    return s;
  }

  if (id === 'tvChair' || id === 'tvChair2') {
    const arm = Math.max(4, w * .18), bh = Math.max(5.5, h * .24);
    let s = rect(.5, .5, w - 1, h - 1, '#d4dcd4', '#5c705d', .85, 3);
    s += rect(.8, .8, w - 1.6, bh, '#9eb39e', '#586d5a', .7, 2.2);
    s += rect(.8, bh * .7, arm, h - bh * .7 - .8, '#b2c4b2', '#5c705d', .65, 2);
    s += rect(w - arm - .8, bh * .7, arm, h - bh * .7 - .8, '#b2c4b2', '#5c705d', .65, 2);
    s += rect(arm + 1.2, bh + .8, w - 2 * arm - 2.4, h - bh - 2.2, '#e2e9e1', '#7c907c', .55, 1.8);
    return s;
  }

  if (id === 'tvTable') {
    let s = rect(.5, .5, w - 1, h - 1, '#dfd2bc', '#735e45', .85, 1.8);
    s += rect(2, 2, w - 4, h - 4, 'none', '#bfa989', .45, 1.2);
    s += rect(w * .34, h * .34, w * .28, h * .32, '#5f5345', '#42382e', .55, .8);
    s += rect(w * .66, 3.5, 2.8, h - 7, '#27342f', '#18201d', .65, 1);
    return s;
  }

  if (id === 'tvFridge') {
    let s = rect(.5, .5, w - 1, h - 1, '#dce5ea', '#4a616b', .9, 2.2);
    s += rect(2, 2, w - 6.2, h - 4, '#e9eff2', '#7e939c', .5, 1.4);
    s += line(w - 3.6, 1.5, w - 3.6, h - 1.5, '#617983', .75);
    s += line(w - 2, 4.5, w - 2, h * .44, '#3f555e', 1.1) + line(w - 2, h * .56, w - 2, h - 4.5, '#3f555e', 1.1);
    return s;
  }

  if (id === 'tvAC' || id === 'bed2AC') {
    let s = rect(.4, .4, w - .8, h - .8, '#c9dee0', '#5a787e', .75, 1.4).replace('/>', ' stroke-dasharray="2.5 1.8"/>');
    s += line(2.5, h - 2.2, w - 2.5, h - 2.2, '#4c6c73', .8);
    return s;
  }

  if (id === 'f1LivingSofa') {
    const bw = Math.min(7.5, w * .26), arm = Math.min(5.5, h * .1);
    let s = rect(.4, .4, w - .8, h - .8, '#d4dcd4', '#5c705d', .85, 2);
    s += rect(w - bw - .4, .4, bw, h - .8, '#9eb39e', '#586d5a', .7, 1.4);
    s += rect(.6, .4, w - bw, arm, '#b2c4b2', '#5c705d', .65, 1.4);
    s += rect(.6, h - arm - .4, w - bw, arm, '#b2c4b2', '#5c705d', .65, 1.4);
    const innerH = h - 2 * arm - .8, seg = innerH / 3;
    for (let i = 0; i < 3; i++) {
      s += rect(1.4, arm + .6 + i * seg, w - bw - 2.2, seg - .7, '#e2e9e1', '#889c88', .5, 1.2);
    }
    return s;
  }

  if (id === 'washer') {
    let s = rect(.4, .4, w - .8, h - .8, '#dce5e7', '#536c73', .85, 2);
    const ch = Math.min(5.5, h * .2);
    s += rect(1.2, 1.2, w - 2.4, ch, '#c7d5d8', '#6e878d', .55, 1);
    s += `<circle cx="${w - 4.5}" cy="${1.2 + ch / 2}" r="1.3" fill="#526a70"/>`;
    const cx = w * .44, cy = ch + (h - ch) * .52, dr = Math.max(4, Math.min(w * .32, (h - ch) * .37));
    s += `<circle cx="${cx}" cy="${cy}" r="${dr}" fill="#f4f8f9" stroke="#5c767d" stroke-width=".8"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${dr * .64}" fill="#d6e4e8" stroke="#7d969d" stroke-width=".5"/>`;
    if (w >= 22) {
      const tx = Math.max(cx + dr + 1.5, w - 7.5);
      s += rect(tx, ch + 3, w - tx - 1.5, h - ch - 6, '#eef5f6', '#698389', .55, 1);
      s += `<circle cx="${(tx + w - 1.5) / 2}" cy="${ch + 5.5}" r="1" fill="#4b646a"/>`;
    }
    return s;
  }

  if (id === 'bikeShed') {
    let s = rect(.4, .4, w - .8, h - .8, '#e3e8e4', '#58685c', .9, 1.5).replace('/>', ' stroke-dasharray="4.5 2.5"/>');
    s += rect(1, 1, w - 2, h - 2, 'url(#tinStripe)');
    for (const bx of [2, w - 5]) {
      for (const by of [2, h - 5]) s += rect(bx, by, 3, 3, '#4c5b50');
    }
    const nBikes = h >= 68 ? 2 : 1;
    const ys = nBikes === 2 ? [h * .34, h * .72] : [h * .55];
    const bl = Math.min(54, w * .68), bx0 = (w - bl) / 2;
    for (const cy of ys) {
      s += rect(bx0 + bl * .15, cy - 3.5, bl * .7, 7, '#64736c', '#36423c', .7, 3);
      s += rect(bx0, cy - 2, bl * .24, 4, '#2f3a35', '#1d2420', .5, 1.5);
      s += rect(bx0 + bl * .76, cy - 2, bl * .24, 4, '#2f3a35', '#1d2420', .5, 1.5);
      s += line(bx0 + bl * .74, cy - 9, bx0 + bl * .74, cy + 9, '#394640', 1.2);
      s += rect(bx0 + bl * .28, cy - 4.2, bl * .34, 8.4, '#8d6f54', '#4d3a29', .6, 2);
    }
    return s;
  }

  let s = rect(.4, .4, w - .8, h - .8, '#cbe0e4', '#4a6b73', .9, 1.5);
  const sy = 2.5, sh = h * .40 - 2, bw = (w - 8) / 2;
  for (const bx of [3, 5 + bw]) {
    s += rect(bx, sy, bw, sh, '#eff6f7', '#56767e', .65, 1.5);
    s += `<circle cx="${bx + bw / 2}" cy="${sy + sh * .46}" r="1.8" fill="#63838b"/>`;
    s += line(bx + bw / 2, sy + sh - 1, bx + bw / 2, sy + sh - 4.5, '#466269', .95);
  }
  const resY = sy + sh + 2, resH = h - resY - 2;
  s += rect(2, resY, w - 4, resH, '#b8d7df', '#587b83', .7, 1);
  for (let d = 6; d < w + resH; d += 7) {
    const x1 = Math.max(2, d - resH), y1 = Math.min(resY + resH, resY + d);
    const x2 = Math.min(w - 2, d), y2 = Math.max(resY, resY + d - w + 2);
    if (x2 > x1 && y1 > y2) s += line(x1, y1, x2, y2, '#88b2bd', .45);
  }
  if (id === 'homeTemple') {
    let s = rect(.4, .4, w - .8, h - .8, '#efe2c4', '#7e6238', .9, 1.8);
    s += rect(2, 3.5, w - 4, h - 5.5, '#f6edd7', '#a68756', .65, 1.2);
    s += rect(3, h - 3.8, w - 6, 2.4, '#c7a163', '#7e6238', .5, .8);
    const pr = Math.min(3.4, (h - 6) * .28);
    s += `<circle cx="${w / 2}" cy="${h * .50}" r="${pr}" fill="#e6c88a" stroke="#99763c" stroke-width=".65"/>`;
    s += `<circle cx="${w / 2}" cy="${h * .50}" r="1.2" fill="#9c6c2d"/>`;
    return s;
  }

  const hs = Math.min(14, w * .34, resH * .55);
  s += rect((w - hs) / 2, resY + (resH - hs) / 2, hs, hs, '#e4f0f2', '#4c6d75', .7, 1);
  s += line((w - hs) / 2, resY + (resH - hs) / 2, (w + hs) / 2, resY + (resH + hs) / 2, '#7e9ea6', .45);
  s += line((w + hs) / 2, resY + (resH - hs) / 2, (w - hs) / 2, resY + (resH + hs) / 2, '#7e9ea6', .45);
  return s;
}

function groundFurnSvg(id, g) {
  const o = house.furn[id], b = groundFurnBounds(id, g), metaEntry = houseFurnMeta[id];
  const isSel = houseSelected === id;
  let s = `<g data-hid="${id}" class="movable" aria-label="${metaEntry[0]}"><title>${metaEntry[0]} · ${ft(o.w)} × ${ft(o.h)}</title>`;
  s += `<g transform="${transform({ x: b.x, y: b.y, w: o.w, h: o.h, r: o.r })}">${groundFurnArt(id, o.w, o.h)}</g>`;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const shortTag = {
    dining: 'Dining (6P)', diningBasin: 'Washbasin', kitchen: 'Counter', tvChair: 'Chair', tvChair2: 'Chair', tvTable: 'TV Table', tvFridge: 'Fridge', tvBed: 'Bed', tvAC: 'AC',
    bed1: 'Bed 1', bed2: 'Bed 2', bed2AC: 'AC', homeTemple: 'Temple', washer: 'Washer', reservoir: 'Reservoir', bikeShed: 'Bike Garage',
    f1Lounge: 'Pantry / Desk', f1LivingSofa: 'Living Sofa', f1Bed3: 'Front Bed', f1Bed3Ward: 'Wardrobe'
  }[id];
  if (id === 'dining') {
    s += rect(cx - 17, cy - 5, 34, 10, '#f4ebd7', '#b39d79', .35, 1.5);
    s += wording(cx, cy, shortTag, 5.4, 'fill="#5a4834" font-weight="650"');
  } else if (id === 'diningBasin') {
    s += wording(cx, cy + 5.5, shortTag, 4.4, 'fill="#304850" font-weight="650" stroke="#e4eef0" stroke-width="1.4" paint-order="stroke"');
  } else if (id === 'homeTemple') {
    s += wording(cx, cy - 2.5, shortTag, 4.4, 'fill="#5e451e" font-weight="700" stroke="#f6edd7" stroke-width="1.4" paint-order="stroke"');
  } else if (id === 'bed1' || id === 'bed2' || id === 'tvBed' || id === 'f1Bed3') {
    s += wording(cx, cy + 4, shortTag, 6.8, 'fill="#5c4739" font-weight="650"');
    s += wording(cx, cy + 12.5, `${ft(o.w)} × ${ft(o.h)}`, 5.4, 'fill="#725a49"');
  } else if (id === 'tvAC' || id === 'bed2AC') {
    s += wording(cx, cy, 'AC', 4.6, 'fill="#2e4d54" font-weight="700"');
  } else if (id === 'kitchen') {
    s += wording(cx, cy - 1, 'Sink', 5.2, 'fill="#425744" font-weight="600" stroke="#e4ece2" stroke-width="1.6" paint-order="stroke"');
  } else if (id === 'tvChair' || id === 'tvChair2' || id === 'f1LivingSofa') {
    s += wording(cx, cy + 1, id === 'f1LivingSofa' ? 'Lounge Sofa' : 'Chair', id === 'tvChair2' ? 4.8 : 5.4, 'fill="#3f5440" font-weight="650"');
  } else if (id === 'tvTable') {
    s += `<g transform="translate(${b.x + Math.min(5, b.w * .27)} ${cy}) rotate(-90)">${wording(0, 0, 'TV Table', 4.6, 'fill="#4e3f2d" font-weight="650"')}</g>`;
  } else if (id === 'tvFridge') {
    s += wording(cx - 1, cy, 'Fridge', 5.2, 'fill="#334a54" font-weight="650"');
  } else if (id === 'bikeShed') {
    s += rect(cx - 34, b.y + 4, 68, 16, '#eef1ed', '#b4bfb7', .45, 1.5);
    s += wording(cx, b.y + 9.5, 'TIN SHED · BIKE', 4.6, 'fill="#34463b" font-weight="700"');
    s += wording(cx, b.y + 16, `Garage · ${ft(o.w)} × ${ft(o.h)}`, 4.1, 'fill="#55665a"');
  } else if (id === 'f1Lounge') {
    s += wording(cx + 5, cy + 5, 'Study / Pantry', 4.8, 'fill="#384e3b" font-weight="650"');
  } else if (id === 'f1Bed3Ward') {
    s += `<g transform="translate(${cx} ${cy}) rotate(${o.r % 180 ? -90 : 0})">${wording(0, 0, 'Wardrobe', 5.2, 'fill="#5b4d37" font-weight="650"')}</g>`;
  } else if (id === 'reservoir') {
    s += wording(cx, b.y + b.h * .22, 'Wash', 5.2, 'fill="#38575f" font-weight="600"');
    s += wording(cx, b.y + b.h * .72, 'Reservoir', 5.5, 'fill="#304e56" font-weight="650" stroke="#e1eff2" stroke-width="1.8" paint-order="stroke"');
  }
  if (isSel) s += houseSelectBox(b.x, b.y, b.w, b.h);
  return s + '</g>';
}

function houseSvgParts(floor, printOnly = false, noInteriors = typeof municipalityMode !== 'undefined' && municipalityMode) {
  const g = houseGeometry();
  const z = g.zones;
  const st = g.site;
  const showDims = dimensions || printOnly;
  const showSite = house.showSite !== false;
  const siteX0 = showSite ? st.plotX0 : 0;
  const siteY0 = showSite ? st.plotY0 : 0;
  const siteX1 = showSite ? st.plotX1 : g.totalW;
  const siteY1 = showSite ? st.plotY1 : g.totalH;
  const sideSwing = floor === 'ground' ? house.sideDoorW / 2 : 0;
  const mainSwing = floor === 'ground' ? house.mainDoorW / 2 : 0;
  const topR1 = siteY0 - (showSite ? 18 : Math.max(18, sideSwing + 14));
  const topR2 = topR1 - 17;
  const topR3 = showSite ? topR2 - 17 : topR2;
  const rightC1 = siteX1 + (showSite ? 18 : Math.max(22, mainSwing + 16));
  const rightC2 = rightC1 + 18;
  const botR1 = siteY1 + 16;
  const botR2 = botR1 + 17;
  const botR3 = showSite ? botR2 + 17 : botR2;
  const leftC1 = siteX0 - 18;
  const leftC2 = siteX0 - 36;
  const margin = {
    top: Math.max(60, -topR3 + 14),
    right: Math.max(76, rightC2 - g.totalW + 16),
    bottom: Math.max(68, botR3 + 22 - g.totalH),
    left: Math.max(56, -leftC2 + 16)
  };
  const vb = [-margin.left, -margin.top, g.totalW + margin.left + margin.right, g.totalH + margin.top + margin.bottom];

  let s = `<defs>
    <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx=".4" cy=".4" r=".13" fill="#bbc1b2"/></pattern>
    <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#d1d4c6" stroke-width=".35"/></pattern>
    <pattern id="tinStripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#6c7872" stroke-width="1" stroke-opacity=".18"/></pattern>
    <pattern id="terraceTile" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#c5d1c2" stroke-width=".45"/></pattern>
    <pattern id="gardenLeaf" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".7" fill="#7c9c69" fill-opacity=".28"/><circle cx="10" cy="11" r=".55" fill="#6b8a58" fill-opacity=".24"/></pattern>
  </defs>`;

  s += rect(vb[0] - 200, vb[1] - 200, vb[2] + 400, vb[3] + 400, 'url(#dots)');

  // 0. Surrounding Plot Setbacks (Back Garden, Usable Side Lane, Drainage Pipe Lane, Front Bike Garage Yard)
  if (showSite) {
    if (floor === 'ground') {
      if (g.northLaneW > 0) {
        s += rect(0, siteY0, g.totalW + g.frontYardW, g.northLaneW, '#efeae0');
        for (let px = 36; px < g.totalW + g.frontYardW; px += 36) s += line(px, siteY0, px, 0, '#ded7c8', .45);
        s += wording(110, siteY0 + g.northLaneW / 2, `Usable Side Lane · ${ft(g.northLaneW)} wide`, 5.4, 'fill="#554d40" font-weight="650"');
        s += wording(390, siteY0 + g.northLaneW / 2, `Regular side passage -> Side Entry & Garden`, 5.0, 'fill="#6b6254"');
      }
      if (g.southDrainW > 0) {
        s += rect(0, g.totalH, g.totalW + g.frontYardW, g.southDrainW, '#e4e4df');
        s += line(18, g.totalH + g.southDrainW * .36, g.totalW + g.frontYardW - 12, g.totalH + g.southDrainW * .36, '#5c879c', 1.1, 'stroke-dasharray="5 3"');
        s += line(18, g.totalH + g.southDrainW * .66, g.totalW + g.frontYardW - 12, g.totalH + g.southDrainW * .66, '#67706a', 1.4);
        for (const cxp of [g.utilityW + g.bath1W * .42, g.utilityW + g.bath1W + g.bath2W * .58]) {
          s += rect(cxp - 6, g.totalH + g.southDrainW * .48 - 5, 12, 10, '#cfd4cf', '#5e6861', .7, 1);
        }
        s += wording(395, g.totalH + g.southDrainW * .52, `Side Service Lane · ${ft(g.southDrainW)} (Drainage & Water Pipes — Not Usable)`, 5.2, 'fill="#4e5650" font-weight="650" stroke="#e4e4df" stroke-width="1.6" paint-order="stroke"');
      }
      if (g.frontYardW > 0) {
        s += rect(g.totalW, 0, g.frontYardW, g.totalH, '#f0ede3');
        for (let py = 24; py < g.totalH; py += 24) s += line(g.totalW, py, g.totalW + g.frontYardW, py, '#e0dacd', .4);
        s += wording(g.totalW + g.frontYardW * .54, 24, `Front Yard · ${ft(g.frontYardW)}`, 5.8, 'fill="#4b5a4e" font-weight="650"');
        s += wording(g.totalW + g.frontYardW * .54, 34, 'Main Entry Path', 4.8, 'fill="#657367"');
      }
      if (g.backGardenW > 0) {
        s += rect(siteX0, siteY0, g.backGardenW, st.plotH, '#e5eedb');
        s += rect(siteX0, siteY0, g.backGardenW, st.plotH, 'url(#gardenLeaf)');
        for (const [bx, by, br] of [[-95, -6, 13], [-102, 42, 15], [-92, 126, 14], [-98, 198, 16], [-72, 242, 13]]) {
          if (bx >= siteX0 + 8 && by >= siteY0 + 8 && by <= siteY1 - 8) {
            s += `<circle cx="${bx}" cy="${by}" r="${br}" fill="#b7cda1" fill-opacity=".55" stroke="#7f9c67" stroke-width=".7"/>`;
          }
        }
        // Stepping-stone garden path connecting north side lane + utility back door
        for (const [sx0, sy0] of [[-28, -22], [-28, 10], [-28, 42], [-28, 72], [-28, 96], [-56, 96]]) {
          if (sx0 >= siteX0 + 8 && sy0 >= siteY0 + 6) s += rect(sx0, sy0, 14, 10, '#dfd8c7', '#9c9481', .6, 2);
        }
        s += wording(siteX0 + g.backGardenW * .44, 150, 'Back Garden', 7.4, 'fill="#355232" font-weight="700"');
        s += wording(siteX0 + g.backGardenW * .44, 161, `${ft(g.backGardenW)} wide`, 5.6, 'fill="#4b6847"');
      }
      s += rect(siteX0, siteY0, st.plotW, st.plotH, 'none', '#566457', 1.6).replace('fill="none"', 'stroke-dasharray="7 3.5" fill="none"');
    } else {
      s += '<g opacity=".45" pointer-events="none">';
      s += rect(siteX0, siteY0, st.plotW, st.plotH, '#f3f2eb', '#788479', 1.3).replace('stroke-width="1.3"', 'stroke-dasharray="6 3" stroke-width="1.3"');
      if (g.backGardenW > 0) s += wording(siteX0 + g.backGardenW / 2, g.totalH / 2, `Back Garden Below (${ft(g.backGardenW)})`, 5.8, 'fill="#4d6249" font-weight="600"');
      if (g.northLaneW > 0) s += wording(g.totalW / 2, siteY0 + g.northLaneW / 2, `Usable Side Lane Below (${ft(g.northLaneW)})`, 5.2, 'fill="#5a5346"');
      if (g.southDrainW > 0) s += wording(g.totalW / 2, g.totalH + g.southDrainW / 2, `Drainage & Pipe Lane Below (${ft(g.southDrainW)} · Not Usable)`, 5.2, 'fill="#555c57"');
      if (g.frontYardW > 0) s += wording(g.totalW + g.frontYardW / 2, g.totalH * .76, `Bike Shed / Front (${ft(g.frontYardW)})`, 5.2, 'fill="#4f5c51"');
      s += '</g>';
    }
  }

  // 1. Far-left Tin-Shed Bay (Ground only)
  if (floor === 'ground') {
    s += rect(z.tinWasher.x, z.tinWasher.y, z.tinWasher.w, z.tinWasher.h, '#e8ebe6');
    s += rect(z.tinReservoir.x, z.tinReservoir.y, z.tinReservoir.w, z.tinReservoir.h, '#e4eaeb');
    s += rect(0, 0, g.utilityW, g.totalH, 'url(#tinStripe)');
  } else {
    s += rect(0, 0, g.utilityW, g.totalH, '#eef0ec');
    s += `<g opacity=".55">${rect(0, 0, g.utilityW, g.totalH, 'url(#tinStripe)')}</g>`;
  }

  // 2. Concrete Main Structure Room Fills
  if (floor === 'ground') {
    for (const r of [z.kitchen, z.tvRoom, z.bed1, z.bed2]) {
      s += rect(r.x, r.y, r.w, r.h, '#f5f3e9');
    }
    s += rect(z.veranda.x, z.veranda.y, z.veranda.w, z.veranda.h, '#e8ede4');
    for (let y = 6; y < z.veranda.h; y += 8) s += line(z.veranda.x, y, z.veranda.x + z.veranda.w, y, '#cfd8ca', .38);
    s += rect(z.dining.x, g.stairW, g.diningW, g.upperLeftH - g.stairW, '#f3f1e7');
    if (g.stairInset >= 6) {
      s += rect(g.stairX, g.slabEdgeY, g.stairW + g.diningW, g.stairInset, '#eae6d9');
    }
    s += rect(z.bath1.x, z.bath1.y, z.bath1.w, z.bath1.h, '#e6eff0');
    s += rect(z.bath2.x, z.bath2.y, z.bath2.w, z.bath2.h, '#e6eff0');
    s += rect(z.blue.x, z.blue.y, z.blue.w, g.upperLeftH, '#f1f0e6');
  } else {
    const rightIsBed3 = house.firstFloorRight !== 'terrace';
    const bathsBuilt = house.firstFloorBaths !== 'terrace';

    if (bathsBuilt) {
      s += rect(z.f1Bath1.x, z.f1Bath1.y, z.f1Bath1.w, z.f1Bath1.h, '#edece4');
      s += rect(z.f1Bath2.x, z.f1Bath2.y, z.f1Bath2.w, z.f1Bath2.h, '#e6eff0');
    } else {
      s += rect(z.terraceBaths.x, z.terraceBaths.y, z.terraceBaths.w, z.terraceBaths.h, '#e5ece2');
      s += rect(z.terraceBaths.x, z.terraceBaths.y, z.terraceBaths.w, z.terraceBaths.h, 'url(#terraceTile)');
    }

    s += rect(z.f1Living.x, z.f1Living.y, z.f1Living.w, z.f1Living.h, '#f5f3e9');
    if (rightIsBed3) {
      s += rect(z.f1Bed3.x, z.f1Bed3.y, z.f1Bed3.w, z.f1Bed3.h, '#f5f3e9');
    } else {
      s += rect(z.f1Bed3.x, z.f1Bed3.y, z.f1Bed3.w, z.f1Bed3.h, '#e5ece2');
      s += rect(z.f1Bed3.x, z.f1Bed3.y, z.f1Bed3.w, z.f1Bed3.h, 'url(#terraceTile)');
    }

    s += rect(z.upperLounge.x, z.upperLounge.y, z.upperLounge.w, z.upperLounge.h, house.firstFloorLounge === 'lounge' ? '#f3f0e5' : '#edece3');
    s += rect(z.dining.x, z.dining.y, z.dining.w, z.dining.h, '#eef1ea');
    s += line(z.dining.x, z.dining.y, z.dining.x + z.dining.w, z.dining.y + z.dining.h, '#c4ccb9', .55, 'stroke-dasharray="3 2.5"');
    s += line(z.dining.x + z.dining.w, z.dining.y, z.dining.x, z.dining.y + z.dining.h, '#c4ccb9', .55, 'stroke-dasharray="3 2.5"');
    s += rect(z.blue.x, z.blue.y, z.blue.w, g.f1UpperLeftH, '#efeee4');
  }

  // Optional 1 ft grid
  if (grid) {
    if (floor === 'ground') s += rect(0, 0, g.totalW, g.totalH, 'url(#grid)');
    else s += rect(g.utilityW, 0, g.coreW + HOUSE_RIGHT.totalW, g.totalH, 'url(#grid)');
  }

  // 3. Open Dining Passage divider line (between stair void and open corridor)
  s += line(z.blue.x, 0, z.blue.x, floor === 'ground' ? g.upperLeftH : g.f1UpperLeftH, '#c5c7ba', .7, 'stroke-dasharray="4 3"');

  // 4. Optional ground-floor reference lines under 1st-floor terrace bays
  if (floor === 'first' && house.showRoofBelow && (house.firstFloorRight === 'terrace' || house.firstFloorBaths === 'terrace')) {
    s += '<g opacity=".55">';
    if (house.firstFloorBaths === 'terrace') {
      s += line(g.utilityW + g.bath1W, g.f1UpperLeftH, g.utilityW + g.bath1W, g.totalH, '#7e8f81', 1.4, 'stroke-dasharray="5 3.5"');
    }
    if (house.firstFloorRight === 'terrace') {
      s += line(g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, HOUSE_RIGHT.topH, g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, g.totalH, '#98a69a', .9, 'stroke-dasharray="2.5 3"');
    }
    s += '</g>';
  }

  // 5. Room Floor Labels (under furniture)
  s += '<g pointer-events="none">';
  if (floor === 'ground') {
    if (noInteriors) {
      s += rect(4, 3, g.utilityW - 8, 10, '#f1f4f3', '#8c9ea1', .4, 1.5);
      s += wording(g.utilityW / 2, 8, 'TIN SHED · GROUND ONLY', 4.7, 'fill="#42585c" font-weight="700"');
      s += wording(g.utilityW / 2, g.reservoirY * .48 - 4, 'Utility / Wash Area', 6.8, 'fill="#374d50" font-weight="650"');
      s += wording(g.utilityW / 2, g.reservoirY * .48 + 5.5, `${ft(g.utilityW)} × ${ft(g.reservoirY)} · ${Math.round(g.utilityW * g.reservoirY / 144)} sq ft`, 5.2, 'fill="#556b6e"');
      const resH = g.totalH - g.reservoirY;
      s += wording(g.utilityW / 2, g.reservoirY + resH * .44 - 4, 'Reservoir & Wash', 6.4, 'fill="#374d50" font-weight="650"');
      s += wording(g.utilityW / 2, g.reservoirY + resH * .44 + 5.5, `${ft(g.utilityW)} × ${ft(resH)} · ${Math.round(g.utilityW * resH / 144)} sq ft`, 5.1, 'fill="#556b6e"');
      s += wording(g.utilityW / 2, g.totalH - 5, 'NO CONCRETE CEILING', 4.3, 'fill="#4d6366" font-weight="650"');

      s += wording(g.diningX + g.diningW / 2, g.stairW + 10, 'Stair Landing', 6.0, 'fill="#5b6658" font-weight="650"');
      s += wording(g.blueX + g.blueW / 2, g.upperLeftH * .43 - 6, 'Open Dining', 6.6, 'fill="#30483b" font-weight="650"');
      s += wording(g.blueX + g.blueW / 2, g.upperLeftH * .43 + 3, '& Passage', 6.6, 'fill="#30483b" font-weight="650"');
      s += wording(g.blueX + g.blueW / 2, g.upperLeftH * .43 + 12, `${ft(g.blueW)} × ${ft(g.upperLeftH)} · ${Math.round(g.blueW * g.upperLeftH / 144)} sq ft`, 5.1, 'fill="#586a5c"');

      s += wording(g.utilityW + g.bath1W / 2, g.upperLeftH + g.bathH * .48 - 3, 'Bath 1', 7.2, 'fill="#364f54" font-weight="650"');
      s += wording(g.utilityW + g.bath1W / 2, g.upperLeftH + g.bathH * .48 + 6.5, `${ft(g.bath1W)} × ${ft(g.bathH)} · ${Math.round(g.bath1W * g.bathH / 144)} sq ft`, 5.0, 'fill="#526a6f"');
      s += wording(g.utilityW + g.bath1W + g.bath2W / 2, g.upperLeftH + g.bathH * .48 - 3, 'Bath 2', 7.2, 'fill="#364f54" font-weight="650"');
      s += wording(g.utilityW + g.bath1W + g.bath2W / 2, g.upperLeftH + g.bathH * .48 + 6.5, `${ft(g.bath2W)} × ${ft(g.bathH)} · ${Math.round(g.bath2W * g.bathH / 144)} sq ft`, 5.0, 'fill="#526a6f"');

      s += wording(g.leftW + HOUSE_RIGHT.kitchenW / 2, HOUSE_RIGHT.topH * .5 - 4, 'Kitchen', 8.4, 'fill="#30483b" font-weight="650"');
      s += wording(g.leftW + HOUSE_RIGHT.kitchenW / 2, HOUSE_RIGHT.topH * .5 + 7, '7′ × 9′ 6″ · 67 sq ft', 5.6, 'fill="#586a5c"');
      s += wording(g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW / 2, HOUSE_RIGHT.topH * .5 - 4, 'TV / Living Room', 8.2, 'fill="#30483b" font-weight="650"');
      s += wording(g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW / 2, HOUSE_RIGHT.topH * .5 + 7, '13′ × 9′ 6″ · 124 sq ft', 5.8, 'fill="#586a5c"');
      s += wording(z.veranda.x + z.veranda.w / 2, HOUSE_RIGHT.topH * .5 - 4, 'Veranda', 8.0, 'fill="#334c3d" font-weight="650"');
      s += wording(z.veranda.x + z.veranda.w / 2, HOUSE_RIGHT.topH * .5 + 7, '6′ × 9′ 6″ · 57 sq ft', 5.4, 'fill="#556b5c"');
      s += wording(z.bed1.x + z.bed1.w / 2, z.bed1.y + z.bed1.h * .5 - 4, 'Bedroom 1', 8.6, 'fill="#30483b" font-weight="650"');
      s += wording(z.bed1.x + z.bed1.w / 2, z.bed1.y + z.bed1.h * .5 + 7, '13′ × 10′ · 130 sq ft', 6.0, 'fill="#586a5c"');
      s += wording(z.bed2.x + z.bed2.w / 2, z.bed2.y + z.bed2.h * .5 - 4, 'Bedroom 2', 8.6, 'fill="#30483b" font-weight="650"');
      s += wording(z.bed2.x + z.bed2.w / 2, z.bed2.y + z.bed2.h * .5 + 7, '13′ × 10′ · 130 sq ft', 6.0, 'fill="#586a5c"');
    } else {
      s += rect(4, 3, g.utilityW - 8, 10, '#f1f4f3', '#8c9ea1', .4, 1.5);
      s += wording(g.utilityW / 2, 8, 'TIN SHED · GROUND ONLY', 4.7, 'fill="#42585c" font-weight="700"');
      s += wording(g.utilityW / 2, g.reservoirY * .62, 'Utility /', 7.4, 'fill="#374d50" font-weight="650"');
      s += wording(g.utilityW / 2, g.reservoirY * .62 + 9.5, 'Washing', 7.4, 'fill="#374d50" font-weight="650"');
      s += wording(g.utilityW / 2, g.reservoirY * .62 + 18.5, `${ft(g.utilityW)} × ${ft(g.reservoirY)}`, 5.6, 'fill="#556b6e"');
      s += wording(g.utilityW / 2, g.totalH - 5, 'NO CONCRETE CEILING', 4.3, 'fill="#4d6366" font-weight="650"');

      s += wording(g.diningX + g.diningW / 2, g.stairW + 8, 'Dining Pocket', 6.4, 'fill="#5b6658" font-weight="650"');
      if (g.stairInset >= 6) {
        s += wording(g.diningX + 17, g.slabEdgeY + 8.5, 'CEILING OVER', 3.7, 'fill="#586459" font-weight="650"');
        s += wording(g.diningX + 17, g.slabEdgeY + 13.5, 'WASHBASIN', 3.7, 'fill="#586459" font-weight="650"');
      }
      s += wording(g.blueX + g.blueW / 2, 16, 'Open Dining', 6.4, 'fill="#30483b" font-weight="650"');
      s += wording(g.blueX + g.blueW / 2, 24.5, '& Passage', 6.4, 'fill="#30483b" font-weight="650"');
      s += wording(g.blueX + g.blueW / 2, 33, `${ft(g.blueW)} × ${ft(g.upperLeftH)}`, 5.4, 'fill="#586a5c"');

      s += wording(g.utilityW + g.bath1W * .46, g.upperLeftH + g.bathH * .56, 'Bath 1', 7.0, 'fill="#364f54" font-weight="650"');
      s += wording(g.utilityW + g.bath1W * .46, g.upperLeftH + g.bathH * .56 + 8.2, `${ft(g.bath1W)} × ${ft(g.bathH)}`, 5.4, 'fill="#526a6f"');
      s += wording(g.utilityW + g.bath1W + g.bath2W * .46, g.upperLeftH + g.bathH * .56, 'Bath 2', 7.0, 'fill="#364f54" font-weight="650"');
      s += wording(g.utilityW + g.bath1W + g.bath2W * .46, g.upperLeftH + g.bathH * .56 + 8.2, `${ft(g.bath2W)} × ${ft(g.bathH)}`, 5.4, 'fill="#526a6f"');

      s += wording(g.leftW + 29, 52, 'Kitchen', 8.2, 'fill="#30483b" font-weight="650"');
      s += wording(g.leftW + 29, 62, '7′ × 9′ 6″', 6.2, 'fill="#586a5c"');
      s += wording(g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW * .43, 102, 'TV / Living Room · 13′ × 9′ 6″', 6.4, 'fill="#30483b" font-weight="650"');
      s += wording(z.veranda.x + z.veranda.w / 2, 34, 'Veranda', 8, 'fill="#334c3d" font-weight="650"');
      s += wording(z.veranda.x + z.veranda.w / 2, 44, '6′ × 9′ 6″', 6, 'fill="#556b5c"');
      s += wording(z.bed1.x + 41, z.bed1.y + 62, 'Bedroom 1', 8, 'fill="#30483b" font-weight="650"');
      s += wording(z.bed1.x + 41, z.bed1.y + 72.5, '13′ × 10′', 6.2, 'fill="#586a5c"');
      s += wording(z.bed2.x + 36, z.bed2.y + 62, 'Bedroom 2', 8, 'fill="#30483b" font-weight="650"');
      s += wording(z.bed2.x + 36, z.bed2.y + 72.5, '13′ × 10′', 6.2, 'fill="#586a5c"');
    }
  } else {
    s += wording(g.utilityW / 2, g.totalH / 2 - 12, 'TIN SHED BELOW', 6.8, 'fill="#526466" font-weight="700"');
    s += wording(g.utilityW / 2, g.totalH / 2, 'Ground tin shed below', 5.4, 'fill="#657678"');
    s += wording(g.utilityW / 2, g.totalH / 2 + 8.5, 'No 1st-floor slab', 5.4, 'fill="#657678"');

    s += wording(g.diningX + g.diningW / 2, g.stairW + g.diningH / 2 - 4, 'Open Well', 6.5, 'fill="#5f6c5e" font-weight="650"');
    s += wording(g.diningX + g.diningW / 2, g.stairW + g.diningH / 2 + 5, 'Stairs Below', 5.5, 'fill="#727f71"');

    s += wording(g.blueX + g.blueW / 2, g.f1UpperLeftH * .44, 'Open Hall', 6.8, 'fill="#30483b" font-weight="700"');
    s += wording(g.blueX + g.blueW / 2, g.f1UpperLeftH * .44 + 9.5, 'No Room or Wall', 5.6, 'fill="#4d6355" font-weight="600"');
    s += wording(g.blueX + g.blueW / 2, g.f1UpperLeftH * .44 + 18, `${ft(g.blueW)} × ${ft(g.f1UpperLeftH)}`, 5.4, 'fill="#586a5c"');

    const loungeTitle = house.firstFloorLounge === 'lounge' ? 'Upper Study / Pantry' : 'Open Stair Passage';
    const loungeNote = house.firstFloorLounge === 'lounge' ? 'Over ground kitchen' : 'To bedroom entry';
    s += wording(z.upperLounge.x + z.upperLounge.w / 2, noInteriors ? 48 : 56, loungeTitle, 6.8, 'fill="#30483b" font-weight="650"');
    s += wording(z.upperLounge.x + z.upperLounge.w / 2, noInteriors ? 58 : 66, '7′ × 9′ 6″', 5.8, 'fill="#586a5c"');
    s += wording(z.upperLounge.x + z.upperLounge.w / 2, noInteriors ? 67 : 75, loungeNote, 5.2, 'fill="#667668"');

    if (noInteriors) {
      s += wording(z.f1Living.x + z.f1Living.w / 2, z.f1Living.y + z.f1Living.h * .5 - 4, 'Family Living Lounge', 8.4, 'fill="#30483b" font-weight="650"');
      s += wording(z.f1Living.x + z.f1Living.w / 2, z.f1Living.y + z.f1Living.h * .5 + 7, '13′ × 10′ · 130 sq ft', 6.0, 'fill="#586a5c"');
    } else {
      s += wording(z.f1Living.x + z.f1Living.w / 2, z.f1Living.y + 54, 'Family Living Lounge', 8.4, 'fill="#30483b" font-weight="650"');
      s += wording(z.f1Living.x + z.f1Living.w / 2, z.f1Living.y + 65, '13′ × 10′ · Over Bed 1', 6.2, 'fill="#586a5c"');
    }

    if (house.firstFloorRight !== 'terrace') {
      if (noInteriors) {
        s += wording(z.f1Bed3.x + z.f1Bed3.w / 2, z.f1Bed3.y + z.f1Bed3.h * .5 - 5, 'Front Bedroom', 8.4, 'fill="#30483b" font-weight="650"');
        s += wording(z.f1Bed3.x + z.f1Bed3.w / 2, z.f1Bed3.y + z.f1Bed3.h * .5 + 6, '13′ × 10′ · 130 sq ft', 6.0, 'fill="#586a5c"');
        s += wording(z.f1Bed3.x + z.f1Bed3.w / 2, z.f1Bed3.y + z.f1Bed3.h * .5 + 15.5, '(No Balcony)', 5.2, 'fill="#586a5c"');
      } else {
        s += wording(z.f1Bed3.x + z.f1Bed3.w * .58, z.f1Bed3.y + 98, 'Front Bedroom · 13′ × 10′', 6.4, 'fill="#30483b" font-weight="650"');
        s += wording(z.f1Bed3.x + z.f1Bed3.w * .58, z.f1Bed3.y + 107.5, '(No Balcony)', 5.4, 'fill="#586a5c"');
      }
    } else {
      s += wording(z.f1Bed3.x + z.f1Bed3.w / 2, z.f1Bed3.y + 52, 'Open Front Terrace', 8.8, 'fill="#334d3e" font-weight="650"');
      s += wording(z.f1Bed3.x + z.f1Bed3.w / 2, z.f1Bed3.y + 64, '13′ × 10′ · Over Bed 2', 6.2, 'fill="#52685a"');
    }

    if (house.firstFloorBaths !== 'terrace') {
      s += wording(z.f1Bath1.x + z.f1Bath1.w / 2, z.f1Bath1.y + z.f1Bath1.h * .44, 'Linen / Utility', 6.8, 'fill="#424a3e" font-weight="650"');
      s += wording(z.f1Bath1.x + z.f1Bath1.w / 2, z.f1Bath1.y + z.f1Bath1.h * .44 + 9, `${ft(g.bath1W)} × ${ft(g.f1BathH)}`, 5.4, 'fill="#60675a"');
      s += wording(z.f1Bath2.x + z.f1Bath2.w / 2, z.f1Bath2.y + z.f1Bath2.h * .44, '1st-Fl Bath', 7.2, 'fill="#364f54" font-weight="650"');
      s += wording(z.f1Bath2.x + z.f1Bath2.w / 2, z.f1Bath2.y + z.f1Bath2.h * .44 + 9, `${ft(g.bath2W)} × ${ft(g.f1BathH)}`, 5.4, 'fill="#526a6f"');
    } else {
      s += wording(z.terraceBaths.x + z.terraceBaths.w / 2, z.terraceBaths.y + z.terraceBaths.h * .46, 'Terrace over Baths', 7.4, 'fill="#364f40" font-weight="650"');
      s += wording(z.terraceBaths.x + z.terraceBaths.w / 2, z.terraceBaths.y + z.terraceBaths.h * .46 + 10, `${ft(g.coreW)} × ${ft(g.f1BathH)}`, 5.8, 'fill="#556b5c"');
    }
  }
  s += '</g>';

  // 6. Stairs
  s += houseStairsSvg(g, floor);

  // 7. Concrete Walls & Tin-Shed Envelope
  const wallCol = '#35483e';
  if (floor === 'ground') {
    s += rect(.8, .8, g.utilityW - 1.6, g.totalH - 1.6, 'none', '#617275', 1.5)
      .replace('fill="none"', 'stroke-dasharray="5 3" fill="none"');
    s += line(0, g.reservoirY, g.utilityW, g.reservoirY, '#617275', 1.3, 'stroke-dasharray="4 2.5"');

    s += rect(g.utilityW, 0, g.coreW + HOUSE_RIGHT.totalW, g.totalH, 'none', wallCol, 3.6);
    const wallsList = [
      [g.leftW, 0, g.leftW, g.totalH],
      [g.leftW + HOUSE_RIGHT.kitchenW, 0, g.leftW + HOUSE_RIGHT.kitchenW, HOUSE_RIGHT.topH],
      [g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, 0, g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, HOUSE_RIGHT.topH],
      [g.leftW, HOUSE_RIGHT.topH, g.totalW, HOUSE_RIGHT.topH],
      [g.leftW + HOUSE_RIGHT.bed1W, HOUSE_RIGHT.topH, g.leftW + HOUSE_RIGHT.bed1W, g.totalH],
      [g.utilityW, g.upperLeftH, g.leftW, g.upperLeftH],
      [g.utilityW + g.bath1W, g.upperLeftH, g.utilityW + g.bath1W, g.totalH]
    ];
    for (const [x1, y1, x2, y2] of wallsList) s += line(x1, y1, x2, y2, wallCol, 2.8);
    s += line(g.diningX, g.stairW, g.blueX, g.stairW, '#758278', 1, 'stroke-dasharray="3 2"');
    s += line(g.diningX, g.stairW, g.diningX, g.slabEdgeY, '#758278', 1, 'stroke-dasharray="3 2"');
    s += line(g.diningX, g.slabEdgeY, g.blueX, g.slabEdgeY, '#6d7d70', 1.1, 'stroke-dasharray="3 2"');
  } else {
    const rightIsBed3 = house.firstFloorRight !== 'terrace';
    const bathsBuilt = house.firstFloorBaths !== 'terrace';
    s += rect(.8, .8, g.utilityW - 1.6, g.totalH - 1.6, 'none', '#7d8c8f', 1.2)
      .replace('fill="none"', 'stroke-dasharray="4 3" fill="none"');
    s += rect(g.utilityW, 0, g.coreW + HOUSE_RIGHT.totalW, g.totalH, 'none', wallCol, 3.6);
    if (!rightIsBed3) {
      // stepped right parapet for open terrace below balcony line
      s += line(g.totalW, HOUSE_RIGHT.topH, g.totalW, g.totalH, '#657869', 2.4);
    }
    if (!bathsBuilt) {
      s += line(g.utilityW, g.f1UpperLeftH, g.utilityW, g.totalH, '#657869', 2.4);
      s += line(g.utilityW, g.totalH, g.leftW, g.totalH, '#657869', 2.4);
    }
    s += line(g.leftW, 0, g.leftW, g.totalH, wallCol, 2.8);
    s += line(g.leftW, HOUSE_RIGHT.topH, g.totalW, HOUSE_RIGHT.topH, wallCol, 2.8);
    s += line(g.leftW + HOUSE_RIGHT.bed1W, HOUSE_RIGHT.topH, g.leftW + HOUSE_RIGHT.bed1W, g.totalH, rightIsBed3 ? wallCol : '#657869', 2.8);
    s += line(g.utilityW, g.f1UpperLeftH, g.leftW, g.f1UpperLeftH, wallCol, 3);
    if (bathsBuilt) {
      s += line(g.utilityW + g.bath1W, g.f1UpperLeftH, g.utilityW + g.bath1W, g.totalH, wallCol, 2.6);
    }
  }

  // 8. Openings, Doors, Windows & Interactive Items
  if (floor === 'ground') {
    const resDoorY = Math.min(g.upperLeftH - 28, Math.max(g.reservoirY + 2, g.upperLeftH - 28));
    if (!noInteriors) s += houseBathArt(z.bath1, true) + houseBathArt(z.bath2, true);
    s += houseSwingDoor(0, Math.min(82, g.reservoirY - 34), 26, 0, 1, 1, 0);
    s += houseSwingDoor(36, g.reservoirY, 22, -1, 0, 0, -1);
    s += houseSwingDoor(g.utilityW, resDoorY, 26, 0, 1, -1, 0);

    // Open Dining -> Kitchen open archway (lower section aligned toward Bedroom 1 door)
    s += line(g.leftW, 76, g.leftW, 110, '#f9f8f2', 4.4);
    s += line(g.leftW, 76, g.leftW, 110, '#a6b1a4', .7, 'stroke-dasharray="2 2"');

    // Kitchen -> TV Room, TV Room -> Veranda (bottom corner), Kitchen -> Bed 1, Bed 1 <-> Bed 2, Veranda -> Bed 2
    s += houseSwingDoor(g.leftW + HOUSE_RIGHT.kitchenW, 111, 24, 0, -1, 1, 0);
    s += houseSwingDoor(g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, HOUSE_RIGHT.topH - 2, 30, 0, -1, -1, 0);
    s += houseWin(g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, 14, g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, 52, 1, 0);

    s += houseSwingDoor(g.leftW + 70, HOUSE_RIGHT.topH, 30, -1, 0, 0, 1);
    s += houseSwingDoor(g.leftW + HOUSE_RIGHT.bed1W, HOUSE_RIGHT.topH + 4, 28, 0, 1, 1, 0);
    s += houseSwingDoor(g.totalW - 3, HOUSE_RIGHT.topH, 30, -1, 0, 0, 1);

    const b1DoorR = g.utilityW + g.bath1W - 3;
    const b1Span = Math.min(26, g.bath1W - 8);
    s += houseSwingDoor(b1DoorR, g.upperLeftH, b1Span, -1, 0, 0, 1);

    const b2Start = Math.max(g.blueX, g.utilityW + g.bath1W);
    const b2DoorR = g.leftW - 3;
    if (b2DoorR - b2Start >= 24) {
      const b2Span = Math.min(26, b2DoorR - b2Start - 2);
      s += houseSwingDoor(b2DoorR, g.upperLeftH, b2Span, -1, 0, 0, 1);
    }

    s += houseWin(g.leftW + 14, 0, g.leftW + 52, 0, 0, 1);
    s += houseWin(g.leftW + HOUSE_RIGHT.kitchenW + 88, 0, g.leftW + HOUSE_RIGHT.kitchenW + 136, 0, 0, 1);
    s += houseWin(g.leftW + 50, g.totalH, g.leftW + 106, g.totalH, 0, -1);
    s += houseWin(g.leftW + HOUSE_RIGHT.bed1W + 50, g.totalH, g.leftW + HOUSE_RIGHT.bed1W + 106, g.totalH, 0, -1);
    s += houseWin(g.totalW, HOUSE_RIGHT.topH + 38, g.totalW, HOUSE_RIGHT.topH + 82, -1, 0);
    s += houseWin(g.utilityW + g.bath1W * .35, g.totalH, g.utilityW + g.bath1W * .35 + 22, g.totalH, 0, -1);
    s += houseWin(g.utilityW + g.bath1W + g.bath2W * .35, g.totalH, g.utilityW + g.bath1W + g.bath2W * .35 + 22, g.totalH, 0, -1);
    s += houseWin(0, 16, 0, 48, 1, 0);

    const sx = g.blueX + clamp(house.sideDoorX, 0, Math.max(0, g.blueW - house.sideDoorW));
    const sw = clamp(house.sideDoorW, 12, g.blueW);
    s += houseDoubleDoor('sideDoor', sx, 0, sw, 0, -1, 1, 0, 'Side Entry', houseSelected === 'sideDoor');

    const my = clamp(house.mainDoorY, 0, Math.max(0, HOUSE_RIGHT.topH - house.mainDoorW));
    const mw = clamp(house.mainDoorW, 12, HOUSE_RIGHT.topH);
    if (my >= 24) {
      s += houseWin(g.totalW, Math.max(8, my - 46), g.totalW, my - 4, -1, 0);
    } else if (HOUSE_RIGHT.topH - (my + mw) >= 24) {
      s += houseWin(g.totalW, my + mw + 4, g.totalW, Math.min(HOUSE_RIGHT.topH - 8, my + mw + 46), -1, 0);
    }
    s += houseDoubleDoor('mainDoor', g.totalW, my, mw, 1, 0, 0, 1, 'Main Entry', houseSelected === 'mainDoor');

    if (!noInteriors) {
      const activeGround = houseFurnKeys.filter(k => houseFurnFloor[k] === 'ground' && (k !== 'bikeShed' || (showSite && g.frontYardW >= 24)));
      for (const id of activeGround) {
        if (id !== houseSelected) s += groundFurnSvg(id, g);
      }
      if (activeGround.includes(houseSelected)) s += groundFurnSvg(houseSelected, g);
    }
  } else {
    const rightIsBed3 = house.firstFloorRight !== 'terrace';
    const bathsBuilt = house.firstFloorBaths !== 'terrace';

    s += houseWin(g.blueX + 10, 0, g.leftW - 10, 0, 0, 1);
    s += houseWin(g.leftW + 18, 0, g.leftW + 66, 0, 0, 1);
    s += line(g.leftW, 24, g.leftW, 90, '#f9f8f2', 4.4);
    s += line(g.leftW, 24, g.leftW, 90, '#9eb1a5', .7, 'stroke-dasharray="2.2 2"');

    // Family Living door from Open Hall + TV console on north wall + bottom window
    const livDoorY = HOUSE_RIGHT.topH + Math.min(28, Math.max(6, (g.f1UpperLeftH - HOUSE_RIGHT.topH - 30) / 2));
    s += houseSwingDoor(g.leftW, livDoorY, 30, 0, 1, 1, 0);
    if (!noInteriors) s += rect(z.f1Living.x + 48, z.f1Living.y + 1, 52, 4, '#51635c', '#2c413a', .6, .8);
    s += houseWin(z.f1Living.x + 46, g.totalH, z.f1Living.x + 108, g.totalH, 0, -1);

    // 1st-floor Front Bedroom (no balcony) or Terrace doors/windows
    if (rightIsBed3) {
      s += houseSwingDoor(z.f1Bed3.x, HOUSE_RIGHT.topH + 12, 30, 0, 1, 1, 0);
      s += houseWin(z.f1Bed3.x + 50, g.totalH, z.f1Bed3.x + 106, g.totalH, 0, -1);
      s += houseWin(g.totalW, HOUSE_RIGHT.topH + 38, g.totalW, HOUSE_RIGHT.topH + 82, -1, 0);
    } else {
      s += houseSwingDoor(z.f1Bed3.x, HOUSE_RIGHT.topH + 22, 32, 0, 1, 1, 0);
    }

    // 1st-floor Bathrooms or Terrace access
    if (bathsBuilt) {
      if (!noInteriors) {
        s += houseBathArt(z.f1Bath2, true);
        // Linen / utility shelves inside f1Bath1
        s += rect(z.f1Bath1.x + 4, z.f1Bath1.y + 4, 14, z.f1Bath1.h - 8, '#ded4be', '#7b6e56', .65, 1);
        s += rect(z.f1Bath1.x + 22, z.f1Bath1.y + z.f1Bath1.h - 16, Math.max(18, z.f1Bath1.w - 38), 12, '#e8e0cc', '#7b6e56', .6, 1);
      }
      const b2Start = Math.max(g.blueX, g.utilityW + g.bath1W);
      if (g.leftW - b2Start >= 24) {
        const b2Span = Math.min(28, g.leftW - b2Start - 4);
        s += houseSwingDoor(b2Start + 4, g.f1UpperLeftH, b2Span, 1, 0, 0, 1);
      }
      s += houseSwingDoor(g.utilityW + g.bath1W, g.f1UpperLeftH + 10, 26, 0, 1, -1, 0);
      s += houseWin(z.f1Bath1.x + z.f1Bath1.w * .35, g.totalH, z.f1Bath1.x + z.f1Bath1.w * .35 + 22, g.totalH, 0, -1);
      s += houseWin(z.f1Bath2.x + z.f1Bath2.w * .35, g.totalH, z.f1Bath2.x + z.f1Bath2.w * .35 + 22, g.totalH, 0, -1);
    } else {
      const tDoorSpan = Math.min(32, Math.max(24, g.blueW - 12));
      const tDoorX = g.blueX + (g.blueW - tDoorSpan) / 2;
      s += houseSwingDoor(tDoorX, g.f1UpperLeftH, tDoorSpan, 1, 0, 0, 1);
    }

    const bedOriginX = g.leftW + HOUSE_RIGHT.kitchenW;
    s += `<g data-hid="newBedroom" aria-label="1st-floor Bedroom and Balcony"><title>1st-floor Bedroom &amp; Balcony · Click to edit interior</title>`;
    s += `<g transform="translate(${bedOriginX} 0)">`;
    s += rect(0, 0, ROOM.w + BALCONY.depth + 2, ROOM.h, 'transparent');
    s += `<g pointer-events="none">`;
    s += rect(-1.9, -1.9, ROOM.w + 3.8, ROOM.h + 3.8, '#35483e', 'none', 0, .2);
    s += rect(0, 0, ROOM.w, ROOM.h, '#f5f3e9');
    if (grid) s += rect(0, 0, ROOM.w, ROOM.h, 'url(#grid)');
    s += bedroomInteriorLayers(false, false, false, noInteriors);
    s += balconySvg();
    s += '</g></g>';
    if (houseSelected === 'newBedroom') {
      s += houseSelectBox(bedOriginX - 2, -2, ROOM.w + BALCONY.depth + 6, ROOM.h + 4, 2.2);
    }
    s += '</g>';

    if (!noInteriors) {
      const f1ActiveKeys = ['f1LivingSofa'];
      if (house.firstFloorLounge === 'lounge') f1ActiveKeys.push('f1Lounge');
      if (rightIsBed3) f1ActiveKeys.push('f1Bed3', 'f1Bed3Ward');
      for (const id of f1ActiveKeys) {
        if (id !== houseSelected) s += groundFurnSvg(id, g);
      }
      if (f1ActiveKeys.includes(houseSelected)) s += groundFurnSvg(houseSelected, g);
    }
  }

  // 9. Exterior Dimensions & Scale Bar
  if (showDims) {
    const baseTopXs = floor === 'ground'
      ? [0, g.utilityW, g.blueX, g.leftW, g.leftW + HOUSE_RIGHT.kitchenW, g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, g.totalW]
      : [0, g.utilityW, g.blueX, g.leftW, g.leftW + HOUSE_RIGHT.kitchenW, g.leftW + HOUSE_RIGHT.kitchenW + ROOM.w, g.totalW];
    const topXs = [
      ...(showSite && g.backGardenW > 0 ? [siteX0] : []),
      ...baseTopXs,
      ...(showSite && g.frontYardW > 0 ? [siteX1] : [])
    ];
    for (const x of topXs) s += line(x, siteY0 - 4, x, topR1 - 2, '#8f978a', .4);
    for (const x of [0, g.leftW, g.totalW]) s += line(x, topR1 - 2, x, topR2 - 2, '#8f978a', .4);
    if (showSite) {
      for (const x of [siteX0, siteX1]) s += line(x, topR1 - 2, x, topR3 - 2, '#8f978a', .4);
      if (g.backGardenW > 0) s += houseDim(siteX0, topR1, 0, topR1, `Garden ${ft(g.backGardenW)}`);
      if (g.frontYardW > 0) s += houseDim(g.totalW, topR1, siteX1, topR1, `Front ${ft(g.frontYardW)}`);
      s += houseDim(siteX0, topR3, siteX1, topR3, `Total Plot Length ${ft(st.plotW)}`);
    }

    s += houseDim(0, topR1, g.utilityW, topR1, ft(g.utilityW));
    s += houseDim(g.utilityW, topR1, g.blueX, topR1, ft(g.stairW + g.diningW));
    s += houseDim(g.blueX, topR1, g.leftW, topR1, ft(g.blueW));
    if (floor === 'ground') {
      s += houseDim(g.leftW, topR1, g.leftW + HOUSE_RIGHT.kitchenW, topR1, '7′ 0″');
      s += houseDim(g.leftW + HOUSE_RIGHT.kitchenW, topR1, g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, topR1, '13′ 0″');
      s += houseDim(g.leftW + HOUSE_RIGHT.kitchenW + HOUSE_RIGHT.tvRoomW, topR1, g.totalW, topR1, '6′ 0″');
    } else {
      s += houseDim(g.leftW, topR1, g.leftW + HOUSE_RIGHT.kitchenW, topR1, '7′ 0″');
      s += houseDim(g.leftW + HOUSE_RIGHT.kitchenW, topR1, g.leftW + HOUSE_RIGHT.kitchenW + ROOM.w, topR1, '16′ 0″');
      s += houseDim(g.leftW + HOUSE_RIGHT.kitchenW + ROOM.w, topR1, g.totalW, topR1, '3′ 0″');
    }

    s += houseDim(0, topR2, g.leftW, topR2, `House Left ${ft(g.leftW)}`);
    s += houseDim(g.leftW, topR2, g.totalW, topR2, 'House Right 26′ 0″');

    const botXs = [
      ...(showSite && g.backGardenW > 0 ? [siteX0] : []),
      0, g.utilityW, g.utilityW + g.bath1W, g.leftW, g.leftW + HOUSE_RIGHT.bed1W, g.totalW,
      ...(showSite && g.frontYardW > 0 ? [siteX1] : [])
    ];
    for (const x of botXs) s += line(x, siteY1 + 4, x, botR1 + 2, '#8f978a', .4);
    for (const x of [0, g.utilityW, g.totalW]) s += line(x, botR1 + 2, x, botR2 + 2, '#8f978a', .4);
    if (showSite) {
      for (const x of [siteX0, siteX1]) s += line(x, botR1 + 2, x, botR3 + 2, '#8f978a', .4);
      if (g.backGardenW > 0) s += houseDim(siteX0, botR1, 0, botR1, `Garden ${ft(g.backGardenW)}`);
      if (g.frontYardW > 0) s += houseDim(g.totalW, botR1, siteX1, botR1, `Front ${ft(g.frontYardW)}`);
      s += houseDim(siteX0, botR3, siteX1, botR3, `Overall Plot ${ft(st.plotW)} × ${ft(st.plotH)}`);
    }
    s += houseDim(0, botR1, g.utilityW, botR1, ft(g.utilityW));
    s += houseDim(g.utilityW, botR1, g.utilityW + g.bath1W, botR1, ft(g.bath1W));
    s += houseDim(g.utilityW + g.bath1W, botR1, g.leftW, botR1, ft(g.bath2W));
    s += houseDim(g.leftW, botR1, g.leftW + HOUSE_RIGHT.bed1W, botR1, '13′ 0″');
    s += houseDim(g.leftW + HOUSE_RIGHT.bed1W, botR1, g.totalW, botR1, '13′ 0″');
    s += houseDim(g.utilityW, botR2, g.totalW, botR2, `Concrete ${ft(g.coreW + HOUSE_RIGHT.totalW)}`);
    s += houseDim(0, botR2, g.utilityW, botR2, `Tin ${ft(g.utilityW)}`);

    const leftY = floor === 'ground' ? g.reservoirY : g.f1UpperLeftH;
    const leftYs = [
      ...(showSite && g.northLaneW > 0 ? [siteY0] : []),
      0, leftY, g.totalH,
      ...(showSite && g.southDrainW > 0 ? [siteY1] : [])
    ];
    for (const y of leftYs) s += line(siteX0 - 4, y, leftC2 - 2, y, '#8f978a', .4);
    if (showSite && g.northLaneW > 0) s += houseDim(leftC1, siteY0, leftC1, 0, ft(g.northLaneW), true);
    s += houseDim(leftC1, 0, leftC1, leftY, ft(leftY), true);
    s += houseDim(leftC1, leftY, leftC1, g.totalH, ft(g.totalH - leftY), true);
    if (showSite && g.southDrainW > 0) s += houseDim(leftC1, g.totalH, leftC1, siteY1, ft(g.southDrainW), true);
    s += houseDim(leftC2, siteY0, leftC2, siteY1, showSite ? `${ft(st.plotH)} Plot` : '19′ 6″', true);

    const rightYs = [
      ...(showSite && g.northLaneW > 0 ? [siteY0] : []),
      0, HOUSE_RIGHT.topH, g.totalH,
      ...(showSite && g.southDrainW > 0 ? [siteY1] : [])
    ];
    for (const y of rightYs) s += line(siteX1 + 4, y, rightC2 + 2, y, '#8f978a', .4);
    if (showSite && g.northLaneW > 0) s += houseDim(rightC1, siteY0, rightC1, 0, ft(g.northLaneW), true);
    s += houseDim(rightC1, 0, rightC1, HOUSE_RIGHT.topH, '9′ 6″', true);
    s += houseDim(rightC1, HOUSE_RIGHT.topH, rightC1, g.totalH, '10′ 0″', true);
    if (showSite && g.southDrainW > 0) s += houseDim(rightC1, g.totalH, rightC1, siteY1, ft(g.southDrainW), true);
    s += houseDim(rightC2, 0, rightC2, g.totalH, '19′ 6″ House', true);

    s += `<g transform="translate(${siteX0} ${botR3 + 14})" fill="#58695a">`;
    for (let i = 0; i < 6; i++) {
      s += rect(i * 12, 0, 12, 2.2, i % 2 === 0 ? '#59695b' : '#f8f7f0', '#59695b', .4);
    }
    s += wording(0, 7.5, '0', 5.2) + wording(36, 7.5, '3 ft', 5.2) + wording(72, 7.5, '6 ft', 5.2);
    const scaleTxt = showSite
      ? `Plot ${ft(st.plotW)} × ${ft(st.plotH)} (${Math.round(st.plotW * st.plotH / 144)} sq ft) · House ${ft(g.totalW)} × 19′ 6″`
      : `Overall ${ft(g.totalW)} × 19′ 6″`;
    s += wording(showSite ? 186 : 102, 1.4, scaleTxt, 5.4, 'fill="#435445" font-weight="600"');
    s += '</g>';
  }

  if (printOnly) {
    const prefix = floor + '-print-';
    for (const pid of ['dots', 'grid', 'tinStripe', 'terraceTile', 'gardenLeaf']) {
      s = s.replaceAll(`id="${pid}"`, `id="${prefix + pid}"`).replaceAll(`url(#${pid})`, `url(#${prefix + pid})`);
    }
  }
  return { vb, inner: s };
}

function houseSvgString(floor, printOnly = false, noInteriors = typeof municipalityMode !== 'undefined' && municipalityMode) {
  const { vb, inner } = houseSvgParts(floor, printOnly, noInteriors);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}">${inner}</svg>`;
}

function renderHouse(floor) {
  const { vb, inner } = houseSvgParts(floor, false);
  const el = typeof drawing !== 'undefined' ? drawing : $('drawing');
  if (typeof drag === 'undefined' || !drag) el.setAttribute('viewBox', vb.join(' '));
  el.innerHTML = inner;
}

function houseInspector() {
  const g = houseGeometry();
  const floorFurn = houseFurnKeys.filter(id => houseFurnFloor[id] === view);
  const sel = (houseSelected === 'newBedroom' && view !== 'first') || (houseFurnFloor[houseSelected] && houseFurnFloor[houseSelected] !== view) ? 'structure' : houseSelected;
  const selectList = [
    ['structure', 'Left-wing & house dimensions'],
    ...(view === 'ground' ? [['sideDoor', 'Side entrance (open hall)'], ['mainDoor', 'Main entrance (veranda)']] : [['newBedroom', 'New 16′ × 9′ 6″ bedroom']]),
    ...floorFurn.map(id => [id, houseFurnMeta[id][0]])
  ];

  let mark = ['plan', '#e3ece2', 'Left-wing & house dimensions', `${ft(g.totalW)} × ${ft(g.totalH)}`];
  if (sel === 'sideDoor') mark = ['door', '#f1f0e6', 'Side entrance (open hall)', `${ft(house.sideDoorW)} double door`];
  else if (sel === 'mainDoor') mark = ['door', '#ecdbc6', 'Main entrance (veranda)', `${ft(house.mainDoorW)} double door`];
  else if (sel === 'newBedroom') mark = ['bed', '#e8e2d3', 'New 16′ × 9′ 6″ bedroom', '152 sq ft + 28.5 sq ft balcony'];
  else if (houseFurnMeta[sel]) {
    const o = house.furn[sel], m = houseFurnMeta[sel];
    mark = [m[1], m[2], m[0], `${ft(o.w)} × ${ft(o.h)}`];
  }

  let content = `<div class="aside-heading"><span class="kicker">${view === 'first' ? '1st floor inspector' : 'Ground floor inspector'}</span>${svgIcon('sliders')}</div>`;
  content += `<div class="item-selector"><div class="item-mark" style="background:${mark[1]}">${svgIcon(mark[0])}</div><div><div class="item-name">${mark[2]}</div><div class="item-dims">${mark[3]}</div></div>${svgIcon('drop', 'drop')}<select id="houseSelect" aria-label="Choose a house element or item to edit">${options(selectList, sel)}</select></div>`;

  if (sel === 'structure') {
    const maxBathH = Math.max(48, HOUSE_RIGHT.totalH - 2 * house.stairW - 48);
    const maxBath1W = Math.max(48, g.coreW - 48);
    content += section('Provisional left wing', 'inches',
      numeric('utilityW', 'Tin-shed utility width', house.utilityW, houseRanges.utilityW[0], houseRanges.utilityW[1]) +
      numeric('stairW', 'Stair flight width', house.stairW, houseRanges.stairW[0], houseRanges.stairW[1]) +
      numeric('diningW', 'Dining pocket width', house.diningW, houseRanges.diningW[0], houseRanges.diningW[1]) +
      numeric('blueW', 'Open hall width', house.blueW, houseRanges.blueW[0], houseRanges.blueW[1])
    );
    content += section('Bathrooms & slab height', 'inches',
      numeric('bathH', 'Ground bath depth', house.bathH, houseRanges.bathH[0], maxBathH) +
      numeric('bath1W', 'Bathroom 1 width', house.bath1W, houseRanges.bath1W[0], maxBath1W) +
      numeric('floorH', 'Floor-to-slab height', house.floorH, houseRanges.floorH[0], houseRanges.floorH[1])
    );
    const siteCheck = `<label style="display:flex;align-items:center;gap:7px;cursor:pointer;padding-top:16px"><input id="edit-showSite" data-key="showSite" type="checkbox" style="width:15px;height:15px;margin:0;flex:none;accent-color:#315940" ${house.showSite !== false ? 'checked' : ''}>Show plot, garden &amp; lanes</label>`;
    content += section('Plot setbacks & bike garage', 'inches',
      numeric('backGardenW', 'Back garden (west)', house.backGardenW, houseRanges.backGardenW[0], houseRanges.backGardenW[1]) +
      numeric('frontYardW', 'Front yard / bikes (east)', house.frontYardW, houseRanges.frontYardW[0], houseRanges.frontYardW[1]) +
      numeric('northLaneW', 'Usable side lane (top)', house.northLaneW, houseRanges.northLaneW[0], houseRanges.northLaneW[1]) +
      numeric('southDrainW', 'Drain/pipe lane (bottom)', house.southDrainW, houseRanges.southDrainW[0], houseRanges.southDrainW[1]) +
      siteCheck
    );
    const roofCheck = `<label style="display:flex;align-items:center;gap:7px;cursor:pointer;padding-top:16px"><input id="edit-showRoofBelow" data-key="showRoofBelow" type="checkbox" style="width:15px;height:15px;margin:0;flex:none;accent-color:#315940" ${house.showRoofBelow ? 'checked' : ''}>Ground walls under terrace</label>`;
    content += section('1st floor layout options', '',
      dropdown('firstFloorLounge', 'Over kitchen (7′)', house.firstFloorLounge, [['lounge', 'Upper study / pantry'], ['passage', 'Open stair passage']]) +
      dropdown('firstFloorRight', 'Over Bed 2 (front)', house.firstFloorRight, [['bedroom3', 'Front bedroom (no balcony)'], ['terrace', 'Open front terrace']]) +
      dropdown('firstFloorBaths', 'Over baths (14′ × 6′)', house.firstFloorBaths, [['baths', 'Bath + utility store'], ['terrace', 'Open bath terrace']]) +
      roofCheck
    );
    content += `<div class="item-hint"><strong>Plot &amp; building:</strong> ${ft(g.site.plotW)} × ${ft(g.site.plotH)} plot (${Math.round(g.site.plotW * g.site.plotH / 144)} sq ft) around the ${ft(g.totalW)} × 19′ 6″ house (${ft(g.backGardenW)} garden, ${ft(g.frontYardW)} front, ${ft(g.northLaneW)} usable lane, ${ft(g.southDrainW)} pipe lane).</div>`;
  } else if (sel === 'sideDoor') {
    content += section('Side entrance (open hall)', 'inches',
      numeric('sideDoorX', 'From hall left (in)', house.sideDoorX, 2, Math.max(2, g.blueW - house.sideDoorW - 2)) +
      numeric('sideDoorW', 'Double-door width', house.sideDoorW, houseRanges.sideDoorW[0], Math.min(houseRanges.sideDoorW[1], g.blueW - 4))
    );
    content += `<div class="item-hint">Outward-swinging double door at the top edge of the open dining/stair passage. Drag horizontally or edit inches above.</div>`;
  } else if (sel === 'mainDoor') {
    content += section('Main entrance (veranda)', 'inches',
      numeric('mainDoorY', 'From top edge (in)', house.mainDoorY, 4, Math.max(4, HOUSE_RIGHT.topH - house.mainDoorW - 4)) +
      numeric('mainDoorW', 'Double-door width', house.mainDoorW, houseRanges.mainDoorW[0], Math.min(houseRanges.mainDoorW[1], HOUSE_RIGHT.topH - 8))
    );
    content += `<div class="item-hint">Outward-swinging double main entrance on the outer right wall of the 6′ × 9′ 6″ front veranda.</div>`;
  } else if (sel === 'newBedroom') {
    content += section('1st-floor bedroom suite', 'measured',
      `<div style="grid-column:1/-1;font-size:12px;line-height:1.55;color:#4a5a4d"><strong>16′ × 9′ 6″</strong> bedroom (152 sq ft) + <strong>3′ × 9′ 6″</strong> front balcony (28.5 sq ft). Spans over the 13′ TV room and 3′ of the 6′ veranda below.</div>` +
      `<div style="grid-column:1/-1;margin-top:4px"><button id="openBedroomBtn" class="primary" style="width:100%">Edit bedroom furniture &amp; lighting →</button></div>`
    );
    content += `<div class="item-hint">Includes the full editable bed, 7′ two-person desk, sliding wardrobe, dressing table, TV, split AC, and ceiling lighting design.</div>`;
  } else {
    const o = house.furn[sel], b = groundFurnBounds(sel, g), room = b.room, swap = o.r % 180;
    const maxW = Math.max(12, swap ? room.h : room.w), maxH = Math.max(12, swap ? room.w : room.h);
    content += section('Footprint', 'inches',
      numeric('w', 'Width', o.w, 12, maxW) +
      numeric('h', 'Depth', o.h, 12, maxH)
    );
    content += section('Position', 'inside room',
      numeric('dx', 'X in room (in)', b.rx, 0, Math.max(0, room.w - b.w)) +
      numeric('dy', 'Y in room (in)', b.ry, 0, Math.max(0, room.h - b.h))
    );
    const canRot = b.h <= room.w && b.w <= room.h;
    content += `<div class="rotation-row"><h3 class="mini-title">Orientation</h3><div><span class="angle">${o.r}°</span><button id="rotate" class="rotate" ${canRot ? '' : 'disabled'} title="${canRot ? 'Turn clockwise by 90 degrees' : 'This rotation exceeds the room dimensions'}">${svgIcon('rotate')}Rotate 90°</button></div></div>`;
    const hints = {
      dining: '6-person dining table placed in the dining pocket & open under-stair space — drag anywhere up to the open hall.',
      diningBasin: 'Box-cupboard style washbasin along the outer north wall of Bath 2 directly under the concrete ceiling overhang, with the 3′ hanging stairs shifted inside.',
      kitchen: 'Placed in the 7′ × 9′ 6″ ground kitchen. Leaves passage to the TV room and Bedroom 1.',
      tvChair: 'Chair near the TV / bed foot inside the 13′ × 9′ 6″ ground TV / living room.',
      tvChair2: 'Second living room chair placed just beside the pillow end of the 4′ × 7′ bed.',
      tvTable: 'TV placed on a table along the kitchen dividing wall facing the bed.',
      tvFridge: 'Fridge placed against the west concrete wall beneath the taller corner of the middle stair flight, right beside the reservoir entry door.',
      tvBed: '4′ × 7′ bed inside the 13′ × 9′ 6″ ground TV / living room.',
      tvAC: 'Overhead split AC mounted high on the north side outer wall of the living room.',
      bed1: '6′ × 7′ bed inside ground Bedroom 1 (13′ × 10′).',
      bed2: '5′ × 7′ bed inside ground Bedroom 2 (13′ × 10′).',
      bed2AC: 'Overhead split AC mounted high on the south side outer wall of Bedroom 2.',
      homeTemple: 'Home temple (mandir) placed on the south AC outer wall beside the 5′ × 7′ bed in Bedroom 2.',
      washer: 'Located in the ground-only far-left tin-shed utility bay (no concrete slab above), with back access to the 10′ garden.',
      reservoir: 'Water reservoir and twin utensils wash area inside the tin-shed reservoir bay, accessed directly from under the stairs beside the fridge.',
      bikeShed: 'Proposed corrugated tin-shed garage for bikes inside the 8′ front open space, positioned clear of the Main Entry swing and 3′ north side lane.',
      f1Lounge: 'Study desk and pantry nook in the 7′ × 9′ 6″ space above the ground kitchen, connecting Open Hall to the Master Bedroom.',
      f1LivingSofa: 'Sofa in the 1st-floor 13′ × 10′ Family Living Lounge above ground Bedroom 1.',
      f1Bed3: 'Bed in the 1st-floor 13′ × 10′ Front Bedroom above ground Bedroom 2 (no balcony).',
      f1Bed3Ward: 'Sliding wardrobe inside the 1st-floor 13′ × 10′ Front Bedroom.'
    };
    content += `<div class="item-hint">${hints[sel]}</div>`;
  }
  return content;
}

function houseAlerts(floor, g) {
  const sm = g.stairMetrics;
  const issues = [];
  if (floor === 'ground') {
    issues.push(`Plot & setbacks: ${ft(g.site.plotW)} × ${ft(g.site.plotH)} (${Math.round(g.site.plotW * g.site.plotH / 144)} sq ft) — ${ft(g.backGardenW)} back garden, ${ft(g.northLaneW)} usable side-entry lane, ${ft(g.southDrainW)} drainage/pipe lane (not usable), and ${ft(g.frontYardW)} front yard.`);
    issues.push(`Keep the proposed tin-shed bike garage in the ${ft(g.frontYardW)} front space low (~7′–8′) or gapped so it clears the Bedroom 2 east window and Main Entry (${ft(house.mainDoorW)}).`);
    issues.push(`Ground baths are ${ft(g.bath1W)} & ${ft(g.bath2W)} × ${ft(g.bathH)} with 3′ hanging stairs shifted inside so flat ceiling sits directly over the washbasin.`);
    const tvKeys = ['tvBed', 'tvChair', 'tvChair2', 'tvTable'];
    for (let i = 0; i < tvKeys.length; i++) {
      for (let j = i + 1; j < tvKeys.length; j++) {
        if (overlap(groundFurnBounds(tvKeys[i], g), groundFurnBounds(tvKeys[j], g))) {
          issues.push(`${houseFurnMeta[tvKeys[i]][0]} and ${houseFurnMeta[tvKeys[j]][0].toLowerCase()} overlap in plan.`);
        }
      }
    }
    const stairKeys = ['dining', 'diningBasin', 'tvFridge'];
    for (let i = 0; i < stairKeys.length; i++) {
      for (let j = i + 1; j < stairKeys.length; j++) {
        if (overlap(groundFurnBounds(stairKeys[i], g), groundFurnBounds(stairKeys[j], g))) {
          issues.push(`${houseFurnMeta[stairKeys[i]][0]} and ${houseFurnMeta[stairKeys[j]][0].toLowerCase()} overlap in plan.`);
        }
      }
    }
    if (overlap(groundFurnBounds('bed2', g), groundFurnBounds('homeTemple', g))) {
      issues.push('Bedroom 2 bed and home temple overlap in plan.');
    }
    if (g.bath2W < 48) issues.push(`Bathroom 2 width (${ft(g.bath2W)}) is tight.`);
    const b2Shared = g.leftW - Math.max(g.blueX, g.utilityW + g.bath1W);
    if (b2Shared < 24) issues.push('Bathroom 2 has limited doorway overlap with the open dining hall — adjust Bathroom 1 width.');
  } else {
    issues.push('Master bedroom (16′×9′6″) + 3′ balcony spans 13′ TV room + 6′ veranda slab — verify beam/cantilever support at 3′ veranda line.');
    if (house.firstFloorRight !== 'terrace') {
      issues.push('1st-floor front bedroom (13′×10′ over Bedroom 2) sits flush to the outer front wall with no balcony, matching your layout.');
      if (overlap(groundFurnBounds('f1Bed3', g), groundFurnBounds('f1Bed3Ward', g))) {
        issues.push('1st-floor front bedroom bed and wardrobe overlap in plan.');
      }
    }
    issues.push('Left-wing & stair core dimensions are editable until field-verified; far-left tin shed has no 1st-floor slab.');
  }
  if (sm.riserIn > 7.75) issues.push(`Stair riser (${fmt(sm.riserIn)}″) is steep for ${ft(house.floorH)} floor height.`);
  if (sm.treadIn < 9.5) issues.push(`Stair tread (${fmt(sm.treadIn)}″) is tight — widen dining pocket (${ft(g.diningW)}) if possible.`);
  return issues;
}

function houseMetrics(floor) {
  const g = houseGeometry(), sm = g.stairMetrics;
  const tinSqFt = (g.utilityW * g.totalH) / 144;
  const concreteGroundSqFt = ((g.coreW + HOUSE_RIGHT.totalW) * g.totalH) / 144;
  const rightIsBed3 = house.firstFloorRight !== 'terrace';
  const bathsBuilt = house.firstFloorBaths !== 'terrace';
  const builtFirstSqFt = (
    ROOM.w * ROOM.h +
    HOUSE_RIGHT.kitchenW * HOUSE_RIGHT.topH +
    g.coreW * g.f1UpperLeftH +
    HOUSE_RIGHT.bed1W * HOUSE_RIGHT.botH +
    (rightIsBed3 ? HOUSE_RIGHT.bed2W * HOUSE_RIGHT.botH : 0) +
    (bathsBuilt ? g.coreW * g.f1BathH : 0)
  ) / 144;
  const balconySqFt = (BALCONY.depth * ROOM.h) / 144;
  const terraceSqFt = (
    (rightIsBed3 ? 0 : HOUSE_RIGHT.bed2W * HOUSE_RIGHT.botH) +
    (bathsBuilt ? 0 : g.coreW * g.f1BathH)
  ) / 144;

  const cells = floor === 'ground'
    ? [
        ['Total plot & garden', `${ft(g.site.plotW)} × ${ft(g.site.plotH)}`, `${fmt(Math.round((g.site.plotW * g.site.plotH) / 144))} sq ft · ${ft(g.backGardenW)} garden, ${ft(g.frontYardW)} front`],
        ['House footprint', `${ft(g.totalW)} × ${ft(g.totalH)}`, `${fmt(Math.round((g.totalW * g.totalH) / 144))} sq ft (${fmt(concreteGroundSqFt)} concrete + ${fmt(tinSqFt)} tin)`],
        ['Side lanes (N / S)', `${ft(g.northLaneW)} / ${ft(g.southDrainW)}`, 'N usable passage · S pipes/drain (unused)'],
        ['Dining + Open hall', `${ft(g.diningW + g.blueW)} × ${ft(g.diningH)}`, `Passage ${ft(g.blueW)} × ${ft(g.upperLeftH)}`],
        ['Stair riser / tread', `${fmt(sm.riserIn)}″ / ${fmt(sm.treadIn)}″`, `${sm.risers} risers · ${ft(g.stairW)} wide`],
        ['Ground baths', `${ft(g.bath1W)} / ${ft(g.bath2W)} × ${ft(g.bathH)}`, `Washbasin ceiling overhang ${ft(g.stairInset)}`]
      ]
    : [
        ['1st-floor built area', `${fmt(builtFirstSqFt)} sq ft`, `+ ${fmt(balconySqFt)} sq ft balcony`],
        ['Master suite + balcony', '16′ × 9′ 6″ + 3′', '152 + 28.5 sq ft'],
        ['Front Bed / Living', rightIsBed3 ? '13′×10′ + 13′×10′' : '13′×10′ Living', rightIsBed3 ? 'Front bed has no balcony' : `${fmt(terraceSqFt)} sq ft terrace`],
        ['Open stair hall', `${ft(g.blueW)} × ${ft(g.f1UpperLeftH)}`, 'Open · no room or wall'],
        ['Stair flight', ft(g.stairW), `${sm.risers} risers · ${fmt(sm.riserIn)}″ / ${fmt(sm.treadIn)}″`],
        ['Ground tin shed below', 'No slab', `${fmt(tinSqFt)} sq ft tin roof below`]
      ];

  $('metricGrid').innerHTML = cells.map(([name, value, sub]) =>
    `<div class="metric"><span class="metric-name">${name}</span><span class="metric-value">${value}</span><span class="metric-sub">${sub}</span></div>`
  ).join('');

  const issues = houseAlerts(floor, g);
  $('status').className = 'status-line warn';
  $('status').innerHTML = svgIcon('warn') + `${issues.length} architectural ${issues.length === 1 ? 'note' : 'notes'}`;
  $('alerts').hidden = false;
  $('alerts').innerHTML = `<ul>${issues.map(i => `<li>${i}</li>`).join('')}</ul>`;
}
