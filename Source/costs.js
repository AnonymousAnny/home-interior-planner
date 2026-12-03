'use strict';

let costState = {
  tier: 'standard',
  masonry: 'aac',
  includeStairs: true,
  includeMasterFurn: true,
  includeAppliances: true,
  includeOtherFurn: true,
  contingencyPct: 10
};

const COST_TIER_MULT = { economy: 0.87, standard: 1.0, premium: 1.24 };

const fmtInr = n => '₹' + Math.round(n).toLocaleString('en-IN');

function computeFirstFloorCosts() {
  const g = houseGeometry();
  const rightBuiltSqFt = (ROOM.w * ROOM.h + HOUSE_RIGHT.kitchenW * HOUSE_RIGHT.topH + HOUSE_RIGHT.bed1W * HOUSE_RIGHT.botH + (house.firstFloorRight !== 'terrace' ? HOUSE_RIGHT.bed2W * HOUSE_RIGHT.botH : 0)) / 144;
  const bathsSqFt = house.firstFloorBaths !== 'terrace' ? (g.coreW * g.f1BathH) / 144 : 0;
  const stairHallSqFt = (g.coreW * g.f1UpperLeftH) / 144;
  const balconySqFt = (BALCONY.depth * ROOM.h) / 144;
  const enclosedSqFt = +(rightBuiltSqFt + bathsSqFt + stairHallSqFt).toFixed(1);
  const roofSlabSqFt = +(enclosedSqFt + balconySqFt).toFixed(1);
  const openWellSqFt = +((g.diningW * g.diningH) / 144).toFixed(1);
  const bathFloorSqFt = house.firstFloorBaths !== 'terrace' ? +((g.bath2W * g.f1BathH) / 144).toFixed(1) : 0;
  const terraceSqFt = +((house.firstFloorRight === 'terrace' ? (HOUSE_RIGHT.bed2W * HOUSE_RIGHT.botH) / 144 : 0) + (house.firstFloorBaths === 'terrace' ? (g.coreW * g.f1BathH) / 144 : 0)).toFixed(1);
  const dryTileSqFt = Math.max(0, +(enclosedSqFt - openWellSqFt - bathFloorSqFt).toFixed(1));
  const areaFactor = roofSlabSqFt / 780.0;
  const mult = COST_TIER_MULT[costState.tier] || 1.0;
  const masonryMult = costState.masonry === 'aac' ? 1.0 : 1.07;

  const p1 = [
    ['Kamarhati Municipality G+1 Sanction & Structural Audit', '1 LS (LBS + soil/pillar check)', 55000, 'Fixed municipal & structural inspection fee'],
    ['Transfer Beam (shifted 16′ Bed Wall) + Seismic Sill/Lintel Bands', '1 LS (M25 + Fe500D + SBR)', Math.round(95000 * areaFactor), 'Supports 9′6″ shifted wall on Ground Veranda slab + ties 10″ brick pillars'],
    [costState.masonry === 'aac' ? '125 mm / 5″ Lightweight AAC Block Walls (10′ height)' : '5″ Brick Partition & Perimeter Masonry (10′ height)', `${Math.round(1734 * areaFactor)} sq ft net`, Math.round(182000 * areaFactor * masonryMult), costState.masonry === 'aac' ? 'Recommended (~45–55% lighter dead load on 10″ ground walls)' : 'Heavier clay brick — verify brick-pillar footing capacity'],
    ['New 1st-Floor RCC Roof Slab & Peripheral/Grid Beams', `${roofSlabSqFt} sq ft`, Math.round(308000 * areaFactor), 'M20/M25 concrete, Fe500D steel (~3.4 kg/sq ft), shuttering & casting'],
    ['Roof Parapet Wall (3′ high around concrete perimeter)', `${Math.round(357 * areaFactor)} sq ft`, Math.round(41000 * areaFactor), 'Half-wall masonry + coping around roof terrace'],
    ['Internal & External Plaster + Ceiling Finishing', `${Math.round(4933 * areaFactor)} sq ft`, Math.round(168000 * areaFactor), 'CM 1:4 / 1:6 plaster including external bamboo scaffolding'],
    ['Waterproofing (Roof Elastomeric Coat + Bath/Balcony/DPC)', `${roofSlabSqFt} + ${(bathFloorSqFt + balconySqFt).toFixed(1)} sq ft`, Math.round(62000 * areaFactor), 'Crucial leak barrier above old ground roof slab']
  ];
  if (costState.includeStairs) {
    p1.push([`U-Wrap Concrete Staircase Flight (${g.stairMetrics.risers} Risers × ${ft(g.stairW)})`, '118 sq ft inclined', 78000, 'Turn off if ground-to-roof stairs already exist']);
  }

  const tileSqFt = Math.round(dryTileSqFt + balconySqFt + bathFloorSqFt + terraceSqFt + (bathFloorSqFt > 0 ? 168 : 0));
  const p2 = [
    ['Flooring, Balcony Porcelain & Bath Wall/Floor Tiling', `${tileSqFt} sq ft + skirting`, Math.round(145000 * areaFactor * mult), 'Vitrified 600×600 GVT tiles, adhesive, grouting & laying labour'],
    ['Doors, WPC/Sal Frames & Hardware (6 Openings)', '6 doors + arch', Math.round(82000 * mult), 'Laminated flush/WPC shutters with waterproof bath/linen doors'],
    ['uPVC Sliding Windows + Glass + 12 mm MS Grills', '131.3 sq ft (8 openings)', Math.round(102000 * mult), 'Includes Master Bed Option 1 windows & Veranda/Front Bed windows'],
    ['Stairwell Open-Well (22 Rft) & Front Balcony Railings', '37.5 Rft', Math.round(58000 * mult), 'MS + timber handrail or SS-304 safety balustrades'],
    ['Concealed CPVC/SWR Plumbing & Bath/Pantry Sanitaryware', '1 Bath + Pantry line', Math.round(64000 * mult), 'Vertical stack directly over Ground Bath 1 & 2'],
    ['Concealed FR Copper Wiring, Sub-DB & Modular Switches', `${enclosedSqFt} sq ft`, Math.round(75000 * areaFactor * mult), 'Polycab/Finolex wires, MCB/RCCB DB, modular switches & general fixtures'],
    ['Wall Putty (2 Coats), Primer & Weathercoat/Emulsion Paint', `${Math.round(4933 * areaFactor)} sq ft`, Math.round(124000 * areaFactor * mult), '2-coat JK/Birla putty + interior emulsion + exterior weathercoat']
  ];

  const p3a = costState.includeMasterFurn ? [
    ['16″ Perimeter Gypsum Cove Ceiling (Master Bed)', '98 sq ft band', Math.round(18000 * mult), 'GI channel + gypsum framing around 44″ fan'],
    ['Architectural Lighting (L1–L9), 24V Cove, Drivers & Dimmers', '9 fixture groups', Math.round(36000 * mult), '40′4″ cove strip, 4 regressed spots, reading/desk/mirror/plinth LEDs'],
    ['6′ Sliding Wardrobe (Option 1 Placement)', '45 sq ft elevation', Math.round(61000 * mult), 'BWR ply + laminate + soft-close tracks'],
    ['7′ Shared Two-Person Desk + Trough + 2 Chairs', '1 set', Math.round(32000 * mult), 'Matte oak worktop in Option 1 left study zone'],
    ['Fluted Oak Surround + Headboard + 6′×7′ Bed + Mattress', '1 set', Math.round(78000 * mult), 'Installed on quieter Option 1 right zone'],
    ['West-Wall Dressing Table (24″×16″) + Backlit Oval Mirror', '1 set', Math.round(16000 * mult), 'Flush to west wall with tucked stool'],
    ['Satin TV Wall Panel + Solar & Blackout Roller Blinds', '1 set', Math.round(22000 * mult), 'Concealed TV cable channel + 2 window blinds']
  ] : [];

  const p3b = costState.includeAppliances ? [
    ['55″ 4K Smart TV + 1.5T Inverter Split AC + 44″ Designer Fan', '3 appliances', 87500, 'Exclude any appliance you already own or shift']
  ] : [];

  const p3c = costState.includeOtherFurn ? [
    ['Upper Study/Pantry Counter + Front Bed + Living Lounge Starter', '3 rooms allowance', Math.round(175000 * mult), 'Provisional allowance until your room object list is finalized']
  ] : [];

  const sum = arr => arr.reduce((a, r) => a + r[2], 0);
  const s1 = sum(p1), s2 = sum(p2), s3 = sum(p3a) + sum(p3b) + sum(p3c);
  const sub = s1 + s2 + s3;
  const cont = Math.round(sub * (costState.contingencyPct / 100));
  return { roofSlabSqFt, balconySqFt, enclosedSqFt, sections: [
    ['Phase 1 · Civil & Structural (Grey Shell)', p1, s1],
    ['Phase 2 · Finishing, Windows, Railings & MEP', p2, s2],
    ['Phase 3A · Master Bedroom Option 1 Fit-Out', p3a, sum(p3a)],
    ['Phase 3B · Master Bedroom Electronics (TV, AC, Fan)', p3b, sum(p3b)],
    ['Phase 3C · Other 1st-Fl Rooms Starter Joinery', p3c, sum(p3c)]
  ].filter(s => s[1].length), s1, s2, s3, sub, cont, total: sub + cont };
}

