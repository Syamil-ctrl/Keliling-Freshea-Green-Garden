// Adegan 3D Freshea Green Garden. Satuan meter; x ke timur siteplan, z ke bawah siteplan, y ke atas.
(function(){
const T=window.THREE,D=window.FGG;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const TIPE={39:'#25c21a',45:'#1590ff',52:'#ff6fa8',62:'#8f6bff'};

/* ---------- pembuat geometri gabungan ---------- */
const cc={};const lin=h=>cc[h]||(cc[h]=(c=>[c.r,c.g,c.b])(new T.Color(h)));
const LP=[]; // lampu malam: x, y, z, jangkauan, kuat
const lampu=(G,x,y,z,r,k)=>{const F=G.F;LP.push([F[0]+x*F[2]-z*F[3],y+F[4],F[1]+x*F[3]+z*F[2],r,k])};
function panggang(p,n){const N=p.length/3,o=new Float32Array(N),K=12,M=new Map();LP.forEach(l=>{const a=Math.floor((l[0]-l[3])/K),b=Math.floor((l[0]+l[3])/K),c=Math.floor((l[2]-l[3])/K),d=Math.floor((l[2]+l[3])/K);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const k=i*4096+j;M.has(k)?M.get(k).push(l):M.set(k,[l])}});
 for(let i=0;i<N;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],L=M.get(Math.floor(x/K)*4096+Math.floor(z/K));if(!L)continue;let v=0;for(const l of L){const X=l[0]-x,Y=l[1]-y,Z=l[2]-z,d2=X*X+Y*Y+Z*Z,r2=l[3]*l[3];if(d2>=r2)continue;const d=Math.sqrt(d2)||.01,c=(X*n[i*3]+Y*n[i*3+1]+Z*n[i*3+2])/d;if(c<-.1)continue;const q=1-d2/r2;v+=l[4]*q*q/(1+.35*d2)*(.12+.88*Math.max(0,c))}o[i]=v}return o}
const BHN={};[[4,'5a6066 43474c 474c51 43494f 3b4046 33383b'],[1,'c9c4b6 94989a b9b5ab a09a90 d6d6d0 a5a8a2 474a4d'],[2,'94694a 6f4c34'],[12,'b98a52 8b6a3c d3a868 bab09d cdb99f a79b88 54372d 5e4136 8a5a36'],[3,'b06a4a'],[6,'79ab48 8fb35e 6fa53a a9b489 86b553 7fb04e'],[13,'3f7f2c 2c5e2b 6b8f5c 6aa53d 5a9438 5a9638 4f8f33 4d8c34 5d9a3e 4c7a33'],[5,'777d7c 8b9296 8f9695 8e7b70'],[8,'2b3032 3b3f42 33383a 1f262c 4a4d4e dfe5ea'],[7,'7f8f6a 3f5f73 a5663a 5b5f63 7a3d3d'],[11,'a07a50']].forEach(([n,w])=>w.split(' ').forEach(c=>BHN['#'+c]=n));
const bahanDari=(c,ny)=>{const b=BHN[c];if(b===4&&Math.abs(ny)>.985)return 1;if(b===undefined)return ny>.985?1:0;return b};
const DAUN=[];let rdD=77;const acD=()=>{rdD=(rdD*16807)%2147483647;return rdD/2147483647};
function daunDi(G,P,nx,ny,nz){const F=G.F,w=P.map(q=>[F[0]+q[0]*F[2]-q[2]*F[3],q[1]+F[4],F[1]+q[0]*F[3]+q[2]*F[2]]);for(let i=2;i<w.length;i++){const a=w[0],b=w[i-1],c=w[i],u=b.map((v,k)=>v-a[k]),t=c.map((v,k)=>v-a[k]),A=Math.hypot(u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0])/2;let n=A*38;n=Math.floor(n)+(acD()<n%1?1:0);for(let k=0;k<n;k++){let r=acD(),s=acD();if(r+s>1){r=1-r;s=1-s}DAUN.push(a[0]+u[0]*r+t[0]*s,a[1]+u[1]*r+t[1]*s,a[2]+u[2]*r+t[2]*s,nx,ny,nz)}}}
// bidang padat untuk mode keliling sendiri: poligon di koordinat dunia, tinggi bawah dan atas, m = perabot (tidak bisa dinaiki)
const PADAT=[];
function rekam(G,P,y0,y1,r,m){const F=G.F;y0+=F[4];y1+=F[4];if(y1<.06||y0>(G.tinggi?7:2))return;if(!G.tinggi&&P.length>2){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of P){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}if(b-a<.09&&d-c<.09||y1-y0<.05&&y0>.45)return}
 PADAT.push({p:P.map(q=>[F[0]+q[0]*F[2]-q[1]*F[3],F[1]+q[0]*F[3]+q[1]*F[2]]),y0,y1,r:r||0,m:m||0,i:G.id})}
class Geo{
 constructor(){this.p=[];this.n=[];this.c=[];this.g=[];this.k=[];this.i=[];this.uv=[];this.m=[];this.s=-9;this.y0=0;this.id=-1;this.lit=0;this.frame(0,0,0)}
 frame(x,z,a,y){this.F=[x,z,Math.cos(a),Math.sin(a),y||0]}
 face(pts,col){ // poligon datar, urutan ccw dilihat dari luar
  const a=pts[0],b=pts[1],c=pts[2],F=this.F,L=lin(col);
  let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const NX=nx*F[2]-nz*F[3],NZ=nx*F[3]+nz*F[2],o=this.p.length/3,MB=this.bhn!=null?this.bhn:this.polos?32:bahanDari(col,ny);if(MB===13&&!this.ringan)daunDi(this,pts,NX,ny,NZ);
  for(const q of pts){this.p.push(F[0]+q[0]*F[2]-q[2]*F[3],q[1]+F[4],F[1]+q[0]*F[3]+q[2]*F[2]);this.n.push(NX,ny,NZ);this.c.push(L[0],L[1],L[2]);this.g.push(this.s,this.y0);this.k.push(this.id,this.lit);this.m.push(MB+(this.dlm?32:0))}
  for(let j=2;j<pts.length;j++)this.i.push(o,o+j-1,o+j)}
 box(x0,x1,y0,y1,z0,z1,col,bottom){
  if(x0>x1)[x0,x1]=[x1,x0];if(z0>z1)[z0,z1]=[z1,z0];if(this.rek)rekam(this,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y0,y1);
  this.face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],col);
  this.face([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],col);
  this.face([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],col);
  this.face([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],col);
  this.face([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],col);
  if(bottom)this.face([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],col)}
 rbox(x0,x1,y0,y1,z0,z1,col,r){ // kotak dengan sudut dipotong halus
  if(x0>x1)[x0,x1]=[x1,x0];if(z0>z1)[z0,z1]=[z1,z0];if(this.rek)rekam(this,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y0,y1,0,1);r=Math.min(r||.04,(x1-x0)/2.2,(y1-y0)/2.2,(z1-z0)/2.2);
  const X0=x0+r,X1=x1-r,Y0=y0+r,Y1=y1-r,Z0=z0+r,Z1=z1-r,f=(...a)=>this.face(a,col);
  f([X0,Y0,z1],[X1,Y0,z1],[X1,Y1,z1],[X0,Y1,z1]);f([X1,Y0,z0],[X0,Y0,z0],[X0,Y1,z0],[X1,Y1,z0]);
  f([x1,Y0,Z1],[x1,Y0,Z0],[x1,Y1,Z0],[x1,Y1,Z1]);f([x0,Y0,Z0],[x0,Y0,Z1],[x0,Y1,Z1],[x0,Y1,Z0]);
  f([X0,y1,Z1],[X1,y1,Z1],[X1,y1,Z0],[X0,y1,Z0]);
  f([X0,Y1,z1],[X1,Y1,z1],[X1,y1,Z1],[X0,y1,Z1]);f([X1,Y1,z0],[X0,Y1,z0],[X0,y1,Z0],[X1,y1,Z0]);
  f([x1,Y1,Z1],[x1,Y1,Z0],[X1,y1,Z0],[X1,y1,Z1]);f([x0,Y1,Z0],[x0,Y1,Z1],[X0,y1,Z1],[X0,y1,Z0]);
  f([X1,Y0,z1],[x1,Y0,Z1],[x1,Y1,Z1],[X1,Y1,z1]);f([x0,Y0,Z1],[X0,Y0,z1],[X0,Y1,z1],[x0,Y1,Z1]);
  f([x1,Y0,Z0],[X1,Y0,z0],[X1,Y1,z0],[x1,Y1,Z0]);f([X0,Y0,z0],[x0,Y0,Z0],[x0,Y1,Z0],[X0,Y1,z0]);
  f([X1,Y1,z1],[x1,Y1,Z1],[X1,y1,Z1]);f([x0,Y1,Z1],[X0,Y1,z1],[X0,y1,Z1]);f([x1,Y1,Z0],[X1,Y1,z0],[X1,y1,Z0]);f([X0,Y1,z0],[x0,Y1,Z0],[X0,y1,Z0])}
 slab(P,y0,y1,col,top,shrink,colTop){ // poligon xz ditinggikan; shrink menciutkan sisi atas
  let A=0;const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}
  if(A>0)P=P.slice().reverse();if(this.rek)rekam(this,P,y0,y1,0,this.polos?2:0);
  let mx=0,mz=0;P.forEach(q=>{mx+=q[0]/n;mz+=q[1]/n});const s=1-(shrink||0),Q=P.map(q=>[mx+(q[0]-mx)*s,mz+(q[1]-mz)*s]);
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],c=Q[(i+1)%n],d=Q[i];this.face([[a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],col)}
  if(top!==false)this.cap(Q,y1,colTop||col)}
 cap(P,y,col){const s=new T.Shape(P.map(q=>new T.Vector2(q[0],-q[1]))),t=T.ShapeUtils.triangulateShape(s.getPoints(),[]);
  const pt=s.getPoints();t.forEach(f=>{let a=f.map(i=>[pt[i].x,y,-pt[i].y]);const c=(a[1][0]-a[0][0])*(a[2][2]-a[0][2])-(a[2][0]-a[0][0])*(a[1][2]-a[0][2]);if(c>0)a=[a[0],a[2],a[1]];this.face(a,col)})}
 prism(P,z0,z1,col){ // poligon xy, memanjang ke z
  let A=0;const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)P=P.slice().reverse();
  this.face(P.map(q=>[q[0],q[1],z1]),col);this.face(P.slice().reverse().map(q=>[q[0],q[1],z0]),col);
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];this.face([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],col)}}
 beam(a,b,w,z0,z1,col){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*w,ny=dx/l*w;this.prism([a,b,[b[0]+nx,b[1]+ny],[a[0]+nx,a[1]+ny]],z0,z1,col)}
 cyl(x,z,r0,r1,y0,y1,col,seg,top){seg=seg||8;if(this.rek&&Math.max(r0,r1)>.03)rekam(this,[[x,z]],y0,y1,Math.max(r0,r1),1);for(let i=0;i<seg;i++){const a=i/seg*6.2832,b=(i+1)/seg*6.2832,p=(r,t,y)=>[x+Math.cos(t)*r,y,z+Math.sin(t)*r];
   if(r1>.001)this.face([p(r0,b,y0),p(r0,a,y0),p(r1,a,y1),p(r1,b,y1)],col);else this.face([p(r0,b,y0),p(r0,a,y0),[x,y1,z]],col)}
  if(top!==false&&r1>.001){const q=[];for(let i=seg;i>0;i--){const a=i/seg*6.2832;q.push([x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1])}this.face(q,col)}}
 arch(cx,y,r,z0,z1,col,seg){const P=[];seg=seg||8;for(let i=0;i<=seg;i++){const a=i/seg*Math.PI;P.push([cx+Math.cos(a)*r,y+Math.sin(a)*r])}this.prism(P,z0,z1,col)}
 blob(x,y,z,r,col,sy){const g=new T.IcosahedronGeometry(r,r>.7?2:1),a=g.attributes.position,j=(x,y,z)=>1+.09*Math.sin(x*7.1/r+y*3.3/r)*Math.cos(z*6.3/r-y*2.1/r);for(let i=0;i<a.count;i+=3){const q=[0,1,2].map(k=>{const X=a.getX(i+k),Y=a.getY(i+k),Z=a.getZ(i+k),n=j(X,Y,Z);return[x+X*n,y+Y*n*(sy||1),z+Z*n]});const o=this.n.length;this.face(q,col);for(let k=0;k<3;k++){const X=a.getX(i+k)/r,Y=a.getY(i+k)/r,Z=a.getZ(i+k)/r,F=this.F,m=.62,b=o+k*3,nx=X*F[2]-Z*F[3],nz=X*F[3]+Z*F[2];this.n[b]=this.n[b]*(1-m)+nx*m;this.n[b+1]=this.n[b+1]*(1-m)+(Y*.8+.2)*m;this.n[b+2]=this.n[b+2]*(1-m)+nz*m}}}
 mesh(mat,cast,recv){const g=new T.BufferGeometry();const f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));
  f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('aG',this.g,2);f('aK',this.k,2);f('aM',this.m,1);if(this.bake)g.setAttribute('aL',new T.BufferAttribute(panggang(this.p,this.n),1));g.setIndex(this.i);
  const m=new T.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=recv!==false;m.customDepthMaterial=depthMat;m.frustumCulled=false;return m}
}

/* ---------- shader: rumah tumbuh, mode pilih kavling, lampu malam ---------- */
const st=new Float32Array(256*2*4);for(let i=0;i<256;i++)st[(256+i)*4]=1;
const stTex=new T.DataTexture(st,256,2,T.RGBAFormat,T.FloatType);stTex.needsUpdate=true;
const U={uB:{value:1},uPick:{value:0},uState:{value:stTex},uNight:{value:0},uFas:{value:0},uBasah:{value:0},uHujan:{value:0},uJam:{value:0},uLC:{value:null},uLN:{value:null}};
const TXL={};for(const[k,c]of[['pc',1],['pn',0],['rc',1],['rn',0]]){const t=TXL[k]=new T.DataTexture(new Uint8Array(c?[150,150,145,255]:[128,128,255,255]),1,1);if(c)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true}
const polosArr=(a)=>{const d=new Uint8Array(13*4);for(let i=0;i<13;i++)d.set(a,i*4);const t=new T.DataArrayTexture(d,1,1,13);t.format=T.RGBAFormat;t.needsUpdate=true;return t};
const muatLapis=(uk,siap)=>{const f=(n,cb)=>{const i=new Image();i.onload=()=>cb(i);i.src='aset/'+n};
 const larik=(im,srgb)=>{const k=im.width,L=Math.round(im.height/k),d=new Uint8Array(uk*uk*4*L),cv=document.createElement('canvas');cv.width=cv.height=uk;const x=cv.getContext('2d',{willReadFrequently:true});for(let i=0;i<L;i++){x.drawImage(im,0,i*k,k,k,0,0,uk,uk);d.set(x.getImageData(0,0,uk,uk).data,i*uk*uk*4)}const t=new T.DataArrayTexture(d,uk,uk,L);t.format=T.RGBAFormat;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
 f('lapis_c.webp',i=>U.uLC.value=larik(i,true));f('lapis_n.webp',i=>U.uLN.value=larik(i,false));
 [['paving_c.jpg','pc',1],['paving_n.jpg','pn',0],['rumput_c.jpg','rc',1],['rumput_n.jpg','rn',0]].forEach(([n,k,c])=>f(n,i=>{const t=new T.Texture(i);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=16;if(c)t.colorSpace=T.SRGBColorSpace;if(k[0]==='p')t.repeat.set(1/1.6,1/1.6);t.needsUpdate=true;siap(TXL[k],t)}))};
U.uLC.value=polosArr([128,128,128,255]);U.uLN.value=polosArr([128,128,200,255]);
const vHead='attribute vec2 aG;attribute vec2 aK;uniform float uB,uPick,uFas;uniform sampler2D uState;varying float vLit;\n';
const vBody=c=>`#include <begin_vertex>
 float g=clamp((uB-aG.x)/.045,0.,1.);g=1.-pow(1.-g,3.);transformed.y=aG.y+(transformed.y-aG.y)*g;vLit=aK.y;
 if(aK.x>=0.){float hf=texture2D(uState,vec2((aK.x+.5)/256.,.75)).r;transformed.y=mix(transformed.y,.07+(transformed.y-.07)*hf,uPick);
 ${c?'vec4 sc=texture2D(uState,vec2((aK.x+.5)/256.,.25));vColor.rgb=mix(vColor.rgb,sc.rgb,sc.a*uPick);':''}}
 if(g<=0.)transformed=vec3(0.,-90.,0.);`;
const DERAU='float hs3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float dr3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs3(i),hs3(i+vec3(1,0,0)),f.x),mix(hs3(i+vec3(0,1,0)),hs3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs3(i+vec3(0,0,1)),hs3(i+vec3(1,0,1)),f.x),mix(hs3(i+vec3(0,1,1)),hs3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
const RIAK='vec2 riak(vec2 p,float t){vec2 o=vec2(0.);for(int k=0;k<2;k++){vec2 g=p*(1.6+float(k)*.7)+float(k)*5.3,c=floor(g),f=fract(g)-.5;float h=fract(sin(dot(c,vec2(41.3,289.1))+float(k))*43758.5),q=fract(t*.9+h);vec2 d=f-(vec2(fract(h*57.),fract(h*91.))-.5)*.5;float l=length(d);o+=d/max(l,.001)*sin((l-q*.5)*46.)*smoothstep(.09,0.,abs(l-q*.5))*(1.-q);}return o;}\n';
const BAHAN1=`
#ifdef BAHAN
 vec3 n0=normalize(vWn);float bI=step(31.5,vMb),bL=floor(vMb-32.*bI+.5);vec3 bT,bB;vec2 bU;
 if(abs(n0.y)>.97){bT=vec3(1.,0.,0.);bB=vec3(0.,0.,1.);}else{bT=normalize(vec3(n0.z,0.,-n0.x));bB=normalize(cross(n0,bT));}
 bU=vec2(dot(vWp,bT),-dot(vWp,bB));
 float bS=bL==0.?.42:bL==1.?.55:bL==2.?.5:bL==3.?.55:bL==4.?.55:bL==5.?.55:bL==6.?.42:bL==7.?1.6:bL==8.?.8:bL==9.?1.:bL==12.?.7:.5;
 if(bL==2.&&abs(n0.y)<.5)bU=bU.yx;
 float bZ=bL==13.?6.:bL;vec3 bC=texture(uLC,vec3(bU*bS,bZ)).rgb*2.;vec4 bN=texture(uLN,vec3(bU*bS,bZ));
 float d1=dr3(vWp*.55),d2=dr3(vWp*3.1),d3=dr3(vWp*vec3(7.,.55,7.));
 float bA=bL==0.?.55:1.;if(bL==13.)diffuseColor.rgb*=.42;diffuseColor.rgb*=mix(vec3(1.),bC,bA);
 float bK=bL==0.?.38:bL==4.?1.:.85,luar=1.-bI,tgk=1.-smoothstep(.3,.7,abs(n0.y));
 // cat luar: kusam di kaki dinding, alur air, dan belang tipis
 float kaki=smoothstep(.75,.0,vWp.y+d2*.35-.1)*tgk*luar,alur=smoothstep(.62,.95,d3)*tgk*luar*(.35+.65*d1);
 diffuseColor.rgb*=1.-.34*kaki*(.5+.5*d2);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.72,.66),alur*.38);diffuseColor.rgb*=.90+.16*d1;
 if(bL==4.||bL==1.)diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.70,.50),smoothstep(.55,.9,d1*.7+d2*.4)*.5*luar);
 // basah: datar tergenang, tegak hanya menggelap
 float bG=0.;vec2 bR=vec2(0.);
 if(uBasah>.001&&luar>.5&&vWp.y<4.2){float dt=smoothstep(.93,.99,n0.y)*step(vWp.y,1.);float g=smoothstep(.40,.66,dr3(vec3(vWp.xz*.62,4.))*.75+d2*.25);float bs=uBasah*(bL==6.||bL==13.?.35:1.);diffuseColor.rgb*=1.-bs*(.30*dt+.14*tgk+.22*dt*g);bG=bs*dt*(bL==6.?0.:mix(.45,.97,g));if(bG>.5&&uHujan>.01)bR=riak(vWp.xz,uJam);}
 float bW=bG;if(bI>.5&&n0.y>.98&&vWp.y<.4)bW=.24;
#endif
`;
function patch(m,lit){if(!m.transparent&&m.roughness>.3)m.defines={...m.defines,BAHAN:1};m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute float aL;varying float vL;\n'+vHead+s.vertexShader.replace('#include <begin_vertex>',vBody(true)+'\n vL=aL;\n#ifdef BAHAN\n vMb=aM;vWp=position;vWn=normal;\n#endif\n').replace('void main() {','#ifdef BAHAN\nattribute float aM;flat varying float vMb;varying vec3 vWp;varying vec3 vWn;\n#endif\nvoid main() {');
  s.fragmentShader='precision highp sampler2DArray;varying float vLit,vL;uniform float uNight,uBasah,uHujan,uJam;\n#ifdef BAHAN\nflat varying float vMb;varying vec3 vWp;varying vec3 vWn;uniform sampler2DArray uLC,uLN;\n'+DERAU+RIAK+'\n#endif\n'+s.fragmentShader.replace('#include <lights_fragment_begin>',LFB).replace('#include <map_fragment>','#include <map_fragment>\n'+BAHAN1).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n#ifdef BAHAN\n roughnessFactor=mix(clamp(bN.b*(roughness<.4?.55:1.)+(bL==9.?-.1:0.),.05,1.),.045,bG);\n#endif\n').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n#ifdef BAHAN\n {vec3 q=normalize(n0+(bT*(bN.x-.5)+bB*(bN.y-.5))*2.*bK*(1.-bG*.93)+vec3(bR.x,0.,bR.y)*bG*.35*uHujan);normal=normalize((viewMatrix*vec4(q,0.)).xyz)*(gl_FrontFacing?1.:-1.);}\n#endif\n').replace('#include <dithering_fragment>','#include <dithering_fragment>\n#ifdef BAHAN\n gl_FragColor.a=1.-bW;\n#endif\n').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=(vec3(1.,.62,.26)*vLit+diffuseColor.rgb*vec3(1.,.66,.36)*vL)*uNight;')};return m}
const LFB=T.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )','vec3 sdP=reflectedLight.directDiffuse;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )').replace('#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )','reflectedLight.directDiffuse=sdP;\n#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )');
const depthMat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
depthMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=vHead+s.vertexShader.replace('#include <begin_vertex>',vBody(false))};

/* ---------- warna ---------- */
const C={putih:'#f6f5f0',hijau:'#2f7d48',trim:'#3c8c50',pintu:'#2a8455',atap:'#5a6066',batu:'#a5a8a2',pagar:'#ffffff',lot:'#c9c4b6',paving:'#94989a',rumput:'#6fa53a',semak:'#3f7f2c',cemara:'#2c5e2b',kayu:'#94694a',kayuTua:'#6f4c34',kaca:'#33454e',air:'#55a9bf',tanah:'#a07a50',kisi:'#33383a',lampu:'#ffe7b5'};

let R,scene,cam,sun,hemi,sky,W=1,H=1,solid,glass,road,soil,inner,blades,shadowDirty=true,pl=[],ok=false,PP=null,ringan=false;
const api={ready:false,TIPE};

/* ---------- tekstur kanvas ---------- */
function tex(w,h,fn,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||rx||1);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const paving=()=>tex(256,256,(g,w)=>{g.fillStyle='#a9a69f';g.fillRect(0,0,w,w);const b=32;for(let y=-2;y<10;y++)for(let x=-2;x<10;x++){const v=(x+y*3)&3,s=168+((x*7+y*13)&7)*3;g.fillStyle=`rgb(${s},${s-3},${s-9})`;if(v===0)g.fillRect(x*b+1,y*b+1,b*2-2,b-2);else if(v===2)g.fillRect(x*b+1,y*b+1,b-2,b*2-2)}},.5);
const ubin=(a,b)=>tex(256,256,(g,w)=>{for(let i=0;i<4;i++){const s=a+((i*5)%4)*3;g.fillStyle=`rgb(${s},${s-1},${s-4})`;g.fillRect((i%2)*128,(i>>1)*128,128,128)}for(let i=0;i<900;i++){g.fillStyle=`rgba(90,90,90,${Math.random()*.05})`;g.fillRect(Math.random()*w,Math.random()*w,6,2)}g.strokeStyle=b;g.lineWidth=2;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,w);g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}},.833);
const teraso=()=>tex(256,256,(g,w)=>{g.fillStyle='#c4c5c2';g.fillRect(0,0,w,w);for(let i=0;i<1400;i++){const s=90+Math.random()*140|0;g.fillStyle=`rgb(${s},${s},${s-4})`;g.fillRect(Math.random()*w,Math.random()*w,2+Math.random()*3,2+Math.random()*2)}},1);
const rumputT=()=>tex(256,256,(g,w)=>{g.fillStyle='#8db561';g.fillRect(0,0,w,w);for(let i=0;i<2600;i++){const s=Math.random();g.fillStyle=`rgba(${60+s*90},${110+s*70},${40+s*30},.28)`;g.fillRect(Math.random()*w,Math.random()*w,3+Math.random()*7,3+Math.random()*7)}},.06);

/* ---------- rumah di masterplan ---------- */
const pairs=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push([a[i],a[i+1]]);return r};
function clipZ(P,z){const r=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],A=a[1]<=z,B=b[1]<=z;if(A)r.push(a);if(A!==B){const t=(z-a[1])/(b[1]-a[1]);r.push([a[0]+(b[0]-a[0])*t,z])}}return r}
function gable(G,g,x,w,y,z0,z1,h,d0,motif){
 G.prism([[x-w/2,y],[x+w/2,y],[x,y+h]],z0,z1,C.putih);
 G.beam([x+w/2+.02,y-.06],[x,y+h],.17,z0-.14,z1,C.trim);G.beam([x,y+h],[x-w/2-.02,y-.06],.17,z0-.14,z1,C.trim);
 G.prism([[x-w/2+.06,y],[x+w/2-.06,y],[x,y+h-.1]],z1,z1+(d0||2.6),C.atap);
 if(motif){const a=w*.1,b=y+h*.17,k=h*.3,f=(q,z,c)=>G.prism([[x-a-q,b-q],[x+a+q,b-q],[x+a+q,b+k*.55],[x,b+k+q*1.3],[x-a-q,b+k*.55]],z-.03,z,c);f(.1,z0,C.pagar);f(.03,z0-.03,'#d3d5d1');f(-.03,z0-.045,C.pagar);for(const e of[-1,1])G.box(x+e*a*.42-a*.2,x+e*a*.42+a*.2,b+k*.12,b+k*.42,z0-.09,z0-.07,'#7d8483');return}
 const a=w*.2,b=y+h*.12,k=h*.52;G.box(x-.022,x+.022,b,b+k,z0-.085,z0-.06,C.pagar);G.box(x-a,x+a,b+k*.4,b+k*.4+.04,z0-.085,z0-.06,C.pagar);G.prism([[x-a-.09,b-.08],[x+a+.09,b-.08],[x+a+.09,b+k*.42],[x,b+k+.13],[x-a-.09,b+k*.42]],z0-.05,z0,C.pagar);
 g.prism([[x-a,b],[x+a,b],[x+a,b+k*.42],[x,b+k],[x-a,b+k*.42]],z0-.07,z0-.04,C.kaca)}
function jendela(G,g,x0,x1,y0,y1,z,ar,fr){G.box(x0-.08,x1+.08,y0-.08,y1+.08,z-.07,z,fr||C.pagar);if(!ar&&x1-x0<1){const m=(x0+x1)/2,y=y1-(y1-y0)*.2;G.box(m-.018,m+.018,y0,y1,z-.105,z-.08,C.pagar);G.box(x0,x1,y,y+.035,z-.105,z-.08,C.pagar)};const n=x1-x0>1?3:1;for(let i=0;i<n;i++){const a=lerp(x0,x1,i/n)+(i?.035:0),b=lerp(x0,x1,(i+1)/n)-(i<n-1?.035:0);g.box(a,b,y0,y1,z-.09,z-.05,C.kaca)}
 if(ar){const c=(x0+x1)/2,r=Math.min(.55,(x1-x0)*.36);G.arch(c,y1+.05,r+.1,z-.07,z,C.pagar);g.arch(c,y1+.09,r-.03,z-.09,z-.05,C.kaca)}}
function pintu(G,x,y,z,w){G.box(x-w/2-.07,x+w/2+.07,y,y+2.2,z-.07,z,C.pagar);G.box(x-w/2,x+w/2,y,y+2.1,z-.1,z-.04,C.pintu);G.box(x+w/2-.13,x+w/2-.08,y+.95,y+1.1,z-.14,z-.1,'#d8d8d0')}
function kebun(G,x0,x1,z0,z1,s){if(x1-x0<.5)return;G.box(x0,x1,.06,.2,z0,z1,C.pagar);G.box(x0+.07,x1-.07,.2,.24,z0+.07,z1-.07,C.rumput);
 G.box(x0+.1,x1-.1,.24,.52,z1-.5,z1-.12,C.semak);for(let x=x0+.08;x<x1-.05;x+=.24)G.box(x,x+.1,.2,.72,z0+.02,z0+.07,C.pagar);G.box(x0+.05,x1-.05,.45,.52,z0+.03,z0+.06,C.pagar);
 if(s){const x=(x0+x1)/2,z=(z0+z1)/2;G.cyl(x,z,.5,.32,.3,1.2,C.cemara,7);G.cyl(x,z,.42,0,1.05,2.9,C.cemara,7)}}
const PK=[];function mobil(G,x,z,col,y){const F=G.F,n=PK.length;PK.push({tipe:['mpv','hatch','suv'][n%3],x:F[0]+x*F[2]-z*F[3],z:F[1]+x*F[3]+z*F[2],y:F[4]+(y||.11),fx:F[3],fz:-F[2],cat:col,s:G.s,id:G.id,parkir:1,pd:n})}
// panel kisi daun, dinding batu alam, dan sirip dinding atap: dipakai rumah tipe 39, 45, 52, 62
function daun(G,x0,x1,y0,y1,z,bg,c,fr){G.box(x0-.07,x1+.07,y0-.07,y1+.07,z-.05,z,fr||C.pagar);G.box(x0,x1,y0,y1,z-.06,z-.04,bg);const W=x1-x0,H=y1-y0,n=Math.max(1,Math.round(W/.56)),u=W/n;
 for(let k=0;k<n;k++)for(const[a,b,an,l]of[[.5,.04,.05,.34],[.42,.14,-.95,.3],[.58,.2,.9,.3],[.48,.36,-.35,.34],[.36,.5,-1.05,.28],[.62,.52,.75,.32],[.5,.66,.1,.32],[.86,.06,.5,.26],[.14,.74,.55,.26]]){const X=x0+(k+a)*u,Y=y0+b*H,q=k%2?-an:an,C1=Math.cos(q),S1=Math.sin(q),L=l*Math.min(H,1.05),f=(m,o)=>[clamp(X+S1*m+C1*o,x0+.01,x1-.01),clamp(Y+C1*m-S1*o,y0+.01,y1-.01),z-.066];hadap(G,[f(0,0),f(L*.42,L*.22),f(L,0),f(L*.42,-L*.22)],[X,Y,z+3],c)}}
