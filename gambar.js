// Pascaproses: HDR, oklusi ruang layar, pantulan jalan basah, kabut bercahaya, bloom, dan warna film.
window.FGGGambar=function(T,R,DERAU){
// cahaya langit dari peta lingkungan: diredam dan tidak terlalu biru
{const c=T.ShaderChunk;if(!c.fggIbl){c.fggIbl='1';c.envmap_physical_pars_fragment=c.envmap_physical_pars_fragment.replace('return PI * envMapColor.rgb * envMapIntensity;','{vec3 e=envMapColor.rgb;return PI*mix(vec3(dot(e,vec3(.3,.6,.1))),e,.42)*envMapIntensity*.62;}').replace('return envMapColor.rgb * envMapIntensity;','return envMapColor.rgb*envMapIntensity*.75;')}}
const GL=R.getContext(),V2=T.Vector2,V3=T.Vector3,tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));
const S=new T.Scene(),C=new T.Camera(),Q=new T.Mesh(tri);Q.frustumCulled=false;S.add(Q);const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const bahan=(fs,u,d)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,defines:d||{},depthTest:false,depthWrite:false,toneMapped:false}),rt=(w,h,o)=>new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const jalan=(m,t)=>{Q.material=m;R.setRenderTarget(t);R.render(S,C)};
const KOOR=`uniform sampler2D tD;uniform vec4 uP;uniform vec2 uNF;
float lz(vec2 u){float d=texture2D(tD,u).x;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
vec3 vp(vec2 u,float z){return vec3((u*2.-1.+uP.zw)*uP.xy*z,-z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n`;
const U={tA:{value:null},tD:{value:null},tB:{value:null},tS:{value:null},uP:{value:new T.Vector4()},uNF:{value:new V2(.06,100)},uR:{value:new V2()},uT:{value:0},uIV:{value:new T.Matrix4()},uVM:{value:new T.Matrix4()},uPM:{value:new T.Matrix4()},uL:{value:Array.from({length:8},()=>new T.Vector4(0,0,0,0))},uSp:{value:new T.Vector4()},uSd:{value:new V3()},uKb:{value:new V3()},uKk:{value:0},uBs:{value:0},uDl:{value:0},uTop:{value:new T.Color()},uHor:{value:new T.Color()},uLw:{value:0}};
const pick=(...k)=>{const o={};k.forEach(q=>o[q]=U[q]);return o};
// oklusi (a) dan cahaya kabut (rgb), setengah resolusi
const mAO=bahan(KOOR+DERAU+`varying vec2 vUv;uniform vec2 uR;uniform float uT,uKk;uniform mat4 uIV;uniform vec4 uL[8],uSp;uniform vec3 uSd,uKb;
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
vec3 nr(vec2 u,vec3 p){vec2 e=1./uR;float l=lz(u-vec2(e.x,0.)),r=lz(u+vec2(e.x,0.)),b=lz(u-vec2(0.,e.y)),t=lz(u+vec2(0.,e.y)),z=-p.z;vec3 dx=abs(l-z)<abs(r-z)?p-vp(u-vec2(e.x,0.),l):vp(u+vec2(e.x,0.),r)-p,dy=abs(b-z)<abs(t-z)?p-vp(u-vec2(0.,e.y),b):vp(u+vec2(0.,e.y),t)-p;return normalize(cross(dx,dy));}
void main(){float d0=texture2D(tD,vUv).x;float z=lz(vUv);vec3 p=vp(vUv,z);float ao=1.,j;{vec2 b=floor(gl_FragCoord.xy);j=b2(b*.5)*.25+b2(b)+.03125;}
#ifdef PAKAI_AO
 if(d0>.021&&z<260.){vec3 n=nr(vUv,p);float s=0.,rd=.46+z*.02,pr=rd*uR.y/(2.*uP.y*z);pr=min(pr,uR.y*.22);if(pr>1.2){for(int i=0;i<N_AO;i++){float k=(float(i)+j)/float(N_AO),a=k*float(N_AO)*2.399+j*6.283;vec2 u=vUv+vec2(cos(a),sin(a))*pr*k/uR;vec3 q=vp(u,lz(u))-p;float vv=dot(q,q),vn=dot(q,n)-.012-z*.0009;float f=max(0.,rd*rd-vv);s+=f*f*f*max(0.,vn/(vv+.012));}ao=max(0.,1.-s*2.5/(pow(rd,6.)*float(N_AO)));}ao=mix(ao,1.,smoothstep(150.,260.,z));}
#endif
 vec3 v=vec3(0.);
#ifdef PAKAI_KABUT
 if(uKk>.001){float s=min(length(p),42.);vec3 r=normalize(p);if(d0<.021)s=.8;
  for(int i=0;i<8;i++){vec4 L=uL[i];if(L.w<=0.)continue;float b=dot(r,-L.xyz),c=dot(L.xyz,L.xyz),h=1./sqrt(max(c-b*b,.02));{float o=h*(atan((s+b)*h)-atan(b*h));v+=vec3(1.,.66,.34)*L.w*o*o*.55;}}
  if(uSp.w>0.){float m=min(s,17.),a=0.;for(int i=0;i<9;i++){float t=m*(float(i)+j)/9.;vec3 q=r*t-uSp.xyz;float l=length(q);float c=dot(q/max(l,.001),uSd);vec3 w=(uIV*vec4(r*t,1.)).xyz;a+=smoothstep(.875,.985,c)/(1.+l*l*.035)*(.35+1.1*dr3(w*vec3(.8,1.3,.8)+vec3(uT*.25,-uT*.05,uT*.12)));}v+=vec3(1.,.93,.80)*a*m/9.*uSp.w;}
  vec3 w0=(uIV*vec4(0.,0.,0.,1.)).xyz,wd=(uIV*vec4(r,0.)).xyz;float g=0.;for(int i=0;i<5;i++){float t=min(s,34.)*(float(i)+j)/5.;vec3 w=w0+wd*t;g+=exp(-max(w.y,0.)*1.5)*smoothstep(.35,.85,dr3(vec3(w.xz*.16+uT*.05,uT*.04))+.25*dr3(vec3(w.xz*.7-uT*.1,2.)));}v+=uKb*g*min(s,34.)/5.;v*=uKk;}
#endif
 gl_FragColor=vec4(v,ao);}`,pick('tD','uP','uNF','uR','uT','uIV','uL','uSp','uSd','uKb','uKk'),{N_AO:12});
