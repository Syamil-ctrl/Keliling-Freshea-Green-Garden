// Keliling sendiri: konsumen berjalan di dalam kompleks dari sudut pandang orang pertama.
// Memakai bidang padat (PADAT) dari scene.js untuk tabrakan, dan window.FGGHalaman dari ui.js untuk berpindah dari/ke halaman.
(function(){
const D=window.FGG,G=window.FGG3D;if(!G)return;
const cos=Math.cos,sin=Math.sin,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- dunia: tabrakan dan lantai ---------- */
const SEL=2,K=new Map(),NAIK=.36,BADAN=1.6;let site=null,HD=null,tinggiHD=[.2,3.25];
const kunci=(i,j)=>i*4096+j,daftar=c=>{let a=1e9,b=-1e9,e=1e9,f=-1e9;for(const p of c.p){a=Math.min(a,p[0]);b=Math.max(b,p[0]);e=Math.min(e,p[1]);f=Math.max(f,p[1])}const r=(c.r||0)+.35;
 for(let i=Math.floor((a-r)/SEL)+1000;i<=Math.floor((b+r)/SEL)+1000;i++)for(let j=Math.floor((e-r)/SEL)+1000;j<=Math.floor((f+r)/SEL)+1000;j++){const k=kunci(i,j);let L=K.get(k);if(!L)K.set(k,L=[]);L.push(c)}};
const dekat=(x,z)=>K.get(kunci(Math.floor(x/SEL)+1000,Math.floor(z/SEL)+1000))||[];
// N = [jarak ke tepi, arah x, arah z, di dalam poligon]
const N=[0,0,0,0];
function jarak(c,x,z){const p=c.p,n=p.length;if(n===1){const dx=x-p[0][0],dz=z-p[0][1],d=Math.hypot(dx,dz)||1e-6;N[0]=d;N[1]=dx/d;N[2]=dz/d;N[3]=0;return}
 let bd=1e9,bx=0,bz=0,di=0;for(let i=0,j=n-1;i<n;j=i++){const a=p[j],b=p[i],ex=b[0]-a[0],ez=b[1]-a[1],l=ex*ex+ez*ez||1e-9,t=cl(((x-a[0])*ex+(z-a[1])*ez)/l,0,1),dx=x-a[0]-ex*t,dz=z-a[1]-ez*t,d=dx*dx+dz*dz;if(d<bd){bd=d;bx=dx;bz=dz}if(n>2&&(a[1]>z)!==(b[1]>z)&&x<ex*(z-a[1])/ez+a[0])di^=1}
 bd=Math.sqrt(bd)||1e-6;N[0]=bd;N[1]=bx/bd;N[2]=bz/bd;N[3]=di}
const naik=c=>c.m===1?.1:c.m===2?.62:NAIK; // 1 perabot, 2 anak tangga
// tinggi lantai di titik ini, dilihat dari ketinggian y
function lantai(x,z,y){let g=.03;for(const c of dekat(x,z)){if(c.batas||c.y1>y+naik(c)||c.y1<=g||c.p.length===2)continue;jarak(c,x,z);if(c.p.length===1?N[0]<c.r:N[3])g=c.y1}return g}
const halangi=(c,y)=>!(c.y1<=y+naik(c)||c.y0>=y+BADAN);
let kena=null;
function dorong(q,y,r){kena=null;for(let it=0;it<4;it++){let ada=false;for(const c of dekat(q[0],q[1])){if(!halangi(c,y))continue;jarak(c,q[0],q[1]);const R=r+(c.r||0);if(N[3]){q[0]-=N[1]*(N[0]+R);q[1]-=N[2]*(N[0]+R);ada=true;kena=c}else if(N[0]<R){const e=R-N[0]+1e-4;q[0]+=N[1]*e;q[1]+=N[2]*e;ada=true;kena=c}}if(!ada)break}}
const bebas=(x,z,y,r)=>{for(const c of dekat(x,z)){if(!halangi(c,y))continue;jarak(c,x,z);if(N[3]||N[0]<r+(c.r||0))return false}return true};
const gL=(x,z)=>{const X=x-G.GX,Z=z-G.GZ,c=cos(G.GA),s=sin(G.GA);return[X*c+Z*s,-X*s+Z*c]};
const UJ=-34,U0=-6.3,U1=7.2; // jalan masuk di luar gerbang ikut bisa dijalani
const boleh=(x,z)=>{if(G.inPoly(site,x,z))return true;const[u,v]=gL(x,z);return u>U0&&u<U1&&v>UJ&&v<4};
function siapkan(){if(site)return;site=G.pairs(D.site);HD=G.HD();G.PADAT.forEach(daftar);
 // mobil yang diparkir
 (G.LL.PK||[]).forEach(k=>{const a=2.15,b=.88,p=(f,s)=>[k.x+k.fx*f+k.fz*s,k.z+k.fz*f-k.fx*s];daftar({p:[p(a,b),p(a,-b),p(-a,-b),p(-a,b)],r:0,y0:0,y1:1.5})});
 (G.pohonList||[]).forEach(t=>daftar({p:[[t[0],t[1]]],r:.16*t[2]+.03,y0:0,y1:4}));
 // batas proyek
 const garis=(a,b,x)=>daftar({p:[a,b],r:.05,y0:-1,y1:9,batas:1,...x}),w=(u,v)=>{const p=G.gw(u,0,v);return[p.x,p.z]};
 site.forEach((a,i)=>{const b=site[(i+1)%site.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l));for(let k=0;k<n;k++){const p=[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)],q=[lerp(a[0],b[0],(k+1)/n),lerp(a[1],b[1],(k+1)/n)],m=gL((p[0]+q[0])/2,(p[1]+q[1])/2);if(m[0]>U0&&m[0]<U1&&m[1]>UJ&&m[1]<4)continue;garis(p,q)}});
 for(const u of[U0,U1])for(let v=UJ;v<4;v++){const p=w(u,v+.5);if(!G.inPoly(site,p[0],p[1]))garis(w(u,v),w(u,v+1))}garis(w(U0,UJ),w(U1,UJ));
 // pagar balkon rumah contoh
 {const p=(X,Y)=>{const v=G.wp(X,0,Y);return[v.x,v.z]},b=(a,c)=>daftar({p:[a,c],r:.04,y0:3.2,y1:4.4,i:HD.i});b(p(0,2.7),p(5,2.7));b(p(.02,2.6),p(.02,3.7));b(p(4.98,2.6),p(4.98,3.7))}}
