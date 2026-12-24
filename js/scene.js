/* The landing scene, drawn on one canvas:
   - a flock of gulls that writes the name (text is sampled into bird positions),
   - a line drawing of the Bosphorus,
   - a sun the visitor can drag below the horizon to bring the night.
   With prefers-reduced-motion everything is shown still, in its final position. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=s=>document.querySelector(s),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,PI=Math.PI,sin=Math.sin,cos=Math.cos,ss=(a,b,v)=>{const k=cl((v-a)/(b-a));return k*k*(3-2*k)};
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`,mc=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
/* D is the time of day: 0 noon, .5 the moment of sunset, 1 night. Sky, sea, sun, moon and stars all read it.
   Colours per stop: sky top, sky middle, horizon, deep sea */
const SKY=[[0,'#135a9c','#2f84bd','#a5d8e3','#0b3157'],[.24,'#28619f','#6f9fc4','#ffdcae','#17375f'],[.42,'#34508f','#b57a94','#ffb888','#26305c'],[.56,'#2c3676','#8a5287','#f08f7c','#221f50'],[.76,'#151d56','#3f3b7d','#8d638f','#10143f'],[1,'#0c1440','#1c2966','#4a4f96','#070c2a']].map(k=>[k[0],...k.slice(1).map(hex)]);
const pal=D=>{let i=1;while(i<SKY.length-1&&SKY[i][0]<D)i++;const a=SKY[i-1],b=SKY[i],k=cl((D-a[0])/(b[0]-a[0]));return[1,2,3,4].map(j=>mc(a[j],b[j],k))};
const cv=$('canvas'),x=cv.getContext('2d'),stage=$('.stage'),inn=$('.about'),root=document.documentElement,skyB=document.querySelectorAll('[data-sky-toggle]'),themeC=$('meta[name=theme-color]'),role=$('.role'),mean=$('.meaning'),orbB=$('#orb'),hint=$('.hint');
let W,H,R,U,HZ,nr,T=0,last=0,P=[],A,atlas,D=0,tw=null,drag=null,used=false,orb={},city,flyers=[];
const m={x:0,y:0,px:0,py:0,vx:0,vy:0,on:false},FR=14;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};

/* ================= the flock ================= */
function gull(k,s,f){k.save();k.scale(s/2,s/2*1.5);k.fillStyle='#fff';const tip=-.12-f*.5,jy=-.3-f*.1,jx=.46;
 for(const d of[-1,1]){k.beginPath();k.moveTo(0,-.05);k.quadraticCurveTo(d*jx*.55,jy-.12,d*jx,jy);k.quadraticCurveTo(d*.8,jy+.02,d*.99,tip+.06);k.quadraticCurveTo(d*.72,jy+.24,d*jx*.95,jy+.24);k.quadraticCurveTo(d*jx*.5,jy+.27,0,.2);k.closePath();k.fill()}
 k.beginPath();k.ellipse(0,.07,.1,.17,0,0,7);k.fill();k.restore()}
function sheet(s){const q=Math.ceil(s*R)+2,a=mk(q*FR,q),k=a.getContext('2d');for(let i=0;i<FR;i++){k.save();k.translate(q*(i+.5),q*.56);gull(k,s*R*.96,cos(i/FR*PI*2));k.restore()}a.q=q;return a}
function put(img,X,Y,f,rot,s){const q=img.q,c=cos(rot)*s,n=sin(rot)*s;x.setTransform(c,n,-n,c,X*R,Y*R);x.drawImage(img,((f|0)%FR+FR)%FR*q,0,q,q,-q/2,-q*.56,q,q)}
function shape(draw,N){const c=mk(W,H),k=c.getContext('2d',{willReadFrequently:true});draw(k);const d=k.getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>128)n++;
 const g=Math.max(3,Math.sqrt(n*4/N)),r=rng(5),o=[];for(let Y=g/2,j=0;Y<h;Y+=g*.8,j++)for(let X=j%2?g*.625:0;X<w;X+=g*1.25)if(d[((Y|0)*w+(X|0))*4+3]>128)o.push([X+(r()-.5)*g*.34,Y+(r()-.5)*g*.3]);
 for(let i=o.length-1;i>0;i--){const j=r()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}o.g=g;return o}

function layout(){W=stage.clientWidth;H=stage.clientHeight;/* sharp on retina, but never more than about 7 million pixels a frame */
 R=Math.max(1,Math.min(2,devicePixelRatio||1,Math.sqrt(7e6/(W*H))));nr=W<760;cv.width=W*R;cv.height=H*R;U=cl(Math.min(W/1250,H/760),.52,1.25);HZ=Math.round(H*(nr?.865:.85));
 const N=nr?1000:1750;let bottom,edge,mid;
 A=shape(k=>{k.textAlign='center';k.font='900 100px Gabarito';const w=k.measureText('Ayyıldızlı').width,b=k.measureText('Berke').width,f=Math.min(W*(nr?.92:.86)/w*100,H*.265),y=Math.max(H*(nr?.25:.285),$('.top').offsetHeight+f*.74);k.font=`900 ${f}px Gabarito`;k.fillText('Berke',W/2,y);k.fillText('Ayyıldızlı',W/2,y+f*.92);bottom=y+f*1.16;edge=W/2+b*f/200;mid=y-f*.46},N);
 role.style.top=bottom+H*.008+'px';A.bottom=bottom+H*.008+role.offsetHeight;A.top=mid-(bottom-mid)*.25;
 reshape();
 atlas=sheet(A.g*1.62);
 /* the sun's path: from beside the first name, around the surname, to below the horizon */
 const r=Math.min(23*Math.max(.8,U),(W-edge)/7.4),x0=edge+Math.min(r*4.5,(W-edge)/2),re=r*(nr?2.1:1.75);orb={r,re,p:[[x0,mid],[W*(nr?1.02:.985),mix(mid,HZ,.42)],[W*(nr?.82:.872),HZ+re*1.25]]};
 city=buildCity()}
