// Projection and geometry for the interactive studies.
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const green='#0e7490', ink='#0d1b2a', rust='#b45309', blue='#1f3552', faint='#718193';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rnd=x=>Math.round(x*100)/100;
const pt=(x,y)=>rnd(x)+','+rnd(y);
const path=(points,col=ink,w=1,extra='')=>'<path d="M'+points+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" '+extra+'/>';
const seg=(a,b,c,d,col,w,dash='')=>path(pt(a,b)+'L'+pt(c,d),col,w,dash?'stroke-dasharray="'+dash+'"':'');
const circle=(x,y,r,c,stroke='none',sw=1)=>'<circle cx="'+rnd(x)+'" cy="'+rnd(y)+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const rect=(x,y,w,h,fill='none',stroke='none',sw=1)=>'<rect x="'+rnd(x)+'" y="'+rnd(y)+'" width="'+rnd(w)+'" height="'+rnd(h)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const textAt=(x,y,t,size=16,c=ink,anchor='middle',extra='')=>'<text x="'+rnd(x)+'" y="'+rnd(y)+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+anchor+'" '+extra+'>'+t+'</text>';
const poly=(pts,fill,stroke='none',width=1)=>'<polygon points="'+pts.map(a=>pt(...a)).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const ease=x=>x*x*(3-2*x), clamp=v=>Math.min(1,Math.max(0,v));
const tint=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*clamp(t))).join(',')+')';
// Every object has its own four poses, expressed in plot coordinates.
let tracks=[];
const group=(content,poses)=>{
 const id='g'+tracks.length;
 tracks.push({id,poses});return '<g id="'+id+'">'+content+'</g>'
};
const fixed=(content,o=[1,1,1,1])=>group(content,o.map(a=>[0,0,1,a]));
const pose=(item,t)=>{
 const i=Math.min(Math.floor(t),2),a=item.poses[i],b=item.poses[i+1];
 const enter=(a[3]??1)<(b[3]??1),leave=(a[3]??1)>(b[3]??1);
 // Fade annotations before moving the objects. Restore them after the new position reads clearly.
 const p=ease(clamp((t-i-.08)/.84));
 const opacity=enter?ease(clamp((t-i-.48)/.52)):leave?ease(clamp((t-i)/.39)):p;
 const at=(k,def=1)=>(a[k]??def)*(1-p)+(b[k]??def)*p;
 item.el.setAttribute('transform','translate('+rnd(at(0))+','+rnd(at(1))+') scale('+at(2)+')');
 item.el.setAttribute('opacity',(a[3]??1)*(1-opacity)+(b[3]??1)*opacity)
};
function prepareScene(id){
 tracks=[];
 const svg=$('#scene');
 svg.innerHTML=({relief:rimScene,raft:raftScene,epochs:epochScene,signal:soundScene,crossing:crossingScene,loss:lossScene})[id]();
 tracks.forEach(t=>t.el=svg.querySelector('#'+t.id));
}
const picture=(id,x,y,w,h)=>'<image href="art/'+id+'.png" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet"/>';
const caption=(x,y,t)=>textAt(x,y,t,17,green);
// The scrolling print and the player share the same 625 measured heights.
const rimProjection=(i,j)=>[162+11.3*i-6*j,88+2.5*i+4.2*j-1.47*measurements.cost[j][i]];
const rimPose=[298,96,1.06];
function rimScene(){
 const D=measurements.cost;
 const photo=picture('coffee',0,0,372,248)+rect(166,110,26,26,'none','white',3)+rect(169,113,20,20,'none',ink,1);
 const patches='<svg width="180" height="180" viewBox="258 166 65 65" overflow="hidden"><image href="art/coffee.png" width="600" height="400" style="image-rendering:pixelated"/></svg>'+rect(33,33,114,114,'none','white',1.7)+seg(90,90,112,90,green,3)+seg(90,90,90,112,rust,3)+circle(90,90,3.4,ink,'white')+circle(112,90,5,green,'white',1.2)+circle(90,112,5,rust,'white',1.2)+textAt(126,96,'A',17,green)+textAt(90,136,'B',17,'white');
 const project=rimProjection;
 let surface='';
 for(let j=0;j<24;j++)for(let i=0;i<24;i++){
  let a=project(i,j),b=project(i+1,j),c=project(i+1,j+1),d=project(i,j+1);
  let z=(D[j][i]+D[j+1][i])/2;
  surface+=poly([a,b,c,d],tint([247,243,234],[14,116,144],z/90),'#7595a0',.47)
 }
 const points=(dir)=>Array.from({length:9},(_,i)=>project(12+(dir?i:0),12+(dir?0:i)));
 let marks='';
 for(const [dir,col] of [[true,green],[false,rust]]){
  let pts=points(dir),last=pts.at(-1);
  marks+=path(pts.map(v=>pt(...v)).join('L'),'white',6)+path(pts.map(v=>pt(...v)).join('L'),col,3.8)+circle(...last,6,col,'white',2)+textAt(last[0]+(dir?13:-12),last[1]+(dir?21:-14),dir?'A':'B',19,col,'middle','stroke="white" stroke-width="3" paint-order="stroke"')
 }
 marks+=circle(...project(12,12),4,ink,'white',1.5);
 const key=textAt(526,334,'A   Along   '+D[12][20].toFixed(2),16,green)+textAt(698,334,'B   Across   '+D[20][12].toFixed(2),16,rust);
 const displaced=(x,y,dx,dy,label,col)=>'<svg x="'+x+'" y="'+y+'" width="132" height="132" viewBox="'+(270+dx)+' '+(178+dy)+' 41 41" overflow="hidden"><image href="art/coffee.png" width="600" height="400" style="image-rendering:pixelated"/></svg>'+textAt(x+66,y+162,label,16,col);
 return group('<g data-layer="image">'+photo+'</g>',[[24,69,.86],[26,118,.64],[36,65,.60],[32,41,.65]])+
 fixed(path('190,164L374,96 M190,186L374,256','white',2.6)+path('190,164L374,96 M190,186L374,256',ink,1,'stroke-dasharray="4 4"'),[1,0,0,0])+group('<g data-layer="crop">'+patches+'</g>',[[374,96,.89],[341,124,.78],[343,110,.94],[71,230,.68]])+
 group('<g data-layer="cost">'+surface+'</g>',[[568,120,.46,0],[521,151,.59,1],[541,143,.55,.82],rimPose])+
 group('<g data-layer="paths">'+marks+'</g>',[[568,120,.46,0],[521,151,.59,0],[541,143,.55,1],rimPose])+
 fixed(displaced(586,31,8,0,'A   Along the rim',green)+displaced(586,203,0,8,'B   Across it',rust),[1,0,0,0])+
 fixed(caption(145,318,'Photograph')+caption(411,318,'41 × 41 window')+caption(651,318,'Shift costs'),[0,1,0,0])+
 fixed(caption(147,310,'One origin')+caption(424,310,'8 px each')+caption(654,310,'625 shifts')+seg(271,162,331,162,green,1.2)+seg(529,162,553,162,green,1.2),[0,0,1,0])+
 fixed('<g data-layer="guides">'+seg(140,129,72,230,faint,1,'3 4')+seg(158,129,193,230,faint,1,'3 4')+'</g>',[0,0,0,1])+
 fixed(textAt(536,23,'Mean absolute RGB difference',17)+key,[0,0,0,1]);
}
function boat(t){
 let a=68+40*t,b=68-8*t;
 return rect(0,0,192,128,'#5190a2')+repeat(27,i=>path('0,'+(19+i*4)+'q20 -4 48 0t48 0t48 0t48 0',i%2?'#75aab0':'#367986',.75))+
 poly([[0,0],[192,0],[192,19],[130,12],[99,20],[45,6],[0,23]],'#2e5051')+
 poly([[a-27,b+12],[a+24,b+12],[a+12,b+20],[a-19,b+20]],'#2d2c2a')+
 seg(a-3,b+12,a-3,b-32,ink,1.8)+poly([[a,b-30],[a+19,b+8],[a,b+8]],'#f66639')+
 poly([[a-6,b-26],[a-22,b+8],[a-6,b+8]],'#fff8e2')
}
function raftScene(){
 const query=boat(0)+circle(68,68,5,ink,'white',2)+textAt(96,149,'Fixed query',13);
 const target=boat(1)+circle(108,60,5,ink,'white',2)+textAt(96,149,'Target',13);
 function matrix(k){
  const data=measurements.response[k];
  return data.map((row,j)=>row.map((v,i)=>rect(i*8*k,j*8*k,8*k,8*k,tint([247,243,234],[14,108,135],(v+.08)/1.16),'#fdfcf5',.35)).join('')).join('')+
   rect(0,0,192,128,'none',green,.65)+rect(96,32,32,32,'none',rust,2.4)+textAt(96,149,k===1?'Target scores':k+' × '+k+' means',14);
 }
 let rays=repeat(7,i=>seg(184,174,445+(i%3)*114,99+Math.floor(i/3)*73,ink,1.12));
 const tile=measurements.response[1].slice(4,8).map(r=>r.slice(12,16));
 const inset=tile.map((r,j)=>r.map((v,i)=>rect(i*45,j*45,45,45,tint([247,243,234],[14,108,135],v),'white',1)+textAt(i*45+22.5,j*45+27,v.toFixed(2),12,v>.48?'white':ink)).join('')).join('')+rect(0,0,180,180,'none',rust,2);
 return group(query,[[79,69,1.55],[27,89,1.16],[31,120,.96],[30,46,.84]])+
 group(target,[[432,69,1.55],[298,89,1.16],[36,112,.96,0],[30,206,.84]])+
 fixed(rays+circle(184,174,7,ink,'white',2),[1,0,0,0])+
 group(matrix(1),[[500,81,1.32,0],[567,89,1.16],[290,105,1.12],[224,110,.93]])+
 group(matrix(2),[[611,100,.6,0],[582,91,.9,0],[297,107,1.1,0],[427,110,.93]])+
 group(matrix(4),[[611,100,.6,0],[582,91,.9,0],[620,122,.8,0],[630,110,.93]])+
 group(inset,[[550,110,.3,0],[682,122,.2,0],[584,82,1],[719,139,.16,0]])+
 fixed(seg(431,141,584,82,rust,1,'4 4')+seg(431,177,584,262,rust,1,'4 4')+textAt(672,295,'Mean  '+measurements.response[4][1][3].toFixed(6),17,green),[0,0,1,0])+
 fixed(caption(506,56,'Same query, wider target blocks')+seg(191,113,224,140,green,1)+seg(191,260,224,217,green,1),[0,0,0,1])
}

