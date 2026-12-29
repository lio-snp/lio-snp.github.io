// Reuse the actual terminal pose. The intermediate illustration has no controls
// or IDs of its own, and it never replaces the navigable recipe player.
function prepareLanding(){
 prepareScene('relief');
 const svg=$('#landing'), layer={};
 for(const track of tracks){
  pose(track,3);
  if(!+track.el.getAttribute('opacity'))continue;
  const g=track.el.cloneNode(true);
  g.removeAttribute('id');
  const key=g.querySelector('[data-layer]')?.dataset.layer || 'photo';
  (layer[key]??=[]).push(g);
  svg.append(g);
 }
 return {svg,layer}
}

const interval=(start,end,value)=>ease(clamp((value-start)/(end-start)));
function scrollPrint({X,Z,paper}){
 const walk=$('#journey'),hero=$('.hero'),lab=$('#lab'),intro=$('.intro'),field=$('#field');
 const transfer=$('#transfer'),sheet=$('#weave'),ctx=sheet.getContext('2d');
 const allow=matchMedia('(min-height: 590px) and (prefers-reduced-motion: no-preference)');
 const mix=(a,b,s)=>a+(b-a)*s;
 const inkFade=(el,v)=>{el.style.opacity=v};
 const {svg,layer}=landing;
 const decal=$('.plate figcaption'),sources=$('#borrowings');
 let last=-1,armed=false,available=false;
 const finalPoints=Array.from({length:25},(_,j)=>Array.from({length:25},(_,i)=>{
  const [x,y]=rimProjection(i,j);
  return [rimPose[0]+x*rimPose[2],rimPose[1]+y*rimPose[2]]
 }));
 function setup(){
  available=allow.matches;stopTour();
  walk.classList.toggle('travel',available);
  $('#watch span').textContent=available?'Scroll to explore':'View recipes';
  if(!available){
   hero.classList.remove('transferring','passed');lab.classList.remove('incoming');$('.plate').inert=false;
   for(const el of [field,lab,intro,decal])el.style.opacity='';
   lab.style.visibility='';transfer.style.visibility=sources.style.visibility='hidden';
   for(const el of $$('#passage>div'))el.style.opacity=0;
  }
  last=-1;
 }
 function position(){
  if(!available)return 0;
  const gap=lab.getBoundingClientRect().top-$('header').offsetHeight;
  return clamp(window.scrollY/Math.max(window.scrollY+gap,1))
 }
 // Transfer the drawing convention only. Each landing height is recomputed
 // from the measured image crop, independently of the opening landscape.
 function weave(p,ax,ay){
  const W=hero.clientWidth,H=hero.clientHeight,w=field.clientWidth,h=field.clientHeight;
  const band=field.getBoundingClientRect().top-hero.getBoundingClientRect().top;
  const destination=$('#scene').getBoundingClientRect();
  const settle=interval(.76,.933,p);
  const portrait=W<620&&H>W*1.25;
  // In portrait, place photograph and crop side by side above the mesh
  // before all three pieces return to the player's normal coordinate system.
  const big=portrait?Math.min(.89*W/465,.336*H/374):Math.min(.91*W/820,.545*H/374);
  const scale=mix(big,destination.width/820,settle);
  const x0=mix(W/2-(portrait?535:410)*big,destination.left,settle);
  const y0=mix(portrait?H*.608-182*big:band+(h-374*big)*.39,destination.top-hero.getBoundingClientRect().top,settle);
  const photoSize=Math.min(W*.792/412,H*.17/161);
  function place(key,dx,dy,s,x,y){
   const child=layer[key][0];
   if(!portrait||settle===1){child.style.transform='';return}
   const shiftX=(W/2+x*photoSize-x0)/scale,shiftY=(H*.333+y*photoSize-y0)/scale;
   const k=mix(photoSize*s/scale,s,settle);
   child.style.transform='translate('+mix(shiftX,dx,settle)+'px,'+mix(shiftY,dy,settle)+'px) scale('+k+')';
  }
  place('image',32,41,.65,-206,-80);
  place('crop',71,230,.68,83,-61);
  svg.style.width='820px';svg.style.height='374px';
  svg.style.transform='translate('+x0+'px,'+y0+'px) scale('+scale+')';
  const part=(key,v)=>layer[key].forEach(el=>inkFade(el,v));
  const appear=interval(.598,.691,p);
  part('image',appear);part('crop',appear);
  part('guides',portrait?interval(.84,.925,p):appear);
  part('photo',interval(.66,.722,p));
  part('cost',interval(.605,.705,p));
  part('paths',interval(.675,.735,p));
  sheet.style.display=p>.74?'none':'';
  if(p>.74)return;
  const ratio=Math.min(devicePixelRatio||1,2,3100/W);
  if(sheet.width!==Math.round(W*ratio)||sheet.height!==Math.round(H*ratio)){
   sheet.width=Math.round(W*ratio);sheet.height=Math.round(H*ratio)
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
  const to=([x,y])=>[x0+scale*x,y0+scale*y];
  const moving=interval(.43,.69,p), fade=interval(.392,.46,p)*(1-interval(.642,.705,p));
  const domain=(i,j)=>[w*X(i,j),band+h*(.025+.415*Z(i,j))];
  const start=(x,y)=>[w*X(x,y),band+h*(.766+.204*y)];
  const blend=([x,y],[u,v],k)=>[mix(x,u,k),mix(y,v,k)];
  const dot=(x,y,r,col,border=0)=>{
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();
   if(border){ctx.lineWidth=border;ctx.strokeStyle=paper;ctx.stroke()}
  };
  ctx.save();
  // Rows detach from the upper drawing, selected samples lift from the bottom.
  for(let j=0;j<=24;j++){
   const q=j/24,k=interval(.423+.024*q,.661+.025*q,p);
   ctx.globalAlpha=fade*(.74-.28*q);
   ctx.strokeStyle=j%4?green:ink;ctx.lineWidth=j%4?.77:1.1;
   ctx.beginPath();
   for(let i=0;i<=120;i++){
    const a=Math.min(23,Math.floor(i/5));
    const end=blend(finalPoints[j][a],finalPoints[j][a+1],i/5-a);
    ctx.lineTo(...blend(domain(i/120,q),to(end),k))
   }
   ctx.stroke();
   const lift=interval(.429+.028*(1-q),.659+.028*(1-q),p);
   for(let i=0;i<=24;i++){
    const point=blend(start(.07+i/28,q),to(finalPoints[j][i]),lift);
    dot(...point,mix(W<650?.92:1.48,Math.min(1.8,scale*1.35),lift),ink)
   }
  }
  // The cut contracts around each highlighted point. The connecting
  // guide becomes two measured paths, sharing the middle point throughout.
  const shore=x=>band+h*(.025+.415*Z((x+.065-(ay-.5)*.12)/1.13,ay));
  const levels=[shore(ax),band+h*(.481+.204*ay),band+h*(.766+.204*ay)];
  const nodes=levels.map(y=>[w*ax,y]);
  const ends=[to(finalPoints[20][12]),to(finalPoints[12][12]),to(finalPoints[12][20])];
  const loc=nodes.map((v,i)=>blend(v,ends[i],moving));
  const opacity=interval(.396,.47,p)*(1-interval(.687,.735,p));
  const retract=interval(.444,.642,p),join=interval(.446,.588,p);
  ctx.lineCap='round';
  for(const j of [0,2]){
   const hue=j===0?rust:green;
   ctx.globalAlpha=opacity*(1-retract);
   ctx.lineWidth=1.45;ctx.strokeStyle=hue;ctx.beginPath();
   for(let i=0;i<=160;i++){
    const x=mix(i/160,ax,retract);
    ctx.lineTo(loc[j][0]+w*(x-ax),loc[j][1]+(j===0?shore(x)-levels[j]:0))
   }
   ctx.stroke();
   ctx.beginPath();
   for(let i=0;i<=8;i++){
    const start=blend(nodes[1],nodes[j],i/8);
    const target=j===0?finalPoints[12+i][12]:finalPoints[12][12+i];
    ctx.lineTo(...blend(start,to(target),moving))
   }
   ctx.globalAlpha=opacity*(1-join);ctx.setLineDash([3,4]);ctx.strokeStyle=rust;ctx.lineWidth=1;ctx.stroke();
   ctx.globalAlpha=opacity*join;ctx.setLineDash([]);ctx.lineWidth=mix(1.5,3.8*scale,moving);
   ctx.strokeStyle=hue;ctx.stroke()
  }
  ctx.globalAlpha=opacity;
  loc.forEach((v,i)=>dot(...v,mix(5,(i===1?4:6)*scale,moving),i===0?rust:i===1?ink:green,1.5));
  ctx.restore()
 }
 function paint(p,ax,ay,force=false){
  if(!available||(!force&&p===last))return;
  const previous=last;last=p;
  if(p<.025){
   armed=true;
   if(p===0&&previous>0&&location.hash.startsWith('#lab-'))history.replaceState(null,'','#overview')
  }
  if(armed&&p>.2&&p<.74&&sceneID!=='relief'&&!playing&&!location.hash.startsWith('#lab-')){
   choose('relief');
  }
  if(p>=.74&&armed){
   // Scrolling from the print can prepare the final pose. A direct link,
   // explicit playback or a visitor's later selection takes precedence.
   if(sceneID==='relief'&&!playing){pause();update(3);playIcon()}
   armed=false
  }
  const arriving=p<.9999;
  hero.classList.toggle('passed',!arriving);
  hero.classList.toggle('transferring',p>.38);
  lab.classList.toggle('incoming',arriving);
  lab.style.visibility=p<.77?'hidden':'';
  inkFade(lab,interval(.85,.964,p));
  if(!arriving){
   transfer.style.visibility=sources.style.visibility='hidden';
   return
  }
  const align=lab.getBoundingClientRect().top-$('header').offsetHeight;
  lab.style.setProperty('--rise',-align+'px');
  lab.style.setProperty('--sheet',interval(.899,.974,p));
  const match=sceneID==='relief'&&progress===3;
  const actual=match?interval(.942,.988,p):interval(.916,.984,p);
  lab.style.setProperty('--actual',actual);
  hero.style.setProperty('--mast',$('#plate').offsetTop+'px');
  inkFade(intro,1-interval(.036,.155,p));
  inkFade($('#observe'),interval(.165,.227,p)*(1-interval(.393,.478,p)));
  inkFade($('#apply'),interval(.483,.558,p)*(1-interval(.728,.80,p)));
  inkFade(decal,1-interval(.32,.417,p));
  $('.plate').inert=p>.4;
  inkFade(field,1-interval(.40,.51,p));
  const borrowed=interval(.456,.557,p)*(1-interval(.75,.812,p));
  sources.style.visibility=borrowed>.015?'visible':'hidden';
  sources.style.pointerEvents=borrowed>.45?'auto':'none';
  inkFade(sources,borrowed);
  const flying=p>.39&&p<.99;
  transfer.style.visibility=flying?'visible':'hidden';
  if(flying){
   inkFade(transfer,match?1-actual:1-interval(.816,.909,p));weave(p,ax,ay)
  }
 }
 // An explicit click previews the same scroll path. Native scrolling wins
 // immediately, including when the visitor drags the page back up.
 let tour=0;
 const stopTour=()=>{cancelAnimationFrame(tour);tour=0};
 for(const event of ['wheel','pointerdown','touchstart','keydown'])window.addEventListener(event,stopTour,{passive:true});
 document.addEventListener('visibilitychange',stopTour);
 $('#watch').onclick=e=>{
  e.preventDefault();
  if(!available){
   visitLab(sceneID);
   if(affectsMotion.matches&&!playing)play();
   return
  }
  const y=window.scrollY, distance=lab.getBoundingClientRect().top-$('header').offsetHeight;
  const start=performance.now();
  function next(now){
   const v=clamp((now-start)/7950);
   const step=interval(0,.34,v)*.34+interval(.4,.71,v)*.39+interval(.79,1,v)*.27;
   window.scrollTo({top:y+distance*step,behavior:'instant'});
   if(v<1)tour=requestAnimationFrame(next);
   else tour=0
  }
  tour=requestAnimationFrame(next)
 };
 setup();
 return {paint,position,setup,allow}
}
