// Original pixel landscape. Cache terrain and vegetation, animate only the sky and water.
const worlds = [
 ['Anh đào','#8760d5','#ffd0dc','#bdb2fa','#ffe5e3','#ffbc92','#c69ed5','#997abb','#665692','#493d78','#352b59','#ffc4df','#ed88b2','#bc639c','#904582','#fd9a88'],
 ['Rừng thông','#157c70','#a8e7be','#8cd5e2','#fff5ce','#ffdf93','#a5cdb3','#67afa6','#418a87','#24616c','#153e4b','#dcf288','#9ad075','#58a676','#397d73','#f69a65'],
 ['Mùa thu','#ba582b','#ffb478','#ffbc92','#fff1c8','#ffbf73','#e6ac88','#c4837b','#935569','#643958','#462c46','#ffda6a','#ff9f49','#e96841','#b94746','#ffbe67'],
 ['Đại dương','#236cc0','#87ccff','#8dc6fc','#e2f8ff','#ffd9c7','#a3c4ea','#79a4da','#557ab6','#33558a','#213361','#b1f1f5','#78d4ed','#4b94cd','#386db9','#71dcde'],
 ['Tử đằng','#8544b2','#e5a8ff','#bd9bef','#ffe5fe','#ffc8b3','#be99dc','#9e78c8','#7b5aa5','#503d78','#302551','#f2c4ff','#cd91fc','#9a6edb','#7549b2','#fa91c5']
]
const scene = (() => {
 const canvas=document.querySelector('#sky canvas'), ctx=canvas.getContext('2d')
 let c,W,H=190,night,p,moving,seed,trees,hills,frame,phase=0,last=0,sunX,houseX,mobile
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const {sin,cos,round,abs,floor,sqrt}=Math
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
 function oval(x,y,w,h,col){
  for(let i=-h;i<=h;i++){
   const a=round(w*sqrt(1-i*i/h/h))
   box(x-a,y+i,2*a+1,1,col)
  }
 }
 function line(x,y,u,v,col,size=1){
  let n=Math.max(abs(x-u),abs(y-v),1)
  for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,size,size,col)
 }
 function layer(paint){
  const s=document.createElement('canvas');s.width=W;s.height=H;c=s.getContext('2d');paint();return s
 }
 function pine(x,y,h,col){
  box(x,y-h,1,h,col)
  for(let i=2;i<h;i++){
   let w=floor(i*.22*(1-(i%6)/12)+rnd()*1.7)
   box(x-w,y-h+i,2*w+1,1,col)
  }
 }
 function terrain(){
  for(let j=0;j<3;j++){
   let walk=0
   for(let x=0;x<W;x++){
    const t=x/W
    walk=walk*.95+rnd()*1.8-.9
    let y=101+j*7-abs(t-.59)*39+sin(t*23+j*2)*5+sin(x*.125+j)*2+walk
    if(j===0)y-=Math.max(0,24-abs(x-W*.49)*.53)+Math.max(0,30-abs(x-W*.79)*.41)
    box(x,y,1,120-y,p[6+j])
    if(j===0&&y<79&&rnd()>.35)box(x,y,1,rnd()*5,night?'#dec5ff33':'#fff2ea88')
    if(j>0&&rnd()<.24)pine(x,y+2,round(rnd()*6+j*3),p[6+j])
   }
  }
  box(0,119,W,72,p[7])
  for(let y=119;y<H;y++){
   c.globalAlpha=Math.max(.05,.84-(y-119)/50)
   box(0,y,W,1,p[5])
   c.globalAlpha=.34
   for(let i=0;i<16;i++)box(rnd()*W,y,rnd()*26,1,p[rnd()<.5?6:8])
  }
  c.globalAlpha=1
 }
 function cabin(x,y){
  const ink=p[10],trim=p[9],roof=p[15],gold='#ffda89',light='#fff7c4'
  box(x+27,y-40,6,17,ink);box(x+26,y-41,8,3,trim)
  box(x-13,y-20,52,21,ink)
  for(let i=0;i<6;i++)box(x-12,y-18+3*i,49,2,trim)
  for(let i=0;i<21;i++){
   box(x-i,y-39+i,25+2*i,1,ink)
   box(x+i,y-39+i,23,1,roof)
   box(x-i+2,y-38+i,2*i,1,trim)
  }
  for(let i=0;i<8;i++)line(x+2+i*3,y-38,x+20+i*3,y-20,ink+'48')
  for(let i=0;i<4;i++)box(x+4+i*5,y-36+i*5,23,1,trim)
  line(x-20,y-19,x,y-41,ink,3);line(x,y-41,x+18,y-19,ink,3)
  line(x-20,y-20,x,y-42,roof,2);line(x,y-42,x+18,y-20,roof,2)
  box(x+19,y-20,23,3,ink)
  box(x-14,y-18,2,18,ink);box(x+14,y-18,2,18,ink)
  function windowAt(a,b,w,h){
   box(a-1,b-1,w+2,h+2,ink);box(a,b,w,h,gold);box(a,b,w,2,light)
   box(a+floor(w/2),b,1,h,trim);box(a,b+floor(h/2),w,1,trim)
   if(night){c.globalAlpha=.13;oval(a+w/2,b+h/2,w+3,h+2,gold);c.globalAlpha=1}
  }
  windowAt(x-3,y-29,6,6);windowAt(x-10,y-14,7,8);windowAt(x+21,y-13,11,7)
  box(x+2,y-15,9,15,ink);box(x+3,y-14,7,14,roof);box(x+4,y-13,5,6,gold);box(x+8,y-5,1,1,light)
  box(x-17,y,58,3,ink);box(x-19,y+3,36,2,trim)
 }
 function foliage(x,y,r){
  for(let i=0;i<70;i++){
   const a=rnd()*6.28,l=sqrt(rnd()),u=x+cos(a)*r*l,v=y+sin(a)*r*.64*l
   const s=round(2+rnd()*r*.28)
   oval(u,v,s,s,p[14]);oval(u,v-2,s,s-1,p[v>y+3?13:12])
   for(let j=0;j<5;j++)box(u+rnd()*s*2-s,v-s+rnd()*4,2+rnd()*2,2,p[rnd()<.55?11:12])
  }
 }
 function forest(){
  for(let x=0;x<W;x++){
   const t=x/W
   const y=137-29*Math.pow(abs(t-.54)*2,1.4)+3*sin(t*18)+sin(x*.18)+rnd()*2
   box(x,y,1,H-y,p[9])
   if((t<.24||t>.86)&&rnd()<.17)pine(x,y+3,round(10+rnd()*28),p[9])
  }
  const x=houseX
  for(let i=0;i<16;i++)pine(x+round(rnd()*56)-8,120,round(25+rnd()*38),p[9])
  box(x-22,117,70,16,p[9]);cabin(x,116)
  for(let i=0;i<14;i++){
   let a=x-53+i*5,b=125-i*.33
   box(a,b-6,2,9,p[10]);box(a,b-4,5,1,p[10])
  }
  for(let a=0;a<W;a++){
   let y=145-abs(a/W-.5)*47+3*sin(a*.06)+rnd()*4
   box(a,y,1,H-y,p[10])
   if(rnd()<.26)box(a,y-2,2,2,p[11])
  }
  for(const side of [0,1]){
   c.save()
   if(side){c.translate(W,0);c.scale(-1,1)}
   const r=mobile?12:round(Math.min(W*.047,33))
   line(-3,135,r*.65,68,p[10],6);line(5,99,r*1.6,78,p[10],4)
   line(5,106,r*1.95,95,p[10],3)
   foliage(0,68,r+5);foliage(r*1.1,74,r);foliage(r*1.8,82,round(.64*r))
   foliage(r*.42,91,round(.93*r))
   foliage(4,119,r);foliage(r*1.4,128,round(r*.8))
   c.restore()
  }
 }
 function cloud(x,y,s){
  const col=night?'#f3caff':'#fffcf1'
  c.globalAlpha=night?.11:.55
  for(let i=0;i<7;i++){
   const h=round(s*(.4+.6*sin(i*.93)**2))
   oval(x+i*s,y-h,round(s*1.6),h,col)
  }
  box(x-3*s,y,12*s,2,col);box(x+3*s,y+4,7*s,1,col);c.globalAlpha=1
 }
 function draw(t){
  seed=2419;c=ctx
  const g=c.createLinearGradient(0,0,0,121)
  g.addColorStop(0,p[3]);g.addColorStop(.62,p[4]);g.addColorStop(1,p[5])
  c.fillStyle=g;c.fillRect(0,0,W,H)
  for(let i=0;i<95;i++){
   const x=rnd()*W,y=rnd()*90,k=sin(i*7+t*2)
   c.globalAlpha=.5+.45*k
   box(x,y,1,1,'#fff')
   if(k>.68&&i%5===0){box(x-1,y,3,1,'#fff');box(x,y-2,1,5,'#fff')}
  }
  c.globalAlpha=1
  const sy=(mobile?52:70)+sin(t*.27)*1.8,r=mobile?12:18
  for(let i=4;i>0;i--){c.globalAlpha=.09;oval(sunX,sy,r+i*5,r+i*5,'#fff4c5')}
  c.globalAlpha=1;oval(sunX,sy,r,r,'#fff8ce')
  if(night){oval(sunX-6,sy-6,3,2,'#f4dfb9');oval(sunX+6,sy+5,4,3,'#f4dfb9')}
  for(let i=0;i<10;i++)cloud((i*113+t*(1+i%3*.45))%(W+150)-80,25+i*37%65,3+i%6)
  if(night){
   const step=t%9
   if(step<1.5){
    const x=W*.81-step*94,y=13+step*34
    for(let i=0;i<32;i++){
     c.globalAlpha=(1-i/32)*sin(step*2.09)
     box(x+i,y-i*.36,1,1,'#fff7df')
    }
    c.globalAlpha=1
   }
  }else{
   for(let i=0;i<3;i++){
    const x=(t*4+W*.48+i*12)%(W+58)-12,y=56+sin(t*.72+i)*3-i*4
    const flap=sin(t*4+i)*2
    line(x,y,x-3,y-1+flap,p[9])
    line(x,y,x+3,y-1+flap,p[9])
   }
  }
  c.drawImage(hills,0,0)
  for(let i=0;i<55;i++){
   const y=rnd()*24; c.globalAlpha=.3+.25*sin(i+t*3)
   box(sunX+(rnd()-.5)*(y+30)+sin(t+i)*3,119+y,2+rnd()*9,1,'#fffac2')
  }
  c.globalAlpha=1;c.drawImage(trees,0,0)
  for(let i=0;i<9;i++){
   let a=(i/9+t*.14)%1
   c.globalAlpha=.6*(1-a);oval(houseX+30+a*16+sin(a*9+t)*3,74-32*a,round(1+a*4),round(1+a*3),'#fffaef')
  }
  for(let i=0;i<52;i++){
   const x=(rnd()*W+t*(3+i%5))%W,y=(rnd()*165+t*(2+i%3))%165
   c.globalAlpha=.5+.45*cos(i*12+t*2.1)
   const u=x+sin(t+i)*4
   if(night){oval(u,y,2,2,'#ffed9c44');box(u,y,1,1,'#fff9a8')}
   else {box(u,y,2,1,p[12]);box(u+1,y+sin(t*2+i),1,1,p[11])}
  }
  c.globalAlpha=1
 }

 function loop(now){
  if(now-last>=50){phase+=Math.min(100,now-last)/1000;draw(phase);last=now}
  frame=requestAnimationFrame(loop)
 }
 return (world,dark,motion)=>{
  cancelAnimationFrame(frame)
  night=dark;moving=motion;p=[...world]
  if(night){
   p[3]='#131535';p[4]='#373365';p[5]=world[8]
   for(let i=6;i<=15;i++){
    const opacity=i<9?.54:i<11?.74:.52
    p[i]='#'+[0,1,2].map((j)=>round(parseInt(world[i].slice(1+j*2,3+j*2),16)*(1-opacity)+[12,12,44][j]*opacity).toString(16).padStart(2,'0')).join('')
   }
  }
  const root=document.documentElement
  root.style.setProperty('--accent',p[1]);root.style.setProperty('--light',p[2])
  root.style.setProperty('--sky',p[3]);root.style.setProperty('--base',p[10])
  W=canvas.width=round(canvas.clientWidth/canvas.clientHeight*H);canvas.height=H
  mobile=W<350;sunX=W*(mobile?.75:.62);houseX=W*(mobile?.65:.78)
  seed=52;hills=layer(terrain);trees=layer(forest);draw(phase)
  if(moving)frame=requestAnimationFrame(loop)
 }
})()

