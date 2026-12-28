// Bedah rumah: rumah yang bisa dibuka lapis demi lapis, dari genteng sampai pondasi. Berkas ini berisi panggungnya dan rumah tipe 45 Chrysanthemum.
// Ukuran dan letak mengikuti gambar kerja, tampilan fasad mengikuti foto rumah jadi. Isi teks tiap lapisan ada di LAP.
// Tipe lain didaftarkan lewat FGGBedah.daftar(tipe, {...}), lihat bedah62.js.
(function(){
const G3=window.FGG3D;if(!G3||!G3.alat)return;
const A=G3.alat,{T,Geo,patch,hadap,lerp,clamp,smooth}=A,$=s=>document.getElementById(s),PI=Math.PI;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- isi tiap lapisan. k: sudut kamera [arah, tinggi, jarak, titik tengah y, titik tengah z] ---------- */
let LAP=[
 {n:'Rumah jadi',s:[['Tipe','45, dua lantai'],['Blok','Chrysanthemum, Fasad 2'],['Tinggi ruang','2,8 m di bawah, 3 m di atas']],t:'Geser untuk membuka rumah ini lapis demi lapis, dari genteng sampai pondasinya.',k:[.5,1.2,16.6,3.6,4.3]},
 {n:'Genteng',s:[['Penutup atap','Genteng'],['Puncak dan tepi','Ditutup nok']],t:'Lapisan paling luar yang menahan panas dan hujan. Atap utamanya miring ke depan dan ke belakang, jadi air hujan tidak jatuh ke rumah sebelah.',k:[.78,.84,14,6.1,5]},
 {n:'Rangka atap',s:[['Kuda-kuda','Baja ringan profil C, jarak 1\u00a0m'],['Reng','Baja ringan']],t:'Kuda-kuda memikul genteng dan meneruskan bebannya ke balok keliling. Reng tempat genteng dipasang. Semuanya baja, jadi tidak dimakan rayap.',k:[.86,.98,13,6,5]},
 {n:'Plafon',s:[['Papan','Gypsum 9 mm'],['Area lembap','GRC 9 mm di teras, balkon, dan kamar mandi'],['Rangka','Hollow 4 x 4 dan 2 x 4 cm'],['Tepi','List gypsum 8 cm']],t:'Menutup rangka atap, pipa air bersih, dan jalur kabel. Rangka hollow dipasang tiap 60 cm, lalu papannya disekrup dari bawah.',k:[.8,.74,13,5.3,5.4]},
 {n:'Plester, aci, dan cat',s:[['Dinding','Plester, aci, lalu cat'],['Tebal jadi','13 cm'],['Fasad','Batu alam dan panel ukir'],['Balkon','Pagar kaca']],t:'Bata diplester supaya rata, diaci sampai halus, baru dicat. Setelah lapisan ini, bata dan beton di dalamnya tidak terlihat lagi.',k:[.42,1.18,14.4,3.6,4]},
 {n:'Kusen, pintu, dan kaca',s:[['Kusen','Aluminium putih'],['Kaca','Tebal 5 mm'],['Pintu utama','82 x 210 cm'],['Pintu belakang','Geser, 80 x 220 cm']],t:'Kusen aluminium tidak dimakan rayap dan tidak memuai karena lembap, jadi daun jendela tetap mudah dibuka.',k:[.36,1.2,14,3.5,3.8]},
 {n:'Dinding bata ringan',s:[['Dinding','Bata ringan, tebal 10 cm'],['Atas pintu dan jendela','Balok lintel beton']],t:'Ukurannya seragam sehingga pasangannya rapi, dan bobotnya lebih ringan daripada bata merah. Dinding mengisi ruang di antara kolom dan balok.',k:[.7,1.05,15.4,3.7,4.7]},
 {n:'Lantai dan sanitasi',s:[['Lantai dan tangga','Homogenous tile 60 x 60 cm'],['Lantai kamar mandi','Keramik 30 x 30 cm'],['Dinding kamar mandi','Keramik 25 x 40 cm'],['Kamar mandi','Kloset duduk, shower, keran'],['Dapur','Meja beton 230 x 60 cm, sink 1 lubang']],t:'Dengan dinding terbuka, susunan ruangnya terlihat: ruang keluarga dan dapur di bawah, dua kamar tidur di atas, dan kamar mandi di tiap lantai.',k:[.85,.84,16.6,3.5,5]},
 {n:'Pipa dan listrik',s:[['Air bersih','Pipa PVC 1/2 sampai 1 inci','#2f8fe0'],['Air kotor kloset','Pipa PVC 4 inci','#d9692c'],['Air bekas','Pipa PVC 3 inci','#8f979b'],['Listrik','2.200 VA, kabel dalam pipa','#f2c230'],['Saklar dan stop kontak','1,2 m dari lantai']],t:'Pompa menaikkan air ke toren di atap belakang, lalu air turun ke tiap keran. Buangan kloset punya jalur sendiri ke septic tank di bawah carport.',k:[2.25,1.02,17.5,3.5,5]},
 {n:'Struktur beton',s:[['Kolom utama','15 x 30 dan 20 x 30 cm'],['Kolom praktis','13 x 13 cm'],['Balok lantai','15 x 25 cm'],['Lantai atas','Pelat beton dengan wiremesh']],t:'Ini tulang rumahnya. Pelat dan balok memikul lantai atas, kolom meneruskan beban ke bawah, dan sloof mengikat semua kolom di atas pondasi.',k:[.75,1.06,15.6,3.2,4.9]},
 {n:'Pondasi',s:[['Di bawah kolom','Cakar ayam beton, 8 titik'],['Di bawah dinding','Batu belah menerus'],['Kedalaman','1 m dari lantai rumah'],['Kolom pedestal','20 x 30 cm']],t:'Ada dua jenis. Cakar ayam menyebarkan beban kolom ke tanah, dan batu belah memikul dinding di sepanjang tepi rumah. Keduanya tertimbun setelah rumah jadi.',k:[.8,.86,13,-.3,4.9]}];
const N=LAP.length-1;

/* ---------- ukuran rumah (meter) dari gambar kerja: x melintang dari sisi pintu utama, z dari jalan ke belakang. Lantai dasar 0,00 = y .2 ---------- */
const w=.1,zB=2.15,zU=3,zD=2.97,zL=4.5,zK=8.85,zP=10,F0=.2,F1=3.4,CB=3,RB=6.4,RT=6.62,R=4-w,KOL=[]; // KOL: x0,x1,z0,z1, tinggi atas, 1 = berpondasi cakar ayam, tinggi bawah
for(const x of[0,3.85])for(const z of[zD,zL,zK-.3])KOL.push([x,x+.15,z,z+.3,CB,1,-.1]);
for(const z of[zL,zK-.2])KOL.push([1.85,2.15,z,z+.2,CB,1,-.1]);
{const kp=(y0,y1,L)=>{for(const[x,z]of L)KOL.push([x-.013,x+.113,z-.013,z+.113,y1,0,y0])};
 kp(.15,CB,[[0,5.4],[R,7.65],[2.95,7.65],[2.95,6.17],[0,zP-w],[R,zP-w]]);kp(.15,F0+1.58,[[R,6.17]]);
 kp(F1,RB,[[0,zU],[R,zU],[0,zK-w],[R,zK-w],[0,5.6],[R,7.65],[R,zL],[1.95,zK-w],[1.95,7.65],[1.95,6.2],[1.95,5.6],[2.95,6.2],[2.95,zL]])}
// garis rangka atap utama: bubungan melintang di z=zR, turun ke depan dan ke belakang
const zR=4.7,yR=8.32,mD=.8,mB=.335,ra=z=>z<zR?yR-(zR-z)*mD:yR-(z-zR)*mB;
let grup=null,sc,cam,sun,hemi,BG,M=[],lantaiBG,OX=-2,OZ=-5.4; // OX, OZ: titik tengah kavling digeser ke titik nol panggung
let bagian=[]; // {l lapisan, v arah urai, m mesh}

function bahan(l,kaca){const m=kaca?new T.MeshStandardMaterial({color:'#bcd9e2',transparent:true,opacity:.34,roughness:.06,metalness:.1,depthWrite:false,side:T.DoubleSide}):patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.8}));
 const u={value:1};if(!kaca){const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.uniforms.uPd=u;s.fragmentShader='uniform float uPd;\n'+s.fragmentShader.replace('void main() {','void main() {\n if(uPd<.995&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>uPd)discard;')};m.customProgramCacheKey=()=>'bedah'}
 m.userData={u,l,kaca,o:m.opacity};M.push(m);return m}
let MT={};
let LAIN=null; // diisi contoh45.js: geometri lapisan dipakai rumah contoh, tidak masuk ke panggung bedah
function buat(l,v,f,kaca,mulai){if(LAIN){LAIN(l,v,f);return}const G=new Geo();G.ringan=1;G.frame(OX,OZ,0);const K=kaca?new Geo():null;if(K)K.frame(OX,OZ,0);f(G,K);
 const pasang=(g,m,c)=>{if(!g.p.length)return;const q=g.mesh(m,c);q.customDepthMaterial=undefined;q.frustumCulled=true;grup.add(q);bagian.push({l,v,m:q,c,mulai})};
 pasang(G,MT[l]||(MT[l]=bahan(l)),true);if(K)pasang(K,MT['k'+l]||(MT['k'+l]=bahan(l,true)),false)}
// potong rentang [a,b] dengan daftar lubang
const potong=(a,b,L)=>{let r=[[a,b]];for(const[c,d]of L)r=r.flatMap(([p,q])=>d<=p||c>=q?[[p,q]]:[[p,c],[d,q]].filter(e=>e[1]-e[0]>.012));return r};

/* dinding: ax 'x' memanjang ke x di z=t0, 'z' memanjang ke z di x=t0. op lubang [a0,a1,y0,y1] */
const DB=['#c3c7c4','#b9bebb','#cbcfcb','#b3b8b5','#bfc3bf'];
const kotak=(G,ax,a,b,y0,y1,t0,t1,c,bt)=>ax==='x'?G.box(a,b,y0,y1,t0,t1,c,bt):G.box(t0,t1,y0,y1,a,b,c,bt);
function bata(G,ax,t0,a,b,y0,y1,op,sg,KL=KOL){let n=Math.round(t0*13+a*7);const h=.2,t1=t0+w;const kol=KL.filter(k=>k[4]>y0+.1&&k[6]<y1-.1&&(ax==='x'?k[2]<t1-.02&&k[3]>t0+.02:k[0]<t1-.02&&k[1]>t0+.02)).map(k=>ax==='x'?[k[0],k[1]]:[k[2],k[3]]);
 for(let r=0,y=y0;y<y1-.03;r++,y+=h){const Y=Math.min(y1,y+h),ym=(y+Y)/2,[sa,sb]=sg?sg(Y):[a,b];if(sb-sa<.05)break;const L=[...(sg?[]:kol),...(op||[]).filter(o=>ym>o[2]&&ym<o[3]).map(o=>[o[0],o[1]])];
  for(const[p,q]of potong(sa,sb,L)){G.bhn=32;kotak(G,ax,p,q,y,Y,t0+.007,t1-.007,'#7f8481');let x=a-(r%2?.3:0);while(x<q){const c=Math.max(p,x),d=Math.min(q,x+.592);if(d-c>.02)kotak(G,ax,c,d,y+.004,Y-.004,t0,t1,DB[(n*7+r*3)%5],true);x+=.6;n++}}}
 G.bhn=null}