const ABU=['#8d9290','#a3a7a4','#777d7c','#959a97','#aeb1ad'],ABUC=['#a89e8d','#8f8678','#bab09d','#9b9284','#b0a48f'];
function batu(G,x0,x1,y0,y1,z,P,sd){G.box(x0,x1,y0,y1,z-.05,z,P[2]);let n=(sd||0)*7;const h=.22;for(let r=0;y0+r*h<y1-.03;r++){const y=y0+r*h,b=Math.min(y1,y+h-.018);let x=x0-(r%2?.2:0);while(x<x1){const q=.3+((n*37)%5)*.08,a=Math.max(x0,x),c=Math.min(x1,x+q-.018);if(c-a>.03)hadap(G,[[a,y,z-.056],[c,y,z-.056],[c,b,z-.056],[a,b,z-.056]],[x,y,z+3],P[(n*11)%5]);x+=q;n++}}}
function sirip(G,x0,x1,y0,y1,z){const n=Math.max(4,Math.round((x1-x0)/.55));for(let k=1;k<n;k++){const x=lerp(x0,x1,k/n);G.box(x-.02,x+.02,y0,y1,z-.03,z,'#e4e3dc')}}
const LAMA=['Clover 1','Tuberose','Dahlia'];
/* fasad khusus. deret yang menghadap Chrysanthemum semuanya coklat: Freesia C5 sampai C11 dan Tuberose 1 sampai 6.
   coklat berbalkon: Clover 2-1, 2-5, Freesia C7, C10, C11, Tuberose 2, 4, 5, 6. teras (coklat tanpa balkon, kanopi pintu): Freesia C5, C6, C8, C9, Tuberose 1, 3. putih: Clover 2-2 sampai 2-4. polos: Chrysanthemum 2 sampai 11 dan 16 sampai 25 (serba putih, balkon kaca) */
const FASAD={'Clover 2 1':1,'Clover 2 5':1,'Freesia C7':1,'Freesia C10':1,'Freesia C11':1,'Clover 2 2':2,'Clover 2 3':2,'Clover 2 4':2,'Freesia C5':3,'Freesia C6':3,'Freesia C8':3,'Freesia C9':3,'Tuberose 1':3,'Tuberose 3':3,'Tuberose 2':1,'Tuberose 4':1,'Tuberose 5':1,'Tuberose 6':1};for(let n=2;n<26;n++)if(n<12||n>15)FASAD['Chrysanthemum '+n]=4;
function atapSegitiga(G,g,x,w,y0,y,z0,z1,h,isi,bingkai,tb,d0){ // y0 kaki dinding, y tempat kemiringan mulai
 G.prism([[x-w/2,y0],[x+w/2,y0],[x+w/2,y],[x,y+h],[x-w/2,y]],z0,z1,isi);const k=h/(w/2),o=.1;
 const v=tb*Math.hypot(1,k);for(const e of[1,-1])G.prism([[x+e*(w/2+o),y-o*k-v*.35],[x,y+h-v*.35],[x,y+h+v*.65],[x+e*(w/2+o),y-o*k+v*.65]],z0-.13,z1,bingkai);
 G.prism([[x-w/2+.05,y0],[x+w/2-.05,y0],[x+w/2-.05,y],[x,y+h-.1],[x-w/2+.05,y]],z1,z1+d0,'#43474c')}
// tepi kanan dan kiri tapak rumah pada kedalaman zz. di depan tapak, garis tepinya diteruskan lurus
function tepiTapak(B){const zs=B.map(p=>p[1]),za=Math.min(...zs),zb=Math.max(...zs),q=zz=>{let l=1e9,r=-1e9;for(let i=0;i<B.length;i++){const p=B[i],n=B[(i+1)%B.length];if((p[1]<=zz)!==(n[1]<=zz)){const x=lerp(p[0],n[0],(zz-p[1])/(n[1]-p[1]));l=Math.min(l,x);r=Math.max(r,x)}}return[r,l]},a=q(za+.02),b=q(za+.52);
 return{za,zb,zs,R:(t,zz)=>{const s=zz<za+.02?[0,1].map(i=>a[i]+(b[i]-a[i])*(zz-za-.02)/.5):q(Math.min(zz,zb-.005));return lerp(s[0],s[1],t)}}}
function atapGenteng(G,g,S,B,L,cx,gw,z,zF,gy,gh,tp=.03){ // atap genteng miring ke depan, diapit dinding samping yang naik mengikuti atap; zF bidang dinding depan lantai atas
 const kr='#efe5d3',ck='#54372d',pt=C.pagar,{R,zb,zs}=tepiTapak(B);
 S(.05);G.y0=g.y0=6.2;const z0=zF-.42,zr=z+2.35,yb=6.22,yr=7.98,n=11;
 G.box(L(.03),L(.97),6.12,6.21,z0+.02,zF,kr,true);G.box(L(.03),L(.97),6.2,6.52,zF-.06,zF+.06,ck);
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,za=lerp(z0,zr,a),zb=lerp(z0,zr,b),ya=lerp(yb,yr,a)+.05,y2=lerp(yb,yr,b);G.face([[R(tp,za),ya-.05,za],[R(1-tp,za),ya-.05,za],[R(1-tp,za),ya,za],[R(tp,za),ya,za]],'#2b2f34');hadap(G,[[R(tp,za),ya,za],[R(1-tp,za),ya,za],[R(1-tp,zb),y2,zb],[R(tp,zb),y2,zb]],[cx,0,z+4],i%2?'#3b4046':'#43494f')}
 const zt=Math.min(z+4.4,zb-2.6),ze=zb-.1,ZB=[zt,...[...new Set(zs)].filter(v=>v>zt+.02&&v<ze-.02).sort((a,b)=>a-b).flatMap(v=>[v-.01,v+.01]),ze],yB=v=>lerp(yr,6.3,(v-zt)/(ze-zt)); // ZB: atap belakang dipotong di tiap sudut tapak
 hadap(G,[[R(tp,zr),yr,zr],[R(1-tp,zr),yr,zr],[R(1-tp,zt),yr,zt],[R(tp,zt),yr,zt]],[cx,0,z+3],'#3b4046');for(let i=0;i<ZB.length-1;i++){const p=ZB[i],q=ZB[i+1];hadap(G,[[R(tp,p),yB(p),p],[R(1-tp,p),yB(p),p],[R(1-tp,q),yB(q),q],[R(tp,q),yB(q),q]],[cx,0,z],'#43494f')}
 for(const[a,b]of[[0,tp],[1-tp,1]]){const Q=[[zF-.12,3.14],[zF-.12,6.5],[zr-.05,8.32],[zt+.05,8.32],[ze,6.62],[ze,3.14]];if(ZB.length>2){const T=v=>v<=zF-.12?6.5:v<zr-.05?lerp(6.5,8.32,(v-zF+.12)/(zr-.05-zF+.12)):v<=zt+.05?8.32:lerp(8.32,6.62,(v-zt-.05)/(ze-zt-.05)),Z=[zF-.12,...zs.filter(v=>v>zF&&v<zt).flatMap(v=>[v-.01,v+.01]),zr-.05,...ZB.map((v,i)=>i?v:v+.05)].sort((a,b)=>a-b);for(let i=0;i<Z.length-1;i++){const p=Z[i],q=Z[i+1],m=(p+q)/2,k=[R((a+b)/2,m),5,m];if(q-p<.004)continue;for(const t of[a,b])hadap(G,[[R(t,p),3.14,p],[R(t,p),T(p),p],[R(t,q),T(q),q],[R(t,q),3.14,q]],k,kr);hadap(G,[[R(a,p),T(p),p],[R(b,p),T(p),p],[R(b,q),T(q),q],[R(a,q),T(q),q]],k,kr)}for(const v of[Z[0],Z[Z.length-1]])hadap(G,[[R(a,v),3.14,v],[R(b,v),3.14,v],[R(b,v),T(v),v],[R(a,v),T(v),v]],[cx,5,z+3.6],kr);continue}
  const c=[(R(a,z)+R(b,z))/2,5,z+3.6];for(const t of[a,b])hadap(G,Q.map(p=>[R(t,p[0]),p[1],p[0]]),[R((a+b)/2,z+3.6),5,z+3.6],kr);for(let i=0;i<Q.length;i++){const p=Q[i],r=Q[(i+1)%Q.length];hadap(G,[[R(a,p[0]),p[1],p[0]],[R(b,p[0]),p[1],p[0]],[R(b,r[0]),r[1],r[0]],[R(a,r[0]),r[1],r[0]]],c,kr)}}
 {const zk=Math.min(z+5.2,ze-1.4);G.cyl(R(.42,zk),zk,.46,.46,6.9,8.35,'#cf4a22',12,false);G.cyl(R(.42,zk),zk,.47,.18,8.35,8.55,'#2a2c2e',12)}
 S(.065);G.y0=g.y0=6.2;atapSegitiga(G,g,cx,gw,6.2,gy,zF-.3,zF-.05,gh,ck,pt,.17,z-zF+2.3);
 const y=gy+.1;G.box(cx-.33,cx+.33,y,y+.9,zF-.37,zF-.3,pt);G.box(cx-.4,cx+.4,y+.88,y+.98,zF-.41,zF-.3,pt);G.box(cx-.4,cx+.4,y-.08,y+.02,zF-.41,zF-.3,pt);g.box(cx-.24,cx-.02,y+.08,y+.82,zF-.39,zF-.37,'#5a6c74');g.box(cx+.02,cx+.24,y+.08,y+.82,zF-.39,zF-.37,'#5a6c74')}
function fasadTeras(G,g,d,S,B,w0,w1,w,z){ // Freesia C5, C6, C8, C9, Tuberose 1, 3
 const L=t=>w1-t*w,bx=(a,b,y0,y1,z0,z1,c,bt)=>G.box(L(a),L(b),y0,y1,z0,z1,c,bt),kr='#efe5d3',kr2='#ecd8bd',ck='#54372d',pt=C.pagar,zU=z-.75,kc=(a,b,y0,y1,zz,c)=>g.box(L(a),L(b),y0,y1,zz-.03,zz,c||'#5a6c74'),cx=L(.688);
 S(.03);G.y0=g.y0=3.12;G.slab(B,3.12,6.2,kr);
 // lantai dasar: jendela dua daun, pintu utama putih bergaris, jendela kanan, undakan
 S(.055);G.y0=g.y0=.07;bx(0,.03,.07,3.1,zU-.95,z,kr);bx(.97,1,.07,3.1,zU,z,kr);bx(.41,.97,.07,.2,z-.03,z,'#3c4044');
 bx(.03,.185,.2,2.36,z-.07,z,pt);kc(.042,.105,.28,2.28,z-.07);kc(.111,.174,.28,2.28,z-.07);bx(.212,.385,.2,2.4,z-.07,z,pt);bx(.232,.366,.22,2.3,z-.1,z-.06,'#e3e4df');for(const y of[.72,1.18,1.64,2.02])bx(.24,.358,y,y+.025,z-.11,z-.1,'#2a2d30');bx(.24,.248,1.0,1.32,z-.15,z-.1,'#8b9094');
 bx(.825,.96,.72,2.44,z-.07,z,pt);kc(.84,.945,1.52,2.37,z-.07);kc(.84,.945,.79,1.44,z-.07);
 bx(.03,.42,.07,.2,z-.95,z,'#e4e2da');bx(.03,.36,.07,.135,z-1.3,z-.95,'#d9d6cc');
 bx(.03,.28,.06,.22,.15,1.25,'#e6e1d5');bx(.045,.265,.22,.26,.23,1.17,C.rumput);G.blob(L(.09),.4,.95,.21,C.semak,.9);G.blob(L(.2),.36,.6,.18,'#6aa53d',.85);bx(0,.03,.06,.5,0,zU-.95,kr);bx(.97,1,.06,.5,0,zU,kr);
 // kotak kanopi di atas pintu, dengan tiang
 S(.062);bx(.18,.215,.07,2.86,zU-.95,zU-.78,kr);G.y0=g.y0=2.8;
 for(const[a,b,zz]of[[.0,.215,zU-.95],[.215,.41,zU-.55]]){bx(a,b,2.84,3.3,zz,z,kr,true);bx(a,b,3.3,3.92,zz,zz+.1,kr);bx(a,a+.02,3.3,3.92,zz,zU,kr);bx(b-.02,b,3.3,3.92,zz,zU,kr);bx(a,b,3.26,3.3,zz-.012,zz,'#d9c9ad')}
 // lantai atas menjorok, dinding coklat tua
 S(.06);G.y0=g.y0=3.0;bx(0,1,3.02,6.22,zU,z,kr,true);bx(.41,.97,3.02,3.36,zU-.04,zU,kr2,true);bx(.03,.97,3.36,6.24,zU-.05,zU,ck);bx(.03,.4,6.04,6.18,zU-.14,zU-.04,kr);
 bx(.125,.285,3.92,5.62,zU-.12,zU-.04,pt);bx(.11,.3,5.6,5.71,zU-.16,zU-.04,pt);kc(.143,.267,4.72,5.52,zU-.12);kc(.143,.267,4.0,4.62,zU-.12);
 bx(.515,.862,3.86,5.5,zU-.12,zU-.04,pt);bx(.5,.877,5.48,5.59,zU-.17,zU-.04,pt);for(let k=0;k<3;k++){const a=.531+k*.107;kc(a,a+.098,4.72,5.42,zU-.12);kc(a,a+.098,3.95,4.62,zU-.12)}
 {const r=Math.min(.6,w*.13);G.arch(cx,5.57,r,zU-.14,zU-.04,pt,12);G.arch(cx,5.57,r*.74,zU-.16,zU-.14,'#d8d5cc',12);G.arch(cx,5.57,r*.66,zU-.175,zU-.16,pt,12)}
 atapGenteng(G,g,S,B,L,cx,w*.6,z,zU,6.5,2.35)}
function fasadCokelat(G,g,d,S,B,w0,w1,w,z,det){ // Clover 2-1, 2-5, Freesia C7, C10, C11, Tuberose 2, 4, 5, 6
 const L=t=>w1-t*w,bx=(a,b,y0,y1,z0,z1,c,bt)=>G.box(L(a),L(b),y0,y1,z0,z1,c,bt),kr='#efe5d3',ck='#54372d',gl='#2f3438',pt=C.pagar,
  kc=(a,b,y0,y1,zz)=>g.box(L(a),L(b),y0,y1,zz-.03,zz,'#5a6c74');
 if(!det){S(.03);G.y0=g.y0=3.12;G.slab(B,3.12,6.2,kr)}
 // lantai dasar: jendela dua daun, pintu utama, jendela kanan
 S(.055);G.y0=g.y0=.07;bx(0,1,2.84,3.16,z-1.08,z,kr,true);bx(0,.03,.07,2.86,z-1.08,z,kr);bx(.97,1,.07,2.86,z-1.08,z,kr);
 if(!det){bx(.1,.3,.28,2.38,z-.07,z,pt);kc(.112,.192,.37,2.3,z-.07);kc(.208,.288,.37,2.3,z-.07);bx(.092,.308,.24,.3,z-.12,z,pt);bx(.315,.5,.12,2.4,z-.07,z,pt);kc(.335,.48,.24,2.28,z-.07);bx(.46,.468,1.05,1.3,z-.13,z-.1,'#8b9094');
 bx(.82,.955,.78,2.42,z-.07,z,pt);kc(.835,.94,1.3,2.35,z-.07);kc(.835,.94,.85,1.23,z-.07);bx(.06,.52,.07,.17,z-.55,z,'#d9d6cc')}
 // taman kecil di kiri depan, paving abu
 bx(.02,.36,.06,.24,.18,1.75,'#e6e1d5');bx(.035,.345,.24,.28,.26,1.67,C.rumput);G.blob(L(.1),.42,1.2,.24,C.semak,.9);G.blob(L(.27),.38,.75,.2,'#6aa53d',.85);bx(0,.02,.06,.5,0,z-1.08,kr);bx(.98,1,.06,.5,0,z-1.08,kr);
 // lantai atas coklat tua
 S(.06);G.y0=g.y0=3.12;if(!det)bx(.03,.97,3.16,6.24,z-.06,z,ck);
 if(!det)bx(.115,.295,3.62,5.78,z-.13,z-.05,pt);bx(.1,.31,5.74,5.86,z-.17,z-.05,pt);bx(.1,.31,3.54,3.64,z-.17,z-.05,pt);if(!det){kc(.135,.275,4.42,5.7,z-.13);kc(.135,.275,3.7,4.32,z-.13)}
 const cx=L(.685);if(!det)bx(.47,.9,3.16,5.42,z-.13,z-.05,pt);bx(.455,.915,5.4,5.5,z-.18,z-.05,pt);G.arch(cx,5.48,.52,z-.15,z-.05,pt,10);
 if(!det){for(const[a,b]of[[.485,.585],[.785,.885]]){kc(a,b,4.95,5.34,z-.13);kc(a,b,3.3,4.86,z-.13)}kc(.6,.681,3.24,5.34,z-.13);kc(.689,.77,3.24,5.34,z-.13)}
 // balkon dengan panel hitam bermotif garis, dan kanopi
 S(.07);bx(.39,.42,3.16,4.14,z-1.08,z-.06,kr);bx(.42,.97,3.2,4.02,z-1.05,z-.99,'#1f2224');bx(.42,.97,4.02,4.09,z-1.07,z-.97,'#34393c');
 const q=t=>L(.42+t*.55),ln=(a,b,c,e)=>{const A=[q(a),3.24+b*.74],Z=[q(c),3.24+e*.74];G.beam(A,Z,.026,z-1.066,z-1.05,'#a3a9ac')};
 [[0,.3,.1,.3],[.1,.3,.2,.75],[.2,.75,.42,.75],[.42,.75,.52,.35],[.52,.35,.72,.35],[.72,.35,.82,.8],[.82,.8,1,.8],[0,.65,.07,.65],[.07,.65,.15,.98],[.3,.02,.38,.38],[.38,.38,.46,.02],[.6,.98,.66,.62],[.66,.62,.76,.98],[.86,.02,.93,.4],[.93,.4,1,.4]].forEach(a=>ln(...a));
 bx(.4,.975,5.98,6.1,z-1,z,kr,true);
 atapGenteng(G,g,S,B,L,cx,w*.54,z,z,6.62,2.3,det?.017:.03)}
function fasadPutih(G,g,d,S,B,w0,w1,w,z,i){ // Clover 2-2, 2-3, 2-4
 const L=t=>w1-t*w,bx=(a,b,y0,y1,z0,z1,c,bt)=>G.box(L(a),L(b),y0,y1,z0,z1,c,bt),pu='#f5f3ef',ck='#5e4136',tp='#8e7b70',pt=C.pagar,kc=(a,b,y0,y1,zz,c)=>g.box(L(a),L(b),y0,y1,zz-.03,zz,c||'#6d6a5e'),cx=(w0+w1)/2;
 S(.03);G.y0=g.y0=3.12;G.slab(B,3.12,5.02,tp,false);G.slab(B,5.02,5.55,ck,false);G.slab(B,5.55,6.25,pu);
 // lantai dasar: jendela tipis, panel daun, pintu coklat dalam dinding batu alam
 S(.055);G.y0=g.y0=.07;bx(0,.045,.07,2.88,z-1.08,z,pu);bx(.955,1,.07,2.88,z-1.08,z,pu);
 bx(.1,.2,.78,2.24,z-.07,z,pt);kc(.118,.182,.86,2.16,z-.07,'#8a8062');
 bx(.25,.47,.76,2.22,z-.09,z,pt);bx(.268,.452,.85,2.13,z-.11,z-.08,'#23302a');
 {const u=t=>L(.268+t*.184),v=t=>.85+t*1.28,da=(a,b,an,l)=>{const X=u(a),Y=v(b),c=Math.cos(an),s=Math.sin(an),f=(m,n)=>[X-(s*m+c*n),Y+c*m-s*n,z-.118];hadap(G,[f(0,0),f(l*.45,l*.2),f(l,0),f(l*.45,-l*.2)],[X,Y,z+2],'#ded2b4')};
  G.beam([u(.32),v(.04)],[u(.56),v(.5)],.022,z-.12,z-.11,'#ded2b4');G.beam([u(.56),v(.5)],[u(.62),v(.94)],.022,z-.12,z-.11,'#ded2b4');
  [[.36,.12,-.9,.2],[.4,.18,1.05,.24],[.45,.3,-.75,.27],[.49,.36,1.0,.26],[.55,.48,-.65,.28],[.57,.54,.95,.25],[.59,.67,-.6,.26],[.6,.72,.85,.22],[.62,.84,-.3,.2],[.62,.84,.55,.18]].forEach(a=>da(...a))}
 {let n=i*7;for(let r=0;r<17;r++){const y=.1+r*.163;let t=.53-(r%2?.05:0);while(t<.86){const q=.07+((n*37)%5)*.018,a=Math.max(.53,t),b=Math.min(.86,t+q);if(b-a>.02)bx(a,b-.004,y,y+.155,z-.05-((n*13)%4)*.012,z,['#8d877c','#9f988b','#77736b','#aaa294','#857b6f'][(n*11)%5]);t+=q;n++}}}
 bx(.55,.745,.12,2.28,z-.12,z-.03,'#4a3128');bx(.565,.73,.15,2.22,z-.145,z-.1,'#6b4a3c');for(const y of[.35,.95,1.55])bx(.595,.7,y,y+.46,z-.155,z-.14,'#5c3e32');bx(.575,.588,1.0,1.2,z-.18,z-.14,'#c9cccb');bx(.52,.8,.07,.2,z-.6,z,'#b9b2a6');
 // bak bunga kiri, cemara kanan
 bx(.045,.17,.06,.36,.5,z-1.1,pu);bx(.055,.16,.36,.4,.56,z-1.14,'#5b4634');for(let k=0;k<4;k++){const zz=.75+k*.5;G.blob(L(.1),.55,zz,.2,k%2?C.semak:'#5a9438',.95);G.blob(L(.075+k%2*.05),.72,zz+.12,.07,k%2?'#e3b62f':'#d8663a',1)}
 G.box(L(.98),L(.8),.06,.2,.3,1.5,pt);G.box(L(.97),L(.81),.2,.24,.36,1.44,C.rumput);G.cyl(L(.89),.9,.36,.27,.24,.9,C.cemara,8);G.cyl(L(.89),.9,.33,.02,.8,2.15,C.cemara,8);
 // balkon berbingkai kotak putih, dinding belakang panel kayu coklat
 S(.07);G.y0=g.y0=3.1;bx(0,1,2.86,3.2,z-1.1,z,pu,true);bx(0,.075,3.2,6.3,z-1.1,z,pu);bx(.925,1,3.2,6.3,z-1.1,z,pu);bx(0,1,5.98,6.32,z-1.1,z,pu,true);bx(.075,.925,3.2,5.98,z-.05,z,ck);for(let t=.09;t<.92;t+=.045)bx(t,t+.006,3.2,5.98,z-.062,z-.05,'#4a3229');
 bx(.44,.56,5.955,5.985,z-.62,z-.5,'#ffe9bd',true);
 bx(.15,.85,3.2,5.12,z-.1,z-.04,pt);G.arch(cx,5.1,w*.165,z-.12,z-.04,pt,10);g.arch(cx,5.12,w*.115,z-.15,z-.11,'#b59a5f',10);for(const[a,b]of[[.175,.318],[.682,.825]]){kc(a,b,3.32,4.98,z-.1,'#a08d5c');bx((a+b)/2-.004,(a+b)/2+.004,3.32,4.98,z-.145,z-.13,pt);bx(a,b,4.42,4.45,z-.145,z-.13,pt)}
 kc(.352,.495,3.26,4.98,z-.1,'#b59a5f');kc(.505,.648,3.26,4.98,z-.1,'#b59a5f');bx(.352,.648,4.42,4.45,z-.145,z-.13,pt);
 for(const y of[3.4,3.62,3.84])bx(.075,.925,y,y+.022,z-1.03,z-1.005,'#c4cbce');bx(.07,.93,4.1,4.15,z-1.05,z-.99,'#dfe4e5');for(let k=0;k<=5;k++){const t=.08+k*.166;bx(t,t+.01,3.2,4.12,z-1.035,z-1,'#c4cbce')}
 // dinding samping naik di belakang gable, lalu atap
 S(.05);G.y0=g.y0=6.2;const sl=(B[2][0]-B[1][0])/(B[2][1]-B[1][1]);bx(0,1,6.25,7.5,z-.06,z+.1,pu);G.slab(B.map(p=>p),6.25,7.05,C.atap,true,.3);
 for(const[a,b]of[[0,.035],[.965,1]])for(let k=0;k<3;k++){const zz=z+k*.9;G.box(L(a)+sl*(zz-z),L(b)+sl*(zz-z),6.25,7.5-k*.12,zz,zz+.92,pu)}
 S(.065);G.y0=g.y0=6.2;const gw=w*.88,h=gw*.92;atapSegitiga(G,g,cx,gw,6.3,6.34,z-1.12,z-.9,h,pu,'#7d5a4b',.17,3);
 const a=gw*.13,b=6.5,k=h*.42,z1=z-1.12;G.prism([[cx-a-.1,b-.09],[cx+a+.1,b-.09],[cx+a+.1,b+k*.55],[cx,b+k+.16],[cx-a-.1,b+k*.55]],z1-.06,z1,pt);g.y0=6.2;g.prism([[cx-a,b],[cx+a,b],[cx+a,b+k*.55],[cx,b+k],[cx-a,b+k*.55]],z1-.08,z1-.05,'#9fb0b6');G.box(cx-.022,cx+.022,b,b+k*.95,z1-.1,z1-.075,pt);G.box(cx-a,cx+a,b+k*.42,b+k*.42+.045,z1-.1,z1-.075,pt)}
const GT=new Geo(); // kaca bening di luar rumah tur
function fasadPolos(G,g,d,S,B,w0,w1,w,z,i){ // Chrysanthemum 2 sampai 11, 16 sampai 25
 const L=t=>w1-t*w,bx=(a,b,y0,y1,z0,z1,c,bt)=>G.box(L(a),L(b),y0,y1,z0,z1,c,bt),pu='#fbfaf6',dd='#f3f2ed',pt=C.pagar,gp='#1f262c',kc=(a,b,y0,y1,zz,c)=>g.box(L(a),L(b),y0,y1,zz-.03,zz,c||gp),cx=L(.5),zB=z-1.1,q0=.09,q1=.91;
 G.y0=.07;S(.002);G.slab([[w1-.05,.12],[w0+.05,.12],[w0+.05,z],[w1-.05,z]],.1,.108,'#cdb99f');for(let k=1;k<9;k++)bx(.02,.98,.106,.111,k*z/9,k*z/9+.02,'#b8a488');for(let k=1;k<9;k++)G.box(L(k/9),L(k/9)+.02,.106,.111,.14,z,'#b8a488');
 S(.03);G.y0=g.y0=3.12;G.slab(B,3.12,6.25,pu);
 // lantai dasar: jendela tipis, panel ukir, pintu abu tua dalam dinding batu alam
 S(.055);G.y0=g.y0=.07;bx(0,.05,.07,2.9,z-1.15,z,pu);bx(.95,1,.07,2.9,z-1.15,z,pu);
 bx(.1,.215,.66,2.14,z-.06,z,pt);kc(.115,.2,1.28,2.07,z-.06);kc(.115,.2,.73,1.2,z-.06);
 bx(.27,.455,1.12,2.2,z-.05,z,'#c9963f');bx(.283,.442,1.18,2.14,z-.06,z-.04,'#dfae58');
 {const u=t=>L(.283+t*.159),v=t=>1.18+t*.96,da=(a,b,an,l,wd,c)=>{const X=u(a),Y=v(b),cs=Math.cos(an),s=Math.sin(an),f=(m,n)=>[X-(s*m+cs*n),Y+cs*m-s*n,z-.075];hadap(G,[f(0,0),f(l*.4,l*wd),f(l,0),f(l*.4,-l*wd)],[X,Y,z+2],c)};
  [[.3,.06,.1,.34,.2],[.7,.08,-.5,.3,.22],[.18,.32,.5,.28,.24],[.55,.3,-.15,.36,.2],[.82,.4,-.7,.26,.24],[.3,.58,.35,.3,.22],[.62,.62,-.3,.32,.2],[.2,.8,.9,.2,.26],[.8,.76,-.6,.2,.26],[.45,.1,.75,.22,.2]].forEach((a,k)=>da(...a,k%3===0?'#c08c38':k%3===1?'#eecb83':'#cf9d49'))}
 {let n=i*5;const cl=['#c79b60','#b3834b','#d9b47d','#a87545','#cfa66d','#bb8f58'];for(let r=0;r<18;r++){const y=.1+r*.154;let t=.56-(r%2?.045:0);while(t<.93){const q=.05+((n*37)%5)*.014,a=Math.max(.56,t),b=Math.min(.93,t+q);if(b-a>.015)bx(a,b-.003,y,y+.147,z-.04-((n*13)%4)*.012,z,cl[(n*11)%6]);t+=q;n++}}}
 bx(.605,.835,.12,2.24,z-.1,z-.03,'#2a323d');bx(.622,.818,.15,2.17,z-.13,z-.09,'#414c5b');for(let r=0;r<4;r++)for(let k=0;k<2;k++)bx(.645+k*.082,.713+k*.082,.27+r*.47,.62+r*.47,z-.142,z-.128,'#364150');bx(.628,.64,1.0,1.2,z-.17,z-.13,'#c9cccb');bx(.59,.86,.07,.2,z-.62,z,'#cfcdc7');
 // bak tanaman panjang di kanan dengan cemara
 bx(.885,.985,.06,.34,.3,2.15,pt);bx(.895,.975,.34,.37,.36,2.09,'#4c7a33');for(let k=0;k<5;k++)G.blob(L(.935),.42,.55+k*.32,.15,k%2?C.semak:'#5a9438',.8);G.cyl(L(.935),1.25,.34,.27,.4,.95,C.cemara,9);G.cyl(L(.935),1.25,.33,.02,.85,2.35,C.cemara,9);
 // kotak balkon menjorok, dinding belakang putih, lampu silinder hitam
 S(.07);G.y0=g.y0=2.8;bx(q0-.03,q1+.03,2.86,3.42,zB,z,pu,true);bx(q0,q0+.055,3.42,6.3,zB,z,pu);bx(q1-.055,q1,3.42,6.3,zB,z,pu);bx(q0,q1,6.05,6.34,zB,z,pu,true);bx(q0+.05,q1-.05,3.42,6.05,z-.03,z,dd);
 G.cyl(cx,z-.55,.06,.06,5.84,6.05,'#1b1d1f',10,false);
 bx(.285,.715,3.42,5.42,z-.1,z-.03,'#dfe5ea');for(const[a,b]of[[.302,.42],[.436,.564],[.58,.698]]){kc(a,b,4.22,5.36,z-.1);kc(a,b,3.5,4.14,z-.1)}
 bx(.255,.275,3.42,5.44,z-.07,z-.03,pt);bx(.725,.745,3.42,5.44,z-.07,z-.03,pt);{const r=w*.145;for(const e of[1,-1])G.box(cx+e*(r-.02),cx+e*w*.27,5.44,5.53,z-.11,z-.03,pt);G.arch(cx,5.44,r+.06,z-.12,z-.03,pt,14);G.arch(cx,5.42,r-.045,z-.135,z-.03,dd,14);G.arch(cx,5.42,r-.11,z-.145,z-.13,pt,14);G.arch(cx,5.42,r-.15,z-.16,z-.14,dd,14)}
 // pagar kaca dengan tiang stainless
 GT.frame(d.o[0],d.o[1],d.a);GT.id=g.id;GT.s=G.s;GT.y0=G.y0;GT.box(L(q0+.06),L(q1-.06),3.5,4.22,zB+.04,zB+.055,'#bfe3de');bx(q0+.05,q1-.05,4.25,4.3,zB+.02,zB+.08,'#cdd3d6');for(let k=0;k<4;k++){const t=q0+.07+k*(q1-q0-.15)/3;bx(t,t+.012,3.42,4.26,zB+.015,zB+.04,'#cdd3d6')}
 // atap genteng rendah di belakang, gable putih polos berlis
 S(.05);G.y0=g.y0=6.2;G.box(w0,w1,6.2,6.36,z-.28,z+.05,'#33383c',true);G.slab(B,6.25,7.05,'#474c51',true,.3);
 S(.065);const gw=w*.86,h=gw*.6,zg=zB-.03;bx(q0-.045,q1+.045,6.26,6.4,zB-.12,zB+.2,pt,true);atapSegitiga(G,g,cx,gw,6.38,6.42,zg,zg+.2,h,dd,pt,.15,2.6);
 {const k=h/(gw/2),a=gw/2-.34,yb=6.52,p=[[cx-a,yb],[cx+a,yb],[cx,yb+a*k]],m=(A,Z)=>G.beam(A,Z,.05,zg-.05,zg,pt);m(p[0],p[1]);m(p[1],p[2]);m(p[2],p[0])}
 {const a=.42,b=6.62,k=.34,t=.62;G.prism([[cx-a-.08,b-.07],[cx+a+.08,b-.07],[cx+a+.08,b+k],[cx,b+k+t+.1],[cx-a-.08,b+k]],zg-.07,zg,pt);G.prism([[cx-a+.1,b+k+.02],[cx+a-.1,b+k+.02],[cx,b+k+t-.12]],zg-.082,zg-.06,'#d7dad9');G.box(cx-a+.03,cx-.035,b,b+k-.06,zg-.082,zg-.06,'#cfd4d5');G.box(cx+.035,cx+a-.03,b,b+k-.06,zg-.082,zg-.06,'#cfd4d5')}}
