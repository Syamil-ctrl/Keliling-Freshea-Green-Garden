// Mobil detail tinggi: bodi hasil tarikan penampang, cat berlapis bening, kaca, velg, lampu. Desain umum, tanpa merek.
// Koordinat lokal: x ke samping, y ke atas, z ke depan. Satuan meter.
window.FGGMobil=function(T){
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// kurva halus tanpa gelombang lewat titik-titik [z, nilai]
function kur(K){const n=K.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=K[i+1][0]-K[i][0];d[i]=(K[i+1][1]-K[i][1])/h[i]}m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return z=>{if(z<=K[0][0])return K[0][1];if(z>=K[n-1][0])return K[n-1][1];let i=0;while(z>K[i+1][0])i++;const t=(z-K[i][0])/h[i],a=t*t,b=a*t;return(2*b-3*a+1)*K[i][1]+(b-2*a+t)*h[i]*m[i]+(3*a-2*b)*K[i+1][1]+(b-a)*h[i]*m[i+1]}}
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
// bahan: warna, kasar, logam, lapisan bening, nyala, ikut warna cat, kena lubang roda
const M=(c,r,m,k,e,t,l)=>[...lin(c),r,m,k||0,e||0,t||0,l||0];
const CAT=M('#ffffff',.4,.12,1,0,1,1),CATB=M('#ffffff',.4,.12,1,0,1,0),KACA=M('#4a5a62',.035,.92,1),PIANO=M('#0b0c0e',.12,.1,1),PIANOL=M('#0b0c0e',.12,.1,1,0,0,1),PLS=M('#17191b',.68,0,0),PLSL=M('#17191b',.68,0,0,0,0,1),KROM=M('#e3e7ea',.13,1,0),PERAK=M('#a9afb4',.32,.9,.3),GELAP=M('#070808',.95,0,0),GARIS=M('#08090a',.8,0,0),LED=M('#ffffff',.18,0,1,1),SEIN=M('#ff9d2a',.2,0,1,.12),MERAH=M('#7d0b0e',.1,.1,1,.16),LEDM=M('#ff2013',.2,0,1,.9),BAN=M('#141517',.86,0,0),VELG=M('#c4cacf',.24,.95,.5),VELGG=M('#2b2e31',.3,.85,.6),CAKRAM=M('#8d9195',.35,1,0),PLAT=M('#f4f4f0',.45,0,.3),HURUF=M('#101113',.6,0,0);

const SP={
mpv:{f:2.2,b:-2.2,a:1.71,W:.875,wr:.635,Hr:1.63,zf:1.37,zr:-1.3,r:.342,R:.41,sg:[-1.66,1.14],pil:[-.02,-1.0],ws:[.36,1.2],rg:[-2.0,-1.78],ujung:.35,rel:1,
 top:[[-2.2,.8],[-2.12,.98],[-2.04,1.13],[-1.86,1.5],[-1.72,1.62],[-1.2,1.685],[-.3,1.71],[.22,1.675],[.46,1.575],[1.18,1.105],[1.3,1.06],[1.7,.995],[2.03,.9],[2.14,.835],[2.2,.755]],
 belt:[[-2.2,1.0],[-1.9,1.09],[-1,1.035],[.6,.99],[1.2,.975],[1.4,.965],[2.2,.86]],
 w:[[-2.2,.755],[-2.15,.815],[-2.0,.85],[-1.3,.875],[0,.868],[1.3,.876],[1.8,.862],[2.03,.815],[2.13,.75],[2.2,.655]],
 bot:[[-2.2,.36],[-2.05,.27],[-1.75,.215],[1.75,.215],[2.08,.24],[2.2,.33]],
 lampu:[[.44,.665],[.46,.775],[.85,.825],[.83,.71]],gril:[.43,.6,.765],masuk:[.5,.33,.45],belakang:[[.5,.9],[.5,1.0],[.86,1.09],[.86,.9]],pl:.5,pb:.7},
hatch:{f:1.9,b:-1.88,a:1.52,W:.84,wr:.605,Hr:1.44,zf:1.2,zr:-1.14,r:.315,R:.378,sg:[-1.3,.92],pil:[-.12],ws:[.26,.98],rg:[-1.72,-1.5],ujung:.32,rel:0,
 top:[[-1.88,.78],[-1.82,.95],[-1.75,1.07],[-1.56,1.36],[-1.42,1.455],[-.8,1.515],[-.15,1.52],[.18,1.475],[.38,1.385],[.96,1.02],[1.07,.98],[1.45,.93],[1.72,.85],[1.84,.775],[1.9,.69]],
 belt:[[-1.88,.92],[-1.6,1.03],[-.9,.975],[.5,.92],[.96,.905],[1.2,.89],[1.9,.77]],
 w:[[-1.88,.725],[-1.83,.785],[-1.7,.82],[-1.14,.842],[0,.832],[1.14,.842],[1.52,.828],[1.74,.775],[1.84,.71],[1.9,.615]],
 bot:[[-1.88,.35],[-1.75,.25],[-1.5,.2],[1.5,.2],[1.8,.225],[1.9,.31]],
 lampu:[[.42,.6],[.45,.7],[.8,.775],[.79,.655]],gril:[.36,.57,.665],masuk:[.5,.3,.45],belakang:[[.5,.84],[.52,.94],[.83,1.06],[.83,.84]],pl:.5,pb:.62},
suv:{f:2.16,b:-2.14,a:1.7,W:.9,wr:.66,Hr:1.615,zf:1.34,zr:-1.28,r:.372,R:.445,sg:[-1.62,1.0],pil:[-.06,-.98],ws:[.28,1.06],rg:[-2.02,-1.84],ujung:.3,rel:1,lapis:1,atapG:1,
 top:[[-2.14,.88],[-2.09,1.06],[-2.04,1.18],[-1.9,1.5],[-1.78,1.6],[-1.3,1.665],[-.3,1.695],[.16,1.655],[.36,1.56],[1.03,1.17],[1.13,1.135],[1.6,1.09],[1.95,1.035],[2.08,.96],[2.16,.85]],
 belt:[[-2.14,1.08],[-1.9,1.16],[-1,1.105],[.5,1.065],[1.03,1.05],[1.2,1.04],[2.16,.95]],
 w:[[-2.14,.8],[-2.09,.855],[-1.95,.885],[-1.28,.902],[0,.892],[1.3,.902],[1.8,.892],[2.0,.858],[2.1,.8],[2.16,.715]],
 bot:[[-2.14,.42],[-2,.33],[-1.72,.265],[1.7,.265],[2.03,.31],[2.16,.4]],
 lampu:[[.46,.77],[.47,.86],[.88,.9],[.86,.8]],gril:[.45,.64,.87],masuk:[.52,.4,.52],belakang:[[.48,.98],[.48,1.07],[.89,1.13],[.89,.96]],pl:.57,pb:.78}};

