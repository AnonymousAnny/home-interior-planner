const coveWidth=16;
const recessedLights=[[8,32],[8,80],[184,32],[184,80]];
function fanGeometry(){
  const f=state.fan,r=f.span/2;
  const nearest=Math.min(f.x,ROOM.w-f.x,f.y,ROOM.h-f.y)-r;
  const ac=tvBounds(state.ac);
  const distanceToAC=Math.hypot(f.x-clamp(f.x,ac.x,ac.x+ac.w),f.y-clamp(f.y,ac.y,ac.y+ac.h))-r;
  const issues=[];
  if(nearest<18)issues.push('Blade tips are within 18 in of a wall. Check the selected fan’s required clearance.');
  if(nearest<coveWidth)issues.push('The blade sweep overlaps the proposed false-ceiling band in plan.');
  if(distanceToAC<0)issues.push('The blade sweep crosses the AC footprint. Check both mounting heights.');
  if(recessedLights.some(([x,y])=>Math.hypot(x-f.x,y-f.y)<=r+1.5))issues.push('A proposed downlight is within the blade sweep.');
  return {nearest,coveGap:nearest-coveWidth,issues};
}
function ceilingSvg(showDims){
  const f=state.fan,r=f.span/2,w=ROOM.w,h=ROOM.h,g=fanGeometry();
  const inset=coveWidth;
  const inner=`M${inset} ${inset}H${w-inset}V${h-inset}H${inset}Z`;
  let s=`<g aria-label="Proposed perimeter false ceiling"><path d="M0 0H${w}V${h}H0Z ${inner}" fill="#dacaac" fill-opacity=".36" fill-rule="evenodd"/>`;
  s+=path(inner,'#a88451',.6)+rect(inset+1.3,inset+1.3,w-2*inset-2.6,h-2*inset-2.6,'none','#efd19b',.9,1.1);
  for(const [x,y] of recessedLights)s+=`<g><title>Recessed light · proposed</title><circle cx="${x}" cy="${y}" r="2.6" fill="#f9dea1" opacity=".55"/><circle cx="${x}" cy="${y}" r="1.5" fill="#fff9e6" stroke="#997249" stroke-width=".45"/></g>`;
  s+='</g>';
  if(showDims){
    s+=`<g pointer-events="none">`+dimensionLine(0,f.y,f.x,f.y,ft(f.x))+dimensionLine(f.x,0,f.x,f.y,ft(f.y),true)+'</g>';
  }
  s+=`<g data-id="fan" aria-label="Ceiling fan"><title>Ceiling fan · ${ft(f.span)} blade sweep</title><circle cx="${f.x}" cy="${f.y}" r="${r}" stroke="${g.issues.length?'#a86242':'#647d69'}" stroke-dasharray="1.1 .9" stroke-width=".5" fill="#cbd9cd" fill-opacity=".2"/>`;
  s+=`<g transform="translate(${f.x} ${f.y}) scale(${r/22})">`;
  for(const angle of [-28,92,212])s+=`<g transform="rotate(${angle})">`+path('M1 -1.4 C7.5 -1.9 14.5 -4.8 20 -4.5 Q21.7 -3.7 21.4 -1.3 Q20.8 1.5 18 2.1 C12 3 5 2.8 1.3 1.4 Z','#42594b',.38,'#78917d')+path('M5 .3 Q14 -1.4 19 -2','#a8bba5',.28)+'</g>';
  s+='<circle r="3.05" fill="#324f3f" stroke="#dae3d4" stroke-width=".4"/><circle r="1.3" fill="#b6b59a"/></g></g>';
  return s+lightLocations();
}
function fanInspector(){
  const f=state.fan,r=f.span/2;
  let s=`<div class="aside-heading"><span class="kicker">Ceiling plan</span>${svgIcon('plan')}</div><div class="item-selector"><span class="item-mark" style="background:#dae5d4">${svgIcon('measure')}</span><div><div class="item-name">Ceiling fan</div><div class="item-dims">One indoor fan · ${fmt(f.span)}″ sweep</div></div></div>`;
  s+=section('Fan center','inside wall to center',numeric('x','From left (in)',f.x,Math.ceil(r),Math.floor(ROOM.w-r))+numeric('y','From top (in)',f.y,Math.ceil(r),Math.floor(ROOM.h-r)));
  s+=section('Blade sweep','tip-to-tip',numeric('span','Diameter (in)',f.span,24,84)+'<div style="align-self:end"><button class="rotate" id="centerFan">Center fan</button></div>');
  s+=`<div class="ceiling-notes"><p><strong>Proposed false ceiling</strong><br>16″ perimeter band with concealed cove lighting and four recessed lights. The center stays open around the fan. L1–L9 are detailed in the fixture schedule below.</p></div><div class="item-hint">Confirm the floor-to-slab height before choosing the ceiling drop and fan mount. Provide fan-rated structural support.</div>`;
  return s;
}
function ceilingMetrics(){
  const f=state.fan,g=fanGeometry();
  const cells=[['Indoor fans','1','bedroom'],['Blade sweep',ft(f.span),fmt(f.span)+' in'],['Center from left',ft(f.x),fmt(f.x)+' in'],['Center from top',ft(f.y),fmt(f.y)+' in'],['Tip to nearest wall',ft(g.nearest),fmt(g.nearest)+' in'],['Tip to cove edge',g.coveGap<0?'Overlap':ft(g.coveGap),fmt(Math.abs(g.coveGap))+' in']];
  $('metricGrid').innerHTML=cells.map(([name,value,sub])=>`<div class="metric"><span class="metric-name">${name}</span><span class="metric-value">${value}</span><span class="metric-sub">${sub}</span></div>`).join('');
  $('status').className='status-line'+(g.issues.length?' warn':'');
  $('status').innerHTML=svgIcon(g.issues.length?'warn':'check')+(g.issues.length?`${g.issues.length} ceiling ${g.issues.length===1?'note':'notes'}`:'Blade sweep clear in plan');
  $('alerts').hidden=!g.issues.length;
  $('alerts').innerHTML=g.issues.length?'<ul>'+g.issues.map(s=>'<li>'+s+'</li>').join('')+'</ul>':'';
}
function preparePrint(mode='full'){
  const a=analyze(),f=state.fan,g=fanGeometry(),hg=houseGeometry();
  const isMuni=mode==='muni';
  const noInt=isMuni||municipalityMode;
  const wallsAt=id=>`${label(id)} · ${ft(state[id].span)} wide, ${ft(state[id].offset)} from ${tangent(state[id].wall)[0]?'left':'top'} on ${state[id].wall} wall.`;
  const size=id=>`${ft(state[id].w)} × ${ft(state[id].h)}`;
  const houseSheet=(title,sub,svg,content,foot)=>`<section class="print-sheet"><header><h1>${title}</h1><p>${sub}</p></header><div class="print-grid">${svg}<aside>${content}</aside></div><footer>${foot}</footer></section>`;
  const sheet=(title,ceiling,content,foot)=>`<section class="print-sheet"><header><h1>${title}</h1><p>First floor · 16′ × 9′ 6″ bedroom</p></header><div class="print-grid">${renderDrawing(a,ceiling,true,true)}<aside>${content}</aside></div><footer>${foot}</footer></section>`;

  const groundNotes=`<h2>Plot &amp; measured right wing</h2><p>Plot · ${ft(hg.site.plotW)} × ${ft(hg.site.plotH)} (${ft(hg.backGardenW)} back garden, ${ft(hg.frontYardW)} front yard, ${ft(hg.northLaneW)} usable N lane, ${ft(hg.southDrainW)} S drainage lane)<br>Kitchen · 7′ × 9′ 6″ (66.5 sq ft)<br>TV / Living Room · 13′ × 9′ 6″ (123.5 sq ft)<br>Veranda (main entry) · 6′ × 9′ 6″ (57 sq ft)<br>Bedroom 1 · 13′ × 10′ (130 sq ft)<br>Bedroom 2 · 13′ × 10′ (130 sq ft)</p>`
    +`<h2>Left wing &amp; utilities</h2><p>Tin shed utility &amp; reservoir · ${ft(hg.utilityW)} × 19′ 6″ (117 sq ft, ground only)<br>Stair flight · ${ft(hg.stairW)} wide hanging (${hg.stairMetrics.risers} risers)<br>Dining + open passage · ${ft(hg.diningW+hg.blueW)} × ${ft(hg.upperLeftH)}<br>Ground bathrooms · ${ft(hg.bath1W)} &amp; ${ft(hg.bath2W)} × ${ft(hg.bathH)} (35 sq ft each)</p>`;
  const firstNotes=`<h2>1st-floor build</h2><p>Master bedroom · 16′ × 9′ 6″ (152 sq ft)<br>Front balcony · 3′ × 9′ 6″ (28.5 sq ft)<br>${house.firstFloorLounge==='lounge'?'Upper study / pantry':'Open stair passage'} · 7′ × 9′ 6″ (66.5 sq ft)<br>Family living lounge · 13′ × 10′ (130 sq ft)<br>${house.firstFloorRight!=='terrace'?'Front bedroom (no balcony) · 13′ × 10′ (130 sq ft)':'Open front terrace · 13′ × 10′'}<br>${house.firstFloorBaths!=='terrace'?`1st-floor bath + utility · ${ft(hg.coreW)} × ${ft(hg.f1BathH)} (84 sq ft)`:`Terrace over baths · ${ft(hg.coreW)} × ${ft(hg.f1BathH)}`}</p>`
    +`<h2>Stairs &amp; open hall</h2><p>Open landing hall (${ft(hg.blueW)} × ${ft(hg.f1UpperLeftH)}) stays wall-free and connected to the U-wrap stairs. Far-left tin shed has no 1st-floor slab.</p>`;

  const plotSqFt=Math.round((hg.site.plotW*hg.site.plotH)/144),groundCov=Math.round((hg.totalW*hg.totalH)/144);
  const f1Built=+(ROOM.w*ROOM.h/144+84*114/144+hg.coreW*hg.f1UpperLeftH/144+156*120/144+(house.firstFloorRight!=='terrace'?130:0)+(house.firstFloorBaths!=='terrace'?hg.coreW*hg.f1BathH/144:0)).toFixed(1);
  const f1Balc=+(BALCONY.depth*ROOM.h/144).toFixed(1),f1Slab=+(f1Built+f1Balc).toFixed(1);
  const muniAreaBlock=`<h2>Area Statement (Kamarhati Municipality)</h2><p>Plot Area · ${ft(hg.site.plotW)} × ${ft(hg.site.plotH)} = <strong>${plotSqFt} sq ft</strong><br>Ground Coverage (incl. Tin Shed) · <strong>${groundCov} sq ft</strong> (${(groundCov*100/plotSqFt).toFixed(1)}%)<br>Ground Concrete Slab · 40′ × 19′ 6″ = <strong>780 sq ft</strong><br>Ground Tin Shed (No Slab) · 6′ × 19′ 6″ = <strong>117 sq ft</strong><br>Proposed 1st-Floor Indoor/Stairs · <strong>${f1Built} sq ft</strong><br>Proposed 1st-Floor Front Balcony · <strong>${f1Balc} sq ft</strong><br>Total Proposed 1st-Floor Slab · <strong>${f1Slab} sq ft</strong><br>Total G+1 Built-Up (incl. Tin) · <strong>${+(groundCov+f1Slab).toFixed(1)} sq ft</strong> (FAR ${((groundCov+f1Slab)/plotSqFt).toFixed(2)})</p>`
    +`<h2>Site Setbacks</h2><p>Front (East) · ${ft(hg.frontYardW)} | Rear (West) · ${ft(hg.backGardenW)}<br>North Side Lane · ${ft(hg.northLaneW)} | South Drain/Pipe · ${ft(hg.southDrainW)}</p>`;

  if(isMuni){
    $('printPlans').innerHTML=
      houseSheet('Ground Floor Plan — Municipal Sanction (No Interiors)',`Plot ${ft(hg.site.plotW)} × ${ft(hg.site.plotH)} · Existing Ground Building ${ft(hg.totalW)} × 19′ 6″`,houseSvgString('ground',true,true),groundNotes+muniAreaBlock,'Architectural submission sheet without movable interiors. Verify plinth height, site boundaries, drainage slopes & ground 10″ brick pillars with Licensed Building Surveyor (LBS).')+
      houseSheet('First Floor Proposed Plan — Municipal Sanction (No Interiors)',`Proposed 1st Floor ${f1Slab} sq ft Concrete Slab over Existing 40′ × 19′ 6″ Core`,houseSvgString('first',true,true),firstNotes+muniAreaBlock,'Proposed G+1 expansion over ground 10″ load-bearing walls/pillars using light 5″ / 125 mm AAC walls. Verify transfer beam & Seismic Zone III/IV bands.');
    return;
  }

  let notes='<h2>Furniture</h2><p>'+['bed','desk','wardrobe','vanity'].map(id=>`${label(id)} · ${size(id)}`).join('<br>')+`<br>TV · ${fmt(state.tv.span)}″ cabinet width</p>`;
  notes+='<h2>Openings</h2><p>'+[...doors,...windows].map(wallsAt).join('<br>')+'</p>';
  notes+='<h2>Walking space</h2><p>Bed sides '+a.bed.slice(0,2).map(b=>ft(b.value)).join(' / ')+'. Bed foot '+ft(a.bed[2].value)+'.</p>';
  if(a.issues.length)notes+='<p>'+a.issues.join(' ')+'</p>';
  const ceilNotes=`<h2>Fan location</h2><p>One ${fmt(f.span)}″ fan. Center ${ft(f.x)} from the left wall and ${ft(f.y)} from the top exterior wall. Both dimensions use the finished inside faces.</p><h2>False ceiling &amp; lighting</h2><p>16″ perimeter band, concealed cove lighting and four proposed recessed lights. The center field spans 13′ 4″ × 6′ 10″.</p><h2>Blade clearance</h2><p>${ft(g.nearest)} to the nearest wall. ${g.coveGap>=0?ft(g.coveGap)+' to the inner edge of the cove.':'Blade sweep crosses the cove.'}</p>${g.issues.length?`<p>${g.issues.join(' ')}</p>`:''}`;

  $('printPlans').innerHTML=
    houseSheet('Ground floor plan',`Overall ${ft(hg.totalW)} × 19′ 6″ · Existing home layout`,houseSvgString('ground',true,noInt),groundNotes,'Right wing (26′ × 19′ 6″) reflects user measurements. Stairs, dining, utility and entrance sizes are updated to latest site details.')+
    houseSheet('First floor plan',`Concrete 1st-floor plan · Open hall & 16′ × 9′ 6″ suite`,houseSvgString('first',true,noInt),firstNotes,'New master bedroom (16′ × 9′ 6″) + 3′ balcony spans TV room + veranda. Verify cantilever/beam support and stair headroom on site.')+
    sheet('Bedroom & balcony',false,notes,'152 sq ft indoors · 28.5 sq ft balcony. Opening widths and offsets are provisional. Both sheets use the same plan orientation.')+
    sheet('Ceiling & lighting',true,ceilNotes,'Confirm slab height, ceiling drop, fan-rated support and the selected fan’s mounting clearances before installation.')+
    printInterior();
}
window.addEventListener('beforeprint',()=>{if(!$('printPlans').innerHTML)preparePrint('full');});
$('print').onclick=()=>{preparePrint('full');window.print();};
$('printMuni').onclick=()=>{preparePrint('muni');window.print();};