function kulit(G,ax,t0,a,b,y0,y1,op,c,e=.014){const O=(op||[]).slice().sort((p,q)=>p[0]-q[0]),t1=t0+w+e;t0-=e;let x=a;const k=(p,q,u,v)=>{if(q-p>.004&&v-u>.004)kotak(G,ax,p,q,u,v,t0,t1,c||PU,true)};for(const o of O){k(x,o[0],y0,y1);k(o[0],o[1],y0,o[2]);k(o[0],o[1],o[3],y1);x=o[1]}k(x,b,y0,y1)}
const PU='#f7f5f0',PT='#ffffff',BT='#8e918d',BT2='#80837f',BJ='#c3c9cd';
const O={ // bukaan
 pu:[.51,1.41,F0,F0+2.14],jd:[3.04,3.6,F0+.38,F0+2.14],bl:[2.31,3.13,F0,F0+2.2],dj:[.25,1.45,F0+1.05,F0+1.65],wc:[3.12,3.82,F0-.03,F0+1.9],
 bk:[1.06,2.94,F1,F1+2.2],ja:[.15,.71,F1+1,F1+2.76],bv:[3.28,3.86,F1+2.1,F1+2.5],pa:[6.3,7.14,F1,F1+2.14],pt:[2.07,2.93,F1,F1+2.14],pm:[2.1,2.8,F1-.03,F1+1.9]};
const DD=[ // ax, t0, a, b, y0, y1, bukaan, arah urai, plester dari, plester sampai
 ['z',0,zD,zK,.15,CB,[],'kr',.02,F1],['z',R,zD,zK,.15,CB,[],'kn',.02,F1],['z',0,zK,zP,.15,CB,[],'kr',.02,3.2],['z',R,zK,zP,.15,CB,[],'kn',.02,3.2],['x',zP-w,w,R,.15,CB,[],'bk',.02,3.2],
 ['x',zK-w,w,R,.15,CB,[O.bl,O.dj],'bk',.02,F1],['x',zL,w,R,.15,CB,[O.pu,O.jd],'dp',.02,CB],
 ['z',2.95,6.17,7.75,.15,CB,[],'dl',F0,CB],['x',6.17,3.05,R,.15,F0+1.58,[],'dl',F0,F0+1.58],['x',7.65,3.05,R,.15,CB,[O.wc],'dl',F0,CB],
 ['z',0,zD,zK,F1,RB,[],'kr',F1,RT+.02],['z',R,zD,zK,F1,RB,[],'kn',F1,RT+.02],['x',zK-w,w,R,F1,RB,[O.ja,O.bv],'bk',F1,6.88],['x',zU,w,R,F1,RB,[O.bk],'dp',F1,RT+.02],
 ['z',1.95,5.7,zK-w,F1,RB,[O.pa],'dl',F1,RB],['x',5.6,w,2.95,F1,RB,[O.pt],'dl',F1,RB],['x',7.65,2.05,R,F1,RB,[O.pm],'dl',F1,RB],['z',2.95,zL+w,6.3,F1,RB,[],'dl',F1,RB],['x',zL,2.95,R,F1,RB,[],'dl',F1,RB]];
// arah urai: dinding, kusen, dan plester bergerak searah dengan jarak yang makin jauh
const AR={kr:[-1,0,0],kn:[1,0,0],bk:[0,0,1],dp:[0,0,-1],dl:[0,0,0]},arah=(k,j)=>AR[k].map(v=>v*j);
const GX0=.25,GX1=3.75,GY=6.47,GH=2.38,gs=GH/1.75; // segitiga depan
// 15 anak tangga setinggi 20 cm: 3 lurus, 3 kipas, 6 lurus, 3 kipas
const tangga=()=>{const S=[],r=(F1-F0)/16,p=(x,z)=>[x,z],x0=3.05,x1=R,z0=zL+w,z1=5.45,kt=(a,b,c,d)=>[p(a,c),p(b,c),p(b,d),p(a,d)];
 for(let i=0;i<3;i++)S.push(kt(2.3+i*.25,2.3+(i+1)*.25,z0,z1));
 S.push([p(x0,z1),p(x0,z0),p(x0+.49,z0)],[p(x0,z1),p(x0+.49,z0),p(x1,z0),p(x1,z0+.36)],[p(x0,z1),p(x1,z0+.36),p(x1,z1)]);
 for(let i=0;i<6;i++)S.push(kt(x0,x1,z1+i*.25,z1+(i+1)*.25));const q=z1+1.5,e=7.65;
 S.push([p(x0,q),p(x1,q),p(x1,q+.38)],[p(x0,q),p(x1,q+.38),p(x1,e),p(x0+.4,e)],[p(x0,q),p(x0+.4,e),p(x0,e)]);
 return S.map((P,i)=>({P,y:F0+r*(i+1)}))};
// prisma dari poligon [z,y] yang memanjang ke x, dan batang rangka di bidang itu
const prx=(G,P,x0,x1,c)=>{const n=P.length;let z=0,y=0;for(const p of P){z+=p[0]/n;y+=p[1]/n}const m=[(x0+x1)/2,y,z];for(const x of[x0,x1])hadap(G,P.map(p=>[x,p[1],p[0]]),m,c);for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];hadap(G,[[x0,a[1],a[0]],[x1,a[1],a[0]],[x1,b[1],b[0]],[x0,b[1],b[0]]],m,c)}},
 bt=(G,a,b,t,x,c,tx=.035)=>{const dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy)||1,u=-dy/l*t/2,v=dz/l*t/2;prx(G,[[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]],x,x+tx,c)};
const tepi=Y=>[Math.max(zD,zR-(yR-Y)/mD),Math.min(zK,zR+(yR-Y)/mB)]; // lebar dinding samping di ketinggian Y, mengikuti miring atap

// ubin lantai, keramik dinding 25 x 40, dan kloset duduk
const ubinLt=(G,x0,x1,z0,z1,y,u,c,mb)=>{G.bhn=33;G.box(x0,x1,y-.012,y+.002,z0,z1,'#8f918d');G.bhn=mb;let n=0;for(let x=x0;x<x1-.01;x+=u)for(let z=z0;z<z1-.01;z+=u){n++;G.box(x+.003,Math.min(x1,x+u)-.003,y,y+.01,z+.003,Math.min(z1,z+u)-.003,c[(n*5+Math.round(x*3))%c.length])}};
const keramik=(G,ax,t,a,b,y0,y1,s)=>{G.bhn=32;let r=0;for(let y=y0;y<y1-.01;y+=.25,r++)for(let x=a;x<b-.01;x+=.4){const q=s>0?[t+.014,t+.026]:[t-.026,t-.014];kotak(G,ax,x+.003,Math.min(b,x+.4)-.003,y+.003,Math.min(y1,y+.25)-.003,q[0],q[1],(r*3+Math.round(x*5))%4?'#eceeec':'#e2e5e4',true)}};
const kloset=(G,x,z,y,dx,dz)=>{const f=(a,b,c,d,e,g,q)=>{const X=[x+dx*a+dz*c,x+dx*b+dz*d],Z=[z+dz*a+dx*c,z+dz*b+dx*d];G.rbox(X[0],X[1],e,g,Z[0],Z[1],'#fbfbf8',q)};f(0,.17,-.19,.19,y+.02,y+.8,.03);f(.14,.62,-.17,.17,y+.02,y+.4,.07);f(.12,.64,-.185,.185,y+.4,y+.44,.02)};
// pipa atau kabel yang mengikuti titik-titik P, tebal t. lampu plafon, dan kotak saklar di muka dinding
const pp=(G,P,t,c)=>{G.bhn=32;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];G.box(Math.min(a[0],b[0])-t,Math.max(a[0],b[0])+t,Math.min(a[1],b[1])-t,Math.max(a[1],b[1])+t,Math.min(a[2],b[2])-t,Math.max(a[2],b[2])+t,c,true)}};
const lampu=(G,x,y,z,r=.085)=>{G.cyl(x,z,r,r,y-.05,y-.015,'#fff1c4',14);const q=[];for(let k=0;k<14;k++){const a=k/14*6.283;q.push([x+Math.cos(a)*r,y-.05,z+Math.sin(a)*r])}hadap(G,q,[x,y+4,z],'#fff1c4')};
const kotakS=(G,x,y,z,ax)=>ax==='z'?G.box(x-.03,x+.03,y-.05,y+.05,z-.05,z+.05,'#f4f4f0',true):G.box(x-.05,x+.05,y-.05,y+.05,z-.03,z+.03,'#f4f4f0',true);
// kusen aluminium di bidang z, q=[x0,x1,y0,y1], n daun, tg tinggi palang. daun pintu di dinding ax
const kusen=(G,g,q,z,n,tg,f1=F1)=>{const[a,b,c,d]=q,t=.05,al=PT;G.bhn=32;const f=(p,r,u,v,e=0)=>G.box(p,r,u,v,z-.05-e,z+.05+e,al,true);f(a,a+t,c,d);f(b-t,b,c,d);f(a,b,d-t,d);if(c>.3&&Math.abs(c-f1)>.1)f(a,b,c,c+t,.02);for(let i=1;i<n;i++){const x=lerp(a,b,i/n);f(x-t/2,x+t/2,c,d)}for(let i=0;i<n;i++){const p=lerp(a,b,i/n)+t*.9,r=lerp(a,b,(i+1)/n)-t*.9;if(tg)G.box(p,r,tg,tg+.05,z-.035,z+.035,al,true);if(g)g.box(p-.01,r+.01,c+.03,d-.03,z-.006,z+.006,'#ffffff',true)}},
  daunP=(G,ax,q,t,c,u)=>{const[a,b,y,Y]=q;G.bhn=32;const kk=(p,r,s,v,e,f,o)=>kotak(G,ax,p,r,s,v,t+e,t+f,o,true);kk(a,a+.045,y,Y,-.068,.068,PT);kk(b-.045,b,y,Y,-.068,.068,PT);kk(a,b,Y-.045,Y,-.068,.068,PT);if(LAIN)return;kk(a+.045,b-.045,y+.01,Y-.045,-.022,.022,c);if(u){for(let r=0;r<4;r++)for(let k=0;k<2;k++)for(const s of[-1,1]){const p=lerp(a+.1,b-.1,k*.53),e=lerp(a+.1,b-.1,k*.53+.47);kk(p,e,y+.12+r*.49,y+.5+r*.49,s>0?.022:-.03,s>0?.03:-.022,u)}G.bhn=36;kk(b-.13,b-.1,y+.92,y+1.16,-.07,.07,'#c9cccb')}else{G.bhn=36;kk(b-.14,b-.11,y+.95,y+1.08,-.06,.06,'#b9bfc1')}};