const path=u=>{const[a,b,c]=orb.p,v=1-u;return[0,1].map(i=>v*v*a[i]+2*v*u*b[i]+u*u*c[i])};

/* second screen: the surname means "with moon and star", and the flock shows it */
let box;
/* on phones the moon takes the room between the header and the text */
function reshape(){const lead=$('.about .lead'),a=nr?$('.top').offsetHeight:58,mh=mean.offsetHeight,b=nr?inn.offsetTop+lead.offsetTop-14-(mh&&mh+8):0,room=Math.max(64,b-a);
 box=nr?{x:W*.5,y:a+room/2,s:Math.min(W*.86,H*.42,room/.62)}:{x:W*.735,y:H*.5,s:Math.min(W*.47,H*.88)};
 mean.style.transform=`translate(${box.x}px,${nr?b+8:box.y+box.s*.285+22}px) translateX(-50%)`}
/* a crescent in unit size: outer circle radius 1, cut by a circle of radius q moved d to the right.
   cdf spreads birds evenly over its area, from one horn to the other */
function crescentOf(d,q){const h=Math.acos((d*d+1-q*q)/(2*d)),n=160,th=i=>h+(2*PI-2*h)*i/n,inner=a=>d*cos(a)+Math.sqrt(Math.max(0,q*q-(d*sin(a))**2)),c=[0];for(let i=1;i<=n;i++)c.push(c[i-1]+Math.max(.004,1-inner(th(i-.5))**2));return(u,f)=>{const v=u*c[n];let a=0,b=n;while(b-a>1){const m=a+b>>1;c[m]<=v?a=m:b=m}const t=th(a+(v-c[a])/(c[b]-c[a])),ri=Math.min(1,Math.max(0,inner(t))),r=Math.sqrt(ri*ri+(1-ri*ri)*f);return[cos(t)*r,sin(t)*r]}}
const moonA=crescentOf(.32,.85);
/* a point inside a star with n points; k is how deep the notches go */
function starAt(q,f,n,k,rot){const a=q*2*PI,s=PI/n,p=Math.abs(((a/s)%2+2)%2),b=(p>1?2-p:p)*s,R0=k*sin(s)/(sin(b)+k*sin(s-b)),r=R0*Math.sqrt(f);return[cos(a+rot-PI/2)*r,sin(a+rot-PI/2)*r]}
/* birds stream inside the crescent from horn to horn, and a star circles the moon.
   o.z is the bird's size: 0 hides it */
function gather(i,o){const t=calm?0:T,s=box.s,X=box.x,Y=box.y;
  const q=i%20;if(q<14){const out=o.r>.5,u=((o.q+(out?1:-1)*t*.028)%1+1)%1,p=moonA(u,o.r),a=-.5,c=cos(a),n=sin(a);o.z=cl((Math.min(u,1-u)-.012)*26);return[X+s*.285*(p[0]*c-p[1]*n),Y+s*.285*(p[0]*n+p[1]*c)]}
  const lag=q<17?0:o.q*2*PI,w=t*.36-lag+.5,ex=cos(w)*s*.47,ey=sin(w)*s*.15,tl=-.36,cx=X+ex*cos(tl)-ey*sin(tl),cy=Y+ex*sin(tl)+ey*cos(tl),dp=.78+.3*sin(w);if(q<17){const p=starAt(o.q,o.r,5,.45,t*.5),z=s*.1*dp;o.z=dp;return[cx+p[0]*z*Math.max(.25,Math.abs(cos(t*.55))),cy+p[1]*z]}
  /* its path, hidden where it runs behind the moon */
  o.z=sin(w)<0&&Math.hypot(cx-X,cy-Y)<s*.285?0:.34+.3*dp;return[cx+(o.r-.5)*s*.008,cy+o.t*s*.012]}

function start(replay=true){layout();if(replay)T=calm?9:0;const r=rng(9),N=nr?1000:1750;
 P=Array.from({length:N},(_,i)=>{const a=A[i%A.length],o=calm||!replay?{x:a[0],y:a[1],vx:0,vy:0}:{x:-W*.1-r()*W*.55,y:H*(.75+r()*.45),vx:260,vy:-90};o.r=r();o.q=r();o.f=r()*FR;o.s=.88+r()*.3;o.t=(r()-.5)*.5;o.free=0;o.cool=0;o.k=1;/* how far down the page this bird leaves the name: the lower letters go first */o.th=.1+.36*cl((A.bottom-a[1])/(A.bottom-A.top))*.75+.09*o.r;o.w=false;o.ts=-9;return o});
 flyers=[40,32,26,22,18].map((s,i)=>({s:s*U,b:r()*6.3,ph:r()*6,gl:r()*9,z:s/60,y:.1+.22*i}))}