// huruf pelat 5x7
const FT={B:'11110100011000111110100011000111110',F:'11111100001000011110100001000010000',G:'01110100011000010111100011000101110','1':'00100011000010000100001000010001110','2':'01110100010000100010001000100011111','6':'00110010001000011110100011000101110','8':'01110100011000101110100011000101110','9':'01110100011000101111000010001001100','7':'11111000010001000100010000100001000','3':'11111000100010000010000011000101110'};

class Bg{constructor(){this.F=[]}
 q(P,m,g,c){this.F.push({P,m,g,c})}
 kotak(x0,x1,y0,y1,z0,z1,m){const a=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];for(const f of[[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]])this.q(f.map(i=>a[i]),m,null,c)}
 bola(c,r,m,g,nu,nv){for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const p=(a,b)=>{const u=a/nu*6.28318,v=b/nv*Math.PI;return[c[0]+r[0]*Math.sin(v)*Math.cos(u),c[1]+r[1]*Math.cos(v),c[2]+r[2]*Math.sin(v)*Math.sin(u)]};const P=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];this.q(j===0?[P[0],P[2],P[3]]:j===nv-1?[P[0],P[1],P[2]]:P,m,g,c)}}
 pipa(L,r,m,g,n){n=n||6;const R=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,t=d.map(v=>v/l),u=Math.abs(t[1])>.9?[1,0,0]:[0,1,0],s=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],k=Math.hypot(...s)||1,S=s.map(v=>v/k),W=[t[1]*S[2]-t[2]*S[1],t[2]*S[0]-t[0]*S[2],t[0]*S[1]-t[1]*S[0]];return Array.from({length:n},(_,j)=>{const w=j/n*6.28318;return[0,1,2].map(e=>p[e]+r*(S[e]*Math.cos(w)+W[e]*Math.sin(w)))})});
  for(let i=0;i<L.length-1;i++){const c=[0,1,2].map(e=>(L[i][e]+L[i+1][e])/2);for(let j=0;j<n;j++){const k=(j+1)%n;this.q([R[i][j],R[i][k],R[i+1][k],R[i+1][j]],m,g,c)}}this.q(R[0],m,null,L[1]);this.q(R[L.length-1],m,null,L[L.length-2])}
 geo(){const N={},key=(g,p)=>g+'|'+p.map(v=>Math.round(v*5000)).join(','),nn=f=>{let x=0,y=0,z=0;const P=f.P,n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1])}return[x,y,z]};
  for(const f of this.F){let n=nn(f);if(f.c){let m=[0,0,0];f.P.forEach(p=>p.forEach((v,i)=>m[i]+=v/f.P.length));if(n[0]*(m[0]-f.c[0])+n[1]*(m[1]-f.c[1])+n[2]*(m[2]-f.c[2])<0){f.P=f.P.slice().reverse();n=n.map(v=>-v)}}f.n=n;if(f.g)for(const p of f.P){const k=key(f.g,p),o=N[k]||(N[k]=[0,0,0]);o[0]+=n[0];o[1]+=n[1];o[2]+=n[2]}}
  const p=[],n=[],c=[],a=[],t=[],I=[],D={};let fi=0;for(const f of this.F){fi++;const id=f.P.map(q=>{const k=(f.g?key(f.g,q):'#'+fi+q.join())+'|'+f.m.join(),o=D[k];if(o!=null)return o;const v=f.g?N[key(f.g,q)]:f.n,l=Math.hypot(...v)||1;p.push(...q);n.push(v[0]/l,v[1]/l,v[2]/l);c.push(f.m[0],f.m[1],f.m[2]);a.push(f.m[3],f.m[4],f.m[5],f.m[6]);t.push(f.m[7],f.m[8]);return D[k]=p.length/3-1});for(let j=2;j<id.length;j++)if(id[0]!==id[j-1]&&id[j-1]!==id[j]&&id[0]!==id[j])I.push(id[0],id[j-1],id[j])}
  const g=new T.BufferGeometry(),s=(k,v,w)=>g.setAttribute(k,new T.Float32BufferAttribute(v,w));s('position',p,3);s('normal',n,3);s('color',c,3);s('aM',a,4);s('aT',t,2);g.setIndex(I);return g}}

