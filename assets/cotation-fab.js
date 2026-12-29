/* Cotation de fabrication : chaînes de cotes, dispersions, petits déplacements. S'appuie sur scene3d.js, rev3d.js et flasque-3d.js */
(()=>{const {app,M,T,RX,RY,RZ,es,cl,lp}=S3D,{rev,boite}=R3,{PI,sin,cos,abs,min,max,hypot,round,sqrt,floor}=Math,D2=PI/180;
const VI='#6a3fb5',BB='#1f5f9e',OR='#b45309',VE='#1d7a35',RO='#c81e1e',GR='#4a5768',NO='#1b2430';
const AC=[.76,.80,.86],BR=[.62,.52,.44],RL=[.86,.78,.58],RI=[.92,.93,.95],EN=[.50,.78,.58],RU=[.93,.66,.44],AN_=[.28,.33,.40],CA=[.66,.54,.84],MO=[.52,.58,.66],BU=[.26,.62,.38],OU=[.95,.74,.20],US=[.80,.84,.88],FO=[.45,.48,.52];
const f=(v,n=1)=>{const s=v.toFixed(n).replace('.',',').replace('-','−');return /^−0(,0*)?$/.test(s)?s.slice(1):s};
/* ---------- arbre 8 : segments [x0, x1, rayon] ---------- */
const SEG=[[0,1.8,6],[1.8,2.9,5.75],[2.9,15,6],[15,38.5,9.015],[38.5,50,6],[50,76.6,5.5],[76.6,77.7,5.25],[77.7,81,5.5]],SX=[0,0,1.8,15,38.5,50,77.7,81];
const prof=(S)=>{const P=[[S[0][0],0]];for(const[a,b,r]of S)P.push([a,r],[b,r]);P.push([S[S.length-1][1],0]);return P};
const plein=(S)=>rev(prof(S),{plein:1,id:2,n:48}),demi=(S,c=12)=>rev(prof(S),{cap:c,id:2}),bague=(x0,x1,r0,r1,h=1)=>rev([[x0,r0],[x0,r1],[x1,r1],[x1,r0]],h?{cap:12,id:2}:{plein:1,id:2,n:48});
const bille=(h)=>{const P=[];for(let i=0;i<=14;i++)P.push([-2.55*cos(i*PI/14),2.55*sin(i*PI/14)]);return rev(P,h?{cap:2,id:2,n:16}:{plein:1,id:2,n:20,ar:0})};
const O0=T(-40.5,0,0);
const roul=(D,O,k,x,m)=>{D[k+'i']=bague(x,x+10,6,8.9);D[k+'e']=bague(x,x+10,13.3,16);D.bi=bille(0);D.bh=bille(1);O.push({b:k+'i',co:RL,M:m},{b:k+'e',co:RL,M:m});for(let j=0;j<=4;j++){const t=j*PI/4;O.push({b:j%4?'bi':'bh',co:RI,M:M(m,T(x+5,11.1*sin(t),11.1*cos(t)))})}};
const JX=1.5;/* jeu dessiné, mm */
const monte=(D,O,k,m=O0)=>{/* k : pièces posées, 0 à 1 */const g=(i)=>es(k,i*.12,i*.12+.28),ps=(x,q)=>M(m,T(x*(1-q),0,0));D.ar=plein(SEG);O.push({b:'ar',co:AC,M:m});
const q=[g(0),g(1),g(2),g(3),g(4),g(5)];if(q[0]>.01)roul(D,O,'r1',5,ps(-40,q[0]));if(q[1]>.01)roul(D,O,'r2',38.5,ps(70,q[1]));
if(q[2]>.01){D.en=bague(48.5,66.4,6.05,8.6);O.push({b:'en',co:EN,M:ps(60,q[2])});D.ca=bague(2.9,5,6.05,8.7);O.push({b:'ca',co:CA,M:ps(-34,q[2])})}
if(q[3]>.01){D.ro=bague(66.4,76.6,5.5,20);O.push({b:'ro',co:RU,M:ps(50,q[3])})}
if(q[4]>.01){D.a1=bague(1.85-JX*.3,2.85-JX*.3,5.75,7.8);O.push({b:'a1',co:AN_,M:ps(-26,q[4])});D.a2=bague(76.65+JX*.3,77.65+JX*.3,5.25,7.2);O.push({b:'a2',co:AN_,M:ps(30,q[4])})}};
/* mandrin : trois mors et butée */
const mors=(D,O,m,x0,x1,r,al=1)=>{D.mo=boite(x0,x1,-5,5,r,r+13,6);for(const a of[0,120,240])O.push({b:'mo',co:MO,M:M(m,RX((a+60)*D2)),al})};
/* ---------- flasque : A en z = 0 dans son repère ---------- */
const NF=['peau','peau2','A','B','mo','ep','bo','al','a80','C','tr'];
const piece=(O,m,{h=0,col={},al=1}={})=>{for(const n of NF)O.push({b:'f_'+n,co:col[n]||(n=='peau'?FO:US),M:m,al,...(h?{fy:0}:{})});if(h)O.push({b:'fh_cap',co:[.74,.78,.83],M:m,al})};
const AP=[90,210,330],pol=(a,r)=>[r*cos(a*D2),r*sin(a*D2)],R=90;
/* torseur : e en µm, longueurs en mm ; translations en µm, rotations en mrad */
const tors=(e,ph=60)=>{const w=(e[0]+e[1]+e[2])/3,a=(2*e[0]-e[1]-e[2])/(3*R),b=(e[1]-e[2])/(sqrt(3)*R),up=-(e[3]+e[4])/(2*cos(ph*D2)),vp=-(e[3]-e[4])/(2*sin(ph*D2)),u=up-4*b,v=vp+4*a,g=-(u+24*b+(e[5]||0))/115;return{u,v,w,a,b,g,up,vp}};
const K=1;/* 1 mm dessiné = 1 µm */
const MT=(q,k=K)=>M(T(0,0,40),T(q.u*k,q.v*k,q.w*k),RZ(q.g*k),RY(q.b*k),RX(q.a*k),T(0,0,8));
const PI_=[.86,.62,.24];
const montage=(D,O,e=[0,0,0,0,0,0],ph=60,k=()=>1)=>{D.pal=rev([[-16,0],[-16,150],[0,150],[0,0]],{plein:1,id:6,n:72});O.push({b:'pal',co:[.52,.58,.66],M:RY(-PI/2)});
D.app=rev([[0,0],[0,9],[36,9],[40,5],[40,0]],{plein:1,id:2,n:30});AP.forEach((a,i)=>{const q=k(i);if(q<.01)return;const[x,y]=pol(a,R);O.push({b:'app',co:PI_,M:M(T(x,y,e[i]*K+70*(1-q)),RY(-PI/2)),al:min(1,q*1.6)})});
D.pio=rev([[0,0],[0,8],[46,8],[47,7],[47,0]],{plein:1,id:2,n:30});[ph,-ph].forEach((a,j)=>{const q=k(3+j);if(q<.01)return;const[x,y]=pol(a,108-e[3+j]*K);O.push({b:'pio',co:[.30,.55,.84],M:M(T(x,y,70*(1-q)),RY(-PI/2)),al:min(1,q*1.6)})});
const q=k(5);if(q>.01){D.pi6=rev([[0,0],[0,8],[71,8],[72,7],[72,0]],{plein:1,id:2,n:30});O.push({b:'pi6',co:[.90,.50,.22],M:M(T(28-(e[5]||0)*K,-115,70*(1-q)),RY(-PI/2)),al:min(1,q*1.6)})}};
/* ---------- étapes ---------- */
const E=[
{id:'je',n:'Le jeu',d:13,v:.92,x:'<b>Un jeu de montage est nécessaire.</b> Deux anneaux élastiques arrêtent les pièces montées sur l’arbre 8. Si le jeu est négatif, l’anneau n’entre pas dans sa gorge. S’il est trop grand, la roue se déplace et bat. Les jeux sont agrandis.'},
{id:'ch',n:'La chaîne de cotes',d:15,v:.95,x:'<b>La chaîne va de contact en contact, avec une seule cote par pièce.</b> Ici, le jeu J2 dépend de cinq pièces. Une cote directe sur l’arbre, de la face du pignon à la gorge, donne la chaîne la plus courte.'},
{id:'p1',n:'Phase 10',d:14,v:.62,x:'<b>Phase 10 : on tourne le côté droit.</b> La barre est en butée sur sa face sciée. Les surfaces 4, 5, 6 et 7 sont faites dans la même prise : leurs écarts entre elles ne dépendent pas de la butée. Les passes sont regroupées en une seule.'},
{id:'p2',n:'Le retournement',d:16,v:.72,x:'<b>Phase 20 : on retourne la pièce.</b> Toute cote entre une surface déjà faite et une surface nouvelle passe maintenant par la butée. Le choix de cet appui décide de la précision. Ici, on s’appuie sur la surface 4.'},
{id:'di',n:'Les dispersions',d:17,v:.93,x:'<b>D’une pièce à l’autre, chaque surface bouge un peu dans la machine.</b> L’étendue de ce mouvement est sa dispersion Δl. Pour la cote 3-4, on additionne la dispersion de l’appui et celle de l’outil : 0,03 + 0,04 = 0,07 mm. Écarts très agrandis.'},
{id:'bu',n:'Choisir la butée',d:15,v:.93,x:'<b>Même machine, même outil, deux résultats.</b> En butée sur 7, la cote 23,5 h11 traverse quatre dispersions : 0,15 pour 0,13 autorisé. En butée sur 4, elle n’en traverse que deux : 0,07. On s’appuie donc sur la surface d’où part la cote.'},
{id:'fl',n:'Six contacts',d:14,v:.93,x:'<b>Le flasque repose sur six contacts.</b> Trois appuis sur A l’orientent, deux pions sur B le centrent, un pion contre la patte l’arrête en rotation. Leur position angulaire est simplifiée ici par rapport au fil rouge.'},
{id:'to',n:'Petits déplacements',d:17,v:.55,x:'<b>Un copeau de 10 µm sous l’appui 1, et toute la pièce bouge.</b> Elle monte et elle s’incline. Trois translations et trois rotations décrivent ce mouvement : c’est le torseur des petits déplacements. Déplacements agrandis 1 000 fois.'},
{id:'ax',n:'Effet sur l’alésage',d:14,v:.9,x:'<b>L’alésage suit l’axe de l’outil, pas la normale à A.</b> Une fois la pièce libérée, il est donc incliné par rapport à A. Pour 10 µm sous un appui, l’erreur est de 2,2 µm sur 30 mm de long, pour 20 µm autorisés.'},
{id:'bt',n:'Le budget',d:14,v:.95,x:'<b>On additionne tous les effets au pire des cas.</b> Avec les seuls pions, l’axe peut s’écarter de 26,9 µm au rayon, pour 20 autorisés. La cause principale est la variation du diamètre B. Palper B en machine la supprime.'}];
const alea=n=>{const x=sin(n*127.1+4.7)*43758.5;return x-floor(x)-.5};
const rond=(C,t,p,c=VI,al=1)=>{if(al<.02)return;const{X,lg}=C,r=lg?14:10.5;X.globalAlpha=al;X.fillStyle=c;X.strokeStyle='#fff';X.lineWidth=2;X.beginPath();X.arc(p[0],p[1],r,0,7);X.fill();X.stroke();X.fillStyle='#fff';X.font=`700 ${lg?15:12}px Inter,system-ui,sans-serif`;X.textAlign='center';X.textBaseline='middle';X.fillText(t,p[0],p[1]+1);X.globalAlpha=1};
const P=(C,x,z,y=0)=>C.pr(x-40.5,y,z),PR=(C,x,z)=>C.pr(40.5-x,0,z);
const co=(C,p,q,t,c,al=1,dy=0,s2=1)=>{if(al<.02)return;const X=C.X,k=C.lg?11:8;X.globalAlpha=al;const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];C.tr([m,q],c,2.2,[],k);C.tr([m,p],c,2.2,[],s2?k:0);if(t)C.tx(t,m[0],m[1]+(dy||(C.lg?16:12)),c,'center',C.lg?15:11.5);X.globalAlpha=1};
const xt=(u,a,b,x0,x1)=>lp(x0,x1,cl((u-a)/(b-a),0,1));
const app1=sel=>window.__cof=app(sel,{src:[['assets/flasque-3d.js?v=6','FLAS']],note:'Glissez sur la vue pour la tourner. Jeux, écarts et inclinaisons agrandis. Tolérances et dispersions : valeurs d’exercice, à mesurer sur votre machine.',etapes:E,aria:'Du jeu fonctionnel à la cote de fabrication : chaîne de cotes, tournage avec retournement, dispersions, puis petits déplacements d’un flasque, en 3D.',ratio:.8,trans:.9,ha:.5,lum:{c:[0,0,0],r:75,dir:[-.45,-.80,.92]},
camera(e,u,C){const l=C.lg,i=e.id,Q=(c,d,y,p,sx=0,sy=0)=>({c,d:l?d:d*.92,y,p,sx,sy});
if(i=='je')return Q([0,0,0],172,-.34+.05*sin(u*.5),.26,0,.02);
if(i=='ch')return Q([0,0,-7],176,-.10,.12,0,l?.16:.18);
if(i=='p1')return Q([0,0,0],190,-.28,.26,0,.02);
if(i=='p2')return Q([0,0,0],190,-.28,.26,0,.02);
if(i=='di')return Q([0,0,4],172,-.06,.10,0,.10);
if(i=='bu')return Q([0,0,0],172,-.10,.12,0,l?.30:.30);
if(i=='fl')return Q([0,-6,34],640,-.55+.05*sin(u*.5),.62,0,.02);
if(i=='to')return Q([0,4,44],600,2.45+.06*sin(u*.4),.34,l?-.14:0,l?0:.12);
if(i=='ax')return Q([0,0,54],430,-.06,.14,l?-.16:0,l?0:.12);
return Q([0,0,44],600,-.5,.5)},
scene(e,u,C){const D={},O=[],t=[],i=e.id,z={};
if(i=='je')monte(D,O,es(u,.6,9)*1.02);
if(i=='ch')monte(D,O,1.02);
if(i=='p1'){const xc=u<1.6?83:xt(u,1.6,9.6,83,38.5),L=82.4,S=[[-.7,min(38.5,L),10]];if(xc>38.6)S.push([38.5,min(xc,L),10]);for(const[a,b,r]of SEG)if(b>38.6){const x0=max(a,xc,38.5);if(b-x0>.03)S.push([x0,b,r])}
D.ba=plein(S);const m=M(O0,RX(u*3));O.push({b:'ba',co:AC,M:m});mors(D,O,m,1,29,10);D.bt=bague(-8,-.8,0.01,6,0);O.push({b:'bt',co:BU,M:O0});
const q=es(u,.6,1.6),r=xc>50?5.5:6,rr=u>9.8?lp(r,24,es(u,9.8,11)):lp(24,r,q);D.ou=boite(xc,xc+9,-3,3,rr,rr+3.2,6);D.po=boite(xc+1.5,xc+13,-4,4,rr+2,rr+30,6);O.push({b:'ou',co:OU,M:M(O0,RX(55*D2))},{b:'po',co:MO,M:M(O0,RX(55*D2))});z.xc=xc}
if(i=='p2'){const g=es(u,1.2,4),ang=PI*g,fin=u<5.6?84:xt(u,5.6,11.6,0,1),/* usinage de 1 vers 3, puis le grand diamètre */xc=u<5.6?-1:xt(u,5.6,11.6,-1,38.3);
const S=[];for(const[a,b,r]of SEG){if(a>=38.5){S.push([a,b,r]);continue}const c=min(b,max(a,xc));if(c-a>.03)S.push([a,c,r]);if(b-c>.03)S.push([c,b,10])}const x0=xc<0?-.7:0;S[0]=[x0,S[0][1],S[0][2]];D.ba=plein(S);
const h=22*sin(PI*g),m=M(T(0,0,h),RY(ang),RX(u>5?u*3:0),O0);O.push({b:'ba',co:AC,M:m});z.g=g;z.xc=xc;
const s=es(u,4,4.8);if(s>.02){const mm=M(RY(PI),RX(u>5?u*3:0),O0);mors(D,O,mm,39.3,49.6,6+14*(1-s),min(1,s*1.4));D.bt=rev([[38.6,6.2],[38.6,12],[42.2,12],[42.2,6.2]],{plein:1,id:2,n:48});O.push({b:'bt',co:BU,M:M(RY(PI),O0),al:min(1,s)})}
if(xc>=0){const r=xc>15?9.015:6,rr=u>11.8?lp(r,26,es(u,11.8,13)):r;D.ou=boite(-xc-0,-xc+9,-3,3,rr,rr+3.2,6);D.po=boite(-xc+1.5,-xc+13,-4,4,rr+2,rr+30,6);const m2=M(T(40.5,0,0),RX(55*D2));O.push({b:'ou',co:OU,M:m2},{b:'po',co:MO,M:m2})}}
if(i=='di'){const n=min(24,floor(max(0,u-1.2)/.55)),q=[alea(n)*6,alea(n+60)*8];z.n=n;z.q=q;const S=[[0+q[0]*0+0,1.8,6],...SEG.slice(1)].map(a=>a.slice());const dx=q[0],d3=q[1];/* 4 décalée de dx, 3 de d3 */const sh=x=>x<=15?x-d3:x-dx;const S2=S.map(([a,b,r])=>[a<=15&&b<=15?a-d3:sh(a),sh(b),r]);S2[3]=[15-d3,38.5-dx,9.015];D.ba=plein(S2);O.push({b:'ba',co:AC,M:M(RY(PI),O0)});D.bt=rev([[41.8,6.4],[41.8,13],[45.3,13],[45.3,6.4]],{plein:1,id:2,n:48});O.push({b:'bt',co:BU,M:M(RY(PI),O0)})}
if(i=='bu'){D.ar=plein(SEG);const m=M(RY(PI),O0);O.push({b:'ar',co:AC,M:m});const k=u<7;z.k=k;if(k){D.bt=bague(81.2,87,.01,5,0)}else D.bt=rev([[38.7,6.3],[38.7,13],[42.5,13],[42.5,6.3]],{plein:1,id:2,n:48});O.push({b:'bt',co:BU,M:m})}
if(['fl','to','ax'].includes(i))z.lum={c:[0,0,40],r:215,dir:i=='to'?[.45,.70,.92]:[-.45,-.70,.92]};
if(i=='fl'){const k=j=>es(u,.6+j*.55,1.5+j*.55),q=es(u,4.8,6.6);montage(D,O,[0,0,0,0,0,0],60,k);if(q>.01)piece(O,M(T(0,0,95*(1-q)),MT(tors([0,0,0,0,0,0]))),{al:min(1,q*1.5),col:{A:[.50,.36,.80],B:[.20,.48,.82]}});z.q=q}
if(i=='to'){const a=10*es(u,1.6,4.5)*(1-es(u,13.5,15.5)),q=tors([a,0,0,0,0,0]);montage(D,O);if(a>.05){const[x,y]=pol(90,R);D.cp=rev([[0,0],[0,6],[a*K,6],[a*K,0]],{plein:1,id:2,n:24});O.push({b:'cp',co:[.88,.32,.12],M:M(T(x,y,40),RY(-PI/2))})}piece(O,MT(q),{col:{al:[.26,.66,.40]}});z.a=a;z.tq=q}
if(i=='ax'){const q=tors([10,0,0,0,0,0]),lib=es(u,6,8.4),m=M(T(0,0,40),RX(q.a*K*1.6*(1-lib)),T(0,0,8));z.m=m;z.lib=lib;z.th=q.a*K*1.6;/* coupe vue suivant x */const c=M(T(0,0,40),RZ(PI/2),T(0,0,8));z.mc=M(T(0,0,40),RY(-z.th*(1-lib)),T(0,0,8));piece(O,M(z.mc,I0),{h:1,col:{al:[.26,.66,.40],A:[.50,.36,.80]}});D.cyl=rev([[4,0],[4,2.2],[62,2.2],[62,0]],{plein:1,id:2,n:20});O.push({b:'cyl',co:[.80,.16,.13],M:M(z.mc,T(0,0,-8),RY(z.th),RY(-PI/2)),al:.95})}
if(i=='bt')z.ns=1;
z.o=O;z.t=t;z.dyn=D;return z},
dessus(e,u,C,z){const{X,lg}=C,i=e.id,a=(t0,d=.6)=>es(u,t0,t0+d);
if(i=='je'){C.ti('L’arbre 8 et ses pièces',lg?'Tout est poussé vers le pignon : le jeu reste contre chaque anneau':'Le jeu reste contre chaque anneau');C.et('Roulement',.17,.20,P(C,10,15),OR,a(3.4)*(1-a(7.6)));C.et('Entretoise',.60,.20,P(C,58,8.6),VE,a(5)*(1-a(7.6)));C.et('Roue 11',.84,.20,P(C,71,19),OR,a(6)*(1-a(7.6)));C.et('Jeu J1',lg?.13:.16,.86,P(C,2.6,-7),RO,a(8.4));C.et('Jeu J2',lg?.87:.84,.86,P(C,76.8,-7),RO,a(9))}
if(i=='ch'){C.ti('La chaîne de cotes du jeu J2',lg?'De contact en contact, une cote par pièce':'');const y=lg?-25:-26,y2=lg?-32:-36;for(const[x,t]of[[38.5,1],[48.5,2.6],[66.4,4],[76.6,5.4],[78.1,1]]){X.globalAlpha=.5*a(t);C.tr([P(C,x,-6),P(C,x,y2-1)],GR,1);X.globalAlpha=1}
co(C,P(C,38.5,y),P(C,77.7+JX*.3,y),lg?'39,1 +0,28/0 : une seule cote sur l’arbre':'39,1 : arbre',BB,a(1),-(lg?14:11),0);const L=[[48.5,38.5,lg?'B = 10':'10',2.6],[66.4,48.5,lg?'L = 17,9':'17,9',4],[76.6,66.4,lg?'l = 10,2':'10,2',5.4]];for(const[p,q,t,s]of L)co(C,P(C,q,y2),P(C,p,y2),t,VE,a(s),0,0);
X.globalAlpha=a(7);C.tx('J2',P(C,79.6,y2)[0]+(lg?8:4),P(C,79.6,y2)[1],RO,'left',lg?18:14);X.globalAlpha=1;if(u>8.4){X.globalAlpha=a(8.4);const w=lg?330:226;C.ca(lg?14:6,C.H-(lg?162:112),w,[['J2 = 39,1 − (B + L + l + e)','',NO],['Jeu minimal','0',VE],['Jeu maximal','0,60',VE],['Avec 3 cotes sur l’arbre','0,78',RO]],'Au pire des cas');X.globalAlpha=1}}
if(i=='p1'){C.ti('Phase 10 : le côté droit',lg?'Butée sur la face sciée, trois mors sur la barre':'Butée sur la face sciée');C.et('Butée',.10,.84,P(C,-4,-5),VE,a(.8));for(const[n,t]of[[7,2],[6,2.5],[5,7],[4,9.4]])rond(C,String(n),P(C,SX[n]+(n==7?2:n==6?-1.6:0),15),VI,a(t,.4))}
if(i=='p2'){C.ti(z.g<.99?'On retourne la pièce':'Phase 20 : le côté gauche',z.g<.99?'':lg?'Butée sur la surface 4, mors doux sur Ø 12':'Butée sur la surface 4');if(z.g>.99){C.et('Butée sur 4',lg?.30:.26,.86,PR(C,41,-11),VE,a(4.8));for(const[n,t]of[[1,5.8],[2,6.3],[3,8.4]])rond(C,String(n),PR(C,SX[n]+(n==1?-1.8:n==2?1.2:0),15),VI,a(t,.4));rond(C,'4',PR(C,38.5,17),VE,a(4.8,.4))}}
if(i=='di'){C.ti('Une série de pièces dans la même machine',z.n+' pièces usinées, écarts très agrandis');const bas=lg?-30:-34;for(let j=0;j<=z.n;j++){const p=alea(j)*6,q=alea(j+60)*8,h=bas+ (j%25)*.42;X.globalAlpha=.85;C.tr([PR(C,38.5-p,h-.3),PR(C,38.5-p,h+.3)],VE,lg?4:3);C.tr([PR(C,15-q,h-.3),PR(C,15-q,h+.3)],OR,lg?4:3);X.globalAlpha=1}
const F=(x,w,t,c,s)=>{const k=a(s);if(k<.02)return;X.globalAlpha=k;for(const v of[-w,w])C.tr([PR(C,x+v,bas-2),PR(C,x+v,14)],c,1.4,[5,4]);C.tx(t,...PR(C,x,17.5),c,'center',lg?16:12.5);X.globalAlpha=1};F(38.5,3,lg?'Appui 4 : 0,03':'0,03',VE,6);F(15,4,lg?'Surface 3 : 0,04':'0,04',OR,8);
if(u>11){X.globalAlpha=a(11);const w=lg?300:200;C.ca((C.W-w)/2,C.H-(lg?84:62),w,[['0,03 + 0,04','0,07 mm',NO],['Tolérance 23,5 h11','0,13 mm',VE]]);X.globalAlpha=1}}
if(i=='bu'){const k=z.k,v=k?u:u-7;C.ti(k?'Butée sur la surface 7':'Butée sur la surface 4','Cote étudiée : 23,5 h11, entre les surfaces 3 et 4');const b=(t,d=.5)=>es(v,t,t+d);rond(C,'3',PR(C,15,14),VI,1);rond(C,'4',PR(C,38.5,14),k?VI:VE,1);if(k)rond(C,'7',PR(C,84,10),VE,1);
const L=k?[['Δl3, usinage de 3','0,04',OR],['Δl7’, appui sur 7','0,03',VE],['Δl7, usinage de 7','0,04',OR],['Δl4, usinage de 4','0,04',OR]]:[['Δl3, usinage de 3','0,04',OR],['Δl4’, appui sur 4','0,03',VE]],n=L.filter((_,j)=>v>.6+j*.75);const y=lg?-20:-24;
if(k){co(C,PR(C,15,y),PR(C,81,y),'phase 20',OR,b(.6),-(lg?13:10),0);co(C,PR(C,81,y-7),PR(C,38.5,y-7),'phase 10',BB,b(2.1),-(lg?13:10),0)}else co(C,PR(C,15,y),PR(C,38.5,y),'phase 20',OR,b(.6),0,0);
const w=lg?330:236,fin=v>.8+L.length*.75;if(fin)n.push(k?['Somme','0,15 > 0,13 : refusé',RO,1]:['Somme','0,07 ≤ 0,13 : accepté',VE,1]);C.ca((C.W-w)/2,C.H-(lg?186:128),w,n,'Dispersions rencontrées')}
if(i=='fl'){C.ti('Le flasque sur ses six contacts',lg?'Trois appuis sur A, deux pions sur B, un pion contre la patte':'');AP.forEach((g,j)=>{const[x,y]=pol(g,R);rond(C,String(j+1),C.pr(x,y,z.q>.5?24:52),VE,a(1.2+j*.55,.4))});[60,-60].forEach((g,j)=>{const[x,y]=pol(g,112);rond(C,String(4+j),C.pr(x,y,60),BB,a(2.9+j*.55,.4))});rond(C,'6',C.pr(30,-115,86),OR,a(4,.4));if(u>7.4){X.globalAlpha=a(7.4);const w=lg?320:214;C.ca(C.W-w-(lg?14:6),C.H-(lg?132:94),w,[['1, 2, 3 bloquent','w, α, β',VE],['4, 5 bloquent','u, v',BB],['6 bloque','γ',OR]]);X.globalAlpha=1}}
if(i=='to'){C.ti('Un copeau sous l’appui 1','La pièce monte et s’incline, agrandi 1 000 fois');const[x,y]=pol(90,R),q=z.tq;C.et('Copeau : '+f(z.a,0)+' µm',lg?.20:.26,lg?.86:.26,C.pr(x,y,40+z.a/2),RO,a(1.8));const w=lg?300:206;C.ca(C.W-w-(lg?14:6),C.H-(lg?212:150),w,[['u, translation x',f(q.u)+' µm',GR],['v, translation y',f(q.v)+' µm',GR],['w, translation z',f(q.w)+' µm',BB,q.w>.1],['α, autour de x',f(q.a,3)+' mrad',RO,q.a>.002],['β, autour de y',f(q.b,3)+' mrad',GR],['γ, autour de z',f(q.g,3)+' mrad',GR]],'Torseur au centre de A')}
if(i=='ax'){C.ti(z.lib<.5?'Dans la machine : l’outil est vertical':'Pièce libérée, reposée sur A',lg?'Coupe du flasque, inclinaison très agrandie':'Inclinaison très agrandie');const p=v=>C.pr(...S3D.ap(z.mc,[0,-.5,v]));C.tr([p(-14),p(66)],VI,2,[9,5]);C.et('Normale à A',lg?.20:.24,.22,p(60),VI,a(.8));const q=v=>C.pr(...S3D.ap(M(z.mc,T(0,0,-8),RY(z.th)),[0,-.5,v]));C.et('Axe de l’alésage',lg?.62:.76,.22,q(58),RO,a(1.6));if(u>9){X.globalAlpha=a(9);const w=lg?320:220;C.ca(C.W-w-(lg?14:6),C.H-(lg?132:94),w,[['Angle','0,074 mrad',NO],['Sur 30 mm','Ø 2,2 µm',VE],['Autorisé','Ø 20 µm',GR]],'Perpendicularité');X.globalAlpha=1}}
if(i=='bt'){C.ti('Localisation de l’alésage','Écart de l’axe au rayon, au pire des cas (µm)');const L=[['Pions à 60°',[14.5,6,4,2.4],'26,9'],['Pions à 45°',[10.25,4.24,4,2.4],'20,9'],['Pions à 30°',[8.37,6,4,2.4],'20,7'],['B palpé',[0,3,4,2.4],'9,4']],Cc=[BB,VI,GR,OR],x0=lg?170:92,W=C.W-x0-(lg?70:44),y0=lg?108:76,h=(C.H-y0-(lg?120:88))/4,sx=v=>x0+v/28*W;
L.forEach(([n,v,s],j)=>{const k=a(1+j*1.6,1.2);if(k<.02)return;C.tx(n,x0-10,y0+h*(j+.5),NO,'right',lg?16:12);let x=0;v.forEach((q,m)=>{const g=min(q,max(0,k*28-x));if(g>0){X.fillStyle=Cc[m];X.fillRect(sx(x),y0+h*j+h*.2,sx(x+g)-sx(x)-1.5,h*.6);if(lg&&q>2&&k>.98){X.fillStyle='#fff';X.font='600 14px Inter,system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText(f(q),(sx(x)+sx(x+q))/2,y0+h*(j+.5)+1)}}x+=q});if(k>.98)C.tx(s,sx(x)+6,y0+h*(j+.5),x>20?RO:VE,'left',lg?17:13)});
X.globalAlpha=a(.6);C.tr([[sx(20),y0-4],[sx(20),y0+h*4+4]],RO,2,[7,5]);C.tx(lg?'limite : 20 µm':'limite 20',sx(20),y0+h*4+(lg?18:14),RO,'center',lg?15:12);const G=lg?[['Diamètre de B',BB],['Pions ou palpage',VI],['Machine',GR],['Basculement',OR]]:[['Ø B',BB],['Pions',VI],['Machine',GR],['Bascul.',OR]];const gw=C.W/4;G.forEach(([t,c],j)=>{const x=gw*j+(lg?24:8),y=C.H-(lg?34:22);X.fillStyle=c;X.fillRect(x,y-7,14,14);X.font=`600 ${lg?14:11.5}px Inter,system-ui,sans-serif`;X.textAlign='left';X.textBaseline='middle';X.fillStyle=NO;X.fillText(t,x+20,y+1)});X.globalAlpha=1}}});
const I0=T(0,0,0);
/* ---------- simulateur : e1 à e5 en µm, angle des pions ---------- */
const sim=sel=>{const R0=document.querySelector(sel),v={e:[0,0,0,0,0,0],ph:60,dr:0};R0.innerHTML='<div class="s3 sim"></div><div class="s3 reg"><div class="pr"></div><div class="rg"><button type="button" data-p="cop">Copeau sous 1</button><button type="button" data-p="dia">Diamètre B au maximum</button><button type="button" data-p="pire">Pire des cas</button><button type="button" data-p="zero">Tout à zéro</button></div><div class="tb-w" tabindex="0" role="region" aria-label="Résultats du simulateur"><table class="tb"><tbody></tbody></table></div></div>';
const A=window.__sim=app(sel+' .sim',{src:[['assets/flasque-3d.js?v=6','FLAS']],note:'Déplacements agrandis 1 000 fois. Glissez sur la vue pour la tourner.',etapes:[{id:'s',n:'',d:9,x:'Réglez les écarts : la pièce suit les six contacts.'}],aria:'Simulateur : le flasque sur ses six contacts, déplacé selon les écarts choisis.',ratio:.74,ha:.34,lum:{c:[0,0,40],r:215,dir:[.45,.70,.92]},camera:(e,u,C)=>({c:[0,-4,42],d:C.lg?560:600,y:2.45,p:.36}),
scene(){const D={},O=[],e=v.e.slice(),x=e.slice();x[3]+=v.dr;x[4]+=v.dr;const q=tors(x,v.ph);montage(D,O,e,v.ph);piece(O,MT(q),{col:{al:[.26,.66,.40]}});return{o:O,dyn:D,t:[]}},dessus(e,u,C){C.ti('Le flasque suit ses contacts',C.lg?'Agrandi 1 000 fois':'')}});
const L=[['e1','Appui 1',-15,15,.5],['e2','Appui 2',-15,15,.5],['e3','Appui 3',-15,15,.5],['e4','Pion 4',-15,15,.5],['e5','Pion 5',-15,15,.5],['dr','Rayon de B',-7.25,7.25,.25],['ph','Angle φ des pions',25,65,1]],pr=R0.querySelector('.pr');
L.forEach(([k,n,a,b,s])=>{const l=document.createElement('label');l.innerHTML=`${n} <output></output><input type="range" min="${a}" max="${b}" step="${s}" aria-label="${n}">`;pr.append(l);l.querySelector('input').oninput=ev=>{const w=+ev.target.value;if(k[0]=='e')v.e[k[1]-1]=w;else v[k]=w;maj()}});
const val=k=>k[0]=='e'?v.e[k[1]-1]:v[k];
const maj=()=>{L.forEach(([k],i)=>{const l=pr.children[i],w=val(k);l.querySelector('input').value=w;l.querySelector('output').textContent=k=='ph'?w+'°':(w>0?'+':'')+f(w,k=='dr'?2:1)+' µm'});const x=v.e.slice();x[3]+=v.dr;x[4]+=v.dr;const q=tors(x,v.ph),th=hypot(q.a,q.b),pe=30*th,ex=q.up+32*q.b,ey=q.vp-32*q.a,ex0=q.up+2*q.b,ey0=q.vp-2*q.a,lo=2*max(hypot(ex,ey),hypot(ex0,ey0));
R0.querySelector('tbody').innerHTML=[['Translation w, au centre de A',f(q.w)+' µm',''],['Rotations α et β',f(q.a,3)+' et '+f(q.b,3)+' mrad',''],['Décalage de l’axe au niveau des pions',f(q.up)+' et '+f(q.vp)+' µm',''],['Perpendicularité de l’alésage','Ø '+f(pe)+' µm',pe<=20?'conforme, Ø 20 autorisé':'refusé, Ø 20 autorisé'],['Localisation de l’alésage','Ø '+f(lo)+' µm',lo<=40?'conforme, Ø 40 autorisé':'refusé, Ø 40 autorisé']].map(([a,b,c])=>`<tr><th scope="row">${a}</th><td>${b}${c?` <b style="color:${c[0]=='c'?VE:RO}">${c}</b>`:''}</td></tr>`).join('');v.res={pe,lo};if(A.etat()[3])A.va(0,0)};
R0.querySelectorAll('.reg button').forEach(b=>b.onclick=()=>{const p=b.dataset.p;v.e=[0,0,0,0,0,0];v.dr=0;if(p=='zero')v.ph=60;if(p=='cop')v.e[0]=10;if(p=='dia')v.dr=7.25;if(p=='pire'){v.e=[-5,-5,5,3,3,0];v.dr=7.25}maj()});
maj();window.__simv=v;return v};
window.COF={anim:app1,sim,tors,E}})();