/* ================= the Bosphorus: solid shapes hide what is behind them ================= */
function pen(){const d=new Path2D();let n=0,c=0,a=0,b=0;const o={d,get n(){return Math.max(n,c)},m(X,Y){n=Math.max(n,c);c=0;d.moveTo(X,Y);a=X;b=Y;o.sx=X;o.sy=Y;return o},l(X,Y){c+=Math.hypot(X-a,Y-b);d.lineTo(X,Y);a=X;b=Y;return o},e(X,Y,rx,ry,p,q){const N=26;for(let i=0;i<=N;i++){const t=p+(q-p)*i/N;o.l(X+cos(t)*rx,Y+sin(t)*ry)}return o},q(cx,cy,X,Y){const A0=a,B0=b;for(let i=1;i<=12;i++){const t=i/12,v=1-t;o.l(v*v*A0+2*v*t*cx+t*t*X,v*v*B0+2*v*t*cy+t*t*Y)}return o},z(){o.l(o.sx,o.sy);d.closePath();return o}};return o}
function buildCity(){const S=U*(nr?1.16:1.12),obs=[],lit=[],tst=mk(1,1).getContext('2d'),r=rng(41);
 const add=(p,X,o={})=>{if(o.solid!==false)for(let i=lit.length-1;i>=0;i--)if(tst.isPointInPath(p.d,lit[i][0]+lit[i][2]/2,lit[i][1]+lit[i][3]/2))lit.splice(i,1);obs.push({d:p.d,n:p.n+2,t0:o.t0??.35+cl(X/W)*2.3,dur:o.dur||1.25,solid:o.solid!==false,w:o.w||1.55,a:o.a||1})};

 /* one line: houses, mosques, Galata Tower and the bridge deck without lifting the pen */
 const a=W*(nr?.67:.69),e=W*(nr?.955:.945),tH=90*S,dH=24*S,top=HZ-tH,x0=W*.606,dk=X=>HZ-dH+((X-(a+e)/2)/(e-a))**2*9*S,cy=X=>{const v=2*(X-a)/(e-a)-1;return top+(1-v*v)*(tH-dH-8*S)};
 const g=W*(nr?.475:.375),m1=W*(nr?.205:.17),k1=nr?.84:1.1,m2=W*.507,c=pen().m(-6,HZ-11*S);
 const roofs=(A0,B0,lo,hi)=>{const n=Math.max(1,Math.round((B0-A0)/(19*S))),w=(B0-A0)/n;let prev=0;if(A0>0)c.l(A0,HZ);for(let i=0;i<n;i++){let y=lo+r()*(hi-lo);if(Math.abs(y-prev)<2.5)y+=3.5;prev=y;const X=A0+i*w,Y=HZ-y*S;c.l(X,Y);if(r()<.72)c.l(X+w/2,Y-6.5*S);c.l(X+w,Y)}c.l(B0,HZ)};
 const minare=(X,t,k)=>{const w=1.75*k*S,Y=z=>HZ-z*t*S;c.l(X-w,HZ).l(X-w,Y(.6)).l(X-w*2,Y(.62)).l(X-w*2,Y(.65)).l(X-w,Y(.65)).l(X-w,Y(.84)).l(X,Y(1)).l(X+w,Y(.84)).l(X+w,Y(.65)).l(X+w*2,Y(.65)).l(X+w*2,Y(.62)).l(X+w,Y(.6)).l(X+w,HZ)};
 const cami=(X,k,four)=>{const z=v=>v*k*S;if(four)minare(X-z(55),64*k,k*.9);minare(X-z(45),82*k,k);c.l(X-z(35),HZ).l(X-z(35),HZ-z(16)).e(X-z(30),HZ-z(16),z(5),z(5),PI,2*PI).l(X-z(25),HZ-z(23)).e(X-z(15.5),HZ-z(23),z(9.5),z(9),PI,1.5*PI).l(X-z(15.5),HZ-z(35)).e(X,HZ-z(35),z(15.5),z(15),PI,1.5*PI).l(X,HZ-z(56)).l(X,HZ-z(50)).e(X,HZ-z(35),z(15.5),z(15),1.5*PI,2*PI).l(X+z(15.5),HZ-z(32)).e(X+z(15.5),HZ-z(23),z(9.5),z(9),1.5*PI,2*PI).l(X+z(25),HZ-z(16)).e(X+z(30),HZ-z(16),z(5),z(5),PI,2*PI).l(X+z(35),HZ);minare(X+z(45),82*k,k);if(four)minare(X+z(55),64*k,k*.9)};
 roofs(-6,m1-63*k1*S,9,18);cami(m1,k1,true);roofs(m1+63*k1*S,g-17*S,9,20);
 c.l(g-10*S,HZ).l(g-9*S,HZ-48*S).l(g-11*S,HZ-48*S).l(g-11*S,HZ-51*S).l(g-8*S,HZ-51*S).l(g-8*S,HZ-62*S).l(g-9.8*S,HZ-62*S).l(g,HZ-93*S).l(g+9.8*S,HZ-62*S).l(g+8*S,HZ-62*S).l(g+8*S,HZ-51*S).l(g+11*S,HZ-51*S).l(g+11*S,HZ-48*S).l(g+9*S,HZ-48*S).l(g+10*S,HZ);
 if(nr)roofs(g+17*S,x0-9*S,8,15);else{roofs(g+17*S,m2-40*S,9,19);cami(m2,.66,false);roofs(m2+38*S,x0-9*S,7,13)}
 c.l(x0,HZ).l(x0,dk(x0));for(let X=x0+10;X<=W+14;X+=10)c.l(X,dk(X));add(c,0,{solid:false,w:1.75,t0:.3,dur:4.2});
 /* bridge: towers, main cable, hangers */
 for(const q of[a,e])add(pen().m(q-3.2*S,HZ).l(q-3.2*S,top).l(q+3.2*S,top).l(q+3.2*S,HZ),q,{w:1.75,t0:q==a?2.6:3.1});
 for(const q of[a,e])add(pen().m(q-3.2*S,top+20*S).l(q+3.2*S,top+20*S),q,{solid:false,w:1.4,t0:3.2});
 const dd=pen().m(a-4*S,dk(a));for(let X=a-4*S;X<=a+4*S;X+=2*S)dd.l(X,dk(X));dd.m(e-4*S,dk(e));for(let X=e-4*S;X<=e+4*S;X+=2*S)dd.l(X,dk(X));add(dd,a,{solid:false,w:1.75,t0:3.2});
 const cb=pen().m(x0,dk(x0)).q(mix(x0,a,.6),mix(dk(x0),top,.4),a,top);for(let i=1;i<=40;i++){const X=mix(a,e,i/40);cb.l(X,cy(X))}cb.q(mix(e,W*1.13,.4),mix(top,dk(W),.6),W*1.13,dk(W)-2);add(cb,a,{solid:false,w:1.6,t0:2.8,dur:1.7});
 const nh=nr?13:20,hg=pen();for(let i=1;i<nh;i++){const X=mix(a,e,i/nh);hg.m(X,cy(X)).l(X,dk(X))}add(hg,a,{solid:false,w:.9,a:.5,t0:3.7});
 const led=[];
 /* Maiden's Tower, in front of the bridge */
 const K=W*(nr?.81:.79),Y=HZ+8*S,kz=pen().m(K-31*S,Y).l(K-23*S,Y-4*S).l(K-23*S,Y-15*S).l(K-17*S,Y-21*S).l(K-6.5*S,Y-21*S).l(K-6.5*S,Y-41*S).l(K-8.5*S,Y-41*S).l(K-8.5*S,Y-44*S).l(K-5*S,Y-44*S).l(K-5*S,Y-50*S).e(K,Y-50*S,5*S,5.5*S,PI,1.5*PI).l(K,Y-67*S).l(K,Y-55.5*S).e(K,Y-50*S,5*S,5.5*S,1.5*PI,2*PI).l(K+5*S,Y-44*S).l(K+8.5*S,Y-44*S).l(K+8.5*S,Y-41*S).l(K+6.5*S,Y-41*S).l(K+6.5*S,Y-21*S).l(K+15*S,Y-21*S).l(K+21*S,Y-15*S).l(K+21*S,Y-4*S).l(K+31*S,Y).z();add(kz,K,{w:1.7,t0:3.3});
 /* mask that hides the sun behind buildings */
 const mask=mk(W*R,H*R),z=mask.getContext('2d');z.scale(R,R);for(const o of obs)if(o.solid)z.fill(o.d);
 /* ferry */
 const fs=(nr?.5:.52)*U*(nr?1.35:1),ship=mk(262*fs*R,112*fs*R),k=ship.getContext('2d');k.scale(R*fs,R*fs);k.translate(130,80);k.strokeStyle='#fff';k.lineJoin=k.lineCap='round';
 const sh=(f,w=1.7)=>{k.beginPath();f();k.lineWidth=w/fs;k.globalCompositeOperation='destination-out';k.fill();k.globalCompositeOperation='source-over';k.stroke()};
 sh(()=>{k.moveTo(-25,-40);k.lineTo(-22,-70);k.lineTo(-5,-70);k.lineTo(-2,-40)});sh(()=>k.rect(24,-56,30,16));sh(()=>{k.moveTo(-76,-23);k.lineTo(-74,-41);k.lineTo(60,-41);k.quadraticCurveTo(68,-34,70,-23);k.closePath()});sh(()=>{k.moveTo(-98,1);k.lineTo(-93,-23);k.lineTo(88,-23);k.quadraticCurveTo(96,-13,98,-3);k.closePath()});sh(()=>{k.moveTo(-114,0);k.quadraticCurveTo(0,6,122,-6);k.quadraticCurveTo(114,14,99,25);k.lineTo(-99,25);k.quadraticCurveTo(-111,14,-114,0);k.closePath()});
 const sl=[];
 return{S,obs,lit,led,mask,ship,fs,sl,K,Y,img:null,done:false}}