function renderCostSheet() {
  const host = $('costSheet');
  if (!host || view !== 'costs') return;
  const c = computeFirstFloorCosts();
  let html = `<div style="padding:18px 20px;overflow-y:auto;height:100%;width:100%">
    <div style="background:#f4eddd;border:1px solid #e2d4b7;border-radius:8px;padding:11px 14px;margin-bottom:14px;font-size:12.5px;color:#4f3e26">
      <strong>Kamarhati / Belghoria (` + `22.662° N, 88.397° E` + ` · Ground 10″ Brick Walls + Brick Pillars):</strong> Estimate covers <strong>${c.roofSlabSqFt} sq ft</strong> 1st-floor concrete area (${c.enclosedSqFt} sq ft enclosed/stair core + ${c.balconySqFt} sq ft balcony; ground-only tin shed excluded) using thinner <strong>${costState.masonry === 'aac' ? '125 mm / 5″ AAC lightweight blocks (~45–55% lighter dead load)' : '5″ brick masonry'}</strong>, a <strong>transfer beam</strong> over the shifted 16′ wall on the Ground Veranda, and Seismic Zone III/IV RCC bands.
    </div>
    <table class="schedule"><thead><tr><th>Phase / Work Item</th><th>Qty / Basis</th><th>Estimate (INR)</th><th>Site &amp; Engineering Notes</th></tr></thead><tbody>`;
  for (const [title, rows, secSum] of c.sections) {
    html += `<tr style="background:#e9eee4"><th colspan="2">${title}</th><th>${fmtInr(secSum)}</th><th style="font-weight:500;color:#4f6150">Subtotal</th></tr>`;
    for (const [item, qty, amt, note] of rows) {
      html += `<tr><td>${item}</td><td>${qty}</td><td style="font-variant-numeric:tabular-nums;font-weight:650">${fmtInr(amt)}</td><td>${note}</td></tr>`;
    }
  }
  if (c.cont > 0) {
    html += `<tr style="background:#f8f3e6"><th colspan="2">Contingency Buffer (${costState.contingencyPct}% — Steel/Cement/Foundation buffer)</th><th>${fmtInr(c.cont)}</th><th>Recommended for G+1 retrofits</th></tr>`;
  }
  html += `<tr style="background:#253e34;color:#fff"><th colspan="2">Grand Total Estimated Budget</th><th>${fmtInr(c.total)}</th><th>~${fmtInr((c.s1 + c.s2) / c.roofSlabSqFt)}/sq ft turnkey civil+finish</th></tr></tbody></table></div>`;
  host.innerHTML = html;
}