// Freesia C9 berbatasan dengan rumah tur: bagian yang masuk ke dalam rumah tur dipotong
function rapat(d,P){if(d.b!=='Freesia'||d.n!=='C9')return P;const t=D.kav.find(k=>k.b==='Freesia'&&k.n==='C10'),c=Math.cos(d.a),s=Math.sin(d.a),C=Math.cos(t.a),S=Math.sin(t.a),j=q=>(d.o[0]+q[0]*c-q[1]*s-t.o[0])*C+(d.o[1]+q[0]*s+q[1]*c-t.o[1])*S+2.5,x=(A,B)=>{const u=j(A),v=j(B);return u<=0||u===v?A[0]:lerp(A[0],B[0],u/(u-v))};
 return[[x(P[0],P[1]),P[0][1]],P[1],P[2],[x(P[3],P[2]),P[3][1]]]}
function rumah(G,g,d,i,s){
 G.frame(d.o[0],d.o[1],d.a);g.frame(d.o[0],d.o[1],d.a);G.id=g.id=i;const P=pairs(d.p),B=rapat(d,pairs(d.h)),w0=d.w[0],w1=d.w[1],w=w1-w0,z=d.d,cx=(w0+w1)/2,m=i%2?1:-1;
 G.y0=0;G.s=sG(d.o[0]-d.dep*.5*Math.sin(d.a),d.o[1]+d.dep*.5*Math.cos(d.a),15);G.slab(P,.03,.07,C.lot);
 if(d.det||d.det45)return;
 const S=o=>{G.s=g.s=s+o};S(0);G.y0=g.y0=.07;G.slab(clipZ(P,z),.07,.1,C.paving);
 const fk=FASAD[d.b+' '+d.n]||(d.t===45&&!LAMA.includes(d.b)?5:0);S(.012);G.slab(B,.07,3.12,fk===2||fk>3?'#f5f3ef':fk?'#efe5d3':C.putih);if(fk){g.y0=.07;[0,fasadCokelat,fasadPutih,fasadTeras,fasadPolos,fasadKotak][fk](G,g,d,S,B,w0,w1,w,z,fk===2||fk>3?i:0);G.s=g.s=-9;return}
 const X=(a,b)=>m>0?[cx+a*w/2,cx+b*w/2]:[cx-b*w/2,cx-a*w/2],px=a=>cx+m*a*w/2;
 // lantai dasar mengikuti brosur: 39 batu alam di sisi carport, 52 batu alam mengapit pintu, 62 putih polos
 const t=d.t;S(.055);const dw=Math.min(.95,w*.2);let e;
 if(t===39){e=X(-.97,.06);batu(G,e[0],e[1],.1,2.82,z,ABU,i)}else if(t!==62){e=X(.08,.9);batu(G,e[0],e[1],.1,2.84,z-.0,ABU,i)}
 pintu(G,px(.38),.1,z-.05,dw);e=X(.62,.82);jendela(G,g,e[0],e[1],.35,2.15,z-.05,0,t===52?C.pintu:0);
 if(t===39||t===62){e=X(.18,.86);G.box(e[0],e[1],2.4,2.62,z-.09,z,C.pagar);g.box(e[0]+.07,e[1]-.07,2.45,2.57,z-.11,z-.07,C.kaca);const c=px(.52);G.box(c-.04,c+.04,2.45,2.57,z-.125,z-.1,C.pagar)}
 e=X(-.6,-.18);daun(G,e[0],e[1],t===62?.72:.9,t===62?2.05:1.98,z-.04,t===62?'#8f9695':t===39?'#33383a':'#2b3032',t===39?'#9aa1a2':'#f0f1ee');e=X(-.88,-.74);jendela(G,g,e[0],e[1],.35,2.1,z-.04);
 e=X(.25,.97);kebun(G,e[0],e[1],.25,Math.min(1.9,z*.55),(i*7)%5<2);
 if(d.s===2&&i%4===1&&w>4.2&&z>3){const c=['#eceeec','#b9bfc3','#8a1d19','#1f3f5c','#26292c'][i%5];S(.07);G.y0=.1;mobil(G,px(-.42),z*.5-.1,c);G.y0=.07}
 if(d.t===39){S(.03);G.y0=3.1;G.box(w0,w1,3.1,4.62,z-.5,z-.34,C.putih);sirip(G,w0,w1,3.2,4.62,z-.5);G.box(w0,w1,2.82,3.14,z-.95,z,C.putih,true);G.box(w0,w0+.14,.1,3.12,z-.9,z,C.putih);G.box(w1-.14,w1,.1,3.12,z-.9,z,C.putih);
  S(.045);G.slab(B,3.12,4.7,C.atap,true,.42);const gw=Math.min(2.5,w*.5);gable(G,g,px(.42),gw,3.08,z-1.02,z+.4,gw*1.15,2.2,1);{const x=px(.3),q=.42;G.y0=.1;G.cyl(x,q,.09,.06,.2,.34,'#262b2d',8);G.cyl(x,q,.03,.03,.34,1,'#262b2d',8);G.box(x-.08,x+.08,1,1.05,q-.08,q+.08,'#262b2d');G.lit=1;G.box(x-.055,x+.055,1.05,1.24,q-.055,q+.055,C.lampu);G.lit=0;G.box(x-.09,x+.09,1.24,1.29,q-.09,q+.09,'#262b2d')}return}
 S(.03);G.y0=3.12;G.slab(B,3.12,6.2,C.putih);S(.045);G.y0=6.2;G.slab(B,6.2,7.2,C.atap,true,.34);
 S(.055);G.y0=3.1;G.box(w0,w0+.15,.1,6.35,z-1,z,C.putih);G.box(w1-.15,w1,.1,6.35,z-1,z,C.putih);G.box(w0,w1,5.95,6.35,z-1,z,C.putih,true);G.box(w0,w1,6.35,7.3,z-.4,z-.28,C.putih);sirip(G,w0,w1,6.4,7.3,z-.4);
 G.box(w0+.15,w1-.15,3.15,5.95,z-.05,z,C.hijau);
 const gw=Math.min(3,w*(d.t===45?.74:.58)),gx=t===45?cx:px(t===62?-.27:-.2);S(.065);G.y0=6.2;gable(G,g,gx,gw,6.2,z-1.06,z+.5,gw*1.12);
 S(.07);G.y0=3.1;
 if(t===52){e=X(-.03,1);G.box(e[0],e[1],2.86,3.34,z-1.2,z,C.putih,true);jendela(G,g,gx-.62,gx+.62,3.95,5.12,z-.05);G.box(gx-.8,gx+.8,5.16,5.28,z-.18,z-.04,C.pagar);G.box(gx-.78,gx+.78,3.78,3.88,z-.18,z-.04,C.pagar);G.arch(gx,5.28,.52,z-.15,z-.04,C.pagar,14);G.arch(gx,5.28,.38,z-.165,z-.15,'#e6e7e2',14);e=X(.62,.78);jendela(G,g,e[0],e[1],3.95,5.12,z-.05)}
 else if(t===62){ // balkon kaca dari sisi carport sampai dekat jendela tinggi di atas pintu
  e=X(-.97,.66);G.box(e[0],e[1],2.86,3.2,z-1.05,z,C.putih,true);const r=X(.66,.97);G.box(r[0],r[1],2.62,3.2,z-.3,z,C.putih,true);pintu(G,gx,3.2,z-.05,.85);jendela(G,g,gx-1.02,gx-.6,3.36,5.2,z-.05);jendela(G,g,gx+.6,gx+1.02,3.36,5.2,z-.05);
  G.box(gx-1.22,gx+1.22,5.3,5.42,z-.22,z-.04,C.pagar);G.arch(gx,5.42,.52,z-.14,z-.04,C.pagar,14);G.arch(gx,5.42,.37,z-.16,z-.14,C.hijau,14);const v=X(.74,.86);jendela(G,g,v[0],v[1],3.45,5.4,z-.05);
  const p=X(.6,.66);G.box(p[0],p[1],3.2,4.24,z-1.05,z-.9,C.putih);const a=e[0]+(m>0?.12:.16),b=e[1]-(m>0?.16:.12);GT.frame(d.o[0],d.o[1],d.a);GT.id=g.id;GT.s=G.s;GT.y0=G.y0;GT.box(a,b,3.28,4.08,z-1,z-.985,'#bfe3de');const o=m>0?p[1]-.05:p[0]+.03;GT.box(o,o+.015,3.28,4.08,z-.9,z-.1,'#bfe3de');G.box(a,b,4.1,4.15,z-1.02,z-.97,'#d5dadb');G.box(o-.015,o+.03,4.1,4.15,z-.9,z-.05,'#d5dadb');for(let q=0;q<=4;q++){const x=lerp(a,b-.03,q/4);G.box(x,x+.03,3.2,4.12,z-1.015,z-1,'#d5dadb')}}
 else{G.box(w0,w1,2.86,3.2,z-1.05,z,C.putih,true);pintu(G,gx,3.2,z-.05,.85);jendela(G,g,gx-1.05,gx-.6,3.4,5.3,z-.05);jendela(G,g,gx+.6,gx+1.05,3.4,5.3,z-.05);G.arch(gx,5.42,.5,z-.12,z-.05,C.pagar);g.arch(gx,5.46,.36,z-.14,z-.1,C.kaca);
  G.box(w0+.15,w1-.15,4.05,4.11,z-1.02,z-.97,'#dfe3e2');for(let q=0;q<=6;q++){const x=lerp(w0+.17,w1-.2,q/6);G.box(x,x+.035,3.2,4.06,z-1.01,z-.98,'#dfe3e2')}}
 G.s=g.s=-9}

function fasadKotak(G,g,d,S,B,w0,w1,w,z,i){ // tipe 45 Fasad 1: kotak balkon putih, dinding hijau, lis hijau
 const L=t=>w1-t*w,bx=(a,b,y0,y1,z0,z1,c,bt)=>G.box(L(b),L(a),y0,y1,z0,z1,c,bt),pu='#f8f6f0',pt=C.pagar,lis='#6b8f5c',cx=L(.5),zB=z-1.1,q0=.1,q1=.9,kc=(a,b,y0,y1,zz)=>g.box(L(b),L(a),y0,y1,zz-.03,zz,C.kaca);
 G.y0=.07;S(.002);G.slab([[w1-.05,.12],[w0+.05,.12],[w0+.05,z],[w1-.05,z]],.1,.107,'#a09a90');for(let k=1;k<5;k++)bx(.02,.98,.105,.11,k*z/5,k*z/5+.02,'#857f76');for(let k=1;k<5;k++)G.box(L(k/5),L(k/5)+.02,.105,.11,.14,z,'#857f76');
 S(.03);G.y0=g.y0=3.12;G.slab(B,3.12,6.25,pu);
 // lantai dasar: jendela tipis, kisi daun, pintu hijau dalam dinding batu alam
 S(.055);G.y0=g.y0=.07;bx(0,.045,.07,2.9,z-1.05,z,pu);bx(.955,1,.07,2.9,z-1.05,z,pu);
 bx(.1,.21,.66,2.14,z-.06,z,pt);kc(.117,.193,.73,2.07,z-.06);bx(.117,.193,1.7,1.735,z-.1,z-.08,pt);daun(G,L(.465),L(.28),1.08,2.16,z,'#37352a','#c7b283');
 batu(G,L(.955),L(.53),.1,2.86,z,ABUC,i);bx(.605,.835,.12,2.26,z-.1,z-.03,pt);bx(.62,.82,.14,2.19,z-.13,z-.09,'#23703f');for(let k=1;k<5;k++)bx(.632,.808,.14+k*.41,.155+k*.41,z-.137,z-.128,'#1a5630');bx(.632,.644,1,1.22,z-.17,z-.13,'#d5d8d6');bx(.585,.855,.07,.2,z-.6,z,'#cfcac0');
 // bak tanaman dan cemara tinggi
 bx(.885,.985,.06,.36,.3,2.1,pt);bx(.895,.975,.36,.4,.36,2.04,'#4c7a33');for(let k=0;k<5;k++)G.blob(L(.935),.45,.52+k*.33,.16,k%2?C.semak:'#5a9438',.8);G.cyl(L(.935),1.3,.4,.34,.45,1.3,C.cemara,9);G.cyl(L(.935),1.3,.4,.02,1.15,3.3,C.cemara,9);
 // dinding hijau dengan lampu, lalu kotak balkon putih yang menjorok
 S(.07);G.y0=g.y0=2.8;bx(0,1,2.86,3.3,z-.1,z,pu,true);bx(.0,q0,3.3,6.2,z-.08,z,C.hijau);bx(q1,1,3.3,6.2,z-.08,z,C.hijau);for(const t of[.042,.958]){bx(t-.012,t+.012,4.62,4.94,z-.17,z-.08,'#2b3032');G.lit=1;bx(t-.009,t+.009,4.56,4.62,z-.165,z-.09,C.lampu);G.lit=0}
 bx(q0-.02,q1+.02,2.86,3.3,zB,z,pu,true);bx(q0,q0+.045,3.3,6.3,zB,z,pu);bx(q1-.045,q1,3.3,6.3,zB,z,pu);bx(q0,q1,6.02,6.34,zB,z,pu,true);bx(q0+.045,q1-.045,3.3,6.02,z-.03,z,C.hijau);
 bx(.225,.775,3.3,5.32,z-.1,z-.03,pt);for(const[a,b]of[[.24,.345],[.375,.495],[.505,.625],[.655,.76]]){kc(a,b,3.42,5.22,z-.1);bx(a,b,4.72,4.755,z-.145,z-.12,pt)}
 bx(.205,.795,5.3,5.4,z-.15,z-.03,pt);{const r=w*.125;G.arch(cx,5.4,r,z-.13,z-.03,pt,14);G.arch(cx,5.4,r*.72,z-.145,z-.13,'#e6e7e1',14)}
 bx(q0+.045,q1-.045,4.24,4.29,zB+.02,zB+.07,pt);bx(q0+.045,q1-.045,3.78,3.81,zB+.03,zB+.06,pt);for(let k=0;k<=6;k++){const t=lerp(q0+.05,q1-.06,k/6);bx(t,t+.01,3.3,4.25,zB+.03,zB+.06,pt)}
 // dinding atap bersirip, gable putih lancip berlis hijau
 S(.05);G.y0=g.y0=6.2;G.slab(B,6.25,7.1,C.atap,true,.34);G.box(w0,w1,6.2,7.2,z-.34,z-.2,pu);sirip(G,w0,w1,6.3,7.2,z-.34);
 S(.065);const gw=w*.84,h=gw*.98,zg=zB-.03;atapSegitiga(G,g,cx,gw,6.32,6.38,zg,zg+.2,h,pu,lis,.17,2.5);
 {const a=gw*.13,b=6.38+h*.1,k=h*.34,f=(q,zz,c)=>G.prism([[cx-a-q,b-q],[cx+a+q,b-q],[cx+a+q,b+k*.55],[cx,b+k+q*1.3],[cx-a-q,b+k*.55]],zz-.03,zz,c);f(.09,zg,pt);f(.02,zg-.03,'#dcded9');G.box(cx-.025,cx+.025,b,b+k*.9,zg-.075,zg-.06,pt);G.box(cx-a,cx+a,b+k*.45,b+k*.45+.045,zg-.075,zg-.06,pt)}}

// titik mata untuk Pemandangan dari rumah (balkon.js): balkon, jendela lantai atas (fasad tanpa balkon), atau teras (tipe 39 satu lantai)
function mataRumah(d){const i=D.kav.indexOf(d),fk=FASAD[d.b+' '+d.n]||(d.t===45&&!LAMA.includes(d.b)?5:0),w0=d.w[0],w1=d.w[1],w=w1-w0,z=d.d,L=t=>w1-t*w,m=i%2?1:-1,px=a=>(w0+w1)/2+m*a*w/2,
  [n,u,y,v]=fk===1?['balkon',L(.695),4.72,z-.23]:fk===2?['balkon',L(.5),4.72,z-.23]:fk===3?['jendela',L(.69),4.72,z-1]:fk===4?['balkon',L(.5),4.94,z-.24]:fk===5?['balkon',L(.5),4.82,z-.24]:d.t===39?['teras',px(-.36),1.66,z-.62]:d.t===52?['jendela',px(-.2),4.72,z-.3]:d.t===62?['balkon',px(-.155),4.72,z-.23]:['balkon',(w0+w1)/2,4.72,z-.23],
  c=Math.cos(d.a),s=Math.sin(d.a);let p=[d.o[0]+u*c-v*s,y,d.o[1]+u*s+v*c];const h=RC.find(h=>h.d===d&&h.spot&&h.spot.balkon);if(h){const q=h.spot.balkon.p,k=h.wp(q[0],q[1],q[2]);p=[k.x,k.y,k.z]}
  return{nama:n,p,yaw:Math.atan2(s,-c)}}