// titik kosong terdekat dari tujuan
function kosong(x,z,r){const OR=(G.LL.OR||[]).filter(o=>!o.r&&Math.hypot(o.x-x,o.z-z)<9);for(let R=0;R<14;R+=.4)for(let k=0,n=R?Math.ceil(R*8):1;k<n;k++){const a=k/n*6.2832,X=x+cos(a)*R,Z=z+sin(a)*R;if(!boleh(X,Z)||R<5&&OR.some(o=>Math.hypot(o.x-X,o.z-Z)<2.2))continue;const y=lantai(X,Z,.12);if(bebas(X,Z,y,r||.4))return[X,Z,y]}return null}
// rumah contoh terdekat (tipe 62 dan 45) dan posisi pejalan terhadapnya
const diContoh=(x,z)=>{let r=null;for(const h of G.rumahContoh()){const q=h.masuk(x,z,P.y);q.h=h;if(!r||q.pintu<r.pintu)r=q}return r};

/* ---------- pejalan ---------- */
const P={x:0,z:0,y:0,ym:0,yaw:0,pit:0,v:0,ph:0,inn:0,pintu:0,vx:0,vz:0},IN={x:0,y:0,lari:false,putar:0},TB={};let on=false,jalanJauh=0,nabrak=0;
const MATA=1.62;
function langkah(dt){ // satu langkah gerak
 const kb=(a,b)=>(TB[a]||TB[b]?1:0);let mx=IN.x+kb('KeyD')-kb('KeyA'),my=-IN.y+kb('KeyW','ArrowUp')-kb('KeyS','ArrowDown');const pt=kb('ArrowRight','KeyE')-kb('ArrowLeft','KeyQ');P.yaw-=pt*dt*1.9;
 const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const lari=IN.lari||TB.ShiftLeft||TB.ShiftRight,hd=diContoh(P.x,P.z),vm=hd.dalam?1.9:lari?5.6:2.9;
 // yaw 0 menghadap +z; kanan pejalan = (-cos yaw, sin yaw)
 const fx=sin(P.yaw),fz=cos(P.yaw),tx=(fx*my-fz*mx)*vm,tz=(fz*my+fx*mx)*vm,e=1-Math.exp(-dt*(l>.05?9:12));P.vx+=(tx-P.vx)*e;P.vz+=(tz-P.vz)*e;
 let sisa=Math.hypot(P.vx,P.vz)*dt;const n=Math.max(1,Math.ceil(sisa/.12)),x0=P.x,z0=P.z,r=hd.dalam||hd.teras?.2:.3;
 for(let i=0;i<n;i++){const q=[P.x+P.vx*dt/n,P.z+P.vz*dt/n];dorong(q,P.y,r);if(!boleh(q[0],q[1])||!bebas(q[0],q[1],P.y,r*.6)){nabrak=kena&&kena.batas?1:0;break}P.x=q[0];P.z=q[1];const g=lantai(P.x,P.z,P.y);P.y=g>P.y?g:Math.max(g,P.y-dt/n*5)}
 if(kena&&kena.batas&&l>.3)nabrak=1;const d=Math.hypot(P.x-x0,P.z-z0);jalanJauh+=d;P.v=d/Math.max(dt,.001);P.ph+=d*2.3;P.ym+=(P.y-P.ym)*(1-Math.exp(-dt*14))}