function paintCity(){const c=city;if(c.done)return;c.img=c.img||mk(W*R,H*R);const k=c.img.getContext('2d');k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,c.img.width,c.img.height);k.scale(R,R);k.lineJoin=k.lineCap='round';let all=true;const lw=Math.max(.8,U);
 for(const o of c.obs){const e=calm?1:ss(0,1,(T-o.t0)/o.dur);if(e<1)all=false;if(e<=0)continue;if(o.solid){k.globalAlpha=e;k.globalCompositeOperation='destination-out';k.fill(o.d);k.globalCompositeOperation='source-over'}k.globalAlpha=o.a;k.strokeStyle='#fff';k.lineWidth=o.w*lw;k.setLineDash(e<1?[o.n*e+.01,o.n+5]:[]);k.stroke(o.d)}k.globalAlpha=1;c.done=all}

/* ================= sun and moon ================= */
let tmp;
function hilal(k,r,tilt){const d=r*.44,q=r*.8,a=Math.acos((d*d+r*r-q*q)/(2*d*r)),b=Math.atan2(r*sin(a),r*cos(a)-d);k.save();k.rotate(tilt);k.beginPath();k.arc(0,0,r,a,2*PI-a);k.arc(d,0,q,-b,b,true);k.closePath();k.restore()}
function sky(off,p){const night=D>=.5,u=night?(1-D)*2:D*2,[X,Y]=path(u),r=mix(orb.r,orb.re,ss(.25,1,u))*(night?1.16:1),e=(calm?1:ss(1.6,2.8,T))*cl(1.25-p*4),warm=ss(.3,1,u),col=mc(night?[255,255,255]:[255,241,192],night?[255,224,196]:[255,214,150],warm);
 Object.assign(orb,{x:X,y:Y,u,night,cr:r});if(e<=0)return;const Q=Math.ceil(r*4.2),q=Q*2*R;if(!tmp||tmp.width!==q){tmp=mk(q,q)}const k=tmp.getContext('2d');k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-over';k.globalAlpha=1;k.clearRect(0,0,q,q);k.setTransform(R,0,0,R,Q*R,Q*R);k.fillStyle=k.strokeStyle=rgb(col);
 const hot=drag||orb.hover?1:0;orb.h=mix(orb.h||0,hot,1-Math.exp(-step*15));orb.t=(orb.t||0)+(calm?0:step*2*(.055+.09*orb.h));for(let i=0;i<4;i++){const v=(orb.t+i/4)%1,rr=r*(1.45+v*1.95);k.globalAlpha=.66*(1-v)*Math.min(1,v*7)*(1-ss(.86,.99,u));k.lineWidth=(1.8-v*.8)*Math.max(.8,U);k.beginPath();k.arc(0,0,rr,0,7);k.stroke()}
 k.globalAlpha=1;if(night)hilal(k,r,-.42);else{k.beginPath();k.arc(0,0,r*(1+.06*orb.h),0,7)}k.fill();
 k.globalCompositeOperation='destination-out';k.setTransform(1,0,0,1,0,0);if(Y+Q>HZ-110*U)k.drawImage(city.mask,Math.round((Q-X)*R),Math.round((Q-Y)*R));k.fillRect(0,(HZ-Y+Q)*R,q,q);
 x.globalAlpha=e;x.drawImage(tmp,X-Q,Y-Q+off*ss(.3,1,u),Q*2,Q*2);x.globalAlpha=1}