function epochScene(){
 const {epochs,runs}=measurements.recall, colors=[green,rust,blue];
 const x=i=>14+(epochs[i]-2)*4.1, y=r=>126-(r-50)*3.42;
 const chosen=r=>r.validation.indexOf(Math.max(...r.validation));
 const pairs=r=>[r.test[chosen(r)],Math.max(...r.test)];
 function chart(which){
  let axes=textAt(116,-16,which==='test'?'Test recall (%)':'Validation recall (%)',15)+seg(14,4,14,126,faint)+seg(14,126,211,126,faint);
  for(let v of [50,65,80])axes+=textAt(8,y(v)+4,v,11,ink,'end')+seg(14,y(v),211,y(v),'#d6dfda',.8,'3 3');
  for(let i of [0,4,7,9,11])axes+=textAt(x(i),143,epochs[i],11);
  return axes+textAt(112,162,'Epoch',12)+runs.map((r,j)=>path(r[which].map((v,i)=>pt(x(i),y(v))).join('L'),colors[j],1.8)+r[which].map((v,i)=>circle(x(i),y(v),2.1,colors[j])).join('')).join('');
 }
 const marks=(which)=>runs.map((r,j)=>{
  let i=chosen(r),v=r[which][i];
  return seg(x(i),y(v),x(i),126,colors[j],1,'3 3')+circle(x(i),y(v),4.8,colors[j],'white',1.1)+
   (which==='test'?circle(x(r.test.indexOf(pairs(r)[1])),y(pairs(r)[1]),4.2,'white',colors[j],2):'')
 }).join('');
 let ranking=seg(66,134,255,134,faint)+textAt(159,-16,'Test recall (%)',15)+[74,76,78,80,82].map(v=>textAt(66+(v-74)*23.6,152,v,11)).join('');
 let spans='';
 runs.forEach((r,j)=>{const [a,b]=pairs(r).map(n=>66+(n-74)*23.6),v=j*42+28;
   spans+=seg(a,v,b,v,colors[j],2.2);
   ranking+=textAt(55,v+4,r.model,12,ink,'end')+circle(a,v,5,colors[j])+circle(b,v,4.5,'white',colors[j],2)+textAt(a,v-12,pairs(r)[0],12)+textAt(b,v-12,pairs(r)[1],12)
 });
 const va=[[71,89,1.4],[42,98,1.17],[37,95,1],[22,117,.97]],te=[[455,89,1.4],[476,98,1.17],[300,95,1],[270,117,.97]],pa=[[453,90,.97,0],[475,99,.96,0],[552,95,.92],[543,116,.96]];
 let keys=runs.map((r,j)=>seg(228+j*136,31,251+j*136,31,colors[j],2.8)+textAt(260+j*136,36,r.model,15,ink,'start')).join('');
 const appear=(poses,alpha)=>poses.map((p,i)=>[...p,alpha[i]]);
 return fixed(keys)+group(chart('validation'),va)+group(chart('test'),te)+
 group(marks('validation'),appear(va,[0,1,1,1]))+group(marks('test'),appear(te,[0,1,1,1]))+
 fixed(textAt(383,164,'Freeze',16,green)+path('337,182 H426 m-9,-5 l9,5 -9,5',green,1.6)+textAt(383,212,'per model',14,ink),[0,1,0,0])+
 group(spans,pa.map((a,i)=>i===2?[...a.slice(0,3),0]:a))+group(ranking,pa)+
 fixed(circle(231,327,5,ink)+textAt(245,332,'Frozen checkpoint',15,ink,'start')+circle(447,327,4.5,'white',ink,2)+textAt(462,332,'Retrospective best',15,ink,'start'),[0,0,1,1])
}
function soundScene(){
 const data=measurements.signals;
 const px=t=>5+10*t, py=f=>139-1.88*(f-5);
 function field(row){
  const d=data[row];
  // The grayscale raster is computed from the original intensity samples.
  const c=document.createElement('canvas');c.width=25;c.height=d.intensity.length;
  const ctx=c.getContext('2d');
  d.intensity.forEach((r,j)=>r.forEach((v,i)=>{ctx.fillStyle=tint([255,255,255],[36,40,40],v/1.5);ctx.fillRect(i,c.height-1-j,1,1)}));
  return '<image href="'+c.toDataURL()+'" width="250" height="132.54" y="6.93" preserveAspectRatio="none"/>'+rect(0,6.93,250,132.54,'none',ink,1)+
   [75,155].map(x=>seg(x,7,x,139,ink,.85,'4 4')).join('')+textAt(115,23,'Inaudible',11)+[0,7,16,24].map(t=>textAt(px(t),157,t,12)).join('')+
   [20,40,60].map(t=>textAt(-6,py(t)+4,t,12,ink,'end')).join('');
 }
 const trace=d=>path(d.estimate_hz.P.map((v,i)=>pt(px(i),py(v))).join('L'),'white',5)+path(d.estimate_hz.P.map((v,i)=>pt(px(i),py(v))).join('L'),blue,2.45);
 const marks=d=>Object.entries(d.target_hz).map(([t,v])=>circle(px(+t),py(v),5,'none','white',4)+circle(px(+t),py(v),5,'none',ink,1.9)).join('')+
  poly([[165,py(d.estimate_hz.P[16])-5],[170,py(d.estimate_hz.P[16])],[165,py(d.estimate_hz.P[16])+5],[160,py(d.estimate_hz.P[16])]],blue,'white')+circle(245,py(d.estimate_hz.P[24]),3.8,blue,'white');
 const offset=d=>[16,24].map(t=>seg(px(t),py(d.target_hz[t]),px(t),py(d.estimate_hz.P[t]),'white',5)+seg(px(t),py(d.target_hz[t]),px(t),py(d.estimate_hz.P[t]),rust,3.25)).join('');
 let plates='';
 data.forEach((d,i)=>{
  const start=[68+i*383,75,1.23],end=[68+i*383,75,1.23];
  const mid=[80,11+i*182,.97],right=[464,10+i*182,.97];
  const detail=seg(165,py(d.target_hz[16]),165,py(d.estimate_hz.P[16]),rust,3.25)+circle(165,py(d.target_hz[16]),5,'white',ink,1.9)+circle(165,py(d.estimate_hz.P[16]),4.5,blue,'white')+textAt(143,py(d.target_hz[16])+4,'Verified',14,ink,'end')+textAt(143,py(d.estimate_hz.P[16])+5,'System P',14,blue,'end');
  plates+=group(field(i),[start,mid,mid,end])+group(trace(d),[start,right,mid,end])+
   group(detail,[[...start,0],[...right,0],right,[...end,0]])+group(offset(d),[[...start,0],[...right,0],[...right,0],end])+
   group(marks(d),[start,right,mid,end])+
   group(textAt(125,-8,d.record,16),[start,[...mid,0],[...mid,0],end]);
 });
 return plates+fixed(textAt(410,300,'Frame',14)+textAt(10,177,'Hz',14,ink,'start'),[1,0,0,1])+
 fixed(seg(211,337,242,337,blue,2.7)+textAt(251,342,'System P',16,ink,'start')+circle(373,337,5,'none',ink,1.8)+textAt(387,342,'Verified tone',16,ink,'start'),[1,0,0,1])+
 fixed(seg(540,329,540,345,rust,3.4)+textAt(551,342,'Offset',16,rust,'start'),[0,0,0,1])+
 fixed(textAt(381,99,'Vessel',15)+textAt(381,275,'Fan',15),[0,1,1,0])+
 fixed(textAt(588,182,'Same time, different estimates',15,green),[0,1,0,0])+
 fixed(textAt(588,182,'Compare the gap at frame 16',15,green)+textAt(643,104,'−8.41 Hz',16,rust,'start')+textAt(643,260,'+13.59 Hz',16,rust,'start'),[0,0,1,0])
}