function badan(s,hi){
 const B=new Bg(),top=kur(s.top),belt=kur(s.belt),W=kur(s.w),bot=kur(s.bot);
 const NA=hi?22:5,NE=hi?5:2,NF=hi?4:2,NG=hi?6:2;
 const cr=(P,t)=>{const n=P.length-1,x=t*n,i=Math.min(n-1,x|0),f=x-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)],q=k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f);return[q(0),q(1)]},qd=(a,b,c,t)=>[0,1].map(k=>(1-t)*(1-t)*a[k]+2*t*(1-t)*b[k]+t*t*c[k]);
 // penampang setengah badan di posisi z: bawah (L) dan atas (U)
 const sek=z=>{const w=W(z),yt=top(z),yb=bot(z),be=Math.min(belt(z),yt-.035),g=yt-be,h=be-yb,x6=w-.085,y7=be+Math.max(0,g-.08),x7=x6-(x6-s.wr)*clamp((y7-be)/(s.Hr-be),0,1),cr2=lerp(.016,.034,clamp((g-.05)/.3,0,1)),sk=clamp((s.f-.12-z)/.4,0,1)*clamp((z-s.b-.1)/.4,0,1);
  const A=[[w-.11,yb],[w-.035,yb+.03],[w-.006,yb+h*.14],[w-.012*sk,yb+h*.27],[w-.02*sk,yb+h*.42],[w-.007,yb+h*.6],[w,yb+h*.73],[w-.007,yb+h*.775],[w-.034*sk-.004,yb+h*.815],[w-.05,yb+h*.92],[x6,be]],L=[[0,yb]];for(let j=0;j<=NA;j++)L.push(cr(A,j/NA));
  const U=[];for(let j=0;j<=NE;j++){const t=j/NE;U.push([lerp(x6,x7,t)+.018*Math.sin(t*Math.PI)*clamp(g/.4,0,1),lerp(be,y7,t)])}const p7=[x7,y7],p8=[Math.max(.02,x7-.085),yt-cr2];for(let j=1;j<=NF;j++)U.push(qd(p7,[x7-.012,yt-cr2-.012],p8,j/NF));for(let j=1;j<=NG;j++)U.push(qd(p8,[p8[0]*.5,yt+.003],[0,yt],j/NG));return{L,U}};
 // stasiun sepanjang mobil: rapat di bagian yang melengkung
 const NZ=hi?66:20,Q=[0],n0=700,zz=i=>lerp(s.b,s.f,i/n0);for(let i=1;i<=n0;i++){const a=zz(i-1),b=zz(i);Q.push(Q[i-1]+Math.hypot(b-a,(top(b)-top(a))*1.1,(W(b)-W(a))*1.6,(bot(b)-bot(a))*.8))}
 let Z=[];for(let k=0,i=0;k<=NZ;k++){const v=Q[n0]*k/NZ;while(i<n0-1&&Q[i+1]<v)i++;Z.push(lerp(zz(i),zz(i+1),clamp((v-Q[i])/(Q[i+1]-Q[i]||1),0,1)))}
 const pw=.028,wajib=[...s.sg,...s.ws,...s.rg];if(hi)s.pil.forEach(p=>wajib.push(p-pw,p+pw));wajib.forEach(w=>{let b=-1,e=1e9;Z.forEach((z,i)=>{if(i&&i<Z.length-1&&!Z['k'+i]&&Math.abs(z-w)<e){e=Math.abs(z-w);b=i}});if(b>0){Z[b]=w;Z['k'+b]=1}});Z=Z.slice().sort((a,b)=>a-b);
 const S=Z.map(sek),nz=Z.length,inn=(z,r)=>z>r[0]&&z<r[1],tri=[],cen=z=>[0,.75,clamp(z,s.b+.6,s.f-.6)];
 const atap=s.atapG?PIANO:CATB;
 const bahanU=(zm,j)=>{if(j<NE){if(inn(zm,s.sg))return hi&&s.pil.some(p=>Math.abs(zm-p)<pw)?PIANO:KACA;return CATB}if(j<NE+NF)return zm<s.ws[0]&&zm>s.rg[1]?atap:zm>s.ws[1]?CATB:(s.atapG?PIANO:CATB);if(inn(zm,s.ws)||inn(zm,s.rg))return hi&&j===NE+NF?PIANO:KACA;return zm<s.ws[0]&&zm>s.rg[1]?atap:CATB};
 const pas=(P,m,g,c,body)=>{for(const e of[1,-1]){const R=P.map(p=>[p[0]*e,p[1],p[2]]);B.q(R,m,g,c)}if(body)for(let k=2;k<P.length;k++)tri.push([P[0],P[k-1],P[k]])};
 for(let i=0;i<nz-1;i++){const a=S[i],b=S[i+1],z0=Z[i],z1=Z[i+1],zm=(z0+z1)/2,c=cen(zm);
  for(let j=0;j<a.L.length-1;j++){const m=j===0?PLSL:s.lapis&&j<=(hi?5:2)?PLSL:CAT;pas([[...a.L[j],z0],[...a.L[j+1],z0],[...b.L[j+1],z1],[...b.L[j],z1]],m,'L',[0,j===0?1.2:.75,c[2]],j>0)}
  for(let j=0;j<a.U.length-1;j++)pas([[...a.U[j],z0],[...a.U[j+1],z0],[...b.U[j+1],z1],[...b.U[j],z1]],bahanU(zm,j),'U',[0,.7,c[2]],1)}
 // muka depan dan belakang
 for(const[i,e]of[[nz-1,1],[0,-1]]){const P=S[i].L.concat(S[i].U.slice(1)),nl=S[i].L.length,yc=(P[0][1]+P[P.length-1][1])/2,R=hi?[1,.93,.8,.58,.3,0]:[1,.7,0],pt=(p,r)=>[p[0]*r,yc+(p[1]-yc)*r,Z[i]+e*.03*(1-r*r)];
  for(let k=0;k<R.length-1;k++)for(let j=0;j<P.length-1;j++){const q=[pt(P[j],R[k]),pt(P[j+1],R[k]),pt(P[j+1],R[k+1]),pt(P[j],R[k+1])];pas(R[k+1]===0?q.slice(0,3):q,CATB,j<nl-1?'L':'U',[0,yc,Z[i]-e*.8],1)}}
 // proyeksi ke permukaan bodi
 const kena=(u,v,ax,e)=>{let r=null;const o=ax===2?0:2;for(const t of tri){const a=t[0],b=t[1],c=t[2];const x0=a[o],y0=a[1],x1=b[o],y1=b[1],x2=c[o],y2=c[1],d=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(Math.abs(d)<1e-10)continue;const l=((y1-y2)*(u-x2)+(x2-x1)*(v-y2))/d,m=((y2-y0)*(u-x2)+(x0-x2)*(v-y2))/d,n=1-l-m;if(l<-1e-4||m<-1e-4||n<-1e-4)continue;const w=l*a[ax]+m*b[ax]+n*c[ax];if(r===null||w*e>r*e)r=w}return r};
 const muka=(x,y,e,off)=>{let X=Math.abs(x),z=null;for(let k=0;k<26&&z===null;k++){z=kena(X,y,2,e);if(z!==null&&e*z<e*(e>0?s.f:s.b)-(y>1.2?1:.36))z=null;if(z===null)X*=.985}return[X*Math.sign(x||1),y,(z===null?e*s.f:z)+e*off]};
 const sisi=(z,y,off)=>{let x=null,Y=y;for(let k=0;k<20&&x===null;k++){x=kena(z,Y,0,1);if(x===null)Y=lerp(Y,.7,.06)}return[(x||s.W)+off,Y,z]};
 // tempelan segi empat pada muka e=1 depan, -1 belakang
 const bl=(q,u,v)=>[0,1].map(k=>lerp(lerp(q[0][k],q[3][k],u),lerp(q[1][k],q[2][k],u),v));
 const tempel=(q,nx,ny,e,off,m,dua,u0,u1,v0,v1)=>{u0=u0||0;u1=u1==null?1:u1;v0=v0||0;v1=v1==null?1:v1;const G=[];for(let j=0;j<=ny;j++){G.push([]);for(let i=0;i<=nx;i++){const p=bl(q,lerp(u0,u1,i/nx),lerp(v0,v1,j/ny));G[j].push(muka(p[0],p[1],e,hi?off:off+.03))}}const g='t'+B.F.length;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const P=[G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]];for(const w of dua?[1,-1]:[1])B.q(P.map(p=>[p[0]*w,p[1],p[2]]),m,g+w,[0,.75,e*(s.f-1.3)])}};
 const cakra=(q,u,v,r,e,off,m,n)=>{const c=bl(q,u,v),P=[],g='c'+B.F.length;for(let i=0;i<n;i++){const a=i/n*6.28318;P.push(muka(c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,e,off))}for(const w of[1,-1])B.q(P.map(p=>[p[0]*w,p[1],p[2]]),m,g+w,[0,.75,e*(s.f-1.3)])};
 const rect=(w,y0,y1)=>[[-w,y0],[-w,y1],[w,y1],[w,y0]],GR=s.gril,MS=s.masuk;
 // gril, saluran udara, lampu depan
 tempel(rect(GR[0],GR[1],GR[2]),hi?14:4,hi?4:1,1,.006,PIANO);
 tempel(rect(MS[0],MS[1],MS[2]),hi?12:3,hi?3:1,1,.007,PLS);
 tempel(s.lampu,hi?12:3,hi?5:1,1,.007,PIANO,1);tempel(s.lampu,hi?14:3,1,1,.013,LED,1,.05,.97,hi?.74:.55,hi?.9:.95);
 tempel(s.belakang,hi?10:3,hi?5:1,-1,.008,MERAH,1);tempel(s.belakang,hi?12:3,1,-1,.014,LEDM,1,.05,.96,hi?.66:.5,hi?.82:.9);
 if(hi){
  const gy=k=>lerp(GR[1],GR[2],k);for(let k=0;k<4;k++){const y=gy(.14+k*.24);tempel(rect(GR[0]-.012,y,y+.012),16,1,1,.014,k===3?KROM:PERAK)}for(let k=-5;k<=5;k++){const x=k*GR[0]/5.6;tempel([[x-.003,GR[1]+.01],[x-.003,GR[2]-.01],[x+.003,GR[2]-.01],[x+.003,GR[1]+.01]],1,4,1,.01,PLS)}
  for(let k=0;k<3;k++){const y=lerp(MS[1],MS[2],.2+k*.28);tempel(rect(MS[0]-.03,y,y+.008),12,1,1,.013,PIANO)}
  // proyektor lampu depan dan sein
  cakra(s.lampu,.27,.38,.036,1,.014,KROM,16);cakra(s.lampu,.27,.38,.028,1,.018,LED,16);cakra(s.lampu,.53,.4,.034,1,.014,KROM,16);cakra(s.lampu,.53,.4,.026,1,.018,LED,16);tempel(s.lampu,5,1,1,.013,SEIN,1,.7,.95,.2,.4);
  // lampu kabut
  const fq=[[MS[0]+.09,MS[1]-.0],[MS[0]+.09,MS[2]+.02],[MS[0]+.21,MS[2]+.03],[MS[0]+.21,MS[1]+.02]];tempel(fq,4,4,1,.007,PLS,1);cakra(fq,.5,.5,.03,1,.013,KROM,14);cakra(fq,.5,.5,.022,1,.016,LED,14);
  if(s.lapis){tempel(rect(.46,s.bot[s.bot.length-1][1]-.035,s.bot[s.bot.length-1][1]+.045),12,2,1,.01,PERAK);tempel(rect(.42,.42,.5),10,2,-1,.01,PERAK)}
  // garis kap, sela pintu bagasi, bumper belakang
  const hz=s.f-.17,ribon=(L,w,m)=>{for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];for(const e of[1,-1])B.q([[a[0]*e,a[1],a[2]],[b[0]*e,b[1],b[2]],[(b[0]-w)*e,b[1]+w*.12,b[2]],[(a[0]-w)*e,a[1]+w*.12,a[2]]],m,null,[0,.2,a[2]])}};
  {const L=[];for(let k=0;k<=16;k++){const z=lerp(s.ws[1]+.02,hz,k/16),u=sek(z).U,p=u[NE+1];L.push([p[0]+.002,p[1]+.004,z])}ribon(L,.007,GARIS)}
  tempel(rect(s.W-.2,s.pb-.215,s.pb-.207),14,1,-1,.004,GARIS);tempel([[s.W-.2,s.pb-.21],[s.W-.2,s.belakang[0][1]],[s.W-.192,s.belakang[0][1]],[s.W-.192,s.pb-.21]],1,6,-1,.004,GARIS,1);
  tempel(rect(.24,s.pb-.085,s.pb+.085),4,3,-1,.004,PIANO);tempel(rect(.3,s.pb+.12,s.pb+.14),8,1,-1,.012,KROM);
  tempel(rect(.13,top(s.rg[1])-.035,top(s.rg[1])-.02),4,1,-1,.01,LEDM);
  // pelat nomor depan belakang
  const pelat=(y,e,tx)=>{const zp=muka(0,y,e,.0)[2]+e*.016,zq=muka(.2,y,e,0)[2]+e*.012,z=e>0?Math.max(zp,zq):Math.min(zp,zq);B.kotak(-.215,.215,y-.066,y+.066,z-.006,z+.006,PLAT);const n=[...tx].length,pw2=.0082;let w=0;for(const c of tx)w+=c===' '?3.2:6;let x=-w*pw2/2;for(const c of tx){if(c===' '){x+=3.2*pw2;continue}const g=FT[c];for(let r=0;r<7;r++){let a=-1;for(let k=0;k<=5;k++){const on=k<5&&g[r*5+k]==='1';if(on&&a<0)a=k;if(!on&&a>=0){const X0=(x+a*pw2)*e,X1=(x+k*pw2)*e,Y1=y+.038-r*.0108,zt=z+e*.0075;B.q([[X0,Y1-.0112,zt],[X1,Y1-.0112,zt],[X1,Y1,zt],[X0,Y1,zt]],HURUF,null,[0,y,z-e]);a=-1}}}x+=6*pw2}};
  const no={mpv:'B 1862 FG',hatch:'B 2719 FG',suv:'B 1238 FG'}[s.k];pelat(s.pl+(s.k==='hatch'?-.1:.02),1,no);pelat(s.pb,-1,no);
  // sela pintu, gagang, lis jendela
  const gar=(z0,z1,y0,y1)=>{const n=9,L=[];for(let i=0;i<=n;i++){const t=i/n;L.push(sisi(lerp(z0,z1,t),lerp(y0,y1,t),.0015))}for(let i=0;i<n;i++)for(const e of[1,-1]){const a=L[i],b=L[i+1],w=.0035;B.q([[a[0]*e,a[1],a[2]-w],[a[0]*e,a[1],a[2]+w],[b[0]*e,b[1],b[2]+w],[b[0]*e,b[1],b[2]-w]],GARIS,null,[0,a[1],a[2]])}};
  const yb0=bot(0)+.1,dz=[s.zf-s.R-.05,s.pil[0],s.pil[1]!=null?s.pil[1]-.0:null];gar(dz[0],s.sg[1]-.06,yb0,belt(s.sg[1]-.06)-.004);gar(dz[1]-.0,dz[1],yb0,belt(dz[1])-.004);{const q=s.zr+s.R+.07;gar(q,q,yb0,.6);gar(q,s.pil[1]!=null?s.pil[1]-.22:s.sg[0]+.3,.6,belt(-1)-.004)}
  for(let i=0;i<22;i++){const a=lerp(dz[0],s.zr+s.R+.07,i/22),b=lerp(dz[0],s.zr+s.R+.07,(i+1)/22),p=sisi(a,yb0,.0015),r=sisi(b,yb0,.0015);for(const e of[1,-1])B.q([[p[0]*e,p[1]-.003,a],[p[0]*e,p[1]+.003,a],[r[0]*e,r[1]+.003,b],[r[0]*e,r[1]-.003,b]],GARIS,null,[0,yb0,a])}
  for(const z of[dz[1]+.17,(s.pil[1]!=null?s.pil[1]:s.zr+s.R+.02)+.14]){const y=belt(z)-.105,p=sisi(z,y,0);for(const e of[1,-1]){B.bola([p[0]*e,y-.004,z],[.007,.026,.07],PIANO,'g'+z+e,12,6);B.pipa([[(p[0]-.004)*e,y+.004,z-.095],[(p[0]+.024)*e,y+.006,z-.07],[(p[0]+.028)*e,y+.006,z],[(p[0]+.024)*e,y+.006,z+.07],[(p[0]-.004)*e,y+.004,z+.095]],.0095,s.lapis?KROM:CATB,'h'+z+e,7)}}
  {const L=[],K=[];for(let i=0;i<=26;i++){const z=lerp(s.sg[0],s.sg[1],i/26),u=sek(z).U;L.push([u[0][0]+.003,u[0][1]+.004,z]);K.push([u[NE][0]+.004,u[NE][1]+.002,z])}for(const e of[1,-1]){B.pipa(L.map(p=>[p[0]*e,p[1],p[2]]),.0075,KROM,'l'+e,5);B.pipa(K.map(p=>[p[0]*e,p[1],p[2]]),.006,PIANO,'k'+e,5)}}
  // spion
  {const z=s.sg[1]-.2,y=belt(z)+.075,x=W(z)+.055;for(const e of[1,-1]){B.kotak(Math.min(e*(x-.16),e*(x-.03)),Math.max(e*(x-.16),e*(x-.03)),y-.055,y-.025,z-.03,z+.03,PIANO);B.bola([e*x,y,z],[.098,.068,.062],s.atapG?PIANO:CATB,'s'+e,16,10);B.bola([e*x,y,z-.026],[.082,.054,.043],KROM,'r'+e,14,8);B.kotak(Math.min(e*(x+.03),e*(x+.095)),Math.max(e*(x+.03),e*(x+.095)),y-.012,y-.002,z+.02,z+.052,SEIN)}}
  // wiper, antena sirip, rel atap, knalpot
  for(const[x0,x1]of[[.5,-.06],[-.08,-.56]]){const L=[];for(let i=0;i<=6;i++){const t=i/6,z=lerp(s.ws[1]-.03,s.ws[1]-.15,Math.sin(t*1.57)),x=lerp(x0,x1,t);L.push([x,top(z)+.014-.03*Math.pow(Math.abs(x)/.62,2),z])}B.pipa(L,.0065,PLS,'w'+x0,4)}
  {const z=-1.42*(s.f/2.2),y=top(z);for(const e of[1,-1])B.q([[0,y+.062,z-.07],[0,y+.05,z-.09],[.018*e,y-.005,z-.1],[.02*e,y-.005,z+.09]],s.atapG?PIANO:CATB,null,[0,y,z-.03]);B.q([[.018,y-.005,z-.1],[-.018,y-.005,z-.1],[0,y+.05,z-.09]],PIANO,null,[0,y,z])}
  if(s.rel)for(const e of[1,-1]){const L=[];for(let i=0;i<=12;i++){const z=lerp(s.ws[0]-.22,s.rg[1]+.2,i/12),u=sek(z).U[NE+2];L.push([e*(u[0]-.005),u[1]+(i===0||i===12?.004:.042),z])}B.pipa(L,.013,s.lapis?PIANO:PERAK,'a'+e,7)}
  B.pipa([[-.5,.27,s.b+.3],[-.5,.27,s.b-.005]],.028,KROM,'n',12);
  // bibir lubang roda dan sepatbor dalam
  for(const zc of[s.zf,s.zr]){const n=30,w=s.lapis?.055:.018,off=s.lapis?.012:.006,a0=-.3,a1=Math.PI+.3,P=(a,R,o)=>{const z=zc+Math.cos(a)*R,y=s.r+Math.sin(a)*R;return sisi(z,Math.max(y,bot(z)+.004),o)};
   for(let i=0;i<n;i++){const a=lerp(a0,a1,i/n),b=lerp(a0,a1,(i+1)/n),q=[P(a,s.R-.004,off),P(b,s.R-.004,off),P(b,s.R+w,off*.5),P(a,s.R+w,off*.5)];if(q.every(p=>p[1]<=bot(zc)+.01))continue;for(const e of[1,-1]){B.q(q.map(p=>[p[0]*e,p[1],p[2]]),s.lapis?PLS:CATB,'o'+zc+e,[0,.7,zc]);
     const y=t=>s.r+Math.sin(t)*s.R,z=t=>zc+Math.cos(t)*s.R,xo=(q[0][0]-off*.6)*e,xi=.56*e;B.q([[xo,y(a),z(a)],[xo,y(b),z(b)],[xi,y(b),z(b)],[xi,y(a),z(a)]],GELAP,'i'+zc+e,[xo*.8,y((a+b)/2)*2-s.r+Math.sin((a+b)/2),z((a+b)/2)*2-zc+Math.cos((a+b)/2)])}}
   for(const e of[1,-1]){const D=[];for(let i=0;i<=20;i++){const a=lerp(a0,a1,i/20);D.push([.56*e,s.r+Math.sin(a)*s.R,zc+Math.cos(a)*s.R])}B.q(D,GELAP,null,[0,s.r,zc])}}
 }else for(const zc of[s.zf,s.zr])for(const e of[1,-1]){const D=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;D.push([.6*e,s.r+Math.sin(a)*s.R,zc+Math.cos(a)*s.R])}B.q(D,GELAP,null,[0,s.r,zc])}
 return B.geo()}