/* ---------- rumah contoh: denah tipe 62 dibangun lengkap di Freesia C10 ---------- */
let prNew=0,gm1,gm2,gm3,HD,hx=0,hz=0,ha=0,door,innerMats=[],cang62;
let RC=[],RA=null; // semua rumah contoh, dan yang sedang aktif (dimasuki atau paling dekat)
const PX=X=>2.475-X*.99; // X denah dari kiri ke u lokal
const wp=(X,y,Y)=>{const c=Math.cos(ha),s=Math.sin(ha),u=PX(X);return V(hx+u*c-Y*s,y,hz+u*s+Y*c)};
function rumahDetail(d,i,s){
 hx=d.o[0];hz=d.o[1];ha=d.a;const G=new Geo(),g=new Geo(),I=new Geo();I.polos=1;G.rek=I.rek=G.tinggi=I.tinggi=1;HD={d,i,s};
 for(const q of[G,g,I]){q.frame(hx,hz,ha);q.id=i;q.y0=.07}
 const set=(o,y)=>{G.s=g.s=I.s=s+o;G.y0=g.y0=I.y0=y};
 const b=(Q,X0,X1,y0,y1,Y0,Y1,c,bt)=>Q.box(PX(X1),PX(X0),y0,y1,Y0,Y1,c,bt),r=(X0,X1,y0,y1,Y0,Y1,c,q)=>I.rbox(PX(X1),PX(X0),y0,y1,Y0,Y1,c,q);
 // dinding dengan bukaan: op=[a0,a1,y0,y1]
 const wx=(Q,X0,X1,Y,t,y0,y1,c,op=[])=>{let x=X0;op.sort((a,b)=>a[0]-b[0]).forEach(o=>{if(o[0]>x)b(Q,x,o[0],y0,y1,Y,Y+t,c);if(o[2]>y0)b(Q,o[0],o[1],y0,o[2],Y,Y+t,c);if(o[3]<y1)b(Q,o[0],o[1],o[3],y1,Y,Y+t,c,true);x=o[1]});if(x<X1)b(Q,x,X1,y0,y1,Y,Y+t,c)};
 const wz=(Q,Y0,Y1,X,t,y0,y1,c,op=[])=>{let y=Y0;op.sort((a,b)=>a[0]-b[0]).forEach(o=>{if(o[0]>y)b(Q,X,X+t,y0,y1,y,o[0],c);if(o[2]>y0)b(Q,X,X+t,y0,o[2],o[0],o[1],c);if(o[3]<y1)b(Q,X,X+t,o[3],y1,o[0],o[1],c,true);y=o[1]});if(y<Y1)b(Q,X,X+t,y0,y1,y,Y1,c)};
 const F0=.2,F1=3.25,C0=3.02,C1=6.05,W0='#f3f1ea',L=5,BK=10.4,FR=3.7,end=d.dep-.15;
 // halaman
 set(0,.07);b(G,0,L,.07,.1,0,4.7,C.paving);b(G,0,2.6,.1,.2,2.6,3.7,'#c9c9c4');b(G,1.5,2.6,.1,.15,2.2,2.6,'#c9c9c4');
 b(G,0,L,.07,.12,BK,end,C.rumput);for(let q=0;q<9;q++)G.blob(PX(.4+q*.53),.35,end-.35,.33,q%2?C.semak:'#5a9638');
 // struktur
 set(.012,.07);b(G,0,L,.07,F0,FR,BK,'#bdbab2');wz(G,FR,end,0,.1,.1,C0,W0);wz(G,4.7,end,L-.1,.1,.1,C0,W0);
 wx(G,.1,2.6,FR,.12,F0,C0,W0,[[.42,1.42,.36,2.34],[1.62,2.42,F0,2.3]]);wz(G,FR,4.7,2.6,.12,F0,C0,W0);wx(G,2.6,L-.1,4.7,.12,F0,C0,W0,[[4.05,4.7,.82,2.38]]);
 const kr='#efe5d3';wx(G,.1,2.6,FR-.03,.03,F0,C0,kr,[[.42,1.42,.36,2.34],[1.62,2.42,F0,2.3]]);wx(G,2.6,L-.1,4.67,.03,F0,C0,kr,[[4.05,4.7,.82,2.38]]);wz(G,FR,4.7,2.72,.02,F0,C0,kr);
 wx(G,.1,L-.1,BK-.12,.12,F0,C1,W0,[[.55,1.35,3.9,5.3]]);
 wx(G,.1,2.6,9.35,.1,F0,C0,W0,[[1.75,2.5,F0,2.3],[.3,1.3,1.3,2.3]]);
 set(.03,3.02);b(G,0,L,C0,F1,2.62,7.43,W0,true);b(G,0,4.05,C0,F1,7.43,BK,W0,true);b(G,4.9,L,C0,F1,7.43,BK,W0);wz(G,9.45,BK-.12,2.5,.1,F0,C0,W0);
 wz(G,FR,BK,0,.1,F1,C1,W0);wz(G,FR,BK,L-.1,.1,F1,C1,W0);
 const op=[[.66,1.4,3.74,5.68],[2.4,2.87,3.36,5.35],[3,3.85,F1,5.4],[3.98,4.45,3.36,5.35]];
 wx(G,.1,L-.1,FR+.03,.1,F1,C1,W0,op.map(o=>o.slice()));wx(G,.1,L-.1,FR-.01,.04,F1,6.24,'#54372d',op.map(o=>o.slice()));
 b(G,.02,L-.02,C1,6.2,FR+.02,BK,W0,true);
 // fasad coklat yang sama dengan Clover 2-1
 fasadCokelat(G,g,d,o=>{G.s=g.s=s+o},[[PX(0),FR],[PX(L),FR],[PX(L),BK+.12],[PX(0),BK+.12]],PX(L),PX(0),PX(0)-PX(L),FR,true);
 // bingkai bukaan
 set(.07,.1);const fr=(X0,X1,y0,y1,Y,n)=>{b(G,X0-.07,X0,y0-.07,y1+.07,Y-.06,Y+.14,C.pagar);b(G,X1,X1+.07,y0-.07,y1+.07,Y-.06,Y+.14,C.pagar);b(G,X0,X1,y1,y1+.07,Y-.06,Y+.14,C.pagar,true);b(G,X0,X1,y0-.07,y0,Y-.06,Y+.14,C.pagar);for(let q=1;q<(n||1);q++){const x=lerp(X0,X1,q/n);b(G,x-.02,x+.02,y0,y1,Y,Y+.05,C.pagar)}};
 fr(.42,1.42,.36,2.34,FR);b(G,.87,.97,.36,2.34,FR-.03,FR+.08,C.pagar);for(const[x,y]of[[.42,.87],[.97,1.42]]){b(G,x,x+.045,.36,2.34,FR,FR+.06,C.pagar);b(G,y-.045,y,.36,2.34,FR,FR+.06,C.pagar);b(G,x,y,.36,.41,FR,FR+.06,C.pagar);b(G,x,y,2.29,2.34,FR,FR+.06,C.pagar)}b(G,.3,1.54,.25,.3,FR-.12,FR,C.pagar);fr(4.05,4.7,.82,2.38,4.7);b(G,4.05,4.7,1.3,1.36,4.7,4.76,C.pagar);fr(.66,1.4,3.74,5.68,FR);b(G,.66,1.4,4.34,4.41,FR,FR+.06,C.pagar);fr(2.4,2.87,3.36,5.35,FR);b(G,2.4,2.87,4.86,4.92,FR,FR+.06,C.pagar);fr(3.98,4.45,3.36,5.35,FR);b(G,3.98,4.45,4.86,4.92,FR,FR+.06,C.pagar);fr(3,3.85,F1,5.4,FR);fr(1.62,2.42,F0,2.3,FR);fr(.3,1.3,1.3,2.3,9.35,2);fr(.55,1.35,3.9,5.3,BK-.12,2);
 // balkon
 b(G,.05,L-.05,3.14,F1,2.62,2.7,kr);r(4.42,4.82,F1,3.62,2.95,3.35,'#e8e4da',.05);I.blob(PX(4.62),3.92,3.16,.3,'#4d8c34');r(2.2,2.6,F1,3.62,2.95,3.35,'#e8e4da',.05);I.blob(PX(2.4),3.9,3.16,.28,'#5d9a3e');
 // ---- interior lantai dasar ----
 set(.07,.1);const kn='#d3a868',kd='#b0733f',ck='#e9e1d2',ab='#75797d';
 wz(I,4.82,7.35,2.62,.08,F0,C0,W0);wx(I,2.62,L-.1,7.35,.08,F0,C0,W0,[[2.78,3.5,F0,2.3]]);wz(I,7.43,9.35,3.72,.08,F0,C0,W0,[[7.55,8.2,F0,2.3]]);wx(I,3.72,4.05,9.35,.08,F0,C0,W0);wx(I,4.05,L-.1,9.35,.08,F0,1.56,W0);
 // sofa, meja, tv
 r(.12,.95,F0,.42,4.5,6.6,'#d8d2c6',.04);r(.12,.34,.4,.92,4.5,6.6,'#e6e1d6',.07);r(.12,.95,.4,.66,4.5,4.7,'#e6e1d6',.06);r(.12,.95,.4,.66,6.4,6.6,'#e6e1d6',.06);r(.34,.95,.4,.56,4.71,5.54,ck,.05);r(.34,.95,.4,.56,5.56,6.39,ck,.05);
 r(.32,.5,.56,.92,4.8,5.2,'#c8bfae',.06);r(.32,.5,.56,.92,5.35,5.75,'#7f8f6a',.06);r(.32,.5,.56,.92,5.9,6.3,'#c8bfae',.06);
 I.cyl(PX(1.5),5.55,.78,.78,F0+.005,F0+.02,'#c9a877',28);I.cyl(PX(1.5),5.55,.6,.6,F0+.02,F0+.026,'#b8935f',28);I.cyl(PX(1.45),5.4,.36,.36,.52,.57,kd,24);I.cyl(PX(1.45),5.4,.05,.05,F0,.52,'#4b3a2a',8);I.cyl(PX(1.45),5.4,.22,.2,F0,.23,'#4b3a2a',14);I.cyl(PX(1.6),6,.2,.2,F0,.5,'#efece4',18);
 I.cyl(PX(1.4),5.35,.06,.05,.57,.72,'#e8e4da',10);I.blob(PX(1.4),.83,5.35,.12,'#5d8a45');r(1.52,1.72,.575,.6,5.42,5.62,'#f4f2ec',.01);
 r(2.22,2.6,F0+.12,.62,4.95,6.75,kn,.02);b(I,2.21,2.225,F0+.15,.59,5.54,5.55,'#8b6a3c');b(I,2.21,2.225,F0+.15,.59,6.15,6.16,'#8b6a3c');r(2.55,2.6,.95,1.75,5.15,6.5,'#14181a',.015);b(I,2.3,2.45,.62,.86,4.98,5.05,'#e6dccb');I.blob(PX(2.38),.95,5.02,.13,'#5c8b43');
 r(.12,.15,1.35,2.05,4.95,5.5,'#efe9dc',.01);b(I,.15,.155,1.42,1.98,5.02,5.43,'#f7f3ea');r(.12,.15,1.35,2.05,5.65,6.2,'#efe9dc',.01);b(I,.15,.155,1.42,1.98,5.72,6.13,'#f7f3ea');
 const lukis=(X,y,Y,col,t)=>{for(let q=0;q<5;q++){const a=(q%2?1:-1)*(.75-q*.05),yy=y-.2+q*.09,L2=.2-q*.018,pt=(m,n)=>[PX(X),yy+Math.cos(a)*m-Math.sin(a)*n,Y+Math.sin(a)*m+Math.cos(a)*n];I.face([pt(0,0),pt(L2*.5,-.045),pt(L2,0),pt(L2*.5,.045)],col);I.face([pt(0,0),pt(L2*.5,.045),pt(L2,0),pt(L2*.5,-.045)],col)}b(I,X-.002,X,y-.24,y+.24,Y-.006,Y+.006,col)};
 lukis(.16,1.7,5.22,'#5d7f4a');lukis(.16,1.7,5.92,'#a8683f');
 // tirai jendela depan
 for(const x of[.2,1.45]){r(x,x+.13,.24,2.5,3.84,3.9,'#efe8d8',.02)}b(I,.16,1.6,2.5,2.54,3.85,3.89,'#6b5138');
 // dapur
 r(.12,.76,F0+.08,1,7.45,9.3,'#eef0ec',.015);b(I,.1,.8,1,1.05,7.43,9.33,'#3b3f42');for(const y of[7.45,8.07,8.69])b(I,.755,.765,.32,.95,y+.03,y+.57,'#dfe3dc');for(const y of[7.95,8.57,9.19])b(I,.76,.79,.78,.8,y-.36,y-.1,'#8a8f90');
 r(.2,.68,1.05,1.075,7.6,8.25,'#141718',.01);for(const y of[7.76,8.08])I.cyl(PX(.44),y,.1,.1,1.075,1.1,'#5b6063',14);b(I,.24,.62,1.052,1.06,8.5,9,'#b9bfc1');b(I,.28,.58,1.06,1.064,8.55,8.95,'#7e8689');b(I,.2,.23,1.05,1.36,8.73,8.77,'#c7cccd');b(I,.2,.4,1.33,1.36,8.73,8.77,'#c7cccd');
 r(.12,.48,1.75,2.5,7.45,9.3,kn,.015);for(const y of[8.07,8.69])b(I,.48,.485,1.77,2.48,y-.005,y+.005,'#8b6a3c');b(I,.1,.112,1.05,1.75,7.43,9.33,'#dfe5d9');r(.14,.6,1.62,1.75,7.62,8.23,'#5b6063',.02);
 r(.12,.82,F0,1.95,6.72,7.38,'#8b9296',.03);b(I,.82,.825,1.3,1.31,6.74,7.36,'#5c6266');b(I,.82,.85,.9,1.25,6.8,6.83,'#a9afb1');
 // kamar bawah
 r(2.85,4.88,F0+.08,.5,4.92,6.02,kd,.03);r(2.82,4.88,.5,.72,4.9,6.04,'#f3efe7',.07);r(2.8,4.25,.56,.78,4.88,6.06,'#b9a99a',.05);r(4.35,4.8,.7,.9,5.02,5.9,'#fbf9f4',.08);r(4.82,4.9,F0,1.2,4.86,6.08,kd,.03);r(3.1,3.7,.77,.83,4.86,6.08,'#8d7768',.02);
 I.cyl(PX(3.4),6.5,.62,.62,F0+.005,F0+.02,'#c9a877',26);r(4.3,4.89,F0,2.3,6.45,7.32,kn,.015);b(I,4.295,4.3,F0+.05,2.25,6.88,6.89,'#8b6a3c');b(I,4.27,4.3,1.1,1.35,6.8,6.83,'#6a4d2a');b(I,4.27,4.3,1.1,1.35,6.94,6.97,'#6a4d2a');
 for(const x of[3.84,4.72])r(x,x+.16,.75,2.5,4.86,4.93,'#e9e2d2',.03);b(I,3.8,4.89,2.5,2.54,4.86,4.9,'#8b6a3c');r(2.95,3.6,1.45,2.05,4.83,4.86,'#efe9dc',.01);b(I,3.02,3.53,1.52,1.98,4.86,4.865,'#7f9b6c');r(4.86,4.89,1.5,1.95,5.2,5.75,'#7f9b6c',.01);
 // kamar mandi bawah
 r(4.35,4.85,F0,.6,8.45,8.85,'#fbfbf8',.08);r(4.66,4.88,.55,1.05,8.42,8.88,'#fbfbf8',.05);b(I,4.85,4.88,.95,1.95,7.72,7.75,'#aeb5b8');b(I,4.68,4.87,1.93,1.96,7.72,7.75,'#aeb5b8');I.cyl(PX(4.68),7.735,.08,.08,1.89,1.92,'#aeb5b8',14);b(I,4.84,4.88,1,1.08,7.62,7.85,'#8f979b');
 {const u='#bfd8cc',g2='#a5c4b6';b(I,4.885,4.898,F0,2.1,7.44,8.3,u);b(I,4.885,4.898,F0,1.5,8.3,9.34,u);b(I,3.81,4.885,F0,1.5,9.335,9.347,u);b(I,3.81,4.885,F0,2.05,7.433,7.445,u);
  for(let y=F0+.3;y<2.1;y+=.3){b(I,4.88,4.886,y,y+.008,7.44,y<1.5?9.34:8.3,g2);b(I,3.81,4.885,y,y+.008,7.444,7.449,g2);if(y<1.5)b(I,3.81,4.885,y,y+.008,9.33,9.336,g2)}
  for(let Y=7.74;Y<9.3;Y+=.3)b(I,4.88,4.886,F0,Y<8.3?2.1:1.5,Y,Y+.008,g2)}
 // tangga mengikuti denah: 3 anak belok, 2 lurus, 3 belok, 4 lurus, 3 belok, lalu lantai atas (16 naikan)
 const rs=(F1-F0)/16,ky=['#a5663a','#b37244'],kt='#7f4c2c',pol=(P,y0,y1,c,top)=>I.slab(P.map(q=>[PX(q[0]),q[1]]),y0,y1,c,top);
 const anak=(n,P,isi)=>{const y=F0+rs*n;pol(P,y-.045,y,ky[n%2]);pol(P,isi?F0:y-.31,y-.045,kt,false)},kt4=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
 anak(1,[[3.42,9.44],[2.62,9.44],[2.62,9.902]],1);anak(2,[[3.42,9.44],[2.62,9.902],[2.62,10.28],[2.941,10.28]],1);anak(3,[[3.42,9.44],[2.941,10.28],[3.42,10.28]],1);
 anak(4,kt4(3.42,3.735,9.44,10.28),1);anak(5,kt4(3.735,4.05,9.44,10.28),1);
 anak(6,[[4.05,9.44],[4.05,10.28],[4.535,10.28]],1);anak(7,[[4.05,9.44],[4.535,10.28],[4.9,10.28],[4.9,9.931]],1);anak(8,[[4.05,9.44],[4.9,9.931],[4.9,9.44]],1);
 for(let q=0;q<4;q++)anak(9+q,kt4(4.05,4.9,9.15-q*.29,9.44-q*.29));
 anak(13,[[4.05,8.28],[4.9,8.28],[4.9,7.789]]);anak(14,[[4.05,8.28],[4.9,7.789],[4.9,7.43],[4.541,7.43]]);anak(15,[[4.05,8.28],[4.541,7.43],[4.05,7.43]]);
 b(I,3.76,4.05,F1,F1+.014,7.43,8.35,ky[0]);b(I,4.05,4.062,F0+rs*15,F1+.014,7.43,8.35,kt);b(I,4.05,4.062,F0+rs*12,F1+.014,8.28,8.35,kt);
 // dinding kiri ruang tangga dan langit-langit miring kamar mandi di bawahnya
 for(let q=0;q<4;q++)b(I,3.98,4.05,F0+rs*(9+q)-.4,C0,Math.max(8.28,9.15-q*.29),9.44-q*.29,W0,true);b(I,3.98,4.05,2.06,C0,7.43,8.28,W0,true);
 {const f=(Y0,h0,Y1,h1)=>hadap(I,[[PX(4),h0,Y0],[PX(4.9),h0,Y0],[PX(4.9),h1,Y1],[PX(4),h1,Y1]],[PX(4.45),h0+3,(Y0+Y1)/2],W0);f(9.35,1.54,8.28,2.12);f(8.28,2.12,7.43,2.3)}
 // pegangan tangan kayu menempel di dinding luar
 {const H=n=>F0+rs*n+.88,tl=[[2.72,H(2.1),10.21],[3.42,H(3.5),10.21],[4.05,H(5.5),10.21],[4.66,H(6.9),10.21],[4.83,H(7.2),10.04],[4.83,H(8.6),9.44],[4.83,H(12.6),8.28],[4.83,H(13.9),7.7]],w=.024;
  for(let k=0;k<tl.length-1;k++){const A=[PX(tl[k][0]),tl[k][1],tl[k][2]],Z=[PX(tl[k+1][0]),tl[k+1][1],tl[k+1][2]],dx=Z[0]-A[0],dz=Z[2]-A[2],l=Math.hypot(dx,dz),nx=-dz/l*w,nz=dx/l*w,m=[(A[0]+Z[0])/2,(A[1]+Z[1])/2,(A[2]+Z[2])/2],t=(q,i,j)=>[q[0]+nx*i,q[1]+w*1.3*j,q[2]+nz*i];
   for(const[i,j,i2,j2]of[[1,1,-1,1],[-1,1,-1,-1],[-1,-1,1,-1],[1,-1,1,1]])hadap(I,[t(A,i,j),t(Z,i,j),t(Z,i2,j2),t(A,i2,j2)],m,'#6a4128')}}
 // bingkai kecil naik mengikuti tangga
 [[9.5,2.9,'#7f9b6c'],[8.98,3.24,'#c98d5a'],[8.46,3.6,'#6d8f5c']].forEach(([Y,y,c])=>{r(4.872,4.899,y,y+.44,Y,Y+.34,'#8b6a3c',.008);b(I,4.868,4.873,y+.04,y+.4,Y+.04,Y+.3,'#f3efe4');b(I,4.864,4.869,y+.12,y+.32,Y+.1,Y+.24,c)});
 // ---- interior lantai atas ----
 set(.075,3.02);
 wz(I,FR+.13,6.3,1.98,.08,F1,C1,W0);wx(I,.1,1.6,7.35,.08,F1,C1,W0);wz(I,6.3,7.35,1.58,.08,F1,C1,W0,[[6.42,7.15,F1,5.35]]);wx(I,1.58,2.06,6.22,.08,F1,C1,W0);
 wx(I,2.06,3.3,6.3,.08,F1,C1,W0,[[2.15,2.9,F1,5.35]]);wz(I,6.3,7.35,3.26,.08,F1,C1,W0);wx(I,3.26,L-.1,7.35,.08,F1,C1,W0);
 wz(I,7.43,BK-.12,1.58,.08,F1,C1,W0);wx(I,1.58,4.05,8.35,.08,F1,C1,W0,[[1.75,2.45,F1,5.35]]);wz(I,8.35,BK-.12,3.98,.08,F1,C1,W0);
 // kamar utama
 r(2.95,4.88,F1+.08,3.55,4.35,6.05,'#5a4632',.03);r(2.9,4.85,3.55,3.8,4.32,6.08,'#f1ede5',.08);r(2.88,4.2,3.6,3.86,4.3,6.1,'#8f9599',.06);r(3.2,3.62,3.84,3.9,4.28,6.12,'#2f3a42',.03);r(4.3,4.75,3.78,4,4.45,5.15,'#ffffff',.09);r(4.3,4.75,3.78,4,5.25,5.95,'#ffffff',.09);r(4.2,4.42,3.8,4.02,4.95,5.45,'#c2562c',.07);r(4.8,4.9,F1,4.55,4.25,6.15,'#6b5138',.04);
 b(I,2.45,4.6,F1+.005,F1+.02,4.1,6.2,'#7b6f63');b(I,2.55,4.5,F1+.02,F1+.024,4.2,6.1,'#93867a');r(4.62,4.89,F1,3.7,3.95,4.25,kn,.02);I.cyl(PX(4.76),4.1,.04,.04,3.7,3.9,'#c7a36b',8);I.cyl(PX(4.76),4.1,.12,.09,3.9,4.12,'#fff2d6',14);
 r(3.36,4.2,3.95,4,6.85,7.33,kn,.012);b(I,3.4,3.44,F1,3.95,6.9,6.94,'#8b6a3c');b(I,4.1,4.14,F1,3.95,6.9,6.94,'#8b6a3c');r(3.55,3.95,F1+.42,F1+.48,6.45,6.8,'#2d3336',.02);b(I,3.72,3.78,F1,F1+.42,6.6,6.66,'#2d3336');r(3.55,3.95,F1+.48,F1+.95,6.42,6.47,'#2d3336',.02);r(4.25,4.89,F1,5.4,6.6,7.33,kn,.015);r(3.5,4,4.3,4.75,7.31,7.34,'#efe9dc',.01);b(I,3.55,3.95,4.35,4.7,7.3,7.31,'#6d8f5c');
 for(const x of[2.24,2.88,3.86,4.47])r(x,x+.12,3.32,5.7,3.86,3.93,'#e9e2d2',.03);b(I,2.16,4.68,5.7,5.75,3.87,3.92,'#6b5138');r(4.86,4.89,4.8,5.4,4.75,5.65,'#dcd3c0',.01);
 // kamar anak
 r(.13,1.18,F1+.08,3.5,3.95,6,kn,.03);r(.12,1.2,3.5,3.72,3.92,6.02,'#f3efe7',.07);r(.1,1.22,3.55,3.78,4.6,6.04,'#8fb07a',.05);r(.25,1.05,3.7,3.9,4,4.4,'#ffffff',.08);I.cyl(PX(1.3),5.3,.5,.5,F1+.005,F1+.02,'#c9a877',24);r(.12,.72,F1,5.3,6.45,7.32,kn,.015);
 // kamar mandi atas dan cuci
 r(2.55,3,F1,3.65,9.6,10.2,'#fbfbf8',.08);r(2.52,3.03,3.6,4.05,10.02,10.26,'#fbfbf8',.05);b(I,3.4,3.46,5.2,5.4,10.22,10.27,'#b9bfc1');r(.15,.75,F1,4.1,8.7,9.3,'#f2f3f2',.04);I.cyl(PX(.45),8.695,.2,.2,3.6,3.62,'#40474b',14);
 {const ub='#dde8e2';b(I,1.62,3.94,F1,5.15,10.255,10.265,ub);b(I,1.62,1.635,F1,5.15,8.39,10.26,ub);b(I,3.925,3.94,F1,5.15,8.39,10.26,ub);for(let y=F1+.3;y<5.15;y+=.3)b(I,1.62,3.94,y,y+.008,10.25,10.256,'#c3d2ca');for(let x=1.95;x<3.9;x+=.33)b(I,x,x+.008,F1,5.15,10.25,10.256,'#c3d2ca');
 r(1.64,2.06,F1+.1,F1+.72,9.4,10,kn,.015);r(1.64,2.1,F1+.72,F1+.84,9.36,10.04,'#ffffff',.04);b(I,1.7,1.73,F1+.84,F1+1.02,9.68,9.72,'#b9bfc1');b(I,1.7,1.84,F1+1,F1+1.02,9.68,9.72,'#b9bfc1');b(I,1.635,1.65,4.25,5,9.42,9.98,'#b7cfd6');
 b(I,3.18,3.2,F1,5.1,9.5,9.54,'#b9bfc1');b(I,3.18,3.2,5.08,5.1,9.5,10.25,'#b9bfc1');b(I,3.2,3.92,F1+.006,F1+.05,9.5,9.56,'#e6e8e6');b(I,3.5,3.53,3.95,5.2,10.22,10.245,'#b9bfc1');b(I,3.46,3.57,5.16,5.2,10,10.24,'#b9bfc1')}
 // lukisan di ujung tangga
 r(4.12,4.8,4.35,5.3,7.432,7.462,'#8b6a3c',.01);b(I,4.17,4.75,4.4,5.25,7.462,7.466,'#e9efe2');b(I,4.17,4.75,4.4,4.62,7.466,7.469,'#4f7f56');b(I,4.17,4.75,4.62,4.78,7.466,7.468,'#86ab78');b(I,4.17,4.75,4.78,4.9,7.466,7.467,'#bcd0a8');b(I,4.4,4.52,4.98,5.1,7.466,7.469,'#d99a55');r(3.42,3.86,4.45,5.15,7.432,7.46,'#8b6a3c',.01);b(I,3.46,3.82,4.49,5.11,7.46,7.464,'#f3efe4');b(I,3.55,3.73,4.6,5,7.464,7.467,'#7f9b6c');
 // lampu gantung dan plafon
 for(const q of[[1.35,5.5,C0],[1.35,8.2,C0],[3.7,5.9,C0],[3.2,5.3,C1],[1,5,C1],[2.6,7.7,C1],[2.7,9.3,C1],[4.47,8.85,C1]]){I.lit=1;I.cyl(PX(q[0]),q[1],.13,.13,q[2]-.03,q[2]-.012,'#fff6e2',16);const y=q[2]-.03,p=[];for(let k=0;k<16;k++){const a=k/16*6.2832;p.push([PX(q[0])+Math.cos(a)*.13,y,q[1]+Math.sin(a)*.13])}I.face(p,'#fff6e2');I.lit=0}
 // daun pintu
 const doorG=new Geo();doorG.frame(0,0,0);doorG.id=i;doorG.s=s+.07;doorG.box(0,.79,0,2.08,-.02,.025,'#f4f2ec',true);doorG.box(.13,.66,.22,1.94,-.03,-.02,'#6d7f87');doorG.box(.13,.66,.22,1.94,.025,.035,'#6d7f87');doorG.box(.13,.66,1.02,1.07,-.036,-.028,'#f4f2ec');doorG.box(.13,.66,1.02,1.07,.032,.041,'#f4f2ec');doorG.box(.7,.74,.92,1.12,-.07,-.02,'#8b9094');doorG.box(.7,.74,.92,1.12,.025,.07,'#8b9094');
 const M=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.FrontSide})),M2=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.6}));innerMats=[M,M2];
 G.bake=1;const hs=cang62=G.mesh(M,true);scene.add(hs);gm2=g.mesh(glass.material,false);scene.add(gm2);inner=new T.Group();inner.add(I.mesh(M2,true));
 door=new T.Group();door.add(doorG.mesh(M2,true));{const h=wp(2.42,F0+.02,FR+.05);door.position.copy(h);door.rotation.y=-ha}scene.add(door);
 // lantai bertekstur
 const lantai=(X0,X1,Y0,Y1,y,t)=>{const w=(X1-X0)*.99,h=Y1-Y0,q=new T.PlaneGeometry(w,h);const uv=q.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*w,uv.getY(k)*h);const m=new T.Mesh(q,new T.MeshStandardMaterial({map:t,roughness:.42}));m.rotation.set(-Math.PI/2,0,-ha,'YXZ');m.rotation.set(0,0,0);const grp=new T.Group();m.rotation.x=-Math.PI/2;grp.add(m);grp.position.copy(wp((X0+X1)/2,y,(Y0+Y1)/2));grp.rotation.y=-ha;m.receiveShadow=true;inner.add(grp);innerMats.push(m.material)};
 const a=ubin(196,'#a7a69f'),t=teraso();lantai(.1,2.62,3.82,9.35,F0+.004,a);lantai(2.62,4.9,4.82,7.4,F0+.004,a);lantai(2.62,3.75,7.4,9.45,F0+.004,a);lantai(3.8,4.9,7.43,9.35,F0+.005,t);lantai(.1,4.05,3.8,8.35,F1+.004,a);lantai(4.05,4.9,3.8,7.4,F1+.004,a);lantai(1.66,3.98,8.43,10.28,F1+.005,t);lantai(.1,1.58,7.43,10.28,F1+.005,t);lantai(.1,4.9,2.7,3.7,F1+.005,t);
 // kaca bening
 const km=new T.MeshStandardMaterial({color:'#cfe3ea',transparent:true,opacity:.16,roughness:.05,metalness:.1,side:T.DoubleSide,depthWrite:false});innerMats.push(km);
 const kaca=(X0,X1,y0,y1,Y)=>{const m=new T.Mesh(new T.PlaneGeometry((X1-X0)*.99,y1-y0),km);m.position.copy(wp((X0+X1)/2,(y0+y1)/2,Y));m.rotation.y=-ha;inner.add(m);const a=wp(X0,0,Y),b=wp(X1,0,Y);PADAT.push({p:[[a.x,a.z],[b.x,b.z]],y0,y1,r:.03,m:1,i:HD.i})};
 [[.42,1.42,.36,2.34,3.75],[4.05,4.7,.82,2.38,4.75],[.66,1.4,3.74,5.68,3.75],[2.4,2.87,3.36,5.35,3.75],[3.98,4.45,3.36,5.35,3.75],[.3,1.3,1.3,2.3,9.4],[.55,1.35,3.9,5.3,10.33]].forEach(q=>kaca(...q));{const m=new T.Mesh(new T.PlaneGeometry(.75,2),km);m.position.copy(wp(3.19,F1+1.05,9.88));m.rotation.y=-ha+Math.PI/2;inner.add(m)}
 scene.add(inner);
 for(const q of[[1.5,2.5,5.8],[3.4,5.5,5.4]]){const l=new T.PointLight('#ffdcae',0,9,1.6);l.position.copy(wp(q[0],q[1],q[2]));scene.add(l);pl.push(l)}
}