const wave=X=>sin(X*.012+T*.8)*1.9*U;
const stars=Array.from({length:130},(_,i)=>{const r=rng(i*97+13);r();return[r(),r()*.76,r()]});
function world(off,p){const[top,mid,low,ink]=pal(D),hor=mc(low,mid,.9*ss(.2,.8,p)),N=ss(.6,.95,D),hz=HZ+off,sh=H-HZ;
 let g=x.createLinearGradient(0,0,0,Math.min(H,hz));g.addColorStop(0,rgb(top));g.addColorStop(.55,rgb(mid));g.addColorStop(1,rgb(hor));x.fillStyle=g;x.fillRect(0,0,W,H);
 if(N>.01)for(const q of stars){const X=q[0]*W,Y=q[1]*H;if(Math.hypot(X-orb.x,Y-orb.y)<orb.cr*1.5)continue;x.fillStyle=`rgba(255,255,255,${N*(.2+.45*Math.abs(sin(T*.6+q[2]*30)))})`;x.fillRect(X,Y,1+q[2]*1.4,1+q[2]*1.4)}
 sky(off,p);if(off>H*.42)return;paintCity();const c=city,S=c.S,ap=calm?1:ss(2.6,3.8,T);x.save();x.translate(0,off);
 x.drawImage(c.img,0,0,W,H);
 /* windows and bridge lights */
 for(const w of c.lit){const v=N*(w[4]<.72?1:.12)*ap;x.fillStyle=v>.03?`rgba(255,${214+w[4]*20|0},150,${.35+.6*v})`:`rgba(255,255,255,${.42*ap})`;x.fillRect(w[0],w[1],w[2],w[3])}
 if(N>.02){x.fillStyle='#fff';for(let i=0;i<c.led.length;i++){x.globalAlpha=N*(.65+.35*sin(T*1.6+i*.7));x.beginPath();x.arc(c.led[i][0],c.led[i][1],1.9*Math.max(.8,U),0,7);x.fill()}x.globalAlpha=1}
 /* sea */
 const a=mc(hor,ink,.2+.14*N),b=mc(hor,ink,.8);g=x.createLinearGradient(0,HZ,0,H);g.addColorStop(0,rgb(a));g.addColorStop(1,rgb(b));x.fillStyle=g;x.fillRect(0,HZ,W,sh+2);
 const st=3;for(let y=0;y<Math.min(sh,64*S);y+=st){const sy=HZ-(y+st)*1.7;if(sy<0)break;const w=sin(y*.3/S+T*1.5)*(.5+y*.035);x.globalAlpha=.2*(1-y/(64*S));x.drawImage(c.img,0,sy*R,W*R,st*R*1.7,w,HZ+y,W,st+.3)}x.globalAlpha=1;
 x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';const lw=Math.max(.8,U);x.lineWidth=1.1*lw;x.globalAlpha=.4*ap;x.beginPath();x.moveTo(0,HZ);x.lineTo(c.K-24*S,HZ);x.moveTo(c.K+22*S,HZ);x.lineTo(W,HZ);x.stroke();
 /* keep Maiden's Tower in front of the water */
 x.globalAlpha=1;x.drawImage(c.img,(c.K-40*S)*R,HZ*R,80*S*R,13*S*R,c.K-40*S,HZ,80*S,13*S);
 /* light on the water below the sun or moon */
 const lowU=ss(.35,.85,orb.u),vis=(calm?1:ss(2,3,T))*(.3+.7*lowU)*(1-ss(.88,1,orb.u)),wc=mc(orb.night?[255,255,255]:[255,246,214],[255,214,160],lowU*.8);x.strokeStyle=rgb(wc);for(let i=0;i<12;i++){const q=(i+.4)/12,y=HZ+4+q*sh*.86,w=orb.cr*(.35+lowU*.75)*(.7+q*.9)*(.6+.4*sin(T*1.3+i*1.9)),dx=sin(T*.7+i*2.3)*5*U;x.globalAlpha=vis*.8*(1-q*.65);x.lineWidth=(1.1+q*.7)*lw;x.beginPath();x.moveTo(orb.x-w+dx,y);x.lineTo(orb.x+w+dx,y);x.stroke()}
 /* ferry and waves */
 const fw=262*c.fs,sp=W+fw*1.5,X=(T*13*U+W*(nr?.3:.42))%sp-fw*.75,Y=HZ+sh*.47+wave(X);x.strokeStyle='#fff';x.lineWidth=1.3*lw;
 for(let j=0;j<5;j++){const y=HZ+sh*(.2+.18*j);x.globalAlpha=(.5-.05*j)*ap;x.beginPath();let on=false;for(let q=-10;q<=W+10;q+=6){const v=sin(q*.0075/(nr?.55:1)+j*2.3+T*.1)+sin(q*.017-j*1.7),w=y+sin(q*.05/(1+j*.2)+T*1.1+j)*(1.5+j*.7)*U,block=(Math.abs(q-X)<128*c.fs&&w>Y-46*c.fs&&w<Y+31*c.fs)||(Math.abs(q-c.K)<44*S&&w<c.Y+7*S);if(v>.35&&!block){on?x.lineTo(q,w):x.moveTo(q,w);on=true}else on=false}x.stroke()}
 x.globalAlpha=ap;for(let i=0;i<4;i++){const q=(T*.11+i/4)%1;x.globalAlpha=ap*.5*(1-q)*Math.min(1,q*5);x.lineWidth=1*lw;x.beginPath();x.arc(X-(14+q*70)*c.fs,Y-(76+q*24)*c.fs,(3+q*9)*c.fs,0,7);x.stroke()}
 x.globalAlpha=ap;x.save();x.translate(X,Y);x.rotate((wave(X+40)-wave(X-40))/170);x.drawImage(c.ship,-130*c.fs,-80*c.fs,262*c.fs,112*c.fs);for(const w of c.sl){x.fillStyle=N>.03?`rgba(255,222,150,${.4+.55*N})`:'rgba(255,255,255,.42)';x.fillRect(w[0]*c.fs,w[1]*c.fs,w[2]*c.fs,w[3]*c.fs)}
 x.lineWidth=1.2*lw;for(let i=0;i<3;i++){x.globalAlpha=ap*(.6-.17*i);x.beginPath();const s=(118+i*26+sin(T*2+i)*4)*c.fs;x.moveTo(-s,(22+i*3)*c.fs);x.lineTo(-s-(20-i*3)*c.fs,(23+i*3)*c.fs);x.stroke()}x.restore();
 x.restore();x.globalAlpha=1}