function roda(r,hi,gelap){const B=new Bg(),n=hi?40:14,k=r/.325,V=gelap?VELGG:VELG,put=(L,m,g,ci)=>{for(let j=0;j<L.length-1;j++)for(let i=0;i<n;i++){const p=(q,a)=>[q[0],Math.sin(a)*q[1]*k,Math.cos(a)*q[1]*k],a=i/n*6.28318,b=(i+1)/n*6.28318,mid=(a+b)/2,R=(L[j][1]+L[j+1][1])/2*k,X=(L[j][0]+L[j+1][0])/2;B.q([p(L[j],a),p(L[j],b),p(L[j+1],b),p(L[j+1],a)],m,g,ci(X,R,mid))}};
 const luar=(X,R,a)=>[X*.2,Math.sin(a)*R*.86,Math.cos(a)*R*.86],dalam=(X,R,a)=>[X,Math.sin(a)*R*2,Math.cos(a)*R*2];
 put([[-.092,.222],[-.104,.262],[-.1,.298],[-.082,.318],[-.05,.325],[.05,.325],[.082,.318],[.1,.298],[.104,.262],[.092,.222]],BAN,'b',luar);
 for(const e of[1,-1]){
  if(hi){put([[e*.092,.224],[e*.098,.216],[e*.09,.207]],V,'v'+e,(X,R,a)=>[0,Math.sin(a)*R,Math.cos(a)*R]);put([[e*.09,.207],[e*.03,.196]],V,'u'+e,dalam)}
  else put([[e*.092,.222],[e*.08,.19]],V,'v'+e,(X,R,a)=>[0,Math.sin(a)*R,Math.cos(a)*R]);
  const cak=(x,R,m)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*6.28318;P.push([e*x,Math.sin(a)*R*k,Math.cos(a)*R*k])}B.q(P,m,null,[0,0,0])};cak(.022,.2,GELAP);if(hi)cak(.034,.135,CAKRAM);
  // lima pasang jari-jari
  const J=5;for(let j=0;j<J;j++)for(const d of hi?[-.17,.17]:[0]){const a=j/J*6.28318+d*.9,b=j/J*6.28318+d*1.45,wa=hi?.021:.04,wb=hi?.017:.05,f=(ang,R,w,x)=>[e*x,(Math.sin(ang)*R+Math.cos(ang)*w)*k,(Math.cos(ang)*R-Math.sin(ang)*w)*k],c=[e*.05,Math.sin(a)*.12*k,Math.cos(a)*.12*k];
   const A=[f(a,.035,-wa,.078),f(a,.035,wa,.078),f(b,.208,wb,.088),f(b,.208,-wb,.088)],C=[f(a,.035,-wa*1.3,.05),f(a,.035,wa*1.3,.05),f(b,.208,wb*1.35,.056),f(b,.208,-wb*1.35,.056)];B.q(A,V,null,c);if(hi)for(const[p,q]of[[1,2],[3,0]])B.q([A[p],A[q],C[q],C[p]],V,null,c)}
  if(hi){const L=[[e*.05,.058],[e*.082,.052],[e*.09,.03]];put(L,V,'h'+e,(X,R,a)=>[0,Math.sin(a)*R*.3,Math.cos(a)*R*.3]);const P=[];for(let i=0;i<20;i++){const a=i/20*6.28318;P.push([e*.0902,Math.sin(a)*.0305*k,Math.cos(a)*.0305*k])}B.q(P,PIANO,null,[0,0,0]);for(let i=0;i<5;i++){const a=(i+.5)/5*6.28318;B.kotak(Math.min(e*.07,e*.086),Math.max(e*.07,e*.086),(Math.sin(a)*.044-.005)*k,(Math.sin(a)*.044+.005)*k,(Math.cos(a)*.044-.005)*k,(Math.cos(a)*.044+.005)*k,CAKRAM)}}}
 return B.geo()}