/* ---------- gerbang, kincir, mushola, taman ---------- */
const GA=2.606,GX=3.7,GZ=67;const gw=(u,y,v)=>{const c=Math.cos(GA),s=Math.sin(GA);return V(GX+u*c-v*s,y,GZ+u*s+v*c)};
// taman bermain: segitiga hijau di antara Delphinium dan Dahlia B1. parkir bersama: di sisi dinding Chrysanthemum 1 dan 26
const TB={x:82,z:-20.5,a:-.312,bx:5.3,bz:.4},tb=(u,v)=>{const c=Math.cos(TB.a),s=Math.sin(TB.a);return{x:TB.x+u*c-v*s,z:TB.z+u*s+v*c}},PB={x:15,z:14.7,a:Math.atan2(-10.9,17.8)};
function sarana(G,g){
 G.frame(GX,GZ,GA);g.frame(GX,GZ,GA);G.id=g.id=-1;const S=(s,y)=>{G.s=g.s=s;G.y0=g.y0=y||0};
 // gate entrance: masuk ke arah +v; sisi kanan pengunjung = u negatif. Pos jaga di kanan, dinding kayu tinggi di kiri
 S(-.3);G.box(-7,-4.4,.05,.34,1,4.4,'#4a4c52');G.box(-7,-4.4,2.35,4.3,1,4.4,C.kayu,true);for(let x=-6.95;x<-4.4;x+=.26)G.box(x,x+.05,2.35,4.3,.95,1,C.kayuTua);for(let z=1.1;z<4.4;z+=.26)G.box(-4.4,-4.35,2.35,4.3,z,z+.05,C.kayuTua);
 G.box(-7,-6.78,.34,2.35,1,4.4,C.kayu);G.box(-7,-4.55,.34,2.35,4.2,4.4,C.kayu);g.lit=.9;g.box(-6.78,-4.5,.34,2.35,1.1,1.14,'#8fb0ba');g.box(-4.54,-4.5,.34,2.35,1.1,4.2,'#8fb0ba');g.lit=0;for(const x of[-6.8,-5.68,-4.56])G.box(x,x+.08,.34,2.35,1.05,1.13,C.pagar);for(const z of[2.6,4.12])G.box(-4.56,-4.48,.34,2.35,z,z+.08,C.pagar);G.box(-6.78,-4.48,.95,1.03,1.03,1.09,C.pagar);G.box(-4.52,-4.3,1,1.06,1.5,2.5,C.pagar,true)
 G.box(4.4,5.7,.05,5.9,.8,4.6,C.kayu);for(let x=4.42;x<5.68;x+=.26)G.box(x,x+.05,.05,5.9,.75,.8,C.kayuTua);for(let x=.9;x<4.6;x+=.26)G.box(4.35,4.4,.05,5.9,x,x+.05,C.kayuTua);
 S(-.24,4.3);G.box(-7.5,4.9,4.3,4.62,.4,5,'#33383b',true);G.box(-7.3,4.6,4.22,4.3,.6,4.8,C.kayu,true);G.lit=1;for(let x=-3.4;x<4.2;x+=1.5)G.box(x,x+.3,4.19,4.22,2.5,2.8,C.lampu,true);G.lit=0;
 S(-.2);G.box(3.9,4.2,.05,1.0,-.65,-.35,'#e4742c');G.box(-3.9,-3.6,.05,1.0,-.65,-.35,'#e4742c');
 // gate name: berdiri di kiri jalan, sebelum gate entrance. Rak beton abu tua bersusun seperti sisik, isinya tanaman (mengikuti yang asli)
 S(-.28);{const W0=5.95,v0=-17.2,v1=-7.4,by='#6d6b76',dl='#5a5864',h=2.75;G.box(4.34,7.2,-.05,.06,v0-2.4,.7,'#7fb04e');for(let v=v0-2.4,k=0;v<.7;v+=.9,k++)G.box(4.22,4.4,-.05,.2,v,Math.min(.75,v+.9),k%2?'#1f7a45':'#f7f7f2');
  G.box(W0,W0+.22,0,h,v0,v1,dl);
  const rak=(a,b,y,d)=>{const n=9,A=[],B=[],m=(a+b)/2;for(let i=0;i<=n;i++){const t=i/n,e=Math.pow(Math.sin(Math.PI*t),.62);A.push([W0-.05-d*e,y,lerp(a,b,t)]);B.push([W0-.02-d*.16*e,y-.46,lerp(lerp(a,b,t),m,.12)])}const c=[W0+.4,y-.2,m];
   for(let i=0;i<n;i++)hadap(G,[A[i],A[i+1],B[i+1],B[i]],c,by);hadap(G,A,[W0,y-1,m],by);const I=A.map(q=>[W0-.05+(q[0]-W0+.05)*.8,y+.012,lerp(q[2],m,.09)]);hadap(G,I,[W0,y-1,m],'#4c3d2e');
   for(let i=0;i<n;i++)hadap(G,[A[i],A[i+1],[A[i+1][0],y+.05,A[i+1][2]],[A[i][0],y+.05,A[i][2]]],c,by)};
  const rumpun=(u,y,v,r,cl,n,tg)=>{for(let i=0;i<n;i++){const a=i/n*6.283+v*3,cx=Math.cos(a),sx=Math.sin(a),w=r*.085,q=[[u-sx*w,y,v+cx*w],[u+sx*w,y,v-cx*w],[u+cx*r*.62+sx*w*.8,y+r*(tg||.95),v+sx*r*.62-cx*w*.8],[u+cx*r*1.05,y+r*(tg||.95)*.78,v+sx*r*1.05],[u+cx*r*.62-sx*w*.8,y+r*(tg||.95),v+sx*r*.62+cx*w*.8]],k=cl[i%cl.length];G.face(q,k);G.face(q.slice().reverse(),k)}};
  const hj=['#6fa83a','#4f8f33','#8cbf45'],kn=['#c9d24a','#e0cf4f','#a9c23f'],mr=['#b9743f','#7f9a3e','#a9b548'];let n=0;
  for(let r=0;r<5;r++){const y=.5+r*.5,L=2.45,o=r%2?-L/2:0;for(let k=0;k<5;k++){let a=v0+k*L+o,b=a+L;a=Math.max(a,v0-.1);b=Math.min(b,v1+.1);if(b-a<.9)continue;const d=.62-(r===4?.12:0);rak(a,b,y,d);const m=(a+b)/2,q=(b-a)/L;
   for(const e of q>.7?[-.55,0,.55]:[0]){const c=n++%7,u=W0-.3,v=m+e*(b-a)*.6;if(c===5)continue;if(r===2&&c!==0&&q>.5&&m>v0+1.6&&m<v1-1.2){rumpun(u+.14,y,v,.16,hj,7,.5);continue}if(c===0||c===6)rumpun(u,y,v,.33,kn,11);else if(c===1)G.blob(u,y+.1,v,.19,'#5f9a37',.75);else if(c===2)rumpun(u,y,v,.31,mr,11);else if(c===3)rumpun(u,y,v,.36,hj,13,1.05);else G.blob(u,y+.09,v,.18,'#b9c94a',.7)}}}
  // palem pot dan semak di ujung dinding
  G.cyl(5.35,v0-.75,.2,.27,.06,.5,'#4d4f57',10);rumpun(5.35,.5,v0-.75,.7,hj,15,1.25);rumpun(5.35,.5,v0-.75,.42,kn,11,1.7);for(let i=0;i<7;i++)G.blob(6.6,.35,v1+.6+i*1.1,.55+.1*(i%3),i%2?'#4f8f33':'#6aa53d',.9)}
 // sisi kanan jalan: kanstin dan pagar tanaman sampai gate entrance
 {for(let v=-19.6,k=0;v<.7;v+=.9,k++)G.box(-4.4,-4.22,-.05,.2,v,Math.min(.75,v+.9),k%2?'#1f7a45':'#f7f7f2');G.box(-6.1,-4.4,-.05,.06,-19.6,.7,'#7fb04e');G.box(-5.75,-4.75,.06,.72,-19.2,-2.6,C.semak);G.box(-5.65,-4.85,.72,.8,-19.1,-2.7,'#5b9a35')}
 // plaza kincir
 S(-.26);G.box(-31.6,-4.6,.03,.12,-2,26.6,'#8fb35e');G.box(-11.5,-4.8,.1,.24,4.9,17,'#a8784f');for(let x=5.1;x<17;x+=.5)G.box(-11.5,-4.8,.24,.25,x,x+.03,'#7d5638');
 G.box(-20.6,-11.5,.1,.42,3.6,17,'#d6d6d0');G.box(-20.2,-11.9,.42,.46,4,16.6,C.air);
 for(let x=3.6;x<=17.05;x+=1.34){G.box(-11.56,-11.5,.4,1.35,x-.03,x+.03,C.pagar)}G.box(-11.56,-11.5,1.3,1.36,3.6,17,C.pagar);G.box(-20.6,-11.5,1.3,1.36,3.57,3.63,C.pagar);for(let x=-20.6;x<-11.4;x+=1.3)G.box(x,x+.06,.4,1.35,3.57,3.63,C.pagar);
 G.box(-31.4,-7.6,.1,.8,-1.7,-.9,C.semak);
 // kincir angin
 S(-.2);const mx=-15.6,mz=7.2;G.cyl(mx,mz,1.75,1.05,.4,6.6,'#4d5a62',8,false);for(let y=1.1;y<6.5;y+=.55)G.cyl(mx,mz,lerp(1.77,1.07,(y-.4)/6.2)+.02,lerp(1.77,1.07,(y-.4)/6.2)+.01,y,y+.05,'#69767e',8,false);G.cyl(mx,mz,1.2,1.2,6.6,6.8,C.pagar,8);G.cyl(mx,mz,1,1,6.8,8.2,C.pagar,8,false);G.cyl(mx,mz,1.25,.05,8.2,9.6,'#7a858b',8,false);g.box(mx-.3,mx+.3,7.1,7.8,mz-1,mz-.9,C.kaca);
 // mushola kayu
 S(-.17);const a0=-31,a1=-21.8,b0=5,b1=16.5;G.box(a0,a1,.1,.4,b0,b1,C.kayu);const kx=[a0+.1,-27.95,-25,a1-.35],kz=[b0+.1,8.8,12.6,b1-.35];for(const x of kx)for(const z of kz)if(x===kx[0]||x===kx[3]||z===kz[0]||z===kz[3])G.box(x,x+.25,.4,3.6,z,z+.25,C.kayuTua);for(let z=b0+.45;z<b1;z+=.45)G.box(a0,a1,.4,.408,z,z+.025,'#7d563b',true);
 {const lk=(w,o)=>{for(const e of[-.09,.09]){const P=[];for(let i=0;i<=10;i++){const t=i/10;P.push([.12+(w-.24)*t,2.45+1.08*Math.pow(Math.sin(Math.PI*t),.55)])}for(let i=0;i<10;i++)G.beam(P[i],P[i+1],.09,o+e-.03,o+e+.03,C.kayuTua)}};const ba=(u,v,a)=>{const w=gw(u,0,v);G.frame(w.x,w.z,a)};
  for(let i=0;i<3;i++){ba(kx[3]+.125,kz[i]+.125,GA+Math.PI/2);lk(kz[i+1]-kz[i],0);ba(kx[i]+.125,kz[0]+.125,GA);lk(kx[i+1]-kx[i],0)}G.frame(GX,GZ,GA)}
 {const pu='#f3f4f2',p0=-30.4,p1=-21.9;for(let x=p0;x<=p1+.01;x+=(p1-p0)/4)G.box(x-.07,x+.07,.1,2.5,.2,.34,pu);for(let x=p0;x<=p1+.01;x+=(p1-p0)/4)G.box(x-.07,x+.07,.1,2.5,3,3.14,pu);G.box(p0-.3,p1+.3,2.5,2.66,.2,.34,pu,true);G.box(p0-.3,p1+.3,2.5,2.66,3,3.14,pu,true);for(let x=p0-.2;x<p1+.3;x+=.36)G.box(x,x+.07,2.66,2.78,-.1,3.45,pu,true)}
G.box(a0-.6,a1+.6,3.6,3.95,b0-.6,b1+.6,C.kayuTua,true);G.box(a0-.6,a1+.6,3.95,5.05,b0-.6,b0-.42,C.kayu,true);for(let x=a0-.5;x<a1+.5;x+=.3)G.box(x,x+.03,3.62,5.05,b0-.63,b0-.6,C.kayuTua);
 for(const q of[[b0+.4,8.7],[9.1,12.5],[12.9,b1-.4]])for(let y=.45;y<3.5;y+=.34)for(let z=q[0];z<q[1]-.3;z+=.42)G.box(a0+.1,a0+.22,y,y+.24,z+((y*3|0)%2)*.12,z+.3+((y*3|0)%2)*.12,'#b06a4a');
 for(let x=a0+.5;x<a1-.5;x+=.42)G.box(x,x+.28,.45,3.4,b1-.3,b1-.2,'#b06a4a');G.lit=1;G.box(-27.5,-25.3,3.55,3.6,9.5,11.5,C.lampu,true);G.lit=0;
 // pelataran di belakang kolam: paving berpohon, bangunan kaca gelap, dan tempat duduk kayu
 S(-.18);G.box(-31.3,-4.9,.1,.14,17.3,26.4,'#b0ada5');for(const q of[[-7.4,22.4],[-12.4,24.3],[-17.6,24.5]]){G.box(q[0]-.6,q[0]+.6,.14,.24,q[1]-.6,q[1]+.6,'#f1f1ec');G.box(q[0]-.48,q[0]+.48,.24,.26,q[1]-.48,q[1]+.48,'#6f9a45')}
 G.box(-30.8,-22.8,.14,.3,18,22.8,'#6a6d6f');G.box(-30.8,-30.6,.3,3,18,22.8,'#3a3f43');G.box(-30.8,-22.8,.3,3,18,18.2,'#3a3f43');G.box(-31,-22.6,3,3.22,17.8,23,'#2f3437',true);g.lit=.7;g.box(-22.92,-22.88,.3,3,18.2,22.8,C.kaca);g.box(-30.6,-22.9,.3,3,22.72,22.76,C.kaca);g.lit=0;
 for(let v=18.2;v<22.9;v+=1.13)G.box(-22.9,-22.8,.3,3,v,v+.08,'#26292b');for(let u=-30.6;u<-22.8;u+=1.28)G.box(u,u+.08,.3,3,22.74,22.84,'#26292b');
 G.box(-22.4,-16.6,.14,.22,18.3,22.2,'#8c4a30');for(let v=18.7;v<22.2;v+=.4)G.box(-22.4,-16.6,.22,.226,v,v+.03,'#6e3823',true);for(const q of[[-21.4,19],[-18.9,19],[-21.4,21.1],[-18.9,21.1]]){G.box(q[0],q[0]+1.7,.56,.64,q[1],q[1]+.5,'#a5532f',true);for(const e of[.1,1.5])G.box(q[0]+e,q[0]+e+.08,.22,.56,q[1]+.05,q[1]+.45,'#26292b')}
 // parkir bersama: menghadap jalan, membelakangi dinding rumah dan pagar pisang hias
 {const z9=pairs(D.zones.find(z=>z.k==='main').p);S(-.17);G.frame(0,0,0);G.slab(z9,.03,.1,'#b3bb9b');G.frame(PB.x,PB.z,PB.a);
  for(let i=0;i<=6;i++)G.box(2.55+i*2.6,2.65+i*2.6,.1,.115,.8,4.9,'#e3b53a',true);for(let i=0;i<6;i++)for(const e of[.5,1.5])for(let k=0;k<4;k++)G.box(2.6+i*2.6+e+k*.16,2.6+i*2.6+e+.16+k*.16,.1,.21,.78,.92,k%2?'#22262a':'#e3b53a');
  const dn=['#a9c93f','#8fb63a','#c3d94e','#7fa836'];G.box(.5,20.2,.1,.2,.1,.6,'#6b8f3c');for(let i=0,x=.7;x<20.1;x+=.42,i++)for(let k=0;k<3;k++){const t=i*2.4+k*2.1,l=.34+.1*((i+k)%3),h=.75+.28*((i*3+k*2)%4),cx=Math.cos(t),sz=Math.sin(t)*.45,w=.25,z=.36,q=[[x-sz*w,.2,z+cx*w*.6],[x+sz*w,.2,z-cx*w*.6],[x+cx*l*.6+sz*w*1.5,h,z+sz*l*.6-cx*w],[x+cx*l,h+.22,z+sz*l],[x+cx*l*.6-sz*w*1.5,h,z+sz*l*.6+cx*w]],c=dn[(i+k)%4];G.face(q,c);G.face(q.slice().reverse(),c)}
  G.frame(PB.x,PB.z,PB.a+Math.PI);S(-.15,.1);['#eef0ef','#cf6a24','#bfcb2e'].forEach((c,i)=>mobil(G,-(9.1+i*2.6),-3.05,c,.105))}
 // taman bermain
 G.s=g.s=sG(TB.x,TB.z,10);G.y0=g.y0=0;G.frame(TB.x,TB.z,TB.a);
 const K='#f0c52b',M='#3aa655';for(const s of[-1,1]){G.beam([s*1.5-.5,.13],[s*1.5,2.5],.08,2,2.08,K);G.beam([s*1.5+.5,.13],[s*1.5,2.5],.08,2,2.08,K)}G.box(-1.55,1.55,2.45,2.55,2,2.08,K);for(const x of[-.7,.7]){G.box(x-.22,x-.2,.7,2.46,2.03,2.05,'#555');G.box(x+.2,x+.22,.7,2.46,2.03,2.05,'#555');G.box(x-.25,x+.25,.64,.7,1.9,2.2,'#d9482b')}
 {const cp=tb(TB.bx,TB.bz),cx=cp.x,cz=cp.z,n=14,cinc=(r,y,t,c)=>{for(let i=0;i<18;i++){G.frame(cx,cz,i/18*6.2832);const h=r*Math.tan(Math.PI/18)+t*.4;G.box(r-t/2,r+t/2,y-t/2,y+t/2,-h,h,c,true)}};
  for(let i=0;i<n;i++){G.frame(cx,cz,i/n*6.2832);const Q=[[.42,.24],[.82,.36],[1.12,.62],[1.27,.96],[1.3,1.3]];for(let j=0;j<4;j++)G.beam(Q[j],Q[j+1],.045,-.022,.022,K);if(i%2)G.box(.1,1.05,.42,.45,-.02,.02,M)}
  cinc(1.3,1.3,.06,K);cinc(1.27,.96,.045,K);cinc(.42,.24,.05,K);cinc(.98,.72,.05,'#a86a3e');cinc(.5,1,.05,M);G.frame(cx,cz,0);G.cyl(0,0,.05,.05,.13,1,M,8);G.cyl(0,0,.95,.95,.42,.46,'#a86a3e',18);
  {const A=[70.4,-19.32],B=[86.15,-14.98],l=Math.hypot(B[0]-A[0],B[1]-A[1]);G.frame(A[0],A[1],Math.atan2(B[1]-A[1],B[0]-A[0]));G.box(0,l,0,1.75,.05,.2,'#f1f0eb');G.box(0,l,1.75,1.83,.02,.23,'#dedcd4',true)}
  {const w=tb(-3.8,-.5);G.frame(w.x-4.8*Math.cos(TB.a),w.z-4.8*Math.sin(TB.a),TB.a)}}
 for(let i=0;i<4;i++)G.box(3.9,5.7,.5,.54,-.34+i*.13,-.24+i*.13,'#a5532f',true);for(let i=0;i<4;i++)G.box(3.9,5.7,.62+i*.12,.71+i*.12,.2+i*.03,.23+i*.03,'#a5532f',true);for(const x of[4.05,5.47]){G.box(x,x+.08,.13,.5,-.3,-.22,'#26292b');G.box(x,x+.08,.13,1.05,.16,.22,'#26292b');G.box(x,x+.08,.44,.5,-.34,.2,'#26292b')}
}
const sG=(x,z,m)=>-1+.98*Math.min(1,(Math.hypot(x-3.7,z-67)+m)/195);
function taman(G,trees){
 D.zones.forEach(z=>{const P=pairs(z.p);if(z.k==='sarana'||z.k==='main')return;G.frame(0,0,0);G.id=-1;G.s=sG(P[0][0],P[0][1],20);G.y0=0;G.slab(P,.03,.16,'#79ab48');if(P[0][0]===93.4)return;
  const n=P.length;let A=0,c=[0,0];P.forEach((a,i)=>{const b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];c[0]+=a[0]/n;c[1]+=a[1]/n});A=Math.abs(A/2);
  if(z.k==='tepi'){for(let i=0;i<34;i++){const e=i/33;const x=lerp(-116,-16,e);trees.push([x,lerp(63,52,smooth((x+103)/90))+.2,.42+rnd()*.2,-.3+e*.08])}trees.push([-9.6,55,.7,-.25],[-6.6,60.6,.75,-.25],[-4,65.6,.7,-.25]);return}
  if(A>18)trees.push([c[0],c[1],.62+rnd()*.25,-.28]);if(A>45){trees.push([c[0]+3,c[1]+1.4,.5,-.27],[c[0]-3.4,c[1]-1,.55,-.26])}});
 // kanstin hijau putih di tepi taman dan sarana
 D.zones.forEach(z=>{if(z.k==='tepi')return;const P=pairs(z.p);G.s=sG(P[0][0],P[0][1],24);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/.9)),an=Math.atan2(b[1]-a[1],b[0]-a[0]);G.frame(a[0],a[1],an);for(let k=0;k<n;k++)G.box(k*l/n,(k+1)*l/n,.03,.24,-.09,.09,k%2?'#1f7a45':'#f7f7f2')}});
 // lampu jalan
 D.kav.forEach((d,i)=>{if(i%6!==3)return;G.frame(d.o[0],d.o[1],d.a);G.s=-.2+i/176*.12;const x=pairs(d.p).reduce((m,q)=>q[1]<.5?Math.max(m,q[0]):m,-9);if(x<-8)return;G.cyl(x-.12,.18,.07,.05,.05,4.6,'#1f5c49',6);G.box(x-.17,x-.07,4.55,4.63,-.95,.2,'#1f5c49');G.lit=1.3;G.box(x-.24,x,4.46,4.55,-1.1,-.6,C.lampu,true);G.lit=0;lampu(G,x-.12,4.4,-.85,13,6)});
 for(const[u,y,v,r,k]of[[-3.2,4,2.6,9,3],[0,4,2.6,9,3],[3.2,4,2.6,9,3],[-5.7,2.2,1.7,5,1.2],[4.6,1.2,-13.6,6,2],[2.2,1.2,-12.4,6,2],[-26.4,3.4,10.5,9,3],[-15.6,4,9.6,9,3],[-10,3.5,17.5,9,2.5],[-15.2,3.5,18.2,9,2.5],[-13,.8,3.6,10,5],[-18.4,.8,3.8,10,5],[-13.2,.8,9.6,10,4],[-18,.8,9.4,10,4],[-20.6,3.6,25,12,5],[-9.8,3.6,20.6,12,5],[-26,2.2,1.7,6,2]]){const w=gw(u,y,v);LP.push([w.x,y,w.z,r,k,v>17?.15:0])}G.id=-1;
 {const pk=(x,z)=>[PB.x+x*Math.cos(PB.a)-z*Math.sin(PB.a),PB.z+x*Math.sin(PB.a)+z*Math.cos(PB.a)],T4=[[...pk(.95,1.05),-.16],[...pk(19.6,3.8),-.16]];for(const q of[tb(-2.7,1.5),tb(8.7,-2.05)])T4.push([q.x,q.z,sG(TB.x,TB.z,10)]);for(const q of[[-10,17.5],[-15.2,18.2],[-20.6,25],[-9.8,20.6]]){const w=gw(q[0],0,q[1]);T4.push([w.x,w.z,-.17,1])}
  for(const q of T4){G.s=q[2];G.y0=0;G.frame(q[0],q[1],GA);G.cyl(0,0,.055,.075,.08,3.3,'#1f5c49',6);G.lit=1.3;G.box(-.12,.12,3.3,3.62,-.12,.12,C.lampu,true);G.lit=0;G.box(-.17,.17,3.62,3.7,-.17,.17,'#1f5c49',true);if(!q[3])LP.push([q[0],3.5,q[1],13,5.5,q[0]>60?.17:.12])}}
}
const jalanBasah=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWp=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='varying vec3 vWp;uniform float uBasah,uHujan,uJam,uNight;\n'+DERAU+RIAK+s.fragmentShader.replace('#include <lights_fragment_begin>',LFB).replace('#include <map_fragment>',`#include <map_fragment>
 float d1=dr3(vec3(vWp.xz*.33,1.)),d2=dr3(vec3(vWp.xz*2.7,2.));vec4 pN=texture2D(normalMap,vNormalMapUv);diffuseColor.rgb*=.80+.34*d1;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.70,.78,.56),smoothstep(.5,.85,d2*.5+d1*.5)*(1.-pN.b)*.8);
 float g=smoothstep(.40,.62,dr3(vec3(vWp.xz*.38,4.))*.8+d2*.2),bG=uBasah*mix(.42+.2*(1.-pN.b),1.,g*smoothstep(1.35,.6,pN.b+(1.-g)));diffuseColor.rgb*=1.-uBasah*(.34+.24*g);`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.82+.12*(1.-pN.b),.035,bG);').replace('#include <normal_fragment_maps>',`{vec2 q=(pN.xy*2.-1.)*(1.-.94*bG*step(.5,bG));if(bG>.5&&uHujan>.01)q+=riak(vWp.xz,uJam)*.35*uHujan;normal=normalize((viewMatrix*vec4(q.x,1.,-q.y,0.)).xyz);}`).replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=1.-bG;')};
function pohon(list,cast){
 const G=new Geo();G.s=-9;G.cyl(0,0,.17,.1,0,2.1,'#6f5238',5,false);G.blob(0,3.35,0,1.25,'#ffffff',.9);G.blob(.85,2.75,.3,.69,'#e6eedb',.9);G.blob(-.7,2.7,-.5,.69,'#d6e2c6',.9);G.blob(-.25,2.6,.9,.66,'#dfe9d0',.85);G.blob(.35,2.9,-.85,.68,'#d2dfc2',.9);
 const m=G.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),cast);m.geometry.deleteAttribute('aG');m.geometry.deleteAttribute('aK');
 const im=new T.InstancedMesh(m.geometry,m.material,list.length),o=new T.Object3D(),c=new T.Color();
 list.forEach((t,i)=>{o.position.set(t[0],0,t[1]);o.rotation.y=rnd()*6.28;const s=t[2]*(1+rnd()*.25);o.scale.set(s*(.9+rnd()*.25),s*(.9+rnd()*.35),s);o.updateMatrix();im.setMatrixAt(i,o.matrix);c.setHSL(.24+rnd()*.07,.42+rnd()*.18,.27+rnd()*.13);im.setColorAt(i,c)});
 im.castShadow=cast;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);return im}

function alam(dekat,jauh,mob){const sin=Math.sin,cos=Math.cos,PI=Math.PI;let sd=9;const rn=()=>{sd=(sd*48271)%2147483647;return sd/2147483647};
const UA={t:U.uJam,angin:{value:reduce?0:1},n:U.uNight};const lampuDi=(x,y,z)=>{let s=0;for(const l of LP){const dx=l[0]-x,dz=l[2]-z,r=l[3]*1.25;if(Math.abs(dx)>r||Math.abs(dz)>r)continue;const q=dx*dx+dz*dz+(l[1]-y)*(l[1]-y);if(q<r*r){const k=1-Math.sqrt(q)/r;s+=l[4]*k*k}}return s};
const tDaun=(()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.clearRect(0,0,n,n);const daun=(X,Y,a,l,w,h,s,b)=>{x.save();x.translate(X,Y);x.rotate(a);const g=x.createLinearGradient(0,-w,0,w);g.addColorStop(0,`hsl(${h},${s}%,${b+7}%)`);g.addColorStop(.49,`hsl(${h},${s}%,${b+1}%)`);g.addColorStop(.51,`hsl(${h},${s}%,${b-5}%)`);g.addColorStop(1,`hsl(${h},${s}%,${b-1}%)`);x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(l*.28,-w*1.25,l*.72,-w*.85,l,0);x.bezierCurveTo(l*.72,w*.85,l*.28,w*1.25,0,0);x.fill();x.strokeStyle=`hsla(${h-6},${s-10}%,${b+16}%,.75)`;x.lineWidth=1.1;x.beginPath();x.moveTo(0,0);x.lineTo(l*.94,0);x.stroke();x.restore()};
 for(let k=0;k<7;k++){const a=k/7*2*PI+rn()*.5;x.strokeStyle='#4a3b26';x.lineWidth=3;x.beginPath();x.moveTo(n/2,n/2);x.quadraticCurveTo(n/2+cos(a)*90,n/2+sin(a)*90+10,n/2+cos(a)*190,n/2+sin(a)*190);x.stroke()}
 for(let i=0;i<150;i++){const q=i/150,a=rn()*2*PI,r=(1-q*.75)*(40+rn()*165),X=n/2+cos(a)*r,Y=n/2+sin(a)*r;daun(X,Y,a+(rn()-.5)*1.9,46+rn()*26,8+rn()*6,84+rn()*22,40+rn()*18,18+q*17+rn()*7)}
 const d=x.getImageData(0,0,n,n),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]<8){p[i]=52;p[i+1]=70;p[i+2]=28;p[i+3]=1}x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
const bahanDaun=o=>{const m=new T.MeshStandardMaterial({map:tDaun,roughness:.62,side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true,...o});m.onBeforeCompile=s=>{s.uniforms.uJam=UA.t;s.uniforms.uAn=UA.angin;s.uniforms.uNight=UA.n;s.uniforms.uSun=UA.sun=UA.sun||{value:new T.Vector4()};
 s.vertexShader='uniform float uJam,uAn;attribute float aLm;varying float vLm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLm=aLm;').replace('#include <project_vertex>',`vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
#endif
 {vec3 p=(modelMatrix*wq).xyz;float a=uAn*smoothstep(.2,4.,p.y);wq.x+=a*(sin(uJam*1.3+p.x*.35+p.z*.2)*.055+sin(uJam*3.9+p.x*2.+p.y*2.3)*.018);wq.z+=a*(cos(uJam*1.1+p.z*.4)*.045+sin(uJam*4.7+p.z*2.3+p.y*1.7)*.016);}vec4 mvPosition=modelViewMatrix*wq;gl_Position=projectionMatrix*mvPosition;`);
 s.fragmentShader='uniform float uNight;uniform vec4 uSun;varying float vLm;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.36)*vLm*uNight*.4+diffuseColor.rgb*vec3(1.15,1.2,.45)*uSun.rgb*pow(max(0.,dot(normalize(-vViewPosition),(viewMatrix*vec4(uSun.xyz,0.)).xyz)),3.)*0.;')};return m};
const kartu=(L,skala)=>{const n=L.length,p=new Float32Array(n*12),q=new Float32Array(n*12),u=new Float32Array(n*8),ix=new Uint32Array(n*6);L.forEach((c,i)=>{const[x,y,z,nx,ny,nz,s,r]=c,f=new T.Vector3((rn()-.5)*1.6+nx,(rn()-.5)*1.2+ny*.6,(rn()-.5)*1.6+nz).normalize(),a=new T.Vector3(0,1,0).cross(f);if(a.lengthSq()<.01)a.set(1,0,0);a.normalize();const b=f.clone().cross(a),cr=cos(r),sr=sin(r),A=a.clone().multiplyScalar(cr).addScaledVector(b,sr).multiplyScalar(s/2),B=b.clone().multiplyScalar(cr).addScaledVector(a,-sr).multiplyScalar(s/2);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([e,h],k)=>{p[i*12+k*3]=x+A.x*e+B.x*h;p[i*12+k*3+1]=y+A.y*e+B.y*h;p[i*12+k*3+2]=z+A.z*e+B.z*h;q[i*12+k*3]=nx;q[i*12+k*3+1]=ny;q[i*12+k*3+2]=nz;u[i*8+k*2]=(e+1)/2;u[i*8+k*2+1]=(h+1)/2});ix.set([0,1,2,0,2,3].map(v=>v+i*4),i*6)});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(new T.BufferAttribute(ix,1));return g};
// satu pohon ketapang/trembesi kecil: beberapa gumpal tajuk, kartu di kulitnya
const tajuk=(n,s)=>{const O=[[0,3.55,0,1.25],[.85,3.15,.25,.95],[-.8,3.25,-.2,.95],[.1,3.1,-.85,.9],[-.15,3.05,.9,.9],[.2,4.25,.1,.85]],L=[];for(let i=0;i<n;i++){const o=O[(rn()*O.length)|0],a=rn()*2*PI,b=Math.asin(rn()*1.75-.75),r=o[3]*(.62+.42*Math.sqrt(rn())),x=o[0]+cos(a)*cos(b)*r,y=o[1]+sin(b)*r*.82,z=o[2]+sin(a)*cos(b)*r,N=new T.Vector3(x,(y-3.0)*1.1,z).normalize();L.push([x,y,z,N.x,N.y*.8+.25,N.z,s*(.75+rn()*.5),rn()*6.28])}return kartu(L)};
const batang=(()=>{const P=[],N=[],C=[],I=[],tb=(L,R)=>{const m=8,o=P.length/3;for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),s=new T.Vector3(0,0,1).cross(d).normalize(),t=d.clone().cross(s);for(let k=0;k<=m;k++){const q=k/m*2*PI,nx=s.x*cos(q)+t.x*sin(q),ny=s.y*cos(q)+t.y*sin(q),nz=s.z*cos(q)+t.z*sin(q),r=R[i]*(1+.12*sin(q*3+i));P.push(L[i][0]+nx*r,L[i][1]+ny*r,L[i][2]+nz*r);N.push(nx,ny,nz);C.push(k/m*2,L[i][1]*.7)}}for(let i=0;i<L.length-1;i++)for(let k=0;k<m;k++){const a=o+i*(m+1)+k,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}};
 tb([[0,-.05,0],[.01,.12,0],[.02,.8,.01],[-.03,1.6,.03],[.02,2.5,0],[.04,3.3,.02]],[.24,.155,.125,.115,.095,.05]);for(let k=0;k<6;k++){const a=k*1.05+.3,h=1.75+k*.17;tb([[0,h,0],[cos(a)*.4,h+.42,sin(a)*.4],[cos(a)*.95,h+.95,sin(a)*.95],[cos(a)*1.25,h+1.35,sin(a)*1.25]],[.062,.045,.028,.012])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(C,2));g.setIndex(I);return g})();
const mBatang=(()=>{const m=new T.MeshStandardMaterial({color:'#6b5a48',roughness:.95});m.onBeforeCompile=s=>{s.uniforms.uLC=U.uLC;s.uniforms.uLN=U.uLN;s.uniforms.uNight=UA.n;s.vertexShader='varying vec2 vQ;attribute float aLm;varying float vLm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vQ=uv;vLm=aLm;');s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray uLC,uLN;uniform float uNight;varying float vLm;varying vec2 vQ;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=texture(uLC,vec3(vQ,10.)).rgb*2.;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n {vec2 b=texture(uLN,vec3(vQ,10.)).xy*2.-1.;normal=normalize(normal+vec3(b*.9,0.));}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.36)*vLm*uNight;')};return m})();
const hutan=(list,geoD,uk,cast,skl)=>{const GR=new T.Group();scene.add(GR);const M=new Map();list.forEach(t=>{const k=Math.floor(t[0]/uk)+','+Math.floor(t[1]/uk);(M.get(k)||M.set(k,[]).get(k)).push(t)});const mD=hutan.m||(hutan.m=bahanDaun({color:new T.Color(1.6,1.5,1.2)})),o=new T.Object3D(),K=new T.Color(),R=[];M.forEach(L=>{const pasang=(g0,m,w)=>{const g=g0.clone(),q=new T.InstancedMesh(g,m,L.length),lm=new Float32Array(L.length);L.forEach((t,i)=>{const s=(t[2]||1)*skl,h=(t[0]*12.9+t[1]*78.2)%6.28;o.position.set(t[0],-.02,t[1]);o.rotation.set(0,h,0);o.scale.set(s,s*(.92+.2*Math.abs(sin(h*3))),s);o.updateMatrix();q.setMatrixAt(i,o.matrix);if(w)q.setColorAt(i,K.setHSL(.24+.045*sin(h*5),.28,.80+.12*sin(h*7)));lm[i]=lampuDi(t[0],2.6,t[1])*.8+.06});g.setAttribute('aLm',new T.InstancedBufferAttribute(lm,1));q.castShadow=cast;q.receiveShadow=true;q.computeBoundingSphere();GR.add(q);R.push(q)};pasang(batang,mBatang,0);pasang(geoD,mD,1)});return GR};
api.tr=hutan(dekat,tajuk(mob?260:560,mob?1.05:.85),45,true,1.02);api.jauh=hutan(jauh,tajuk(mob?90:190,1.5),70,false,1.25);
// semak dan pagar tanaman
{const GS=api.semak=new T.Group();scene.add(GS);const A=DAUN,M=new Map();for(let i=0;i<A.length;i+=6){const k=Math.floor(A[i]/40)+','+Math.floor(A[i+2]/40);(M.get(k)||M.set(k,[]).get(k)).push([A[i]+A[i+3]*.02,A[i+1]+A[i+4]*.02,A[i+2]+A[i+5]*.02,A[i+3],A[i+4]*.8+.25,A[i+5],.22+rn()*.13,rn()*6.28])}const m=bahanDaun({color:new T.Color(1.25,1.4,.95)});M.forEach(L=>{const g=kartu(L),a=new Float32Array(L.length*4);L.forEach((c,i)=>{const v=lampuDi(c[0],c[1],c[2])+.04;a.fill(v,i*4,i*4+4)});g.setAttribute('aLm',new T.BufferAttribute(a,1));const e=new T.Mesh(g,m);e.castShadow=true;e.receiveShadow=true;GS.add(e)})}
}
/* ---------- langit dan waktu ---------- */
const HARI=[
 {t:0,top:'#4f86bf',hor:'#ffdcb8',sun:'#ffcf9a',si:2.6,hi:1.5,gr:'#a09878',el:15,az:112,n:.15},
 {t:.4,top:'#2b78c8',hor:'#cfe6f4',sun:'#fff3df',si:3.1,hi:2,gr:'#a3a78c',el:52,az:165,n:0},
 {t:.7,top:'#4b86c0',hor:'#ffd6a1',sun:'#ffb870',si:3.3,hi:1.75,gr:'#a59a7c',el:21,az:232,n:.12},
 {t:.88,top:'#2d4a85',hor:'#ff9c63',sun:'#ff8648',si:2.2,hi:1.5,gr:'#8a7c74',el:7,az:246,n:.75},
 {t:1,top:'#16223f',hor:'#c06a5c',sun:'#ff7a50',si:.6,hi:.95,gr:'#565763',el:4,az:250,n:1.15}].map(h=>({...h,top:new T.Color(h.top),hor:new T.Color(h.hor),sun:new T.Color(h.sun),gr:new T.Color(h.gr)}));
