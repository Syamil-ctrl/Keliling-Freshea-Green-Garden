// Bedah rumah tipe 62. Panggung, tombol, dan alatnya ada di bedah.js, berkas ini hanya berisi rumah dan teksnya.
// Struktur, pondasi, pipa, dan listrik mengikuti gambar kerja tipe 62 standar di tanah 5 x 10 m. Atap dan fasad coklat mengikuti gambar kerja dan foto Freesia C.
// Susunan ruang mengikuti denah brosur, sama dengan rumah contoh di Freesia C10. x dari sisi carport, z dari jalan ke belakang, lantai dasar 0,00 = y .2
(function(){
const BD=window.FGGBedah,G3=window.FGG3D;if(!BD||!BD.daftar||!G3)return;
const {T,hadap,lerp}=G3.alat,{buat:K,bata,kulit,potong,kotak,prx,bt,kusen,daunP,ubinLt,keramik,kloset,pp,lampu,kotakS,pl,batuBelah,genteng,arah,w,PU,PT,BT,BT2,BJ}=BD.alat;

const LAP=[
 {n:'Rumah jadi',s:[['Tipe','62, dua lantai'],['Fasad','Coklat, seperti Freesia C10'],['Kamar tidur','1 di bawah, 2 di atas'],['Kamar mandi','1 di tiap lantai']],t:'Geser untuk membuka rumah ini lapis demi lapis, dari genteng sampai pondasinya.',k:[.5,1.2,18.4,3.9,4.5]},
 {n:'Genteng',s:[['Penutup atap','Genteng metal berpasir, hitam'],['Puncak','Ditutup nok'],['Tepi samping','Dinding naik melewati genteng']],t:'Lapisan paling luar yang menahan panas dan hujan. Atap utamanya miring ke depan dan ke belakang, jadi air hujan tidak jatuh ke rumah sebelah.',k:[.78,.84,15.6,6.5,5.4]},
 {n:'Rangka atap',s:[['Kuda-kuda','Baja ringan profil C, jarak 1\u00a0m'],['Reng','Baja ringan'],['Dudukan toren','Dak beton di belakang']],t:'Kuda-kuda memikul genteng dan meneruskan bebannya ke balok keliling. Reng tempat genteng dipasang. Semuanya baja, jadi tidak dimakan rayap.',k:[.86,.98,14.6,6.3,5.4]},
 {n:'Plafon',s:[['Papan','Gypsum 9 mm'],['Area lembap','GRC 9 mm di teras, kamar mandi, dan area cuci'],['Rangka','Hollow 4 x 4 dan 2 x 4 cm']],t:'Menutup rangka atap, pipa air bersih, dan jalur kabel. Rangka hollow dipasang dulu, lalu papannya disekrup dari bawah.',k:[.8,.74,14.6,5.6,5.8]},
 {n:'Plester, aci, dan cat',s:[['Dinding','Plester, aci, lalu cat'],['Tebal jadi','13 cm'],['Warna','Krem dan coklat tua'],['Balkon','Pagar panel hitam bermotif']],t:'Bata diplester supaya rata, diaci sampai halus, baru dicat. Setelah lapisan ini, bata dan beton di dalamnya tidak terlihat lagi.',k:[.42,1.18,16.6,4,4.3]},
 {n:'Kusen, pintu, dan kaca',s:[['Kusen','Aluminium 3 inci, putih'],['Pintu utama','82 x 210 cm'],['Pintu kamar mandi','70 x 189 cm'],['Jendela','50 x 176 cm per daun']],t:'Kusen aluminium tidak dimakan rayap dan tidak memuai karena lembap, jadi daun jendela tetap mudah dibuka.',k:[.36,1.2,15.6,3.8,4.1]},
 {n:'Dinding bata ringan',s:[['Dinding','Bata ringan, tebal 10 cm'],['Atas pintu dan jendela','Balok lintel beton 13 x 5 cm']],t:'Ukurannya seragam sehingga pasangannya rapi, dan bobotnya lebih ringan daripada bata merah. Dinding mengisi ruang di antara kolom dan balok.',k:[.7,1.05,17,4,5]},
 {n:'Lantai dan sanitasi',s:[['Ruang dan kamar','Homogenous tile 60 x 60 cm'],['Tangga','30 x 60 cm'],['Lantai kamar mandi','Keramik 30 x 30 cm'],['Dinding kamar mandi','Keramik 25 x 40 cm'],['Dapur','Meja beton 200 x 60 cm, sink 1 lubang']],t:'Dengan dinding terbuka, susunan ruangnya terlihat: ruang keluarga, dapur, dan satu kamar di bawah, lalu dua kamar, kamar mandi, dan area cuci di atas.',k:[3.4,.78,17.4,3.6,5.3]},
 {n:'Pipa dan listrik',s:[['Air bersih','Pipa PVC 1/2 sampai 1 inci','#2f8fe0'],['Air kotor kloset','Pipa PVC 4 inci','#d9692c'],['Air bekas','Pipa PVC 3 inci, pipa tegak 2,5 inci','#8f979b'],['Listrik','2.200 VA, kabel dalam pipa','#f2c230'],['Saklar dan stop kontak','1,2 m dari lantai']],t:'Pompa menaikkan air ke toren di atas area cuci, lalu air turun ke tiap keran. Buangan kloset punya jalur sendiri ke septic tank di bawah carport.',k:[2.45,1,18.4,3.5,5]},
 {n:'Struktur beton',s:[['Kolom utama','13 x 25 cm di bawah, 13 x 20 cm di atas'],['Kolom praktis','13 x 13 cm'],['Balok lantai','15 x 25 cm'],['Mutu beton','K 225']],t:'Ini tulang rumahnya. Pelat dan balok memikul lantai atas, kolom meneruskan beban ke bawah, dan sloof mengikat semua kolom di atas pondasi.',k:[.75,1.06,17.2,3.5,5.1]},
 {n:'Pondasi',s:[['Di bawah kolom','Cakar ayam beton, 9 titik'],['Ukuran','80 x 80 cm di tengah, 50 x 80 cm di tepi'],['Kedalaman','1 m dari lantai rumah'],['Dinding pagar','Batu belah menerus']],t:'Cakar ayam menyebarkan beban kolom ke tanah. Di tepi kavling telapaknya dibuat sebelah, supaya tidak masuk ke tanah tetangga. Semuanya tertimbun setelah rumah jadi.',k:[.8,.86,14.4,-.3,5.1]}];
const TT=[[1,3.3,8.4,5.2],[2,1,7.7,7.8],[3,1.2,6.6,4.8],[4,1.5,7.7,3.2],[5,4.1,1.4,3.5],[6,0,4.9,7.6],[7,3,3.6,5],[8,1.4,3.2,5.8],[9,.06,2.2,5],[10,.3,-.7,3.6]];

/* ---------- ukuran (meter) ---------- */
const N=10,L=5,R=L-w,zT=2.5,zD=3.5,zS=4.5,zM=7,zK=8.9,zP=10,zB=zP-w,xB=2.45,xC=3.5,zH=8,F0=.2,F1=3.6,CB=3.2,RB=6.6,RT=6.8,RP=RB-.035, // RP: sisi bawah plafon lantai atas

 KR='#efe5d3',CK='#54372d',HT=['#3f4346','#383c3f','#45494c'],LT=['#d9d6ce','#d4d1c9','#dedbd4'],AB=['#b7b8b3','#adaea9'];
// kolom: x0,x1,z0,z1, tinggi atas, 1 = berpondasi cakar ayam, tinggi bawah
const KOL=[];
for(const x of[0,4.87]){for(const[z,f]of[[zT,0],[zD,1],[6.93,1],[9.75,1]])KOL.push([x,x+.13,z,z+.25,CB,f,-.1])}
for(const z of[zD,6.93])KOL.push([2.435,2.565,z,z+.25,CB,1,-.1]);KOL.push([2.375,2.625,9.87,zP,CB,1,-.1]);
{const kp=(y0,y1,A)=>{for(const[x,z]of A)KOL.push([x-.063,x+.063,z-.063,z+.063,y1,0,y0])},k2=(x,z)=>KOL.push([x-.063,x+.063,z-.1,z+.1,RB,0,F1]);
 kp(.15,CB,[[.05,8.95],[1.05,8.95],[2.5,8.95],[4.95,8.95],[1.05,7.05],[.05,4.55],[2.5,4.55],[3.55,2.565]]);
 for(const[x,z]of[[.05,3.6],[4.95,3.6],[2.5,3.6],[.05,7.05],[4.95,7.05],[1.7,7.05],[3.55,7.05],[4.95,8.35],[3.55,8.35],[.05,9.9]])k2(x,z);KOL.push([2.4,2.6,9.87,zP,RB,0,F1]);
 kp(F1,RB,[[3.55,9.95],[4.95,8.95],[3,3.55],[3,6.05],[1.7,6.05],[1,8.05],[1,9.95]])}

/* bukaan */
const O={pu:[2.64,3.46,F0,F0+2.14],jd:[3.66,4.62,F0+.38,F0+2.14],jk:[.4,.9,F0+.38,F0+2.14],pk:[1.5,2.3,F0,F0+2.14],wc:[7.2,7.9,F0-.03,F0+1.89],bl:[2.65,3.45,F0,F0+2.14],dj:[3.76,4.72,F0+1.1,F0+2.1],
 ba:[.55,1.03,F1+.22,F1+2.1],bd:[1.08,1.9,F1,F1+2.1],bb:[1.95,2.41,F1+.22,F1+2.1],ja:[3.66,4.2,F1+.38,F1+2.14],bv:[2.0,2.6,F1+1.9,F1+2.45],pm:[2.05,2.85,F1,F1+2.14],pa:[6.18,6.94,F1,F1+2.14],pb:[2.6,3.3,F1-.03,F1+1.89],pc:[7.2,7.9,F1-.03,F1+1.89]};
const DD=[ // ax, t0, a, b, y0, y1, bukaan, arah urai, plester dari, plester sampai, warna
 ['z',0,zT,zP,.15,CB,[],'kr',.02,F1,KR],['z',R,zT,zP,.15,CB,[],'kn',.02,F1,KR],['x',zB,w,R,.15,CB,[],'bk',.02,F1,KR],
 ['x',zD,xB+w,R,.15,CB,[O.pu,O.jd],'dp',.02,CB,KR],['x',zS,w,xB,.15,CB,[O.jk],'dp',.02,CB,KR],['x',zK,xB+w,R,.15,CB,[O.bl,O.dj],'bk',.02,CB,KR],
 ['z',xB,zD+w,zM+w,.15,CB,[],'dl',.02,CB],['x',zM,w,xB,.15,CB,[O.pk],'dl',F0,CB],['z',1,zM+w,9,.15,CB,[O.wc],'dl',F0,CB],['x',zK,w,1,.15,F0+1.45,[],'dl',F0,F0+1.45],['z',xB,zK,zB,.15,CB,[],'dl',.02,CB],
 ['z',0,zD,zP,F1,RB,[],'kr',F1,RT+.02,KR],['z',R,zD,9,F1,RB,[],'kn',F1,RT+.02,KR],['x',zB,w,xC+w,F1,RB,[O.bv],'bk',F1,RT+.02,KR],['x',zK,xC+w,R,F1,F1+1.1,[],'bk',F1-.1,F1+1.12,KR],['x',zD,w,R,F1,RB,[O.ba,O.bd,O.bb,O.ja],'dp',F1,RT+.02,KR],
 ['z',2.95,zD+w,6.1,F1,RP,[],'dl',F1,RP],['x',6,1.65,xC+w,F1,RP,[O.pm],'dl',F1,RP],['z',xC,6.1,zM,F1,RP,[O.pa],'dl',F1,RP],['x',zM,xC,R,F1,RP,[],'dl',F1,RP],['z',1.65,6.1,zM,F1,RP,[],'dl',F1,RP],['x',zM,w,1.75,F1,RP,[],'dl',F1,RP],
 ['x',zH,.95,xC,F1,RP,[O.pb],'dl',F1,RP],['z',.95,zH+w,zB,F1,RP,[],'dl',F1,RP],['z',xC,zM+w,zB,F1,RP,[O.pc],'dl',F1,RP]];

/* atap: bubungan melintang di z=zR, turun ke depan dan ke belakang. di atas area cuci atapnya berhenti di zN, lalu dak toren */
const zR=5.3,yR=8.55,mD=.74,mB=.33,ra=z=>z<zR?yR-(zR-z)*mD:yR-(z-zR)*mB,zN=7.3,at=.1,zd0=2.98,zd1=3.3,
 cx=1.48,gs=1.34,GY=6.86,GH=1.72,zG=3.2; // segitiga depan: tengah, setengah lebar, kaki, tinggi, bidang depan
const tepi=(a,b)=>Y=>[Math.max(a,zR-(yR-Y)/mD),Math.min(b,zR+(yR-Y)/mB)];

// anak tangga: 3 kipas, 2 lurus, 3 kipas, 4 lurus di sisi dinding, 3 kipas, lalu lantai atas
const tangga=()=>{const r=(F1-F0)/16,z0=9.05,z1=9.87,xa=2.4,xp=1.58,xq=.95,xw=.13,za=zH,zb=7.12,t=.577,kt=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],S=[],m=(xp+xq)/2;
 {const h=xa-xp;S.push([[xp,z0],[xa,z0],[xa,z0+h*t]],[[xp,z0],[xa,z0+h*t],[xa,z1],[xp+h*t,z1]],[[xp,z0],[xp+h*t,z1],[xp,z1]])}
 S.push(kt(m,xp,z0,z1),kt(xq,m,z0,z1));
 {const h=xq-xw,v=z1-z0;S.push([[xq,z0],[xq,z1],[xq-v*t,z1]],[[xq,z0],[xq-v*t,z1],[xw,z1],[xw,z0+h*t]],[[xq,z0],[xw,z0+h*t],[xw,z0]])}
 for(let i=0;i<4;i++){const s=(z0-za)/4;S.push(kt(xw,xq,z0-s*(i+1),z0-s*i))}
 {const h=xq-xw,v=za-zb;S.push([[xq,za],[xw,za],[xw,za-h*t]],[[xq,za],[xw,za-h*t],[xw,zb],[xq-v*t,zb]],[[xq,za],[xq-v*t,zb],[xq,zb]])}
 return S.map((P,i)=>{let A=0;P.forEach((p,j)=>{const q=P[(j+1)%P.length];A+=p[0]*q[1]-q[0]*p[1]});return{P:A<0?P.slice().reverse():P,y:F0+r*(i+1)}})};

function bangun(){const o=[0,0,0],sx=1.3,sz=1.9; // sx, sz: titik tengah septic tank
 /* 10 pondasi: telapak penuh di tengah, telapak sebelah di tepi kavling, batu belah di bawah dinding pagar */
 K(N,o,G=>{for(const k of KOL){if(!k[5])continue;const mx=(k[0]+k[1])/2,mz=(k[2]+k[3])/2,lb=k[1]-k[0]>.2,x0=lb?mx-.4:mx<1?0:mx>4?4.5:mx-.4,x1=lb?mx+.4:mx<1?.5:mx>4?5:mx+.4,z1=lb?zP:Math.min(zP,mz+.4),z0=lb?zP-.5:z1-.8;
   const p0=lb?mx-.15:mx<1?0:mx>4?4.8:mx-.1,p1=lb?mx+.15:mx<1?.2:mx>4?5:mx+.1,q1=Math.min(zP,lb?zP:mz+.15),q0=lb?zP-.2:q1-.3;
   G.bhn=11;G.box(x0-.02,x1+.02,-.95,-.85,z0-.03,z1+.02,'#c9ad7c');G.bhn=33;G.box(x0-.02,x1+.02,-.85,-.8,z0-.03,z1+.02,'#a9aaa4');G.bhn=32;G.box(x0,x1,-.8,-.6,z0,z1,BT);
   {const P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],V=[[p0,q0],[p1,q0],[p1,q1],[p0,q1]];for(let i=0;i<4;i++){const j=(i+1)%4;hadap(G,[[P[i][0],-.6,P[i][1]],[P[j][0],-.6,P[j][1]],[V[j][0],-.5,V[j][1]],[V[i][0],-.5,V[i][1]]],[(p0+p1)/2,-1.6,(q0+q1)/2],BT)}hadap(G,V.map(q=>[q[0],-.5,q[1]]),[mx,-3,mz],BT)}
   G.box(p0,p1,-.5,-.1,q0,q1,BT2);G.bhn=36;const X0=k[0]+.03,X1=k[1]-.03,Z0=k[2]+.03,Z1=k[3]-.03,XS=lb?[X0,mx,X1]:[X0,X1],ZS=lb?[Z0,Z1]:[Z0,mz,Z1];for(const x of XS)for(const z of ZS)G.cyl(x,z,.009,.009,-.12,.62,'#8a5a40',6);
   for(let y=0;y<.58;y+=.15){for(const z of[Z0,Z1])G.box(X0-.012,X1+.012,y,y+.01,z-.004,z+.004,'#7d523b');for(const x of[X0,X1])G.box(x-.004,x+.004,y,y+.01,Z0-.012,Z1+.012,'#7d523b')}}
  const j=batuBelah(G);j('z',0,1,.02,2.85,-.16);j('z',L,-1,.02,2.85,-.16);j('z',L,-1,7.6,9.15);j('x',zP,-1,2.98,4.42);
  G.bhn=11;G.box(-.75,5.75,-1.68,-1.5,-.65,10.65,'#8d6c49')});
 K('t',o,G=>{const a0=sx-.71,a1=sx+.71,c0=sz-.71,c1=sz+.71;for(const[a,b,c,d]of[[-.7,a0,-.6,10.6],[a1,5.7,-.6,10.6],[a0,a1,-.6,c0],[a0,a1,c1,10.6]]){G.bhn=11;G.box(a,b,-1.5,-.03,c,d,'#8f6e4b');G.bhn=6;G.box(a,b,-.03,0,c,d,'#7fb04e');G.bhn=33;G.box(Math.max(0,a),Math.min(L,b),0,.03,Math.max(0,c),Math.min(zP,d),'#b9b7ae')}});

 /* 9 struktur */
 K(9,o,G=>{G.bhn=32;const bx=(a,b,c,d,e,f,q)=>G.box(a,b,c,d,e,f,q||BT,true),s=.15;
  for(const k of KOL)bx(k[0],k[1],k[6],k[4],k[2],k[3],BT2);
  // sloof 15 x 25
  {const y0=-.1,y1=.15,u=(x,z0,z1,b)=>bx(x-.075,x+.075,b?-.25:y0,b?0:y1,z0,z1),v=(z,x0,x1,b)=>bx(x0,x1,b?-.25:y0,b?0:y1,z-.075,z+.075);
   u(.075,0,zD,1);u(L-.075,0,zD,1);u(.075,zD,zP);u(L-.075,zD,zP);u(2.5,zD,zP);u(2.5,zT,zD,1);u(1.05,7.05,8.95);v(zT+.075,s,L-s,1);v(zD+.075,2.5,L-s);v(zD+.075,s,2.42,1);v(zS+.075,s,L-s);v(7.05,s,L-s);v(8.95,s,L-s);v(zP-.075,s,L-s);
   bx(2.575,L-s,.06,.148,zD+s,8.88,'#b4b5b0');bx(s,2.425,.06,.148,zS+s,zP-s,'#b4b5b0')}
  // balok dan pelat lantai atas, berlubang di atas tangga dan halaman belakang
  {const y0=CB,y1=CB+.25,yr=CB+.12,u=(x,z0,z1,r)=>bx(x-(r?.065:.075),x+(r?.065:.075),r?yr:y0,y1,z0,z1),v=(z,x0,x1,r)=>bx(x0,x1,r?yr:y0,y1,z-(r?.065:.075),z+(r?.065:.075));
   u(.075,zD,zP);u(L-.075,zD,zP);u(2.5,zD+s,zP-s);v(zD+.075,s,L-s);v(7.05,s,L-s);v(zP-.075,s,L-s);v(zS+.075,s,L-s,1);v(5.8,s,L-s,1);v(8.95,1,xC+w,1);v(8.95,xC+w,L-s);u(1.05,7.12,zP-s,1);u(1.57,zD+s,7,1);u(3.55,zD+s,zP-s,1);
   for(const[a,b,c,d]of[[0,L,zD,7.12],[.97,3.62,7.12,zP],[3.62,L,7.12,9.02]])bx(a,b,y1,F1-.025,c,d);
   bx(0,L,CB,y1,zT,zT+s);for(const x of[0,2.425,3.475,L-s])bx(x,x+s,CB,y1,zT+s,zD);bx(0,L,y1,y1+.1,zT,zD)}
  // balok keliling atas, kanopi balkon, dak toren di atas area cuci
  {const y0=RB,y1=RT,u=(x,z0,z1)=>bx(x-.065,x+.065,y0,y1,z0,z1),v=(z,x0,x1)=>bx(x0,x1,y0,y1,z-.065,z+.065);
   u(.065,zD,zP);u(L-.065,zD,9);u(2.5,zD+.13,zP-.13);u(3.55,zD+.13,zP);v(zD+.065,.13,L-.13);v(zS+.065,.13,L-.13);v(5.8,.13,L-.13);v(7.05,.13,L-.13);v(zP-.065,.13,3.5);bx(3.6,L-.13,y0-.05,y1,8.28,8.43);
   bx(0,3.05,RB,RB+.1,zT,zD);bx(xC,L,RT,RT+.1,zN-.05,8.43)}
  // septic tank di lubang bawah carport
  {const h='#4a9166',B='#a5a39b',q=.7;for(const[a,b,c,d]of[[-q,q,-q,-q+.1],[-q,q,q-.1,q],[-q,-q+.1,-q+.1,q-.1],[q-.1,q,-q+.1,q-.1]])bx(sx+a,sx+b,-1.46,-.12,sz+c,sz+d,B);bx(sx-q,sx+q,-1.5,-1.46,sz-q,sz+q,B);
   G.cyl(sx,sz,.46,.5,-1.44,-1.25,h,24,false);G.cyl(sx,sz,.5,.5,-1.25,-.62,h,24,false);for(let k=0;k<3;k++)G.cyl(sx,sz,.515,.515,-1.18+k*.22,-1.13+k*.22,'#3d7c56',24,false);G.cyl(sx,sz,.5,.2,-.62,-.42,h,24,false);G.cyl(sx,sz,.2,.2,-.42,-.33,'#2f6243',18)}
  for(const t of tangga()){G.slab(t.P,t.y-.21,t.y-.012,BT2);G.cap(t.P.slice().reverse(),t.y-.21,BT2)}});

 /* 7 lantai, sanitasi, dapur, halaman */
 K(7,o,G=>{const ub=(...a)=>ubinLt(G,...a),kd=(...a)=>keramik(G,...a),kl=(...a)=>kloset(G,...a);
  ub(w,xB,zS+w,zM,F0,.6,LT,32);ub(xB+w,R,zD+w,zK,F0,.6,LT,32);ub(1.1,xB,zM+w,9.05,F0,.6,LT,32);ub(w,1,zM+w,zK,F0-.03,.3,HT,32);
  ub(w,2.95,zD+w,6,F1,.6,LT,32);ub(w,1.65,6,zM,F1,.6,LT,32);ub(3.05,R,zD+w,6,F1,.6,LT,32);ub(xC+w,R,6,zM,F1,.6,LT,32);ub(1.75,xC,6.1,zM+w,F1,.6,LT,32);ub(.97,xC,zM+w,zH,F1,.6,LT,32);
  ub(1.05,xC,zH+w,zB,F1-.03,.3,HT,32);ub(xC+w,R,zM+w,zK,F1-.03,.3,AB,33);ub(.05,3.02,zT+.08,zD,F1-.03,.6,AB,32);G.bhn=32;G.box(3.05,4.95,F1-.05,F1-.02,zT+.05,zD,'#c4c2ba');
  // keramik dinding kamar mandi 25 x 40: 2 m di sisi shower, 1,5 m di sisi kloset
  kd('z',w,zM+w+.02,7.95,F0,F0+2,1);kd('z',w,7.95,zK-.02,F0,F0+1.4,1);kd('z',1,7.95,zK-.02,F0,F0+1.4,-1);kd('x',zK,w+.03,.97,F0,F0+1.4,-1);kd('x',zM+w,w+.03,.97,F0,F0+2,1);
  kd('x',zB,1.08,xC-.03,F1,F1+1.75,-1);kd('z',1.05,zH+w+.02,zB-.03,F1,F1+1.75,1);kd('z',xC,zH+w+.02,zB-.03,F1,F1+1.75,-1);kd('x',zH+w,1.08,2.56,F1,F1+1.75,1);
  G.bhn=41;kl(w+.03,8.4,F0-.03,1,0);kl(2.5,zB-.03,F1-.03,0,-1);
  // shower dan keran
  G.bhn=36;const cr='#c9ced1';{const x=w+.03,z=7.5,y=F0;G.box(x+.02,x+.04,y+.95,y+1.95,z-.012,z+.012,cr);G.box(x+.02,x+.28,y+1.93,y+1.95,z-.01,z+.01,cr);G.cyl(x+.28,z,.08,.08,y+1.9,y+1.925,cr,12);G.box(x+.02,x+.08,y+.93,y+1,z-.05,z+.05,'#b9bfc2')}
  {const x=1.6,z=zB-.03,y=F1;G.box(x-.012,x+.012,y+1,y+2.05,z-.05,z-.03,cr);G.box(x-.01,x+.01,y+2.03,y+2.05,z-.3,z-.03,cr);G.cyl(x,z-.3,.09,.09,y+2,y+2.025,cr,14);G.box(x-.05,x+.05,y+.98,y+1.05,z-.09,z-.03,'#b9bfc2')}
  {const z=7.75;G.box(xC+w+.01,xC+w+.09,F1+.9,F1+.93,z-.012,z+.012,cr);G.cyl(xC+w+.09,z,.012,.012,F1+.82,F1+.93,cr,8)} // keran area cuci
  // meja dapur beton 200 x 60 dengan sink satu lubang
  {const a=R-.6,z0=zK-2,z1=zK,y=F0+.85,s0=z0+.4,s1=s0+.44,m=(s0+s1)/2;G.bhn=32;G.box(a,R,F0,y-.04,z0,z0+.1,'#eceae4');G.box(a,a+.05,y-.15,y-.04,z0+.1,z1,'#eceae4',true);G.bhn=41;for(const[u,v,e,f]of[[a-.01,R,z0-.01,s0],[a-.01,R,s1,z1],[a-.01,a+.1,s0,s1],[R-.12,R,s0,s1]]){G.box(u,v,y-.035,y,e,f,'#34383a',true)}
   G.bhn=36;G.box(a+.1,R-.12,y-.2,y-.18,s0,s1,'#aeb4b7',true);for(const[u,v,e,f]of[[a+.1,a+.11,s0,s1],[R-.13,R-.12,s0,s1],[a+.1,R-.12,s0,s0+.01],[a+.1,R-.12,s1-.01,s1]])G.box(u,v,y-.2,y-.01,e,f,cr);G.cyl(R-.07,m,.014,.014,y,y+.28,cr,8);G.box(R-.25,R-.06,y+.26,y+.28,m-.012,m+.012,cr);kd('z',R,z0,z1,y,y+.2,-1)}
  G.bhn=32;for(const t of tangga())G.slab(t.P,t.y-.012,t.y+.006,'#cfc9bc');
  // carport, teras, taman depan, halaman belakang
  const cp=['#b7b4ab','#aeaba2','#bebbb2','#a9a69d'];ub(.12,2.42,.1,zS-.03,.035,.3,cp,33);ub(2.42,3.55,.1,2.2,.035,.3,cp,33);
  G.bhn=33;G.box(2.5,3.55,.03,.12,2.2,zT,'#c9c9c4');G.box(2.45,R,.03,F0-.04,zT,zD-.02,'#cfcdc7');ub(2.45,R,zT,zD-.02,F0-.04,.6,AB,32);
  G.bhn=32;G.box(3.6,4.88,.03,.16,.12,2.42,'#e6e1d5');G.bhn=6;G.box(3.67,4.81,.16,.2,.19,2.35,'#7fb04e');G.bhn=null;for(let k=0;k<7;k++)G.blob(4.62,.36,.42+k*.29,.17,k%2?'#3f7f2c':'#5a9438',.9);G.blob(3.95,.36,1.9,.19,'#6aa53d',.85);G.blob(4.05,.34,.55,.15,'#3f7f2c',.85);
  G.bhn=32;G.box(0,w,.03,.5,.12,zT,KR);G.box(R,L,.03,.5,.12,zT,KR);
  ub(xB+w,3.6,zK+w,zB,.045,.3,AB,33);G.bhn=6;G.box(3.6,R,.03,.07,zK+w,zB,'#7fb04e');G.bhn=null});

 /* 8 pipa dan listrik: biru air bersih, jingga kloset, abu air bekas, kuning listrik.
    pipa di bawah lantai digambar sedikit naik supaya terlihat, jadi baru ditampilkan setelah lantainya dibuka */
 {const A='#2f8fe0',Kt='#d9692c',B='#8f979b',LS='#f2c230',yk=.2,yl=.075,yc=CB-.02,kn=R+w/2,kr=w/2,bk=zB+w/2,xl=4.72;
  K(8,o,G=>{const p=(P,t,c)=>pp(G,P,t,c);
   p([[.45,F0+.05,8.4],[.45,yk,8.4],[sx,yk,8.4],[sx,yk,zS-.05],[sx,yl,zS-.05],[sx,yl,2.75],[sx,-.5,2.75],[sx,-.5,sz+.5]],.052,Kt);p([[2.5,.5,9.8],[2.5,yk,9.8],[2.5,yk,8.4],[sx,yk,8.4]],.052,Kt);
   p([[sx,-.5,sz-.5],[sx,-.5,1],[sx,yl,1],[sx,yl,.26],[xl,yl,.26],[xl,yl,.1]],.045,Kt);
   p([[.24,yk,7.3],[.24,yk,zS-.05],[.24,yl,zS-.05],[.24,yl,.42],[xl,yl,.42]],.04,B);
   p([[xl,yl,9.65],[xl,yl,9.05],[xl,yk,9.05],[xl,yk,zD-.05],[xl,yl,zD-.05],[xl,yl,.1]],.04,B);p([[2.72,yl,bk],[2.72,yl,9.65],[xl,yl,9.65]],.04,B);p([[4.6,F0+.3,7.52],[4.6,yk,7.52],[xl,yk,7.52]],.034,B);p([[kn,.3,8.2],[kn,yk,8.2],[xl,yk,8.2]],.036,B)},false,7.02);
  K(8,o,G=>{const p=(P,t,c)=>pp(G,P,t,c),lamp=(...a)=>lampu(G,...a),kot=(...a)=>kotakS(G,...a);G.bhn=32;
   // toren di dak, pompa, sumur, dan bak kontrol di halaman belakang
   {const x=4.25,z=7.86,y=RT+.1;G.cyl(x,z,.34,.34,y+.02,y+.74,'#e0662a',20,false);G.cyl(x,z,.34,.13,y+.74,y+.86,'#e0662a',20,false);G.cyl(x,z,.14,.14,y+.86,y+.91,'#b94e1c',16);for(let k=1;k<4;k++)G.cyl(x,z,.352,.352,y+k*.18,y+k*.18+.03,'#cf5a22',20,false)}
   G.rbox(3.95,4.28,.08,.3,9.42,9.66,'#2d6db0',.04);G.cyl(4.2,9.54,.06,.06,.3,.4,'#24507f',12);p([[3.95,.2,9.54],[3.78,.2,9.54],[3.78,-.4,9.54]],.028,A);
   p([[4.12,.2,9.66],[4.12,.2,9.86],[3.66,.2,9.86],[3.66,7,9.86],[3.66,7,8.2],[4.25,7,8.2],[4.25,7.45,8.2],[4.25,7.45,8.05]],.02,A);
   G.box(4.5,4.88,.03,.13,9.48,9.86,'#a5a39b');G.box(4.56,4.82,.13,.136,9.54,9.8,'#5b5f5e');
   // air bersih turun dari toren: ke lantai bawah lewat atas plafon, ke lantai atas lewat dinding area cuci
   p([[4.55,7,7.86],[kn,7,7.86],[kn,yc,7.86]],.018,A);p([[kn,yc,7.86],[kn,F0+1.1,7.86],[kn,F0+1.1,7.52]],.014,A);p([[kn,yc,7.86],[kn,yc,7.05],[kr,yc,7.05],[kr,F0+.5,7.05],[kr,F0+.5,8.4]],.014,A);p([[kr,F0+.5,7.5],[kr,F0+1,7.5]],.014,A);p([[kr,F0+.5,7.05],[kr,F0+.5,3.95],[.2,F0+.5,3.95]],.014,A);p([[kn,yc,7.86],[kn,yc,9.4],[kn,F0+.8,9.4]],.014,A);
   p([[3.95,7,7.75],[3.55,7,7.75],[3.55,F1+.55,7.75],[3.55,F1+.55,bk],[1.6,F1+.55,bk],[1.6,F1+1,bk]],.016,A);
   // pipa tegak dari kamar mandi atas, area cuci, dan dak
   p([[2.5,F1-.05,9.5],[2.5,yc-.05,9.5],[2.5,yc-.05,9.8],[2.5,.3,9.8]],.052,Kt);p([[1.3,F1-.05,9.6],[1.3,yc-.04,9.6],[2.72,yc-.04,9.6],[2.72,yc-.04,bk],[2.72,.1,bk]],.04,B);p([[4.75,RT+.06,8.2],[kn,RT+.06,8.2],[kn,.3,8.2]],.036,B);p([[4.6,F1-.05,8.2],[kn,F1-.05,8.2]],.034,B);
   // listrik: meter di teras, MCB di balik dinding depan, lalu lampu, saklar, dan stop kontak sesuai denah
   const ya=CB-.05,yu=RB-.05,tl=.012,H=1.2,bg=F0+H,bu=F1+H,q=P=>p(P,tl,LS),xm=4.78,dz=zD+w/2;G.box(xm-.1,xm+.1,1.55,1.9,zD-.1,zD,'#d9dcda',true);G.box(xm-.07,xm+.07,1.68,1.84,zD-.106,zD-.1,'#3c4246');G.box(xm-.1,xm+.1,1.6,1.95,zD+w,zD+w+.07,'#eceeec',true);G.box(xm-.07,xm+.07,1.68,1.87,zD+w+.07,zD+w+.076,'#3c4246');
   q([[xm,1.75,dz],[xm,ya,dz],[xm,ya,4.65],[3.72,ya,4.65],[3.72,ya,8],[3.3,ya,8]]);lamp(3.72,ya,4.65);lamp(3.72,ya,6.1);lamp(3.3,ya,8);q([[3.72,ya,4.65],[3.72,ya,3]]);lamp(3.72,ya,3);
   q([[3.72,ya,4.9],[2.5,ya,4.9],[2.5,bg,4.9]]);kot(xB+w,bg,4.84,'z');kot(xB+w,bg,4.98,'z');q([[2.5,ya,4.9],[2.5,ya,5.8],[2.5,F0+.4,5.8]]);kot(xB+w,F0+.4,5.8,'z');
   q([[2.5,ya,5.8],[1.25,ya,5.8]]);lamp(1.25,ya,5.8);q([[1.25,ya,5.8],[1.25,ya,6.5],[1.9,ya,6.5]]);lamp(1.9,ya,6.5,.055);q([[1.3,ya,6.5],[1.3,ya,7.05],[1.3,bg,7.05]]);kot(1.24,bg,zM);kot(1.38,bg,zM);
   q([[3.3,ya,8],[1.05,ya,8],[1.05,bg,8]]);kot(1.1,bg,8.02,'z');kot(1.1,bg,8.16,'z');q([[1.05,2.6,8],[1.05,2.6,7.6],[.55,2.6,7.6]]);lamp(.55,2.6,7.6,.06);
   q([[3.72,ya,6.6],[kn,ya,6.6],[kn,F0+.4,6.6]]);kot(R,F0+.4,6.6,'z');q([[3.72,ya,8],[kn,ya,8],[kn,ya,8.6],[kn,bg,8.6]]);kot(R,bg,8.6,'z');
   // lantai atas
   q([[2.5,ya,4.9],[3,ya,4.9],[3,yu,4.9]]);q([[3,yu,4.9],[1.4,yu,4.9],[1.4,yu,3]]);lamp(1.4,yu,4.9);lamp(1.4,yu,3);q([[1.4,yu,4.9],[.8,yu,4.9],[.8,yu,6.5]]);lamp(.8,yu,6.5,.055);q([[3,yu,4.9],[4,yu,4.9]]);lamp(4,yu,4.9);q([[4,yu,4.9],[4.25,yu,4.9],[4.25,yu,7.7]]);lamp(4.25,yu,6.55,.055);lamp(4.25,yu,7.7,.06);
   q([[3,yu,5.5],[3,bu,5.5]]);kot(2.95,bu,5.44,'z');kot(2.95,bu,5.58,'z');kot(3.05,bu,5.44,'z');kot(3.05,bu,5.58,'z');q([[3,yu,4.9],[3,yu,7.4],[2.6,yu,7.4],[2.6,yu,9]]);lamp(2.6,yu,7.4);lamp(2.6,yu,9,.06);q([[2.6,yu,7.4],[.5,yu,7.4],[.5,yu,8.6]]);lamp(.5,yu,8.6);
   q([[2.45,yu,7.4],[2.45,yu,8.05],[2.45,bu,8.05]]);kot(2.38,bu,zH);kot(2.5,bu,zH);q([[3.55,yu,7.4],[3.55,bu,7.4]]);q([[3,yu,7.4],[3.55,yu,7.4]]);q([[.8,yu,3.9],[.3,yu,3.9],[.3,yu,3.55],[.3,RB-.3,3.55]]);kot(.3,RB-.3,zD+w)})}

 /* 6 dinding bata ringan */
 for(const k of['kr','kn','bk','dp','dl'])K(6,arah(k,1.9),G=>{const b=(...a)=>{while(a.length<8)a.push(undefined);bata(G,...a,KOL)};for(const d of DD)if(d[7]===k)b(d[0],d[1],d[2],d[3],d[4],k==='dl'?d[5]-.012:d[5],d[6]);
  if(k==='kr')b('z',0,zD,zP,RT,yR+.08,[],tepi(zD,zP));
  if(k==='kn'){b('z',R,zD,zN+w,RT,yR+.08,[],tepi(zD,zN+w));b('z',R,zN+w,9,RT,RT+.4,[])}
  if(k==='bk'){b('x',zB,w,xC+w,RT,ra(zP)-.07,[]);b('x',8.35,xC+w,R,RT+.1,RT+.4,[])}
  if(k==='dl'){b('x',zN,xC+w,R,RT,ra(zN)-.07,[]);b('z',xC,zN,zB,RT,ra(zN)-.07,[],Y=>[zN,Math.min(zB,zR+(yR-.07-Y)/mB)])}
  if(k==='dp'){b('z',2.93,zT+.04,zD,F1,F1+.85,[]);b('x',zG,cx-gs,cx+gs,GY,GY+GH-.08,[],y=>[cx-gs*(1-(y-GY)/GH),cx+gs*(1-(y-GY)/GH)])}
  // balok lintel di atas bukaan
  G.bhn=32;for(const d of DD)if(d[7]===k)for(const q of d[6])if(d[5]-q[3]>.12)kotak(G,d[0],Math.max(d[2],q[0]-.12),Math.min(d[3],q[1]+.12),q[3],q[3]+.05,d[1]-.002,d[1]+w+.002,BT2,true)});

 /* 5 kusen, pintu, kaca */
 K(5,arah('dp',3.3),(G,g)=>{const z=zD+.03;daunP(G,'x',O.pu,z,'#f4f2ec','#6d7f87');kusen(G,g,O.jd,z,2,F0+1.0,F1);kusen(G,g,O.jk,zS+.03,1,F0+1.0,F1);kusen(G,g,O.ba,z,1,F1+.95,F1);kusen(G,g,O.bb,z,1,F1+.95,F1);kusen(G,g,O.bd,z,1,0,F1);kusen(G,g,O.ja,z,1,F1+1,F1);
  G.bhn=36;G.box(O.bd[0]+.07,O.bd[0]+.1,F1+.95,F1+1.15,z-.09,z+.09,'#b9bfc1')},true);
 K(5,arah('bk',3.3),(G,g)=>{const z=zK+.05;kusen(G,g,O.bl,z,1,0,F1);G.box(O.bl[0]+.07,O.bl[0]+.1,F0+.95,F0+1.15,z-.09,z+.09,'#b9bfc1');kusen(G,g,O.dj,z,2,0,F1);kusen(G,g,O.bv,zB+.05,1,0,F1)},true);
 K(5,o,G=>{daunP(G,'z',O.wc,1.05,'#dfe2e0');daunP(G,'x',O.pk,zM+.05,'#c9b9a0');daunP(G,'x',O.pm,6.05,'#c9b9a0');daunP(G,'z',O.pa,xC+.05,'#c9b9a0');daunP(G,'x',O.pb,zH+.05,'#dfe2e0');daunP(G,'z',O.pc,xC+.05,'#dfe2e0')});

 /* 4 plester, aci, cat, dan hiasan fasad */
 for(const k of['kr','kn','bk','dp','dl'])K(4,arah(k,k==='dp'?4.9:2.9),G=>{G.bhn=32;const e=.015;for(const d of DD)if(d[7]===k){const l=d[0]==='z'&&k!=='dl';kulit(G,d[0],d[1],d[2]-(l?e:0),d[3]+(l?e:0),d[8],d[9],d[6],d[10]||PU,e)}
  const h2=(a,b,c,d,f,g,q)=>G.box(a,b,c,d,f,g,q||KR,true),pr=.17; // pr: dinding samping naik melewati genteng
  // selubung kolom utama yang menonjol dari dinding
  for(const c of KOL)if(c[6]<0&&(k==='kr'&&c[1]<1||k==='kn'&&c[0]>4))h2(k==='kr'?w:c[0]-e,k==='kr'?c[1]+e:R,.02,CB,c[2]-e,c[3]+e);
  if(k==='dl')for(const c of KOL)if(c[5]&&c[0]>2&&c[0]<3&&c[3]<9)h2(c[0]-e,c[1]+e,.02,CB,c[2]-e,c[3]+e,PU);
  if(k==='dl')for(const c of KOL)if(c[6]===F1&&c[3]-c[2]>.15)h2(Math.max(0,c[0]-.004),Math.min(L,c[1]+.004),F1,RP,c[2]-.004,Math.min(zP,c[3]+.004),PU);
  const sisi=(x0,x1,zb)=>prx(G,[[zD-.1,RT-.02],[zD-.1,ra(zD-.1)+pr],[zR,yR+pr+.04],[zb,ra(zb)+pr],[zb,RT-.02]],x0,x1,KR);
  if(k==='kr')sisi(-e,w+e,zP+e);if(k==='kn'){sisi(R-e,L+e,zN+w+e);h2(R-e,L+e,RT,RT+.46,zN+w+e,9+e)}
  if(k==='bk'){h2(w,xC+w+e,RT,ra(zP)-.02,zB-e,zP+e);h2(xC+w,R,RT+.1,RT+.46,8.35-e,8.45+e);h2(2.45,3.65,F0+2.34,F0+2.43,zK+w,zK+w+.5)} // tepi dak dan topian pintu belakang
  if(k==='dl'){h2(xC+w,R,RT+.1,ra(zN)-.02,zN-e,zN+w+e);prx(G,[[zN,RT],[zN,ra(zN)-.02],[zP,ra(zP)-.02],[zP,RT]],xC-e,xC+w+e,KR)}
  if(k==='dp'){const zu=zD-.055;
   // lantai balkon, tiang teras, dinding coklat, kanopi
   h2(-e,L+e,CB-.02,F1-.015,zT-.02,zT+.17);h2(w,R,CB-.04,CB-.005,zT,zS);h2(3.47,3.63,.05,CB,zT-.015,zT+.145);h2(-e,L+e,CB-.02,F1-.05,zT+.17,zD-.01);
   {let x=0;const y0=F1-.03,y1=RT+.02,f=(a,b,c,d)=>{if(b-a>.004&&d-c>.004)G.box(a,b,c,d,zu,zD-.01,CK,true)};for(const q of[O.ba,O.bd,O.bb,O.ja]){f(x,q[0],y0,y1);f(q[0],q[1],y0,q[2]);f(q[0],q[1],q[3],y1);x=q[1]}f(x,L,y0,y1)}
   h2(-e,3.065,RB-.03,RB+.12,zT-.02,zD);h2(3.065,L+e,RT-.04,RT+.05,zd0+.06,zD);
   prx(G,[[zd0+.07,RT-.04],[zd0+.07,ra(zd0+.07)],[zD,ra(zD)],[zD,RT-.04]],2.88,2.91,KR);h2(w,cx-gs+.05,RB+.1,RT+.12,zG+.02,zD,CK);
   // bingkai jendela balkon dengan lengkung, dan bingkai jendela tinggi
   const zf=zu-.05,yt=O.bd[3],b=(a,b,c,d,z)=>G.box(a,b,c,d,z||zf,zu,PT,true);b(.45,.55,F1-.02,yt);b(2.41,2.51,F1-.02,yt);b(.45,.55+.5,F1-.02,O.ba[2]);b(1.93,2.51,F1-.02,O.bb[2]);b(1.03,1.08,F1,yt);b(1.9,1.95,F1,yt);b(.38,2.58,yt,yt+.1,zf-.05);G.arch(cx,yt+.08,.52,zf-.03,zu,PT,18);G.arch(cx,yt+.08,.38,zf-.045,zf-.03,'#dcd9d0',18);
   {const q=O.ja;b(q[0]-.1,q[0],q[2]-.06,q[3]);b(q[1],q[1]+.1,q[2]-.06,q[3]);b(q[0]-.16,q[1]+.16,q[3],q[3]+.12,zf-.05);b(q[0]-.14,q[1]+.14,q[2]-.12,q[2],zf-.04)}
   for(const[q,z]of[[O.jd,zD],[O.jk,zS]]){G.box(q[0]-.07,q[1]+.07,q[2]-.07,q[2],z-.09,z,PT,true);G.box(q[0]-.05,q[1]+.05,q[3],q[3]+.05,z-.05,z,PT,true)}
   // pagar balkon: panel hitam bermotif, dinding kecil di ujungnya
   h2(2.93-e,3.03+e,F1-.05,F1+.94,zT+.02,zD-.01);{const z=zT+.03,x0=.12,x1=2.92,y0=F1+.02,H=.82;G.bhn=36;G.box(x0,x1,y0,y0+H,z,z+.05,'#1f2224',true);G.box(x0,x1,y0+H,y0+H+.07,z-.02,z+.07,'#34393c',true);const q=t=>x1-t*(x1-x0),ln=(a,b,c,d)=>G.beam([q(a),y0+.04+b*(H-.08)],[q(c),y0+.04+d*(H-.08)],.026,z-.016,z,'#a3a9ac');
    [[0,.3,.1,.3],[.1,.3,.2,.75],[.2,.75,.42,.75],[.42,.75,.52,.35],[.52,.35,.72,.35],[.72,.35,.82,.8],[.82,.8,1,.8],[0,.65,.07,.65],[.07,.65,.15,.98],[.3,.02,.38,.38],[.38,.38,.46,.02],[.6,.98,.66,.62],[.66,.62,.76,.98],[.86,.02,.93,.4],[.93,.4,1,.4]].forEach(a=>ln(...a));G.bhn=32}
   // segitiga depan coklat berlis putih, dengan jendela kecil
   const z0=zG-.04;G.prism([[cx-gs-.02,GY-.05],[cx+gs+.02,GY-.05],[cx,GY+GH]],z0,zG+w+.02,CK);for(const s of[1,-1]){const a=[cx+s*(gs+.1),GY-.13],c=[cx,GY+GH+.13];G.prism([a,c,[c[0],c[1]-.24],[a[0]-s*.18,a[1]]],z0-.12,zG+w+.06,PT)}
   {const y=GY+.18;b(cx-.26,cx+.26,y,y+.74,z0-.06);b(cx-.33,cx+.33,y+.72,y+.81,z0-.1);b(cx-.33,cx+.33,y-.07,y+.02,z0-.1);for(const s of[-1,1])G.box(cx+(s<0?-.2:.02),cx+(s<0?-.02:.2),y+.07,y+.67,z0-.075,z0-.06,'#5a6c74',true)}}});

 /* 3 plafon: papan dan rangka hollow */
 {const a=w+.02,b=R-.02;K(3,[0,1.35,0],pl(RB-.03,[[a,2.93,zD+a,5.98],[a,1.63,5.98,zM-.02],[3.07,b,zD+a,5.98],[xC+a,b,5.98,zM-.02],[1.77,xC-.02,6.12,zM+a],[.97,xC-.02,zM+a,zH-.02],[a,.93,zM+a,zB-.02],[1.07,xC-.02,zH+a,zB-.02,1],[xC+a,b,zM+a,8.26,1]]));
 K(3,o,pl(CB-.03,[[a,xB-.02,zS+a,zM-.02],[xB+a,b,zD+a,zK-.02],[1.12,xB-.02,zM+a,8.98],[xB+a,b,zT+.2,zD-.02,1]]))}

 /* 2 rangka atap baja ringan: kuda-kuda tiap 1 m dari depan ke belakang, reng melintang */
 K(2,[0,2.5,0],G=>{G.bhn=36;const yb=RT+.05,P0=[3.15,3.75,4.5,5.3,6.1,6.9,7.7,8.5,9.2,9.8],PC='#aeb5b9',tb=(a,b,x,t=.055)=>{bt(G,a,b,t,x,BJ);bt(G,a,b,.012,x-.012,PC,.059)};
  for(const x of[.98,1.98,2.98,3.98]){const pd=x>3.5,ze=pd?zN-.04:9.86,zb=pd?zN-.06:9.8,P=(pd?[3.15,3.75,4.5,5.3,6.1,6.8,zN-.06]:P0).map((z,i)=>i?z:x<2.85?3.4:z),zf=x<2.85?3.34:zd0+.04;tb([P[0],yb],[zb,yb],x);tb([zf,ra(zf)-.03],[zR,yR-.03],x);tb([zR,yR-.03],[ze,ra(ze)-.03],x);for(let i=0;i<P.length-1;i++){const m=(P[i]+P[i+1])/2,y=ra(m)-.05;tb([P[i],yb],[m,y],x,.04);tb([m,y],[P[i+1],yb],x,.04)}tb([zb,yb],[zb,ra(zb)-.05],x,.04)}
  const rg=(z,x0,x1)=>{const y=ra(z);G.box(x0,x1,y+.005,y+.035,z-.02,z+.02,'#c9cfd2',true)};for(let i=0;i<8;i++){const z=zd0+.04+i*.32;rg(z,z<zd1?2.86:w+.02,R-.02)}for(let z=zR+.05;z<9.84;z+=.325)rg(z,w+.02,z>zN-.03?xC-.02:R-.02);
  // rangka segitiga depan
  const p=(a,b,z,t=.055)=>{G.beam(a,b,t,z,z+.035,BJ);G.beam(a,b,.012,z-.012,z+.047,PC)},yg=GY+.08,yp=GY+GH-.1;for(const z of[3.36,3.9]){const f=z>3.5?.62:1,a=[cx-(gs-.14)*f,lerp(yp,yg,f)],b=[cx+(gs-.14)*f,lerp(yp,yg,f)],m=[cx,yp];p(a,m,z);p(m,b,z);p(a,b,z);p([cx,a[1]],m,z,.04)}
  bt(G,[3.3,yp],[zR,yp],.05,cx-.02,BJ,.04);for(let i=0;i<7;i++){const u=.08+i*.14,y=lerp(GY+.02,yp+.04,u),zv=zR-(yR-y)/mD;for(const s of[-1,1])bt(G,[3.24,y],[Math.max(3.3,zv),y],.03,cx+s*(gs-.03)*(1-u)-.018,'#c9cfd2')}});

 /* 1 genteng */
 K(1,[0,4,0],G=>{const ub=(...a)=>genteng(G,...a),X0=w+.02,X1=R-.02,mn=(x0,x1,ze)=>(u,v)=>[lerp(x0,x1,v),lerp(ra(ze),yR,u)+at,lerp(ze,zR,u)],zB1=9.88,zB2=zN-.02;
  ub(mn(X0,2.86,zd1),7,8);ub(mn(2.86,X1,zd0),8,6);ub(mn(X0,xC-.02,zB1),14,10);ub(mn(xC-.02,X1,zB2),6,4);
  const y0=GY+.02,y1=yR+at-.02,zf=zG+w+.07;for(const s of[-1,1])ub((u,v)=>{const y=lerp(y0,y1,u);return[cx+s*(gs+.06)*(1-u),y,lerp(zf,Math.max(zf+.02,zR-(yR+at-y)/mD),v)]},8,5);
  // nok puncak dan nok segitiga depan
  G.bhn=4;const nk='#30353b',yn=yR+at;for(const s of[-1,1]){hadap(G,[[X0,yn+.085,zR],[X1,yn+.085,zR],[X1,yn-(s<0?.07:.02),zR+s*.17],[X0,yn-(s<0?.07:.02),zR+s*.17]],[2.5,yn-3,zR-s],nk);hadap(G,[[cx,y1+.08,zf-.02],[cx,y1+.08,zR],[cx+s*.15,y1-.11,zR],[cx+s*.15,y1-.11,zf-.02]],[cx-s,y1-3,4],nk)}
  // lis penutup di ujung bawah genteng
  for(const[x0,x1,z]of[[X0,xC-.02,zB1],[xC-.02,X1,zB2],[2.84,X1,zd0]]){const y=ra(z)+at;const d=z===zd0?0:.05;G.box(x0,x1,y-.12,y+.045,z-.015,z+.015+d,nk,true)}prx(G,[[zd0,ra(zd0)+at-.09],[zd0,ra(zd0)+at+.045],[zd1+.3,ra(zd1+.3)+at+.045],[zd1+.3,ra(zd1+.3)+at-.09]],2.83,2.87,nk);
  // sisi bawah genteng supaya tidak tembus saat terangkat
  G.bhn=36;const bw=(x0,x1,ze)=>hadap(G,[[x0,ra(ze)+at-.03,ze],[x1,ra(ze)+at-.03,ze],[x1,yR+at-.03,zR],[x0,yR+at-.03,zR]],[(x0+x1)/2,20,zR],'#6b7278');bw(X0,2.86,zd1);bw(2.86,X1,zd0);bw(X0,xC-.02,zB1);bw(xC-.02,X1,zB2)})
}

BD.daftar(62,{j:'Tipe 62, fasad coklat',LAP,TT,bangun,ox:-2.5,oz:-5.4,u:[.66,1.08,28.5,4.4,4.8],r:17});
})();