// bahan bersama; lubang roda dibuang di shader supaya tepinya bulat bersih
const UL={value:.3};
function bahan(s,ringan){const o={vertexColors:true,roughness:1,metalness:1,envMapIntensity:1},m=ringan?new T.MeshStandardMaterial(o):new T.MeshPhysicalMaterial({...o,clearcoat:1,clearcoatRoughness:.025}),uW={value:new T.Vector4(s?s.zf:99,s?s.zr:99,s?s.r:0,s?s.R:0)};
 m.onBeforeCompile=h=>{h.uniforms.uW=uW;h.uniforms.uL=UL;h.vertexShader='attribute vec4 aM;attribute vec2 aT;varying vec4 vM;varying vec3 vPl;varying float vCt;\n'+h.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb=mix(color,color*instanceColor,aT.x);\n#endif\n vM=aM;vPl=position;vCt=aT.y;');
  h.fragmentShader='varying vec4 vM;varying vec3 vPl;varying float vCt;uniform vec4 uW;uniform float uL;\n'+h.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(vCt>.5&&abs(vPl.x)>.5){vec2 a=vec2(vPl.z-uW.x,vPl.y-uW.z),b=vec2(vPl.z-uW.y,vPl.y-uW.z);if(min(dot(a,a),dot(b,b))<uW.w*uW.w)discard;}')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vColor.rgb*vM.w*uL;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\n material.clearcoat*=vM.z;\n#endif')};
 m.customProgramCacheKey=()=>'mobil'+(ringan?1:0);return m}
for(const k in SP)SP[k].k=k;
return{SP,badan:(k,hi)=>badan(SP[k],hi),roda:(k,hi)=>roda(SP[k].r,hi,k==='suv'),bahan:(k,ringan)=>bahan(k?SP[k]:null,ringan),UL}};