// Synthetic inputs shared with the full studies. Positions at one-second intervals, then temperatures by minute.
const spotX=[
 [[-2,-1,0,1,2],[-2,-1.8,-1.2,0,2]],
 [[-2,-1,0,1,2],[-2,-1,0,1,2]],
 [[-2,-1,0,1,2],[-2,0,1.2,1.8,2]]
];
const temperature=[
 [20,20,20,20,20,20,20,20,22,26,30,34,38,42,42,42,41,39,37,34,31,28,25,22,20],
 [20.0,20.0,20.0,20.0,20.0,20.0,20.0,20.0,20.0,20.0,22.0,26.0,30.0,34.0,38.0,42.0,42.0,42.0,41.0,39.0,37.0,34.0,31.0,28.0,25.0],
 [20.0,20.0,20.0,20.0,20.0,20.0,20.0,20.0,22.0,26.0,30.0,31.2431902,31.5674439,31.8916976,31.8916976,31.8916976,31.8106342,31.6485073,31.4863805,31.2431902,31.0,28.0,25.0,22.0,20.0],
 [24.613025,24.613025,24.613025,24.613025,24.613025,24.613025,24.613025,24.613025,26.613025,30.613025,34.613025,38.613025,42.613025,46.613025,46.613025,46.613025,45.613025,43.613025,41.613025,38.613025,35.613025,32.613025,29.613025,26.613025,24.613025]
];