const wrn=h=>({...h,top:new T.Color(h.top),hor:new T.Color(h.hor),sun:new T.Color(h.sun),gr:new T.Color(h.gr)});
const SUA={
 pagi:wrn({top:'#5a9bd6',hor:'#ffe0b4',sun:'#ffd49a',si:3,hi:1.7,gr:'#a39c7e',el:19,az:112,n:.06,bt:0}),
 siang:wrn({top:'#2b78c8',hor:'#cfe6f4',sun:'#fff3df',si:3.3,hi:2.05,gr:'#a3a78c',el:56,az:168,n:0,bt:0}),
 senja:wrn({top:'#31508f',hor:'#ff9a5c',sun:'#ff8a4a',si:2.5,hi:1.4,gr:'#8a7a70',el:9,az:244,n:.8,bt:0}),
 malam:wrn({top:'#050a18',hor:'#1b2947',sun:'#a9c1ee',si:.7,hi:.66,gr:'#1d212b',el:40,az:205,n:1.35,bt:1})};
const cA=new T.Color(),cB=new T.Color(),AG=['si','hi','el','az','n','bt'],WG=['top','hor','sun','gr'],HA=wrn({top:'#000',hor:'#000',sun:'#000',gr:'#000',bt:0}),SN={k:null,w:0,c:null};
function suasana(k){if(k===SN.k)return;if(k){if(!SN.c||SN.w<.01)SN.c={...SUA[k],top:SUA[k].top.clone(),hor:SUA[k].hor.clone(),sun:SUA[k].sun.clone(),gr:SUA[k].gr.clone()}}SN.k=k||null}
function suasanaMaju(dt){const g=SN.k?1:0,e=reduce?1:1-Math.exp(-dt*3.6);SN.w+=(g-SN.w)*e;if(Math.abs(g-SN.w)<.003)SN.w=g;if(SN.k){const t=SUA[SN.k];AG.forEach(q=>{SN.c[q]+=(t[q]-SN.c[q])*e;if(Math.abs(t[q]-SN.c[q])<.002)SN.c[q]=t[q]});WG.forEach(q=>SN.c[q].lerp(t[q],e))}}
let MT=null; // arah matahari menurut mata angin {az, el}, dipakai balkon.js. selain itu arahnya mengikuti cerita
function hari(t,azo){let i=0;while(i<HARI.length-2&&t>HARI[i+1].t)i++;const a=HARI[i],b=HARI[i+1],e=clamp((t-a.t)/(b.t-a.t),0,1),H=HA;for(const k of AG)H[k]=k==='bt'?0:lerp(a[k],b[k],e);for(const k of WG)H[k].copy(a[k]).lerp(b[k],e);
 if(SN.w>0){for(const k of AG)H[k]=lerp(H[k],SN.c[k],SN.w);for(const k of WG)H[k].lerp(SN.c[k],SN.w)}
 if(MT){H.el=MT.el;H.az=MT.az;azo=0}const el=H.el*Math.PI/180,az=(H.az+(azo||0))*Math.PI/180,dir=V(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)),u=sky.material.uniforms;
 sun.userData.dir=dir;sun.color.copy(H.sun);sun.intensity=H.si;hemi.intensity=H.hi;cA.copy(H.top);cB.copy(H.hor);
 hemi.color.copy(cA).lerp(cB,.45).lerp(new T.Color('#ffffff'),lerp(.35,.12,H.bt));hemi.groundColor.copy(H.gr);u.top.value.copy(cA);u.hor.value.copy(cB);u.sc.value.copy(sun.color);u.sd.value.copy(dir);u.bt.value=H.bt;
 scene.fog.color.copy(cB).lerp(cA,.18);U.uNight.value=H.n;U.uBasah.value=lerp(0,1,clamp(H.n*1.25,0,1))}
// pantulan langit, jalan, dan deretan rumah untuk cat mobil
const PT={};let EX=1.38;
function pantulan(now){const m=PT.mat;if(!m)return;const u=sky.material.uniforms,d=sun.userData.dir,K=[d.x,d.y,d.z,cA.r,cA.g,cA.b,cB.r,cB.g,cB.b,U.uNight.value*.5,sun.intensity*.2];let e=PT.K?0:9;if(PT.K)K.forEach((v,i)=>e+=Math.abs(v-PT.K[i]));if(e<.03||(PT.K&&now-PT.t<(PT.mob?700:300)&&!reduce))return;PT.K=K;PT.t=now;
 if(!PT.E){PT.pm=new T.PMREMGenerator(R);const E=PT.E=new T.Scene();E.add(new T.Mesh(new T.SphereGeometry(80,32,16),sky.material));PT.gr=new T.Mesh(new T.CircleGeometry(79,32),new T.MeshBasicMaterial({toneMapped:false,fog:false}));PT.gr.rotation.x=-Math.PI/2;PT.gr.position.y=-1;E.add(PT.gr);
  const c=document.createElement('canvas');c.width=1024;c.height=64;const x=c.getContext('2d');let q=3;const r=()=>{q=(q*16807)%2147483647;return q/2147483647};for(let i=0;i<1024;){const w=26+r()*34,h=22+r()*20,t=r();if(t<.62){x.fillStyle=t<.3?'#efece2':t<.46?'#2f7d48':'#d9d2c4';x.fillRect(i,64-h,w,h);x.fillStyle='#4a4f54';x.beginPath();x.moveTo(i-2,64-h);x.lineTo(i+w/2,64-h-15);x.lineTo(i+w+2,64-h);x.fill();x.fillStyle='#2b343a';for(let k=6;k<w-8;k+=13)x.fillRect(i+k,64-h+7,7,9)}else{x.fillStyle='#3f6d33';for(let k=0;k<4;k++){x.beginPath();x.arc(i+w*.2+r()*w*.6,64-h*.6-r()*8,9+r()*7,0,7);x.fill()}x.fillRect(i,54,w,10)}i+=w+r()*14}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;PT.pt=new T.Mesh(new T.CylinderGeometry(26,26,11,48,1,true),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4,side:T.BackSide,toneMapped:false,fog:false}));PT.pt.position.y=4.4;E.add(PT.pt);
  PT.lm=new T.MeshBasicMaterial({toneMapped:false,fog:false,side:T.DoubleSide});for(let i=0;i<9;i++){const a=i/9*6.283+.3,g=new T.Mesh(new T.PlaneGeometry(1.5,.7),PT.lm);g.position.set(Math.cos(a)*19,4.5+(i%3)*.7,Math.sin(a)*19);g.lookAt(0,1,0);E.add(g)}}
 const L=(sun.intensity*Math.max(0,d.y)+hemi.intensity)/Math.PI,nt=U.uNight.value;PT.gr.material.color.set('#8f8a84').multiplyScalar(L);PT.pt.material.color.setRGB(1,1,1).multiplyScalar(L*.8).add(cC.setRGB(.5,.3,.14).multiplyScalar(nt*.35));PT.lm.color.setRGB(1,.72,.4).multiplyScalar(nt*5);
 const rt=PT.pm.fromScene(PT.E,0,.1,200);if(PT.rt)PT.rt.dispose();PT.rt=rt;m.forEach(q=>{q.envMap=rt.texture});MO.UL.value=.22+nt*1.7}
const cC=new T.Color();let MO=null;

/* ---------- lalu lintas: mobil, motor, sepeda, orang ---------- */
const LL={};
function hadap(G,P,c,col){let nx=0,ny=0,nz=0,mx=0,my=0,mz=0;const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1]);mx+=a[0]/n;my+=a[1]/n;mz+=a[2]/n}
 if(nx*(mx-c[0])+ny*(my-c[1])+nz*(mz-c[2])<0)P=P.slice().reverse();G.face(P,col)}
function bodi(G,Q,w,bv,col){ // profil samping [z,y] ditarik selebar 2w, tepinya dipotong
 const n=Q.length;let cz=0,cy=0;Q.forEach(q=>{cz+=q[0]/n;cy+=q[1]/n});const I=Q.map(q=>{const l=Math.hypot(q[0]-cz,q[1]-cy)||1,k=1-bv/l;return[cz+(q[0]-cz)*k,cy+(q[1]-cy)*k]}),c=[0,cy,cz],w2=w-bv;
 for(const s of[-1,1]){hadap(G,I.map(q=>[s*w,q[1],q[0]]),c,col);for(let i=0;i<n;i++){const j=(i+1)%n;hadap(G,[[s*w,I[i][1],I[i][0]],[s*w,I[j][1],I[j][0]],[s*w2,Q[j][1],Q[j][0]],[s*w2,Q[i][1],Q[i][0]]],c,col)}}
 for(let i=0;i<n;i++){const j=(i+1)%n;hadap(G,[[-w2,Q[i][1],Q[i][0]],[w2,Q[i][1],Q[i][0]],[w2,Q[j][1],Q[j][0]],[-w2,Q[j][1],Q[j][0]]],c,col)}}
function batang(G,a,b,t,col,t2){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;d.forEach((v,i)=>d[i]=v/l);const r=Math.abs(d[0])>.8?[0,1,0]:[1,0,0],x=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];let u=x(d,r);const m=Math.hypot(...u);u=u.map(v=>v/m);const v=x(d,u),c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],h=t/2,k=(t2||t)/2,pt=(o,s,i,j)=>[0,1,2].map(e=>o[e]+u[e]*i*s+v[e]*j*s),A=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>pt(a,h,...q)),B=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>pt(b,k,...q));
 hadap(G,A,c,col);hadap(G,B,c,col);for(let i=0;i<4;i++){const j=(i+1)%4;hadap(G,[A[i],A[j],B[j],B[i]],c,col)}}
function roda(G,x,z,r,w,hub){const n=14,c=[x,r,z],p=(X,R,i)=>[X,r+Math.sin(i/n*6.2832)*R,z+Math.cos(i/n*6.2832)*R];for(const s of[-1,1]){const X=x+s*w/2,P=[],H=[];for(let i=0;i<n;i++){P.push(p(X,r,i));H.push(p(X+s*.012,r*.58,i))}hadap(G,P,c,'#1b1c1e');hadap(G,H,c,hub||'#aeb4b8')}for(let i=0;i<n;i++)hadap(G,[p(x-w/2,r,i),p(x+w/2,r,i),p(x+w/2,r,i+1),p(x-w/2,r,i+1)],c,'#1b1c1e')}
const bentuk=f=>{const G=new Geo();f(G);const g=G.mesh(depthMat).geometry;g.deleteAttribute('aG');g.deleteAttribute('aK');return g};
const motorG=()=>({badan:bentuk(G=>{ // skuter matik
  bodi(G,[[.52,.42],[.66,.5],[.6,1.0],[.5,1.02],[.4,.5]],.17,.035,'#ffffff');bodi(G,[[-.88,.62],[-.74,.52],[-.2,.36],[-.12,.42],[-.14,.7],[-.84,.8]],.14,.03,'#ffffff');bodi(G,[[-.2,.3],[.5,.3],[.5,.4],[-.2,.4]],.13,.02,'#ffffff');bodi(G,[[.5,.56],[.92,.5],[.98,.58],[.78,.68],[.56,.7]],.07,.02,'#ffffff')}),
 rinci:bentuk(G=>{roda(G,0,.74,.27,.1,'#8d9396');roda(G,0,-.62,.27,.12,'#8d9396');bodi(G,[[-.82,.79],[-.1,.71],[-.08,.79],[-.4,.86],[-.82,.9]],.135,.03,'#26282a');batang(G,[-.32,1.04,.42],[.32,1.04,.42],.045,'#2b2e30');batang(G,[0,.3,.76],[0,1.02,.5],.06,'#3a3e41');G.box(-.09,.09,.98,1.09,.5,.66,'#f7f7ee');G.box(-.08,.08,.68,.76,-.92,-.86,'#c23a30');for(const s of[-1,1]){batang(G,[s*.24,1.04,.44],[s*.3,1.24,.36],.018,'#2b2e30');G.box(s*.25,s*.36,1.2,1.28,.34,.36,'#30363a')}batang(G,[.12,.34,-.25],[.15,.42,-.85],.07,'#4b5053')}),
 jaket:bentuk(G=>{batang(G,[0,.84,-.28],[0,1.34,-.2],.27,'#ffffff',.36);for(const s of[-1,1]){batang(G,[s*.2,1.3,-.18],[s*.29,1.06,.06],.11,'#ffffff',.09);batang(G,[s*.29,1.06,.06],[s*.28,1.06,.38],.09,'#ffffff',.075)}}),
 kaki:bentuk(G=>{for(const s of[-1,1]){batang(G,[s*.09,.86,-.26],[s*.17,.8,.18],.16,'#2f3a47',.13);batang(G,[s*.17,.8,.18],[s*.13,.42,.16],.12,'#2f3a47',.1);G.box(s*.13-.05,s*.13+.05,.4,.47,.1,.36,'#1e1f21');G.box(s*.28-.04,s*.28+.04,1.02,1.1,.36,.46,'#b98259')}batang(G,[0,1.33,-.2],[0,1.45,-.17],.1,'#b98259');G.blob(0,1.54,-.13,.105,'#b98259')}),
 helm:bentuk(G=>{G.blob(0,1.58,-.16,.15,'#ffffff');G.box(-.1,.1,1.5,1.61,-.04,-.015,'#232a2f')})});
const sepedaG=()=>({rangka:bentuk(G=>{const w='#ffffff',bb=[0,.3,-.04],st2=[0,.84,-.2],hd=[0,.84,.36],hb=[0,.68,.4];batang(G,bb,st2,.036,w);batang(G,[0,.76,-.18],hd,.036,w);batang(G,bb,hb,.042,w);batang(G,hd,hb,.045,w);for(const s of[-1,1]){batang(G,[s*.035,.33,-.52],bb,.022,w);batang(G,[s*.035,.33,-.52],[0,.76,-.18],.02,w);batang(G,hb,[s*.035,.33,.52],.026,w)}}),
 lain:bentuk(G=>{batang(G,[0,.82,-.19],[0,.92,-.23],.03,'#30363a');bodi(G,[[-.36,.92],[-.08,.92],[-.08,.95],[-.36,.98]],.075,.012,'#22262a');batang(G,[0,.84,.36],[0,.98,.4],.03,'#30363a');batang(G,[-.27,1,.38],[.27,1,.38],.03,'#30363a');batang(G,[-.09,.3,-.04],[.09,.3,-.04],.05,'#4b5053')}),
 roda:bentuk(G=>{const n=16;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;batang(G,[0,Math.sin(a)*.325,Math.cos(a)*.325],[0,Math.sin(b)*.325,Math.cos(b)*.325],.034,'#1d1f21')}for(let i=0;i<4;i++){const a=i/4*Math.PI;batang(G,[0,Math.sin(a)*.31,Math.cos(a)*.31],[0,-Math.sin(a)*.31,-Math.cos(a)*.31],.011,'#b9bfc3')}})});
const orangG=()=>{const pipih=(g,z)=>{g.scale(1,1,z);return g};return{badan:pipih(bentuk(G=>{G.cyl(0,0,.165,.155,.8,1.0,'#ffffff',10,false);G.cyl(0,0,.155,.215,1.0,1.33,'#ffffff',10,false);G.cyl(0,0,.215,.07,1.33,1.44,'#ffffff',10)}),.66),
 kepala:bentuk(G=>{G.cyl(0,0,.052,.05,1.4,1.52,'#ffffff',8,false);G.blob(0,1.6,.012,.108,'#ffffff',1.14)}),rambut:bentuk(G=>{G.blob(0,1.65,-.026,.118,'#ffffff',.98)}),
 hijab:bentuk(G=>{G.blob(0,1.615,-.04,.142,'#ffffff',1.08);G.cyl(0,0,.225,.11,1.2,1.52,'#ffffff',10)}),rok:pipih(bentuk(G=>{G.cyl(0,0,.25,.165,.1,.88,'#ffffff',10,false)}),.86),tulang:bentuk(G=>{const n=8,o=(r,y)=>{const q=[];for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832;q.push([Math.cos(a)*r,y,Math.sin(a)*r])}return q},R=[[.36,-.07],[.54,.02],[.47,.96],[.34,1.06]].map(q=>o(...q)),c=[0,.5,0];hadap(G,R[0],c,'#ffffff');hadap(G,R[3],c,'#ffffff');for(let k=0;k<3;k++)for(let i=0;i<n;i++){const j=(i+1)%n;hadap(G,[R[k][i],R[k][j],R[k+1][j],R[k+1][i]],c,'#ffffff')}})}};

