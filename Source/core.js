'use strict';
const $=id=>document.getElementById(id);
const svgIcon=(name,cls='')=>`<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-${name}"></use></svg>`;
const iconPaths={
  undo:'M8 5L3 10l5 5 M4 10h10a6 6 0 0 1 0 12',redo:'M16 5l5 5-5 5 M20 10H10a6 6 0 0 0 0 12',
  download:'M12 3v12m-5-5 5 5 5-5 M4 16v4h16v-4',plan:'M3 3h18v18H3z M3 12h7V3m4 18v-6h7',
  grid:'M3 3h18v18H3z M9 3v18m6-18v18M3 9h18M3 15h18', ruler:'M3 15 15 3l6 6L9 21z M12 6l3 3m-7 1 2 2m-5 1 3 3',
  measure:'M3 5v14m18-14v14M4 12h16m-13-3-3 3 3 3m10-6 3 3-3 3',move:'M12 2v20M2 12h20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
  sliders:'M3 6h7m4 0h7M3 12h12m4 0h2M3 18h3m4 0h11M10 4v4m5 2v4m-9 2v4',
  ac:'M3 5h18v10H3z M6 11h12M7 18v2m5-2v3m5-3v2',
  bed:'M3 5v15m18-9v9M3 15h18M4 9h5v5H4zm5 1h9q3 0 3 3v1H9z',
  desk:'M3 13h18M5 13v8m14-8v8M6 3h12v7H6z M12 10v3',
  wardrobe:'M4 3h16v18H4z M12 3v18m-3-11v4m6-4v4',
  chair:'M8 3h8v8H8z M6 13h12v3H6z M12 16v5m-5 0 5-2 5 2',
  tv:'M2 4h20v13H2z M12 17v3m-5 0h10',
  door:'M4 21V3h15v18m-14-1 9-3V5L5 3m6 8v2',
  window:'M3 3h18v18H3z M12 3v18M3 12h18',drop:'m6 9 6 6 6-6',
  rotate:'M20 10a8 8 0 1 0-2 8M20 4v6h-6',check:'M21 12a9 9 0 1 1-4-7m-9 7 3 3 9-10',
  warn:'m12 3 10 18H2z M12 9v5m0 3v.2',reset:'M4 10a8 8 0 1 1 1 8M4 4v6h6'
};
$('icons').innerHTML=Object.entries(iconPaths).map(([key,d])=>`<symbol id="i-${key}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('');
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=svgIcon(el.dataset.icon));

const ROOM={w:192,h:114};
const BALCONY={depth:36,wall:'right'};
const fixedWalls={window:'right',topWindow:'top',balconyDoor:'right',ac:'top'};
const doors=['door','balconyDoor'],windows=['window','topWindow'];
const defaults={
  bed:{x:105,y:0,w:72,h:84,r:0},
  desk:{x:0,y:0,w:84,h:24,r:180},
  chair1:{x:18,y:26,w:18,h:20,r:180},
  chair2:{x:56,y:26,w:18,h:20,r:180},
  wardrobe:{x:33,y:90,w:72,h:24,r:180},
  vanity:{x:0,y:48,w:24,h:16,r:90},
  tv:{wall:'bottom',offset:110,span:49,depth:2},
  door:{wall:'left',offset:80,span:32,hinge:'end',swing:'in'},
  window:{wall:'right',offset:18,span:48},
  topWindow:{wall:'top',offset:18,span:44},
  balconyDoor:{wall:'right',offset:82,span:32,hinge:'end',swing:'in'},
  ac:{wall:'top',offset:76,span:34,depth:9},
  fan:{x:96,y:57,span:44}
};
const meta={
  bed:['Bed','bed','#e9c6ad','The starting 6 × 7 ft footprint is measured at the outside of the bed frame. Enter the full frame size if 6 × 7 ft describes your mattress.'],
  desk:['Two-person desk','desk','#c7d7c0','Each person has 42 in of worktop in the study zone near the top window. Confirm the sill height allows room for the monitors.'],
  chair1:['Desk chair 1','chair','#d1ded0','The curved back marks the rear of the chair. Pull it back to test seating space.'],
  chair2:['Desk chair 2','chair','#d1ded0','The curved back marks the rear of the chair. Pull it back to test seating space.'],
  wardrobe:['Sliding wardrobe','wardrobe','#ead7b2','Sliding panels face into the dressing and study zone, clear of the left entry door swing.'],
  vanity:['Dressing table','desk','#e8cfd1','A compact dressing table along the west wall with a wall-mounted, face-lit mirror and a stool tucked underneath. Select it to check the space in front.'],
  tv:['Wall-mounted TV','tv','#d2d7d7','The 49 in starting width allows for a 55 in diagonal TV opposite the foot of the bed. Use the actual cabinet width and mount projection once you choose the model.'],
  door:['Entry door','door','#ecdbc6','The bedroom entry from the Upper Study / Pantry is provisional. Check its location and swing against the wardrobe clearance.'],
  window:['Right window','window','#cbdfe0','A 4 ft starting opening beside the bed, overlooking the front balcony. Adjust its position along the right wall.'],
  topWindow:['Top window','window','#cbdfe0','The starting opening brings natural daylight onto the two-person desk. Its position is adjustable along the 16 ft exterior wall.'],
  balconyDoor:['Balcony door','door','#ecdbc6','The starting 32 in corner door opens into the room, keeping the 3 ft balcony clear and giving 21 in left / 15 in right bedside space (18 in each side if outward or sliding).'],
  ac:['Split AC · overhead','ac','#c9dee0','Indoor unit mounted high on the top exterior wall above the bed-desk transition aisle. Check mounting height and service space for your chosen unit.']
};
const keys=Object.keys(meta);
const walls=['top','right','bottom','left'];
const furniture=keys.filter(id=>'r' in defaults[id]);
const HOUSE_RIGHT={
  kitchenW:84,
  tvRoomW:156,
  verandaW:72,
  bed1W:156,
  bed2W:156,
  topH:114,
  botH:120,
  totalW:312,
  totalH:234
};
const houseDefaults={
  utilityW:72,
  stairW:36,
  diningW:78,
  blueW:54,
  bathH:60,
  bath1W:84,
  floorH:120,
  mainDoorY:60,
  mainDoorW:44,
  sideDoorX:6,
  sideDoorW:42,
  backGardenW:120,
  northLaneW:36,
  southDrainW:36,
  frontYardW:96,
  firstFloorLounge:'lounge',
  firstFloorRight:'bedroom3',
  firstFloorBaths:'baths',
  showRoofBelow:true,
  showSite:true,
  furn:{
    dining:{dx:10,dy:16,w:60,h:38,r:0},
    diningBasin:{dx:48,dy:120,w:30,h:18,r:0},
    kitchen:{dx:60,dy:6,w:24,h:78,r:0},
    tvChair:{dx:38,dy:12,w:28,h:28,r:0},
    tvChair2:{dx:124,dy:50,w:26,h:26,r:90},
    tvTable:{dx:0,dy:6,w:18,h:40,r:0},
    tvFridge:{dx:0,dy:80,w:26,h:26,r:0},
    tvBed:{dx:72,dy:0,w:48,h:84,r:90},
    tvAC:{dx:38,dy:0,w:34,h:8,r:0},
    bed1:{dx:82,dy:36,w:72,h:84,r:180},
    bed2:{dx:72,dy:60,w:60,h:84,r:90},
    bed2AC:{dx:10,dy:112,w:34,h:8,r:180},
    homeTemple:{dx:46,dy:102,w:24,h:18,r:0},
    washer:{dx:12,dy:16,w:28,h:28,r:0},
    reservoir:{dx:8,dy:32,w:48,h:52,r:0},
    bikeShed:{dx:6,dy:128,w:84,h:98,r:0},
    f1Lounge:{dx:12,dy:6,w:60,h:24,r:0},
    f1LivingSofa:{dx:39,dy:82,w:78,h:32,r:0},
    f1Bed3:{dx:54,dy:0,w:72,h:84,r:0},
    f1Bed3Ward:{dx:0,dy:60,w:54,h:24,r:270}
  }
};
const houseRanges={
  utilityW:[48,120],
  stairW:[30,54],
  diningW:[48,120],
  blueW:[36,96],
  bathH:[48,108],
  bath1W:[48,160],
  floorH:[96,156],
  mainDoorY:[4,HOUSE_RIGHT.topH-4],
  mainDoorW:[30,72],
  sideDoorX:[2,92],
  sideDoorW:[28,72],
  backGardenW:[0,240],
  northLaneW:[0,120],
  southDrainW:[0,120],
  frontYardW:[0,240]
};
const houseFurnMeta={
  dining:['Dining table (6-person)','desk','#ead9bc'],
  diningBasin:['Box-cupboard washbasin','window','#d8e9ec'],
  kitchen:['Kitchen counter','wardrobe','#d2dfd0'],
  tvChair:['TV room chair','chair','#d4dcd4'],
  tvChair2:['Living room chair (bedside)','chair','#d4dcd4'],
  tvTable:['TV on table','tv','#dfd7c5'],
  tvFridge:['Fridge (under stairs)','ac','#dce5ea'],
  tvBed:['TV room bed (4×7)','bed','#e9c6ad'],
  tvAC:['Living room AC (overhead)','ac','#c9dee0'],
  bed1:['Bedroom 1 bed (6×7)','bed','#e9c6ad'],
  bed2:['Bedroom 2 bed (5×7)','bed','#e9c6ad'],
  bed2AC:['Bedroom 2 AC (overhead)','ac','#c9dee0'],
  homeTemple:['Home temple (mandir)','plan','#efe2c4'],
  washer:['Washing machine (utility)','ac','#dce5e7'],
  reservoir:['Water reservoir & wash','window','#cbe0e4'],
  bikeShed:['Bike garage (tin shed)','plan','#dfe4df'],
  f1Lounge:['1st floor study / pantry','desk','#d2dfd0'],
  f1LivingSofa:['1st floor living sofa','chair','#d4dcd4'],
  f1Bed3:['1st floor front bedroom bed','bed','#e9c6ad'],
  f1Bed3Ward:['1st floor front wardrobe','wardrobe','#ead7b2']
};
const houseFurnFloor={
  dining:'ground',diningBasin:'ground',kitchen:'ground',tvChair:'ground',tvChair2:'ground',tvTable:'ground',tvFridge:'ground',tvBed:'ground',tvAC:'ground',bed1:'ground',bed2:'ground',bed2AC:'ground',homeTemple:'ground',washer:'ground',reservoir:'ground',bikeShed:'ground',
  f1Lounge:'first',f1LivingSofa:'first',f1Bed3:'first',f1Bed3Ward:'first'
};
const houseFurnKeys=Object.keys(houseFurnMeta);
const houseKeys=['structure','sideDoor','mainDoor','newBedroom',...houseFurnKeys];
const clone=o=>JSON.parse(JSON.stringify(o));
const cap=s=>s[0].toUpperCase()+s.slice(1);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const fmt=n=>String(Math.round(n*10)/10);
function ft(n){const val=Math.round(n*10)/10,f=Math.floor(val/12),i=+(val-f*12).toFixed(1);return f?`${f}′${i?' '+fmt(i)+'″':''}`:`${fmt(i)}″`;}
const label=id=>meta[id][0];
const edgeLength=wall=>wall==='top'||wall==='bottom'?ROOM.w:ROOM.h;
function bounds(o){return {x:o.x,y:o.y,w:o.r%180?o.h:o.w,h:o.r%180?o.w:o.h};}
function wallPoint(wall,offset){
  if(wall==='top')return [offset,0];
  if(wall==='bottom')return [offset,ROOM.h];
  if(wall==='right')return [ROOM.w,offset];
  return [0,offset];
}
const normal={top:[0,1],right:[-1,0],bottom:[0,-1],left:[1,0]};
const tangent=wall=>wall==='top'||wall==='bottom'?[1,0]:[0,1];
function tvBounds(o){
  const [x,y]=wallPoint(o.wall,o.offset),[nx,ny]=normal[o.wall],t=tangent(o.wall);
  return {x:x+Math.min(0,nx*o.depth),y:y+Math.min(0,ny*o.depth),w:t[0]*o.span+Math.abs(nx)*o.depth,h:t[1]*o.span+Math.abs(ny)*o.depth};
}
function fit(o){
  if('span' in o && !('wall' in o)){
    const r=o.span/2;
    o.x=clamp(o.x,r,ROOM.w-r);o.y=clamp(o.y,r,ROOM.h-r);return;
  }
  if('wall' in o){o.span=clamp(o.span,1,edgeLength(o.wall));o.offset=clamp(o.offset,0,edgeLength(o.wall)-o.span);return;}
  const b=bounds(o);o.x=clamp(o.x,0,ROOM.w-b.w);o.y=clamp(o.y,0,ROOM.h-b.h);
}
function transform(o){
  const dx={0:0,90:o.h,180:o.w,270:0}[o.r],dy={0:0,90:0,180:o.h,270:o.w}[o.r];
  return `translate(${o.x+dx} ${o.y+dy}) rotate(${o.r})`;
}
function direction(local,rotation){const ordered=['top','right','bottom','left'];return ordered[(ordered.indexOf(local)+rotation/90)%4];}
function valid(items){
  return items && keys.every(id=>{
    const ref=defaults[id],o=items[id];
    if(!o||typeof o!=='object')return false;
    if('wall' in ref){
      return (!fixedWalls[id]||fixedWalls[id]===o.wall)&&walls.includes(o.wall)&&Number.isFinite(o.span)&&o.span>=1&&o.span<=edgeLength(o.wall)&&Number.isFinite(o.offset)&&o.offset>=0&&o.offset+o.span<=edgeLength(o.wall)+.0001
      &&(!('depth' in ref)||(Number.isFinite(o.depth)&&o.depth>=1&&o.depth<=24))&&(!doors.includes(id)||(['start','end'].includes(o.hinge)&&['in','out'].includes(o.swing)));
    }
    const b=bounds(o);
    return [o.x,o.y,o.w,o.h].every(Number.isFinite)&&[0,90,180,270].includes(o.r)&&o.x>=0&&o.y>=0&&o.w>=1&&o.h>=1&&b.x+b.w<=ROOM.w+.0001&&b.y+b.h<=ROOM.h+.0001;
  });
}
const siteKeys=['backGardenW','northLaneW','southDrainW','frontYardW'];
function validHouse(h){
  if(!h||typeof h!=='object'||Array.isArray(h))return false;
  if(!Object.entries(houseRanges).every(([k,[mn,mx]])=>(siteKeys.includes(k)&&h[k]===undefined)||(Number.isFinite(h[k])&&h[k]>=mn&&h[k]<=mx)))return false;
  if(h.firstFloorLounge!==undefined&&h.firstFloorLounge!=='lounge'&&h.firstFloorLounge!=='passage')return false;
  if(h.firstFloorRight!==undefined&&h.firstFloorRight!=='bedroom3'&&h.firstFloorRight!=='terrace')return false;
  if(h.firstFloorBaths!==undefined&&h.firstFloorBaths!=='baths'&&h.firstFloorBaths!=='terrace')return false;
  if(h.showRoofBelow!==undefined&&typeof h.showRoofBelow!=='boolean')return false;
  if(h.showSite!==undefined&&typeof h.showSite!=='boolean')return false;
  if(h.furn!==undefined){
    if(!h.furn||typeof h.furn!=='object'||Array.isArray(h.furn))return false;
    for(const id of houseFurnKeys){
      const f=h.furn[id];
      if(f!==undefined){
        if(!f||typeof f!=='object'||Array.isArray(f)||![f.dx,f.dy,f.w,f.h].every(Number.isFinite)||f.dx<0||f.dy<0||f.w<12||f.h<12||![0,90,180,270].includes(f.r))return false;
      }
    }
  }
  return true;
}
function fitHouse(h){
  if(!h||typeof h!=='object'||Array.isArray(h))h={};
  for(const [k,[mn,mx]] of Object.entries(houseRanges)){
    const v=Number.isFinite(h[k])?h[k]:houseDefaults[k];
    h[k]=clamp(Math.round(v),mn,mx);
  }
  const maxBathH=HOUSE_RIGHT.totalH-2*h.stairW-48;
  h.bathH=clamp(h.bathH,houseRanges.bathH[0],Math.max(houseRanges.bathH[0],maxBathH));
  const coreW=h.stairW+h.diningW+h.blueW;
  h.bath1W=clamp(h.bath1W,houseRanges.bath1W[0],Math.max(houseRanges.bath1W[0],coreW-48));
  h.mainDoorY=clamp(h.mainDoorY,4,Math.max(4,HOUSE_RIGHT.topH-h.mainDoorW-4));
  h.sideDoorW=clamp(h.sideDoorW,houseRanges.sideDoorW[0],Math.min(houseRanges.sideDoorW[1],h.blueW-4));
  h.sideDoorX=clamp(h.sideDoorX,2,Math.max(2,h.blueW-h.sideDoorW-2));
  if(h.firstFloorLounge!=='lounge'&&h.firstFloorLounge!=='passage')h.firstFloorLounge=houseDefaults.firstFloorLounge;
  if(h.firstFloorRight!=='bedroom3'&&h.firstFloorRight!=='terrace')h.firstFloorRight=houseDefaults.firstFloorRight;
  if(h.firstFloorBaths!=='baths'&&h.firstFloorBaths!=='terrace')h.firstFloorBaths=houseDefaults.firstFloorBaths;
  if(typeof h.showRoofBelow!=='boolean')h.showRoofBelow=houseDefaults.showRoofBelow;
  if(typeof h.showSite!=='boolean')h.showSite=houseDefaults.showSite;
  if(!h.furn||typeof h.furn!=='object'||Array.isArray(h.furn))h.furn={};
  for(const [id,def] of Object.entries(houseDefaults.furn)){
    const cur=h.furn[id];
    if(!cur||typeof cur!=='object'||Array.isArray(cur)){h.furn[id]=clone(def);continue;}
    const normR=[0,90,180,270].includes(cur.r)?cur.r:(Number.isInteger(cur.r)&&[0,90,180,270].includes(((cur.r%360)+360)%360)?((cur.r%360)+360)%360:def.r);
    h.furn[id]={
      dx:Number.isFinite(cur.dx)?Math.max(0,cur.dx):def.dx,
      dy:Number.isFinite(cur.dy)?Math.max(0,cur.dy):def.dy,
      w:Number.isFinite(cur.w)?Math.max(12,cur.w):def.w,
      h:Number.isFinite(cur.h)?Math.max(12,cur.h):def.h,
      r:normR
    };
  }
  return h;
}
function loadHouse(h){return validHouse(h)?fitHouse(clone(h)):clone(houseDefaults);}
let embed=null;
try{embed=JSON.parse($('embedded').textContent);}catch{}
const storageKey='roomfold-bedroom-balcony-3:'+location.pathname+':'+(embed?.edition||'original');
function loadPlan(items){
  if(!valid(items))return clone(defaults);
  const next=clone(items),oldFan=next.fan;
  if(!oldFan || ![oldFan.x,oldFan.y,oldFan.span].every(Number.isFinite) || oldFan.span<24 || oldFan.span>84){
    next.fan=clone(defaults.fan);
  }
  if(!oldFan && next.tv.wall==='bottom' && next.tv.offset===34 && next.tv.span===40 && next.tv.depth===2)next.tv=clone(defaults.tv);
  fit(next.fan);return next;
}
const views=['ground','first','floor','ceiling','view3d','costs'];
let state=loadPlan(embed?.items);
let house=loadHouse(embed?.house);
let view=views.includes(embed?.view)?embed.view:(embed?.ceilingView===true?'ceiling':(embed?.items?'floor':'ground'));
let ceilingView=view==='ceiling';
let selected=keys.includes(embed?.selected)?embed.selected:'bed';
let houseSelected=houseKeys.includes(embed?.houseSelected)?embed.houseSelected:'structure';
let grid=embed?.grid!==false,dimensions=embed?.dimensions!==false,municipalityMode=embed?.municipalityMode===true;
const past=[],future=[];
try{
  const cache=JSON.parse(localStorage.getItem(storageKey));
  if(cache&&typeof cache==='object'){
    if(validHouse(cache.house)){
      house=loadHouse(cache.house);
      if(house.stairW===42&&house.diningW===72&&house.bathH===72){
        house.stairW=houseDefaults.stairW;house.diningW=houseDefaults.diningW;house.bathH=houseDefaults.bathH;
      }
      const legacyV1={
        dining:[{dx:18,dy:18,w:48,h:36,r:0},{dx:10,dy:20,w:60,h:38,r:0}],
        diningBasin:[{dx:26,dy:102,w:34,h:18,r:0}],
        kitchen:[{dx:60,dy:6,w:24,h:84,r:0}],
        tvFridge:[{dx:0,dy:50,w:26,h:26,r:0}],
        tvBed:[{dx:16,dy:0,w:60,h:78,r:0}],
        bed1:[{dx:42,dy:0,w:72,h:84,r:0}],
        bed2:[{dx:42,dy:0,w:72,h:84,r:0}],
        reservoir:[{dx:8,dy:10,w:48,h:52,r:0}]
      };
      for(const [k,list] of Object.entries(legacyV1)){
        const f=house.furn[k];
        if(f&&list.some(o=>f.dx===o.dx&&f.dy===o.dy&&f.w===o.w&&f.h===o.h&&f.r===o.r))house.furn[k]=clone(houseDefaults.furn[k]);
      }
    }
    houseSelected=houseKeys.includes(cache.houseSelected)?cache.houseSelected:houseSelected;
    if(valid(cache.items)){
      state=loadPlan(cache.items);
      if(state.bed.x===18&&state.bed.y===0&&state.bed.r===0&&state.desk.x===108&&state.balconyDoor.offset===55){
        state=clone(defaults);
      }
      view=views.includes(cache.view)?cache.view:(cache.ceilingView===true?'ceiling':view);
      ceilingView=view==='ceiling';
      selected=keys.includes(cache.selected)?cache.selected:selected;
      grid=cache.grid!==false;dimensions=cache.dimensions!==false;municipalityMode=cache.municipalityMode===true;
    }
  }
}catch{}
let lastFloor=selected;
if(ceilingView)selected='fan';
function snapshot(){return {items:clone(state),house:clone(house)};}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify({items:state,house,selected:ceilingView?lastFloor:selected,houseSelected,grid,dimensions,municipalityMode,ceilingView,view,scene:typeof activeScene!=='undefined'?activeScene:(embed?.scene||'Evening')}));const el=$('saveState');if(el)el.textContent='Saved locally';}
  catch{const el=$('saveState');if(el)el.textContent='Use Save a copy';}
}
function record(before){
  if(JSON.stringify(before)===JSON.stringify(snapshot()))return;
  past.push(before);if(past.length>80)past.shift();future.length=0;save();
}
function footprints(){return [...furniture.map(id=>({id,...bounds(state[id])})),{id:'tv',...tvBounds(state.tv)}];}
const overlaps1=(a,b,c,d)=>a<d-.001&&c<b-.001;
function overlap(a,b){return overlaps1(a.x,a.x+a.w,b.x,b.x+b.w)&&overlaps1(a.y,a.y+a.h,b.y,b.y+b.h);}
function getGap(id,side,rects){
  const a=rects.find(r=>r.id===id),horizontal=side==='left'||side==='right',plus=side==='bottom'||side==='right';
  const p=horizontal?'x':'y',l=horizontal?'w':'h',q=horizontal?'y':'x',k=horizontal?'h':'w';
  const start=a[p]+(plus?a[l]:0);
  let value=plus?ROOM[l]-start:start,cross=a[q]+a[k]/2,target='wall';
  for(const b of rects){
    if(id===b.id||!overlaps1(a[q],a[q]+a[k],b[q],b[q]+b[k]))continue;
    if(plus?b[p]+b[l]<=start+.001:b[p]>=start-.001)continue;
    const gap=Math.max(0,plus?b[p]-start:start-b[p]-b[l]);
    if(gap<value){
      value=gap;cross=(Math.max(a[q],b[q])+Math.min(a[q]+a[k],b[q]+b[k]))/2;target=label(b.id);
    }
  }
  const end=start+(plus?value:-value);
  return {id,side,value,target,x1:horizontal?start:cross,y1:horizontal?cross:start,x2:horizontal?end:cross,y2:horizontal?cross:end};
}
function doorAxes(o){
  const end=o.hinge==='end',hinge=wallPoint(o.wall,o.offset+(end?o.span:0));
  const a=tangent(o.wall).map(v=>v*(end?-1:1)),b=normal[o.wall].map(v=>v*(o.swing==='in'?1:-1));
  return {h:hinge,a,b};
}
function hitsSwing(o,r){
  if(o.swing==='out')return false;
  const {h,a,b}=doorAxes(o);
  const corners=[[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]];
  const project=v=>corners.map(p=>(p[0]-h[0])*v[0]+(p[1]-h[1])*v[1]);
  const xs=project(a),ys=project(b);
  return Math.max(...xs)>.001&&Math.max(...ys)>.001&&Math.hypot(Math.max(0,Math.min(...xs)),Math.max(0,Math.min(...ys)))<o.span-.001;
}
function touchesWallItem(o,r){
  const along=tangent(o.wall)[0]?'x':'y',size=along==='x'?'w':'h';
  const face={top:r.y,bottom:ROOM.h-r.y-r.h,left:r.x,right:ROOM.w-r.x-r.w}[o.wall];
  return face<.01&&overlaps1(r[along],r[along]+r[size],o.offset,o.offset+o.span);
}
function analyze(){
  const rects=footprints(),check=(id,side)=>getGap(id,direction(side,state[id].r),rects);
  const bed=[check('bed','left'),check('bed','right'),check('bed','bottom')],chairs=[check('chair1','top'),check('chair2','top')],closet=check('wardrobe','bottom');
  const issues=[];
  rects.forEach((r,i)=>{
    for(const other of rects.slice(i+1))if(overlap(r,other))issues.push(`${label(r.id)} overlaps ${label(other.id).toLowerCase()} in plan.`);
    for(const id of doors){
      const door=state[id];
      if(hitsSwing(door,r))issues.push(`The ${label(id).toLowerCase()} swings into ${label(r.id).toLowerCase()}.`);
      else if(touchesWallItem(door,r))issues.push(`${label(r.id)} blocks the ${label(id).toLowerCase()}.`);
    }
    if(r.id!=='desk')for(const id of windows){
      if(touchesWallItem(state[id],r))issues.push(`Check the ${label(id).toLowerCase()} sill height against ${label(r.id).toLowerCase()}.`);
    }
  });
  const wallItems=[...doors,...windows,'ac','tv'];
  wallItems.forEach((id,i)=>{
    const a=state[id];
    for(const other of wallItems.slice(i+1)){
      const b=state[other];
      if(a.wall===b.wall&&overlaps1(a.offset,a.offset+a.span,b.offset,b.offset+b.span)){
        const atHeight=id==='ac'||other==='ac'||id==='tv'||other==='tv';
        issues.push(atHeight?`Check mounting heights where ${label(id).toLowerCase()} and ${label(other).toLowerCase()} share the wall.`:`${label(id)} and ${label(other).toLowerCase()} overlap on the ${a.wall} wall.`);
      }
    }
  });
  if(touchesWallItem(state.ac,rects.find(r=>r.id==='wardrobe')))issues.push('Check AC mounting and service clearance above the wardrobe.');
  const balconyDoor=state.balconyDoor;
  if(balconyDoor.swing==='out'&&balconyDoor.span>=BALCONY.depth)issues.push('The outward balcony door reaches the outer railing.');
  const vanity=check('vanity','top');
  return {bed,chairs,closet,vanity,issues};
}