// plafon: papan di atas rangka hollow tiap 60 cm
const pl=(y,R)=>G=>{for(const[a,b,c,d,grc]of R){G.bhn=32;for(let x=a;x<b-.01;x+=1.2)for(let z=c;z<d-.01;z+=1.2)G.box(x+.003,Math.min(b,x+1.2)-.003,y,y+.012,z+.003,Math.min(d,z+1.2)-.003,grc?'#dcdfdd':'#efece4',true);G.bhn=36;for(let x=a+.1;x<b;x+=.6)G.box(x,x+.035,y+.05,y+.085,c,d,BJ,true);for(let z=c+.1;z<d;z+=.6)G.box(a,b,y+.013,y+.048,z,z+.035,BJ,true);G.bhn=32;if(!grc)for(const[p,q,r,s]of[[a,b,c,c+.05],[a,b,d-.05,d],[a,a+.05,c,d],[b-.05,b,c,d]])G.box(p,q,y-.05,y,r,s,'#ffffff',true)}};
// pondasi batu belah menerus: ax arah memanjang, c garis tepi, s sisi dalam, dari a ke b
function batuBelah(G){let n=11;const rn=()=>{n=(n*16807)%2147483647;return n/2147483647},BK=['#7f837f','#8d908b','#6f7370','#999b94','#83827a'],yb=-.6,yt=-.1;
  const jalur=(ax,c,s,a,b,dy=0)=>{const q=(u,v,y)=>ax==='x'?[u,y+dy,c+s*v]:[c+s*v,y+dy,u],sisi=(e,y)=>e>0?lerp(.47,.18,(y-yb)/(yt-yb)):.03,cc=q((a+b)/2,.12,-.4);G.bhn=33;
   for(const e of[-1,1])hadap(G,[q(a,sisi(e,yb),yb),q(b,sisi(e,yb),yb),q(b,sisi(e,yt),yt),q(a,sisi(e,yt),yt)],cc,'#a6a79f');hadap(G,[q(a,.03,yt),q(b,.03,yt),q(b,.18,yt),q(a,.18,yt)],q((a+b)/2,.1,-4),'#a6a79f');for(const u of[a,b])hadap(G,[q(u,.03,yb),q(u,.47,yb),q(u,.18,yt),q(u,.03,yt)],cc,'#a6a79f');
   G.bhn=11;{const A=q(a,-.02,0),B=q(b,.52,0);G.box(A[0],B[0],yb-.05+dy,yb+dy,A[2],B[2],'#c9ad7c')}
   G.bhn=32;for(const e of[-1,1])for(let r=0;r<3;r++){let u=a+rn()*.06;const y0=yb+.012+r*.163;while(u<b-.1){const l=Math.min(b-u,.13+rn()*.16),y1=y0+.12+rn()*.03,d=e*(.018+rn()*.022),j=()=>(rn()-.5)*.035,A=[[u+j()*.4,y0+.01+j()*.3],[u+l-.02+j()*.4,y0+j()*.3],[u+l-.02+j(),y1+j()*.5],[u+.01+j(),y1+j()*.5]],F=A.map(([x,y])=>q(x+(u+l/2-x)*.2,sisi(e,y)+d,y+(y0+.07-y)*.2)),B=A.map(([x,y])=>q(x,sisi(e,y),y)),cn=q(u+l/2,.12,(y0+y1)/2),cl=BK[rn()*5|0];hadap(G,F,cn,cl);for(let i=0;i<4;i++){const k=(i+1)%4;hadap(G,[B[i],B[k],F[k],F[i]],cn,cl)}u+=l}}};
 return jalur}
// lembar genteng di bidang P(u,v), nu baris dan nv kolom
const naik=(q,d)=>[q[0],q[1]+d,q[2]],genteng=(G,P,nu,nv)=>{for(let i=0;i<nu;i++)for(let k=0;k<nv;k++){const a=i/nu,b=(i+1)/nu,p=k/nv,q=(k+1)/nv,r=(p+q)/2,t=P((a+b)/2,r),bw=[t[0],t[1]-9,t[2]],c=(i+k)%3?'#3d434a':'#454c54';G.bhn=4;const A=P(a,p),B=P(a,r),C=P(a,q),D=P(b,p),E=P(b,r),F=P(b,q);hadap(G,[naik(A,.03),naik(B,.058),naik(E,.028),D],bw,c);hadap(G,[naik(B,.058),naik(C,.03),F,naik(E,.028)],bw,c);hadap(G,[naik(A,-.015),naik(C,-.015),naik(C,.03),naik(B,.058),naik(A,.03)],E,'#2f343a')}};