function costInspector() {
  return `
    <div class="aside-heading"><span class="kicker">Kolkata BOQ Calculator</span>${svgIcon('sliders')}</div>
    <div class="item-selector"><div class="item-mark" style="background:#eadfd0">${svgIcon('plan')}</div><div><div class="item-name">1st-Floor Expansion</div><div class="item-dims">Kamarhati / Kolkata – 700056</div></div></div>
    ${section('Specification & Wall Type', 'live calc', `
      <label>Finish grade
        <select id="costTier">
          <option value="economy" ${costState.tier === 'economy' ? 'selected' : ''}>Economy (~−13%)</option>
          <option value="standard" ${costState.tier === 'standard' ? 'selected' : ''}>Standard / Mid-range</option>
          <option value="premium" ${costState.tier === 'premium' ? 'selected' : ''}>Premium (+24% finish)</option>
        </select>
      </label>
      <label>1st-floor thin walls
        <select id="costMasonry">
          <option value="aac" ${costState.masonry === 'aac' ? 'selected' : ''}>5″ AAC Light Blocks (Rec.)</option>
          <option value="brick" ${costState.masonry === 'brick' ? 'selected' : ''}>5″ Red Clay Brick</option>
        </select>
      </label>
    `)}
    ${section('Scope Toggles', 'include / exclude', `
      <label style="grid-column:1/-1"><input id="costStairs" type="checkbox" ${costState.includeStairs ? 'checked' : ''} style="width:auto;height:auto;display:inline;margin-right:6px">Build new U-wrap RCC stairs (+₹78k)</label>
      <label style="grid-column:1/-1"><input id="costMasterFurn" type="checkbox" ${costState.includeMasterFurn ? 'checked' : ''} style="width:auto;height:auto;display:inline;margin-right:6px">Master Bedroom Option 1 Woodwork &amp; L1–L9</label>
      <label style="grid-column:1/-1"><input id="costAppliances" type="checkbox" ${costState.includeAppliances ? 'checked' : ''} style="width:auto;height:auto;display:inline;margin-right:6px">New 55″ TV + 1.5T AC + Fan (+₹87.5k)</label>
      <label style="grid-column:1/-1"><input id="costOtherFurn" type="checkbox" ${costState.includeOtherFurn ? 'checked' : ''} style="width:auto;height:auto;display:inline;margin-right:6px">Other 1st-Fl Rooms Starter Allowance</label>
      <label style="grid-column:1/-1">Contingency %<input id="costCont" type="number" min="0" max="25" step="1" value="${costState.contingencyPct}"></label>
    `)}
    ${section('Export Quote Sheet', 'Excel CSV', `
      <button type="button" id="exportCostCsvBtn" class="primary" style="grid-column:1/-1;width:100%">${svgIcon('download')}Download Cost BOQ (.csv)</button>
    `)}
    <div class="item-hint">Turn off U-wrap stairs if ground-to-roof stairs already exist. Consult a local Municipal LBS / structural engineer before casting over the 10″ ground brick pillars.</div>
  `;
}

