"use strict";
const YT=window.ytgame,cv=document.getElementById('c'),g=cv.getContext('2d');
const H=700,R=22,rnd=(a,b)=>a+Math.random()*(b-a);
let W=400,S=1,dpr=1,ox=0,FW=400;
function rs(){dpr=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;S=innerHeight/H;FW=innerWidth/S;W=FW;ox=0}
addEventListener('resize',()=>{rs();if(p&&p.x)p.x=PX()});rs();
const SKINS=[['#ff5d8f',0],['#ffb703',10],['#2ec4b6',25],['#9b5de5',50],['#273043',80]];
const PAL=['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#4dabf7','#9775fa','#f783ac'];
let st='menu',best=0,skin=0,score=0,combo=0,speed=190,sc=0,t=0,shake=0,over=0,pc=0,paused=false,fr=0,newBest=false;
let plats=[],stars=[],parts=[],texts=[],p={},clouds=[];
for(let i=0;i<7;i++)clouds.push({x:rnd(0,1400),y:rnd(40,300),s:rnd(.6,1.3)});
// ---------- audio ----------
let AC=null,audioOn=true;
try{if(YT){audioOn=YT.system.isAudioEnabled();YT.system.onAudioEnabledChange(v=>audioOn=v);YT.system.onPause(()=>paused=true);YT.system.onResume(()=>{paused=false;last=performance.now()})}}catch(e){}
function snd(f,d,type,v,to){if(!audioOn)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();const o=AC.createOscillator(),a=AC.createGain(),n=AC.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);a.gain.setValueAtTime(v||.15,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a);a.connect(AC.destination);o.start();o.stop(n+d)}catch(e){}}
// ---------- save ----------
function save(){const d=JSON.stringify({best,skin});try{YT?YT.game.saveData(d):localStorage.setItem('sh',d)}catch(e){}}
function load(){return new Promise(r=>{try{if(YT)YT.game.loadData().then(r,()=>r(''));else r(localStorage.getItem('sh')||'')}catch(e){r('')}}).then(s=>{try{const d=JSON.parse(s||'{}');best=d.best|0;skin=d.skin|0;if(SKINS[skin][1]>best)skin=0}catch(e){}})}
// ---------- world ----------
let pi=0;
function addPlat(){const l=plats[plats.length-1],w=Math.max(80,rnd(120,190)-score*.8),gap=rnd(70,100+speed*.25);
let y=Math.max(330,Math.min(620,l.y+rnd(-90,120)));const x=l.x+l.w+gap;
plats.push({x,y,w,c:PAL[pi++%PAL.length],hit:0});
if(Math.random()<.6)stars.push({x:l.x+l.w+gap/2,y:Math.min(l.y,y)-rnd(70,120),a:rnd(0,6)})}
const PX=()=>Math.max(90,Math.min(W*.25,300));
function reset(){plats=[{x:-40,y:460,w:Math.max(360,PX()+260),c:PAL[0],hit:1}];stars=[];parts=[];texts=[];pi=1;score=0;combo=0;speed=190;newBest=false;
p={x:PX(),y:460-R,vy:0,j:0,on:plats[0],sq:0};while(plats[plats.length-1].x<W+400)addPlat()}
function burst(x,y,c,n,sp){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(40,sp||200);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.4,.8),m:.8,c,s:rnd(2,5)})}}
function txt(s,x,y,c){texts.push({s,x,y,c,l:1})}
function jump(){if(p.j>=2)return;p.vy=p.j?-570:-650;p.j++;p.on=null;p.sq=-.7;snd(p.j==1?420:620,.15,'square',.07,p.j==1?800:1100);burst(p.x,p.y+R,'#fff',p.j==1?6:10,120)}
function land(pl){p.y=pl.y-R;p.vy=0;p.j=0;p.on=pl;p.sq=.6;
if(!pl.hit){pl.hit=1;const dx=Math.abs(p.x-(pl.x+pl.w/2));let pts=1;
if(dx<pl.w*.22){combo++;pts=1+Math.min(combo,5);txt('PERFECT'+(combo>1?' x'+combo:''),p.x,p.y-50,'#fff176');burst(p.x,pl.y,'#fff176',16,260);snd(500+combo*60,.22,'triangle',.18,900+combo*80)}
else{combo=0;snd(260,.1,'sine',.15,180)}
score+=pts}else snd(220,.08,'sine',.1)}
function die(){st='over';over=0;shake=14;snd(300,.5,'sawtooth',.14,60);burst(p.x,Math.min(p.y,H),SKINS[skin][0],30,320);
if(score>best){best=score;newBest=true;save()}
try{YT&&YT.engagement.sendScore({value:score})}catch(e){}}
function start(){reset();st='play';jump();p.j=1;p.vy=-650}
// ---------- input ----------
let userPaused=false;
function press(x){if(!AC&&audioOn)snd(1,.01,'sine',.001);
if(userPaused){userPaused=false;return}
if(st==='play'&&arguments.length>1&&x<64&&arguments[1]<64){userPaused=true;return}
if(st==='menu'){if(Math.abs(x-W/2)<70&&Math.abs(arguments[1]-300)<70&&arguments.length>1){let n=skin;do{n=(n+1)%SKINS.length}while(SKINS[n][1]>best);skin=n;save();snd(700,.1,'triangle',.12);return}start()}
else if(st==='play')jump();else if(st==='over'&&over>.5){reset();st='menu'}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();press(e.clientX/S-ox,e.clientY/S)});
addEventListener('keydown',e=>{if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat&&st==='play')userPaused=!userPaused;
if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(!e.repeat)press(0)}});
['pointerup','touchend','click','keydown'].forEach(ev=>addEventListener(ev,()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume()}catch(e){}},{passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&st==='play')userPaused=true;paused=document.hidden;last=performance.now()});
// ---------- update ----------
const MEL=[523,659,784,659,587,740,880,740,523,659,784,1047,988,784,659,587];let mt=0,ms=0;
function music(dt){if(st==='over'||!AC||AC.state!=='running')return;mt+=dt;if(mt<.21)return;mt=0;const f=MEL[ms++%16];snd(f,.25,'triangle',.035);if(ms%4==1)snd(f/4,.4,'sine',.06)}
function update(dt){t+=dt;music(dt);shake=Math.max(0,shake-dt*40);p.sq*=Math.pow(.0005,dt);over+=dt;
for(const c of clouds){c.x-=(8+(st==='play'?speed*.05:0))*dt*c.s;if(c.x<-120)c.x=W+120}
for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=500*dt;q.l-=dt}parts=parts.filter(q=>q.l>0);
for(const x of texts){x.y-=40*dt;x.l-=dt*1.1}texts=texts.filter(x=>x.l>0);
if(st==='menu'){p.y=p.on.y-R-Math.abs(Math.sin(t*3))*14;return}
if(st==='over')return;
speed=Math.min(330,190+score*2.2);const d=speed*dt;sc+=d;
for(const l of plats)l.x-=d;for(const s of stars)s.x-=d;
while(plats[plats.length-1].x<W+400)addPlat();
plats=plats.filter(l=>l.x+l.w>-60);stars=stars.filter(s=>s.x>-40);
const pb=p.y+R;p.vy+=1800*dt;p.y+=p.vy*dt;
if(p.on){if(p.x>p.on.x+p.on.w+6||p.x<p.on.x-6){p.on=null;if(!p.j)p.j=1}else{p.y=p.on.y-R;p.vy=0}}
else if(p.vy>=0){for(const l of plats)if(p.x+8>l.x&&p.x-8<l.x+l.w&&pb<=l.y+12&&p.y+R>=l.y){land(l);break}}
for(let i=stars.length-1;i>=0;i--){const s=stars[i];if(Math.hypot(s.x-p.x,s.y-p.y)<R+16){stars.splice(i,1);score++;txt('+1',s.x,s.y,'#ffe066');burst(s.x,s.y,'#ffe066',12,220);snd(900,.18,'triangle',.14,1500)}}
if(Math.random()<.5)parts.push({x:p.x-R*.6,y:p.y+rnd(-8,10),vx:-60,vy:rnd(-20,20),l:.3,m:.3,c:SKINS[skin][0],s:3});
if(p.y>H+60)die()}
// ---------- draw ----------
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
function tx(s,x,y,sz,c,al){g.font='900 '+sz+'px system-ui,-apple-system,Segoe UI,Roboto,sans-serif';g.textAlign=al||'center';g.lineJoin='round';g.lineWidth=sz*.18;g.strokeStyle='rgba(30,50,110,.85)';g.strokeText(s,x,y);g.fillStyle=c||'#fff';g.fillText(s,x,y)}
function hill(k,col){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20)g.lineTo(x,H-140-k*70+Math.sin((x+sc*(.1+k*.12))/(110+k*50))*28);g.lineTo(W+20,H);g.fill()}
function cloud(c){g.fillStyle='rgba(255,255,255,.85)';g.beginPath();for(const[a,b,r]of[[0,0,30],[30,-12,38],[66,0,28],[32,8,30]])g.arc(c.x+a*c.s,c.y+b*c.s,r*c.s,0,6.28);g.fill()}
function drawPlayer(x,y,sk,sq,vy){g.save();g.translate(x,y+R);g.scale(1+sq*.3,1-sq*.3);g.translate(0,-R);g.rotate(Math.max(-.3,Math.min(.4,vy/2500)));
const gr=g.createRadialGradient(-7,-9,3,0,0,R+4);gr.addColorStop(0,'#fff8');gr.addColorStop(.25,SKINS[sk][0]);gr.addColorStop(1,SKINS[sk][0]);
g.fillStyle='rgba(0,0,0,.15)';g.beginPath();g.ellipse(2,4,R,R,0,0,6.28);g.fill();
g.fillStyle=SKINS[sk][0];g.beginPath();g.arc(0,0,R,0,6.28);g.fill();g.fillStyle=gr;g.globalAlpha=.55;g.fill();g.globalAlpha=1;
g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(0,0,R,0,6.28);g.stroke();
g.fillStyle='#fff';g.beginPath();g.arc(-6,-4,6.5,0,6.28);g.arc(8,-4,6.5,0,6.28);g.fill();
g.fillStyle='#1b1f3b';const ly=Math.max(-2,Math.min(2,vy/300));g.beginPath();g.arc(-4,-4+ly,3.4,0,6.28);g.arc(10,-4+ly,3.4,0,6.28);g.fill();
g.fillStyle='rgba(255,120,150,.55)';g.beginPath();g.arc(-13,5,4,0,6.28);g.arc(16,5,4,0,6.28);g.fill();
g.strokeStyle='#1b1f3b';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.arc(2,5,5,.15,Math.PI-.15);g.stroke();g.restore()}
function draw(){
g.setTransform(dpr*S,0,0,dpr*S,0,0);
if(ox>0){const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#1c7fe0');bg.addColorStop(1,'#7fd6c2');g.fillStyle=bg;g.fillRect(0,0,FW,H);g.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<5;i++){g.beginPath();g.arc((i*337+t*6)%(FW+200)-100,100+i*120,40+i*8,0,6.28);g.fill()}}
g.save();g.translate(ox,0);g.beginPath();g.rect(0,0,W,H);g.clip();
if(shake>0)g.translate(rnd(-shake,shake)*.5,rnd(-shake,shake)*.5);
const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#2aa8ff');sky.addColorStop(.6,'#8fe3ff');sky.addColorStop(1,'#ffe9a8');g.fillStyle=sky;g.fillRect(-20,-20,W+40,H+40);
g.fillStyle='#fff3b0';g.beginPath();g.arc(W*.8,110,46,0,6.28);g.fill();g.fillStyle='rgba(255,243,176,.35)';g.beginPath();g.arc(W*.8,110,70,0,6.28);g.fill();
clouds.forEach(cloud);hill(1,'#9be37a');hill(0,'#5fd068');
for(const l of plats){const x=l.x,y=l.y;g.fillStyle='rgba(0,0,0,.12)';rr(x+4,y+8,l.w,46,14);g.fill();
g.fillStyle=l.c;rr(x,y,l.w,46,14);g.fill();g.fillStyle='rgba(0,0,0,.15)';rr(x,y+30,l.w,16,[0,0,14,14]);g.fill();
g.fillStyle='#7be26b';rr(x-3,y-5,l.w+6,14,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';rr(x+8,y-2,l.w-16,3,2);g.fill();
g.fillStyle='rgba(255,255,255,.3)';for(let k=14;k<l.w-10;k+=26){g.beginPath();g.arc(x+k,y+26,3,0,6.28);g.fill()}}
for(const s of stars){const b=Math.sin(t*4+s.a)*4;g.save();g.translate(s.x,s.y+b);g.rotate(Math.sin(t*2+s.a)*.2);g.fillStyle='#ffd43b';g.strokeStyle='#e8890c';g.lineWidth=3;g.lineJoin='round';g.beginPath();for(let i=0;i<10;i++){const r=i%2?7:16,a=-1.57+i*.628;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke();g.restore()}
for(const q of parts){g.globalAlpha=Math.max(0,q.l/q.m);g.fillStyle=q.c;g.beginPath();g.arc(q.x,q.y,q.s,0,6.28);g.fill()}g.globalAlpha=1;
if(st!=='over'||over<.05)drawPlayer(p.x,p.y,skin,p.sq,p.vy);
for(const x of texts){g.globalAlpha=Math.max(0,x.l);tx(x.s,x.x,x.y,24,x.c)}g.globalAlpha=1;
if(st==='play'){tx(score,W/2,90,64);if(combo>1)tx('COMBO x'+combo,W/2,128,22,'#fff176');
if(score<2&&t<1e9){tx('TAP AGAIN IN AIR TO DOUBLE HOP',W/2,H-30,15,'#fff')}}
if(st==='menu'){const b=Math.sin(t*2)*6;tx('SKY',W/2,150+b,76,'#ffe066');tx('HOPPER',W/2,222+b,66,'#fff');
drawPlayer(W/2,300+Math.sin(t*3)*6,skin,Math.sin(t*3)*.15,0);
let nx=SKINS.find(s=>s[1]>best);tx(nx?'Next skin at score '+nx[1]:'All skins unlocked!',W/2,370,15,'#fff');
if(SKINS.filter(s=>s[1]<=best).length>1)tx('tap hopper to change skin',W/2,392,13,'#fff');
g.globalAlpha=.6+.4*Math.sin(t*5);tx('TAP TO PLAY',W/2,H-150,34,'#fff');g.globalAlpha=1;
if(best)tx('BEST '+best,W/2,H-105,22,'#ffe066')}
if(st==='over'){g.fillStyle='rgba(20,30,80,.45)';g.fillRect(-20,-20,W+40,H+40);const k=Math.min(1,over*4),y=H/2-20;g.save();g.translate(W/2,y);g.scale(k,k);
g.fillStyle='#fff';rr(-140,-150,280,300,28);g.fill();g.fillStyle='#ff6b6b';rr(-140,-150,280,62,[28,28,0,0]);g.fill();
g.restore();if(k>=1){tx('GAME OVER',W/2,y-100,34,'#fff');const lb=(s,yy)=>{g.font='800 17px system-ui,-apple-system,Segoe UI,Roboto,sans-serif';g.textAlign='center';g.fillStyle='#6b7390';g.fillText(s,W/2,yy)};
lb('SCORE',y-58);tx(score,W/2,y+16,68,'#ffb703');lb('BEST '+best,y+54);if(newBest)tx('NEW BEST!',W/2,y+92,26,'#ff5d8f');
if(over>.5){g.globalAlpha=.6+.4*Math.sin(t*6);tx('TAP TO CONTINUE',W/2,y+132,19,'#fff');g.globalAlpha=1}}}
if(st==='play'){g.fillStyle='rgba(20,30,80,.45)';if(userPaused){g.fillRect(-20,-20,W+40,H+40);tx('PAUSED',W/2,H/2,48,'#fff');tx('TAP TO RESUME',W/2,H/2+40,19,'#fff')}
else{rr(14,14,44,44,12);g.fill();g.fillStyle='#fff';g.fillRect(27,26,6,20);g.fillRect(39,26,6,20)}}
g.restore();if(ox>1){g.fillStyle='#fff';g.fillRect(ox-3,0,3,H);g.fillRect(ox+W,0,3,H)}
}
let last=performance.now();
function loop(n){requestAnimationFrame(loop);const dt=Math.min((n-last)/1000,1/30);last=n;if(!paused&&!userPaused)update(dt);draw();
if(!fr){fr=1;try{YT&&YT.game.firstFrameReady()}catch(e){}}}
reset();requestAnimationFrame(loop);
load().then(()=>{try{YT&&YT.game.gameReady()}catch(e){}});
