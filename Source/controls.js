let drag=null;
const numeric=(key,name,value,min,max)=>`<label>${name}<input id="edit-${key}" data-key="${key}" type="number" inputmode="numeric" min="${min}" max="${max}" step="1" value="${value}"></label>`;
const options=(arr,value)=>arr.map(([key,name])=>`<option value="${key}" ${key===value?'selected':''}>${name}</option>`).join('');
const dropdown=(key,name,value,arr)=>`<label>${name}<select id="edit-${key}" data-key="${key}">${options(arr,value)}</select></label>`;
const section=(name,unit,content)=>`<section class="field-section"><div class="field-heading"><h3>${name}</h3><span class="unit">${unit}</span></div><div class="fields">${content}</div></section>`;
const isHouseView=()=>view==='ground'||view==='first';
function downloadBlob(name,text,type){
  const blob=new Blob([text],{type}),link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download=name;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),2000);
}
function inspector(){
  if(view==='view3d'){$('inspector').innerHTML=view3dInspector();return;}
  if(view==='costs'){$('inspector').innerHTML=costInspector();return;}
  if(isHouseView()){$('inspector').innerHTML=houseInspector();return;}
  if(ceilingView){$('inspector').innerHTML=fanInspector();return;}
  const o=state[selected],info=meta[selected],wall='wall' in o;
  const size=wall?`${ft(o.span)} wide${'depth' in o?' · '+fmt(o.depth)+'″ deep':''}`:`${ft(o.w)} × ${ft(o.h)}`;
  let content=`<div class="aside-heading"><span class="kicker">Item inspector</span>${svgIcon('sliders')}</div><div class="item-selector"><div class="item-mark" style="background:${info[2]}">${svgIcon(info[1])}</div><div><div class="item-name">${info[0]}</div><div class="item-dims">${size}</div></div>${svgIcon('drop','drop')}<select id="itemSelect" aria-label="Choose an item to edit">${options(keys.map(id=>[id,label(id)]),selected)}</select></div>`;
  if(!wall){
    const b=bounds(o),swap=o.r%180;
    content+=section('Footprint','inches',numeric('w','Width',o.w,1,swap?ROOM.h:ROOM.w)+numeric('h',selected==='bed'?'Length':'Depth',o.h,1,swap?ROOM.w:ROOM.h));
    content+=section('Position','inside wall to item',numeric('x','From left (in)',o.x,0,ROOM.w-b.w)+numeric('y','From top (in)',o.y,0,ROOM.h-b.h));
    const rot=b.h<=ROOM.w&&b.w<=ROOM.h;
    content+=`<div class="rotation-row"><h3 class="mini-title">Orientation</h3><div><span class="angle">${o.r}°</span><button id="rotate" class="rotate" ${rot?'':'disabled'} title="${rot?'Turn clockwise by 90 degrees':'This rotation exceeds the room dimensions'}">${svgIcon('rotate')}Rotate</button></div></div>`;
  }else{
    const horizontal=tangent(o.wall)[0]===1;
    content+=section('Wall placement','',(fixedWalls[selected]?'<label>Wall<input aria-label="Assigned wall" value="'+cap(o.wall)+'" readonly></label>':dropdown('wall','Wall',o.wall,walls.map(w=>[w,cap(w)])))+numeric('offset',horizontal?'From left (in)':'From top (in)',o.offset,0,edgeLength(o.wall)-o.span));
    content+=section(selected==='ac'?'Overhead footprint':selected==='tv'?'Screen footprint':'Opening size','inches',numeric('span','Width',o.span,1,edgeLength(o.wall))+('depth' in o?numeric('depth','Projection',o.depth,1,24):''));
    if(doors.includes(selected)){
      content+=section('Door swing','',dropdown('hinge','Hinge end',o.hinge,[['start',horizontal?'Left':'Top'],['end',horizontal?'Right':'Bottom']])+dropdown('swing','Opens',o.swing,[['in','Inward'],['out','Outward']]));
    }
    content+='<div style="height:12px"></div>';
  }
  content+=`<div class="item-hint">${info[3]}</div>`;
  $('inspector').innerHTML=content;
}
function updateMetricPanel(a){
  const tightChair=a.chairs[0].value<=a.chairs[1].value?a.chairs[0]:a.chairs[1];
  const beds=a.bed.map((g,i)=>[['Left bedside','Right bedside','Foot of bed'][i],g]);
  const metrics=[...beds,['Behind desk chairs',tightChair],['Wardrobe front',a.closet],['Dressing table front',a.vanity]];
  $('metricGrid').innerHTML=metrics.map(([title,g])=>`<div class="metric ${g.value<12?'caution':''}"><span class="metric-name">${title}</span><span class="metric-value">${ft(g.value)}</span><span class="metric-sub">${fmt(g.value)} in</span></div>`).join('');
  const hasIssues=a.issues.length;
  $('status').className='status-line'+(hasIssues?' warn':'');
  $('status').innerHTML=svgIcon(hasIssues?'warn':'check')+(hasIssues?`${hasIssues} ${hasIssues===1?'layout note':'layout notes'}`:'No overlaps or swing conflicts');
  $('alerts').hidden=!hasIssues;
  $('alerts').innerHTML=hasIssues?'<ul>'+a.issues.map(issue=>`<li>${issue}</li>`).join('')+'</ul>':'';
}
function updateIntro(){
  if(view==='view3d'){
    const g=houseGeometry();
    $('introEyebrow').textContent='Interactive 3D architecture model';
    $('introTitle').textContent='Complete house in 3D';
    $('introMeta').innerHTML=`<b>${ft(g.totalW)} × ${ft(g.totalH)}</b><span class="dot">/</span><span>Ground + 1st floor + Tin shed</span><span class="dot">/</span><span>Option 1 Master Suite</span>`;
    $('introNote').textContent='Live-synced to 2D plans';
    $('introNote').title='Edits on Ground floor, 1st floor, and Bedroom floor appear here immediately.';
  }else if(view==='costs'){
    const c=computeFirstFloorCosts();
    $('introEyebrow').textContent='Belghoria / Kamarhati · Kolkata 700056';
    $('introTitle').textContent='1st-floor cost estimate';
    $('introMeta').innerHTML=`<b>${c.roofSlabSqFt} sq ft 1st-floor slab</b><span class="dot">/</span><span>10″ ground brick + thin 1st-fl walls</span><span class="dot">/</span><span>Total ${fmtInr(c.total)}</span>`;
    $('introNote').textContent='3-phase INR BOQ';
    $('introNote').title='All rates reflect Greater Kolkata mid-range market pricing; verify brick-pillar footings on site.';
  }else if(isHouseView()){
    const g=houseGeometry(),tinSqFt=Math.round((g.utilityW*g.totalH)/144),concSqFt=Math.round(((g.coreW+HOUSE_RIGHT.totalW)*g.totalH)/144),plotSqFt=Math.round((g.site.plotW*g.site.plotH)/144);
    $('introEyebrow').textContent=view==='ground'?'Existing home & site plot · ground level':'1st floor expansion · concrete slab';
    $('introTitle').textContent=view==='ground'?'Ground floor & plot plan':'First floor plan';
    $('introMeta').innerHTML=house.showSite!==false
      ?`<b>${ft(g.site.plotW)} × ${ft(g.site.plotH)} plot (${plotSqFt} sq ft)</b><span class="dot">/</span><span>House ${ft(g.totalW)} × ${ft(g.totalH)} (${concSqFt} concrete + ${tinSqFt} tin)</span><span class="dot">/</span><span>${ft(g.backGardenW)} garden · ${ft(g.frontYardW)} front bike yard</span>`
      :`<b>${ft(g.totalW)} × ${ft(g.totalH)}</b><span class="dot">/</span><span>${concSqFt} sq ft concrete + ${tinSqFt} sq ft tin shed</span><span class="dot">/</span><span>Right wing 26′ × 19′ 6″ measured</span>`;
    $('introNote').textContent='Site setbacks & bike garage synced';
    $('introNote').title='Edit plot setbacks, bike garage, and house dimensions in the inspector.';
  }else{
    $('introEyebrow').textContent='First floor · above TV room & veranda';
    $('introTitle').textContent='Bedroom & balcony';
    $('introMeta').innerHTML='<b>16′ × 9′ 6″</b><span class="dot">/</span><span>152 sq ft indoors</span><span class="dot">/</span><span>28.5 sq ft balcony</span>';
    $('introNote').textContent='Provisional openings';
    $('introNote').title='Confirm door and window locations on site.';
  }
}
function refresh(){
  const a=analyze();
  const is2D=view!=='view3d'&&view!=='costs';
  drawing.toggleAttribute('hidden',!is2D);
  $('view3dHost').hidden=view!=='view3d';
  $('costSheet').hidden=view!=='costs';
  if(is2D)renderDrawing(a);
  inspector();
  if(view==='view3d'){renderHouse3D();view3dMetrics();}
  else if(view==='costs'){renderCostSheet();costMetrics();}
  else if(isHouseView())houseMetrics(view);
  else if(ceilingView)ceilingMetrics();
  else updateMetricPanel(a);
  updateIntro();
  $('groundTab').setAttribute('aria-pressed',view==='ground');
  $('firstTab').setAttribute('aria-pressed',view==='first');
  $('floorTab').setAttribute('aria-pressed',view==='floor');
  $('ceilingTab').setAttribute('aria-pressed',view==='ceiling');
  $('view3dTab').setAttribute('aria-pressed',view==='view3d');
  $('costTab').setAttribute('aria-pressed',view==='costs');
  const showTools=is2D||view==='view3d';
  $('boardTools').hidden=!showTools;
  $('gridToggle').hidden=!is2D;
  $('dimToggle').hidden=!is2D;
  $('muniToggle').hidden=view==='ceiling'||view==='costs';
  $('downloadMuniSvg').hidden=!is2D||ceilingView;
  $('boardFootnote').innerHTML=view==='view3d'?`${svgIcon('move')}Drag to orbit · Scroll to zoom · Shift+drag to pan`:view==='costs'?`${svgIcon('sliders')}Adjust scope, tier & wall type on the right`:`${svgIcon('move')}Drag to move · Select to edit`;
  $('metricsTitle').textContent=view==='view3d'?'3D model summary':view==='costs'?'1st-floor budget summary (INR)':isHouseView()?(view==='ground'?'Ground floor metrics':'1st floor metrics'):(ceilingView?'Ceiling dimensions':'Live clearances');
  $('dimsLabel').textContent=isHouseView()||ceilingView?'Dimensions':'Clearances';
  $('houseLegend').hidden=!isHouseView();
  $('floorLegend').hidden=view!=='floor';
  $('ceilingLegend').hidden=view!=='ceiling';
  drawing.setAttribute('aria-label',
    view==='ground'?'Editable ground floor plan. Select rooms, entrances, or furniture to move or edit.':
    view==='first'?'Editable first floor plan. Open stair hall with 16 by 9.5 foot bedroom and 3 foot balcony.':
    ceilingView?'Two-dimensional ceiling plan. Drag the fan or use arrow keys to position its center.':
    'Editable bedroom floor plan. Select furniture and use arrow keys to move it.');
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;
  $('gridToggle').setAttribute('aria-pressed',grid);
  $('dimToggle').setAttribute('aria-pressed',dimensions);
  $('muniToggle').setAttribute('aria-pressed',municipalityMode);
}
function change(action){const before=snapshot();action();record(before);refresh();}
function undoRedo(reverse){
  const take=reverse?future:past,put=reverse?past:future;
  if(!take.length)return;
  put.push(snapshot());
  const next=take.pop();
  if(next&&next.items){state=next.items;house=loadHouse(next.house);}else{state=next;}
  save();refresh();
}
function setView(nextView){
  if(!views.includes(nextView)||view===nextView)return;
  if(nextView==='ceiling'&&view!=='ceiling')lastFloor=selected;
  view=nextView;ceilingView=view==='ceiling';
  if(ceilingView)selected='fan';
  else if(view==='floor'&&selected==='fan')selected=lastFloor;
  save();refresh();
}
$('groundTab').onclick=()=>setView('ground');
$('firstTab').onclick=()=>setView('first');
$('ceilingTab').onclick=()=>setView('ceiling');
$('floorTab').onclick=()=>setView('floor');
$('view3dTab').onclick=()=>setView('view3d');
$('costTab').onclick=()=>setView('costs');
function announce(text){$('announcement').textContent=text;}
$('undo').onclick=()=>undoRedo(false);$('redo').onclick=()=>undoRedo(true);
$('gridToggle').onclick=()=>{grid=!grid;save();refresh();};
$('dimToggle').onclick=()=>{dimensions=!dimensions;save();refresh();};
$('muniToggle').onclick=()=>{municipalityMode=!municipalityMode;save();refresh();announce(municipalityMode?'Municipality structural mode enabled: movable interiors hidden.':'Full interior layout restored.');};
$('downloadMuniSvg').onclick=()=>{
  const isHouse=isHouseView();
  const svg=isHouse?houseSvgString(view,false,true):renderDrawing(analyze(),false,true,dimensions,true);
  const name=view==='ground'?'Ground floor plan - Municipality (no interiors).svg':view==='first'?'First floor plan - Municipality (no interiors).svg':'Master bedroom - Municipality (no interiors).svg';
  downloadBlob(name,svg,'image/svg+xml;charset=utf-8');
  announce('Downloaded '+name+' without interiors.');
};
$('inspector').addEventListener('change',e=>{
  if(view==='view3d'){
    if(e.target.id==='v3dFloors')view3dOpts.floors=e.target.value;
    else if(e.target.id==='v3dCutWalls')view3dOpts.cutWalls=e.target.checked;
    else if(e.target.id==='v3dTinRoof')view3dOpts.tinRoof=e.target.checked;
    else if(e.target.id==='v3dRoof')view3dOpts.showRoof=e.target.checked;
    renderHouse3D();view3dMetrics();return;
  }
  if(view==='costs'){
    if(e.target.id==='costTier')costState.tier=e.target.value;
    else if(e.target.id==='costMasonry')costState.masonry=e.target.value;
    else if(e.target.id==='costStairs')costState.includeStairs=e.target.checked;
    else if(e.target.id==='costMasterFurn')costState.includeMasterFurn=e.target.checked;
    else if(e.target.id==='costAppliances')costState.includeAppliances=e.target.checked;
    else if(e.target.id==='costOtherFurn')costState.includeOtherFurn=e.target.checked;
    else if(e.target.id==='costCont')costState.contingencyPct=clamp(Math.round(e.target.valueAsNumber||0),0,25);
    refresh();return;
  }
  if(e.target.id==='itemSelect'){selected=e.target.value;save();refresh();$('itemSelect').focus();return;}
  if(e.target.id==='houseSelect'){houseSelected=e.target.value;save();refresh();$('houseSelect').focus();return;}
  const input=e.target,key=input.dataset.key;
  if(!key)return;
  if(isHouseView()){
    if(input.type==='number'&&(input.value.trim()===''||!Number.isFinite(input.valueAsNumber))){
      const cur=houseFurnKeys.includes(houseSelected)?house.furn[houseSelected][key]:house[key];
      input.value=cur;return;
    }
    change(()=>{
      if(houseFurnKeys.includes(houseSelected)){
        const o=house.furn[houseSelected];
        o[key]=clamp(Math.round(input.valueAsNumber),+input.min,+input.max);
        fitHouseFurn(houseSelected);
      }else{
        house[key]=input.type==='checkbox'?input.checked:input.type==='number'?clamp(Math.round(input.valueAsNumber),+input.min,+input.max):input.value;
        fitHouse(house);
        houseFurnKeys.forEach(fitHouseFurn);
      }
    });
    return;
  }
  const o=state[selected];
  if(input.type==='number'&&(input.value.trim()===''||!Number.isFinite(input.valueAsNumber))){input.value=o[key];return;}
  change(()=>{
    o[key]=input.type==='number'?clamp(Math.round(input.valueAsNumber),+input.min,+input.max):input.value;
    fit(o);
  });
});
$('inspector').addEventListener('click',e=>{
  if(view==='view3d'){
    const camBtn=e.target.closest('[data-cam]');
    if(camBtn){
      const cams={
        iso:{yaw:-0.58,pitch:0.74,zoom:0.86,panX:0,panY:0,panZ:0},
        front:{yaw:1.45,pitch:0.52,zoom:1.0,panX:60,panY:0,panZ:0},
        suite:{floors:'first',yaw:0.55,pitch:0.78,zoom:2.1,panX:115,panY:0,panZ:-56},
        top:{yaw:0,pitch:1.48,zoom:0.78,panX:0,panY:0,panZ:0}
      };
      Object.assign(view3dOpts,cams[camBtn.dataset.cam]||{});
      if(camBtn.dataset.cam==='suite')$('v3dFloors').value='first';
      renderHouse3D();view3dMetrics();return;
    }
    if(e.target.closest('#exportObjBtn')){
      downloadBlob('House ground and first floor - 3D.obj',buildHouseObj(),'text/plain;charset=utf-8');
      announce('Downloaded 3D Wavefront OBJ model.');
    }
    return;
  }
  if(view==='costs'){
    if(e.target.closest('#exportCostCsvBtn')){
      downloadBlob('First floor cost estimate - INR.csv',buildCostCsvString(),'text/csv;charset=utf-8');
      announce('Downloaded customized 1st-floor cost estimate CSV.');
    }
    return;
  }
  if(e.target.closest('#openBedroomBtn')){setView('floor');return;}
  if(e.target.closest('#centerFan')){change(()=>{state.fan.x=ROOM.w/2;state.fan.y=ROOM.h/2;});return;}
  if(!e.target.closest('#rotate'))return;
  if(isHouseView()){
    if(!houseFurnKeys.includes(houseSelected))return;
    change(()=>{
      const o=house.furn[houseSelected],b=groundFurnBounds(houseSelected);
      o.r=(o.r+90)%360;
      const next=groundFurnBounds(houseSelected);
      o.dx=Math.round(b.rx+(b.w-next.w)/2);o.dy=Math.round(b.ry+(b.h-next.h)/2);
      fitHouseFurn(houseSelected);
    });
    $('rotate')?.focus();
    return;
  }
  change(()=>{
    const o=state[selected],b=bounds(o);
    o.r=(o.r+90)%360;const next=bounds(o);
    o.x=Math.round(b.x+(b.w-next.w)/2);o.y=Math.round(b.y+(b.h-next.h)/2);fit(o);
  });
  $('rotate')?.focus();
});
$('reset').onclick=()=>$('resetDialog').showModal();
$('cancelReset').onclick=()=>$('resetDialog').close();
$('confirmReset').onclick=()=>{change(()=>{state=clone(defaults);house=clone(houseDefaults);houseSelected='structure';lastFloor='bed';selected=ceilingView?'fan':'bed';});$('resetDialog').close();save();};