function bangun(){const o=[0,0,0],K=buat;
 // 10 pondasi: cakar ayam di bawah kolom utama, batu belah di bawah dinding keliling. tanah ikut terbuka di lapisan ini
 K(N,o,G=>{for(const k of KOL){if(!k[5])continue;const mx=(k[0]+k[1])/2,mz=(k[2]+k[3])/2,tp=mx<1?0:mx>3?1:2,x0=tp===0?0:tp===1?3.4:mx-.3,x1=x0+.6,z0=mz-.3,z1=mz+.3,[p0,p1,q0,q1]=tp===2?[mx-.15,mx+.15,mz-.1,mz+.1]:[tp?3.8:0,tp?4:.2,mz-.15,mz+.15];
   G.bhn=11;G.box(x0-.03,x1+.03,-.95,-.85,z0-.05,z1+.05,'#c9ad7c');G.bhn=33;G.box(x0-.03,x1+.03,-.85,-.8,z0-.05,z1+.05,'#a9aaa4');G.bhn=32;G.box(x0,x1,-.8,-.6,z0,z1,BT);
   {const P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],V=[[p0,q0],[p1,q0],[p1,q1],[p0,q1]];for(let i=0;i<4;i++){const j=(i+1)%4;hadap(G,[[P[i][0],-.6,P[i][1]],[P[j][0],-.6,P[j][1]],[V[j][0],-.5,V[j][1]],[V[i][0],-.5,V[i][1]]],[(p0+p1)/2,-1.6,mz],BT)}hadap(G,V.map(q=>[q[0],-.5,q[1]]),[mx,-3,mz],BT)}
   G.box(p0,p1,-.5,-.1,q0,q1,BT2);G.bhn=36;const X0=k[0]+.03,X1=k[1]-.03,Z0=k[2]+.03,Z1=k[3]-.03;for(const x of[X0,X1])for(const z of tp===2?[Z0,Z1]:[Z0,(Z0+Z1)/2,Z1])G.cyl(x,z,.009,.009,-.12,.62,'#8a5a40',6);if(tp===2)for(const z of[Z0,Z1])G.cyl(mx,z,.009,.009,-.12,.62,'#8a5a40',6);
   for(let y=0;y<.58;y+=.15){for(const z of[Z0,Z1])G.box(X0-.012,X1+.012,y,y+.01,z-.004,z+.004,'#7d523b');for(const x of[X0,X1])G.box(x-.004,x+.004,y,y+.01,Z0-.012,Z1+.012,'#7d523b')}}
  // batu belah: sisi luar tegak di batas kavling, sisi dalam miring dari 50 cm di bawah ke 20 cm di atas
  const jalur=batuBelah(G);
  for(const[c,s]of[[0,1],[4,-1]])for(const[a,b]of[[.02,2.76],[3.48,4.29],[5.01,8.34],[9.06,9.98]])jalur('z',c,s,a,b,b<3?-.16:0);jalur('x',zP,-1,.5,3.5);jalur('x',0,1,.5,3.5,-.16);
  G.bhn=11;G.box(-.75,4.75,-1.68,-1.5,-.65,10.65,'#8d6c49')});
 K('t',o,G=>{const a0=1.82,a1=3.24,c0=1.18,c1=2.6,LB=[[-.7,a0,-.6,10.6],[a1,4.7,-.6,10.6],[a0,a1,-.6,c0],[a0,a1,c1,10.6]]; // tanah dengan lubang septic tank
  for(const[a,b,c,d]of LB){G.bhn=11;G.box(a,b,-1.5,-.03,c,d,'#8f6e4b');G.bhn=6;G.box(a,b,-.03,0,c,d,'#7fb04e');G.bhn=33;G.box(Math.max(0,a),Math.min(4,b),0,.03,Math.max(0,c),Math.min(zP,d),'#b9b7ae')}});
 // 9 struktur
 K(9,o,G=>{G.bhn=32;const bx=(a,b,c,d,e,f,q)=>G.box(a,b,c,d,e,f,q||BT,true),b=.2,s=.15,lubang=[2.95,4,zL+s,7.63];
  for(const k of KOL)bx(k[0],k[1],k[6],k[4],k[2],k[3],BT2);
  // sloof
  {const y0=-.1,y1=.15;bx(0,s,y0,y1,zD,zL);bx(4-s,4,y0,y1,zD,zL);bx(0,b,y0,y1,zL,zP);bx(4-b,4,y0,y1,zL,zP);bx(0,b,-.25,0,0,zD);bx(4-b,4,-.25,0,0,zD);bx(b,4-b,-.25,0,0,b);for(const z of[zL,5.35,zK-b,zP-b])bx(b,4-b,y0,y1,z,z+b);for(const z of[6.15,7.63])bx(3.05,4-b,y0,y1,z,z+s);bx(2.92,3.07,y0,y1,zL+b,zK-b);bx(1.9,2.1,y0,y1,zL+b,zK-b);bx(b,4-b,.06,.148,zL+b,zK-b,'#b4b5b0')}
  // balok dan pelat lantai atas, berlubang di atas tangga
  {const y0=CB,y1=3.25,x1=lubang[0]-.02;bx(0,s,y0,y1,zD,zK);bx(4-s,4,y0,y1,zD,zK);for(const z of[zD,zL,zK-s])bx(s,4-s,y0,y1,z,z+s);bx(s,x1,y0,y1,5.38,5.53);bx(s,4-s,y0,y1,7.63,7.78);bx(1.925,2.075,y0,y1,zD+s,zK-s);bx(2.925,3.075,y0,y1,zL+s,7.63);
   for(const[a,b,c,d]of[[0,4,zD,zL+s],[0,3.03,zL+s,7.64],[0,4,7.64,zK]])bx(a,b,y1,3.375,c,d);
   bx(.5,3.5,CB+.02,3.25,zB,zB+s);bx(.5,.65,CB+.02,3.25,zB,zD);bx(3.35,3.5,CB+.02,3.25,zB,zD);bx(.5,3.5,3.25,3.35,zB,zD);
   bx(0,w,CB,3.13,zK,zP);bx(R,4,CB,3.13,zK,zP);bx(w,R,CB,3.13,zP-w,zP)}
  // balok keliling atas, kanopi, dudukan toren di belakang, dak cuci
  {const y0=RB,y1=RT;bx(0,s,y0,y1,zD,zK);bx(4-s,4,y0,y1,zD,zK);for(const z of[zU,zK-s])bx(s,4-s,y0,y1,z,z+s);bx(s,4-s,y0,y1,5.58,5.73);bx(1.925,4-s,y0,y1,7.63,7.78);bx(3,4-s,y0,y1,zL-.02,zL+.13);bx(1.925,2.075,y0,y1,zU+s,zK-s);bx(2.925,3.075,y0,y1,zU+s,7.63);
   bx(.5,3.5,RB,RB+.07,zB-.07,zU);bx(2.1,4,RT,RT+.09,7.7,zK);bx(2.4,4,3.13,3.22,zK,zP)}
  // septic tank di lubang bawah carport, tetap terlihat selama pipa dan struktur dibuka
  {const x=2.53,z=1.89,h='#4a9166',B='#a5a39b';for(const[a,b,c,d]of[[1.83,3.23,1.19,1.29],[1.83,3.23,2.49,2.59],[1.83,1.93,1.29,2.49],[3.13,3.23,1.29,2.49]])bx(a,b,-1.46,-.12,c,d,B);bx(1.83,3.23,-1.5,-1.46,1.19,2.59,B);
   G.cyl(x,z,.46,.5,-1.44,-1.25,h,24,false);G.cyl(x,z,.5,.5,-1.25,-.62,h,24,false);for(let k=0;k<3;k++)G.cyl(x,z,.515,.515,-1.18+k*.22,-1.13+k*.22,'#3d7c56',24,false);G.cyl(x,z,.5,.2,-.62,-.42,h,24,false);G.cyl(x,z,.2,.2,-.42,-.33,'#2f6243',18)}
  // anak tangga beton
  for(const t of tangga()){G.slab(t.P,t.y-.2,t.y-.012,BT2);G.cap(t.P.slice().reverse(),t.y-.2,BT2)}});
 // 7 lantai, sanitasi, dapur, halaman
 K(7,o,G=>{const ub=(...a)=>ubinLt(G,...a),kd=(...a)=>keramik(G,...a),kl=(...a)=>kloset(G,...a);
  const kr=['#d9d6ce','#d4d1c9','#dedbd4'],ht=['#3f4346','#383c3f','#45494c'],ab=['#b7b8b3','#adaea9'],D=zK-w;
  ub(w,2.95,zL+w,D,F0,.6,kr,32);ub(2.95,R,zL+w,6.17,F0,.6,kr,32);ub(2.95,R,7.75,D,F0,.6,kr,32);ub(3.05,R,6.27,7.65,F0-.03,.3,ht,32);
  ub(w,R,zU+w,zL,F1,.6,kr,32);ub(w,2.95,zL,7.65,F1,.6,kr,32);ub(w,1.95,7.65,D,F1,.6,kr,32);ub(2.05,R,7.75,D,F1-.03,.3,ht,32);ub(.6,3.4,zB+.1,zU,F1-.03,.6,ab,32);
  // keramik dinding kamar mandi
  kd('z',R,6.27,6.95,F0,F0+1.5,-1);kd('z',R,6.95,7.65,F0,F0+2,-1);kd('z',3.05,6.27,6.95,F0,F0+1.5,1);kd('z',3.05,6.95,7.65,F0,F0+2,1);kd('x',6.27,3.08,R-.03,F0,F0+1.5,1);
  kd('z',R,7.75,D,F1,F1+1.95,-1);kd('x',D,2.08,R-.03,F1,F1+1.95,-1);kd('z',2.05,7.75,D,F1,F1+1.95,1);kd('x',7.75,2.83,R-.03,F1,F1+1.95,1);
  // kloset duduk, shower, keran
  G.bhn=41;
  kl(3.45,6.31,F0-.03,0,1);kl(R-.03,8.33,F1-.03,-1,0);
  G.bhn=36;const cr='#c9ced1';{const x=2.55,z=D-.03,y=F1;G.box(x-.012,x+.012,y+1,y+2.05,z-.05,z-.03,cr);G.box(x-.01,x+.01,y+2.03,y+2.05,z-.3,z-.03,cr);G.cyl(x,z-.3,.09,.09,y+2,y+2.025,cr,14);G.box(x-.05,x+.05,y+.98,y+1.05,z-.09,z-.03,'#b9bfc2')}
  {const x=3.08,z=7.3,y=F0;G.box(x+.03,x+.05,y+.95,y+1.9,z-.012,z+.012,cr);G.box(x+.03,x+.24,y+1.88,y+1.9,z-.01,z+.01,cr);G.cyl(x+.24,z,.08,.08,y+1.86,y+1.885,cr,12);G.box(x+.03,x+.09,y+.93,y+1,z-.05,z+.05,'#b9bfc2')}
  // meja dapur beton 230 x 60 dengan sink satu lubang
  {const a=w,b=2.3,c=D-.6,y=F0+.85,q0=.87,q1=1.3;G.bhn=32;G.box(b-.1,b,F0,y-.04,c,D,'#eceae4');G.box(a,b-.1,y-.15,y-.04,c,c+.05,'#eceae4',true);for(const[u,v,e,f]of[[a,q0,c,D],[q1,b,c,D],[q0,q1,c,c+.1],[q0,q1,D-.12,D]])G.box(u,v,y-.12,y-.035,e,f,'#dcd8cd',true);
   G.bhn=41;for(const[u,v,e,f]of[[a,q0,c-.01,D],[q1,b+.01,c-.01,D],[q0,q1,c-.01,c+.1],[q0,q1,D-.12,D]])G.box(u,v,y-.035,y,e,f,'#34383a',true);
   G.bhn=36;G.box(q0,q1,y-.2,y-.18,c+.1,D-.12,'#aeb4b7',true);for(const[u,v,e,f]of[[q0,q0+.01,c+.1,D-.12],[q1-.01,q1,c+.1,D-.12],[q0,q1,D-.13,D-.12],[q0,q1,c+.1,c+.11]])G.box(u,v,y-.2,y-.01,e,f,cr);const m=(q0+q1)/2;G.cyl(m,D-.07,.014,.014,y,y+.28,cr,8);G.box(m-.012,m+.012,y+.26,y+.28,D-.25,D-.06,cr);kd('x',D,a,b,y,y+.2,-1)}
  // pelapis anak tangga
  G.bhn=32;for(const t of tangga())G.slab(t.P,t.y-.012,t.y+.006,'#cfc9bc');
  // carport, teras, taman, halaman belakang
  ub(.45,3.95,.1,zL-.03,.035,.3,['#d3bfa4','#c9b294','#dccab1','#cfb99c'],33);G.bhn=33;G.box(.1,1.5,.03,F0-.04,zL-1.2,zL-.02,'#cfcdc7');ub(.1,1.5,zL-1.2,zL-.02,F0-.04,.6,ab,32);G.bhn=32;G.box(R,4,.03,.22,.3,zD-.02,PT);G.bhn=null;G.box(.02,.42,.03,.34,.3,2.4,PT);G.box(.06,.38,.34,.37,.36,2.34,'#4c7a33');
  for(let k=0;k<6;k++)G.blob(.22,.44,.55+k*.32,.15,k%2?'#3f7f2c':'#5a9438',.85);G.bhn=13;for(let k=0;k<13;k++){const y=.5+k*.145,q=.27*(1-k/13.4)+.03,m=k>10?1:k>7?4:6;for(let a=0;a<m;a++){const t=a/m*6.283+k*1.1;G.blob(.22+Math.cos(t)*q*.55,y,1.25+Math.sin(t)*q*.55,q*.62+.02,(a+k)%3?'#3f7f2c':'#356f2a',1.35)}}G.bhn=null;
  ub(2.2,R,zK+.02,zP-w,.045,.3,ab,33);G.bhn=6;G.box(w,2.2,.03,.07,zK+.02,zP-w,'#7fb04e');G.bhn=null});
 // 8 pipa dan listrik. biru air bersih, jingga kloset, abu air bekas, kuning listrik. jalur tegak berada di dalam dinding.
 // pipa di bawah lantai digambar sedikit naik supaya terlihat, jadi baru ditampilkan setelah lantainya dibuka
 {const A='#2f8fe0',Kt='#d9692c',B='#8f979b',L='#f2c230',yk=.2,yl=.075,yc=CB-.02,db=zK-w/2,kn=R+w/2,kr=w/2,dp=zL+w/2,sk=2.95+w/2;
  K(8,o,G=>{const p=(P,t,c)=>pp(G,P,t,c);
   // kloset ke septic tank, lalu luapannya ke saluran depan
   p([[3.8,.5,8.33],[3.8,yk,8.33],[2.53,yk,8.33],[2.53,yk,zL-.05],[2.53,yl,zL-.05],[2.53,yl,2.7],[2.53,-.5,2.7],[2.53,-.5,2.4]],.052,Kt);p([[3.45,F0+.05,6.62],[3.45,yk,6.62],[2.53,yk,6.62]],.052,Kt);p([[2.53,-.5,1.4],[2.53,-.5,1.05],[2.53,yl,1.05],[2.53,yl,.18],[.24,yl,.18]],.045,Kt);
   // air bekas: kamar mandi di sisi tangga, dapur dan halaman di sisi pintu
   p([[3.68,.5,8.62],[3.68,yk,8.62],[3.68,yk,zL-.05],[3.68,yl,zL-.05],[3.68,yl,.32],[.24,yl,.32]],.04,B);p([[3.2,yk+.02,6.42],[3.68,yk+.02,6.42]],.036,B);
   p([[.24,yl,9.55],[.24,yl,zK+.04],[.24,yk,zK+.04],[.24,yk,zL-.05],[.24,yl,zL-.05],[.24,yl,.18]],.04,B);p([[1.08,F0+.3,8.45],[1.08,yk,8.45],[.24,yk,8.45]],.034,B)},false,7.02);
  K(8,o,G=>{const p=(P,t,c)=>pp(G,P,t,c);G.bhn=32;
   // toren di dak belakang, pompa, sumur, dan bak kontrol di halaman
   {const x=3.05,z=8.32,y=RT+.09;G.cyl(x,z,.34,.34,y+.02,y+.74,'#e0662a',20,false);G.cyl(x,z,.34,.13,y+.74,y+.86,'#e0662a',20,false);G.cyl(x,z,.14,.14,y+.86,y+.91,'#b94e1c',16);for(let k=1;k<4;k++)G.cyl(x,z,.352,.352,y+k*.18,y+k*.18+.03,'#cf5a22',20,false)}
   G.rbox(.16,.4,.08,.3,9.05,9.38,'#2d6db0',.04);G.cyl(.28,9.3,.06,.06,.3,.4,'#24507f',12);p([[.28,.2,9.38],[.28,.2,9.6],[.28,-.4,9.6]],.028,A);const zo=zK+.05;
   p([[.28,.2,9.05],[.28,.2,zo],[.17,.2,zo],[.17,7.02,zo],[3.05,7.02,zo],[3.05,7.35,zo],[3.05,7.35,8.62]],.02,A);
   G.box(.16,.56,.03,.13,9.52,9.88,'#a5a39b');G.box(.22,.5,.13,.136,9.58,9.82,'#5b5f5e');
   // air bersih turun dari toren: lantai bawah lewat atas plafon, lantai atas di dinding belakang
   p([[3.35,6.79,8.32],[kn,6.79,8.32],[kn,6.79,8.5],[kn,yc,8.5]],.018,A);p([[kn,yc,8.5],[kn,yc,db],[1.08,yc,db],[1.08,F0+1.1,db]],.014,A);p([[kn,yc,8.5],[kn,yc,7.7],[sk,yc,7.7],[sk,yc,7.3],[sk,F0+.5,7.3],[sk,F0+.5,6.22],[3.35,F0+.5,6.22]],.014,A);p([[kn,yc,db],[kn,yc,9.35],[kn,F0+1,9.35]],.014,A);
   p([[2.75,6.79,8.32],[2.55,6.79,8.32],[2.55,6.79,db],[2.55,F1+.55,db],[kn,F1+.55,db],[kn,F1+.55,8.4]],.016,A);
   // pipa tegak dari kamar mandi atas
   p([[3.62,F1-.05,8.33],[3.62,yc-.05,8.33],[3.8,yc-.05,8.33],[3.8,.3,8.33]],.052,Kt);p([[2.2,F1-.05,8.62],[2.2,yc-.04,8.62],[3.68,yc-.04,8.62],[3.68,.3,8.62]],.04,B);p([[1.08,F0+.66,8.45],[1.08,F0+.1,8.45]],.026,B);
   // listrik: meter di teras, MCB di balik dinding pintu, lalu lampu, saklar, dan stop kontak sesuai denah
   const ya=CB-.05,yu=RB-.05,tl=.012,H=1.2,bg=F0+H,bu=F1+H,q=P=>p(P,tl,L);G.box(w,w+.1,1.55,1.9,4.05,4.35,'#d9dcda',true);G.box(w+.1,w+.106,1.68,1.84,4.1,4.3,'#3c4246');G.box(w,w+.07,1.6,1.95,4.75,5.05,'#eceeec',true);G.box(w+.07,w+.076,1.68,1.87,4.79,5.01,'#3c4246');
   const lamp=(...a)=>lampu(G,...a),kot=(...a)=>kotakS(G,...a);
   const mk={dp:zL+w,bk:zK-w,kn:R,kr:w,sk:2.95};
   q([[kr,1.75,4.2],[kr,1.75,4.9],[kr,ya,4.9],[1.5,ya,4.9],[1.5,ya,5.8]]);
   q([[2.4,ya,5.8],[.59,ya,5.8],[.59,ya,7.8],[2.4,ya,7.8],[2.4,ya,5.8]]);for(const[x,z]of[[2.4,5.8],[.59,5.8],[.59,7.8],[2.4,7.8]])lamp(x,ya,z);q([[.8,ya,4.9],[.8,ya,3.9]]);lamp(.8,ya,3.9);
   q([[2.4,ya,6.9],[sk,ya,6.9],[sk,ya,7.4],[3.47,ya,7.4],[3.47,ya,6.95]]);lamp(3.47,ya,6.95,.06);q([[sk,ya,7.4],[sk,bg,7.4]]);kot(mk.sk,bg,7.46,'z');kot(mk.sk,bg,7.32,'z');
   q([[2.4,ya,7.8],[2.4,ya,8.6],[3.21,ya,8.6],[3.21,ya,9.4]]);lamp(3.21,ya,9.4,.06);q([[3.21,ya,db],[3.21,bg,db]]);kot(3.21,bg,mk.bk);
   q([[1.5,ya,4.9],[1.5,ya,dp],[1.5,bg,dp]]);kot(1.5,bg,mk.dp);kot(1.64,bg,mk.dp);q([[.59,ya,7.8],[.59,ya,db],[.93,ya,db],[.93,bg,db]]);kot(.93,bg,mk.bk);q([[.59,ya,7.8],[kr,ya,7.8],[kr,F0+.4,7.8]]);kot(mk.kr,F0+.4,7.8,'z');
   q([[.59,ya,db],[kr,ya,db],[kr,ya,9.72],[kr,bg,9.72]]);kot(mk.kr,bg,9.72,'z');q([[3.21,ya,9.4],[kn,ya,9.4],[kn,bg,9.4]]);kot(mk.kn,bg,9.45,'z');q([[1.5,ya,4.9],[1.5,ya,4.1],[kn,ya,4.1],[kn,bg,4.1]]);kot(mk.kn,bg,4.1,'z');
   // lantai atas
   q([[1.5,ya,4.9],[sk,ya,4.9],[sk,yu,4.9],[sk,yu,7.6]]);q([[sk,yu,7],[3.5,yu,7],[3.5,yu,5.04]]);lamp(3.5,yu,7);lamp(3.5,yu,5.04);
   q([[sk,yu,5.29],[1.05,yu,5.29],[1.05,yu,3.8],[2.72,yu,3.8]]);lamp(2.48,yu,5.29,.055);lamp(1.05,yu,4.53);lamp(2.72,yu,3.8);q([[2,yu,3.8],[2,yu,2.55]]);lamp(2,yu,2.55);
   q([[sk,yu,7.6],[2,yu,7.6],[2,yu,7.17],[1.05,yu,7.17],[1.05,yu,6.68],[1.66,yu,6.68]]);lamp(1.05,yu,7.17);lamp(1.66,yu,6.68,.055);q([[2.85,yu,7.6],[2.85,yu,8.37]]);lamp(2.85,yu,8.37,.06);
   q([[sk,yu,5.2],[sk,bu,5.2]]);kot(2.95,bu,5.24,'z');kot(2.95,bu,5.1,'z');q([[2.92,yu,7.7],[2.92,bu,7.7]]);kot(2.92,bu,7.65);q([[2,yu,7.6],[2,bu,7.6]]);kot(1.95,bu,7.56,'z');kot(1.95,bu,7.7,'z');
   q([[1.05,yu,7.17],[1.05,yu,db],[1.67,yu,db],[1.67,bu,db]]);kot(1.67,bu,mk.bk);q([[1.67,yu,5.29],[1.67,yu,5.65],[1.67,bu,5.65]]);kot(1.67,bu,5.6);q([[2.72,yu,3.8],[kn,yu,3.8],[kn,yu,3.24],[kn,RB-.3,3.24]]);kot(mk.kn,RB-.3,3.24,'z')})}
 // 6 dinding bata ringan
 for(const k of['kr','kn','bk','dp','dl'])K(6,arah(k,1.9),G=>{for(const d of DD)if(d[7]===k)bata(G,d[0],d[1],d[2],d[3],d[4],d[5],d[6]);
  if(k==='kr'||k==='kn')bata(G,'z',k==='kr'?0:R,zD,zK,RT,yR-.06,[],tepi);
  if(k==='bk')bata(G,'x',zK-w,w,R,RT,6.86,[]);
  if(k==='dl'){bata(G,'x',7.7,2.1,R,RT,7.42,[]);bata(G,'z',2.05,7.8,zK-w,RT,7.28,[],Y=>[7.8,Math.min(zK-w,zR+(yR-Y)/mB)])}
  if(k==='dp'){for(const x of[.5,3.4])bata(G,'z',x,zB+w,zD,F1,RB,[]);bata(G,'x',zB,.5,3.5,F1,F1+.16,[]);bata(G,'x',zB+.02,GX0,GX1,GY,GY+GH-.1,[],y=>[GX0+(y-GY)/gs,GX1-(y-GY)/gs])}
  // balok latei di atas bukaan
  G.bhn=32;for(const d of DD)if(d[7]===k)for(const q of d[6])if(d[5]-q[3]>.12)kotak(G,d[0],Math.max(d[2],q[0]-.12),Math.min(d[3],q[1]+.12),q[3],q[3]+.1,d[1]-.002,d[1]+w+.002,BT2,true)});
 // 5 kusen, pintu, kaca
 K(5,arah('dp',3.3),(G,g)=>{daunP(G,'x',O.pu,zL+.03,'#414c5b','#374250');kusen(G,g,O.jd,zL+.03,1,F0+1.06);if(!LAIN)kusen(G,g,O.bk,zU+.03,3,F1+1.05)},true);
 K(5,arah('bk',3.3),(G,g)=>{kusen(G,g,O.bl,zK-.05,1);G.box(2.27,3.86,F0+2.24,F0+2.34,zK+.015,zK+.07,PT,true);kusen(G,g,O.dj,zK-.05,2);kusen(G,g,O.ja,zK-.05,1,F1+1.7);kusen(G,g,O.bv,zK-.05,1)},true);
 K(5,o,G=>{daunP(G,'x',O.wc,7.7,'#dfe2e0');daunP(G,'z',O.pa,2,'#c9b9a0');daunP(G,'x',O.pt,5.65,'#c9b9a0');daunP(G,'x',O.pm,7.7,'#dfe2e0')});
 // 4 plester, aci, cat, dan hiasan fasad
 for(const k of['kr','kn','bk','dp','dl'])K(4,arah(k,k==='dp'?4.9:2.9),(G,g)=>{G.bhn=32;const e=.015;for(const d of DD)if(d[7]===k){const l=d[0]==='z'&&k!=='dl';kulit(G,d[0],d[1],d[2]-(l&&d[2]===zD?e:0),d[3]+(l&&(d[3]===zP||(d[3]===zK&&d[4]===F1))?e:0),d[8],d[9],d[6],null,e)}
  const h2=(a,b,c,d,e,f,q)=>G.box(a,b,c,d,e,f,q||PU,true);
  // selubung kolom utama yang menonjol dari dinding
  for(const c of KOL)if(c[5]){const m=(c[0]+c[1])/2;if((k==='kr'&&m<1)||(k==='kn'&&m>3))h2(k==='kr'?.1:4-.165,k==='kr'?.165:3.9,.02,CB,c[2]-e,c[3]+e);if(m>1&&m<3&&(k==='dp'?c[2]<5:k==='bk'&&c[2]>5))h2(c[0]-e,c[1]+e,.02,CB,k==='dp'?zL+.09:zK-.2-e,k==='dp'?zL+.2+e:zK-.09)}
  if(k==='kr'||k==='kn')prx(G,[[zD-e,RT],[zD-e,ra(zD)-.03],[zR,yR-.03],[zK+e,ra(zK)-.03],[zK+e,RT]],k==='kr'?-e:R-e,k==='kr'?w+e:4+e,PU);
  if(k==='dl'){h2(2.05-e,R,RT,7.5,7.7-e,7.8+e);prx(G,[[7.8,RT],[7.8,ra(7.8)-.03],[zK-w,ra(zK-w)-.03],[zK-w,RT]],2.05-e,2.15+e,PU)}
  if(k==='dp'){const z=zL-e,zu=zU-e,cx=2,xa=.485,xb=3.515;
   // kotak balkon, sirip samping, langit-langit teras dan kanopi
   h2(xa,xb,2.96,3.58,zB-e,zB+w+e);h2(xa,xa+.13,2.96,3.58,zB,zU);h2(xb-.13,xb,2.96,3.58,zB,zU);h2(xa,xb,2.94,2.985,zB,zU);h2(w,R,2.94,2.985,zU-.03,zL);h2(0,4,2.96,F1,zD-e,zD+.02);
   for(const x of[xa,xb-.13])h2(x,x+.13,3.56,RB,zB-e,zU);h2(xa,xb,RB-.05,GY,zB-e,zU);h2(0,4,RT-.02,RT+.13,2.68,2.72);h2(0,4,RT-.03,RT,2.7,zU);h2(0,4,RB-.03,RT,zD-e,zU);G.cyl(cx,2.6,.06,.06,RB-.24,RB-.05,'#1b1d1f',14,false);
   // segitiga depan dan lisnya
   h2(.2,3.8,RB-.05,GY+.1,zB-.1,zB+.2,PT);const bz=zB-.02;G.prism([[GX0,GY],[GX1,GY],[2,GY+GH]],bz,zB+w+.03,'#f3f2ed');
   for(const e of[1,-1]){const a=[cx+e*1.86,GY+.06],b=[cx,GY+GH+.13];G.prism([a,b,[b[0],b[1]-.25],[a[0]-e*.17,a[1]]],bz-.1,zB+.34,PT)}
   {const m=(p,q)=>G.beam(p,q,.045,bz-.045,bz,PT),a=1.36,y=GY+.25,t=y+a*gs*.98;m([cx-a,y],[cx+a,y]);m([cx+a,y],[cx,t]);m([cx,t],[cx-a,y]);const b=.42,c=GY+.47,d=.36,f=.7;G.prism([[cx-b-.08,c-.07],[cx+b+.08,c-.07],[cx+b+.08,c+d],[cx,c+d+f+.1],[cx-b-.08,c+d]],bz-.07,bz,PT);G.prism([[cx-b+.1,c+d+.02],[cx+b-.1,c+d+.02],[cx,c+d+f-.12]],bz-.082,bz-.06,'#d7dad9');h2(cx-b+.03,cx-.035,c,c+d-.06,bz-.082,bz-.06,'#cfd4d5');h2(cx+.035,cx+b-.03,c,c+d-.06,bz-.082,bz-.06,'#cfd4d5')}
   // lengkung di atas pintu balkon
   const yt=O.bk[3];h2(.98,1.06,F1,yt+.04,zu-.04,zu,PT);h2(2.94,3.02,F1,yt+.04,zu-.04,zu,PT);{const r=.55;for(const e of[1,-1]){const a=cx+e*(r-.02),b=cx+e*1.12;h2(Math.min(a,b),Math.max(a,b),yt+.02,yt+.11,zu-.09,zu,PT)}G.arch(cx,yt+.02,r+.05,zu-.09,zu,PT,18);G.arch(cx,yt,r-.05,zu-.1,zu-.08,'#f3f2ed',18)}
   // pagar kaca setinggi 1,1 m dari lantai balkon
   g.box(.64,3.36,3.66,4.44,zB+.05,zB+.062,'#ffffff');G.bhn=36;h2(.62,3.38,4.46,4.5,zB+.03,zB+.08,'#d5dadc');for(let i=0;i<4;i++){const x=lerp(.68,3.28,i/3);h2(x,x+.035,3.56,4.47,zB+.065,zB+.09,'#d5dadc')}
   // batu alam di sekitar pintu, panel ukir
   G.bhn=12;{let n=3;const cl=['#c79b60','#b3834b','#d9b47d','#a87545','#cfa66d','#bb8f58'],a0=.12,a1=1.64;for(let r=0;r<20;r++){const y=.04+r*.151;if(y>CB-.12)break;let x=a0-(r%2?.1:0);while(x<a1){const q=.2+((n*37)%5)*.05;for(const[a,b]of potong(Math.max(a0,x),Math.min(a1,x+q),y<O.pu[3]?[[O.pu[0],O.pu[1]]]:[]))h2(a,b-.006,y,Math.min(CB-.05,y+.147),z-.03-((n*13)%4)*.012,z,cl[(n*11)%6]);x+=q;n++}}}
   {const X0=1.73,X1=2.53,Y0=F0+.94,Y1=F0+2.13,U=X1-X0-.1,V=Y1-Y0-.12;G.bhn=32;h2(X0,X1,Y0,Y1,z-.03,z,'#c9963f');h2(X0+.05,X1-.05,Y0+.06,Y1-.06,z-.042,z-.02,'#dfae58');const da=(u,v,an,l,wd,c)=>{const X=X0+.05+u*U,Y=Y0+.06+v*V,cs=Math.cos(an),s=Math.sin(an),f=(m,n)=>[X-(s*m+cs*n),Y+cs*m-s*n,z-.052];hadap(G,[f(0,0),f(l*.4,l*wd),f(l,0),f(l*.4,-l*wd)],[X,Y,z+2],c)};
    [[.3,.06,.1,.34,.2],[.7,.08,-.5,.3,.22],[.18,.32,.5,.28,.24],[.55,.3,-.15,.36,.2],[.82,.4,-.7,.26,.24],[.3,.58,.35,.3,.22],[.62,.62,-.3,.32,.2],[.2,.8,.9,.2,.26],[.8,.76,-.6,.2,.26],[.45,.1,.75,.22,.2]].forEach((a,i)=>da(...a,i%3===0?'#c08c38':i%3===1?'#eecb83':'#cf9d49'))}G.bhn=null}},true);
 // 3 plafon: rangka hollow tiap 60 cm dan papan
 const g1=w+.02,g2=R-.02,g3=zK-w-.02;
 K(3,[0,1.35,0],pl(RB-.03,[[g1,g2,zU+g1,zL-.02],[g1,2.93,zL-.02,5.58],[g1,1.93,5.72,g3],[2.07,g2,6.32,7.63],[2.07,2.93,5.72,6.32],[3.07,g2,zL+g1,6.32],[2.07,g2,7.77,g3,1]]));
 K(3,o,pl(CB-.03,[[g1,2.93,zL+g1,g3],[3.07,g2,7.77,g3],[2.4,g2,zK+.02,zP-w-.02,1]]));
 // 2 rangka atap baja ringan: kuda-kuda tiap 1 m dari depan ke belakang, reng melintang
 K(2,[0,2.5,0],G=>{G.bhn=36;const yb=RT+.05,B=[2.95,3.6,4.3,5.1,5.9,6.7,7.5,8.2,8.75],PC='#aeb5b9',tb=(a,b,x,t=.055)=>{bt(G,a,b,t,x,BJ);bt(G,a,b,.012,x-.012,PC,.059)};
  for(const x of[1,2,3]){const pendek=x>2.05,ze=pendek?7.66:9.2,zb=pendek?7.6:8.8,P=B.filter(z=>z<=zb);tb([2.76,yb],[zb,yb],x);tb([2.76,ra(2.76)-.03],[zR,yR-.03],x);tb([zR,yR-.03],[ze,ra(ze)-.03],x);for(let i=0;i<P.length-1;i++){const m=(P[i]+P[i+1])/2,y=ra(m)-.05;tb([P[i],yb],[m,y],x,.04);tb([m,y],[P[i+1],yb],x,.04)}if(pendek)tb([7.6,yb],[7.6,ra(7.6)-.05],x,.04)}
  const rg=(z,x1)=>{const y=ra(z);G.box(-.02,x1,y+.005,y+.035,z-.02,z+.02,'#c9cfd2',true)};for(let i=0;i<7;i++)rg(2.74+i*.32,4.02);for(let z=zR+.05;z<9.22;z+=.325)rg(z,z>7.66?2.08:4.02);
  // rangka segitiga depan
  const p=(a,b,z,t=.055)=>{G.beam(a,b,t,z,z+.035,BJ);G.beam(a,b,.012,z-.012,z+.047,PC)},yg=GY+.12,yp=GY+GH-.12;for(const z of[2.38,2.78]){const a=[GX0+.16,yg],b=[GX1-.16,yg],m=[2,yp];p(a,m,z);p(m,b,z);p(a,b,z);p([2,yg],m,z,.04);p([1.15,yg],[1.15,yg+.95],z,.04);p([2.85,yg],[2.85,yg+.95],z,.04)}
  for(let i=0;i<8;i++){const u=.06+i*.132,ya=lerp(GY+.04,yp+.05,u),y2=lerp(GY+.04,yR+.02,u);for(const e of[-1,1]){const x=2+e*1.72*(1-u)-.018;bt(G,[2.27,ya],[2.85,ya],.03,x,'#c9cfd2');if(u>.2)bt(G,[2.85,ya],[2.85+1.85*u,y2],.03,x,'#c9cfd2')}}});
 // 1 genteng
 K(1,[0,4,0],G=>{const ubin=(...a)=>genteng(G,...a);
  const at=.1,la=zR+14*.325,lb=zR+9*.325,Z0=2.64,mn=(x0,x1,ze)=>(u,v)=>[lerp(x0,x1,v),lerp(ra(ze),yR,u)+at,lerp(ze,zR,u)];
  ubin(mn(-.02,4.02,Z0),8,12);ubin(mn(-.02,2.1,la),14,6);ubin(mn(2.1,4.02,lb),9,6);
  const y0=GY+.04,y1=GY+GH+.05,y2=yR+at+.02;for(const e of[-1,1]){ubin((u,v)=>[2+e*1.8*(1-u),lerp(y0,y1,u),lerp(zB+.2,2.85,v)],8,2);ubin((u,v)=>[2+e*1.8*(1-u),lerp(y0,lerp(y1,y2,v),u),2.85+1.85*u*v],8,5)}
  // nok puncak dan nok tepi
  G.bhn=4;const nk='#30353b',yn=yR+at;for(const e of[-1,1]){hadap(G,[[-.03,yn+.085,zR],[4.03,yn+.085,zR],[4.03,yn-(e<0?.07:.02),zR+e*.17],[-.03,yn-(e<0?.07:.02),zR+e*.17]],[2,yn-3,zR-e],nk);for(const[a,b,za,zb]of[[y1,y1,zB+.2,2.85],[y1,y2,2.85,zR]])hadap(G,[[2,a+.08,za],[2,b+.08,zb],[2+e*.15,b-.1,zb],[2+e*.15,a-.1,za]],[2-e,a-3,(za+zb)/2],nk)}
  for(const[x,za,zb]of[[-.05,Z0,la],[3.95,Z0,lb]]){const f=z=>ra(z)+at;prx(G,[[za,f(za)-.05],[za,f(za)+.085],[zR,yn+.085],[zR,yn-.05]],x,x+.1,nk);prx(G,[[zR,yn-.05],[zR,yn+.085],[zb,f(zb)+.085],[zb,f(zb)-.05]],x,x+.1,nk)}
  // sisi bawah genteng supaya tidak tembus saat terangkat
  G.bhn=36;const bw=(x0,x1,ze)=>hadap(G,[[x0,ra(ze)+at-.03,ze],[x1,ra(ze)+at-.03,ze],[x1,yR+at-.03,zR],[x0,yR+at-.03,zR]],[(x0+x1)/2,20,zR],'#6b7278');bw(0,4,Z0+.03);bw(0,2.1,la-.03);bw(2.1,4,lb-.03);for(const e of[-1,1]){const x=2+e*1.78;hadap(G,[[x,y0-.01,zB+.22],[2,y1-.05,zB+.22],[2,y1-.05,2.85],[x,y0-.01,2.85]],[2+e*.9,20,2.5],'#6b7278');hadap(G,[[x,y0-.01,2.85],[2,y1-.05,2.85],[2,y2-.05,zR]],[2+e*.9,20,3],'#6b7278')}});
}

