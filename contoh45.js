// Rumah contoh tipe 45: berdiri di kavling Chrysanthemum 7, bisa dimasuki lewat tur interior dan Keliling sendiri.
// Pilih kavling yang TIDAK sedang dijual (status 1 atau 2), sama seperti rumah contoh 62 di Freesia C10. Kavling yang dijual selalu dilihat dari luar.
// Dinding, kusen, lantai, tangga, dan atap diambil dari bedah.js (ukuran gambar kerja). Perabot mengikuti denah brosur.
// Untuk memindah rumah contoh ini ke kavling tipe 45 lain, ganti KAVLING (paling pas di kavling berlebar 4 m).
(function(){
const G3=window.FGG3D,BD=window.FGGBedah;if(!G3||!G3.alat||!BD||!BD.rakit)return;
const KAVLING='Chrysanthemum 7',{T,Geo,patch,hadap,lerp,C}=G3.alat,{F0,F1,CB,RB,O,tangga}=BD.uk,NAIK=.05;
// sudut pandang tur: p posisi mata, l arah pandang (x dari sisi pintu utama, tinggi, z dari jalan)
const SPOT={teras:{p:[2.75,1.7,.7],l:[1.3,1.75,4.6]},tamu:{p:[1.75,1.72,4.95],l:[1.0,1.05,7.4]},dapur:{p:[2.3,1.72,6.75],l:[.75,1.15,8.7]},tangga:{p:[1.15,1.72,7.35],l:[3.3,1.65,5.1]},wc:{p:[3.5,1.68,8.35],l:[3.46,.75,6.4]},
 utama:{p:[2.6,4.95,5.3],l:[.85,4.0,3.6]},kerja:{p:[2.3,5.0,3.28],l:[3.5,4.1,4.35]},anak:{p:[1.62,4.95,6.55],l:[.65,4.0,8.6]},mandi:{p:[2.2,4.98,7.84],l:[3.35,4.0,8.55]},balkon:{p:[2,4.95,2.75],l:[2.5,3.9,-6]}};
G3.contoh45={kavling:KAVLING,bangun(d,i,s,scene,glass,PADAT,ubahS){
 const P=G3.pairs(d.p),bl=P.filter(q=>q[1]>5),mz=bl.reduce((a,q)=>a+q[1]/bl.length,0),mx=bl.reduce((a,q)=>a+q[0]/bl.length,0),a=d.a-Math.atan2(mx,mz),c=Math.cos(a),n=Math.sin(a),zo=.05,ox=d.o[0]-2*c-zo*n,oz=d.o[1]-2*n+zo*c;
 const wp=(x,y,z)=>new T.Vector3(ox+x*c-z*n,y+NAIK,oz+x*n+z*c),lokal=(x,z)=>{const X=x-ox,Z=z-oz;return{X:X*c+Z*n,Y:-X*n+Z*c}};
 const baru=(o,y0,rek)=>{const G=new Geo();G.ringan=1;G.tinggi=1;G.rek=rek?1:0;G.id=i;G.s=s+o;G.y0=y0;G.frame(ox,oz,a,NAIK);return G};
 const pad=(x0,x1,z0,z1,y0,y1,m)=>{const p=(x,z)=>{const v=wp(x,0,z);return[v.x,v.z]};PADAT.push({p:[p(x0,z0),p(x1,z0),p(x1,z1),p(x0,z1)],y0:y0+NAIK,y1:y1+NAIK,r:0,m:m||0,i})};
 const M=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.82})),M2=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.6})),mats=[M,M2],inner=new T.Group();
 /* ---------- cangkang dari bedah.js ---------- */
 const luar=baru(0,.07),kaca=baru(.05,.07);
 BD.rakit((l,v,f)=>{if(![1,4,5,7,9].includes(l))return;const o={9:.012,7:.02,4:.03,5:.05,1:.06}[l];
  for(const q of[luar,kaca]){q.s=s+o;q.y0=l===1?6.5:.07;q.rek=l===4||l===5?1:0;q.bhn=null}const n0=luar.m.length;f(luar,kaca);
  // beton yang terlihat dari dalam (sisi tangga, ujung kolom) sudah diplester dan dicat; kloset dan meja dapur polos
  const ct=new T.Color('#e3ddd0');for(let k=n0;k<luar.m.length;k++){if(l===9){luar.c[k*3]=ct.r;luar.c[k*3+1]=ct.g;luar.c[k*3+2]=ct.b;luar.m[k]=32}else if(luar.m[k]===41)luar.m[k]=32}});
 luar.rek=kaca.rek=0;luar.bhn=null;
 const PU='#f7f5f0',b=(Q,x0,x1,y0,y1,z0,z1,cl)=>Q.box(x0,x1,y0,y1,z0,z1,cl,true);
 // plafon, tepi lubang tangga
 luar.bhn=32;luar.s=s+.03;luar.y0=.07;for(const[y,L]of[[CB-.03,[[.12,2.94,4.6,8.74],[3.06,3.89,7.76,8.74]]],[RB-.03,[[.11,3.89,3.11,4.5],[.11,2.94,4.48,5.6],[.11,1.94,5.7,8.74],[2.06,3.89,6.3,7.64],[2.06,2.94,5.7,6.32],[3.06,3.89,4.6,6.32],[2.06,3.89,7.76,8.74]]]])for(const[x0,x1,z0,z1]of L){b(luar,x0,x1,y,y+.015,z0,z1,'#f4f2ec');for(const[p,q,r,t]of[[x0,x1,z0,z0+.05],[x0,x1,z1-.05,z1],[x0,x0+.05,z0,z1],[x1-.05,x1,z0,z1]])b(luar,p,q,y-.05,y,r,t,'#ffffff')}
 b(luar,2.925,3.052,2.965,F1-.004,4.6,7.66,PU);b(luar,2.95,3.9,2.965,F1,4.5,4.668,PU);b(luar,3.05,3.9,2.985,F1-.01,7.615,7.66,PU);
 // pintu balkon: dua sisi mati, tengah terbuka
 {const[x0,x1,y0,y1]=O.bk,z=3.03,t=.05,m0=x0+.6,m1=x1-.6,pt='#ffffff';luar.s=s+.05;luar.rek=1;const f=(p,q,u,v)=>b(luar,p,q,u,v,z-.05,z+.05,pt);f(x0,x0+t,y0,y1);f(x1-t,x1,y0,y1);f(m0-t,m0,y0,y1);f(m1,m1+t,y0,y1);f(x0,x1,y1-t,y1);for(const[p,q]of[[x0+t,m0-t],[m1+t,x1-t]]){f(p,q,y0,y0+t);f(p,q,y0+1.05,y0+1.1);kaca.rek=1;kaca.box(p,q,y0+t,y1-t,z-.006,z+.006,'#ffffff',true);kaca.rek=0}luar.rek=0;
  const u=m1-.02,g=(y,Y,p,q)=>b(luar,u,u+.04,y,Y,p,q,pt),e=3.1,h=e+m1-m0-.02;g(y0+.02,y0+.07,e,h);g(y1-.1,y1-.05,e,h);g(y0+.02,y1-.05,e,e+.05);g(y0+.02,y1-.05,h-.05,h);g(y0+1.05,y0+1.1,e,h);kaca.box(u+.014,u+.026,y0+.07,y1-.1,e+.05,h-.05,'#ffffff',true)}
 luar.bake=1;const mL=luar.mesh(M,true);scene.add(mL);
 const kJauh=kaca.mesh(glass.material,false);{const q=kJauh.geometry.attributes.color,w=new T.Color(C.kaca);for(let k=0;k<q.count;k++)q.setXYZ(k,w.r,w.g,w.b)}scene.add(kJauh);
 const km=new T.MeshStandardMaterial({color:'#cfe3ea',transparent:true,opacity:.16,roughness:.05,metalness:.1,side:T.DoubleSide,depthWrite:false});mats.push(km);{const m=new T.Mesh(kJauh.geometry,km);m.frustumCulled=false;inner.add(m)}
 /* ---------- lantai dan benda padat untuk mode jalan ---------- */
 pad(.05,3.95,4.45,8.85,0,F0+.01);pad(.1,1.5,3.3,4.5,0,F0-.03);pad(.1,3.9,8.85,9.95,0,.06);
 for(const q of[[0,4,2.98,4.6],[0,2.97,4.5,7.72],[0,4,7.65,8.85],[.5,3.5,2.15,3.05]])pad(...q,3,F1+.01);
 pad(2.9,3.09,6.95,7.66,3,F1+.01,2); // bordes: menutup celah 8 cm antara anak tangga teratas dan lantai atas, tanpa ini pejalan tersangkut di ujung tangga
 {const Z=tangga();for(const t of Z)PADAT.push({p:t.P.map(q=>{const v=wp(q[0],0,q[1]);return[v.x,v.z]}),y0:t.y-.2+NAIK,y1:t.y+NAIK,r:0,m:2,i})}
 pad(.1,2.31,8.14,8.75,F0,F0+.86,1);pad(3.24,3.66,6.27,6.95,F0,F0+.5,1);pad(3.2,3.9,8.12,8.54,F1,F1+.5,1);pad(0,.44,.28,2.42,0,1.2,1);
 /* ---------- perabot ---------- */
 const I=baru(.075,.1,1);I.polos=1;const r=(x0,x1,y0,y1,z0,z1,cl,q)=>I.rbox(x0,x1,y0,y1,z0,z1,cl,q),B=(x0,x1,y0,y1,z0,z1,cl)=>I.box(x0,x1,y0,y1,z0,z1,cl),hias=f=>{I.rek=0;f();I.rek=1},kn='#d3a868',kd='#b0733f',tua='#6b5138',krem='#e6e1d6';
 const daunan=(x,y,z,q,n=9)=>hias(()=>{for(let k=0;k<n;k++){const t=k*2.4,e=q*(.35+.65*((k*7)%5)/5);I.blob(x+Math.cos(t)*e*.6,y+q*(.2+((k*3)%5)*.22),z+Math.sin(t)*e*.6,q*.42,k%2?'#4d8c34':'#5d9a3e',1.1)}});
 // sofa tiga dudukan di dinding, karpet anyam, meja kayu
 {const x=.13,z0=5.72,z1=7.62,w3=(z1-z0-.36)/3;r(x,.93,F0+.06,.44,z0,z1,'#d8d2c6',.04);r(x,x+.22,.42,.96,z0,z1,krem,.07);r(x,.93,.42,.68,z0,z0+.18,krem,.06);r(x,.93,.42,.68,z1-.18,z1,krem,.06);
  hias(()=>{for(let k=0;k<3;k++){const a0=z0+.18+k*w3;r(x+.22,.95,.42,.58,a0+.006,a0+w3-.006,'#efe9de',.05);r(x+.18,x+.36,.56,.96,a0+.05,a0+w3-.05,'#efe9de',.07)}r(.42,.58,.58,.94,z0+.22,z0+.62,'#7f8f6a',.06);r(.42,.58,.58,.94,z1-.62,z1-.22,'#c98d5a',.06);
   I.cyl(1.52,6.66,.74,.74,F0+.012,F0+.024,'#c9a877',32);I.cyl(1.52,6.66,.58,.58,F0+.024,F0+.03,'#b8935f',32);I.cyl(1.52,6.66,.4,.4,F0+.03,F0+.034,'#cdb084',32)});
  I.cyl(1.45,6.55,.3,.3,.53,.575,kd,26);hias(()=>{I.cyl(1.45,6.55,.05,.05,F0,.53,'#4b3a2a',8);I.cyl(1.45,6.55,.19,.17,F0+.03,.24,'#4b3a2a',14);I.cyl(1.4,6.48,.05,.045,.575,.7,'#e8e4da',10);r(1.46,1.64,.575,.6,6.58,6.74,'#f4f2ec',.01)});daunan(1.4,.7,6.48,.1,6);
  I.cyl(1.68,6.98,.17,.17,F0+.03,.48,'#efece4',18)}
 // tv di dinding kamar mandi, dengan lemari gantung
 r(2.56,2.93,F0+.12,.62,6.24,7.6,kn,.02);hias(()=>{for(const z of[6.69,7.15])B(2.548,2.562,F0+.15,.59,z,z+.008,'#8b6a3c');r(2.89,2.932,.98,1.66,6.36,7.5,'#14181a',.012);B(2.7,2.86,.62,.84,6.3,6.36,'#7f8f6a');r(2.68,2.86,.62,.66,7.32,7.52,'#efe9dc',.01)});I.cyl(2.77,7.42,.06,.05,.62,.76,'#e8e4da',10);daunan(2.77,.76,7.42,.11,7);
 // lukisan di atas sofa, tirai jendela depan
 const lukis=(ax,t,p,q,y0,y1,cl)=>hias(()=>{const k=(e,f,g,h,m,n,o)=>ax==='z'?B(t,t+n,g,h,e,f,o):B(e,f,g,h,t-n,t,o);k(p,q,y0,y1,0,.025,'#8b6a3c');k(p+.03,q-.03,y0+.03,y1-.03,0,.028,'#f3efe4');cl.forEach((o,j)=>{const u=(y1-y0-.16)/cl.length;k(p+.08,q-.08,y0+.08+j*u,y0+.08+(j+1)*u,0,.031,o)})});
 lukis('z',.115,5.95,6.5,1.4,2.1,['#4f7f56','#86ab78','#bcd0a8']);lukis('z',.115,6.62,7.17,1.4,2.1,['#c98d5a','#e0b98a','#efe0c4']);
 hias(()=>{for(const x of[2.86,3.62])r(x,x+.15,F0+.3,2.6,4.64,4.7,'#efe8d8',.025);B(2.82,3.82,2.6,2.63,4.65,4.68,tua)});
 // dapur: kompor, lemari gantung, rak
 hias(()=>{r(1.52,2.1,F0+.85,F0+.873,8.26,8.66,'#141718',.01);for(const x of[1.67,1.95])I.cyl(x,8.46,.1,.1,F0+.873,F0+.895,'#5b6063',16);r(.13,2.28,2.02,2.7,8.42,8.74,kn,.015);for(const x of[.67,1.21,1.74])B(x,x+.008,2.04,2.68,8.413,8.422,'#8b6a3c');for(let k=0;k<3;k++)B(.16+k*.44,.58+k*.44,F0+.06,F0+.68,8.2,8.225,'#a9b89a');r(1.5,2.14,F0+.12,F0+.68,8.19,8.3,'#8b9296',.02);r(.18,.4,F0+.85,F0+1.08,8.45,8.68,'#c98d5a',.03);I.cyl(.58,8.6,.06,.05,F0+.85,F0+1,'#e8e4da',12)});daunan(.58,F0+1,8.6,.1,6);
 pad(.12,2.29,8.4,8.75,2,2.72,1);
 // pagar tangga: sisi terbuka di bawah dan tepi lubang di atas
 {const besi='#3b3f42',kj='#8a5a36',st=(x,z,y0,y1)=>hias(()=>B(x-.012,x+.012,y0,y1,z-.012,z+.012,besi)),rel=(p,q)=>hias(()=>{const w=.025,dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz)||1,u=-dz/l*w,v=dx/l*w,m=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],t=(e,i,j)=>[e[0]+u*i,e[1]+w*1.2*j,e[2]+v*i];for(const[i,j,k,o]of[[1,1,-1,1],[-1,1,-1,-1],[-1,-1,1,-1],[1,-1,1,1]])hadap(I,[t(p,i,j),t(q,i,j),t(q,k,o),t(p,k,o)],m,kj);for(const e of[p,q])hadap(I,[t(e,1,1),t(e,-1,1),t(e,-1,-1),t(e,1,-1)],m,kj)});
  const h=.9,y=k=>F0+.2*k;for(let k=0;k<3;k++)st(2.42+k*.25,5.42,y(k+1),y(k+1)+h-.02);rel([2.3,y(.6)+h,5.42],[3.07,y(3.6)+h,5.42]);for(let k=0;k<3;k++)st(3.075,5.57+k*.25,y(7+k),y(7+k)+h-.02);rel([3.075,y(6.5)+h,5.45],[3.075,y(9.4)+h,6.17]);
  pad(2.3,3.05,5.42,5.45,F0+.1,F0+1.6,1);pad(3.05,3.08,5.45,6.17,F0+1.3,F0+3,1);
  for(let k=0;k<=5;k++)st(2.99,6.34+k*.115,F1,F1+.93);rel([2.99,F1+.95,6.3],[2.99,F1+.95,6.95]);pad(2.97,3.01,6.3,6.94,F1-.1,F1+1.1,1)}
 // kamar utama: ranjang 160 menghadap balkon, meja kerja di ceruk, lemari
 {const x0=.22,x1=1.86,z0=3.62,z1=5.54;r(x0,x1,F1+.1,F1+.34,z0,z1,tua,.03);r(x0-.02,x1+.02,F1+.32,F1+.56,z0-.02,z1,'#f3efe7',.08);r(x0-.04,x1+.04,F1,F1+1.12,z1-.02,5.59,'#8a7560',.03);
  hias(()=>{r(x0-.04,x1+.04,F1+.36,F1+.61,z0-.04,4.86,'#d9d3c8',.07);r(x0-.05,x1+.05,F1+.38,F1+.63,3.86,4.34,'#5b6469',.05);for(const x of[.34,1.08])r(x,x+.66,F1+.54,F1+.76,5.0,5.44,'#ffffff',.09);r(.78,1.3,F1+.6,F1+.84,4.84,5.06,'#c2562c',.07);B(.12,2.36,F1+.012,F1+.024,3.4,4.95,'#93867a')});
  r(2.99,3.88,F1+.7,F1+.745,4.0,4.47,kn,.012);hias(()=>{for(const x of[3.02,3.82])for(const z of[4.04,4.4])B(x,x+.035,F1,F1+.7,z,z+.035,'#8b6a3c');r(3.2,3.64,F1+.745,F1+.765,4.12,4.38,'#aeb5b9',.005);r(3.2,3.64,F1+.76,F1+1.05,4.38,4.4,'#23282b',.005);I.cyl(3.77,4.32,.06,.05,F1+.745,F1+.78,'#3b3f42',12);I.cyl(3.77,4.32,.01,.01,F1+.78,F1+1.05,'#3b3f42',6);I.cyl(3.77,4.32,.09,.05,F1+1.03,F1+1.15,'#fff2d6',14)});
  r(3.12,3.52,F1+.42,F1+.48,3.62,3.98,'#2d3336',.02);hias(()=>{r(3.12,3.52,F1+.48,F1+.92,3.6,3.65,'#2d3336',.02);B(3.3,3.34,F1+.05,F1+.42,3.78,3.82,'#2d3336');I.cyl(3.32,3.8,.2,.2,F1+.012,F1+.05,'#2d3336',12);lukisK()});
  r(3.56,3.89,F1,F1+2.15,3.12,3.58,kn,.015);
  hias(()=>{for(const x of[.92,1.0,2.9,2.98])r(x,x+.09,F1+.05,F1+2.42,3.13,3.19,'#e9e2d2',.03);B(.82,3.16,F1+2.42,F1+2.45,3.14,3.17,tua)})}
 function lukisK(){lukis('x',4.495,3.25,3.65,F1+1.3,F1+1.8,['#6d8f5c','#a9c196'])}
 lukis('x',5.595,.7,1.38,F1+1.42,F1+1.9,['#7f9b6c','#d9c9a2','#e8ddc6']);
 // kamar anak: ranjang 90, meja belajar di sebelahnya, lemari di balik pintu
 {const x0=.13,x1=1.06,z0=6.78,z1=8.7;r(x0,x1,F1+.08,F1+.3,z0,z1,kn,.03);r(x0,x1,F1+.28,F1+.5,z0+.02,z1-.03,'#f3efe7',.07);r(x0,x1+.02,F1,F1+.95,z1-.04,8.74,kn,.02);hias(()=>{r(x0-.01,x1+.03,F1+.32,F1+.55,z0,7.95,'#8fb07a',.05);r(x0+.12,x1-.12,F1+.46,F1+.66,8.22,8.62,'#ffffff',.08);r(.3,.62,F1+.52,F1+.8,8.08,8.26,'#e3b465',.06);I.cyl(1.5,7.6,.36,.36,F1+.012,F1+.024,'#d9c39a',26)});
  r(1.16,1.93,F1+.68,F1+.72,8.3,8.73,kn,.012);hias(()=>{for(const x of[1.18,1.87])for(const z of[8.33,8.67])B(x,x+.035,F1,F1+.68,z,z+.035,'#8b6a3c');r(1.3,1.36,F1+.72,F1+.95,8.55,8.7,'#c2562c',.005);r(1.37,1.42,F1+.72,F1+.92,8.55,8.7,'#3f5f73',.005);r(1.43,1.5,F1+.72,F1+.97,8.55,8.7,'#7f9b6c',.005);r(1.6,1.86,F1+.72,F1+.735,8.38,8.56,'#ffffff',.004)});
  I.cyl(1.56,8.12,.16,.16,F1+.4,F1+.45,'#3f5f73',18);hias(()=>I.cyl(1.56,8.12,.03,.03,F1,F1+.4,'#8b9094',8));
  r(.12,1.1,F1,F1+2.1,5.72,6.22,kn,.015);hias(()=>{B(.606,.614,F1+.05,F1+2.05,6.22,6.226,'#8b6a3c');for(const x of[.55,.65])B(x,x+.02,F1+.95,F1+1.2,6.22,6.245,'#6a4d2a');for(const x of[.12,.72])r(x,x+.08,F1+.9,F1+2.4,8.68,8.74,'#e9e2d2',.02)});lukis('z',.115,7.1,7.6,F1+1.2,F1+1.65,['#8fb07a','#e3b465','#3f5f73'])}
 // mesin cuci di belakang, pot di teras dan balkon
 r(3.28,3.86,.05,.92,9.24,9.82,'#f2f3f2',.04);hias(()=>{I.bhn=36;B(3.3,3.84,.78,.9,9.232,9.242,'#d5dadd');I.bhn=null});
 r(3.02,3.3,F1,F1+.34,2.5,2.78,'#e8e4da',.05);daunan(3.16,F1+.34,2.64,.24,10);r(.16,.42,F0-.03,F0+.33,4.1,4.36,'#e8e4da',.05);daunan(.29,F0+.33,4.23,.22,10);
 // daun pintu kamar yang terbuka
 const daun=(ax,t,p,q,y,cl)=>hias(()=>{const k=(e,f,g,h,m,n,o)=>ax==='z'?B(t+m,t+n,g,h,e,f,o):B(e,f,g,h,t+m,t+n,o);k(p,q,y,y+2.07,0,.04,cl);const g=q-.1;k(g,g+.03,y+.95,y+1.08,-.04,.08,'#b9bfc1')});
 daun('z',3.8,7.78,8.44,F0,'#dfe2e0');daun('x',6.33,1.14,1.93,F1,'#c9b9a0');daun('z',2.87,4.78,5.58,F1,'#c9b9a0');daun('z',2.1,7.78,8.4,F1,'#dfe2e0');
 // lampu plafon
 I.lit=1;hias(()=>{for(const[x,y,z]of[[1.5,CB,5.5],[1.5,CB,7.7],[3.45,CB,8.25],[1.1,RB,4.4],[3.4,RB,3.7],[1,RB,7.2],[2.45,RB,6.8],[2.9,RB,8.2],[3.45,RB,5.6]]){const q=[],h=y-.045;I.cyl(x,z,.12,.12,h,h+.014,'#fff6e2',18);for(let k=0;k<18;k++){const t=k/18*6.2832;q.push([x+Math.cos(t)*.12,h,z+Math.sin(t)*.12])}hadap(I,q,[x,y+4,z],'#fff6e2')}});I.lit=0;
 inner.add(I.mesh(M2,true));scene.add(inner);
 // pintu utama, terbuka ke dalam
 const D=new Geo();D.id=i;D.s=s+.07;D.ringan=1;D.bhn=32;const L=O.pu[1]-O.pu[0]-.1;D.box(0,L,0,2.08,-.022,.022,'#414c5b',true);for(let k=0;k<4;k++)for(let j=0;j<2;j++)for(const e of[[-.03,-.022],[.022,.03]])D.box(.06+j*.36,.36+j*.36,.12+k*.49,.5+k*.49,e[0],e[1],'#374250');D.bhn=36;D.box(L-.1,L-.07,.92,1.16,-.07,.07,'#c9cccb');
 const pintu=new T.Group();pintu.add(D.mesh(M2,true));pintu.position.copy(wp(O.pu[0]+.05,F0+.02,4.55));pintu.rotation.y=-a;scene.add(pintu);
 return{tipe:45,d,i,a,wp,lokal,spot:SPOT,inner,mats,pintu,arah:-1,cangkang:[mL],kacaJauh:kJauh,pusat:wp(2,2,5.4),potong:y=>wp(2,y,5.6),lampu:[wp(1.5,2.55,6.2),wp(1.6,5.75,5)],
  masuk:(x,z,y)=>{const q=lokal(x,z);return{X:q.X,Y:q.Y,dalam:q.X>0&&q.X<4&&q.Y>(y>2.6?3.05:4.55)&&q.Y<8.85,pintu:Math.hypot(q.X-.95,q.Y-4.55),teras:q.Y>2.6&&q.Y<4.7&&q.X>0&&q.X<4,depan:Math.hypot(q.X-1.2,q.Y-1)}}}}};
})();