function fly(dt,al,off){const lo=A.bottom+12*U,band=Math.max(20,HZ-104*city.S-lo);for(const f of flyers){const sp=.016+.03*f.z,u=(T*sp+f.b*.31)%1.5,dir=(f.b*10|0)%2?-1:1,X=(dir<0?1.25-u:u-.25)*W,Y=lo+band*f.y+sin(T*.5+f.b*4)*10*f.z*U+off*.5,cyc=(T*.33+f.gl)%3.1,flap=cyc<1.05;if(flap||Math.abs(((f.ph%6.283)+6.283)%6.283-.5)>.3)f.ph+=dt*(flap?8.5:5.5);
  const mid=cl((Math.abs(X/W-.5)-(nr?.36:.14))*14+cl((Y-lo-20*U)/14)),a=al*.95*mid;if(a<.02||calm)continue;x.globalAlpha=a;x.save();x.translate(X,Y);x.rotate(.1*sin(T*.4+f.b));const w=f.s/2,l=sin(f.ph);x.strokeStyle='#fff';x.lineWidth=1.6*Math.max(.8,U);x.lineCap='round';x.beginPath();x.moveTo(-w,w*(.02-l*.42));x.quadraticCurveTo(-w*.55,-w*(.36+l*.14),0,w*.06);x.quadraticCurveTo(w*.55,-w*(.36+l*.14),w,w*(.02-l*.42));x.stroke();x.restore()}x.globalAlpha=1}