// One path geometry, three clocks. Move the markers in the same coordinates as the paths.
function crossingScene(){
 const colors=[rust,green],slope=[-.5,.5],unit=44;
 const pathPair=repeat(2,k=>{
  const m=slope[k],c=colors[k];
  const x0=unit*spotX[0][k][0],end=2*unit;
  return seg(-3*unit,-3*unit*m,x0,x0*m,c,5)+seg(x0,x0*m,end,end*m,c,2.6)+
   poly([[end,end*m],[end-13,(end-13)*m-5],[end-13,(end-13)*m+5]],c)+
   circle(x0,x0*m,5,'white',c,2.6);
 });
 let paths='',spots='';
 spotX.forEach((pair,i)=>{
  const center=160+270*i;
  const front=[452,184,1.72,i===1?1:0],later=[center,184,1];
  paths+=group(pathPair,[front,later,later,later]);
  pair.forEach((samples,k)=>{
   const marker=([x,y,s,o],t)=>{
    const dx=unit*s*samples[t];
    return [x+dx,y+slope[k]*dx,s,o];
   };
   spots+=group(circle(0,0,k?7:12,colors[k],'white',1.8),
    [marker(front,0),marker(later,0),marker(later,1),marker(later,2)]);
  });
 });
 const clock=repeat(3,i=>fixed(textAt(410,338,'t = '+i+' s',25),[0,0,1,2].map(t=>Number(t===i))));
 return paths+spots+clock
}

