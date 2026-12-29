/* Champ thermique approché pendant le perçage : conduction axisymétrique, différences finies explicites.
   Deux pièces calculées séparément (TA6V et Al 2024), même foret et même réglage. Longueurs en mm, temps en s. */
(()=>{const {exp,floor,min,max,tan,PI}=Math;
const RF=5,H=35,RX=22.5,VF=127.3/60,CO=RF*tan(20*PI/180),T0=20;
/* k W/(m.K), rho kg/m3, c J/(kg.K), P puissance de coupe W (kc × débit de copeaux), f part entrant dans la pièce */
const MAT={ti:{k:7,rho:4430,c:560,P:470,f:.65},al:{k:121,rho:2780,c:900,P:250,f:.65}};
/* échange avec le fluide, W/(m2.K) : dessus, paroi du trou à la profondeur p, fond */
const MODE={ex:{s:3000,w:p=>3000*exp(-p/5),b:p=>3000*exp(-p/5)},ce:{s:3000,w:()=>8000,b:()=>8000},mq:{s:100,w:()=>300,b:()=>300}};
const calcul=(mat,mode,pf=31.5,NF=42)=>{const DX=mat=='al'?1.25:.5,NR=RX/DX,NZ=H/DX,m=MAT[mat],e=MODE[mode],a=m.k/(m.rho*m.c)*1e6,dt0=.2*DX*DX/a,n=NR*NZ,T=new Float32Array(n).fill(T0),U=new Float32Array(n),F=[],tf=pf/VF,dtF=tf/NF,sub=Math.ceil(dtF/min(dt0,.02)),dt=dtF/sub,g=a*dt/(DX*DX),hc=dt/(m.rho*m.c*DX*1e-3),nr=RF/DX;
const Q=m.P*m.f,pw=.35,qb=(1-pw)*Q/(PI*RF*RF*1e-6),lb=2,qw=pw*Q/(2*PI*RF*lb*1e-6),top=new Int16Array(NR);let mx=T0;
const front=d=>{for(let i=0;i<NR;i++)top[i]=i<nr?max(0,min(NZ,floor((d-(i+.5)*DX*tan(20*PI/180))/DX+.5))):0};
const cap=()=>{const o=new Float32Array(n);for(let j=0;j<NZ;j++)for(let i=0;i<NR;i++)o[j*NR+i]=j<top[i]?-1:T[j*NR+i];F.push(o)};front(0);cap();
const cp=new Float32Array(NR),cm=new Float32Array(NR);for(let i=0;i<NR;i++){cp[i]=g*(i+1)/(i+.5);cm[i]=g*i/(i+.5)}
for(let q=0;q<NF;q++){for(let s=0;s<sub;s++){const d=VF*(q*dtF+(s+1)*dt);front(d);
for(let j=0;j<NZ;j++){const o=j*NR,y=(j+.5)*DX,hw=e.w(y),i0=j<top[0]?0:0;for(let i=i0;i<NR;i++){if(j<top[i])continue;const k=o+i,t=T[k];let v=t;
if(i<NR-1)v+=cp[i]*(T[k+1]-t);
if(i>0){if(j>=top[i-1])v+=cm[i]*(T[k-1]-t);else{const w=hc*i/(i+.5);v-=w*min(hw,1/(DX*.5e-3/m.k))*(t-T0);if(i==nr&&y>d-CO-lb&&y<=d-CO)v+=w*qw}}
if(j<NZ-1)v+=g*(T[k+NR]-t);
if(j>top[i])v+=g*(T[k-NR]-t);else if(i<nr&&d>.2){v+=hc*(qb-e.b(y)*(t-T0))}else v-=hc*e.s*(t-T0);
U[k]=v}}
T.set(U);for(let k=0;k<n;k++)if(U[k]===0)T[k]=T0}
cap()}return{F,NF,pf,NR,NZ,DX,tf}};
/* température au rayon r et à la profondeur y, foret enfoncé de d ; les mailles déjà coupées sont ignorées */
const lire=(R,d)=>{const x=max(0,min(R.NF-1e-6,d/R.pf*R.NF)),k=floor(x),w=x-k,A=R.F[k],B=R.F[k+1],{NR,NZ,DX}=R,G=new Float32Array(NR*NZ);for(let i=0;i<G.length;i++){const a=A[i],b=B[i];G[i]=a<0?-1:b<0?a:a+(b-a)*w}
for(let i=0;i<NR;i++)for(let j=NZ-2;j>=0;j--)if(G[j*NR+i]<0&&i<RF/DX)G[j*NR+i]=G[(j+1)*NR+i];return(r,y)=>{const a=max(0,min(NR-1.001,r/DX-.5)),b=max(0,min(NZ-1.001,y/DX-.5)),i=floor(a),j=floor(b),u=a-i,v=b-j,o=j*NR+i;let i0=i;if(r>RF&&(i+.5)*DX<RF&&y<d-CO)return G[o+1]*(1-v)+G[o+1+NR]*v;return(G[o]*(1-u)+G[o+1]*u)*(1-v)+(G[o+NR]*(1-u)+G[o+NR+1]*u)*v}};
const NIV=[30,40,60,80,110,150,200,250,300],COL=[[28,52,120],[38,96,170],[58,148,196],[104,190,190],[168,214,150],[232,222,110],[246,178,70],[232,116,48],[200,52,38],[130,14,40]];
const PX=6,W=RX*PX,HH=H*PX;let cv=null,im=null;
/* image du champ : TA6V à gauche, Al 2024 à droite */
const image=(mode,d)=>{const f=[lire(get('ti',mode),d),lire(get('al',mode),d)];if(!cv){cv=document.createElement('canvas');cv.width=2*W;cv.height=HH;im=cv.getContext('2d').createImageData(2*W,HH)}const D=im.data,M=[T0,T0],tg=tan(20*PI/180);for(let j=0;j<HH;j++){const y=(j+.5)/PX;for(let i=0;i<2*W;i++){const x=(i+.5)/PX-RX,r=Math.abs(x),s=x<0?0:1,o=4*(j*2*W+i);if(r<RF&&y<d-r*tg){D[o+3]=0;continue}const t=f[s](r,y);if(t>M[s])M[s]=t;let k=0;while(k<9&&t>=NIV[k])k++;const c=COL[k];D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}}cv.getContext('2d').putImageData(im,0,0);return{cv,max:M,NIV,COL}};
const memo={};const get=(a,b)=>memo[a+b]=memo[a+b]||calcul(a,b);window.PTHERM={MAT,calcul,lire,image,get}})();