/* ================= one frame ================= */
function frame(dt,p){
 if(tw){const k=cl((performance.now()-tw.s)/tw.d);D=mix(tw.a,tw.b,.5-.5*cos(PI*k));if(k>=1){D=tw.b;tw=null}}
 label();
 x.setTransform(R,0,0,R,0,0);const off=p*H*.45;world(off,p);fly(dt,cl((T-1.2)/1.4)*cl(1-p*3),off);
 orbB.style.transform=`translate(${orb.x}px,${Math.min(orb.y,HZ)+off*ss(.3,1,orb.u)}px)`;orbB.style.visibility=p>.25||(tw&&!drag)?'hidden':'visible';
 const roomy=W-orb.x-orb.cr*3.8>150;hint.classList.toggle('on',roomy&&p<.05&&!tw&&!drag&&T>5&&(!used||orb.hover));hint.style.transform=`translate(${orb.x+orb.cr*3.95}px,${orb.y-12}px)`;
 const vx=(m.x-m.px)/dt;m.px=m.x;m.py=m.y;m.vx=mix(m.vx,m.on?vx:0,1-Math.exp(-dt*30));
 const Q=A,N=P.length,u=cl(W/1100+.3,.6,1.2),rr=60*u,gust=(T%7.5-3.5)/2.2*W,Lx=W*(.5+.4*sin(T*1.55-1.5)),Ly=H*(.42+.24*sin(T*2.6+2.3)),live=m.on&&T>2&&!calm&&!drag&&!orb.hover;
 /* move in steps of at most 17 ms, so the flock flies the same at 30, 60 or 120 frames a second */
 const steps=Math.ceil(dt/.0175),h=dt/steps,zk=1-Math.exp(-dt*15);
 for(let i=0;i<N;i++){const o=P[i];
  /* each bird changes screens at its own point of the scroll, so the flock streams across instead of switching at once */
  if(p>o.th+(o.w?-.02:0)!==o.w){o.w=!o.w;o.ts=T;o.free=0;if(!calm)o.k=.12}
  const want=o.w,since=T-o.ts,ratio=want?(nr?.86:.84):1,t=want?gather(i,o):Q[i%Q.length];let v=0;
  for(let s=0;s<steps;s++){let ax=0,ay=0,spring=1;
  if(T<1.7+o.r*1.2&&!calm){const a=o.q*6.283+T*1.4,r=(50+o.r*230)*u;ax=(Lx+cos(a)*r*1.5-o.x)*7-o.vx*2.6;ay=(Ly+sin(a*1.3)*r*.66-o.y)*7-o.vy*2.6;o.k=1}
  else{const dx=o.x-m.x,dy=o.y-m.y,d=Math.hypot(dx,dy)||1;o.k=Math.min(1,o.k+h*.9);o.cool-=h;
   if(o.free>0){o.free-=h;const a=T*3.1+o.q*40;ax=o.lx*150+cos(a)*520-o.vx*1.5;ay=-190+sin(a*1.3)*420-o.vy*1.5;spring=0;if(o.free<=0)o.k=.04}
   else if(live&&d<rr&&o.cool<=0){o.free=.45+o.r*.85;o.cool=o.free+.7;o.lx=dx/d;o.vx+=dx/d*(150+o.q*170)+m.vx*.12;o.vy+=-170-o.r*190+dy/d*70;spring=0}
   if(spring){const ks=34*o.k*o.k,kd=mix(2.4,8.6,o.k),wx=calm?0:sin(T*1.3+o.y*.02)*1.3,wy=calm?0:cos(T*1.1+o.x*.015)*1.7;ax+=(t[0]-o.x+wx)*ks-o.vx*kd;ay+=(t[1]-o.y+wy)*ks-o.vy*kd;if(since<1.4&&!calm){/* a curved way over */const c=(1-o.k)*(o.q>.5?3.2:1.6);ax+=(t[1]-o.y)*c;ay-=(t[0]-o.x)*c}if(!calm&&T>5&&p<.1){const e=(o.x-gust-(o.y-H*.4)*.4)/70;if(e>-2&&e<2){const f=Math.exp(-e*e);ax+=f*600*(o.r-.1);ay-=f*1700*o.q}}}}
  o.vx+=ax*h;o.vy+=ay*h;o.x+=o.vx*h;o.y+=o.vy*h;v=Math.hypot(o.vx,o.vy)}
  if(calm)o.f=2;else o.f+=dt*(FR*(.55+o.r*.5)+Math.min(v,500)*.055);
  const sit=1-cl(v/160),rot=(v>14?cl(o.vy/(v+60),-1,1)*.75*(o.vx<0?-1:1):0)+(o.t+.12*sin(T*.9+o.q*20))*sit;if(!want)o.z=1;o.zz=mix(o.zz??1,o.z,zk);if(o.zz<.06)continue;put(atlas,o.x,o.y,o.f,rot,o.zz*o.s*mix(1,ratio,cl(since*1.2))*(1+Math.min(v,600)/1300))}
 x.setTransform(R,0,0,R,0,0);
 const a=cl((p-.5)*2.6);inn.style.opacity=mean.style.opacity=a;inn.classList.toggle('off',a<.5);role.style.opacity=Math.min(cl(1.25-p*4),calm?1:cl((T-2.2)*1.5))}