function kamera(dt,pos,look,S){langkah(dt);const h=diContoh(P.x,P.z),bob=reduce?0:sin(P.ph*2)*.018*Math.min(1,P.v/2.5);
 pos.set(P.x,P.ym+MATA+bob,P.z);const c=cos(P.pit);look.set(sin(P.yaw)*c,sin(P.pit),cos(P.yaw)*c).multiplyScalar(10).add(pos);
 const e=1-Math.exp(-dt*4),dp=h.pintu<5||h.dalam;P.pintu+=((dp?1:0)-P.pintu)*e;P.inn+=((h.dalam?1:0)-P.inn)*e;const[W,H]=G.ukuran();
 Object.assign(S,{b:1,road:1,pick:0,ox:0,oy:0,orbit:0,near:.06,door:P.pintu,inn:P.inn<.01?0:P.inn,t:.5,azo:-62,fov:lerp(W/H<.8?76:64,W/H<.8?84:72,P.inn)})}

/* ---------- kavling yang sedang dilihat ---------- */
function lihatKav(){const fx=sin(P.yaw),fz=cos(P.yaw),L=D.kav.filter(d=>Math.hypot(d.o[0]-P.x,d.o[1]-P.z)<34);for(let s=.4;s<20;s+=.5){const x=P.x+fx*s,z=P.z+fz*s;for(const d of L){const X=x-d.o[0],Z=z-d.o[1],c=cos(d.a),q=sin(d.a);if(d._p&&G.inPoly(d._p,X*c+Z*q,-X*q+Z*c))return d}}return null}
function bloknya(){let b=null,m=1e9;for(const d of D.kav){const r=Math.hypot(d.o[0]-P.x,d.o[1]-P.z);if(r<m){m=r;b=d.b}}return m<16?b:null}

/* ---------- tujuan ---------- */
const g=(u,v)=>{const p=G.gw(u,0,v);return[p.x,p.z]};
const TJ={gate:['Gerbang',()=>[g(.3,-15),g(-.4,9)]],kincir:['Kincir dan kolam',()=>[g(-9.9,12.3),g(-15.6,7.4)]],mushola:['Mushola',()=>[g(-17.5,19.6),g(-26,11)]],parkir:['Parkir bersama',()=>[[15.5,20.5],[24.4,11.4]]],bermain:['Taman bermain',()=>[[74.5,-22.5],[82.8,-20.2]]],contoh45:['Rumah contoh 45',()=>{const w=G.rumahContoh().find(h=>h.tipe===45).wp,a=w(1.6,0,-3),b=w(1,0,5);return[[a.x,a.z],[b.x,b.z]]}],contoh:['Rumah contoh 62',()=>{const a=G.wp(2.3,0,-3.4),b=G.wp(2.1,0,5);return[[a.x,a.z],[b.x,b.z]]}]};if(!G.contoh45)delete TJ.contoh45;
const TEMPAT=[['Gerbang',3.7,67,10],['Kincir dan kolam',19.5,50.5,14],['Mushola',...g(-26,11),13],['Parkir bersama',20,16,8],['Taman bermain',82.6,-20.4,9]];
function taruh(a,b){siapkan();const q=kosong(a[0],a[1])||kosong(...g(.3,-8));P.x=q[0];P.z=q[1];P.y=P.ym=q[2];P.vx=P.vz=0;P.pit=0;if(b)P.yaw=Math.atan2(b[0]-P.x,b[1]-P.z);P.inn=0}
const depanKav=d=>{const c=cos(d.a),s=sin(d.a),u=(d.w[0]+d.w[1])/2,f=(v)=>[d.o[0]+u*c-v*s,d.o[1]+u*s+v*c];return[f(-3.6),f(5)]};

/* ---------- rumah contoh ----------
 Aturan: semua rumah di kompleks dilihat dari luar. Yang berisi ruangan hanya rumah contoh (tipe 45 dan 62);
 dari rumah tipe 45 atau 62 mana pun, tombol di kartu membawa pengunjung ke dalam rumah contoh tipenya, lalu bisa kembali. */