/* ---------- panggung ---------- */
function panggung(){if(sc)return;sc=new T.Scene();cam=new T.PerspectiveCamera(32,1,1,900);sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;const q=innerWidth<700?1536:2560;sun.shadow.mapSize.set(q,q);const c=sun.shadow.camera;c.left=c.bottom=-13;c.right=c.top=13;c.near=1;c.far=70;sun.shadow.normalBias=.03;sun.shadow.bias=-.0004;sun.shadow.radius=2.5;hemi=new T.HemisphereLight('#fff','#888',1);sc.add(sun,sun.target,hemi);
 BG=new T.Mesh(new T.SphereGeometry(400,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 a=vec3(.36,.46,.40),b=vec3(.115,.205,.16);gl_FragColor=vec4(mix(a,b,smoothstep(-.12,.62,y)),1.);}'}));BG.renderOrder=-1;sc.add(BG);
 lantaiBG=new T.Mesh(new T.CircleGeometry(90,64),new T.MeshStandardMaterial({color:'#6f8576',roughness:.95}));lantaiBG.rotation.x=-PI/2;lantaiBG.position.y=-1.57;lantaiBG.receiveShadow=true;lantaiBG.material.onBeforeCompile=s=>{s.vertexShader='varying vec2 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vP=position.xy;');s.fragmentShader='varying vec2 vP;\n'+s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.36,.46,.40),smoothstep(9.,34.,length(vP)));')};sc.add(lantaiBG);
}