/* ================= setting and raising ================= */
const ICON={day:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 14.6A8.6 8.6 0 0 1 9.4 4 8.6 8.6 0 1 0 20 14.6z"/></svg>',night:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.4" fill="currentColor"/><path d="M12 2.5v2.3M12 19.2v2.3M2.500 12h2.3M19.2 12h2.3M5.300 5.300l1.6 1.6M17.1 17.1l1.6 1.6M5.300 18.7l1.6-1.6M17.1 6.900l1.6-1.6"/></svg>'};
const WORDS={en:{day:'Switch to day',night:'Switch to night',setMoon:'Set the moon',setSun:'Set the sun',dragMoon:'Drag the moon down',dragSun:'Drag the sun down'},tr:{day:'Gündüze geç',night:'Geceye geç',setMoon:'Ayı batır',setSun:'Güneşi batır',dragMoon:'Ayı aşağı sürükle',dragSun:'Güneşi aşağı sürükle'}};
let shown=null;
function label(){const n=D>=.5,l=root.lang;if(n+l===shown)return;shown=n+l;const w=WORDS[l]||WORDS.en;root.dataset.sky=n?'night':'day';themeC.content=n?'#0c1440':'#135a9c';skyB.forEach(b=>{b.innerHTML=n?ICON.night:ICON.day;b.setAttribute('aria-label',n?w.day:w.night)});orbB.setAttribute('aria-label',n?w.setMoon:w.setSun);hint.textContent=n?w.dragMoon:w.dragSun}
let awake=true;
function turn(to){used=true;drag=null;const a=D,far=Math.abs(to-a);if(calm||!awake){D=to;tw=null;label();return}tw={a,b:to,s:performance.now(),d:900+far*3900}}
orbB.addEventListener('pointerdown',e=>{if(tw||e.button)return;orbB.setPointerCapture(e.pointerId);drag={dy:e.clientY-orb.y,y0:e.clientY,moved:false,night:D>=.5}});
orbB.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientY-drag.y0)>5)drag.moved=true;if(!drag.moved)return;const y=e.clientY-drag.dy;let a=0,b=1;for(let i=0;i<18;i++){const c=(a+b)/2;path(c)[1]<y?a=c:b=c}const u=cl(a,0,.995);D=drag.night?1-u*.5:u*.5;if(u>.86)turn(drag.night?0:1)});
const drop=()=>{if(!drag)return;const g=drag,u=g.night?(1-D)*2:D*2;drag=null;if(!g.moved||u>.3)turn(g.night?0:1);else{tw={a:D,b:g.night?1:0,s:performance.now(),d:700}}};
orbB.addEventListener('pointerup',drop);orbB.addEventListener('pointercancel',()=>{if(drag){tw={a:D,b:drag.night?1:0,s:performance.now(),d:700};drag=null}});
orbB.addEventListener('click',e=>{if(e.detail===0&&!tw)turn(D>=.5?0:1)});orbB.addEventListener('pointerenter',()=>orb.hover=true);orbB.addEventListener('pointerleave',()=>orb.hover=false);

skyB.forEach(b=>b.addEventListener('click',()=>{if(!tw)turn(D>=.5?0:1)}));
const mv=e=>{const b=stage.getBoundingClientRect();m.x=e.clientX-b.left;m.y=e.clientY-b.top;if(!m.on){m.px=m.x;m.py=m.y}m.on=true};stage.addEventListener('pointermove',mv);stage.addEventListener('pointerdown',mv);
stage.addEventListener('pointerleave',()=>m.on=false);addEventListener('pointerup',e=>{if(e.pointerType!='mouse')m.on=false});addEventListener('pointercancel',()=>m.on=false);
addEventListener('langchange',()=>{label();if(W)reshape()});
let step=.016;/* rebuild only when the landing itself changed size: phones also send this when the address bar slides away */
addEventListener('resize',()=>{if(!W)return;if(stage.clientWidth!==W||stage.clientHeight!==H){const h=orb.hover;start(T<3);orb.hover=h}});
function tick(n){const dt=step=Math.min(.1,Math.max(.004,(n-last)/1000||.016));last=n;T+=dt;frame(dt,cl(scrollY/(H*.95)));if(scrollY<H*2.02)requestAnimationFrame(tick);else awake=false}
/* stop drawing when the landing is off screen, resume when it returns */
addEventListener('scroll',()=>{if(!awake&&scrollY<H*2){awake=true;last=performance.now();requestAnimationFrame(tick)}},{passive:true});
document.fonts.load('900 20px Gabarito','Berkı').finally(()=>{label();start();requestAnimationFrame(tick)});
})();
