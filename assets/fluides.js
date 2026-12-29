/* Fluides de coupe : familles, arrosage externe et par le centre dans le TA6V, microlubrification, températures, circuit haute pression */
(()=>{const {app,M,T,RX,RY,RZ,SC,es,cl,lp}=S3D,{rev,tube,boite}=R3,{bloc,trou,copeaux}=TROUS,{PI,sin,cos,min,max,floor,hypot}=Math;
const BL='#2a8fd6',HP='#0b63b0',MQ='#4b8f29',HU='#c98a12',RO='#c81e1e',GR='#4a5666',fr=(v,d=1)=>v.toFixed(d).replace('.',',');
const E=[
{id:'fa',n:'Les quatre familles',d:13,x:'<b>1. Huile entière</b> : sans eau, elle lubrifie le plus. <b>2. Émulsion</b> (« huile soluble ») : gouttes d’huile dans l’eau. <b>3. Micro-émulsion</b> (semi-synthétique) : moins d’huile, gouttes bien plus fines. <b>4. Solution</b> (synthétique) : sans huile minérale, elle refroidit le plus.'},
{id:'ex',n:'TA6V et Al 2024 : arrosage externe',d:14,x:'<b>La buse arrose le dessus.</b> Les copeaux repoussent le fluide : au fond, la pointe est peu mouillée. À gauche, le TA6V garde la chaleur autour du trou. À droite, l’aluminium 2024 la répand dans toute la pièce et reste tiède.'},
{id:'ce',n:'TA6V et Al 2024 : centre outil',d:14,x:'<b>Le fluide sort à la pointe.</b> Il refroidit le fond et la paroi, puis remonte en poussant les copeaux. Le gain est grand dans le TA6V. Il est faible dans l’aluminium, déjà peu chaud : le fluide y sert surtout à évacuer les copeaux.'},
{id:'mq',n:'TA6V et Al 2024 : microlubrification',d:11,x:'<b>Un brouillard d’air et d’huile.</b> Quelques dizaines de millilitres par heure au plus. L’huile diminue le frottement, mais le brouillard refroidit peu. L’aluminium évacue seul sa chaleur, le titane non.'},
{id:'te',n:'Températures du foret',d:12,x:'<b>Mesures et calculs de Li et Shih (2007).</b> Foret Ø 9,92 mm, TA6V, profondeur 10,2 mm. Attention : l’étude compare un perçage à sec et un perçage avec fluide par le foret. Elle ne teste pas l’arrosage externe.'},
{id:'ci',n:'Circuit haute pression',d:20,x:'<b>Le trajet du fluide.</b> Bac sale, pompe de transfert, filtre fin, bac propre, pompe haute pression, joint tournant, broche, outil, puis retour. Sans filtration fine, les particules usent la pompe et le joint tournant, et bouchent les canaux du foret.'}];
const H=14,TX=[-15,-5,5,15],K={},fo=(z,w)=>M(T(0,0,z),RZ(w)),V=RY(-PI/2);
const formes=()=>{if(K.ok)return{};K.ok=1;const g=1;const d={};
d.ver=rev([[0,0],[0,3.6],[13,3.6],[13,3.35],[.4,3.35],[.4,0]],{plein:1,id:1});
d.liq=rev([[.45,0],[.45,3.3],[10,3.3],[10,0]],{plein:1,id:2});
d.sol=boite(-24,24,-8,9,-.6,0,1);
d.bus=rev([[0,0],[0,.35],[1.6,.55],[1.6,.9],[9,.9],[9,0]],{plein:1,id:6});
d.que=rev([[17,0],[17,1.97],[25,1.97],[25,0]],{plein:1,id:2});
/* circuit : x horizontal, z vertical */
d.bat=boite(4,36,-6,6,-16,-15,4);d.b1=rev([[0,0],[0,1]],{plein:1,n:4});
const bac=(x0,x1)=>{const P=[boite(x0,x1,6,6.4,-14,-4,6),boite(x0,x0+.4,-6,6,-14,-4,6),boite(x1-.4,x1,-6,6,-14,-4,6),boite(x0,x1,-6,6,-14.4,-14,6)],r={p:[],n:[],i:[],e:[]};for(const b of P){const o=r.p.length/3;r.p.push(...b.p);r.n.push(...b.n);r.i.push(...b.i.map(v=>v+o));r.e.push(...b.e)}return r};
delete d.b1;delete d.bat;d.bs=bac(2,32);d.bp=bac(-34,-8);d.es=boite(2.4,31.6,-5.6,6,-14,-7,8);d.ep=boite(-33.6,-8.4,-5.6,6,-14,-6,8);
d.cr=boite(4,30,-5.4,5.6,-3.6,-3.1,4);
d.fi=rev([[0,0],[0,3],[1,3.4],[11,3.4],[12.5,2.2],[12.5,0]],{phi:.01,id:8});
d.cart=rev([[1.5,0],[1.5,2.1],[10.5,2.1],[10.5,0]],{plein:1,id:1});
d.pm=rev([[0,0],[0,3],[8,3],[8,2.2],[9.5,2.2],[9.5,0]],{plein:1,id:10});d.ph=boite(-2.6,2.6,-2.8,2.8,0,5,9);
d.br=rev([[15,1.1],[15,3],[18,4.6],[31,4.6],[31,2],[33,2],[33,1.1]],{phi:.01,id:1});d.ar=rev([[13.4,.35],[13.4,2],[15,2.6],[31,2.6],[31,1.6],[34,1.6],[34,.35]],{phi:.01,id:2});
d.jt=rev([[33.4,.4],[33.4,2.6],[37.4,2.6],[37.4,0],[36.6,0],[36.6,.4]],{phi:.01,id:5});
d.pi=boite(-6,6,-.2,5,1,5,7);d.ta=boite(-8,8,-1,6,-.4,1,4);
const O={};for(const k in d)O[k]=d[k];return O};
const flux=(C,P,u,n,v,r,c,a=1)=>{const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=D[D.length-1],X=C.X;for(let k=0;k<n;k++){const s=((u*v+k/n)%1)*L;let i=1;while(i<P.length-1&&D[i]<s)i++;const q=(s-D[i-1])/(D[i]-D[i-1]||1);X.globalAlpha=a;X.fillStyle=c;X.strokeStyle='#fff';X.lineWidth=.8;X.beginPath();X.arc(lp(P[i-1][0],P[i][0],q),lp(P[i-1][1],P[i][1],q),r*(C.lg?1:.62),0,7);X.fill();X.stroke()}X.globalAlpha=1};
const ligne=(C,P,c,w,a=.8)=>{const X=C.X;X.lineCap=X.lineJoin='round';X.globalAlpha=a;X.strokeStyle=c;X.lineWidth=w*(C.lg?1:.6);X.beginPath();P.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.stroke();X.globalAlpha=1};
const halo=(C,p,r,a)=>{const X=C.X,g=X.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,'rgba(255,70,20,'+a+')');g.addColorStop(.5,'rgba(255,120,30,'+a*.45+')');g.addColorStop(1,'rgba(255,150,40,0)');X.fillStyle=g;X.beginPath();X.arc(p[0],p[1],r,0,7);X.fill()};
/* avance du foret */const zf=(id,u)=>id=='mq'?lp(1,-9.5,cl((u-1)/8,0,1)):lp(1,-12.6,cl((u-1.4)/11,0,1));
const W0=9;/* vitesse de rotation affichée */
const hel=(k,z,w,z0=.6,z1=16,n=44)=>Array.from({length:n+1},(_,i)=>{const h=lp(z1,z0,i/n),t=k*PI+w+h*.29;return[.95*cos(t),.95*sin(t),z+h]});
const gouj=(k,z,w,z1,n=30)=>Array.from({length:n+1},(_,i)=>{const h=lp(.3,z1-z,i/n),t=k*PI+PI/2+w+h*.29;return[1.6*cos(t),1.6*sin(t),z+h]});
let nv={};
function scene(e,u,C){const id=e.id,O=[],dyn=formes(),a=(b,m,x={})=>O.push({b,M:m||T(0,0,0),...x}),q={};
if(id=='fa'){a('sol');const c=[[.86,.60,.12],[1.22,1.2,1.12],[.72,.90,.86],[.62,.85,.94]];TX.forEach((x,i)=>{const s=es(u,.4+i*.7,1.2+i*.7);if(s>.02)a('liq',M(T(x,0,0),SC(1,1,s),V),{co:c[i],al:1})});TX.forEach(x=>a('ver',M(T(x,0,0),V),{al:.2}));return{o:O,dyn,q}}
if(id=='ci'){a('es',0,{al:.55,co:[.72,.80,.80],nl:1});a('ep',0,{al:.55,co:[.70,.86,.96],nl:1});a('bs');a('bp');a('cr',0,{al:.9});
a('fi',M(T(-2,0,2),V),{al:1});a('cart',M(T(-2,0,2),V),{co:[.93,.88,.70]});
a('ph',T(-26,0,-3.6));a('pm',M(T(-26,0,1.4),V));a('ph',M(T(8,0,-3),SC(.7,.7,.7)));a('pm',M(T(8,0,.5),SC(.7,.7,.7),V));
const X0=22;a('br',M(T(X0,0,0),V));a('ar',M(T(X0,0,0),RZ(0),V));a('jt',M(T(X0,0,0),V));a('for',M(T(X0,0,2.6),RZ(-u*6),SC(.5,.5,.68)));a('pi',T(X0,0,0));a('ta',T(X0,0,0));
if(u>10)copeaux(O,S3D,u,0,0);return{o:O,dyn,q}}
const z=id=='te'?-6:zf(id,u),w=-u*W0,co=z<-.3&&(id!='ex'||1);Object.assign(q,{z,w,co});
dyn.blk=(()=>{const F=[{t:'c',d:max(0,-z),R:2,a:70,c:7}];return bloc({W:id=='te'?7:9,D:6.5,H,...trou(F,H)})})();
a('blk');a('for',fo(z,w),{al:id=='ce'||id=='mq'?.62:1,nl:id=='ce'||id=='mq'?1:0});a('que',M(T(0,0,z),V),{co:[.36,.40,.46]});
if(id=='ex')a('bus',M(T(-8.5,-3,8.5),RY(-PI/2-.75)));
if(co&&id!='te')copeaux(O,S3D,u*(id=='ce'?1.25:.75),0,id=='ce'?12:id=='mq'?9:6,.9);
for(const o of O)if(o.b=='cop')o.co=[.66,.67,.70];
return{o:O,dyn,q}}
const camera=(e,u,C)=>{const g=C.lg,id=e.id;if(id=='fa')return{c:[0,0,7.6],d:g?76:88,y:.02,p:.16,sy:g?.02:.02};if(id=='ci')return{c:[1,0,g?14.5:13.5],d:g?146:150,y:.10+.03*sin(u*.3),p:.13,sy:g?.0:.02};if(id=='te')return{c:[0,0,0],d:g?66:96,y:.3,p:.2,sx:g?-.27:0,sy:g?0:-.27};return{c:[0,0,-1],d:g?60:72,y:.16,p:.12,sx:0,sy:g?-.02:.02}};
const P0=(C,L)=>L.map(p=>C.pr(...p));
const loupe=(C,x,y,r,k,u)=>{const X=C.X;X.save();X.beginPath();X.arc(x,y,r,0,7);X.fillStyle=['#e8b545','#e6f0f6','#d3ebf0','#d5eef9'][k];X.fill();X.clip();const N=[0,9,60,0][k],R=[0,.17,.038,0][k];for(let i=0;i<N;i++){const a=i*2.399+u*.12*(i%2?1:-1),d=r*.92*Math.sqrt((i+.5)/N),s=r*R*(1+.35*sin(i*5));X.fillStyle='#e0a93a';X.strokeStyle='#8a5f10';X.lineWidth=k==1?1.2:.5;X.beginPath();X.arc(x+d*cos(a),y+d*sin(a),s,0,7);X.fill();X.stroke()}X.restore();X.strokeStyle='#33445a';X.lineWidth=2;X.beginPath();X.arc(x,y,r,0,7);X.stroke()};
/* champ thermique collé sur la face coupée, par bandes verticales */
const champ=(C,mode,z)=>{const d=max(0,-z)*2.5,I=PTHERM.image(mode,d),X=C.X,cv=I.cv,N=18,w=cv.width/N,hh=cv.height,P=(x,y)=>C.pr(x,-.01,y),a0=P(-9,0),b0=P(9,0),c0=P(-9,-14);if((b0[0]-a0[0])*(c0[1]-a0[1])-(b0[1]-a0[1])*(c0[0]-a0[0])<=0)return I;X.save();X.imageSmoothingEnabled=true;for(let i=0;i<N;i++){const x=-9+i,a=P(x,0),b=P(x+1,0),c=P(x,-14);X.save();const D=C.D||1;X.transform((b[0]-a[0])/w,(b[1]-a[1])/w,(c[0]-a[0])/hh,(c[1]-a[1])/hh,a[0],a[1]);X.drawImage(cv,i*w,0,w,hh,0,0,i<N-1?w+.8:w,hh);X.restore()}X.restore();
const q=(L,c,l,da=[])=>{X.strokeStyle=c;X.lineWidth=l;X.setLineDash(da);X.beginPath();L.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.stroke();X.setLineDash([])};q([P(0,z-.05),P(0,-14)],'#fff',C.lg?2:1.4,[6,5]);
const n=(t,x)=>{const p=P(x,-13);X.font='700 '+(C.lg?18:12)+'px Inter,system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillStyle='#fff';X.fillText(t,p[0],p[1])};n('TA6V',-6);n('Al 2024',6);return I};
const echelle=(C,I)=>{const X=C.X,lg=C.lg,x=lg?22:8,y=lg?C.H-318:62,h=lg?26:15,w=lg?22:11;X.fillStyle='rgba(255,255,255,.86)';X.fillRect(x-6,y-(lg?30:18),lg?86:42,h*10+(lg?40:24));C.tx('°C',x,y-(lg?14:8),C.CO.n,'left',lg?14:10.5);for(let k=0;k<10;k++){const c=I.COL[9-k];X.fillStyle=`rgb(${c})`;X.fillRect(x,y+k*h,w,h+.5);if(k<9)C.tx(String(I.NIV[8-k]),x+w+(lg?8:4),y+(k+1)*h,C.CO.n,'left',lg?13.5:10)}};
const tmx=(I,i)=>'env. '+Math.round(I.max[i]/5)*5+' °C';
const carte=(C,L)=>{const lg=C.lg;C.ca(lg?C.W-262:6,lg?92:C.H-24-L.length*22,lg?250:C.W-12,L)};
const dessus=(e,u,C,{q})=>{const id=e.id,lg=C.lg,W=C.W,HH=C.H,pr=C.pr,X=C.X,f=(a,b=1e9)=>es(u,a,a+.5)*(1-es(u,b,b+.4));
if(id=='fa'){C.ti('Les quatre familles de fluides',lg?'La loupe montre l’huile dans l’eau, sans échelle':'');const N=['Huile entière','Émulsion','Micro-émulsion','Solution'],S=['0 % d’eau','environ 90 à 95 % d’eau','gouttes très fines','aucune huile minérale'],N2=['Entière','Émulsion','Micro-ém.','Solution'];
TX.forEach((x,i)=>{const p=pr(x,-3.6,0),h=pr(x,0,17.2),s=f(1+i*.7);X.globalAlpha=s;loupe(C,h[0],h[1],lg?38:24,i,u);C.tx((lg?N:N2)[i],p[0],p[1]+(lg?30:22),'#12366a','center',lg?18:12);if(lg)C.tx(S[i],p[0],p[1]+52,'#3b4657','center',14);X.globalAlpha=1});
const k=f(5),y=HH-(lg?34:40),a=W*.1,b=W*.9;X.globalAlpha=k;const g=X.createLinearGradient(a,0,b,0);g.addColorStop(0,HU);g.addColorStop(1,BL);X.fillStyle=g;X.fillRect(a,y,b-a,lg?8:6);C.tx(lg?'Lubrifie le plus':'Lubrifie',a,y-12,'#8a5f10','left',lg?16:12);C.tx(lg?'Refroidit le plus':'Refroidit',b,y-12,HP,'right',lg?16:12);X.globalAlpha=1;return}
if(id=='te'){C.ti('Température maximale du foret',lg?'Foret Ø 9,92 mm dans le TA6V, profondeur 10,2 mm':'TA6V, foret Ø 9,92 mm');halo(C,pr(0,-.5,q.z),lg?70:36,.55);
const L=[['À sec','183 m/min ; 0,05 mm/tr',1210,RO],['Fluide par le foret, même réglage','183 m/min ; 0,05 mm/tr',651,BL],['Fluide par le foret, vitesse réduite','61 m/min ; 0,15 mm/tr',472,HP]],x0=lg?W*.46:12,ww=lg?W*.50:W-24,y0=lg?128:HH*.43,dy=lg?112:66,m=ww/1300,h=lg?34:18;
const xb=x0+980*m;L.forEach(([a,b,v,c],i)=>{const s=es(u,.8+i*1.5,2.2+i*1.5),y=y0+i*dy;X.fillStyle='rgba(255,255,255,.88)';X.fillRect(x0-8,y-(lg?30:19),ww+16,dy-8);C.tx(a,x0,y-(lg?12:7),C.CO.n,'left',lg?15:12);X.fillStyle='#dfe7ef';X.fillRect(x0,y,1210*m,h);X.fillStyle=c;X.fillRect(x0,y,v*m*s,h);C.tx(b,x0,y+h+(lg?20:13),'#3b4657','left',lg?14:11);const t=Math.round(v*s)+' °C';X.font='600 '+(lg?18:12.5)+'px Inter,system-ui,sans-serif';X.textAlign='left';X.textBaseline='middle';X.fillStyle='#fff';if(s>.25)X.fillText(t,x0+8,y+h/2+1)});
const k=f(5.4);X.globalAlpha=k;X.strokeStyle='#5b2a86';X.lineWidth=2;X.setLineDash([6,5]);X.beginPath();X.moveTo(xb,y0-4);X.lineTo(xb,y0+2*dy+h+(lg?18:22));X.stroke();X.setLineDash([]);C.tx(lg?'980 °C : le TA6V change de structure (transus β)':'980 °C : transus β',lg?x0+ww:xb,y0+2*dy+h+(lg?54:36),'#5b2a86',lg?'right':'center',lg?15:11.5);X.globalAlpha=1;return}
if(id=='ci'){const et=(t,x,y,p,c,a,b)=>C.et(t,x,y,p,c,f(a,b));C.ti('Circuit d’arrosage haute pression',lg?(u<4?'Le fluide sale est filtré':u<9?'Le bac propre alimente la pompe haute pression':u<14?'Le joint tournant fait passer le fluide dans la broche':'Le fluide et les copeaux retournent au bac'):'');
const A=P0(C,[[8,0,-8],[8,0,9],[3,0,9],[3,0,3.5],[-1,0,3.5]]),B=P0(C,[[-2,0,13],[-2,0,17],[-12,0,17],[-12,0,-7]]),D=P0(C,[[-30,0,-10],[-30,0,-1],[-26,0,-1]]),G=P0(C,[[-26,0,11],[-26,0,41],[22,0,41],[22,0,37]]),I=P0(C,[[22,0,37],[22,0,3.2]]),R1=P0(C,[[22,0,3],[17.6,0,6.5],[13.5,0,3],[13,0,-6]]),R2=P0(C,[[22,0,3],[26.4,0,6.5],[30.6,0,3],[30.4,0,-6]]);
ligne(C,A,'#8fa3a8',lg?8:7);ligne(C,B,'#7cc0ea',8);ligne(C,D,'#7cc0ea',8);ligne(C,G,HP,9);
const v=(P,t0,n,s,r,c)=>{const k=f(t0);if(k>0)flux(C,P,u,n,s,r,c,k)};v(A,.6,8,.3,4,'#6b7f74');v(B,2.2,9,.3,4,BL);v(D,4.4,5,.4,4,BL);v(G,5.8,24,.22,4.4,HP);v(I,8.6,12,.6,3.4,HP);v(R1,10.4,8,.7,3.4,BL);v(R2,10.4,8,.7,3.4,BL);
if(lg){et('Bac sale',.60,.90,pr(18,-5.6,-10),'#51645a',.3);et('Pompe de transfert',.46,.74,pr(8,-2,3),C.CO.g,.8,8);et('Filtre fin : 5 à 20 µm',.40,.30,pr(-2,-3.4,10),'#1f5fa8',1.8);et('Bac propre',.22,.90,pr(-20,-5.6,-10),HP,3.4);et('Pompe haute pression',.13,.33,pr(-26,-3,6),C.CO.o,5.2);et('70 bar et plus',.36,.24,pr(-6,0,41),HP,6.4);et('Joint tournant',.88,.22,pr(24.4,0,35.6),'#80602c',7.6);et('Broche percée',.90,.40,pr(26,-2,24),GR,8.6);et('Foret à trous d’huile',.90,.56,pr(22.8,-.6,8),HP,9.8);et('Tamis : gros copeaux',.90,.76,pr(29,-5.4,-3.4),GR,12.4)}
else{const S=[['Bac sale',.72,.90,pr(18,-5.6,-10),'#51645a',.3,3],['Filtre fin',.45,.34,pr(-2,-3.4,10),'#1f5fa8',1.8,5],['Bac propre',.24,.90,pr(-20,-5.6,-10),HP,3.4,7],['Pompe HP',.17,.42,pr(-26,-3,6),C.CO.o,5.2,9],['Joint tournant',.68,.22,pr(22,0,37),'#80602c',7.6,12],['Foret',.88,.60,pr(22.8,-.6,8),HP,9.8,15],['Tamis',.86,.86,pr(29,-5.4,-3.4),GR,12.4]];S.forEach(s=>et(...s))}return}
const {z,w}=q,pt=pr(0,-.4,z+.4),pf=max(0,-z)*2.5/10,ld=(max(0,-z)/4);
if(id=='ex'){const I=champ(C,'ex',z);C.ti('Arrosage externe : champ thermique',lg?(ld<1?'Trou court : le fluide atteint encore la pointe':'Trou profond : les copeaux repoussent le fluide'):'');echelle(C,I);
const b=pr(-8.5,-3,8.5),s=pr(-2.3,-.6,.2),k=1-cl((ld-.4)/1.6,0,1);flux(C,[b,pr(-5.4,-2,4.6),s],u,11,1.2,4,BL);flux(C,[s,pr(-5,-1.5,.1),pr(-9,-1.5,.1),pr(-9.3,-1.5,-8)],u,12,.7,3.6,BL,.85);flux(C,[pr(1.5,-1.6,.4),pr(5,-1.5,.1),pr(9,-1.5,.1),pr(9.3,-1.5,-8)],u,10,.7,3.6,BL,.85);
if(z<-.6)for(const j of[0,1]){const L=P0(C,gouj(j,z,w,.2).filter(p=>p[1]<.4).reverse());const zz=lp(z+.4,-1.6,1-k);flux(C,P0(C,[[j?1.8:-1.8,-.9,0],[j?1.8:-1.8,-.9,zz]]),u,max(1,Math.round(5*k)+1),.8,3.2,BL,.8)}
if(lg){C.et('Buse, 1 à 5 bar',.16,.22,pr(-11,-3,11),BL,f(.4));C.et('Pointe peu mouillée',.80,.80,pt,RO,f(6));C.et('Les copeaux remontent',.80,.42,pr(1.8,-1,2.4),GR,f(3.4))}else C.et('Buse',.30,.20,pr(-10,-3,10),BL,f(.4));
carte(C,[['Profondeur',fr(ld)+' × D',C.CO.b],['Maximum TA6V',tmx(I,0),RO],['Maximum Al 2024',tmx(I,1),C.CO.b]]);return}
const mq=id=='mq',c=mq?MQ:HP,I=champ(C,mq?'mq':'ce',z);C.ti(mq?'Microlubrification : champ thermique':'Centre outil : champ thermique',lg?(mq?'Un brouillard d’air et d’huile sort à la pointe':'Le fluide sort près des arêtes et remonte avec les copeaux'):'');echelle(C,I);
for(const j of[0,1]){const L=P0(C,hel(j,z,w));ligne(C,L,mq?'#b9dba5':'#8fd0f2',mq?4:6,.7);flux(C,L,u,mq?16:13,.8,mq?2:3.2,c,mq?.8:1);const x=j?1:-1,S=z<0?[pr(.9*x,-.6,z+.3),pr(1.9*x,-.8,z+.9),pr(1.9*x,-.9,.2),pr((mq?3.4:5)*x,-1.5,mq?4:2.6),pr((mq?6:9)*x,-1.5,mq?6:.2)]:[pr(.9*x,-.6,z+.3),pr(3*x,-1,0),pr(9*x,-1.4,0)];flux(C,S,u+j*.3,mq?18:14,mq?.9:1.1,mq?1.9:3.8,c,mq?.65:.95)}
if(lg){C.et('Canal en hélice',.18,.30,pr(-.9,-.5,z+12),c,f(.6));C.et(mq?'Peu de refroidissement':'Pointe arrosée en continu',.80,.80,pt,mq?RO:c,f(3));C.et('Copeaux chassés vers le haut',.80,.42,pr(2,-1,2),GR,f(4))}
carte(C,[['Profondeur',fr(ld)+' × D',C.CO.b],['Maximum TA6V',tmx(I,0),RO],['Maximum Al 2024',tmx(I,1),C.CO.b]])};
window.FLUIDES=sel=>window.__fl=app(sel,{src:[['assets/foret-seul.js?v=1','FORET'],['assets/outils-percage.js?v=2','OPERC'],['assets/perc-thermique.js?v=1','PTHERM']],aria:'Les fluides de coupe en 3D : quatre familles, arrosage externe et par le centre dans le TA6V, microlubrification, températures et circuit haute pression.',note:'Glissez sur la vue pour la tourner. Schéma simplifié : les canaux, et les jets sont grossis. Le champ thermique vient d’un calcul approché, fait séparément pour chaque métal.',etapes:E,camera,scene,dessus,ha:.6,ratio:.72,trans:.8,lum:{c:[0,2,4],r:40,dir:[-.45,-.8,.8]}})})();
