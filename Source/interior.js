const fixtures=[
 ['L1','Perimeter cove','40′ 4″ of concealed strip','2700 K · 90+ CRI','Indirect ambient light on the 16″ perimeter band. Specify a continuous diffuser and a dimmable 24 V driver. Starting strip output 300–450 lm/m.'],
 ['L2','Recessed downlights','4 deep-regressed spots','3000 K · 90+ CRI','Start with 350–450 lm each and a wide beam. Centers are 8″ from each short wall, at 32″ and 80″ from the top wall. Aim away from pillows and screens.'],
 ['L3','Headboard wash','1 concealed linear run','2700 K · 90+ CRI','Conceal a low-output strip above the upholstered panel. A warm wash picks out the plaster and oak grain. Dim separately from the reading lights.'],
 ['L4','Reading lights','2 shielded adjustable heads','2700 K · 90+ CRI','One at each side of the headboard, switched separately. Start with 100–200 lm each. Check the beam on an open book with both partners seated.'],
 ['L5','Desk lights','2 asymmetric task lights','3500 K · 90+ CRI','One dimmable monitor bar per seat, aimed at the keyboard and paper. Start with 400–600 lm per station and tune toward 500 lux on paper after installation.'],
 ['L6','Dressing mirror','2 face-light strips in one mirror','3500 K · 95+ CRI','Diffused vertical strips on both sides of the face. Start with 200–300 lm per side and center the lit area on the seated user’s eye level.'],
 ['L7','Night path','1 concealed bed-plinth strip','2200 K · dimmable','Shield the source beneath the left side of the bed. A low night setting lights the route toward the entry. Add a low-level sensor with manual override.'],
 ['L8','Wardrobe interior','2 vertical LED profiles','3000 K · 90+ CRI','Place a diffused vertical profile inside each bay, ahead of the hanging rail. Door sensors switch the profiles independently.'],
 ['L9','Balcony light','1 shielded exterior sconce','2700 K · 90+ CRI','Place on the balcony side of the front wall beyond the door swing. Choose a weather-rated fitting for the actual exposure and switch it from indoors.']
];
const scenes={
 Evening:{levels:[35,15,45,0,0,0,0],note:'Warm light grazes the headboard and ceiling. The monitors and mirror can stay dark.'},
 Work:{levels:[45,55,0,0,85,0,0],note:'General light softens screen contrast. Each desk light has its own dimmer for reading, typing and video calls.'},
 Reading:{levels:[12,0,15,65,0,0,0],note:'Aim a shielded reading head at the page. Each partner controls their own side.'},
 Dressing:{levels:[35,35,0,0,0,85,0],note:'Balanced light on both sides of the mirror fills facial shadows while the room stays softly lit.'},
 Cinema:{levels:[8,0,8,0,0,0,0],note:'A low cove and headboard glow keep the TV wall free of direct light.'},
 Night:{levels:[0,0,0,0,0,0,6],note:'Only the concealed bed-plinth strip lights the passage to the entry.'}
};
let activeScene=Object.hasOwn(scenes,embed?.scene)?embed.scene:'Evening';
try{const storedScene=JSON.parse(localStorage.getItem(storageKey))?.scene;if(Object.hasOwn(scenes,storedScene))activeScene=storedScene;}catch{}
let elevationSide='exterior';
const pal=[['Smoked oak','#735340'],['Warm ivory','#e8dece'],['Sage linen','#909e85'],['Brushed bronze','#a48b66'],['Oat flooring','#cbbb9f']];
function previewKey(id,x,y){
  return `<g transform="translate(${x} ${y})" pointer-events="none"><rect x="-3.9" y="-2.4" width="7.8" height="4.8" rx="1.05" fill="#fff9e8" stroke="#aa9167" stroke-width=".28"/>${wording(0,0,id,2.45,'fill="#694c2c" font-weight="650"')}</g>`;
}
function lightLocations(){
  const b=state.bed,desk=state.desk,v=state.vanity,c=state.wardrobe;
  let s='<g pointer-events="none">';
  s+=previewKey('L1',ROOM.w/2+22,coveWidth)+previewKey('L2',recessedLights[0][0]+5,recessedLights[0][1]);
  function mounted(o,symbols){return `<g transform="${transform(o)}">${symbols.map(([k,x,y])=>`<g transform="translate(${x} ${y}) rotate(${-o.r})">${previewKey(k,0,0)}</g>`).join('')}</g>`;}
  s+=mounted(b,[['L3',b.w/2,3],['L4',7,7],['L4',b.w-7,7],['L7',3,b.h*.68]]);
  s+=mounted(desk,[['L5',desk.w*.25,desk.h*.78],['L5',desk.w*.75,desk.h*.78]]);
  s+=mounted(v,[['L6',v.w/2,v.h*.85]])+mounted(c,[['L8',c.w/2,c.h*.4]])+previewKey('L9',ROOM.w+4,102);
  return s+'</g>';
}
function elevationSvg(side,scene,variant='screen'){
  const light=scenes[scene].levels;
  const ext=side==='exterior',id=ext?'north':'south',uid='el-'+variant+'-'+id+'-';
  const pf=(n)=>`url(#${uid+n})`;
  const box=(x,y,w,h,fill,stroke='none',sw=.3,rx=0)=>rect(x,y,w,h,fill,stroke,sw,rx);
  const t=(x,y,str,size,props='')=>wording(x,y,str,size,props);
  const ln=(x1,y1,x2,y2,c,sw=.3)=>line(x1,y1,x2,y2,c,sw);
  const glow=(x,y,w,h,col,level)=>level?`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${pf(col)}" opacity="${Math.min(.95,.19+level/110)}"/>`:'';
  const labelLine=(x,y,n)=>t(x,y,n,2.55,'fill="#475044" font-weight="600"');
  let s=`<svg class="elev-svg" xmlns="http://www.w3.org/2000/svg" viewBox="-7 -7 206 140" role="img" aria-label="${ext?'Bed and desk':'Wardrobe, dressing table and TV'} wall elevation; proposed finishes and lighting"><defs>
  <linearGradient id="${uid}plaster" x2=".3" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#e9e0cf"/><stop offset=".65" stop-color="#efe5d3"/><stop offset="1" stop-color="#d6c7b0"/></linearGradient>
  <linearGradient id="${uid}oak"><stop stop-color="#735640"/><stop offset=".45" stop-color="#957558"/><stop offset="1" stop-color="#69503e"/></linearGradient>
  <linearGradient id="${uid}sage" x2="0" y2="1"><stop stop-color="#a4b09a"/><stop offset="1" stop-color="#77876f"/></linearGradient>
  <linearGradient id="${uid}glass" x2="1" y2="1"><stop stop-color="#aabebb"/><stop offset=".5" stop-color="#e1e3d7"/><stop offset=".53" stop-color="#c6d3ce"/><stop offset="1" stop-color="#a7bab5"/></linearGradient>
  <linearGradient id="${uid}screen" x2="1" y2=".7"><stop stop-color="#2f3e39"/><stop offset=".55" stop-color="#49605a"/><stop offset="1" stop-color="#263531"/></linearGradient>
  <radialGradient id="${uid}warm"><stop stop-color="#fff0a9" stop-opacity=".96"/><stop offset=".55" stop-color="#ffd995" stop-opacity=".54"/><stop offset="1" stop-color="#ffd68c" stop-opacity="0"/></radialGradient>
  <radialGradient id="${uid}task"><stop stop-color="#ffffdf" stop-opacity=".97"/><stop offset="1" stop-color="#fff8d5" stop-opacity="0"/></radialGradient>
  <pattern id="${uid}flute" width="1.65" height="8" patternUnits="userSpaceOnUse"><rect width="1.65" height="8" fill="#76573f"/><path d="M.3 0v8" stroke="#af8b69" stroke-width=".45"/><path d="M1.38 0v8" stroke="#4f402f" stroke-width=".32"/></pattern>
  <pattern id="${uid}linen" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M0 .2h1M.2 0v1" fill="none" stroke="#fff" opacity=".08" stroke-width=".16"/></pattern>
  </defs>`;
  s+=box(0,0,192,120,pf('plaster'),'#b3a68d',.5);
  s+=box(0,0,192,6,'#ddd3c1','#c6bba8',.3)+box(0,5.3,192,.7,'#aa987b');
  s+=ln(0,6.5,192,6.5,light[0]?'#fff2bd':'#d5c8b5',light[0]?1:.25);
  if(light[0])s+=glow(96,8,107,12,'warm',light[0]);
  s+=box(0,117.8,192,2.2,'#bda988')+box(0,120,192,2,'#c6b398','#9d8b73',.23);
  if(ext){
    s+=box(8,20,91,99,pf('oak'),'#6f543e',.35,.7)+box(8.5,20.5,14,98.5,pf('flute'))+box(84.5,20.5,14,98.5,pf('flute'));
    s+=box(22.5,21,62,64,'#baaa8d')+box(23.4,21,60.2,64,'#d8cbb3');
    s+=glow(54,56,39,20,'warm',light[2]);
    s+=box(15.5,59,77,48,pf('sage'),'#75846d',.6,4)+box(15.5,59,77,48,pf('linen'),'none',0,4);
    for(let x=21;x<88;x+=6.5)s+=ln(x,61,x,98,'#84957f',.32);
    s+=ln(17,59,91,59,light[2]?'#ffe6a4':'#b4b09c',.47);
    for(const x of [24,84]){
      s+=box(x-1.4,65,2.8,6,'#8f7754','#71614e',.24,1)+path(`M${x} 68l1.7 1.6 -1.9 2.1 -1.25-1.2z`,'#746646',.24,'#b09a71');
      s+=glow(x,77,5,10,'warm',light[3]);
    }
    s+=box(18,105,72,11,pf('oak'),'#705a46',.4,1)+box(20,116,68,2,'#6d5c48');
    s+=box(18,96,72,12,'#e7dfcb','#baafa0',.45,2);
    for(const x of [21,57])s+=`<g transform="rotate(${x===21?-4:4} ${x+15} 92)">`+box(x,86,30,13,'#f6f0df','#c4b8a2',.43,2.7)+box(x+1.5,87.3,27,10.2,'none','#d8cdbb',.28,2.1)+'</g>';
    s+=path('M18 97Q35 96 48 97T90 97V107Q78 109 62 107T18 108Z','#a88972',.5,'#c6a58a')+path('M18 99q17-1.5 34 0t38-.1','#ddc2a7',.48);
    if(light[6])s+=glow(42,118,23,2,'warm',35);
    s+=box(91,18,34,12,'#eeeae0','#a7a99b',.45,1.8)+box(93,26.6,30,1.4,'#a2aaa0','none',0,.4)+ln(94,28.5,122.5,28.5,'#c1c4b7',.3);
    s+=box(137,31,46,47,'#b9b19a','#8c897b',.55)+box(138,32,44,45,pf('glass'));
    s+=ln(160,32,160,77,'#8f9a8b',.85)+box(137.6,31.5,44.8,11,'#c8c6b4','#9c9d8e',.3);
    for(let y=33;y<43;y+=1.4)s+=ln(138,y,182,y,'#dbd8c6',.34);
    s+=box(108,89,84,1.5,pf('oak'),'#785f45',.4)+box(109,90.5,2.4,28,'#685542')+box(188.3,90.5,2.4,28,'#685542');
    for(const x of [129,171]){
      s+=box(x-9.3,74.8,18.6,10.8,pf('screen'),'#36443e',.65,.6)+box(x-.65,85.8,1.3,2.8,'#657065')+box(x-3.4,88.4,6.8,.6,'#59665a');
      s+=ln(x-6.8,74.5,x+6.8,74.5,light[4]?'#edecca':'#636f65',.8)+glow(x,88,12,3.5,'task',light[4]);
      s+=box(x-8,91,16,16,'#92a58e','#6c806a',.55,3.1)+box(x-8.6,106,17.2,2.4,'#849a82','#667b64',.45,1)+box(x-.7,108.5,1.4,7.5,'#536451')+path(`M${x-7} 118l7-2 7 2`,'#536451',1.1);
    }
    s+=labelLine(53,127,'Upholstered headboard')+labelLine(150,127,'Shared worktop · 7′');
  }else{
    s+=box(0,24,72,94,pf('oak'),'#7a6b58',.55);
    for(const x of [1,36.4]){
      s+=box(x,25,34.6,91.8,'#a89f8b','#8e826f',.35,.3)+box(x+.8,25.7,33,57,'#b4aa95','#9f9580',.25)+box(x+.8,83.8,33,32.2,'#afa48d');
      s+=ln(x+30,56,x+30,88,'#8d7550',1.2);
    }
    s+=box(74.3,88.8,23.8,4.3,pf('oak'),'#766047',.4,.6)+box(76,93.2,1.1,25.2,'#967e58')+box(96,93.2,1.1,25.2,'#967e58')+box(79.5,101,13.1,8.7,'#c9b49a','#a69278',.42,2.4)+box(81,110,10,8,'#9c8569','#92785f',.33,1.8);
    s+=box(76.2,51,19.6,31,pf('glass'),'#9b845e',.8,9.5);
    for(const x of [77.5,94.5])s+=ln(x,59,x,74,light[5]?'#fff1c9':'#d8cbb2',.9)+glow(x,66,4,13,'task',light[5]);
    s+=box(104,35,56,80,'#ded4bf','#c7baa0',.38,.7)+box(107,55.2,49,27.5,pf('screen'),'#354038',.72,.5);
    s+=path('M111 78q15-15 28-13t16-7v23h-44z','none',0,'#53665a')+path('M109 78q15-8 28-7t18-3v13h-46z','none',0,'#435449');
    s+=ln(107,83,156,83,'#b8ae98',.4);
    s+=labelLine(36,127,'Wardrobe · 6′')+labelLine(85.7,127,'Dressing table')+labelLine(131.5,127,'55″ wall-mounted TV');
  }
  const shade={Night:.77,Cinema:.47,Reading:.24,Evening:.13,Dressing:.025,Work:0}[scene];
  if(shade){
    s+=box(0,0,192,120,'#26372f').replace('fill=', 'opacity="'+shade+'" fill=');
    if(light[0])s+=ln(0,6.5,192,6.5,'#ffeab7',.52)+glow(96,8,108,6,'warm',light[0]);
    if(ext&&light[2])s+=ln(17,59,91,59,'#ffdfa5',.5)+glow(54,57,37,5,'warm',light[2]);
    if(ext&&light[3])for(const x of [24,84])s+=glow(x,77,5,10,'warm',light[3]);
    if(ext&&light[6])s+=ln(18,116.5,44,116.5,'#efd093',.56)+glow(32,118,18,2.2,'warm',35);
  }
  return s+'</svg>';
}