/* ---------- keadaan dan gerak ---------- */
const Q={on:false,p:0,pt:0,e:0,et:0,az:.5,pol:1.2,d:16,ty:3,tz:5,gaz:.5,gpol:1.2,gd:16,gty:3,gtz:5,zm:1,kunci:0,main:0,lama:0,diam:0,pan:400,gpan:0};
const wMain=.95; // detik per lapisan saat merakit
const TG=matchMedia('(max-aspect-ratio:4/5),(max-width:699px) and (min-height:501px)'),tegak=()=>TG.matches,lapis=()=>Math.round(Q.pt);
function bidik(i){const k=Q.et>.5?RM.u:LAP[i].k;Q.gaz=k[0];Q.gpol=k[1];Q.gd=k[2]*(Q.et>.5&&tegak()?1.12:1);Q.gty=k[3];Q.gtz=k[4]}
const vT=new T.Vector3(),vP=new T.Vector3();
function gerak(dt,now){const e=reduce?1:1-Math.exp(-dt*5.2);
 if(Q.main){Q.pt=Math.max(0,Q.pt-dt/wMain);if(Q.pt<=0){Q.pt=0;Q.main=0;bidik(0);isi()}else if(lapis()!==Q.lama)isi()}
 {const v=Q.pt-Q.p;Q.p=reduce||Q.main?Q.pt:Q.p+clamp(v*e,-dt*7,dt*7);if(Math.abs(Q.pt-Q.p)<.002)Q.p=Q.pt}
 Q.e+=(Q.et-Q.e)*(reduce?1:1-Math.exp(-dt*3.6));if(Math.abs(Q.et-Q.e)<.001)Q.e=Q.et;
 for(const k of['az','pol','d','ty','tz'])Q[k]+=(Q['g'+k]-Q[k])*(reduce?1:1-Math.exp(-dt*(Q.kunci?14:3.4)));
 const U=smooth(Q.e);for(const b of bagian){const l=b.l==='t'?N:b.l,lewat=b.l==='t'?clamp(Q.p-(N-1),0,1):clamp(Q.p-l,0,1);
  // lapisan yang sudah dilewati terangkat lalu menghilang. tanah hilang saat pondasi dibuka atau saat diurai
  const h=b.l==='t'?Math.max(lewat,U):lewat*(1-U),op=1-smooth(h*1.25-.1),nk=b.l==='t'?0:l<=3?1.7:l>=7?1.1:.9,ar=b.v,ln=Math.hypot(ar[0],ar[2])||1,g=smooth(h),up=b.l===N||b.l==='t'?0:.75;
  b.m.position.set(ar[0]*U+(ar[0]/ln)*g*.9,ar[1]*U+up*U+g*(ar[0]||ar[2]?.15:nk),ar[2]*U+(ar[2]/ln)*g*.9);b.m.visible=op>.01&&(b.mulai==null||(Q.p>b.mulai&&U<.02));b.m.castShadow=b.c&&op>.55;b.op=op}
 for(const m of M){const b=bagian.find(q=>q.m.material===m);if(!b)continue;const o=b.op;if(m.userData.kaca)m.opacity=m.userData.o*o;else m.userData.u.value=o}
 const c=A.cahaya(.4,-152);sun.color.copy(c.sun.color);sun.intensity=c.sun.intensity*1.02;hemi.color.copy(c.hemi.color);hemi.groundColor.copy(c.hemi.groundColor);hemi.intensity=c.hemi.intensity*.72;sun.position.copy(c.dir).multiplyScalar(34);sun.target.position.set(0,1,0);sc.environment=A.env()||null;
 const[W,H]=G3.ukuran(),por=tegak(),sway=reduce||Q.kunci||now-Q.diam<2600?0:1;Q.sw=(Q.sw||0)+dt*sway;const az=Q.az+Math.sin(Q.sw*.22)*.13;
 cam.aspect=W/H;cam.fov=32;let d=Q.d*Q.zm;{/* di HP sisakan 52 px di atas untuk tombol */const pg=por?W:Math.max(320,W-Math.min(430,W*.36)),pt=por?(Q.pan+=((Q.gpan||H*.56)-Q.pan)*(reduce?1:1-Math.exp(-dt*5))):H;Q.of=por?(H-pt)/2-26:0;d*=por?1.2*H/Math.min(pg,pt-52):1.36*Math.max(1,H/pg)}
 vT.set(0,Q.ty,Q.tz+OZ);vP.set(-Math.sin(az)*Math.sin(Q.pol),Math.cos(Q.pol),-Math.cos(az)*Math.sin(Q.pol)).multiplyScalar(d).add(vT);if(vP.y<-1.1)vP.y=-1.1;cam.position.copy(vP);cam.lookAt(vT);
 if(por)cam.setViewOffset(W,H,0,Q.of,W,H);else cam.setViewOffset(W,H,-Math.min(430,W*.36)/2,0,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const R=A.R();const kunci=[Q.p.toFixed(3),Q.e.toFixed(3),innerWidth].join();if(kunci!==Q.sh){Q.sh=kunci;R.shadowMap.needsUpdate=true}
 A.gambar({cam,scene:sc,t:now/1000,malam:0,basah:0,dalam:0,lampu:[],kabut:[0,0,0],top:c.top,hor:c.hor,ex:A.ex()*1.02,vg:.22});if(Q.et)label();
 if(!Q.main&&!Q.geser&&document.activeElement!==$('bdR'))$('bdR').value=Q.pt}

/* ---------- keterangan ---------- */
/* titik label saat diurai: [lapisan, x, y, z] */
let TT=[[1,2.6,8,4.7],[2,1,7.3,7.4],[3,1.2,RB,4.4],[4,2,7.3,2.1],[5,1,1.4,zL],[6,0,4.7,7.6],[7,2.4,F1,5],[8,1.5,CB,5.8],[9,.06,2,5],[10,.3,-.7,3.1]];
let LB=null;function label(){$('bdL').classList.toggle('on',Q.e>.75);if(!LB){$('bdL').innerHTML=TT.map(t=>`<button type="button" data-l="${t[0]}">${LAP[t[0]].n}</button>`).join('')+'<svg aria-hidden="true"></svg>';LB=[...$('bdL').querySelectorAll('button')]}
 const[W,H]=G3.ukuran(),por=tegak(),dt=[];LB.forEach((b,i)=>{const t=TT[i],l=t[0],bg=bagian.filter(q=>q.l===l),v=(l===4||l===5?bg.find(q=>q.v[2]<0):l===6?bg.find(q=>q.v[0]<0):bg[0]).m.position;vT.set(t[1]+OX,t[2],t[3]+OZ).add(v).project(cam);b.w=b.w||b.offsetWidth;dt.push({b,x:(vT.x+1)/2*W,y:(1-vT.y)/2*H})});
 const bw=por?$('bdK').getBoundingClientRect().top:H;let gr='';
 if(por){ // HP: nama di tepi kiri dan kanan, dihubungkan garis, supaya rumahnya tidak tertutup
  const u=dt.slice().sort((a,b)=>a.x-b.x),ki=u.slice(0,5),ka=u.slice(5);for(const[g,kn]of[[ki,0],[ka,1]]){g.sort((a,b)=>a.y-b.y);const y0=86,y1=bw-26,n=g.length;g.forEach((q,i)=>{q.ax=q.x;q.ay=q.y;q.x=kn?W-q.b.w/2-6:q.b.w/2+6;q.y=Math.max(q.y,i?g[i-1].y+38:y0)});for(let i=n-1;i>=0;i--)g[i].y=Math.min(g[i].y,i===n-1?y1:g[i+1].y-38)}
  for(const q of dt)gr+=`<path d="M${q.x.toFixed(1)} ${q.y.toFixed(1)}L${q.ax.toFixed(1)} ${q.ay.toFixed(1)}"/><circle cx="${q.ax.toFixed(1)}" cy="${q.ay.toFixed(1)}" r="3.5"/>`}
 else{const x0=Math.min(430,W*.36)+16;dt.sort((a,b)=>a.y-b.y).forEach((q,i)=>{const h=q.b.w/2;q.x=clamp(q.x,x0+h,W-h-6);q.y=clamp(q.y,q.x+h>W-130?84:28,bw-24);for(let n=0;n<6;n++)for(let j=0;j<i;j++){const o=dt[j];if(Math.abs(q.x-o.x)<(q.b.w+o.b.w)/2+4&&Math.abs(q.y-o.y)<34)q.y=o.y+35}})}
 $('bdL').lastChild.innerHTML=gr;for(const q of dt)q.b.style.transform=`translate(${q.x}px,${q.y}px) translate(-50%,-50%)`}
function isi(){const i=lapis(),x=LAP[i];Q.lama=i;const u=Q.et>.5;$('bdN').textContent=u?'Semua lapisan':i?`Lapisan ${i} dari ${N}`:RM.j;$('bdJ').textContent=u?'Rumah terurai':x.n;
 $('bdS').innerHTML=u?'':x.s.map(r=>`<div><dt>${r[2]?`<i style="background:${r[2]}"></i>`:''}${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');$('bdT').textContent=u?'Ketuk nama bagian untuk melihat materialnya.':x.t;$('bdP').disabled=!u&&i<=0;$('bdB').disabled=!u&&i>=N;$('bdU').setAttribute('aria-pressed',u);$('bdU').textContent=u?'Satukan':'Urai semua';$('bdK').classList.toggle('ur',u);if(!u)$('bdL').classList.remove('on');Q.gpan=$('bdK').getBoundingClientRect().top;$('bdR').setAttribute('aria-valuetext',x.n);
 [...$('bdD').children].forEach((b,k)=>{b.setAttribute('aria-pressed',!u&&k===i);if(!u&&k===i&&b.offsetParent&&$('bdD').scrollHeight>$('bdD').clientHeight)b.scrollIntoView({block:'nearest'})})}
function ke(i,diam){Q.main=0;Q.et=0;Q.pt=clamp(i,0,N);Q.zm=1;Q.kunci=0;bidik(lapis());if(!diam)$('bdR').value=Q.pt;isi()}
const berhenti=()=>{if(Q.main){Q.main=0;Q.pt=lapis();bidik(lapis());isi()}};

/* ---------- masuk dan keluar ---------- */
let fokus=null;
// rumah yang bisa dibedah. tiap tipe dibangun sekali saat pertama dibuka, lalu disimpan
const RUMAH={45:{j:'Tipe 45, Chrysanthemum',LAP,TT,bangun,ox:OX,oz:OZ,u:[.66,1.08,26,4.1,4.6]}};let RM=RUMAH[45];
function pakai(t){const m=RUMAH[t]||RUMAH[45];if(m===RM&&grup)return;if(grup)sc.remove(grup);RM=m;({LAP,TT,ox:OX,oz:OZ}=m);LB=null;
 if(!m.grup){m.grup=grup=new T.Group();m.bagian=bagian=[];m.M=M=[];MT={};m.bangun()}({grup,bagian,M}=m);sc.add(grup);
 $('bd').setAttribute('aria-label','Bedah rumah tipe '+t);$('bdF').textContent=`Ilustrasi dari gambar kerja tipe ${t} dan spesifikasi standar. Detail tiap unit bisa berbeda.`;for(const b of $('bdW').children)b.setAttribute('aria-pressed',b.dataset.t==t);
 $('bdD').innerHTML=LAP.map((x,i)=>`<button type="button" data-l="${i}" aria-pressed="false">${x.n}</button>`).join('')}
// pindah tipe di dalam panggung: lapisan yang sedang dibuka tetap sama
function pindah(t){if(!Q.on||RUMAH[t]===RM)return;Q.main=0;Q.pt=lapis();const f=$('fd');f.classList.add('on');setTimeout(()=>{pakai(t);Q.sh='';Q.p=Q.pt;Q.lama=-1;bidik(lapis());isi();f.classList.remove('on')},reduce?0:230)}
function buka(t){if(Q.on||!G3.ready||!window.FGGHalaman)return;fokus=document.activeElement;const f=$('fd');f.classList.add('on');setTimeout(()=>{Q.on=true;panggung();pakai(t||45);window.FGGHalaman.masuk();document.documentElement.classList.add('bdh');$('bd').classList.add('on');Q.p=Q.pt=0;Q.e=Q.et=0;Q.sh='';Q.sw=0;Q.diam=0;ke(0);for(const k of['az','pol','d','ty','tz'])Q[k]=Q['g'+k];Q.az-=.35;Q.d*=1.12;Q.pan=Q.gpan;G3.studio=gerak;$('bdX').focus({preventScroll:true});setTimeout(()=>f.classList.remove('on'),160)},reduce?0:230)}
function tutup(){if(!Q.on)return;const f=$('fd');f.classList.add('on');setTimeout(()=>{Q.on=false;Q.main=0;G3.studio=null;G3.dirty();$('bd').classList.remove('on');document.documentElement.classList.remove('bdh');window.FGGHalaman.keluar(null);fokus&&fokus.focus&&fokus.focus({preventScroll:true});setTimeout(()=>f.classList.remove('on'),140)},reduce?0:220)}
$('bdR').max=N;$('bdW').onclick=e=>{const b=e.target.closest('button');if(b)pindah(b.dataset.t)};
$('bdX').onclick=tutup;$('bdD').onclick=$('bdL').onclick=e=>{const b=e.target.closest('button');if(b)ke(+b.dataset.l)};
$('bdP').onclick=()=>ke(Q.et?0:lapis()-1);$('bdB').onclick=()=>ke(Q.et?1:lapis()+1);
$('bdU').onclick=()=>{if(Q.et){ke(0);return}Q.main=0;Q.pt=0;Q.et=1;Q.zm=1;Q.kunci=0;bidik(0);isi()};
addEventListener('resize',()=>{if(Q.on)isi()});
$('bdM').onclick=()=>{Q.et=0;Q.zm=1;Q.kunci=0;if(Q.p<N-.5||Q.e>.05){Q.p=Q.pt=N;Q.e=0}if(reduce){ke(0);return}Q.main=1;Q.pt=N;Q.gaz=.72;Q.gpol=1.08;Q.gd=RM.r||15.5;Q.gty=2.9;Q.gtz=4.9;isi()};
{const r=$('bdR');r.oninput=()=>{Q.main=0;Q.et=0;Q.geser=1;Q.kunci=0;Q.pt=+r.value;if(lapis()!==Q.lama||$('bdK').classList.contains('ur')){bidik(lapis());isi()}};r.onchange=()=>{Q.geser=0;ke(lapis())}}
{const c=$('bdC'),pt=new Map();let pd=0,gs=0;const ry=new T.Raycaster(),nd=new T.Vector2();
 c.addEventListener('pointerdown',e=>{pt.set(e.pointerId,e);pd=0;if(pt.size===1)gs=0;c.setPointerCapture(e.pointerId);Q.kunci=1;Q.diam=performance.now()});
 c.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;pt.set(e.pointerId,e);Q.diam=performance.now();if(pt.size>1){const[u,v]=[...pt.values()],l=Math.hypot(u.clientX-v.clientX,u.clientY-v.clientY);if(pd&&l)Q.zm=clamp(Q.zm*pd/l,.45,1.5);pd=l;gs=99;return}const dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;gs+=Math.abs(dx)+Math.abs(dy);Q.gaz+=dx*.0062;Q.gpol=clamp(Q.gpol-dy*.0046,.16,1.62)});
 const up=e=>{const t=pt.delete(e.pointerId);pd=0;if(!pt.size)Q.kunci=0;if(t&&e.type==='pointerup'&&gs<7){const[W,H]=G3.ukuran();nd.set(e.clientX/W*2-1,1-e.clientY/H*2);ry.setFromCamera(nd,cam);const h=ry.intersectObjects(bagian.filter(b=>b.m.visible&&b.op>.5).map(b=>b.m),false)[0];if(h){const b=bagian.find(q=>q.m===h.object);if(b.l!=='t')ke(b.l)}}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('wheel',e=>{e.preventDefault();Q.zm=clamp(Q.zm*Math.exp(clamp(e.deltaY,-120,120)*.0013),.45,1.5);Q.diam=performance.now()},{passive:false})}
addEventListener('keydown',e=>{if(!Q.on)return;if(e.key==='Escape'){e.preventDefault();tutup();return}if(e.target.id!=='bdR'){if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();ke(lapis()+1)}if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();ke(lapis()-1)}}
 if(e.key==='Tab'){const f=[...$('bd').querySelectorAll('button,input')].filter(b=>b.offsetParent&&!b.disabled&&getComputedStyle(b).visibility==='visible'),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-bedah]');if(b){e.preventDefault();buka(b.dataset.bedah)}});
window.FGGBedah={rakit(f){LAIN=f;try{bangun()}finally{LAIN=null}},uk:{F0,F1,CB,RB,O,tangga},buka,tutup,ke,pindah,Q,get bagian(){return bagian},get LAP(){return LAP},berhenti,
 daftar(t,m){RUMAH[t]=m;$('bdW').innerHTML=Object.keys(RUMAH).map(k=>`<button type="button" data-t="${k}" aria-pressed="false">Tipe ${k}</button>`).join('')},
 alat:{buat,bata,kulit,potong,kotak,prx,bt,kusen,daunP,ubinLt,keramik,kloset,pp,lampu,kotakS,pl,batuBelah,genteng,arah,w,PU,PT,BT,BT2,BJ}};
})();
