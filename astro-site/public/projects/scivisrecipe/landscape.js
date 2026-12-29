// The plate and both of its projections share a scalar field and a single moving section.
function cover(){
 const canvas=$('#field'), plate=$('#plate'), ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const arrived=document.documentElement.classList.contains('from-projects');
 const palette=getComputedStyle(document.documentElement);
 const color=name=>palette.getPropertyValue('--'+name).trim();
 const paper=color('paper'), navy=color('ink'), teal=color('teal'), copper=color('amber');
 const {sin,PI}=Math;
 const mix=(a,b,t)=>a+(b-a)*t;
 const {height,X,Z,gradient,drawField}=recipeRidge({paper,navy,teal});
 let w,h,ratio,surface,shallow,contours,samples;
 const raster=(width,height,draw)=>{
  const layer=document.createElement('canvas');layer.width=Math.round(width*ratio);layer.height=Math.round(height*ratio);
  const c=layer.getContext('2d');c.scale(ratio,ratio);draw(c);return layer
 };
 function drawContours(c){
  const cols=225,rows=88;
  const vals=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>height(i/cols,j/rows)));
  const edges=[[0,0],[1,0],[1,1],[0,1]];
  c.strokeStyle=gradient(c,w);c.globalAlpha=.8;
  for(let level=-.12,k=0;level<.57;level+=w<600?.043:.027,k++){
   c.beginPath();
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    let linked=false;
    for(let d=0;d<4;d++){
     const [ax,ay]=edges[d],[bx,by]=edges[(d+1)%4];
     const a=vals[j+ay][i+ax], b=vals[j+by][i+bx];
     if((a>=level)===(b>=level)) continue;
     const t=(level-a)/(b-a);
     const y=(j+mix(ay,by,t))/rows,x=(i+mix(ax,bx,t))/cols;
     if(linked)c.lineTo(w*X(x,y),y*h*.204);else c.moveTo(w*X(x,y),y*h*.204);
     linked=!linked
    }
   }
   c.lineWidth=(k%4===0?1.13:.65);c.stroke()
  }
 }
 function drawSamples(c){
  const cols=Math.round(w/(w<620?7:10)),rows=Math.max(8,Math.round(h/33));
  c.fillStyle=gradient(c,w);
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const x=i/cols,y=j/rows,z=clamp((height(x,y)+.13)/.65);
   c.globalAlpha=.23+.75*z;
   c.beginPath();c.arc(w*X(x,y),(1.8+y*(h*.204-3.6)),.57+1.47*z,0,2*PI);c.fill();
  }
 }
 let split=false,amount=0,origin=0,clicked=0,frame=0,visible=true;
 let ax=.685,ay=.449,tx=ax,ty=ay,following=false;
 let entered,manual=false,manualAt=0;
 const journey=scrollPrint({X,Z,paper});
 // The camera is scroll-driven. At rest visitors can still open or fold the print.
 let scrollP=journey.position();
 function sync(force=false){
  const p=journey.position();
  if(!force&&scrollP===p)return;
  scrollP=p;
  journey.paint(p,ax,ay,force);
  render(performance.now())
 }
 function setLabel(){
  const name=split?'Combine layers':'Separate layers';
  $('#layers span').textContent=name;plate.setAttribute('aria-label',name);plate.setAttribute('aria-pressed',split)
 }
 function refresh(){
  w=plate.clientWidth;h=plate.clientHeight;if(!w||!h)return;
  ratio=Math.max(1,Math.min(window.devicePixelRatio||1,2,3400/w));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  surface=raster(w,h,c=>drawField(c,w,h));
  shallow=raster(w,h*.415,c=>drawField(c,w,h,.415));
  contours=raster(w,h*.204,drawContours);
  samples=raster(w,h*.204,drawSamples);
  entered??=performance.now();
  sync(true)
 }
 function render(now){
  cancelAnimationFrame(frame);
  if(!surface||!visible||document.hidden||scrollP>.52)return;
  const t=reduced.matches?1:clamp((now-clicked)/1350);
  const baseSplit=interval(.012,.329,scrollP);
  const drift=interval(.001,.115,Math.abs(manualAt-scrollP));
  if(drift===1)manual=false;
  amount=manual?mix(mix(origin,+split,ease(t)),baseSplit,drift):baseSplit;
  if(!manual&&split!==(amount>.5)){split=amount>.5;setLabel()}
  const open=reduced.matches||arrived?1:1-(1-clamp((now-entered)/1650+scrollP*5))**3;
  const s=amount, lift=.64+.36*open;
  const top=mix(.5*(1-lift),.025,s),scale=mix(lift,.415,s);
  const middle=mix(.55,.481,s),base=mix(.55,.766,s);
  const band=mix(.12,.204,s);
  const time=(now-entered)/1000;
  if(!following&&!reduced.matches){
   const hold=interval(.03,.32,scrollP);
   tx=mix(.65+.102*sin(time*.26+.4),.687,hold);ty=mix(.449+.055*sin(time*.34),.44,hold)
  }
  const speed=reduced.matches?1:.12;
  ax=mix(ax,tx,speed);ay=mix(ay,ty,speed);
  ctx.clearRect(0,0,w,h);
  const alpha=ease(clamp((s-.23)/.66));
  if(alpha>0){
   ctx.globalAlpha=ease(clamp((s-.49)/.50));
   ctx.drawImage(samples,0,h*base,w,h*band);
   ctx.globalAlpha=alpha;
   ctx.drawImage(contours,0,h*middle,w,h*band)
  }
  const swap=ease(clamp((s-.4)/.42));
  ctx.globalAlpha=1-swap;
  if(swap<1)ctx.drawImage(surface,0,h*top,w,h*scale);
  ctx.globalAlpha=swap;
  if(swap>0)ctx.drawImage(shallow,0,h*top,w,h*scale);
  ctx.globalAlpha=1;
  const u=(ax+.065-(ay-.5)*.12)/1.13;
  const dotY=h*(top+scale*Z(u,ay));
  const drawDot=y=>{
   ctx.fillStyle=copper;ctx.strokeStyle=paper;ctx.lineWidth=1.5;
   ctx.beginPath();ctx.arc(ax*w,y,w<650?4.4:5.1,0,2*PI);ctx.fill();ctx.stroke()
  };
  ctx.lineJoin='round';
  const trace=()=>{ctx.lineWidth=3.4;ctx.strokeStyle=paper;ctx.stroke();ctx.lineWidth=1.45;ctx.strokeStyle=copper;ctx.stroke()};
  ctx.save();
  if(open<1){
   const reach=w*(1-(1-open)**1.55);
   ctx.beginPath();ctx.rect(0,0,reach,h);ctx.clip();
  }
  ctx.beginPath();
  for(let i=0;i<=450;i++)ctx.lineTo(w*X(i/450,ay),h*(top+scale*Z(i/450,ay)));
  trace();ctx.restore();
  if(alpha>0){
   ctx.globalAlpha=alpha;
   const y1=h*(middle+ay*band),y2=h*(base+ay*band);
   ctx.beginPath();ctx.moveTo(0,y1);ctx.lineTo(w,y1);ctx.moveTo(0,y2);ctx.lineTo(w,y2);trace();
   ctx.setLineDash([3,4]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(w*ax,dotY);ctx.lineTo(w*ax,y2);ctx.stroke();ctx.setLineDash([]);
   drawDot(y1);drawDot(y2);
   ctx.globalAlpha=ease(clamp((s-.74)/.26));
   ctx.font='12px "Space Grotesk", sans-serif';ctx.textAlign='left';
   for(const [label,y] of [['Surface',.043],['Contours',middle-.027],['Samples',base-.026]]){
    ctx.fillStyle=navy;ctx.fillText(label,w*.047,h*y)
   }
  }
  ctx.globalAlpha=ease(clamp((open-.77)/.23));drawDot(dotY);
  if(!reduced.matches&&(scrollP<.38||(manual&&t<1)))frame=requestAnimationFrame(render)
 }
 function toggle(){
  manualAt=scrollP;manual=true;origin=amount;split=!split;clicked=performance.now();setLabel();render(clicked)
 }
 plate.onclick=toggle;$('#layers').onclick=toggle;
 plate.onpointermove=e=>{
  if(e.pointerType==='touch')return;
  const r=plate.getBoundingClientRect();following=true;
  tx=.03+.94*clamp((e.clientX-r.left)/w);ty=.16+.68*clamp((e.clientY-r.top)/h);
  if(reduced.matches)render(performance.now())
 };
 plate.onpointerleave=()=>{following=false};
 plate.addEventListener('touchmove',e=>{
  const touch=e.touches[0],r=plate.getBoundingClientRect();if(!touch)return;
  tx=.03+.94*clamp((touch.clientX-r.left)/w);ty=.16+.68*clamp((touch.clientY-r.top)/h);
  following=true;if(reduced.matches)render(performance.now())
 },{passive:true});
 plate.ontouchend=()=>{following=false};
 new ResizeObserver(()=>{if(w!==plate.clientWidth || h!==plate.clientHeight)refresh()}).observe(plate);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;render(performance.now())}).observe(plate);
 document.addEventListener('visibilitychange',()=>render(performance.now()));
 journey.allow.addEventListener('change',()=>{manual=false;journey.setup();sync(true)});
 reduced.addEventListener('change',()=>render(performance.now()));
 window.addEventListener('scroll',()=>sync(),{passive:true});
 window.addEventListener('resize',()=>sync(true));
 document.fonts.ready.then(()=>sync(true));refresh()
}