function costMetrics() {
  const c = computeFirstFloorCosts();
  const cells = [
    ['Phase 1 · Civil', fmtInr(c.s1), `${c.roofSlabSqFt} sq ft roof slab`],
    ['Phase 2 · Finishing', fmtInr(c.s2), `${costState.tier} finish tier`],
    ['Turnkey Shell (1+2)', fmtInr(c.s1 + c.s2), `${fmtInr((c.s1 + c.s2) / c.roofSlabSqFt)} / sq ft`],
    ['Phase 3 · Interiors', fmtInr(c.s3), 'Option 1 + starter rooms'],
    [`Contingency (${costState.contingencyPct}%)`, fmtInr(c.cont), 'Safety buffer'],
    ['Total Budget', fmtInr(c.total), 'All selected phases']
  ];
  $('metricGrid').innerHTML = cells.map(([n, v, s]) =>
    `<div class="metric"><span class="metric-name">${n}</span><span class="metric-value" style="font-size:21px">${v}</span><span class="metric-sub">${s}</span></div>`
  ).join('');
  $('status').className = 'status-line warn';
  $('status').innerHTML = svgIcon('warn') + 'Confirm ground brick-pillar footings & transfer beam with a structural engineer';
  $('alerts').hidden = false;
  $('alerts').innerHTML = '<ul><li><strong>Structural check:</strong> Ground floor uses load-bearing 10″ walls + brick pillars; 125 mm AAC light walls + transfer beam at the 16′ line + Seismic Zone III/IV lintel bands keep added weight safe.</li><li><strong>Municipal sanction &amp; separate bike shed:</strong> Includes ₹55k allowance for Kamarhati Municipality G+1 plan fees &amp; LBS structural sign-off. The proposed ground-front tin-shed bike garage (~56–65 sq ft in the 8′ front space) is outside this 1st-floor BOQ (typically ₹35k–₹55k locally for MS frame + corrugated sheet + PCC apron).</li></ul>';
}

function buildCostCsvString() {
  const c = computeFirstFloorCosts();
  const lines = ['Phase,Item,Qty / Basis,Estimate (INR),Notes'];
  const esc = s => `"${String(s).replace(/"/g, '""')}"`;
  for (const [title, rows] of c.sections) {
    for (const [item, qty, amt, note] of rows) {
      lines.push([esc(title), esc(item), esc(qty), amt, esc(note)].join(','));
    }
  }
  if (c.cont > 0) lines.push([esc('Contingency'), esc(`Buffer (${costState.contingencyPct}%)`), esc('Lump sum'), c.cont, esc('Steel/cement/foundation buffer')].join(','));
  lines.push([esc('TOTAL'), esc('Grand Total Selected Scope'), esc(`${c.roofSlabSqFt} sq ft`), c.total, esc('Kamarhati / Kolkata 700056')].join(','));
  return lines.join('\n');
}
