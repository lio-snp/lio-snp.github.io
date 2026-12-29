'use strict';
const symbols={
 down:'M12 2v20m-7-7 7 7 7-7',
 external:'M5 19 19 5 M6 5h13v13',downright:'M5 5l14 14M5 19h14V5',right:'M3 12h18m-7-7 7 7-7 7',up:'M12 21V3m-7 7 7-7 7 7',
 play:'M6 3.8v16.4L20 12Z',pause:'M6 4h3v16H6zM15 4h3v16h-3z',
 replay:'M4 9a9 9 0 1 1 1 9M4 3v6h6',stack:'M2 7l10-5 10 5-10 5Z M2 12l10 5 10-5M2 17l10 5 10-5',
 expand:'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',close:'M5 5l14 14M5 19 19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',move:'M2 12h20M12 2v20M9 5l3-3 3 3m4 4 3 3-3 3m-4 4-3 3-3-3m-4-4-3-3 3-3',menu:'M3 7h18M3 17h18'
};
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['pause','play'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[key]+'"/></svg>';
const affectsMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
$$('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const closeMenu=()=>{$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded','false')};
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$$('nav a,.brand').forEach(a=>a.onclick=closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const notebook=$('#notebook');
$('#byline').onclick=()=>{notebook.showModal();notebook.scrollTop=0};
$('#shutNote').onclick=()=>notebook.close();
notebook.onclick=e=>{if(e.target===notebook||e.target.closest('[data-card]'))notebook.close()};
$('#seeCup').onclick=()=>{notebook.close();visitLab('relief')};
const activateNav=()=>{
 let id=['journal','atlas','lab'].find(n=>$('#'+n).getBoundingClientRect().top<=window.innerHeight*.32)||'overview';
 $('header').classList.toggle('inside',window.scrollY>$('.intro').offsetHeight+40);
 $$('nav a').forEach(a=>{const on=a.hash==='#'+id;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
};
window.addEventListener('scroll',activateNav,{passive:true});
const stages=['Study','Separate','Transfer','Recompose'];
const cite=key=>'<a href="'+citations[key][1]+'" target="_blank" rel="noopener">'+citations[key][0]+' ↗</a>';
const relatedBtn=id=>'<button data-card="'+id+'">'+item(id).name+'</button>';
let sceneID='relief',progress=0,playing=false,raf,stage=-1;
const playIcon=()=>{let label=playing?'Pause':progress>=3?'Replay':'Play';$('#play').innerHTML=icon(playing?'pause':progress>=3?'replay':'play');$('#play').setAttribute('aria-label',label);$('#play').title=label};
function update(t){
 progress=Math.max(0,Math.min(t,3));
 tracks.forEach(o=>pose(o,progress));
 const ix=Math.round(progress),time=$('#time');
 time.value=Math.round(progress*100);time.style.setProperty('--p',progress/3*100+'%');
 time.setAttribute('aria-valuetext',stages[ix]);
 if(stage!==ix){
  stage=ix;
  $$('#stages button').forEach((b,i)=>{if(i===ix)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  $('#explanation').textContent=labs[sceneID].steps[ix];
  $$('#links button').forEach((b,i)=>b.classList.toggle('borrowed',sceneID==='signal'&&(ix===i+1||ix===3)));
  if(!affectsMotion.matches)$('#explanation').animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'});
  $('#scene').setAttribute('aria-label',item(sceneID).title+' '+labs[sceneID].steps[ix])
 }
}
function pause(){cancelAnimationFrame(raf);playing=false;playIcon()}
function play(){
 if(playing)return pause();
 if(progress>=2.999)update(0);
 const phase=Math.floor(progress);
 const elapsed=phase*4.3+(progress>phase?2.15*(1+progress-phase):0);
 playing=true;playIcon();
 let from=performance.now();
 const next=now=>{
  if(!playing)return;
  const n=elapsed+Math.max(0,now-from)/1000;
  const k=Math.floor(n/4.3),delta=clamp(((n%4.3)-2.15)/2.15);
  update(k+delta);
  if(progress>=3){pause();return}
  raf=requestAnimationFrame(next)
 };
 raf=requestAnimationFrame(next)
}
function jump(t){
 pause();
 let a=progress;
 const from=performance.now(),length=affectsMotion.matches?0:Math.abs(t-a)*560;
 const next=now=>{
  const x=length?clamp((now-from)/length):1;update(a+(t-a)*x);
  if(x<1)raf=requestAnimationFrame(next);else playIcon()
 };
 next(from);
}
function choose(id,auto=false){
 pause();stage=-1;sceneID=id;prepareScene(id);
 const lab=labs[id],c=item(id);
 $$('#cases button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
 $('#question').textContent=c.title;
 $('#links').innerHTML=lab.refs.map((key,i)=>'<button data-card="'+key+'" title="'+item(key).name+'"><img alt="" src="art/'+key+'.png"><span>'+lab.links[i]+'</span></button>').join('');
 $('#refTitle').textContent=id==='signal'||id==='relief'?'Studies Dot used':'Related studies';
 if(auto&&!affectsMotion.matches)$('#scene').animate([{opacity:.2},{opacity:1}],{duration:480});
 update(0);playIcon();
 if(auto&&!affectsMotion.matches)play();
}
function address(id){history.replaceState(null,'','#lab-'+id)}
function visitLab(id,auto=true){
 if($('#detail').open)$('#detail').close();
 choose(id,auto);address(id);$('#lab').scrollIntoView({block:'start',behavior:'instant'})
}
$('#cases').innerHTML=Object.keys(labs).map(id=>'<button data-id="'+id+'">'+labs[id].tab+'</button>').join('');
$$('#cases button').forEach(b=>b.onclick=()=>{choose(b.dataset.id,true);address(b.dataset.id)});
$('#stages').innerHTML=stages.map(l=>'<button>'+l+'</button>').join('');
$$('#stages button').forEach((b,i)=>b.onclick=()=>jump(i));
$('#play').onclick=play;
$('#restart').onclick=()=>{pause();update(0);playIcon()};
$('#time').oninput=e=>{pause();update(+e.target.value/100);playIcon()};
$('#proof').onclick=$('#full').onclick=()=>openStudy(sceneID);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&playing)pause()}).observe($('#lab'));
$('#entries').innerHTML=journal.map(([id,title,copy])=>'<button class="entry" data-card="'+id+'"><div class="ej"><b>'+title+'</b><p>'+copy+'</p></div><img src="art/'+id+'.png" alt=""><span class="endmark">'+icon('right')+'</span></button>').join('');
// The atlas repositions the same nodes, keeping search and keyboard focus intact.
let mode='role', zoom=1,lastWidth=0, pinned=false;
const board=$('#board'),map=$('#map');
function mountStudies(studies){
 const thumbnails=studies.map(c=>'<button class="thumbnail" id="node-'+c.id+'" data-card="'+c.id+'" title="'+c.title+'" aria-label="'+c.name+'. '+c.title+'"><img decoding="async" draggable="false" src="art/'+c.id+'.png" alt=""><span>'+c.name+'</span></button>').join('');
 $('#thumbs').insertAdjacentHTML('beforeend',thumbnails);
 for(const c of studies){
  const b=$('#node-'+c.id);
  b.onmouseenter=b.onfocus=()=>highlight(c);
  b.onmouseleave=b.onblur=()=>highlight(null);
 }
}
mountStudies(catalog);
function highlight(c){
 const edges=$('#edges');edges.innerHTML='';
 $$('.thumbnail').forEach(n=>n.classList.remove('dim','linked','origin'));
 if(!c||pinned)return;
 const selected=$('#node-'+c.id);
 const list=c.related.map(id=>$('#node-'+id)).filter(n=>!n.hidden);
 if(!list.length)return;
 selected.classList.add('origin');
 const box=map.getBoundingClientRect(),pointEl=n=>{const r=n.getBoundingClientRect();return [r.left-box.left+r.width/2,r.top-box.top+r.height/2,r.width/2,r.height/2]};
 const [x,y,w,h]=pointEl(selected);
 for(let n of list){
  const [u,v]=pointEl(n),dx=u-x,dy=v-y;
  const alpha=Math.max(Math.abs(dx)/w,Math.abs(dy)/h);
  if(alpha<=2)continue;
  let a=x+dx/alpha,b=y+dy/alpha,d=u-dx/alpha,e=v-dy/alpha,route;
  const gap=board.clientWidth<600?8:14;
  if(Math.abs(dy)<1 && Math.abs(dx)>w*3){
   a=x+Math.sign(dx)*w*.35;d=u;b=e=y+h;
   route=pt(a,b)+'v'+gap+'H'+rnd(d)+'V'+rnd(e);
  }else if(Math.abs(dx)<1 && Math.abs(dy)>h*3.7){
   a=d=x+w;b=y;e=v;
   route=pt(a,b)+'h'+gap+'V'+rnd(e)+'H'+rnd(d);
  }else route=pt(a,b)+'L'+pt(d,e);
  edges.innerHTML+=path(route,green,1.5,'stroke-dasharray="4 3" stroke-linejoin="round"')+circle(a,b,3,green)+circle(d,e,3,green);
 }
 for(let n of $$('.thumbnail')){
  if(n===selected||list.includes(n))n.classList.add('linked');else n.classList.add('dim')
 }
}
function arrange(reset=true){
 highlight(null);
 const width=board.clientWidth; lastWidth=width;
 const query=$('#search').value.trim().toLowerCase().split(/\s+/);
 const slots=new Map();
 const set=c=>mode==='time'?fortnight(c.date):mode==='logic'?logicNames[c.logic]:roleNames[c.role];
 const all=mode==='time'?[...new Set(catalog.map(set))].sort().reverse():mode==='logic'?logicNames:roleNames;
 all.forEach(k=>slots.set(k,[]));
 let found=0;
 for(let c of catalog){
  const haystack=[c.name,c.date,displayDate(c.date),c.title,c.reading,c.limit,roleNames[c.role],logicNames[c.logic],c.ref?citations[c.ref][0]:''].join(' ').toLowerCase();
  const show=query.every(v=>haystack.includes(v));
  $('#node-'+c.id).hidden=!show;
  if(show){slots.get(set(c)).push(c);found++}
 }
 $('#empty').hidden=found!==0;
 $('#count').textContent=(found===catalog.length?'':found+' of ')+catalog.length+' studies';
 $('#fit').textContent=Math.round(zoom*100)+'%';
 $('#minus').disabled=zoom<=.75;$('#plus').disabled=zoom>=2;
 const cols=width<560?2:width<890?3:width<1050||mode==='role'?4:5;
 const gap=width<600?16:28,pad=width<600?4:6;
 const cell=Math.max(110,(width-pad*2-(cols-1)*gap)/cols*zoom),ht=Math.round(cell*.60+28);
 const mw=Math.max(width,cols*cell+(cols-1)*gap+pad*2);
 let y=12,lines='',order=0;
 for(let [label,arr] of slots){
  if(!arr.length)continue;
  lines+='<div style="left:'+pad+'px;top:'+(y+5)+'px">'+(mode==='time'?selectionLabel(label):label)+'</div>';y+=44;
  arr.forEach((c,i)=>{
   const x=pad+i%cols*(cell+gap),pos=y+Math.floor(i/cols)*(ht+gap);
   const n=$('#node-'+c.id);
   n.style.transform='translate('+rnd(x)+'px,'+rnd(pos)+'px)';n.style.width=cell+'px';n.style.height=ht+'px';n.dataset.order=order++;
  });
  y+=Math.ceil(arr.length/cols)*(ht+gap)+12;
 }
 $('#labels').innerHTML=lines;map.style.width=mw+'px';map.style.height=(found?y:164)+'px';
 board.style.height=Math.min(found?y+2:166,Math.max(455,Math.min(760,window.innerHeight*.77)))+'px';
 $('#edges').setAttribute('width',mw);$('#edges').setAttribute('height',y);
 if(reset){board.scrollTop=0;board.scrollLeft=0}
}
function changeScale(to){
 const x=(board.scrollLeft+board.clientWidth/2)/map.offsetWidth,y=(board.scrollTop+board.clientHeight/2)/map.offsetHeight;
 zoom=Math.max(.75,Math.min(2,to));arrange(false);
 board.scrollLeft=x*map.offsetWidth-board.clientWidth/2;board.scrollTop=y*map.offsetHeight-board.clientHeight/2;
}
$$('.groups button').forEach(b=>b.onclick=()=>{
 mode=b.dataset.mode;
 $$('.groups button').forEach(bt=>bt.setAttribute('aria-pressed',bt===b));
 arrange()
});
$('#plus').onclick=()=>changeScale(zoom+.25);$('#minus').onclick=()=>changeScale(zoom-.25);
$('#fit').onclick=()=>{zoom=1;arrange()};
$('#search').oninput=()=>arrange();
$('#clear').onclick=()=>{$('#search').value='';arrange();$('#search').focus()};
let startPan=null,ignoreClick=false;
board.onpointerdown=e=>{
 if(e.pointerType==='touch'||e.button!==0)return;
 ignoreClick=false;startPan={x:e.clientX,y:e.clientY,left:board.scrollLeft,top:board.scrollTop};
};
board.onpointermove=e=>{
 if(!startPan)return;
 const dx=e.clientX-startPan.x,dy=e.clientY-startPan.y;
 if(!pinned&&Math.hypot(dx,dy)>5){
  board.setPointerCapture(e.pointerId);pinned=true;ignoreClick=true;board.classList.add('panning');highlight(null);
 }
 if(pinned){board.scrollTop=startPan.top-dy;board.scrollLeft=startPan.left-dx}
};
function stopPan(){pinned=false;startPan=null;board.classList.remove('panning');setTimeout(()=>ignoreClick=false,0)}
window.addEventListener('pointerup',stopPan);window.addEventListener('pointercancel',stopPan);
board.onkeydown=e=>{if(e.key==='+'||e.key==='=')changeScale(zoom+.25);if(e.key==='-')changeScale(zoom-.25)};
new ResizeObserver(()=>{if(board.clientWidth!==lastWidth)arrange()}).observe(board);
function openStudy(id){
 const c=item(id),dialog=$('#detail');
 if(location.hash.startsWith('#atlas'))history.replaceState(null,'','#atlas-'+id);
 pause();highlight(null);
 $('#detailRole').textContent=roleNames[c.role]+'   /   '+logicNames[c.logic];
 $('#detailTitle').textContent=c.title;
 const view=i=>{
  const file='art/'+c.id+(i?'-off':'')+'.png';
  $('#art').src=file;$('#art').alt=c.name+(c.versions?' · '+c.versions[i]:'')+'. '+c.reading;
  $('#enlarge').href=file;
  $$('#views button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 };
 $('#views').innerHTML=c.versions?c.versions.map(t=>'<button>'+t+'</button>').join(''):'';
 $$('#views button').forEach((b,j)=>b.onclick=()=>view(j));view(0);
 $('#artCredit').textContent=(['photo','relief','analysis'].includes(id)?'Photo by Rachel Michetti · CC0':'Constructed example')+'   /   '+displayDate(c.date);
 $('#details').innerHTML='<div><h4>How to read it</h4><p>'+c.reading+'</p>'+(labs[id]?'<p class="source">'+labs[id].note+'</p>':'')+(c.ref?cite(c.ref):'')+'</div><div><h4>What to carry forward</h4><p>'+c.limit+'</p></div>';
 $('#related').innerHTML='<span class="small">Related studies</span>'+c.related.map(relatedBtn).join('')+(labs[id]?'<button class="strong" id="replay">Replay in lab '+icon('right')+'</button>':'');
 if(labs[id])$('#replay').onclick=()=>visitLab(id);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('#close').focus({preventScroll:true})
}
document.onclick=e=>{const b=e.target.closest('[data-card]');if(b&&!ignoreClick)openStudy(b.dataset.card)};
// Only an explicit dismissal clears a study link. A queued close after Replay
// may arrive after the reader has already followed another link.
function clearStudyLink(){
 if(location.hash.startsWith('#atlas-'))history.replaceState(null,'','#atlas')
}
function dismissStudy(){clearStudyLink();$('#detail').close()}
$('#close').onclick=dismissStudy;
$('#detail').onclick=e=>{if(e.target===$('#detail'))dismissStudy()};
$('#detail').addEventListener('cancel',clearStudyLink);
// A shared Atlas link opens the full drawing, even when it belongs to a later selection.
function linkedStudy(){
 if(!location.hash.startsWith('#atlas-'))return;
 const id=location.hash.slice(7);
 if(item(id)){
  $('#atlas').scrollIntoView({behavior:'instant'});
  openStudy(id)
 }
}
window.addEventListener('hashchange',()=>{
 if(location.hash.startsWith('#atlas-'))return linkedStudy();
 if($('#detail').open)$('#detail').close();
 const id=location.hash.slice(5);
 if(location.hash.startsWith('#lab-')&&Object.hasOwn(labs,id)){
  choose(id);$('#lab').scrollIntoView({block:'start'})
 }
});
const landing=prepareLanding();
const initial=location.hash.startsWith('#lab-')?location.hash.slice(5):'';
choose(Object.hasOwn(labs,initial)?initial:'relief');arrange();activateNav();cover();
if(Object.hasOwn(labs,initial))$('#lab').scrollIntoView({behavior:'instant'});
else linkedStudy();

// Loading the optional supplement never delays the opening animation.
fetch('selections.json').then(response=>{
 if(!response.ok)throw new Error('Atlas supplement unavailable');
 return response.json();
}).then(rows=>{
 validateSelections(rows);
 if(!rows.length)return;
 rows.sort((a,b)=>b.date.localeCompare(a.date));
 catalog.unshift(...rows);
 mountStudies(rows);
 const latest=catalog.reduce((max,c)=>c.date>max?c.date:max,'');
 $('.edition').textContent='Selected studies through '+displayDate(latest);
 arrange(false);
 if(!$('#detail').open)linkedStudy();
}).catch(error=>console.warn('Showing the opening collection.',error));
