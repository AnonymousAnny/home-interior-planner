const drawing=$('drawing');
const rect=(x,y,w,h,fill,stroke='none',sw=.35,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const path=(d,stroke,sw=.35,fill='none',extra='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${sw}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const line=(x1,y1,x2,y2,color,sw=.35,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${sw}" ${extra}/>`;
const wording=(x,y,s,size,other='')=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Segoe UI, Arial, sans-serif" font-size="${size}" ${other}>${s}</text>`;
function bedArt(){
  let s=rect(.25,.25,59.5,79.5,'#c2a88a','#796a53',.5,1.6)+rect(1.5,1.7,57,76.5,'#f4efe3','#af9d87',.35,2);
  s+=rect(.25,.25,59.5,2.4,'#b99b76','#7c6b50',.42,.7);
  for(const [x,angle] of [[5,-3],[32,3]]){
    s+=`<g transform="rotate(${angle} ${x+11} 13)">`+rect(x,5,22.5,13.5,'#fff8e9','#a79880',.45,2.3)+rect(x+1.1,6.1,20.3,11.3,'none','#d4c7b3',.24,1.65)+'</g>';
  }
  s+=path('M1.3 22 Q17 20.7 32 22 T58.7 22.5 V75.9 Q58.5 79 55.8 79 H4 Q1.3 79 1.3 76Z','#9a7965',.5,'#deb49b');
  s+=path('M1.1 20.8 Q13.5 20 26.7 21.8 T58.8 21.8 L58.5 29.1 Q44 30.3 28 28.9 T1.3 28.6Z','#a67f68',.45,'#efd2ba');
  s+=path('M3 27.1 Q15 26.6 29 27.7T57 27.6','#b89278',.28);
  s+=path('M4 31v42.3q0 2.5 2 2.5h47q2.8 0 3-2.4V32','#bf927b',.27,'none','stroke-dasharray="1 .8"');
  s+=path('M3 72q1.2 2.8 3 4m49.6-4.1q-.8 3.1-3.5 4.4','#c2977e',.36);
  return s;
}
function wardrobeArt(){
  let s=rect(.25,.25,71.5,23.5,'#ded1b4','#887a62',.5,.4);
  s+=rect(1.4,1.5,69.2,19.3,'#eae1cc','#ad9b7e',.33);
  for(const [x,w] of [[1.6,25],[27,25]]){
    s+=line(x+1,10.8,x+w-1,10.8,'#a2947b',.7);
    for(let i=0;i<6;i++){
      const cx=x+3+i*3.75,delta=(i%3)*.45;
      s+=path(`M${cx+delta} 3.9 l2.2 1.2 -1 4.8 .25 3.2 -1.65 5.1 -1.35-.3 .55-5.4 -.6-3.6z`,'#9b8e73',.31,['#cbbb9c','#d4c7ad','#e6dbc2'][i%3]);
    }
  }
  s+=line(26.5,1.5,26.5,20.8,'#9b8b70',.5)+line(52.3,1.5,52.3,20.8,'#9b8b70',.5);
  for(let i=0;i<3;i++)s+=rect(55,3+i*5.1,12.5,4.25,['#d5c3a2','#e2d3b8','#dfceb0'][i],'#a4967d',.35,.7)+line(56.3,5.8+i*5.1,66,5.8+i*5.1,'#b2a186',.23);
  return s+rect(1,21.2,37.9,1.1,'#bfac8c','#938368',.27)+rect(33,22.5,38,1.1,'#d4c1a0','#938368',.27);
}
function deskArt(){
  let s=rect(.3,.3,83.4,23.4,'#c4d1b9','#687961',.6,1.4)+rect(1.5,1.5,81,21,'none','#a5b69b',.26,1.1);
  for(const cx of [21,63]){
    s+=rect(cx-8.4,4.7,16.8,5.3,'#e8ecdd','#819279',.36,.65);
    for(let k=0;k<3;k++)s+=line(cx-7.3,6+k*1.15,cx+7.1,6+k*1.15,'#a2b096',.63,'stroke-dasharray="1 .42"');
    s+=rect(cx+10.3,5.1,2.8,4.8,'#e7eadc','#8a9a7f',.32,1.25);
    s+=rect(cx-4,13.1,8,3.7,'#a6b49d','#74846d',.34,.4)+rect(cx-1,15.2,2,3.1,'#81917c','#64735c',.26);
    s+=path(`M${cx-10.9} 18.1q10.8-1.35 21.8 0v1.55q-11-1.25-21.8 0z`,'#405447',.4,'#5c7163');
  }
  return s+path('M41.7 4v15','#a8b69b',.3,'none','stroke-dasharray=".6 .7"');
}
function chairArt(){
  return path('M4 8.2V6q5-3.2 10 0v4','#778577',.6)+rect(1.8,4.8,14.4,14,'#aabdab','#647a68',.5,3.6)+rect(3.6,6.7,10.8,10.6,'#bacbb7','#9aad98',.25,2.6)+rect(.28,7,1.8,8.6,'#849989','#637967',.35,.7)+rect(15.95,7,1.8,8.6,'#849989','#637967',.35,.7)+path('M1.8 3.4Q9-1.2 16.2 3.4L15.5 6Q9 2.8 2.5 6Z','#637967',.5,'#93aa95');
}
function vanityArt(){
  let s=rect(.2,.2,23.6,15.6,'#e7cfd0','#8c7473',.5,1);
  s+=rect(1,.9,22,14.1,'none','#c1a5a2',.25,.65);
  s+=path('M6.6 .7v4.5q5.4 2.3 10.8 0V.7','#ac8e88',.35,'none','stroke-dasharray=".8 .7"');
  s+=rect(3.1,9.1,3.4,3.1,'#c9ae98','#927b6e',.3,.55);
  s+='<ellipse cx="14" cy="11.7" rx="4.4" ry="1.1" fill="#bea799" stroke="#8c786d" stroke-width=".3"/>';
  s+=path('M7.4 12.7q6.3-2.4 13 0v1.3q-6.5-2.1-13 0z','#857d74',.4,'#c9d8d7');
  return s;
}
const artwork={bed:bedArt(),desk:deskArt(),wardrobe:wardrobeArt(),vanity:vanityArt(),chair1:chairArt(),chair2:chairArt()};
function highlight(b){
  return rect(b.x-1.2,b.y-1.2,b.w+2.4,b.h+2.4,'none','#9a5d3b',.38,1).replace('fill="none"','stroke-dasharray="1.5 1" fill="none"');
}
function furnitureSvg(id,interactive=true){
  const o=state[id],d=id==='bed'?{w:60,h:80}:defaults[id],b=bounds(o);
  let s=`<g data-id="${id}" aria-label="${label(id)}"><title>${label(id)} · ${ft(o.w)} × ${ft(o.h)}</title><g transform="${transform(o)}"><g transform="scale(${o.w/d.w} ${o.h/d.h})">${artwork[id]}</g></g>`;
  if(id==='bed'&&Math.min(b.w,b.h)>29){
    const cx=b.x+b.w/2,cy=b.y+b.h/2+(!o.r?6:0);
    s+=wording(cx,cy,'Bed',4.1,'fill="#614b3d" font-weight="550"')+wording(cx,cy+5.4,`${ft(o.w)} × ${ft(o.h)}`,2.9,'fill="#765d4c"');
  }
  if(id==='wardrobe'&&Math.max(b.w,b.h)>42&&Math.min(b.w,b.h)>12){
    const x=b.x+b.w/2,y=b.y+b.h/2;s+=`<g transform="translate(${x} ${y}) rotate(${o.r%180?90:0})">`+rect(-14.7,-2.9,29.4,5.8,'#f3ebd9','#b4a88b',.23,1.1)+wording(0,-.05,'Sliding wardrobe',2.97,'fill="#5c594a" font-weight="550"')+'</g>';
  }
  if(id==='desk'&&Math.max(b.w,b.h)>48&&Math.min(b.w,b.h)>15){
    s+=`<g transform="${transform(o)}"><g transform="translate(${o.w/2} ${o.h*.5}) rotate(${o.r>=180?180:0})">`+rect(-14.8,-2.4,29.6,4.8,'#cedac4','none',0,.5)+wording(0,0,'Two-person desk',2.9,'fill="#3c5540" font-weight="550"')+'</g></g>';
  }
  return s+(interactive&&id===selected?highlight(b):'')+'</g>';
}
function openingSvg(id,interactive=true){
  const o=state[id],p=wallPoint(o.wall,o.offset),q=wallPoint(o.wall,o.offset+o.span),n=normal[o.wall],t=tangent(o.wall),accent=interactive&&id===selected?'#a45e3d':null;
  if(id==='ac'){
    const b=tvBounds(o),cx=b.x+b.w/2,cy=b.y+b.h/2;
    return `<g data-id="ac"><title>Split AC · overhead on the exterior wall</title>`+rect(b.x+.15,b.y+.2,b.w-.3,b.h-.4,'#dce9e6ed',accent||'#70918c',.38,1.1).replace('fill=','stroke-dasharray="1.1 .6" fill=')+line(b.x+1.3,b.y+b.h-1.7,b.x+b.w-1.3,b.y+b.h-1.7,'#87a6a0',.34)+(b.w>16&&b.h>=5?wording(cx,cy-.4,'AC · high',2.75,'fill="#4c7069" font-weight="600"'):'')+'</g>';
  }
  if(id==='tv'){
    const b=tvBounds(o),mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];
    return `<g data-id="tv"><title>Wall-mounted TV · ${ft(o.span)} wide</title>`+rect(b.x,b.y,b.w,b.h,'#51635c','#2c413a',.42,.4)+line(...p,...q,'transparent',4.8)+line(p[0]+n[0]*o.depth,p[1]+n[1]*o.depth,q[0]+n[0]*o.depth,q[1]+n[1]*o.depth,'#aab9af',.4)+wording(mid[0]+n[0]*(o.depth+3.4),mid[1]+n[1]*(o.depth+3.4),'TV',2.65,'fill="#53645a" font-weight="650"')+(accent?highlight(b):'')+'</g>';
  }
  let s=`<g data-id="${id}"><title>${label(id)} · provisional · ${ft(o.span)}</title>`+line(p[0]-n[0]*.9,p[1]-n[1]*.9,q[0]-n[0]*.9,q[1]-n[1]*.9,'#faf9f3',2.15);
  if(windows.includes(id)){
    for(const d of [-1.9,-.9,.1])s+=line(p[0]+n[0]*d,p[1]+n[1]*d,q[0]+n[0]*d,q[1]+n[1]*d,accent||'#548389',d===-.9?.3:.45);
    for(const f of [0,.5,1]){
      const a=[p[0]+t[0]*o.span*f,p[1]+t[1]*o.span*f];
      s+=line(a[0]-2*n[0],a[1]-2*n[1],a[0]+n[0]*.4,a[1]+n[1]*.4,accent||'#50767b',.65);
    }
  }else{
    const {h,a,b}=doorAxes(o),r=o.span,open=[h[0]+r*b[0],h[1]+r*b[1]],closed=[h[0]+r*a[0],h[1]+r*a[1]],sweep=a[0]*b[1]-a[1]*b[0]>0?1:0;
    const arc=`M${closed} A${r} ${r} 0 0 ${sweep} ${open}`;
    s+=path(`M${h} L${closed} A${r} ${r} 0 0 ${sweep} ${open}Z`,'none',0,'#be865912')+path(arc,accent||'#a18666',.4,'none','stroke-dasharray="1.45 1.1"')+line(...h,...open,accent||'#856e53',.95)+line(h[0]+a[0]*.65,h[1]+a[1]*.65,open[0]+a[0]*.65,open[1]+a[1]*.65,'#c5ad89',.42);
    s+=`<circle cx="${h[0]}" cy="${h[1]}" r=".9" fill="#725b44"/>`;
  }
  return s+line(...p,...q,'transparent',6)+'</g>';
}
function gapSvg(g){
  if(g.value<5)return '';
  const c='#657e65',horizontal=g.y1===g.y2;
  let s=line(g.x1,g.y1,g.x2,g.y2,c,.3,'stroke-dasharray="1.15 .7"');
  for(const [x,y] of [[g.x1,g.y1],[g.x2,g.y2]])s+=line(x-(horizontal?0:1.35),y-(horizontal?1.35:0),x+(horizontal?0:1.35),y+(horizontal?1.35:0),c,.38);
  const mx=(g.x1+g.x2)/2,my=(g.y1+g.y2)/2;
  return s+wording(mx,my,ft(g.value),3.25,'fill="#476346" font-weight="600" stroke="#f5f5e9" stroke-width="1.5" paint-order="stroke"');
}
function dimensionLine(x1,y1,x2,y2,txt,vertical=false){
  const col='#798276',c=(x1+x2)/2,d=(y1+y2)/2;
  return line(x1,y1,x2,y2,col,.28)+[ [x1,y1],[x2,y2] ].map(([x,y])=>line(x-1.15,y+1.15,x+1.15,y-1.15,col,.45)).join('')+`<g transform="translate(${c} ${d}) rotate(${vertical?-90:0})">`+rect(-10,-3.3,20,6.6,'#f9f8f2')+wording(0,0,txt,3.7,'fill="#435445" font-weight="600"')+'</g>';
}
function balconySvg(){
  const x=ROOM.w+1.9,w=BALCONY.depth,h=ROOM.h,cx=x+w/2;
  let s='<g aria-label="Front balcony, 3 feet deep by 9 feet 6 inches long">';
  s+=rect(x,0,w,h,'#e1e9df');
  for(let y=3;y<h;y+=4)s+=line(x,y,x+w,y,'#c2cebe',.24);
  for(const d of [0,1])s+=path(`M${x} ${d}H${x+w-d}V${h-d}H${x}`,'#6f8272',d?.26:.65);
  for(const y of [0,h/2,h])s+=rect(x+w-1.25,y-.7,1.6,1.4,'#718575');
  s+=rect(cx-14,68,28,13,'#e1e9df','none',0,1.5);
  s+=wording(cx,72,'Balcony',4.1,'fill="#405e4b" font-weight="600"');
  s+=wording(cx,77.5,'3′ × 9′ 6″',2.95,'fill="#566e5c"');
  return s+'</g>';
}
function bedroomInteriorLayers(ceiling=false,showDims=false,interactive=true,noInteriors=typeof municipalityMode!=='undefined'&&municipalityMode){
  let s='';
  if(noInteriors&&!ceiling){
    s+=[...windows,...doors].map(id=>openingSvg(id,interactive)).join('');
    s+='<g pointer-events="none">'+wording(ROOM.w/2,ROOM.h*.42,'Master Bedroom',7.4,'fill="#30483b" font-weight="650"')+wording(ROOM.w/2,ROOM.h*.42+10.5,'16′ × 9′ 6″ · 152 sq ft',5.6,'fill="#586a5c"')+'</g>';
    return s;
  }
  if(ceiling)s+='<g pointer-events="none" opacity=".48">';
  s+=[...windows,...doors].map(id=>openingSvg(id,interactive)).join('');
  if(ceiling)s+='</g><g opacity=".15" pointer-events="none">';
  const ordered=interactive?[...furniture.filter(id=>id!==selected),...furniture.filter(id=>id===selected)]:furniture;
  for(const id of ordered)s+=furnitureSvg(id,interactive);
  s+=openingSvg('tv',interactive)+openingSvg('ac',interactive);
  const vanity=state.vanity,vanityB=bounds(vanity);
  if(vanityB.w>=18&&vanityB.h>=10)s+='<g pointer-events="none">'+wording(vanityB.x+vanityB.w/2,vanityB.y+vanityB.h/2-.6,'Vanity',2.85,'fill="#66514e" font-weight="600"')+'</g>';

  if(ceiling)s+='</g>'+ceilingSvg(showDims);
  return s;
}
function renderDrawing(a,ceiling=ceilingView,printOnly=false,showDims=dimensions,noInteriors=typeof municipalityMode!=='undefined'&&municipalityMode){
  if(!printOnly&&(view==='ground'||view==='first')){renderHouse(view);return;}
  const margin={top:25,right:BALCONY.depth+13,bottom:23,left:20};
  for(const id of doors){const o=state[id];if(o.swing==='out')margin[o.wall]=Math.max(margin[o.wall],o.span+5);}
  const vb=[-margin.left,-margin.top,ROOM.w+margin.left+margin.right,ROOM.h+margin.top+margin.bottom];
  if(!drag&&!printOnly)drawing.setAttribute('viewBox',vb.join(' '));
  let s=`<defs><pattern id="dots" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="0.3" cy="0.3" r=".085" fill="#bbc1b2"/></pattern><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#d1d4c6" stroke-width=".25"/></pattern></defs>`;
  const W=ROOM.w,H=ROOM.h,bx=W+1.9,edge=bx+BALCONY.depth;
  s+=rect(vb[0]-200,vb[1]-200,vb[2]+400,vb[3]+400,'url(#dots)')+balconySvg()+rect(-1.9,-1.9,W+3.8,H+3.8,'#35483e','none',0,.2)+rect(0,0,W,H,'#f5f3e9');
  if(grid)s+=rect(0,0,W,H,'url(#grid)');
  for(const x of [0,W,edge])s+=line(x,-3.4,x,-10.2,'#8f978a',.24);
  for(const y of [0,H])s+=line(-3.4,y,-11.6,y,'#8f978a',.24);
  s+=dimensionLine(0,-8,W,-8,'16′ 0″')+dimensionLine(bx,-8,edge,-8,'3′ 0″')+dimensionLine(-9,0,-9,H,'9′ 6″',true);
  s+=wording(W/2,-16,'EXTERIOR WALL',2.65,'fill="#546e5c" letter-spacing=".55" font-weight="650"');
  s+=wording(W/2,H+8,'INTERIOR WALL',2.65,'fill="#546e5c" letter-spacing=".55" font-weight="650"');
  s+=bedroomInteriorLayers(ceiling,showDims,!noInteriors,noInteriors);
  if(showDims&&!ceiling&&!noInteriors){
    const gs=printOnly||selected==='bed'?a.bed:selected==='wardrobe'?[a.closet]:selected==='vanity'?[a.vanity]:selected==='desk'?a.chairs:selected.startsWith('chair')?[a.chairs[selected==='chair1'?0:1]]:[];
    s+='<g pointer-events="none">'+gs.map(gapSvg).join('')+'</g>';
  }
  s+=`<g transform="translate(0 123.5)" fill="#58695a">`+rect(0,0,12,1.2,'#59695b')+rect(12,0,12,1.2,'#f8f7f0','#59695b',.23)+rect(24,0,12,1.2,'#59695b')+wording(0,4.2,'0',2.6)+wording(36,4.2,'3 ft',2.6)+'</g>';
  if(printOnly){const prefix=ceiling?'ceiling-print-':'floor-print-';s=s.replaceAll('id="dots"','id="'+prefix+'dots"').replaceAll('url(#dots)','url(#'+prefix+'dots)').replaceAll('id="grid"','id="'+prefix+'grid"').replaceAll('url(#grid)','url(#'+prefix+'grid)');}
  if(printOnly)return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb.join(' ')+'">'+s+'</svg>';
  drawing.innerHTML=s;
}
