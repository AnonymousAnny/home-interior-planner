function fixtureTable(){
  return `<div class="schedule-wrap"><table class="schedule"><thead><tr><th>Fixture</th><th>Quantity &amp; light colour</th><th>Placement &amp; control</th></tr></thead><tbody>${fixtures.map(([id,name,quantity,kelvin,desc])=>`<tr><th><small>${id}</small> ${name}</th><td>${quantity}<br><span>${kelvin}</span></td><td>${desc}</td></tr>`).join('')}</tbody></table></div>`;
}
function sceneControls(){
  const data=scenes[activeScene];
  return `<div class="scene-picks" aria-label="Lighting scenes">${Object.keys(scenes).map(name=>`<button class="scene-pick" data-scene="${name}" aria-pressed="${name===activeScene}">${name}</button>`).join('')}</div><p class="scene-note" aria-live="polite">${data.note}</p><div class="level-bars">${data.levels.map((level,i)=>`<div><span>${['Cove','Downlights','Headboard','Reading','Desk','Mirror','Night path'][i]}</span><i><b style="width:${level}%"></b></i><strong>${level}%</strong></div>`).join('')}</div><p class="level-caption">Starting dimmer settings. Wardrobe lights use door sensors. The balcony has a separate switch.</p>`;
}
const finishNotes=[
 ['Sleep wall','A sage upholstered headboard sits inside a smoked-oak surround along the right exterior corner. Narrow fluted side panels frame the bed, with reading lights within reach. Keep the 21″ left and 15″ right bedside passages clear (18″ each side if using an outward/sliding balcony door).'],
 ['Work wall','A matte oak worktop (7′ on left), concealed cable trough and two monitor arms keep the desk clear under the top window. Recess-fit solar shades soften daylight and pair with blackout rollers for sleeping. Keep the split AC filter accessible above the aisle.'],
 ['Media & dressing wall','A satin limestone-effect panel frames the TV. Recess the cable route and omit a projecting console to preserve the 28″ foot passage. Pair an oval face-lit mirror with the slim vanity and a tucked linen stool.'],
 ['Storage & floor','Use mushroom-coloured sliding wardrobe fronts, bronze finger pulls and illuminated interiors. Lay pale-oak planks along the 16 ft axis. Keep the centre field of the ceiling matte warm white for an even cove reflection.'],
 ['Balcony & entry','Use warm stone-look, slip-resistant exterior porcelain with a shielded wall light. Keep the 3 ft balcony travel line clear. Carry the oak finish onto the bedroom entry and match the hardware in aged bronze.'],
 ['Switching','At the entry, provide scene selection, master lighting off and a separate fan speed control. Give each bedside its own reading switch and access to Night. Put a dimmer at each desk seat and one at the mirror. Keep LED drivers accessible.']
];
function renderInterior(){
  $('elevationArt').innerHTML=elevationSvg(elevationSide,activeScene);
  $('elevationExterior').setAttribute('aria-pressed',elevationSide==='exterior');
  $('elevationInterior').setAttribute('aria-pressed',elevationSide==='interior');
  $('sceneControls').innerHTML=sceneControls();
}
function setupInterior(){
  $('materialPalette').innerHTML=pal.map(([name,color],i)=>`<span><i class="mat m${i}" style="background-color:${color}"></i>${name}</span>`).join('');
  $('fixtureList').innerHTML=fixtureTable();
  $('finishNotes').innerHTML=finishNotes.map(([name,desc])=>`<div><h3>${name}</h3><p>${desc}</p></div>`).join('');
  $('elevationExterior').onclick=()=>{elevationSide='exterior';renderInterior();$('elevationExterior').focus();};
  $('elevationInterior').onclick=()=>{elevationSide='interior';renderInterior();$('elevationInterior').focus();};
  $('sceneControls').addEventListener('click',e=>{
    const button=e.target.closest('button[data-scene]');if(!button)return;
    activeScene=button.dataset.scene;renderInterior();save();
    $('sceneControls').querySelector(`[data-scene="${activeScene}"]`).focus();
  });
  renderInterior();
}
function printInterior(){
  const head=(t,sub)=>`<header><h1>${t}</h1><p>${sub}</p></header>`;
  const elevationSheet=`<section class="print-sheet">${head('Wall elevations & finishes','Proposed starting layout · 2D interior concept')}<div class="print-elevs"><div><h2>Exterior wall · bed &amp; desk</h2>${elevationSvg('exterior','Evening','print')}</div><div><h2>Interior wall · wardrobe, vanity &amp; TV</h2>${elevationSvg('interior','Dressing','print')}</div></div><div class="print-palette">${pal.map(([n,c])=>`<span><b style="background:${c}"></b>${n}</span>`).join('')}</div><p>Warm ivory plaster, fluted smoked oak, sage upholstery and bronze hardware. Elevations use a provisional 10 ft slab and 6 in perimeter drop. Verify room height, sill levels and service access.</p></section>`;
  const lightSheet=`<section class="print-sheet">${head('Lighting schedule','Proposed fixture locations are keyed L1–L9 on the ceiling plan')}${fixtureTable()}<footer>Scene presets are starting dimmer settings. Confirm output, beam angles and dimmer compatibility with the selected fixtures. Check desk illuminance at the worktop.</footer></section>`;
  const sceneSheet=`<section class="print-sheet">${head('Lighting scenes & interior details','Starting dimmer settings · percent of each group')}<table class="schedule"><thead><tr><th>Scene</th>${['Cove','Downlights','Headboard','Reading','Desk','Mirror','Night path'].map(s=>`<th>${s}</th>`).join('')}</tr></thead><tbody>${Object.entries(scenes).map(([name,obj])=>`<tr><th>${name}</th>${obj.levels.map(n=>`<td>${n}%</td>`).join('')}</tr>`).join('')}</tbody></table><div class="print-details">${finishNotes.map(([n,d])=>`<div><h2>${n}</h2><p>${d}</p></div>`).join('')}</div></section>`;
  return elevationSheet+lightSheet+sceneSheet;
}