const DALAM={45:[[1.25,5.15],[1.75,7.6]],62:[[2,4.4],[1.5,7.4]]},contoh=t=>DALAM[t]&&G.rumahContoh().find(h=>h.tipe===t),contohDi=d=>G.rumahContoh().find(h=>h.d===d);
let asal=null,petunjuk=null; // kavling asal sebelum masuk rumah contoh
function taruhDalam(h){siapkan();const[a,b]=DALAM[h.tipe],p=h.wp(a[0],0,a[1]),q=h.wp(b[0],0,b[1]);P.x=p.x;P.z=p.z;P.y=P.ym=lantai(p.x,p.z,.3);P.vx=P.vz=0;P.pit=-.06;P.yaw=Math.atan2(q.x-p.x,q.z-p.z);P.inn=P.pintu=1}

/* ---------- tampilan ---------- */
const CT={39:'#25a81d',45:'#0f7fe8',52:'#ef4e8f',62:'#7a55f0'},$=s=>document.getElementById(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.head.insertAdjacentHTML('beforeend',`<style>
#ks{position:fixed;inset:0;z-index:40;display:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab;overflow:hidden}#ks.on{display:block}#ks:active{cursor:grabbing}#ks button{touch-action:manipulation;cursor:pointer}
#ksM{position:absolute;left:14px;top:14px;width:148px;height:148px;padding:0;border:3px solid #fff;border-radius:16px;overflow:hidden;background:#dfe6da}#ksM canvas{display:block;width:100%;height:100%}
#ksW{position:absolute;left:176px;top:14px;background:#fff;border-radius:12px;padding:12px 16px;font:700 21px/1.05 "League Spartan",sans-serif;max-width:calc(100vw - 300px)}
#ksX{position:absolute;right:14px;top:14px}
#ksK{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);width:min(470px,calc(100vw - 24px));background:#fff;border-radius:16px;padding:12px 12px 12px 16px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;border-left:7px solid var(--c,#b9c8ba);cursor:default}
#ksK b{font:700 21px/1.1 "League Spartan",sans-serif}#ksK small{font-size:14.5px;line-height:1.4;color:var(--mute);display:block}#ksK[hidden]{display:none}#ksK .btn{min-height:44px;padding:0 14px;font-size:15px;white-space:nowrap}#ksK .dua{grid-column:1/-1;display:flex;gap:8px;margin-top:8px}#ksK .dua .btn{flex:1 1 auto;justify-content:center}
#ksJ,#ksL{display:none}
#ks.sth #ksJ{display:block;position:absolute;left:22px;bottom:calc(166px + env(safe-area-inset-bottom,0px));width:112px;height:112px;border-radius:50%;background:rgba(13,53,32,.34);border:2px solid rgba(255,255,255,.75);pointer-events:none}#ksJ i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:#fff}
#ks.sth #ksL{display:grid;place-items:center;position:absolute;right:22px;bottom:calc(182px + env(safe-area-inset-bottom,0px));width:76px;height:76px;border-radius:50%;border:2px solid rgba(255,255,255,.75);background:rgba(13,53,32,.42);color:#fff;font-weight:700;font-size:15px}#ks.sth #ksL[aria-pressed=true]{background:var(--lime);color:#12301a;border-color:var(--lime)}
#ksH{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:max-content;max-width:min(430px,calc(100vw - 40px));background:rgba(13,53,32,.9);color:#fff;border-radius:16px;padding:16px 20px;font-size:16.5px;line-height:1.5;text-align:center;pointer-events:none;transition:opacity .4s}#ksH.off{opacity:0}#ksH b{color:var(--lime)}
#ksP{position:absolute;inset:0;display:grid;place-items:center;background:rgba(9,26,17,.62);padding:14px;cursor:default}#ksP[hidden]{display:none}#ksP>div{background:#fff;border-radius:18px;padding:16px;display:grid;gap:12px;width:min(760px,100%);max-height:100%;overflow:auto;touch-action:pan-y}#ksP .h{display:flex;justify-content:space-between;align-items:center;gap:12px}#ksP h2{font-size:26px}#ksP canvas{width:100%;display:block;border-radius:12px;background:#dfe6da;cursor:pointer}
#ksT{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#ksT button{min-height:46px;border:0;border-radius:10px;background:#eaf3e0;color:var(--deep);font-weight:700;font-size:15px;padding:4px 8px}#ksT button:hover{background:#d9ecc2}
html.kel #sn{top:74px;right:14px;bottom:auto}
@media(max-width:820px),(max-height:500px){#ksM{left:10px;top:10px;width:112px;height:112px}#ksW{left:130px;top:10px;font-size:17px;padding:10px 12px;max-width:calc(100vw - 236px)}#ksX{right:10px;top:10px;min-height:42px;padding:0 15px}#ksK{bottom:calc(12px + env(safe-area-inset-bottom,0px))}html.kel #sn{top:72px;right:10px;bottom:auto}html.kel #snl{top:52px;bottom:auto}#ksT{grid-template-columns:1fr 1fr}}
@media(max-height:500px){#ksK{width:min(400px,calc(100vw - 330px))}#ks.sth #ksJ{bottom:22px}#ks.sth #ksL{bottom:34px}#ksP>div{grid-template-columns:1.5fr 1fr}#ksP .h{grid-column:1/-1}#ksT{grid-template-columns:1fr 1fr;align-content:start}}
@media(max-width:380px){#ksK .dua .btn{padding:0 10px;font-size:14px}}@media(max-width:345px){#ksK .dua .btn{padding:0 6px;font-size:13px}}
html.ksp #sn{visibility:hidden}
.nogl .ksb{display:none!important}
@media(max-width:820px),(max-height:500px){html:not(.nogl) #awal .kvb{display:none}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="ks" role="dialog" aria-modal="true" aria-label="Keliling sendiri di Freshea Green Garden"><button type="button" id="ksM" aria-label="Buka peta dan pindah tempat"><canvas width="296" height="296"></canvas></button><div id="ksW" aria-live="polite"></div><button class="btn" type="button" id="ksX">Tutup</button>
<div id="ksJ" aria-hidden="true"><i></i></div><button type="button" id="ksL" aria-pressed="false">Lari</button><div id="ksH" role="status"></div><div id="ksK" hidden></div>
<div id="ksP" hidden><div><div class="h"><h2>Mau ke mana?</h2><button class="btn b2" type="button" id="ksQ">Kembali</button></div><canvas id="ksB" aria-label="Peta kompleks. Ketuk untuk pindah ke titik itu."></canvas><div id="ksT"></div></div></div></div>`);
const el=$('ks'),mk=$('ksM').firstChild,kecil=mk.getContext('2d'),besar=$('ksB');$('ksT').innerHTML=Object.keys(TJ).map(k=>`<button type="button" data-k="${k}">${TJ[k][0]}</button>`).join('');

/* peta */
let DS=null;const KP=4,BB=[1e9,1e9,-1e9,-1e9];
function dasar(){if(DS)return;const k=[];D.kav.forEach(d=>{const c=cos(d.a),s=sin(d.a),q=[];for(let i=0;i<d.p.length;i+=2)q.push([d.o[0]+d.p[i]*c-d.p[i+1]*s,d.o[1]+d.p[i]*s+d.p[i+1]*c]);k.push([d,q])});
 for(const p of[...site,g(U0,UJ),g(U1,UJ)]){BB[0]=Math.min(BB[0],p[0]-3);BB[1]=Math.min(BB[1],p[1]-3);BB[2]=Math.max(BB[2],p[0]+3);BB[3]=Math.max(BB[3],p[1]+3)}
 const c=DS=document.createElement('canvas');c.width=(BB[2]-BB[0])*KP;c.height=(BB[3]-BB[1])*KP;const x=c.getContext('2d'),pl=(q,f,s)=>{x.beginPath();q.forEach((p,i)=>x[i?'lineTo':'moveTo']((p[0]-BB[0])*KP,(p[1]-BB[1])*KP));x.closePath();x.fillStyle=f;x.fill();if(s){x.strokeStyle=s;x.lineWidth=1.2;x.stroke()}};
 x.fillStyle='#cfe0bd';x.fillRect(0,0,c.width,c.height);pl([g(-4.3,UJ-9),g(4.3,UJ-9),g(4.3,3),g(-4.3,3)],'#f4f3ee');pl(site,'#f4f3ee');D.zones.forEach(z=>{if(z.k!=='sarana')pl(G.pairs(z.p),z.k==='main'?'#b9cfa0':'#a5cd80')});
 pl([g(-31.4,-1.7),g(-4.6,-1.7),g(-4.6,17),g(-31.4,17)],'#a5cd80');pl([g(-20.5,3.7),g(-11.6,3.7),g(-11.6,16.9),g(-20.5,16.9)],'#79c0d6');pl([g(-31.4,4.6),g(-21.4,4.6),g(-21.4,16.9),g(-31.4,16.9)],'#94694a');
 k.forEach(([d,q])=>pl(q,d.s===0?CT[d.t]:'#dcd9d0','#fff'))}
function panah(x,X,Y,r){x.save();x.translate(X,Y);x.rotate(-P.yaw+Math.PI);x.fillStyle='rgba(13,53,32,.2)';x.beginPath();x.moveTo(0,0);x.arc(0,0,r*3.4,-Math.PI/2-.55,-Math.PI/2+.55);x.fill();x.beginPath();x.moveTo(0,-r*1.35);x.lineTo(r,r);x.lineTo(0,r*.5);x.lineTo(-r,r);x.closePath();x.lineWidth=r*.55;x.strokeStyle='#fff';x.lineJoin='round';x.stroke();x.fillStyle='#0d3520';x.fill();x.restore()}
function petaKecil(){const w=mk.width,k=w/76,s=k/KP;kecil.setTransform(1,0,0,1,0,0);kecil.fillStyle='#cfe0bd';kecil.fillRect(0,0,w,w);kecil.drawImage(DS,w/2-(P.x-BB[0])*k,w/2-(P.z-BB[1])*k,DS.width*s,DS.height*s);panah(kecil,w/2,w/2,w/21)}
function petaBesar(){const w=besar.clientWidth||600,r=Math.min(2,devicePixelRatio||1),k=w/(BB[2]-BB[0]);besar.width=w*r;besar.height=(BB[3]-BB[1])*k*r;const x=besar.getContext('2d');x.scale(r,r);x.drawImage(DS,0,0,w,(BB[3]-BB[1])*k);const X=v=>(v-BB[0])*k,Y=v=>(v-BB[1])*k;
 const M={};D.kav.forEach(d=>{const c=G.kc(d),m=M[d.b]=M[d.b]||[0,0,0];m[0]+=c[0];m[1]+=c[1];m[2]++});const f=cl(w/46,9.5,14);x.font=`700 ${f}px "Plus Jakarta Sans",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const pk=[];Object.entries(M).sort((a,b)=>b[1][2]-a[1][2]).forEach(([b,m])=>{const u=X(m[0]/m[2]),h=x.measureText(b).width/2+7;let v=Y(m[1]/m[2]);for(let n=0;n<6&&pk.some(q=>Math.abs(q[0]-u)<q[2]+h&&Math.abs(q[1]-v)<f+3);n++)v+=f*.8;pk.push([u,v,h]);x.lineWidth=4;x.strokeStyle='rgba(255,255,255,.92)';x.strokeText(b,u,v);x.fillStyle='#12301a';x.fillText(b,u,v)});panah(x,X(P.x),Y(P.z),cl(w/70,6,9))}
const bukaPeta=v=>{$('ksP').hidden=!v;document.documentElement.classList.toggle('ksp',v);lepas();if(v){petaBesar();$('ksQ').focus()}else $('ksM').focus()};

/* kartu dan keterangan */
let kKav,kKey,tT=0,pesanT=0;const jt=n=>n>=1000?'Rp'+(n/1000).toLocaleString('id-ID',{maximumFractionDigits:2})+' miliar':'Rp'+n.toLocaleString('id-ID',{maximumFractionDigits:1})+' juta';
function kabar(t,ms){const h=$('ksH');h.innerHTML=t;h.classList.remove('off');pesanT=performance.now()+(ms||3500)}
function kartu(d,h,dlm){const k=h?'c'+h.tipe+(dlm?1:0)+(asal?asal.b+asal.n:''):d||null;if(k===kKey)return;kKey=k;kKav=h?null:d;const e=$('ksK');if(!k){e.hidden=true;return}e.hidden=false;
 if(h){e.style.setProperty('--c',CT[h.tipe]);e.innerHTML=`<div><b>Rumah contoh tipe ${h.tipe}</b><small>${dlm?'Semua kamar di lantai dasar dan atas bisa dimasuki.':'Pintunya terbuka, masuk saja.'}</small></div>`+(asal?`<div class="dua"><button class="btn b2" type="button" id="ksB2">Kembali ke ${esc(asal.id||asal.b+' '+asal.n)}</button></div>`:'');return}
 const a=d.s===0,c=contoh(d.t);e.style.setProperty('--c',a?CT[d.t]:'#b9c8ba');
 e.innerHTML=`<div><b>${esc(d.id||d.b+' '+d.n)}</b><small>Tipe ${d.t}, tanah ${d.lt} m²${a?'<br>Tersedia, estimasi '+jt(d.h$):'<br>'+(d.s===1?'Dalam proses pemesanan':'Sudah terjual')}</small></div>`+(c?'<div class="dua"><button class="btn'+(a?' b2':'')+'" type="button" id="ksC">Masuk rumah contoh</button>':'')+(a?'<button class="btn" type="button" id="ksD">Lihat detail</button>':'')+(c?'</div>':'')}
function info(now){if(now-tT<180)return;tT=now;if(info.awal&&jalanJauh<1.5&&now<info.awal)pesanT=now+900;if(pesanT&&now>pesanT){info.awal=0;pesanT=0;$('ksH').classList.add('off');if(petunjuk){petunjuk=null;kabar('Rumah ini dilihat dari luar.<br>Mau lihat isinya? Tekan <b>Masuk rumah contoh</b>.',5200)}}
 const h=diContoh(P.x,P.z),kv=h.dalam?h.h.d:lihatKav();let t;if(h.dalam)t=`Tipe ${h.h.tipe}, lantai ${P.y>2.6?'atas':'dasar'}`;else{const q=TEMPAT.map(e=>[e[0],Math.hypot(e[1]-P.x,e[2]-P.z)-e[3]]).filter(e=>e[1]<0).sort((a,b)=>a[1]-b[1])[0],b=bloknya();t=q?q[0]:kv?'Blok '+kv.b:b?'Blok '+b:'Jalan masuk'}
 if($('ksW').textContent!==t)$('ksW').textContent=t;{const r=h.dalam?asal&&h.h:kv&&contohDi(kv);kartu(h.dalam?null:kv,r||null,h.dalam)}petaKecil();
 if(nabrak){nabrak=0;if(!pesanT)kabar('Ini batas proyek',1600)}
 if(info.c!==h.h.tipe&&!h.dalam&&h.depan<4.5){info.c=h.h.tipe;kabar('Ini rumah contoh tipe '+h.h.tipe+'. <b>Pintunya terbuka, masuk saja.</b>',4200)}}

/* ---------- kendali ---------- */
const lepas=()=>{for(const k in TB)TB[k]=0;IN.x=IN.y=0;$('ksJ').firstChild.style.transform='';if(document.pointerLockElement)document.exitPointerLock()};
const toleh=(dx,dy,k)=>{P.yaw-=dx*k;P.pit=cl(P.pit-dy*k,-1.25,1.25)};
const sentuhan=()=>{if(!el.classList.contains('sth')){el.classList.add('sth')}};if(matchMedia('(pointer:coarse)').matches)sentuhan();
{let a=null,b=null,geser=0;const R=46,J=$('ksJ'),bukan=e=>e.target.closest('button,#ksK,#ksP');
 el.addEventListener('pointerdown',e=>{if(bukan(e))return;if(e.pointerType==='touch')sentuhan();try{el.setPointerCapture(e.pointerId)}catch(_){}
  if(e.pointerType==='touch'&&!a&&e.clientX<innerWidth*.46){const r=J.getBoundingClientRect(),X=r.left+r.width/2,Y=r.top+r.height/2,d=Math.hypot(e.clientX-X,e.clientY-Y)<74;a={id:e.pointerId,x:d?X:e.clientX,y:d?Y:e.clientY};if(!d)J.style.translate=`${e.clientX-X}px ${e.clientY-Y}px`;gerak(e)}
  else if(!b){b={id:e.pointerId,x:e.clientX,y:e.clientY};geser=0}});
 const gerak=e=>{let x=(e.clientX-a.x)/R,y=(e.clientY-a.y)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}IN.x=Math.abs(x)<.12?0:x;IN.y=Math.abs(y)<.12?0:y;J.firstChild.style.transform=`translate(${x*R}px,${y*R}px)`};
 el.addEventListener('pointermove',e=>{if(a&&e.pointerId===a.id)gerak(e);else if(document.pointerLockElement===el)toleh(cl(e.movementX,-150,150),cl(e.movementY,-150,150),.0022);else if(b&&e.pointerId===b.id){const dx=e.clientX-b.x,dy=e.clientY-b.y;geser+=Math.abs(dx)+Math.abs(dy);b.x=e.clientX;b.y=e.clientY;e.pointerType==='touch'?toleh(dx,dy,.0056):toleh(-dx,-dy,.0042)}});
 // sentuhan: geser ke kanan = menoleh ke kanan seperti game. mouse: menarik pemandangan
 const up=e=>{if(a&&e.pointerId===a.id){a=null;IN.x=IN.y=0;J.firstChild.style.transform='';J.style.translate=''}if(b&&e.pointerId===b.id){b=null;if(e.type==='pointerup'&&e.pointerType==='mouse'&&geser<5&&!document.pointerLockElement&&el.requestPointerLock){try{const p=el.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(_){}}}};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault())}
$('ksL').onclick=()=>{IN.lari=!IN.lari;$('ksL').setAttribute('aria-pressed',IN.lari)};
$('ksM').onclick=()=>bukaPeta(true);$('ksQ').onclick=()=>bukaPeta(false);$('ksX').onclick=()=>tutup();
el.addEventListener('click',e=>{if(e.target.closest('#ksD')&&kKav)tutup(kKav);else if(e.target.closest('#ksC')&&kKav)masukContoh(kKav);else if(e.target.closest('#ksB2')&&asal){const d=asal;asal=null;pindah(...depanKav(d))}});
const masukContoh=d=>{const h=contoh(d.t);if(!h)return;asal=d;petunjuk=null;info.c=h.tipe;pindah(h)};
const pindah=(a,b)=>{lepas();petunjuk=null;const f=$('fd');f.classList.add('on');setTimeout(()=>{a.tipe?taruhDalam(a):taruh(a,b);G.dirty();kKav=kKey=undefined;setTimeout(()=>f.classList.remove('on'),90)},reduce?0:200)};
$('ksT').onclick=e=>{const b=e.target.closest('button');if(!b)return;bukaPeta(false);asal=null;pindah(...TJ[b.dataset.k][1]())};
besar.onclick=e=>{const r=besar.getBoundingClientRect(),k=(BB[2]-BB[0])/r.width,x=BB[0]+(e.clientX-r.left)*k,z=BB[1]+(e.clientY-r.top)*k;const kv=D.kav.find(d=>{const X=x-d.o[0],Z=z-d.o[1],c=cos(d.a),s=sin(d.a);return d._p&&G.inPoly(d._p,X*c+Z*s,-X*s+Z*c)});asal=null;if(kv){bukaPeta(false);pindah(...depanKav(kv));return}const q=kosong(x,z);if(!q){kabar('Titik itu di luar proyek',1800);bukaPeta(false);return}
 let d=null,m=1e9;for(const v of D.kav){const f=depanKav(v),h=Math.hypot(f[0][0]-q[0],f[0][1]-q[1]);if(h<m){m=h;d=f}}bukaPeta(false);pindah([q[0],q[1]],m<12?d[1]:null)};
addEventListener('keydown',e=>{if(!on||e.ctrlKey||e.metaKey||e.altKey)return;const pt=!$('ksP').hidden;if(e.key==='Escape'){e.preventDefault();pt?bukaPeta(false):tutup();return}
 if(e.key==='Tab'){const f=[...el.querySelectorAll('button')].filter(b=>b.offsetParent&&(!pt||b.closest('#ksP'))),i=f.indexOf(document.activeElement);e.preventDefault();f.length&&f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();return}
 if(pt)return;if(e.code==='KeyM'){bukaPeta(true);return}if(/^(Key[WASDQE]|Arrow|Shift)/.test(e.code)){TB[e.code]=1;if(e.code[0]==='A')e.preventDefault()}});
addEventListener('keyup',e=>{TB[e.code]=0});addEventListener('blur',lepas);addEventListener('resize',()=>{if(on&&!$('ksP').hidden)petaBesar()});

/* ---------- masuk dan keluar ---------- */
function mulai(ke){if(on||!G.ready||!window.FGGHalaman)return;siapkan();dasar();const f=$('fd');f.classList.add('on');setTimeout(()=>{on=true;window.FGGHalaman.masuk();const t=typeof ke==='object'&&ke?depanKav(ke):TJ[ke||'gate'][1]();taruh(...t);jalanJauh=0;info.c=0;info.awal=performance.now()+20000;kKav=kKey=undefined;asal=null;petunjuk=typeof ke==='object'&&ke&&contoh(ke.t)&&!contohDi(ke)?ke:null;$('ksK').hidden=true;el.classList.add('on');document.documentElement.classList.add('kel');
  G.setJalan((dt,p,l,S)=>{if($('ksP').hidden)kamera(dt,p,l,S);else kamera(0,p,l,S);info(performance.now())});
  kabar(el.classList.contains('sth')?'<b>Ibu jari kiri</b> untuk jalan.<br><b>Geser di kanan</b> untuk melihat sekeliling.':'<b>W A S D</b> atau <b>panah</b> untuk jalan, <b>Shift</b> untuk lari.<br><b>Geser mouse</b> untuk melihat sekeliling.',5200);$('ksX').focus({preventScroll:true});setTimeout(()=>f.classList.remove('on'),120)},reduce?0:230)}
function tutup(d){if(!on)return;const f=$('fd');f.classList.add('on');lepas();setTimeout(()=>{on=false;$('ksP').hidden=true;G.setJalan(null);el.classList.remove('on');document.documentElement.classList.remove('kel','ksp');window.FGGHalaman.keluar(d||null);setTimeout(()=>f.classList.remove('on'),140)},reduce?0:220)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-jalan]');if(!b)return;e.preventDefault();const k=b.dataset.jalan;mulai(TJ[k]?k:D.kav.find(d=>d.b+' '+d.n===k))});
window.FGGJalan={mulai,tutup,uji:{P,IN,TB,langkah,siapkan,taruh,taruhDalam,lantai,bebas,boleh,kosong,diContoh,depanKav,contoh,TJ,K,aktif:()=>on}};
})();