const mBl=bahan(KOOR+`varying vec2 vUv;uniform sampler2D tB;uniform vec2 uDr;void main(){float z=lz(vUv);vec4 s=vec4(0.);float w=1e-4;for(int i=-3;i<=4;i++){vec2 u=vUv+uDr*(float(i)-.5+.5);float g=(i==-3||i==4)?.5:1.;float q=g*exp(-abs(lz(u)-z)*9./max(z*.35,.6));s+=texture2D(tB,u)*q;w+=q;}gl_FragColor=s/w;}`,{...pick('tD','uP','uNF','tB'),uDr:{value:new V2()}});
// pantulan di lantai basah: telusur sinar di layar
const mSS=bahan(KOOR+DERAU+`varying vec2 vUv;uniform sampler2D tA;uniform vec2 uR;uniform mat4 uIV,uVM,uPM;uniform float uBs,uDl,uT;uniform vec3 uTop,uHor;
void main(){gl_FragColor=vec4(0.);float d0=texture2D(tD,vUv).x;if(d0<.021||d0>=1.)return;float z=lz(vUv);if(z>55.)return;vec3 p=vp(vUv,z),w=(uIV*vec4(p,1.)).xyz;if(w.y>.9||w.y<-.4)return;float bs=1.-texture2D(tA,vUv).a;if(bs<.03)return;vec2 e=1./uR;vec3 a=vp(vUv+vec2(e.x,0.),lz(vUv+vec2(e.x,0.)))-p,b=vp(vUv+vec2(0.,e.y),lz(vUv+vec2(0.,e.y)))-p;vec3 nw=normalize((uIV*vec4(cross(a,b),0.)).xyz);if(nw.y<.96)return;
 float g=smoothstep(.40,.62,dr3(vec3(w.xz*.38,4.))*.8+dr3(vec3(w.xz*2.7,2.))*.2);
 vec3 v=normalize(p),n=normalize((uVM*vec4((dr3(vec3(w.xz*9.,uT*.6))-.5)*.05*(1.3-g),1.,(dr3(vec3(w.zx*9.,3.+uT*.5))-.5)*.05*(1.3-g),0.)).xyz),r=reflect(v,n);float fr=.045+.955*pow(1.-max(0.,dot(-v,n)),5.);fr=mix(fr,1.,.10);
 float st=.10+z*.018,j=ign(gl_FragCoord.xy),t=st*(.35+j);vec3 c=vec3(0.);float hit=0.;vec2 hu=vec2(0.);for(int i=0;i<N_SS;i++){vec3 q=p+r*t;vec4 k=uPM*vec4(q,1.);vec2 u=k.xy/k.w*.5+.5;if(k.w<=0.||u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float dz=-q.z-lz(u);if(dz>0.&&dz<st*1.6+.25&&texture2D(tD,u).x>.021){float t1=t,t0=t-st;for(int m=0;m<4;m++){float tm=(t0+t1)*.5;vec3 qm=p+r*tm;vec4 km=uPM*vec4(qm,1.);vec2 um=km.xy/km.w*.5+.5;if(-qm.z-lz(um)>0.)t1=tm;else t0=tm;u=um;}hu=u;hit=1.;break;}t+=st;st*=1.13;}
 vec3 rw=(uIV*vec4(r,0.)).xyz;vec3 lg=mix(uHor,uTop,smoothstep(0.,.5,rw.y))*(uDl>.5?0.:1.);if(hit>.5){vec2 f=smoothstep(vec2(0.),vec2(.12),hu)*smoothstep(vec2(0.),vec2(.12),1.-hu);c=mix(lg,min(texture2D(tA,hu).rgb,vec3(6.)),f.x*f.y);}else c=lg;gl_FragColor=vec4(c,clamp(fr*bs*1.25,0.,.92));}`,pick('tD','uP','uNF','tA','uR','uIV','uVM','uPM','uBs','uDl','uT','uTop','uHor'),{N_SS:26});