function lossScene(){
 const w=216,h=204,x=t=>t*w/24,y=v=>(48-v)*h/30;
 const trace=(values,c,width,extra='')=>path(values.map((v,t)=>pt(x(t),y(v))).join('L'),c,width,extra);
 const frame=rect(0,0,w,h,'none',blue,1.2)+
  [0,12,24].map(t=>seg(x(t),h,x(t),h+5)+textAt(x(t),h+26,t,20)).join('')+
  [20,30,40].map(v=>seg(-5,y(v),0,y(v))+textAt(-10,y(v)+6,v,20,ink,'end')).join('');
 const target=temperature[0],dashed=trace(target,ink,2.2,'stroke-dasharray="6 4"');
 const intro=[291,64,1.1],opacity=[.85,.62,1];
 let axes='',lines='',guides='';
 temperature.slice(1).forEach((values,i)=>{
  const dest=[50+i*268,72,1],start=[...intro,+(i===1)];
  axes+=group(frame,[start,dest,dest,dest]);
  lines+=group(trace(values,green,3,'stroke-linejoin="round"'),[[...intro,opacity[i]],dest,dest,dest]);
  guides+=group(dashed,[[...intro,0],[...dest,0],dest,dest]);
  const gaps=[[10,12,14],[13,15],[4,13,22]][i].map(t=>seg(x(t),y(target[t]),x(t),y(values[t]),rust,2.4)).join('');
  guides+=group(gaps,[[...intro,0],[...dest,0],[...dest,0],dest]);
 });
 return axes+lines+guides+fixed(textAt(410,352,'Time (min)',22))+
  fixed(textAt(246,65,'°C',20),[1,0,0,0])+fixed(textAt(21,65,'°C',20),[0,1,1,1])+
  fixed(seg(237,29,273,29,green,3)+textAt(283,36,'Reading',22,ink,'start')+
   seg(419,29,455,29,ink,2.2,'6 4')+textAt(465,36,'Reference',22,ink,'start'),[0,0,1,1])
}
