// The portfolio miniature and the gallery use identical coordinates and sections.
function recipeRidge({paper, navy, teal}){
 const {sin,cos,exp,PI}=Math;
 const bell=(u,v)=>exp(-u*u-v*v);
 function height(x,y){
  let u=x+.046*sin(5.4*y+2.8*x)+.019*sin(11*y-9*x);
  let v=y+.082*sin(9*x+1.8*y);
  return .485*bell((u-.29)/.114,(v-.381)/.296)
    +.25*bell((u-.47)/.106,(v-.39)/.293)
    +.398*bell((u-.67)/.13,(v-.573)/.32)
    +.188*bell((u-.796)/.077,(v-.453)/.19)
    +.15*bell((u-.083)/.156,(v-.59)/.206)
    -.099*bell((u-.49)/.139,(v-.769)/.193)
    +.063*sin(15*u+4*v+.54)*cos(4*v-1.2)
    +.019*sin(32*x+2*y)*sin(8.3*y+2.1*x);
 }
 // Oblique projection. Each slice follows constant y in the original domain.
 const X=(x,y)=>x*1.13-.065+(y-.5)*.12;
 const Z=(x,y)=>.106+.907*(.325+.543*y-height(x,y));
 function gradient(c,w){
  const g=c.createLinearGradient(0,0,w,0);
  g.addColorStop(0,teal);g.addColorStop(.22,navy);g.addColorStop(.54,teal);g.addColorStop(.73,navy);g.addColorStop(1,teal);
  return g
 }
 function drawField(c,w,h,shrink=1){
  const depth=h*shrink;
  const rows=Math.round(Math.min(155,Math.max(33,depth/(shrink<1?3.3:3.8)))), n=Math.max(320,Math.ceil(w/2.6));
  const line=gradient(c,w);
  c.lineJoin='round';
  for(let j=0;j<=rows;j++){
   const y=j/rows;
   const profile=new Path2D();
   for(let i=0;i<=n;i++){
    const x=i/n;
    profile.lineTo(X(x,y)*w,Z(x,y)*depth)
   }
   const veil=new Path2D(profile);veil.lineTo(1.2*w,h*1.15);veil.lineTo(-.2*w,h*1.15);
   c.fillStyle=paper;c.globalAlpha=.86;c.fill(veil);
   c.globalAlpha=(.35+.65*sin(PI*y*.99))*(.78+.22*cos(y*16));
   c.strokeStyle=line;c.lineWidth=.82+.27*sin(PI*y);c.stroke(profile)
  }
 }
 return {height,X,Z,gradient,drawField}
}