const dtP=()=>{const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);return g},bayT=()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.filter='blur(8px)';x.fillStyle='rgba(8,11,12,1)';x.beginPath();x.moveTo(44,22);x.arcTo(106,22,106,234,20);x.arcTo(106,234,22,234,20);x.arcTo(22,234,22,22,20);x.arcTo(22,22,106,22,20);x.fill();return new T.CanvasTexture(c)};
function lalin(mob){
 const g=LL.g=new T.Group();scene.add(g);const mt=(r,m)=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:m||0}),cat=mt(.34,.12),biasa=mt(.72),kain=mt(.92);
 const I=(geo,mat,n)=>{const m=new T.InstancedMesh(geo,mat,Math.max(1,n));m.count=n;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(m);return m},K=new T.Color(),warna=(m,i,c)=>m.setColorAt(i,K.set(c));
 const pil=(a,i)=>a[i%a.length];
 // jalur
 const J={};window.FGG.rute.forEach(r=>{const n=r.p.length/2,x=new Float32Array(n),z=new Float32Array(n);let X=0,Z=0;for(let i=0;i<n;i++){X+=r.p[i*2];Z+=r.p[i*2+1];x[i]=X/100;z[i]=Z/100}let L=0;for(let i=0;i<n;i++){const j=(i+1)%n;L+=Math.hypot(x[j]-x[i],z[j]-z[i])}
  const st=L/n,v=new Float32Array(n);for(let i=0;i<n;i++){const a=(i+n-2)%n,b=(i+2)%n,h0=Math.atan2(x[i]-x[a],z[i]-z[a]),h1=Math.atan2(x[b]-x[i],z[b]-z[i]);let d=Math.abs(h1-h0);if(d>Math.PI)d=6.2832-d;v[i]=d<.02?99:Math.sqrt(1.7*(2*st/d))}
  J[r.j+'_'+r.k]={x,z,n,L,st,v}});
 const di=(r,s,o)=>{const u=((s/r.st)%r.n+r.n)%r.n,i=u|0,j=(i+1)%r.n,f=u-i;o.x=r.x[i]+(r.x[j]-r.x[i])*f;o.z=r.z[i]+(r.z[j]-r.z[i])*f};
 const KN=[],OR=[];let gi=11;const rn=()=>{gi=(gi*16807)%2147483647;return gi/2147483647};
 const isi=(jenis,jl,n,f)=>{const r=J[jenis+'_'+jl];n=mob?Math.ceil(n*.6):n;for(let i=0;i<n;i++)KN.push(f({jenis,r,s:(i+.15+rn()*.5)/n*r.L,v:0,x:0,z:0,fx:0,fz:1,diam:0,abai:0,nm:0,g:0,k:1},KN.length))};
 const CM=['#eef0ef','#b9bfc3','#1b1d20','#8c1a17','#1d3b57','#e6e9e8','#5d6468','#7d5f43','#eceae3','#29443a'],CT=['#c0392f','#22262a','#f1f1ec','#2f6fa3','#7a8287','#d6a02c','#3b8055'];
 const mbl=(o,i)=>({...o,vm:5+rn()*1.2,p:2.1,tipe:pil(['suv','mpv','hatch','mpv','suv','hatch','mpv'],i),cat:i%7===4?'#f1f1ec':pil(CM,i*3+1)});
 isi('mobil','blok',3,mbl);isi('mobil','daisy',2,mbl);isi('mobil','dahlia',2,mbl);isi('mobil','carn',2,mbl);isi('mobil','celery',2,mbl);
 const mtr=(o,i)=>({...o,vm:5.6+rn()*1.6,p:.95,cat:pil(CT,i),jk:pil(['#3f6f55','#2d3e55','#8a3b34','#c9a24a','#59636b','#2e7d83','#b86a3f'],i*2+1),hl:pil(['#f2f2ee','#26292c','#b5372e','#2e5f8a','#d9b13d'],i),bonceng:i%3===1});
 isi('motor','blok',3,mtr);isi('motor','daisy',2,mtr);isi('motor','dahlia',2,mtr);isi('motor','celosia',2,mtr);isi('motor','cosmos',2,mtr);isi('motor','clover',2,mtr);
 const bju=['#d9e4e8','#c4573f','#3f7f9e','#e2b84e','#6f9a5c','#8c5f8f','#e9e4d8','#40566e','#d98a92','#4f8f86'],cln=['#33404f','#4a4d50','#7b6a55','#2b3037','#5a6b7c'],kul=['#b98259','#c8946a','#a56f4a','#d1a27a'],rmb=['#1f1a18','#2a211c','#15120f'],hjb=['#c9a58b','#7f9b8a','#d9c9b0','#8b5b63','#5d7390','#e6e0d4'];
 const baju=(o,i)=>{const w=rn()<.5,hj=w&&rn()<.72;return{sc:w?.93:1,hj,rok:hj&&rn()<.75,bj:pil(bju,i*3+(rn()*3|0)),cl:pil(cln,i+(rn()*3|0)),kl:pil(kul,(rn()*4)|0),rb:hj?pil(hjb,(rn()*6)|0):pil(rmb,i),fase:rn()*6,...o}};
 const spd=(o,i)=>({...o,vm:3+rn()*1.1,p:.9,cat:pil(['#d9482b','#2d7fb0','#f0c02f','#3f9a5b','#ececea','#3a3f44'],i),og:baju({sepeda:1,rok:false},i+3),pd:rn()*6});
 isi('sepeda','putar',3,spd);isi('sepeda','timur',2,spd);isi('sepeda','barat',2,spd);isi('sepeda','selatan',2,spd);
 // orang jalan kaki, sebagian berdua
 [['putar',4],['taman',3],['freesia',4],['celery',2],['cosmos',3],['dahlia',2],['selatan',3],['daisy',2]].forEach(([k,n],a)=>{const r=J['orang_'+k];n=mob?Math.ceil(n*.6):n;for(let i=0;i<n;i++){const s=(i+.1+rn()*.6)/n*r.L,jog=(a+i)%6===3,vm=jog?2.5:1.05+rn()*.3,p=baju({r,s,vm,jog,x:0,z:0,fx:0,fz:1,lat:0},OR.length);if(jog)p.rok=false;OR.push(p);
  if(!jog&&(a+i)%2===0){const anak=(a+i)%4===0;OR.push(baju({r,s:s+.1,vm,x:0,z:0,fx:0,fz:1,lat:-.58},OR.length));if(anak){const q=OR[OR.length-1];q.sc=.66;q.rok=false;if(q.hj){q.hj=false;q.rb=rmb[0]}}}}});
 // anak berlari mengitari komidi putar di taman bermain
 for(let i=0;i<3;i++)OR.push(baju({bulat:[TB.bx,TB.bz,1.95+i*.12],s:i*2.1+rn(),vm:2+i*.12,jog:1,sc:.66,rok:false,hj:false,rb:rmb[i%3],x:0,z:0,fx:0,fz:1},OR.length));
 // yang berdiri: satpam, orang tua di taman bermain, pengunjung di dek kincir
 const tegak=(p,y,a,o)=>OR.push(baju({diam:1,x:p.x,z:p.z,y,fx:Math.sin(a),fz:Math.cos(a),...o},OR.length)),ke=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
 {const p=gw(-4.12,0,-1.55);LL.satpam=OR.length;tegak(p,.03,ke(p,gw(-.4,0,-12)),{bj:'#e9ecee',cl:'#26303a',sc:1,hj:false,rok:false,rb:'#26303a',satpam:1});
  const kel=(c,y,r,n,a0)=>{for(let i=0;i<n;i++){const a=a0+i/n*6.2832,p={x:c.x+Math.cos(a)*r,z:c.z+Math.sin(a)*r};tegak(p,y,ke(p,c),{ngobrol:1})}};
  kel(gw(-8.4,0,9.5),.25,.5,3,.4);kel(gw(-7.2,0,14.6),.25,.45,2,1.2);kel(tb(1.9,-1),.16,.45,2,.2);const a=tb(8.2,-.5);tegak(a,.16,ke(a,tb(TB.bx,TB.bz)),{ngobrol:1})}
 const TC=Math.cos(TB.a),TS=Math.sin(TB.a);
 // semua instance
 MO=window.FGGMobil(T);const MB=MO.SP,MS=KN.filter(k=>k.tipe).concat(PK),mk={},mr=MO.bahan(null,mob);PT.mat=[mr];PT.mob=mob;
 const IM=(geo,mat,n,c)=>{const m=I(geo,mat,n);if(c){m.setColorAt(0,K.set('#fff'));m.instanceColor.setUsage(T.DynamicDrawUsage)}return m};MS.forEach(k=>{K.set(k.cat);k.rgb=[K.r,K.g,K.b];k.pd=k.pd||0});
 for(const t in MB){const n=MS.filter(k=>k.tipe===t).length,m=MO.bahan(t,mob);PT.mat.push(m);mk[t]=[1,0].map(h=>({b:IM(MO.badan(t,h),m,n,1),r:IM(MO.roda(t,h),mr,n*4),n:0}))}
 const bayM=I(dtP(),new T.MeshBasicMaterial({map:bayT(),transparent:true,depthWrite:false,opacity:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),MS.length);bayM.receiveShadow=false;bayM.renderOrder=1;LL.bm=bayM;MS.forEach((k,i)=>k.im=i);
 // tulis satu mobil: dekat kamera pakai model detail, jauh pakai model ringan
 const tulisM=(k,kk,y)=>{const c=cam.position,d=Math.hypot(c.x-k.x,c.y-1,c.z-k.z),s=MB[k.tipe],q=mk[k.tipe][d<(mob?15:34)?0:1],i=q.n++;set(q.b,i,k.x,y,k.z,k.fx,k.fz,kk,k.ang||0,.5);q.b.instanceColor.setXYZ(i,...k.rgb);const lx=k.fz,lz=-k.fx;let j=0;for(const e of[1,-1])for(const z of[s.zf,s.zr]){const X=e*(s.W-.118)*kk,Z=z*kk;set(q.r,i*4+j++,k.x+lx*X+k.fx*Z,y+s.r*kk,k.z+lz*X+k.fz*Z,k.fx,k.fz,kk,-(k.pd/s.r))}
  const u=sun.userData.dir,o=clamp(.2/Math.max(.25,u.y),0,.34);datar(bayM.instanceMatrix.array,k.im,k.x-u.x*o,y+.05,k.z-u.z*o,k.fx,k.fz,(s.W*2+.72)*kk,(s.f-s.b+.8)*kk)};
 const mo=KN.filter(k=>k.jenis==='motor'),MG=motorG(),nb=mo.filter(k=>k.bonceng).length,M=[I(MG.badan,cat,mo.length),I(MG.rinci,biasa,mo.length),I(MG.jaket,kain,mo.length+nb),I(MG.kaki,kain,mo.length+nb),I(MG.helm,cat,mo.length+nb)];{let b=mo.length;mo.forEach((k,i)=>{k.i=i;warna(M[0],i,k.cat);warna(M[2],i,k.jk);warna(M[4],i,k.hl);if(k.bonceng){k.b=b;warna(M[2],b,pil(bju,i*2));warna(M[4],b,pil(['#e4c1c4','#f2f2ee','#33383c'],i));b++}})}
 const sp=KN.filter(k=>k.jenis==='sepeda'),SG=sepedaG(),B=[I(SG.rangka,cat,sp.length),I(SG.lain,biasa,sp.length),I(SG.roda,biasa,sp.length*2)];sp.forEach((k,i)=>{k.i=i;warna(B[0],i,k.cat);k.og.k=1;OR.push(k.og)});
 const OG=orangG(),nh=OR.filter(o=>o.hj).length,nr=OR.filter(o=>o.rok).length,P=[I(OG.badan,kain,OR.length),I(OG.kepala,kain,OR.length),I(OG.rambut,kain,OR.length-nh),I(OG.hijab,kain,nh),I(OG.rok,kain,nr),I(OG.tulang,kain,OR.length*10)];
 {let h=0,r=0,q=0;OR.forEach((o,i)=>{o.i=i;o.h=1;if(o.k==null)o.k=1;warna(P[0],i,o.bj);warna(P[1],i,o.kl);if(o.hj){o.ih=h;warna(P[3],h++,o.rb)}else{o.ir=r;warna(P[2],r++,o.rb)}if(o.rok){o.iq=q;warna(P[4],q++,o.bj)}const c=[o.cl,o.cl,o.cl,o.cl,'#25272a','#25272a',o.bj,o.bj,o.hj?o.bj:o.kl,o.hj?o.bj:o.kl];c.forEach((w,j)=>warna(P[5],i*10+j,w))})}
 // bayangan lunak dan sorot lampu
 const rad=(f)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,4,32,32,32);f(r);x.fillStyle=r;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)},dt2=new T.PlaneGeometry(1,1);dt2.rotateX(-Math.PI/2);
 const bay=I(dt2,LL.mb=new T.MeshBasicMaterial({map:rad(r=>{r.addColorStop(0,'rgba(12,16,14,.95)');r.addColorStop(.55,'rgba(12,16,14,.6)');r.addColorStop(1,'rgba(12,16,14,0)')}),transparent:true,depthWrite:false,opacity:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),KN.length+OR.length);bay.receiveShadow=false;bay.renderOrder=1;
 const nk=KN.filter(k=>k.jenis!=='sepeda'),sor=I(dt2,LL.ms=new T.MeshBasicMaterial({map:rad(r=>{r.addColorStop(0,'rgba(255,226,160,.85)');r.addColorStop(1,'rgba(255,210,130,0)')}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),nk.length);sor.receiveShadow=false;sor.renderOrder=2;nk.forEach((k,i)=>k.is=i);
 // genangan cahaya di bawah lampu jalan dan teras
 const kolam=I(dt2,new T.MeshBasicMaterial({map:rad(r=>{r.addColorStop(0,'rgba(255,196,120,.8)');r.addColorStop(.4,'rgba(255,186,108,.36)');r.addColorStop(1,'rgba(255,180,100,0)')}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),LP.length);kolam.receiveShadow=false;kolam.renderOrder=2;LP.forEach((l,i)=>{const r=l[3]>10?13:l[3]>7?9:5.4;const m=kolam.instanceMatrix.array,o=i*16;m.fill(0,o,o+16);m[o]=r;m[o+5]=1;m[o+10]=r;m[o+12]=l[0];m[o+13]=l[5]||(l[3]>7?.09:.125);m[o+14]=l[2];m[o+15]=1});
 // kilau lampu: jalan, lampu depan dan belakang kendaraan
 const LJ=LP.filter(l=>l[3]>10),mt3=KN.filter(k=>k.jenis==='motor'),mo3=KN.filter(k=>k.tipe),nK=LJ.length+mo3.length*4+mt3.length*2,kp=new Float32Array(nK*3),kc3=new Float32Array(nK*3),kg=new T.BufferGeometry();kg.setAttribute('position',new T.BufferAttribute(kp,3).setUsage(T.DynamicDrawUsage));kg.setAttribute('color',new T.BufferAttribute(kc3,3).setUsage(T.DynamicDrawUsage));
 const kl=new T.Points(kg,new T.PointsMaterial({size:1.5,map:rad(r=>{r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.12,'rgba(255,255,255,.55)');r.addColorStop(.4,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(255,255,255,0)')}),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));kl.frustumCulled=false;kl.renderOrder=4;g.add(kl);
 const kilau=nt=>{kl.visible=nt>.05&&S.pick<.5;if(!kl.visible)return;let i=0;const c=cam.position,p=(x,y,z,r,b,u,w)=>{kp[i*3]=x;kp[i*3+1]=y;kp[i*3+2]=z;kc3[i*3]=r*w;kc3[i*3+1]=b*w;kc3[i*3+2]=u*w;i++},arah=(k,e,x,z)=>{const X=c.x-x,Z=c.z-z,l=Math.hypot(X,Z)||1;return clamp((X*k.fx+Z*k.fz)/l*e*1.3,0,1)};LJ.forEach(l=>p(l[0],l[1]-.05,l[2],1,.72,.42,nt*.75));
  for(const k of mo3){const s=MB[k.tipe],y=.04+(s.lampu[0][1]+s.lampu[1][1])/2,yb=.04+(s.belakang[0][1]+s.belakang[1][1])/2;for(const e of[1,-1]){const x=k.x+k.fz*e*.62+k.fx*(s.f+.03),z=k.z-k.fx*e*.62+k.fz*(s.f+.03);p(x,y,z,1,.93,.8,nt*k.k*arah(k,1,x,z)*.95)}for(const e of[1,-1]){const x=k.x+k.fz*e*.68+k.fx*(s.b-.03),z=k.z-k.fx*e*.68+k.fz*(s.b-.03);p(x,yb,z,1,.07,.04,nt*k.k*arah(k,-1,x,z)*.5)}}
  for(const k of mt3){let x=k.x+k.fx*.72,z=k.z+k.fz*.72;p(x,1.06,z,1,.93,.8,nt*k.k*arah(k,1,x,z)*.8);x=k.x-k.fx*.96;z=k.z-k.fz*.96;p(x,.75,z,1,.07,.04,nt*k.k*arah(k,-1,x,z)*.4)}kg.attributes.position.needsUpdate=kg.attributes.color.needsUpdate=true};
 // palang gerbang, satu lengan per lajur
 LL.pl=[[4.02,-1],[-3.76,1]].map(([u,a])=>{const G=new Geo(),n=7,L=a<0?3.86:3.7;G.box(-.13,.13,-.13,.13,-.12,.12,'#e4742c',true);for(let i=0;i<n;i++)G.box(a*(.1+i*L/n),a*(.1+(i+1)*L/n),-.05,.05,-.035,.035,i%2?'#ffffff':'#d43a2f',true);const m=G.mesh(biasa,false);m.geometry.deleteAttribute('aG');m.geometry.deleteAttribute('aK');m.customDepthMaterial=undefined;const h=new T.Group();h.position.copy(gw(u,.96,-.5));h.rotation.y=-GA;const r=new T.Group();r.add(m);h.add(r);scene.add(h);return{h,r,a,b:0}});
 // tulis matriks langsung: sumbu x ke kiri, z ke depan
 const set=(m,i,x,y,z,fx,fz,s,pitch,hy)=>{const a=m.instanceMatrix.array,o=i*16,c=pitch?Math.cos(pitch):1,n=pitch?Math.sin(pitch):0;a[o]=fz*s;a[o+1]=0;a[o+2]=-fx*s;a[o+3]=0;a[o+4]=fx*n*s;a[o+5]=c*s;a[o+6]=fz*n*s;a[o+7]=0;a[o+8]=fx*c*s;a[o+9]=-n*s;a[o+10]=fz*c*s;a[o+11]=0;const h=(hy||0)*s;a[o+12]=x-a[o+4]*(hy||0);a[o+13]=y+(hy?h-a[o+5]*hy:0);a[o+14]=z-a[o+6]*(hy||0);a[o+15]=1};
 const tl=P[5].instanceMatrix.array;const tul=(i,ax,ay,az,bx,by,bz,lx,lz,t)=>{const o=i*16;let X=bx-ax,Y=by-ay,Z=bz-az;const l=Math.hypot(X,Y,Z)||1e-4;tl[o]=lx*t;tl[o+1]=0;tl[o+2]=lz*t;tl[o+3]=0;tl[o+4]=X;tl[o+5]=Y;tl[o+6]=Z;tl[o+7]=0;X/=l;Y/=l;Z/=l;tl[o+8]=-lz*Y*t;tl[o+9]=(lz*X-lx*Z)*t;tl[o+10]=lx*Y*t;tl[o+11]=0;tl[o+12]=ax;tl[o+13]=ay;tl[o+14]=az;tl[o+15]=1};
 // anggota badan orang; koordinat lokal (kiri, tinggi, depan)
 function badan(o,x,y,z,fx,fz,k,t){const s=o.sc*k,lx=fz,lz=-fx,b=o.i*10,W=(l,h,f)=>[x+lx*l*s+fx*f*s,y+h*s,z+lz*l*s+fz*f*s],T2=(j,a,c,w)=>{const p=W(...a),q=W(...c);tul(b+j,p[0],p[1],p[2],q[0],q[1],q[2],lx,lz,w*s)};
  let pit=0,hy=.86,by=0,bz=0;
  if(o.sepeda){pit=.42;by=.09;bz=-.2;const ph=o.ph;for(let j=0;j<2;j++){const e=j?-1:1,a=ph+j*Math.PI,H=[e*.09,.93,-.19],F=[e*.1,.3+Math.sin(a)*.16+.05,-.04+Math.cos(a)*.16],dy=F[1]-H[1],dz=F[2]-H[2],d=Math.min(.83,Math.hypot(dy,dz)),q=Math.acos(clamp((.43*.43+d*d-.42*.42)/(2*.43*d),-1,1)),g0=Math.atan2(dz,-dy)+q,N=[e*.1,H[1]-Math.cos(g0)*.43,H[2]+Math.sin(g0)*.43];T2(j,H,N,.14);T2(2+j,N,F,.105);T2(4+j,[F[0],F[1]-.03,F[2]-.07],[F[0],F[1]-.03,F[2]+.15],.075);const S2=[e*.2,1.33,.06],E=[e*.27,1.13,.17],Q=[e*.24,1.02,.38];T2(6+j,S2,E,.085);T2(8+j,E,Q,.07)}}
  else{const ph=o.ph||0,A=o.diam?0:o.jog?.72:o.rok?.26:.44;by=o.diam?Math.sin(t*1.3+o.fase)*.006:Math.abs(Math.cos(ph))*(o.jog?.06:.028);pit=o.jog?.12:0;
   for(let j=0;j<2;j++){const e=j?-1:1,a=ph+j*Math.PI,th=Math.sin(a)*A+(o.jog?.12:0),kn=o.diam?.03:.08+Math.max(0,Math.cos(a))*(o.jog?1.25:.62),H=[e*.085,.86+by,0],N=[e*.085,H[1]-Math.cos(th)*.41,Math.sin(th)*.41],F=[e*.085,N[1]-Math.cos(th-kn)*.4,N[2]+Math.sin(th-kn)*.4];T2(j,H,N,.145);T2(2+j,N,F,.11);const u=Math.max(-.5,(th-kn)*.8);T2(4+j,[F[0],F[1]-.02,F[2]-.06],[F[0],F[1]-.02+u*.12,F[2]+.16],.085);
    let ar=-Math.sin(a)*A*.95,fl=o.jog?1.5:.22+Math.max(0,-Math.sin(a))*.25,up=0;if(o.ngobrol&&j===(o.i&1)){const q=.5+.5*Math.sin(t*1.7+o.fase*3);ar=.35*q;fl=.5+1.3*q}else if(o.ngobrol){ar=.05;fl=.25}if(o.satpam&&j===1)up=LL.hormat||0;
    const S2=[e*.2,1.32+by,pit*.45],E=[e*(.25+up*.12),S2[1]-Math.cos(ar)*.28*(1-up*1.25),S2[2]+Math.sin(ar)*.28+up*.1],Q=[E[0]+e*up*.04,E[1]-Math.cos(ar+fl)*.25*(1-2*up),E[2]+Math.sin(ar+fl)*.25];T2(6+j,S2,E,.105);T2(8+j,E,Q,.08)}}
  const p=W(0,by,bz);set(P[0],o.i,p[0],p[1],p[2],fx,fz,s,pit,hy);const hp=o.sepeda?.3:pit*.5,q=W(0,by+(o.sepeda?-.03:0),bz+(o.sepeda?.15:0));set(P[1],o.i,q[0],q[1],q[2],fx,fz,s,hp,1.4);if(o.hj)set(P[3],o.ih,q[0],q[1],q[2],fx,fz,s,hp,1.4);else set(P[2],o.ir,q[0],q[1],q[2],fx,fz,s,hp,1.4);if(o.rok)set(P[4],o.iq,p[0],p[1],p[2],fx,fz,s)}
 const a={x:0,z:0},b={x:0,z:0},gc=Math.cos(GA),gs=Math.sin(GA);let nyala=false,tt=0;
 const tempat=(o,h)=>{di(o.r,o.s+h,a);di(o.r,o.s-h,b);const X=a.x-b.x,Z=a.z-b.z,l=Math.hypot(X,Z)||1;o.fx=X/l;o.fz=Z/l;o.x=(a.x+b.x)/2;o.z=(a.z+b.z)/2;if(o.lat){o.x+=o.fz*o.lat;o.z-=o.fx*o.lat}};
 KN.forEach((k,i)=>{for(let c=0;c<90;c++){tempat(k,k.p*.5);let ok=true;for(let j=0;j<i&&ok;j++){const m=KN[j];if(Math.hypot(m.x-k.x,m.z-k.z)<k.p+m.p+3.5)ok=false}if(ok)break;k.s=(k.s+2.5)%k.r.L}k.v=k.vm*.8});OR.forEach(o=>{if(o.r)tempat(o,.3)});
 const bs=bay.instanceMatrix.array,datar=(m,i,x,y,z,fx,fz,w,l)=>{const o=i*16;m[o]=fz*w;m[o+1]=0;m[o+2]=-fx*w;m[o+3]=0;m[o+4]=0;m[o+5]=1;m[o+6]=0;m[o+7]=0;m[o+8]=fx*l;m[o+9]=0;m[o+10]=fz*l;m[o+11]=0;m[o+12]=x;m[o+13]=y;m[o+14]=z;m[o+15]=1};
 LL.maju=dt=>{const cut=look3&&LOOK.cut,on=S.b>.93&&!cut;const hadir=j=>S.b>=1?1:smooth((S.b-.935-(j%23)*.0016)/.025);g.visible=on;LL.pl.forEach(p=>p.h.visible=S.b>-.2&&!cut);if(!on)return;if(reduce&&nyala)dt=0;const awal=!nyala;nyala=true;tt+=dt;
  const c=cam.position,rendah=c.y<2.2&&!(S.inn>.5&&!look3),n=KN.length,nt=clamp(U.uNight.value,0,1);
  // palang membuka kalau ada kendaraan mendekat di lajurnya
  let mau=[0,0];for(const k of KN){const X=k.x-GX,Z=k.z-GZ;k.gu=X*gc+Z*gs;k.gv=-X*gs+Z*gc;const m=k.fx*-gs+k.fz*gc>0;k.masuk=m;if(Math.abs(k.gu)<4.6){if(m&&k.gu>0&&k.gv>-15&&k.gv<2.6)mau[0]=1;if(!m&&k.gu<0&&k.gv<13&&k.gv>-3.6)mau[1]=1}}
  if(jal){const X=c.x-GX,Z=c.z-GZ,u=X*gc+Z*gs,v=-X*gs+Z*gc;if(Math.abs(u)<5&&v>-7&&v<5){if(u>-1)mau[0]=1;if(u<1)mau[1]=1}}
  LL.pl.forEach((p,i)=>{p.b+=clamp(mau[i]-p.b,-dt*.8,dt*1.1);if(awal)p.b=mau[i];p.r.rotation.z=p.a*smooth(p.b)*1.45});LL.hormat=smooth(LL.pl[0].b);
  for(let i=0;i<n;i++){const k=KN[i],r=k.r;let v=k.vm;const u=((k.s/r.st)|0),la=2+Math.ceil(k.v*1.1/r.st);for(let j=0;j<=la;j++){const q=r.v[(u+j)%r.n]+j*r.st*.42;if(q<v)v=q}v=Math.max(1.15,v);
   if(Math.abs(k.gu)<4.6&&k.gv>-14&&k.gv<14)v=Math.min(v,3.2);const pb=k.masuk?LL.pl[0].b:LL.pl[1].b,jr=k.masuk?-.5-k.gv:k.gv+.5;if(Math.abs(k.gu)<4.6&&pb<.8&&jr>k.p&&jr<12)v=Math.min(v,Math.max(0,(jr-k.p-.7)*1.1));
   k.abai=Math.max(0,k.abai-dt);{const lihat=(x,z,p,w,vo,fx,fz,id)=>{if(k.abai&&(id<0||k.nm>1||fx*k.fx+fz*k.fz<.6))return;const X=x-k.x,Z=z-k.z,d=X*k.fx+Z*k.fz;if(d<.2||d>k.p+p+7)return;const l=Math.abs(X*k.fz-Z*k.fx);if(l>w+Math.max(0,d-6)*.04)return;if(id>=0){const e=-X*fx-Z*fz;if(e>0&&Math.abs(X*fz-Z*fx)<w+.15&&(id>i||k.abai))return}const jrk=d-k.p-p-.9;v=Math.min(v,Math.max(0,jrk*.95+Math.max(0,vo*(fx*k.fx+fz*k.fz))*.8))};
    const lw=k.jenis==='mobil'?1.02:.62;for(let j=0;j<n;j++)if(j!==i){const m=KN[j];lihat(m.x,m.z,m.p,m.jenis==='mobil'?lw+.38:lw,m.v,m.fx,m.fz,j)}let gt=0;const gm=k.jenis==='mobil'?.45:.8,wo=k.jenis==='mobil'?1.08:.62;for(const o of OR)if(o.r){const X=o.x-k.x,Z=o.z-k.z,d=X*k.fx+Z*k.fz;if(d<-k.p-.6||d>9)continue;const l=X*k.fz-Z*k.fx;if(l>wo+.05||l<-wo)continue;const b0=l-k.g;if(b0>-.15)gt=Math.max(gt,Math.min(gm,wo+.05-b0));if(d>0&&Math.abs(l)<wo-.18)lihat(o.x,o.z,.2,wo,o.vm*.9,o.fx,o.fz,-1)}k.g+=clamp(gt-k.g,-dt*.7,dt*1.5);if(rendah)lihat(c.x,c.z,.6,lw+.05,0,0,0,-1)}
   k.v+=clamp(v-k.v,-dt*7,dt*2.2);if(k.v<.12){k.diam+=dt;if(k.diam>2.5){k.abai=2.5;k.diam=0;k.nm++}}else{k.diam=0;if(k.v>1.4&&!k.abai)k.nm=0}k.s=(k.s+k.v*dt)%r.L;tempat(k,k.p*.55);if(k.g){k.x-=k.fz*k.g;k.z+=k.fx*k.g}
   let kk=hadir(i);{const X=c.x-k.x,Z=c.z-k.z,d=Math.max(0,Math.abs(X*k.fx+Z*k.fz)-k.p),l=Math.max(0,Math.abs(X*k.fz-Z*k.fx)-(k.tipe?.86:.36)),h=Math.max(0,c.y-(k.tipe?MB[k.tipe].a+.03:1.76));kk*=smooth((Math.hypot(d,l,h)-.16)/.34)}if(k.gv<-70)kk*=smooth((k.gv+80)/10);k.k=kk;
   if(k.tipe){k.pd-=k.v*dt;const ac=(k.v-(k.v0==null?k.v:k.v0))/Math.max(dt,.004);k.v0=k.v;k.ang=(k.ang||0)+(clamp(-ac*.0045,-.02,.02)-(k.ang||0))*Math.min(1,dt*5);tulisM(k,kk,.035);datar(bs,i,0,-9,0,0,1,0,0)}
   else if(k.jenis==='motor'){for(const m of M)set(m,k.i,k.x,.03,k.z,k.fx,k.fz,kk);if(k.b){const X=k.x-k.fx*.36*kk,Z=k.z-k.fz*.36*kk;for(let j=2;j<5;j++)set(M[j],k.b,X,.07,Z,k.fx,k.fz,kk*.99)}datar(bs,i,k.x,.078,k.z,k.fx,k.fz,1.05*kk,2.2*kk)}
   else{set(B[0],k.i,k.x,.03,k.z,k.fx,k.fz,kk);set(B[1],k.i,k.x,.03,k.z,k.fx,k.fz,kk);k.pd-=k.v*dt/.33;for(let j=0;j<2;j++){const e=j?-.52:.52;set(B[2],k.i*2+j,k.x+k.fx*e*kk,.03+.335*kk,k.z+k.fz*e*kk,k.fx,k.fz,kk,-k.pd)}k.og.ph=k.pd*.42;k.og.x=k.x;k.og.z=k.z;badan(k.og,k.x,.03,k.z,k.fx,k.fz,kk,tt);datar(bs,i,k.x,.078,k.z,k.fx,k.fz,.7*kk,1.9*kk)}
   if(k.is!=null){const f=k.jenis==='mobil'?5.2:3.4,w=k.jenis==='mobil'?3.4:1.9;datar(sor.instanceMatrix.array,k.is,k.x+k.fx*f,.085,k.z+k.fz*f,k.fx,k.fz,w*kk,7*kk)}}
  for(const o of OR){if(o.sepeda){datar(bs,n+o.i,0,-9,0,0,1,0,0);continue}if(o.r){o.s=(o.s+o.vm*dt)%o.r.L;tempat(o,.3);o.ph=o.fase+o.s/(o.jog?.98:o.rok?.5:.66*o.sc)*Math.PI*(o.jog?.62:1)}
   else if(o.bulat){o.s+=o.vm*dt/o.bulat[2];const q=o.bulat,U2=q[0]+Math.cos(o.s)*q[2],V2=q[1]+Math.sin(o.s)*q[2],du=-Math.sin(o.s),dv=Math.cos(o.s);o.x=TB.x+U2*TC-V2*TS;o.z=TB.z+U2*TS+V2*TC;o.fx=du*TC-dv*TS;o.fz=du*TS+dv*TC;o.y=.13;o.ph=o.s*q[2]/.52*1.6}
   const y=o.y==null?.045:o.y,kk=hadir(n+o.i)*smooth((Math.hypot(Math.max(0,Math.hypot(o.x-c.x,o.z-c.z)-.26),Math.max(0,c.y-y-1.76*o.sc))-.12)/.3);badan(o,o.x,y,o.z,o.fx,o.fz,kk,tt);datar(bs,n+o.i,o.x,y+.035,o.z,o.fx,o.fz,.72*kk*o.sc,.62*kk*o.sc)}
  for(const k of PK){let kk=smooth((S.b-k.s-.05)/.03);if(k.id>=0)kk*=1-smooth(S.pick*2);{const X=c.x-k.x,Z=c.z-k.z,d=Math.max(0,Math.abs(X*k.fx+Z*k.fz)-2.2),l=Math.max(0,Math.abs(X*k.fz-Z*k.fx)-.9),h=Math.max(0,c.y-1.75);kk*=smooth((Math.hypot(d,l,h)-.1)/.3)}tulisM(k,kk,k.y)}
  for(const t in mk)for(const q of mk[t]){q.b.count=q.n;q.r.count=q.n*4;q.b.visible=q.r.visible=q.n>0;q.n=0;q.b.instanceColor.needsUpdate=true}
  g.children.forEach(m=>{if(m.isInstancedMesh)m.instanceMatrix.needsUpdate=true});LL.bm.material.opacity=lerp(.93,.72,nt);kilau(nt);LL.mb.opacity=.52*(1-nt*.55);LL.ms.opacity=nt*.6;sor.visible=nt>.05;kolam.visible=nt>.04&&S.b>.94;kolam.material.opacity=nt*.42*(1-.5*S.pick)};
 LL.KN=KN;LL.OR=OR;LL.PK=PK}

/* ---------- jalur kamera ---------- */
let A=[],curves=[];
function setAnchors(list){A=list;curves=[];for(let i=0;i<A.length-1;i++){const p=[A[i].p,...(A[i+1].via||[]),A[i+1].p];curves.push(p.length>2?new T.CatmullRomCurve3(p,false,'centripetal'):new T.LineCurve3(p[0],p[1]));curves[i].arcLengthDivisions=A[i+1].halus?500:120;curves[i].hl=A[i+1].halus?haluskan(A[i],A[i+1],curves[i]):null}}
/* jalur halus: arah pandang mengikuti langkah di depan, lalu waktunya dibagi rata antara jalan dan menoleh */
function haluskan(a,b,cv){const o=b.halus,N=480,L=cv.getLength(),P=[],yw=[],pc=[],v=V(0,0,0),ar=(s,e)=>{v.copy(e).sub(s);const h=Math.hypot(v.x,v.z);return[Math.atan2(v.x,v.z),Math.atan2(v.y,h)]},dkt=(x,r)=>x+Math.round((r-x)/6.283185)*6.283185;
 for(let i=0;i<=N;i++)P.push(cv.getPointAt(i/N,V(0,0,0)));const J=Math.round(o.la/L*N);let y=0;
 for(let i=0;i<=N;i++){const j=Math.min(N,i+J);if(j-i>J*.3)y=i?dkt(ar(P[i],P[j])[0],y):ar(P[i],P[j])[0];yw.push(y);pc.push(o.p)}
 const A0=ar(a.p,a.l),B0=ar(b.p,b.l),ya=dkt(A0[0],yw[0]),yb=dkt(B0[0],yw[N]);
 for(let i=0;i<=N;i++){const s=i/N*L,u=smooth(s/o.a),w=smooth((s-L+o.z)/o.z);yw[i]=lerp(lerp(ya,yw[i],u),yb,w);pc[i]=lerp(lerp(A0[1],pc[i],u),B0[1],w)}
 const rata=(q,sg)=>{const r=Math.ceil(sg*2.6),k=[];let t=0;for(let i=-r;i<=r;i++){const e=Math.exp(-i*i/(2*sg*sg));k.push(e);t+=e}return q.map((_,i)=>{let m=0;for(let d=-r;d<=r;d++){const j=i+d;m+=k[d+r]*(j<0?2*q[0]-q[Math.min(N,-j)]:j>N?2*q[N]-q[Math.max(0,2*N-j)]:q[j])}return m/t})};
 const sg=o.sg/L*N,Y=rata(yw,sg),C=rata(pc,sg);let c=[0];for(let i=1;i<=N;i++)c.push(Math.hypot(L/N,(Y[i]-Y[i-1])*o.tl,(C[i]-C[i-1])*o.tl));c[0]=c[1];c=rata(c,sg*.7);
 const W=[0];for(let i=1;i<=N;i++)W.push(W[i-1]+Math.max(1e-6,c[i]));const tot=W[N];return{P,Y,C,W:W.map(x=>x/tot),N}}
const landai=(x,r)=>{x=clamp(x,0,1);const v=1/(1-r);return x<r?v*x*x/(2*r):x>1-r?1-v*(1-x)*(1-x)/(2*r):v*(x-r/2)};
const pos=V(0,0,0),look=V(0,0,0),dA=V(0,0,0),dB=V(0,0,0),dC=V(0,0,0),q=V(0,0,0);
const S={b:1,road:1,t:.7,pick:0,fov:45,ox:0,oy:0,near:1,door:0,orbit:0,inn:0,azo:0};
function sample(p){p=clamp(p,0,A.length-1);const i=Math.min(A.length-2,Math.floor(p)),f=p-i,a=A[i],b=A[i+1],hold=b.hold==null?.12:b.hold,e=smooth((f-hold)/(1-2*hold));
 const hl=curves[i].hl;if(hl){const x=landai((f-.08)/.84,.16);let l=0,r=hl.N;while(r-l>1){const m=l+r>>1;hl.W[m]<=x?l=m:r=m}const t=clamp((x-hl.W[l])/(hl.W[r]-hl.W[l]),0,1),y=lerp(hl.Y[l],hl.Y[r],t),c=lerp(hl.C[l],hl.C[r],t);pos.copy(hl.P[l]).lerp(hl.P[r],t);look.set(Math.sin(y)*Math.cos(c),Math.sin(c),Math.cos(y)*Math.cos(c)).multiplyScalar(10).add(pos)}
 else{curves[i].getPointAt(e,pos);
 if(b.ahead){dA.copy(a.l).sub(a.p).normalize();dB.copy(b.l).sub(b.p).normalize();curves[i].getPointAt(Math.min(1,e+.06),q);dC.copy(q).sub(pos);if(dC.lengthSq()<1e-5)dC.copy(dB);dC.normalize();dC.y=clamp(dC.y,-.35,.25);
  const w=smooth(e/.22)*smooth((1-e)/.3);look.copy(dA).lerp(dB,smooth((e-.2)/.6)).lerp(dC,w*.9).normalize().multiplyScalar(10).add(pos)}
 else look.copy(a.l).lerp(b.l,e)}
 for(const k in S){const x=a[k]==null?DEF[k]:a[k],y=b[k]==null?DEF[k]:b[k];S[k]=k==='b'?lerp(x,y,b.lin?f:e):lerp(x,y,e)}S.road=clamp((S.b+1)/.98,0,1)}
const DEF={b:1,road:1,t:.5,pick:0,fov:45,ox:0,oy:0,near:1,door:0,orbit:0,inn:0,azo:0};

/* ---------- mode peta ---------- */
const map={az:.15,pol:.62,dist:175,tx:-2,tz:-2,gaz:.15,gpol:.62,gdist:175,gtx:-2,gtz:-2};
const tgt=new Float32Array(st.length);tgt.set(st);let stMoving=false;
function setState(fn){D.kav.forEach((d,i)=>{const s=fn(d,i),c=lin(s.c);tgt[i*4]=c[0];tgt[i*4+1]=c[1];tgt[i*4+2]=c[2];tgt[i*4+3]=s.m;tgt[(256+i)*4]=s.h});if(!stMoving)stMoving=true}
let look3=null; // mode jelajah interior
const LOOK={p:V(0,0,0),yaw:0,pitch:0,cut:null};
const clip=new T.Plane(V(0,-1,0),3);

let P=0,Pt=0,last=0,active=true,mill=0,reduce=false,frames=0,acc=0,pr=1;
const SPOT={
 teras:{p:[2.2,1.65,1.1],l:[2.2,1.7,5]},tamu:{p:[2.25,1.62,4.15],l:[.8,.95,6.6]},dapur:{p:[2.25,1.62,6.5],l:[.5,1.15,8.7]},bawah:{p:[2.98,1.66,7.05],l:[4.1,.75,5]},tangga:{p:[1.35,1.66,8.15],l:[3.5,1.35,9.95]},
 anak:{p:[1.45,4.82,6.05],l:[.7,3.95,4.2]},utama:{p:[2.35,4.82,6.05],l:[4.2,4.02,4.7]},mandi:{p:[2.12,4.78,8.05],l:[2.75,4.1,10.2]},balkon:{p:[3.42,4.85,3.05],l:[2.6,3.8,-6]}};
const pakai=h=>{if(RA===h)return;RA=h;pl.forEach((l,i)=>l.position.copy(h.lampu[i]));shadowDirty=true};
function explore(k,tipe){if(k&&tipe){if(look3&&LOOK.cut)setClip(null);pakai(RC.find(h=>h.tipe===tipe)||RC[0])}const wp=RA.wp,SPOT=RA.spot;if(!k){look3=null;LOOK.cut=null;setClip(null);shadowDirty=true;return}
 const s=SPOT[k];if(s){setClip(null);LOOK.cut=null;LOOK.p.copy(wp(s.p[0],s.p[1],s.p[2]));const v=wp(s.l[0],s.l[1],s.l[2]).sub(LOOK.p);LOOK.yaw=Math.atan2(v.x,v.z);LOOK.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))}
 else{LOOK.cut=k;LOOK.yaw=0;LOOK.pitch=.95;setClip(k==='lt1'?2.75:5.7)}look3=k;shadowDirty=true}
/* ---------- mode fasilitas: terbang ke satu fasilitas, lalu bisa diputar ---------- */
const FAS={
 semua:{l:V(33,0,24),p:V(48,96,132),pl:V(39,0,27),pp:V(-57,134,136),d:[60,240],r:9,fas:1,fov:42,hp:1.5,azo:-30,t:.46},
 gate:{l:gw(.2,2.1,-3.5),p:gw(-3.4,5.4,-26),d:[11,42],r:1.05,fov:46,hp:1.4,azo:-62,t:.5},
 kincir:{l:gw(-15.6,3.3,8.6),p:gw(-8.6,6.8,-11.6),d:[11,44],r:1.5,fov:46,hp:1.45,azo:-62,t:.5},
 mushola:{l:gw(-25.6,2.1,9.4),p:gw(-18.2,5.6,-7.4),d:[8,34],r:1.3,fov:48,hp:1.45,azo:-30,t:.5},
 parkir:{l:V(24.2,.7,11.6),p:V(12.2,6.4,26.2),d:[8,32],r:.8,rl:.45,fov:48,hp:1.5,azo:-62,t:.5},
 bermain:{l:V(82.8,.8,-20.2),p:V(70.6,5.4,-22.7),d:[6,28],r:.8,fov:48,hp:1.4,azo:-62,t:.5}};
let jal=null;let fs=null;const orb=(p,l)=>{const x=p.x-l.x,y=p.y-l.y,z=p.z-l.z,d=Math.hypot(x,y,z)||1;return{x:l.x,y:l.y,z:l.z,az:Math.atan2(x,z),pol:Math.acos(clamp(y/d,-1,1)),d}};
function fasil(k,sini){if(!k){fs=null;U.uFas.value=0;shadowDirty=true;return}
 const por=W/H<.8,oF=f=>por&&f.pp?orb(f.pp,f.pl):orb(f.p,f.l),kP=f=>por&&!f.pp?f.hp:1,F=FAS[k],g=Object.assign(oF(F),{fov:F.fov,t:F.t,azo:F.azo,fas:F.fas||0,pick:0,ox:0,oy:0});g.d*=kP(F);let a;
 if(fs)a={...fs.c,az:fs.c.az+goyang()};else if(sini)a=Object.assign(orb(cam.position,look),{fov:cam.fov,t:S.t,azo:S.azo,fas:0,pick:S.pick,ox:W/H<.8?0:S.ox,oy:W/H<.8?S.oy:0});
 else{const s=FAS.semua,h=oF(s);a={...g,...h,fov:s.fov,fas:1,t:s.t,azo:s.azo,d:h.d*(k==='semua'?1.35:1.1),pol:h.pol*.82,az:h.az-.25}}
 g.az=a.az+Math.atan2(Math.sin(g.az-a.az),Math.cos(g.az-a.az));const j=Math.hypot(g.x-a.x,g.z-a.z);
 fs={k,F,a,g,c:{...a},az0:g.az,n:reduce?1:0,j,T:clamp(1.5+j/45+Math.abs(Math.log(g.d/a.d))*.85,1.7,4),sw:0,diam:false};if(reduce)Object.assign(fs.c,g);shadowDirty=true}
const goyang=()=>fs&&!reduce&&fs.k!=='semua'?Math.sin(fs.sw*.2)*.17:0;
/* jarak kamera yang tidak menembus rumah: telusuri garis dari fasilitas ke kamera */
let KT=null;const kotakR=()=>KT||(KT=D.kav.map(d=>({x:d.o[0],z:d.o[1],c:Math.cos(d.a),s:Math.sin(d.a),a:d.w[0]-.35,b:d.w[1]+.35,e:d.d-.9,f:d.dep+.35,h:d.t===39?5.6:8.6})));
function bebasTembok(ax,ay,az,px,py,pz){const L=Math.hypot(px-ax,py-ay,pz-az),n=Math.ceil(L/.4),R=kotakR().filter(k=>Math.hypot(k.x-ax,k.z-az)<L+16);for(let i=2;i<=n;i++){const t=i/n,x=ax+(px-ax)*t,y=ay+(py-ay)*t,z=az+(pz-az)*t;for(const k of R){if(y>k.h)continue;const X=x-k.x,Z=z-k.z,u=X*k.c+Z*k.s,v=-X*k.s+Z*k.c;if(u>k.a&&u<k.b&&v>(y<3.6?-.3:k.e)&&v<k.f)return Math.max(Math.min(1,2.4/L),(i-1.6)/n)}}return 1}
function fasMaju(dt){const{a,g,c,F}=fs;
 if(fs.n<1){fs.n=Math.min(1,fs.n+dt/fs.T);const n=fs.n,e=smooth(n),m=smooth(Math.min(1,n*1.2)),s=Math.sin(Math.PI*n),lf=clamp(fs.j/60,0,1)*(Math.max(a.d,g.d)<70?1:.25);
  for(const k in g)c[k]=lerp(a[k],g[k],e);c.x=lerp(a.x,g.x,m);c.y=lerp(a.y,g.y,m);c.z=lerp(a.z,g.z,m);c.d=Math.exp(lerp(Math.log(a.d),Math.log(g.d),e))*(1+lf*s*.9);c.pol=Math.max(.12,lerp(a.pol,g.pol,e)-lf*s*.42)}
 else{const e=reduce?1:1-Math.exp(-dt*7);for(const k in g)c[k]+=(g[k]-c[k])*e;if(!fs.diam)fs.sw+=dt}
 const az=c.az+goyang(),r=Math.sin(c.pol)*c.d;pos.set(c.x+Math.sin(az)*r,Math.max(1.1,c.y+Math.cos(c.pol)*c.d),c.z+Math.cos(az)*r);look.set(c.x,c.y,c.z);
 {const b=c.d<60&&fs.n>.9?bebasTembok(look.x,look.y,look.z,pos.x,pos.y,pos.z):1;if(fs.bt==null)fs.bt=1;fs.bt=reduce?b:fs.bt+(b-fs.bt)*(1-Math.exp(-dt*(b<fs.bt?16:4)));if(fs.bt<.999)pos.lerpVectors(look,pos,fs.bt)}
 Object.assign(S,{b:1,road:1,door:0,orbit:0,inn:0,fov:c.fov,t:c.t,azo:c.azo,pick:c.pick<.004?0:c.pick,ox:c.ox,oy:c.oy,near:c.d>60?2:.25});U.uFas.value=c.fas<.004?0:c.fas}
function zum(f){if(fs){fs.diam=true;const h=W/H<.8?fs.F.hp:1;fs.g.d=clamp(fs.g.d*f,fs.F.d[0],fs.F.d[1]*h)}}
function setClip(y){R.localClippingEnabled=y!=null;if(y!=null)clip.constant=y;RA.mats.forEach(m=>{m.clippingPlanes=y!=null?[clip]:null;m.clipShadows=false;m.needsUpdate=true})}
function drag(dx,dy){if(fs){if(!fs.diam){fs.diam=true;fs.g.az+=0}fs.g.az=clamp(fs.g.az-dx*.0045,fs.az0-(fs.F.rl||fs.F.r),fs.az0+fs.F.r);fs.g.pol=clamp(fs.g.pol-dy*.0035,.14,fs.k==='semua'?1.28:1.36)}else if(look3){LOOK.yaw+=dx*.0042*(LOOK.cut?-1:1);LOOK.pitch=LOOK.cut?clamp(LOOK.pitch+dy*.004,.5,1.5):clamp(LOOK.pitch+dy*.0036,-1.1,1.1)}else{map.gaz-=dx*.0045;map.gpol=clamp(map.gpol-dy*.003,.12,1.2)}}

function focusShadow(){const fd=fs&&fs.c.d<60,near=look3||fd||!fs&&cam.position.y<14,f=near?(look3?RA.potong(0):fd?V(fs.c.x,0,fs.c.z):V(cam.position.x,0,cam.position.z).lerp(look,.35)):V(0,0,-2),r=near?(look3||S.inn>.5?13:34):132;f.y=0;
 const st2=near?3:1;f.x=Math.round(f.x/st2)*st2;f.z=Math.round(f.z/st2)*st2;const key=[f.x,f.z,r,sun.userData.dir.x.toFixed(3),sun.userData.dir.y.toFixed(3),sun.userData.dir.z.toFixed(3),U.uB.value.toFixed(4),U.uPick.value.toFixed(3),look3,U.uFas.value>0].join();
 if(key===focusShadow.k&&!shadowDirty&&!stMoving)return;focusShadow.k=key;shadowDirty=false;const c=sun.shadow.camera;if(c.right!==r){c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=520;c.updateProjectionMatrix();sun.shadow.normalBias=r>100?.35:.05;sun.shadow.bias=r>100?-.0006:-.0004;sun.shadow.radius=r>100?1.6:2.5}
 sun.target.position.copy(f);sun.target.updateMatrixWorld();sun.position.copy(f).addScaledVector(sun.userData.dir,240);R.shadowMap.needsUpdate=true}

function frame(now){requestAnimationFrame(frame);if(!ok||!active||document.hidden)return;const dtJ=clamp((now-last)/1000||.016,0,.15),dt=Math.min(.05,dtJ);last=now;
 suasanaMaju(dt);if(api.studio){api.studio(dtJ,now);return}const kk=reduce?1:1-Math.exp(-dt*5.5);P+=(Pt-P)*kk;if(Math.abs(Pt-P)<.0004)P=Pt;sample(P);if(fs)fasMaju(dt);if(jal)jal(dtJ,pos,look,S);
 if(look3)S.pick=0; // di dalam rumah contoh, warna dan tinggi mode pilih kavling tidak dipakai
 U.uB.value=S.b;road.material.userData.r.value=S.road;U.uPick.value=S.pick;hari(look3&&!LOOK.cut?(look3==='balkon'?.62:.52):look3?.45:S.t,look3?-85:S.azo);
 if(S.pick>.001&&!fs){const e=reduce?1:1-Math.exp(-dt*7);for(const k of['az','pol','dist','tx','tz'])map[k]+=(map['g'+k]-map[k])*e;const s=Math.sin(map.pol),y=Math.cos(map.pol)*map.dist,z=s*map.dist;q.set(map.tx+Math.sin(map.az)*z,y,map.tz+Math.cos(map.az)*z);const w=smooth(S.pick);pos.lerp(q,w);look.lerp(q.set(map.tx,0,map.tz),w)}
 if(stMoving){const e=reduce?1:1-Math.exp(-dt*8);let m=0;for(let i=0;i<st.length;i++){const v=tgt[i]-st[i];if(v){st[i]+=v*e;if(Math.abs(v)>.004)m=1;else st[i]=tgt[i]}}stTex.needsUpdate=true;stMoving=!!m;shadowDirty=true}
 if(S.orbit&&!reduce){const a=Math.sin(now*.00009)*.16*S.orbit,c=Math.cos(a),n=Math.sin(a),x=pos.x-look.x,z=pos.z-look.z;pos.x=look.x+x*c-z*n;pos.z=look.z+x*n+z*c}
 let fov=S.fov,ox=S.ox,oy=S.oy,nr=S.near;const por=W/H<.8;
 if(look3){if(LOOK.cut){const ha=RA.a,c=RA.potong(LOOK.cut==='lt1'?1:3.8),d=por?17:12.5;pos.set(c.x+Math.sin(LOOK.yaw+ha*-1+Math.PI*.9)*Math.cos(LOOK.pitch)*d,c.y+Math.sin(LOOK.pitch)*d,c.z+Math.cos(LOOK.yaw+ha*-1+Math.PI*.9)*Math.cos(LOOK.pitch)*d);look.copy(c);fov=48;nr=.5}else{pos.copy(LOOK.p);look.set(Math.sin(LOOK.yaw)*Math.cos(LOOK.pitch),Math.sin(LOOK.pitch),Math.cos(LOOK.yaw)*Math.cos(LOOK.pitch)).add(pos);fov=por?86:68;nr=.05}ox=0;oy=0}
 else if(por&&!fs&&!api.hp&&!jal){fov=lerp(fov*1.22,S.inn>.5?74:fov*1.22,S.inn);if(pos.y>20&&S.pick<.5){q.copy(pos).sub(look).multiplyScalar(1.42).add(look);pos.copy(q)}}
 cam.position.copy(pos);cam.up.set(0,1,0);cam.lookAt(look);cam.fov=fov;cam.near=nr;
 if(por)cam.setViewOffset(W,H,0,oy*H,W,H);else cam.setViewOffset(W,H,-ox*W,0,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(!look3&&RC.length>1){let m=RC[0],b=1e9;for(const h of RC){const v=cam.position.distanceTo(h.pusat)-(h===RA?1.5:0);if(v<b){b=v;m=h}}pakai(m)}
 for(const h of RC){const ini=RA===h,ada=!(look3&&LOOK.cut)||ini,dekat=look3?ini||cam.position.distanceTo(h.pusat)<46&&ada:cam.position.distanceTo(h.pusat)<46,v=dekat&&S.b>.9&&(S.pick<.4||!!look3);h.inner.visible=v;if(h.kacaJauh)h.kacaJauh.visible=!v&&ada;h.cangkang.forEach(m=>m.visible=ada);h.pintu.visible=(S.pick<.4||!!look3)&&ada;h.pintu.rotation.y=-h.a+h.arah*(ini?look3?1.45:S.door*1.5:0)}
 const pn=look3?1:S.inn,nt=U.uNight.value;if(api.nyala)api.nyala.emissiveIntensity=.2+nt*.7;pl.forEach(l=>{l.intensity=Math.max(pn*(2.2+nt*3.6),S.b>.9?nt*4.6:0)});hemi.intensity*=1+pn*.95;{const v=!(look3&&LOOK.cut);if(solid.visible!==v){solid.visible=gm1.visible=gm2.visible=gm3.visible=v;shadowDirty=true}}hemi.groundColor.lerp(cA.set('#e2d8c8'),pn*.85);hemi.color.lerp(cA.set('#fff4e6'),pn*.6);
 if(!reduce)mill+=dt*.55;blades.rotation.z=mill;blades.visible=S.b>-.2&&S.pick<.99;{const g=smooth((S.b+.36)/.25);api.tr.visible=g>.01&&!(look3&&LOOK.cut);api.tr.scale.y=Math.max(.01,g)}soil.visible=S.road<1;
 {const e=look3?0:fs?Math.max(S.pick,clamp((fs.c.d-45)/110,0,1)):S.pick;scene.fog.near=lerp(190,1100,e);scene.fog.far=lerp(820,3200,e)}if(prNew){R.setPixelRatio(prNew);aturPP();prNew=0}LL.maju(dt);focusShadow();pantulan(now);sky.position.copy(cam.position);{const e=PT.rt&&PT.rt.texture;if(e&&scene.environment!==e)scene.environment=e}U.uJam.value=now/1000%1000;hemi.intensity*=.8;PP.gambar({cam,scene,t:now/1000,malam:clamp(U.uNight.value-.55,0,1)*.55,basah:look3?0:U.uBasah.value,dalam:0,lampu:[],kabut:[0,0,0],top:cA,hor:cB,ex:lerp(EX,EX*1.25,clamp(U.uNight.value,0,1)),vg:.26});api.onframe&&api.onframe(P,S);
 acc+=dt;if(++frames===45){const ms=acc/45;if(ms>.03){lambat++;if(lambat>1&&hemat<1){hemat=1;prNew=pr}else if(pr>.7){pr=Math.max(.7,pr*.82);prNew=pr}else if(lambat>1&&hemat<2){hemat=2;prNew=pr}}else lambat=0;frames=0;acc=0}}

// hemat: 1 = tanpa bayangan sudut, pantulan, dan pendar; 2 = juga tanpa penghalus tepi. Naik sendiri di perangkat yang lambat
let hemat=0,lambat=0;const aturPP=()=>{const v=R.getDrawingBufferSize(new T.Vector2());PP.atur({ada:true,msaa:hemat>1?0:ringan?2:4,ao:hemat<1,ss:!ringan&&hemat<1,kabut:false,bloom:hemat<1,tajam:hemat<2},v.x,v.y)};
function size(force){const w=innerWidth,h=innerHeight;if(!force&&w===W&&Math.abs(h-H)<130&&w<900)return;W=w;H=h;R.setSize(W,H,false);aturPP();cam.aspect=W/H;shadowDirty=true}
// cari jarak dan titik tengah supaya seluruh siteplan muat di kotak layar r
function fit(r,az,pol,ox,oy,f){const por=W/H<.8,c=new T.PerspectiveCamera(por&&!api.hp?f*1.22:f,W/H,1,3000),v=V(0,0,0),rc=new T.Raycaster();if(por)c.setViewOffset(W,H,0,oy*H,W,H);else c.setViewOffset(W,H,-ox*W,0,W,H);
 let tx=-2,tz=-2,d=180;const pts=[];D.kav.forEach(k=>{const n=Math.sin(k.a),m=Math.cos(k.a);pts.push([k.o[0],k.o[1]],[k.o[0]-k.dep*n,k.o[1]+k.dep*m])});pts.push([GX,GZ]);
 const set=()=>{const s=Math.sin(pol)*d;c.position.set(tx+Math.sin(az)*s,Math.cos(pol)*d,tz+Math.cos(az)*s);c.lookAt(tx,0,tz);c.updateProjectionMatrix();c.updateMatrixWorld()};
 const gr=(x,y)=>{rc.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),c);const o=rc.ray.origin,e=rc.ray.direction,t=-o.y/e.y;return[o.x+e.x*t,o.z+e.z*t]};
 for(let i=0;i<14;i++){set();let a=1e9,b=-1e9,e=1e9,g=-1e9;pts.forEach(q=>{v.set(q[0],2,q[1]).project(c);const x=(v.x+1)/2*W,y=(1-v.y)/2*H;a=Math.min(a,x);b=Math.max(b,x);e=Math.min(e,y);g=Math.max(g,y)});
  const k=Math.max((b-a)/(r[2]-r[0]),(g-e)/(r[3]-r[1])),A2=gr((a+b)/2,(e+g)/2),B2=gr((r[0]+r[2])/2,(r[1]+r[3])/2);tx+=A2[0]-B2[0];tz+=A2[1]-B2[1];d*=lerp(1,k,.8)}
 return{az,pol,dist:d,tx,tz}}
const ray=new T.Raycaster(),nd=new T.Vector2();
function inPoly(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function pick(cx,cy){nd.set(cx/W*2-1,-(cy/H)*2+1);ray.setFromCamera(nd,cam);const o=ray.ray.origin,d=ray.ray.direction;for(let y=6.6;y>=0;y-=.55){const t=(y-o.y)/d.y;if(t<0)continue;const x=o.x+d.x*t,z=o.z+d.z*t;for(let i=0;i<D.kav.length;i++){const k=D.kav[i],dx=x-k.o[0],dz=z-k.o[1];if(dx*dx+dz*dz>500)continue;const c=Math.cos(k.a),s=Math.sin(k.a),u=dx*c+dz*s,v=-dx*s+dz*c;if((k.t===39?4:6.6)*st[(256+i)*4]>=y-.3&&inPoly(k._p,u,v))return i}}return -1}
function project(x,y,z){q.set(x,y,z).project(cam);return{x:(q.x+1)/2*W,y:(1-q.y)/2*H,v:q.z<1}}
const kc=d=>{const c=Math.cos(d.a),s=Math.sin(d.a),v=d.dep*.5;return[d.o[0]-v*s,d.o[1]+v*c]};

function init(canvas,opt){
 reduce=opt.reduce;const mob=Math.min(innerWidth,innerHeight)<600;
 R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});pr=Math.min(devicePixelRatio||1,mob?((navigator.deviceMemory||8)>=6?2:1.6):1.75);R.setPixelRatio(pr);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.NoToneMapping;PP=window.FGGGambar(T,R,DERAU);muatLapis(mob?256:512,(a,b)=>scene.traverse(o=>{const m=o.material;if(m)for(const k of['map','normalMap'])if(m[k]===a)m[k]=b}));ringan=mob;
 scene=new T.Scene();scene.fog=new T.Fog('#ffffff',190,820);cam=new T.PerspectiveCamera(45,1,1,1600);
 hemi=new T.HemisphereLight('#fff','#888',1);scene.add(hemi);sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(mob?1536:3072,mob?1536:3072);scene.add(sun,sun.target);
 sky=new T.Mesh(new T.SphereGeometry(1400,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color()},hor:{value:new T.Color()},sc:{value:new T.Color()},sd:{value:V(0,1,0)},bt:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 top,hor,sc,sd;uniform float bt;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));float s=max(dot(v,sd),0.);c+=sc*(pow(s,900.)*3.*(1.-bt)+pow(s,24.)*mix(.28,.1,bt)+pow(s,5.)*mix(.1,.03,bt));
  if(bt>.01){c+=vec3(.92,.95,1.)*smoothstep(.99962,.99978,s)*bt*1.25;vec2 w=vec2(atan(v.z,v.x)*70.,asin(clamp(v.y,-1.,1.))*88.),i=floor(w),f=fract(w)-.5;float r=h(i);vec2 o=vec2(h(i+3.7),h(i+9.1))-.5;float k=step(.8,r)*smoothstep(.13*(.35+r-.8),0.,length((f-o*.7)*vec2(cos(asin(clamp(v.y,-1.,1.))),1.)));c+=vec3(.8,.88,1.)*k*bt*smoothstep(.04,.3,v.y)*(.35+3.*(r-.8));}
  if(v.y>.02){vec2 p=v.xz/(v.y+.16)*1.5;float f=n(p)*.55+n(p*2.3+4.)*.28+n(p*5.1)*.17;f=smoothstep(.52,.86,f)*smoothstep(.02,.22,v.y);c=mix(c,mix(mix(vec3(1.),hor,.35)+sc*.12,hor*1.25,bt),f*mix(.6,.4,bt));}
  gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}));sky.renderOrder=-1;scene.add(sky);
 // tanah sekitar
 const gr=new T.Mesh(new T.CircleGeometry(900,48),new T.MeshStandardMaterial({map:TXL.rc,normalMap:TXL.rn,color:new T.Color(1.12,1.14,.78),roughness:1}));gr.material.onBeforeCompile=s=>{s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWp=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vWp;\n'+DERAU+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n {vec3 k=texture2D(map,vMapUv*.17+.3).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,k*diffuse,.45);float a=dr3(vec3(vWp.xz*.06,2.)),b=dr3(vec3(vWp.xz*.35,5.));diffuseColor.rgb*=mix(vec3(.85,.95,.7),vec3(1.6,1.4,.95),a*.65+b*.35);}')};{const u=gr.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*560,u.getY(i)*560)}gr.rotation.x=-Math.PI/2;gr.position.y=-.06;gr.receiveShadow=true;scene.add(gr);
 for(const[r,h,c]of[[430,13,'#4f6b45'],[520,20,'#6d8a70'],[660,30,'#8fa9a6']]){const G=new Geo();const N=90;const hh=i=>h*(.35+.4*Math.abs(Math.sin(i*.37+r))+.25*Math.abs(Math.sin(i*1.13+h)));for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,p=(t,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];G.face([p(a,-2),p(b,-2),p(b,hh((i+1)%N)),p(a,hh(i))],c)}const m=G.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),false,false);scene.add(m)}
 // lahan dan jalan
 const site=pairs(D.site),sh=new T.Shape(site.map(p=>new T.Vector2(p[0],-p[1]))),sg=new T.ShapeGeometry(sh);
 soil=new T.Mesh(sg,new T.MeshStandardMaterial({color:'#a58c69',roughness:1}));soil.rotation.x=-Math.PI/2;soil.position.y=.005;soil.receiveShadow=true;scene.add(soil);
 const rm=new T.MeshStandardMaterial({map:TXL.pc,normalMap:TXL.pn,roughness:.95});rm.userData.r={value:1};rm.onBeforeCompile=s=>{jalanBasah(s);s.uniforms.uR=rm.userData.r;s.vertexShader='varying vec2 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vW=vec2(position.x,-position.y);');s.fragmentShader='varying vec2 vW;uniform float uR;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float dr=distance(vW,vec2(3.7,67.));float rr=uR*195.;if(dr>rr)discard;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(.55,.9,.15)*smoothstep(2.5,0.,rr-dr)*step(uR,.995);')};
 road=new T.Mesh(sg,rm);road.rotation.x=-Math.PI/2;road.position.y=.03;road.receiveShadow=true;scene.add(road);
 // jalan masuk di luar gerbang
 {const g=new T.PlaneGeometry(8.6,90);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*8.6,u.getY(i)*90);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:TXL.pc,normalMap:TXL.pn,roughness:1}));m.material.onBeforeCompile=jalanBasah;m.rotation.x=-Math.PI/2;const gp=new T.Group();gp.add(m);gp.position.copy(gw(0,.02,-45));gp.rotation.y=-GA;m.receiveShadow=true;scene.add(gp)}
 // bangunan
 const G=new Geo(),g=new Geo();G.rek=1;const ms=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.86})),mg=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.25}));
 glass={material:mg};const N=D.kav.length;D.kav.forEach((d,i)=>{d._p=pairs(d.p);d.det=d.b==='Freesia'&&d.n==='C10';d.det45=!!api.contoh45&&d.b+' '+d.n===api.contoh45.kavling;g.lit=rnd()<.72?.75+rnd()*.5:0;rumah(G,g,d,i,.01+(i/N)*.9);if((i*7)%10<9||d.det||d.det45){G.frame(d.o[0],d.o[1],d.a);lampu(G,(d.w[0]+d.w[1])/2,2.7,d.d-.95,5.6,1.25)}if(d.det)rumahDetail(d,i,.01+(i/N)*.9);if(d.det45)RC.push(api.contoh45.bangun(d,i,.01+(i/N)*.9,scene,glass,PADAT))});
 RC.unshift({tipe:62,d:HD.d,i:HD.i,a:ha,wp,spot:SPOT,inner,mats:innerMats,pintu:door,arah:1,cangkang:[cang62],pusat:wp(2.5,2,3.6),potong:y=>wp(2.5,y,6),lampu:pl.map(l=>l.position.clone()),
  masuk:(x,z)=>{const X=x-hx,Z=z-hz,c=Math.cos(ha),s=Math.sin(ha),a=(2.475-X*c-Z*s)/.99,Y=-X*s+Z*c;return{X:a,Y,dalam:a>-.02&&a<5.02&&Y>3.72&&Y<10.45,pintu:Math.hypot(a-2.02,Y-3.76),teras:Y>2.5&&Y<4&&a>0&&a<5,depan:Math.hypot(a-2,Y-1)}}});RA=RC[0];
 g.lit=0;const tr=[];sarana(G,g);taman(G,tr);G.bake=1;solid=G.mesh(ms,true);gm1=g.mesh(mg,false);scene.add(solid,gm1);gm3=GT.mesh(patch(new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.34,roughness:.08,metalness:.1,depthWrite:false})),false,false);gm3.renderOrder=3;scene.add(gm3);
 // baling kincir
 {const b=new Geo();b.s=-9;for(let i=0;i<4;i++){const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a),pt=(x,y)=>[x*c-y*s,x*s+y*c];b.prism([pt(-.06,0),pt(.06,0),pt(.05,3.9),pt(-.05,3.9)],0,.08,'#ffffff');for(let y=.9;y<3.9;y+=.3)b.prism([pt(.05,y),pt(.75,y),pt(.75,y+.06),pt(.05,y+.06)],.01,.05,'#ffffff');b.prism([pt(.72,.9),pt(.78,.9),pt(.78,3.9),pt(.72,3.9)],0,.05,'#ffffff')}b.cyl(0,0,.2,.2,0,.1,'#ddd',8);const m=b.mesh(ms,false);blades=new T.Group();blades.add(m);const h=new T.Group();h.position.copy(gw(-15.6,7.5,6.05));h.rotation.y=-GA;h.add(blades);scene.add(h)}
 // nama proyek di dinding gerbang
 {const tulis=(w,b)=>{const c=document.createElement('canvas');c.width=1536;c.height=256;const x=c.getContext('2d');x.font='italic 700 190px Georgia,"Times New Roman",serif';x.textAlign='center';x.textBaseline='middle';const k=Math.min(1,1440/x.measureText('Freshea Green Garden').width);x.translate(768,132);x.scale(k,1);x.lineJoin='round';x.lineWidth=b;x.strokeStyle=x.fillStyle=w;x.strokeText('Freshea Green Garden',0,0);x.fillText('Freshea Green Garden',0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const sm=tulis('#8f8b86',7),dp=tulis('#ffffff',5),pg=new T.PlaneGeometry(8.1,1.35),nm=api.nama=new T.Group();for(let k=0;k<6;k++){const f=k===5,m=new T.Mesh(pg,new T.MeshStandardMaterial({map:f?dp:sm,transparent:true,alphaTest:.45,roughness:.55,emissive:'#ffffff',emissiveMap:f?dp:sm,emissiveIntensity:f?.2:0}));m.position.copy(gw(5.24-k*.018,1.6,-12.1));m.rotation.y=-GA-Math.PI/2;nm.add(m);if(f)api.nyala=m.material}scene.add(nm)}
 // pohon: di dalam kompleks dan hutan kota sekitarnya
 for(const u of[[-7.4,.2,22.4],[-12.4,.2,24.3],[-17.6,.2,24.5]]){const w=gw(u[0],0,u[2]);tr.push([w.x,w.z,.7+rnd()*.3])}tr.push([73.4,-19.4,.42],[84.9,-17,.8],[90.5,-24.8,.55]);
 const far=[],inS=(x,z)=>inPoly(site,x,z);const near=(x,z)=>{for(let a=0;a<6.28;a+=.7)if(inS(x+Math.cos(a)*5,z+Math.sin(a)*5))return true;return inS(x,z)};
 const dv=gw(0,0,-1).sub(gw(0,0,0));let tries=0;while(far.length<(mob?420:760)&&tries++<6000){const a=rnd()*6.283,r=Math.sqrt(rnd())*(tries%3?165:300),x=Math.cos(a)*r*1.25-2,z=Math.sin(a)*r-2;if(near(x,z))continue;const ex=x-GX,ez=z-GZ,al=ex*dv.x+ez*dv.z,ac=Math.abs(ex*dv.z-ez*dv.x);if(al>-4&&ac<8.5+al*.05)continue;if(z>62&&x>-30&&x<70&&z<150)continue;far.push([x,z,1.15+rnd()*1.5])}api.pohonList=tr;alam(tr,far,mob);
 lalin(mob);size(true);addEventListener('resize',()=>size());ok=true;api.ready=true;last=performance.now();requestAnimationFrame(frame)}

// dipakai bedah.js: pembuat geometri, bahan, dan pengolah gambar yang sama dengan adegan utama
api.studio=null;api.alat={T,Geo,patch,hadap,C,U,lerp,clamp,smooth,R:()=>R,sky:()=>sky,env:()=>PT.rt&&PT.rt.texture,gambar:k=>PP.gambar(k),ex:()=>EX,
 cahaya(t,az){const w=SN.w;SN.w=0;hari(t,az);SN.w=w;U.uB.value=1;U.uPick.value=0;U.uFas.value=0;U.uBasah.value=0;return{sun,hemi,dir:sun.userData.dir,top:cA,hor:cB}}};
Object.assign(api,{hemat:()=>[hemat,pr],setJalan(f){jal=f;shadowDirty=true},mataRumah,matahari(m){MT=m},waktu:()=>SN.k,PADAT,PX,GX,GZ,GA,HD:()=>HD,rumahContoh:()=>RC,LL,inPoly,pairs,ukuran:()=>[W,H],suasana,init,fit,setAnchors,setState,explore,fasil,zum,tiba:()=>fs?fs.n:0,drag,pick,project,kc,wp,gw,V,map,S,U,setP(p,now){Pt=p;if(now){P=p}},setActive(a){active=a},getP(){return P},spots:Object.keys(SPOT),dirty(){shadowDirty=true}});
window.FGG3D=api;
})();