const mTu=bahan(`varying vec2 vUv;uniform sampler2D tB;uniform vec2 uE;uniform float uAm;void main(){vec3 s=vec3(0.);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 c=min(texture2D(tB,vUv+vec2(x,y)*uE).rgb,vec3(24.));float l=max(c.r,max(c.g,c.b));if(uAm>0.)c*=smoothstep(uAm,uAm*2.6,l);float k=(2.-abs(float(x)))*(2.-abs(float(y)))/(uAm>0.?1.+l:1.);s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{tB:{value:null},uE:{value:new V2()},uAm:{value:0}});
const mNa=bahan(`varying vec2 vUv;uniform sampler2D tB,tC;uniform vec2 uE;uniform float uK;void main(){vec3 s=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture2D(tB,vUv+vec2(x,y)*uE).rgb*(2.-abs(float(x)))*(2.-abs(float(y)))/16.;gl_FragColor=vec4(texture2D(tC,vUv).rgb+s*uK,1.);}`,{tB:{value:null},tC:{value:null},uE:{value:new V2()},uK:{value:.85}});
const mAk=bahan(`varying vec2 vUv;uniform sampler2D tA,tB,tS,tM;uniform vec2 uR;uniform float uT,uEx,uMl,uVg,uBt,uTj,uSr,uAda;
vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 e=1./uR,q=vUv-.5;vec3 c=texture2D(tA,vUv).rgb;
#ifdef TAJAM
 vec3 n1=texture2D(tA,vUv+vec2(e.x,0.)).rgb,n2=texture2D(tA,vUv-vec2(e.x,0.)).rgb,n3=texture2D(tA,vUv+vec2(0.,e.y)).rgb,n4=texture2D(tA,vUv-vec2(0.,e.y)).rgb;vec3 mn=min(c,min(min(n1,n2),min(n3,n4))),mx=max(c,max(max(n1,n2),max(n3,n4)));c=clamp(c+(c-(n1+n2+n3+n4)*.25)*uTj,mn,mx);
#endif
 if(uAda>.5){vec4 b=texture2D(tB,vUv);float l=dot(c,vec3(.3,.6,.1));c*=mix(mix(1.,b.a,.78),1.,smoothstep(.5,2.5,l)*.8);vec4 s=texture2D(tS,vUv);c=mix(c,s.rgb,s.a);c+=b.rgb;}
 c+=texture2D(tM,vUv).rgb*uBt;c*=uEx;
 // malam: bayangan membiru, warna memudar di gelap
 float L=dot(c,vec3(.2126,.7152,.0722));c=mix(c,mix(vec3(L),c,.62+.38*smoothstep(0.,.35,L))*mix(vec3(.80,.94,1.18),vec3(1.),smoothstep(0.,.30,L)),uMl);
 c=aces(c);c=clamp(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.1),0.,1.);c=mix(c,c*c*(3.-2.*c),mix(.05,.18,uMl));c*=1.-uVg*smoothstep(.25,.95,length(q*vec2(1.,uR.y/uR.x*1.25))*1.15);c=pow(c,vec3(1./2.2));
 c+=(h(vUv*uR+fract(uT)*91.7)-.5)*uSr;gl_FragColor=vec4(c,1.);}`,{tA:U.tA,tB:{value:null},tS:{value:null},tM:{value:null},uR:{value:new V2()},uT:U.uT,uEx:{value:1},uMl:{value:0},uVg:{value:.35},uBt:{value:.1},uTj:{value:.35},uSr:{value:.02},uAda:{value:0}});
let A,B,D,SS,MM=[],W=0,H=0,op={ada:true,msaa:4,ao:true,ss:true,kabut:true,bloom:true,tajam:true},hitam=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);hitam.needsUpdate=true;
const buang=()=>{[A,B,D,SS,...MM].forEach(t=>{if(t){t.depthTexture&&t.depthTexture.dispose();t.dispose()}});A=B=D=SS=null;MM=[]};
function atur(o,w,h){Object.assign(op,o||{});W=Math.max(2,w|0);H=Math.max(2,h|0);buang();if(!op.ada)return;
 A=rt(W,H,{depthBuffer:true,samples:op.msaa});A.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);A.depthTexture.format=T.DepthFormat;const w2=Math.ceil(W/2),h2=Math.ceil(H/2);if(op.ao||op.kabut){B=rt(w2,h2);D=rt(w2,h2)}if(op.ss)SS=rt(w2,h2);if(op.bloom){let a=w2,b=h2;for(let i=0;i<6&&a>8&&b>8;i++){MM.push(rt(a,b));a=Math.ceil(a/2);b=Math.ceil(b/2)}}
 mAO.defines={N_AO:op.ao==='halus'?18:11,...(op.ao?{PAKAI_AO:1}:{}),...(op.kabut?{PAKAI_KABUT:1}:{})};mAO.needsUpdate=true;mSS.defines={N_SS:op.ss==='halus'?40:24};mSS.needsUpdate=true;mAk.defines=op.tajam?{TAJAM:1}:{};mAk.needsUpdate=true}
const naik=[];
// k: {cam, scene, tangan(fn), t, malam, basah, dalam, lampu:[[x,y,z,k]], senter:{p,d,k}, kabut:[r,g,b], top, hor, ex}
function gambar(k){const cam=k.cam;if(!op.ada){R.setRenderTarget(null);R.clear();R.render(k.scene,cam);if(k.tangan){R.clearDepth();k.tangan()}return}
 R.setRenderTarget(A);R.clear();R.render(k.scene,cam);if(k.tangan){GL.depthRange(0,.02);k.tangan();GL.depthRange(0,1)}
 const y=Math.tan(cam.fov*Math.PI/360),x=y*cam.aspect;U.tA.value=A.texture;U.tD.value=A.depthTexture;{const e=cam.projectionMatrix.elements;U.uP.value.set(1/e[0],1/e[5],e[8],e[9])};U.uNF.value.set(cam.near,cam.far);U.uT.value=k.t%1000;U.uIV.value.copy(cam.matrixWorld);U.uVM.value.copy(cam.matrixWorldInverse);U.uPM.value.copy(cam.projectionMatrix);U.uKk.value=k.malam;U.uBs.value=k.basah;U.uDl.value=k.dalam?1:0;U.uTop.value.copy(k.top);U.uHor.value.copy(k.hor);U.uKb.value.fromArray(k.kabut);
 for(let i=0;i<8;i++){const l=k.lampu[i],v=U.uL.value[i];if(!l){v.w=0;continue}naik[0]=naik[0]||new V3();const q=naik[0].set(l[0],l[1],l[2]).applyMatrix4(cam.matrixWorldInverse);v.set(q.x,q.y,q.z,l[3])}
 if(k.senter&&k.senter.k>0){const q=naik[1]||(naik[1]=new V3());q.copy(k.senter.p).applyMatrix4(cam.matrixWorldInverse);U.uSp.value.set(q.x,q.y,q.z,k.senter.k);U.uSd.value.copy(k.senter.d).transformDirection(cam.matrixWorldInverse)}else U.uSp.value.w=0;
 const au=R.autoClear;R.autoClear=false;const ada=op.ao||op.kabut;if(ada){U.uR.value.set(B.width,B.height);jalan(mAO,B);mBl.uniforms.tB.value=B.texture;mBl.uniforms.uDr.value.set(1/B.width,0);jalan(mBl,D);mBl.uniforms.tB.value=D.texture;mBl.uniforms.uDr.value.set(0,1/B.height);jalan(mBl,B)}
 const pakaiSS=op.ss&&(k.basah>.02||k.dalam);if(pakaiSS){U.uR.value.set(SS.width,SS.height);jalan(mSS,SS)}
 if(op.bloom&&MM.length>2){let s=A;MM.forEach((m,i)=>{mTu.uniforms.tB.value=s.texture;mTu.uniforms.uE.value.set(1/(s.width),1/(s.height));mTu.uniforms.uAm.value=i?0:.9;jalan(mTu,m);s=m});for(let i=MM.length-2;i>=0;i--){naik[2+i]=naik[2+i]||null;const t=MM[i],o=(MM.n=MM.n||[]);let q=o[i];if(!q||q.width!==t.width||q.height!==t.height){q&&q.dispose();q=o[i]=rt(t.width,t.height)}mNa.uniforms.tB.value=(i===MM.length-2?MM[i+1]:o[i+1]).texture;mNa.uniforms.tC.value=t.texture;mNa.uniforms.uE.value.set(1/MM[i+1].width,1/MM[i+1].height);jalan(mNa,q)}mAk.uniforms.tM.value=MM.n[0].texture}else mAk.uniforms.tM.value=hitam;
 const u=mAk.uniforms;u.tB.value=ada?B.texture:hitam;u.tS.value=pakaiSS?SS.texture:hitam;if(!pakaiSS&&!mAk.nolS){mAk.nolS=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1);mAk.nolS.needsUpdate=true}if(!pakaiSS)u.tS.value=mAk.nolS;u.uAda.value=ada||pakaiSS?1:0;u.uR.value.set(W,H);u.uEx.value=k.ex;u.uMl.value=k.malam;u.uVg.value=k.vg==null?.34:k.vg;u.uBt.value=.055+.05*k.malam;u.uSr.value=.014+.018*k.malam;jalan(mAk,null);R.autoClear=au}
return{atur,gambar,op}};