function svgPoint(e){
  const p=drawing.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  return p.matrixTransform(drawing.getScreenCTM().inverse());
}
function moveWall(o,from,dx,dy){
  if(fixedWalls[selected]){
    o.offset=Math.round(from.offset+(tangent(from.wall)[0]?dx:dy));fit(o);return;
  }
  const start=wallPoint(from.wall,from.offset+from.span/2);
  const x=clamp(start[0]+dx,0,ROOM.w),y=clamp(start[1]+dy,0,ROOM.h);
  const distances={top:y,right:ROOM.w-x,bottom:ROOM.h-y,left:x};
  const order=[from.wall,...walls.filter(w=>w!==from.wall)];
  o.wall=order.reduce((best,w)=>distances[w]<distances[best]?w:best);
  o.span=Math.min(from.span,edgeLength(o.wall));
  o.offset=Math.round((tangent(o.wall)[0]?x:y)-o.span/2);fit(o);
}
drawing.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return;
  if(isHouseView()){
    const hItem=e.target.closest('[data-hid]');
    if(!hItem)return;
    e.preventDefault();drawing.focus({preventScroll:true});
    houseSelected=hItem.dataset.hid;
    if(houseSelected==='newBedroom'){save();refresh();return;}
    drag={pid:e.pointerId,houseId:houseSelected,start:svgPoint(e),before:snapshot()};
    drawing.setPointerCapture(e.pointerId);drawing.classList.add('dragging');refresh();return;
  }
  const item=e.target.closest('[data-id]');
  if(!item||(ceilingView&&item.dataset.id!=='fan'))return;
  e.preventDefault();drawing.focus({preventScroll:true});
  selected=item.dataset.id;
  drag={pid:e.pointerId,id:selected,start:svgPoint(e),before:snapshot()};
  drawing.setPointerCapture(e.pointerId);drawing.classList.add('dragging');refresh();
});
drawing.addEventListener('dblclick',e=>{
  if(view==='first'&&e.target.closest('[data-hid="newBedroom"]'))setView('floor');
});
drawing.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pid)return;
  const p=svgPoint(e),dx=Math.round(p.x-drag.start.x),dy=Math.round(p.y-drag.start.y);
  if(drag.houseId){
    const id=drag.houseId,fromH=drag.before.house;
    if(id==='sideDoor'){house.sideDoorX=fromH.sideDoorX+dx;fitHouse(house);}
    else if(id==='mainDoor'){house.mainDoorY=fromH.mainDoorY+dy;fitHouse(house);}
    else if(houseFurnKeys.includes(id)){
      house.furn[id].dx=fromH.furn[id].dx+dx;
      house.furn[id].dy=fromH.furn[id].dy+dy;
      fitHouseFurn(id);
    }
    refresh();return;
  }
  const o=state[drag.id],from=drag.before.items[drag.id];
  if('wall' in o)moveWall(o,from,dx,dy);
  else{o.x=from.x+dx;o.y=from.y+dy;fit(o);}
  refresh();
});
function endDrag(e,cancel=false){
  if(!drag||drag.pid!==e.pointerId)return;
  const old=drag;drag=null;
  if(cancel){state=old.before.items;house=loadHouse(old.before.house);}else record(old.before);
  if(drawing.hasPointerCapture(e.pointerId))drawing.releasePointerCapture(e.pointerId);
  drawing.classList.remove('dragging');refresh();save();
}
drawing.addEventListener('pointerup',e=>endDrag(e));
drawing.addEventListener('pointercancel',e=>endDrag(e,true));
drawing.addEventListener('lostpointercapture',e=>endDrag(e,true));
drawing.addEventListener('keydown',e=>{
  const motions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(!motions[e.key]||e.ctrlKey||e.metaKey||drag)return;
  e.preventDefault();
  const [dx,dy]=motions[e.key],step=e.shiftKey?6:1;
  if(isHouseView()){
    if(houseSelected==='sideDoor'||houseSelected==='mainDoor'||houseFurnKeys.includes(houseSelected)){
      change(()=>{
        if(houseSelected==='sideDoor'){house.sideDoorX+=dx*step;fitHouse(house);}
        else if(houseSelected==='mainDoor'){house.mainDoorY+=dy*step;fitHouse(house);}
        else{house.furn[houseSelected].dx+=dx*step;house.furn[houseSelected].dy+=dy*step;fitHouseFurn(houseSelected);}
      });
    }
    return;
  }
  const o=state[selected];
  change(()=>{
    if('wall' in o)o.offset+=(tangent(o.wall)[0]?dx:dy)*step;
    else{o.x+=dx*step;o.y+=dy*step;}
    fit(o);
  });
  announce(selected==='fan'?'Fan center, '+ft(o.x)+' from the left and '+ft(o.y)+' from the top.':'wall' in o?`${label(selected)}, ${fmt(o.offset)} inches along ${o.wall} wall.`:`${label(selected)}, ${fmt(o.x)} inches from left, ${fmt(o.y)} inches from top.`);
});
window.addEventListener('keydown',e=>{
  if(drag||$('resetDialog').open||(e.target instanceof Element&&e.target.matches('input,select,textarea'))||!(e.ctrlKey||e.metaKey))return;
  if(e.key.toLowerCase()==='z'||e.key.toLowerCase()==='y'){
    e.preventDefault();undoRedo(e.shiftKey||e.key.toLowerCase()==='y');
  }
});
$('download').onclick=()=>{
  const doc=document.documentElement.cloneNode(true);
  doc.querySelector('#embedded').textContent=JSON.stringify({edition:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),items:state,house,selected:ceilingView?lastFloor:selected,houseSelected,grid,dimensions,municipalityMode,ceilingView,view,scene:activeScene});
  doc.querySelector('#printPlans').innerHTML='';
  doc.querySelector('#drawing').innerHTML='';
  doc.querySelector('#costSheet').innerHTML='';
  doc.querySelector('#inspector').innerHTML='';
  doc.querySelector('#resetDialog').removeAttribute('open');
  downloadBlob('House and bedroom - editable copy.html','<!doctype html>\n'+doc.outerHTML,'text/html;charset=utf-8');
  announce('Downloaded an editable copy of this layout.');
};
setupInterior();setup3DEvents();window.addEventListener('resize',()=>{if(view==='view3d')renderHouse3D();});refresh();save();