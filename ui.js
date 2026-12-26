// Interaksi halaman: jalur kamera, pilih kavling, tipe, cicilan, booking.
{
const $=s=>document.getElementById(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)],D=window.FGG,G=window.FGG3D;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(n,d)=>n.toLocaleString('id-ID',{maximumFractionDigits:d||0}),rp=n=>'Rp'+nf(Math.round(n));
const jt=n=>n>=1000?'Rp'+nf(n/1000,2)+' miliar':'Rp'+nf(n,n%1?1:0)+' juta';
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const CT={39:'#25a81d',45:'#0f7fe8',52:'#ef4e8f',62:'#7a55f0'};
// Acuan harga: 8,25 jt x luas tanah + 5 jt x luas bangunan + 150 jt
const HT=8.25,HB=5,HK=150;
D.kav.forEach((d,i)=>{d.i=i;d.id=d.b+' '+d.n;d.h$=d.lt*HT+d.t*HB+HK});
const av=D.kav.filter(d=>d.s===0),byId=id=>D.kav.find(d=>d.id===id);
$('h_av').textContent=av.length;$('h_min').textContent=jt(Math.min(...av.map(d=>d.h$)));

/* tipe */
const TP={39:{f:'Satu lantai',va:'1.300',a:38,b:85,kt:'1 atau 2',km:'1',bal:'Tidak ada',u:'Pasangan muda dan rumah pertama',ds:'Denahnya bisa pilih satu atau dua kamar tidur.',dn:['Opsi 1 kamar','Opsi 2 kamar']},45:{f:'Dua lantai',a:40,b:46,ds:'Kamar mandi ada di tiap lantai. Fasadnya ada dua pilihan.',fs:[['t45','Fasad 1','Dinding hijau dan putih'],['t45b','Fasad 2','Serba putih, ada di Chrysanthemum 2 sampai 11 dan 16 sampai 25']],kt:'2',km:'2',bal:'Ada',u:'Keluarga muda yang ingin rumah dua lantai'},52:{f:'Dua lantai',a:38,b:64,ds:'Punya ruang tamu dan ruang keluarga. Kamar utamanya di lantai atas.',kt:'2',km:'1',bal:'Tidak ada',u:'Keluarga kecil yang butuh ruang bersama lebih lega'},62:{f:'Dua lantai',a:50,b:90,ds:'Tipe terluas, dengan ruang tamu, ruang keluarga, dan kamar ekstra untuk anak.',kt:'3',km:'2',bal:'Ada',u:'Keluarga dengan anak yang butuh tiga kamar'}};
let S={tipe:62,sel:null,ft:[],fh:1210,cara:'kpr',jam:'pagi',m2:false};
const stat=t=>{const a=av.filter(d=>d.t==t),l=a.map(d=>d.lt);return{n:a.length,min:Math.min(...a.map(d=>d.h$)),a:Math.min(...l),b:Math.max(...l)}};
function tipe(){const k=Object.keys(TP);$('tp').innerHTML=k.map(t=>{const s=stat(t);return`<button role="tab" id="tp${t}" aria-selected="${t==S.tipe}" style="--c:${CT[t]}" data-t="${t}">${TP[t].fs?`<span class="dua">${TP[t].fs.map(f=>`<img src="img/${f[0]}.jpg" alt="Tipe ${t}, ${f[1]}">`).join('')}</span>`:`<img src="img/t${t}.jpg" alt="Tampak depan tipe ${t}">`}<span class="n">Tipe ${t}<small>${s.n} tersedia</small></span><p>${TP[t].u}</p></button>`}).join('');tipeD()}
function tipeD(){const t=S.tipe,x=TP[t],s=stat(t);$$('#tp button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t==t));
 $('tpd').innerHTML=`<figure><img src="img/d${t}.jpg" alt="Denah tipe ${t}"><figcaption>${(x.dn||['Lantai dasar','Lantai atas']).map(n=>`<span>${n}</span>`).join('')}</figcaption></figure><div class="i"><h3>Tipe ${t}</h3><p>${x.f}, mulai <b>${jt(s.min)}</b> (estimasi). ${x.ds}</p>${x.fs?`<div class="fs">${x.fs.map(f=>`<figure><img src="img/${f[0]}.jpg" alt="Tipe ${t}, ${f[1]}"><figcaption><b>${f[1]}</b>${f[2]}</figcaption></figure>`).join('')}</div>`:''}<dl class="fx"><div><dt>Luas bangunan</dt><dd>${t} m²</dd></div><div><dt>Luas tanah</dt><dd>${Math.min(x.a,s.a)} sampai ${Math.max(x.b,s.b)} m²</dd></div><div><dt>Kamar tidur</dt><dd>${x.kt}</dd></div><div><dt>Kamar mandi</dt><dd>${x.km}</dd></div><div><dt>Balkon</dt><dd>${x.bal}</dd></div><div><dt>Listrik</dt><dd>${x.va||'2.200'} VA</dd></div></dl><div style="display:flex;flex-wrap:wrap;gap:10px"><a class="btn" href="#kavling" data-tipe="${t}">Lihat ${s.n} kavling tipe ${t}</a>${t==62?'<button class="btn b2" type="button" data-jelajah>Masuk ke dalamnya</button>':''}</div></div>`}
tipe();$('tp').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.tipe=+b.dataset.t;tipeD()}});
$('tp').addEventListener('keydown',e=>{const k=Object.keys(TP),i=k.indexOf(String(S.tipe)),n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(n){S.tipe=+k[(i+n+4)%4];tipeD();$('tp'+S.tipe).focus()}});

/* lokasi */
$('jr').innerHTML=[['SD Negeri Tanah Baru 3',4],['RS Bhakti Yudha',8],['SMA Negeri 1 Depok',11],['Gerbang Tol Kukusan',14],['Stasiun Depok Baru',15],['Gerbang Tol Krukut',15],['Gerbang Tol Sawangan',17],['Universitas Indonesia',20]].map(r=>`<li>${r[0]}<span><i style="width:${r[1]/20*72}%"></i>${r[1]} menit</span></li>`).join('');
{const g=$('gal'),go=n=>g.scrollBy({left:n*g.firstElementChild.offsetWidth,behavior:reduce?'auto':'smooth'});$('g1').onclick=()=>go(-1);$('g2').onclick=()=>go(1);g.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(e.key==='ArrowRight'?1:-1)}})}

/* pilih kavling */
$('fT').innerHTML=[39,45,52,62].map(t=>`<button type="button" aria-pressed="false" data-t="${t}" style="--c:${CT[t]}"><i></i>${t}</button>`).join('');
const lolos=d=>d.s===0&&(!S.ft.length||S.ft.includes(d.t))&&d.h$<=S.fh;
function daftar(){const l=D.kav.filter(lolos).sort((a,b)=>a.h$-b.h$);$$('#fT button').forEach(b=>b.setAttribute('aria-pressed',S.ft.includes(+b.dataset.t)));$('fHv').textContent=jt(S.fh);$('fH').value=S.fh;$('fN').textContent=l.length+' kavling cocok.';
 $('ls').innerHTML=l.length?l.map(d=>`<li><button type="button" data-id="${d.id}" aria-current="${S.sel===d.id}" style="--c:${CT[d.t]}"><i></i><span><b>${d.id}</b><small>Tipe ${d.t}, tanah ${d.lt} m²</small></span><span class="h num">${jt(d.h$)}</span></button></li>`).join(''):'<li class="no">Tidak ada kavling di harga ini. Naikkan harga maksimal atau pilih tipe lain.</li>';warnai()}
let D2=null;
function warnai(){const f=d=>{const ok=lolos(d),sel=S.sel===d.id;if(sel)return{c:'#ffe14a',m:.82,h:1};if(d.s===0)return ok?{c:G&&G.TIPE[d.t]||CT[d.t],m:.62,h:1}:{c:'#dfe6da',m:.9,h:.12};return{c:d.s===1?'#e9c98c':'#e9e7e0',m:.86,h:.12}};if(G&&G.ready)G.setState(f);
 if(D2)D2.warna()}
function pilih(id,fly){const d=id&&byId(id);S.sel=d?d.id:null;$$('#ls button').forEach(b=>b.setAttribute('aria-current',b.dataset.id===S.sel));const t=$('det');t.hidden=!d;$('sn').classList.toggle('dt',!!d);warnai();if(!d)return;
 const lama=['Clover 1','Tuberose','Dahlia'].includes(d.b),f2=d.b==='Chrysanthemum'&&(+d.n>1&&+d.n<12||+d.n>15&&+d.n<26),x=TP[d.t];
 t.innerHTML=`<button class="x" type="button" aria-label="Tutup">×</button><h3>${d.id}</h3>`+(d.s===0?`<div class="pr num">${jt(d.h$)}</div><div class="g"><span><b>${d.t}</b>tipe</span><span><b>${d.lt} m²</b>tanah</span><span><b>${x.kt.replace(' atau ','/')}</b>kamar</span><span><b>${x.km}</b>mandi</span></div><p class="small">Estimasi harga, final mengikuti price list resmi.${lama?' Blok ini memakai fasad versi lama.':f2?' Rumah ini memakai Fasad 2, serba putih.':''}</p><div class="a"><a class="btn b2" href="#kpr">Hitung cicilan</a><a class="btn" href="#booking">Jadwalkan survey</a></div>`:`<p>${d.s===1?'Sedang dalam proses pemesanan.':'Sudah terjual.'} Pilih rumah berwarna untuk kavling yang tersedia.</p>`);
 if(d.s===0){$('kKav').value=d.id;$('kH').value=d.h$;$('bK').value=d.id;kpr();pesan()}
 if(fly&&S.m2&&D2)D2.ke(d);if(fly&&G&&G.ready){const c=G.kc(d),m=G.map;m.gtx=c[0];m.gtz=c[1];m.gdist=Math.min(m.gdist,62);m.gpol=.8;const f=Math.atan2(Math.sin(d.a),-Math.cos(d.a));let a=f;while(a-m.az>Math.PI)a-=2*Math.PI;while(a-m.az<-Math.PI)a+=2*Math.PI;m.gaz=a}
 const b=$$('#ls button').find(b=>b.dataset.id===S.sel);if(b){const l=$('ls'),r=b.getBoundingClientRect(),q=l.getBoundingClientRect();if(r.top<q.top||r.bottom>q.bottom)l.scrollTop+=r.top-q.top-q.height/3}simpan()}
const DEFM=()=>{const w=innerWidth,h=$('peta').clientHeight||innerHeight,por=w<820,r=por?[14,98,w-20,h*.53-20]:[Math.max(w*.024,14)+352+34,96,w-84,h-34];let m=null;for(const az of por?[0,.5,-.5,1.1,-1.1,1.57,-1.57]:[0,.25,-.25]){const c=G.fit(r,az,por?.3:.5,.148,.2,42);if(!m||c.dist<m.dist*.94)m=c}return m};
function resetPeta(now){if(!G)return;const m=G.map,d=DEFM();for(const k in d){m['g'+k]=d[k];if(now)m[k]=d[k]}}
$('fT').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=+b.dataset.t;S.ft=S.ft.includes(t)?S.ft.filter(x=>x!==t):[...S.ft,t];daftar();simpan()};
$('fH').oninput=e=>{S.fh=+e.target.value;daftar();simpan()};$('ls').onclick=e=>{const b=e.target.closest('button');if(b)pilih(b.dataset.id,true)};$('det').onclick=e=>{if(e.target.closest('.x'))pilih(null)};
const zoom=k=>{const m=G.map;m.gdist=Math.min(480,Math.max(38,m.gdist*k))};$('z1').onclick=()=>S.m2?D2.zoom(1.5):zoom(.72);$('z2').onclick=()=>S.m2?D2.zoom(1/1.5):zoom(1.38);$('z3').onclick=()=>S.m2?D2.muat():resetPeta();
{const p=$('peta'),pt=new Map();let mv=0,x0=0,y0=0,pd=0;
 p.addEventListener('pointerdown',e=>{pt.set(e.pointerId,e);mv=0;x0=e.clientX;y0=e.clientY;if(e.pointerType==='mouse')p.setPointerCapture(e.pointerId)});
 p.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a||!G||!G.ready)return;const dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;mv=Math.max(mv,Math.hypot(e.clientX-x0,e.clientY-y0));pt.set(e.pointerId,e);if(pt.size===2){const[q,r]=[...pt.values()],l=Math.hypot(q.clientX-r.clientX,q.clientY-r.clientY);if(pd)zoom(pd/l);pd=l;return}
  if(e.shiftKey||(e.buttons&2)){const m=G.map,k=m.dist*.0011,c=Math.cos(m.az),s=Math.sin(m.az);m.gtx-=(dx*c+dy*s)*k;m.gtz-=(-dx*s+dy*c)*k}else G.drag(dx,e.pointerType==='mouse'?dy:0)});
 const up=e=>{const h=pt.has(e.pointerId);pt.delete(e.pointerId);pd=0;if(h&&e.type==='pointerup'&&mv<7&&G&&G.ready){const i=G.pick(e.clientX,e.clientY);pilih(i<0?null:D.kav[i].id,i>=0&&D.kav[i].s===0)}};p.addEventListener('pointerup',up);p.addEventListener('pointercancel',up);p.addEventListener('contextmenu',e=>e.preventDefault());
 p.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom(1+e.deltaY*.004)}},{passive:false})}
// label blok
const LB=[...new Set(D.kav.map(d=>d.b))].map(b=>{const a=D.kav.filter(d=>d.b===b),c=a.map(d=>{const v=d.dep*.5;return[d.o[0]-v*Math.sin(d.a),d.o[1]+v*Math.cos(d.a)]});return{t:b,x:c.reduce((s,q)=>s+q[0],0)/c.length,z:c.reduce((s,q)=>s+q[1],0)/c.length}}).concat([{t:'Gate entrance',x:3.7,z:67,f:1},{t:'Kincir dan mushola',x:19,z:45,f:1},{t:'Parkir bersama',x:24.6,z:11.4,f:1},{t:'Taman bermain',x:73,z:-5,f:1}]);const FK={'Parkir bersama':'parkir','Gate entrance':'gate','Kincir dan mushola':'kincir','Taman bermain':'bermain'};
LB.forEach(l=>{l.el=document.createElement(l.f?'button':'span');l.el.textContent=l.t;if(l.f){l.el.className='f';l.el.type='button';l.el.dataset.fas=FK[l.t]}$('lb').append(l.el)});

/* siteplan 2D: gambar SVG dari geometri yang sama, bisa digeser, diperbesar, dan dipilih */
D2=(()=>{const el=$('d2'),GA=2.606,gd=GA*57.29578,gf=(u,v)=>[3.7+u*Math.cos(GA)-v*Math.sin(GA),67+u*Math.sin(GA)+v*Math.cos(GA)];
 const P=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push(a[i]+','+a[i+1]);return r.join(' ')},R=(x,y,w,h,f,e)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e||''}/>`,O=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 // titik tengah tiap kavling dan sudutnya di koordinat siteplan
 const PT=[];D.kav.forEach(d=>{const c=Math.cos(d.a),n=Math.sin(d.a);let A=0,x=0,y=0;const q=[];for(let i=0;i<d.p.length;i+=2)q.push([d.p[i],d.p[i+1]]);q.forEach((a,i)=>{const b=q[(i+1)%q.length],k=a[0]*b[1]-b[0]*a[1];A+=k;x+=(a[0]+b[0])*k;y+=(a[1]+b[1])*k});x/=3*A;y/=3*A;d.cx=d.o[0]+x*c-y*n;d.cy=d.o[1]+x*n+y*c;d.sd=q.map(v=>[d.o[0]+v[0]*c-v[1]*n,d.o[1]+v[0]*n+v[1]*c]);PT.push(...d.sd)});PT.push(gf(6.4,-19),gf(-6,-19));
 const bb=PT.reduce((b,q)=>[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[0]),Math.max(b[3],q[1])],[1e9,1e9,-1e9,-1e9]);
 const pohon=D.zones.filter(z=>z.k==='taman'&&z.p[0]!==93.4).map(z=>{let x=0,y=0,n=z.p.length/2;for(let i=0;i<n;i++){x+=z.p[i*2]/n;y+=z.p[i*2+1]/n}return O(x,y,1.35,'#5d9a3e')+O(x-.3,y-.35,.85,'#7db653')}).join('');
 const sarana=`<g transform="translate(3.7 67) rotate(${gd})">${R(-4.3,-44,8.6,44.5,'#cfcdc5')}${R(4.3,-19.6,3,20.3,'#a5cd80')}${R(-6.1,-19.6,1.8,20.3,'#a5cd80')}${R(-5.75,-19.2,1,16.6,'#5f9a3f','rx=".4"')}${R(5.35,-17.2,.85,9.8,'#4c4a55','rx=".2"')}
  ${R(-31.6,-2,27.2,28.6,'#a5cd80')}${R(-31.4,-1.7,23.8,.8,'#5f9a3f')}${R(-11.5,4.9,6.9,12.1,'#c49468')}${[6.5,8.5,10.5,12.5,14.5].map(v=>R(-11.5,v,6.9,.08,'#a5764c')).join('')}${R(-20.6,3.6,9.1,13.4,'#79c0d6','stroke="#fff" stroke-width=".35"')}
  ${O(-15.6,7.2,1.9,'#4d5a62')}<path d="M-19 3.8L-12.2 10.6M-19 10.6L-12.2 3.8" stroke="#fff" stroke-width=".55"/>${O(-15.6,7.2,.7,'#fff')}${R(-31.6,4.4,10.4,12.7,'#7d5236')}${R(-31,5,9.2,11.5,'#99694a')}${[-29,-27,-25,-23].map(x=>R(x,5,.12,11.5,'#7d5236')).join('')}
  ${R(-31.3,17.3,26.4,9.1,'#cfcdc5')}${R(-31,17.8,8.4,5.2,'#454a50')}${R(-22.4,18.3,5.8,3.9,'#9a5a3e')}${[[-7.4,22.4],[-12.4,24.3],[-17.6,24.5]].map(q=>O(q[0],q[1],1.35,'#5d9a3e')).join('')}
  ${R(-7.5,.4,12.4,4.6,'#454a50')}${R(-7,1,2.6,3.4,'#a87550')}${R(4.4,.8,1.3,3.8,'#a87550')}${R(-3.7,-.65,3.7,.3,'#d43a2f')}${R(.1,-.65,3.8,.3,'#d43a2f')}</g>`;
 const main=`<g transform="translate(15 14.7) rotate(-31.48)">${R(.5,.1,19.7,.55,'#8fb63a')}${Array.from({length:7},(_,i)=>R(2.55+i*2.6,.9,.16,4,'#e3b53a')).join('')}${['#eef0ef','#cf6a24','#bfcb2e'].map((c,i)=>R(8.2+i*2.6,.95,1.8,4.3,c,'rx=".5"')).join('')}</g><g transform="translate(82 -20.5) rotate(-17.88)">${O(5.3,.4,1.3,'#f0c52b')}${O(5.3,.4,.5,'#3aa655')}${R(-1.55,1.6,3.1,.9,'#f0c52b','rx=".2"')}${R(-4.7,-.85,1.8,.7,'#a5532f','rx=".1"')}</g>`;
 el.innerHTML=`<svg aria-hidden="true"><g id="d2g"><polygon points="${P(D.site)}" fill="#cfcdc5"/>${D.zones.filter(z=>z.k!=='sarana').map(z=>`<polygon points="${P(z.p)}" fill="${z.k==='main'?'#c2c8b4':'#a5cd80'}"/>`).join('')}${sarana}${main}${pohon}
  <g id="d2k">${D.kav.map(d=>`<g data-i="${d.i}" transform="translate(${d.o[0]} ${d.o[1]}) rotate(${d.a*57.29578})"><polygon class="p" points="${P(d.p)}"/><polygon class="h" points="${P(d.h)}"/><title>${esc(d.id)}, tipe ${d.t}, tanah ${d.lt} m², ${['tersedia','proses','terjual'][d.s]}</title></g>`).join('')}</g>
  <g id="d2n">${D.kav.map(d=>`<text data-n="${d.i}" x="${d.cx.toFixed(2)}" y="${d.cy.toFixed(2)}">${esc(d.n)}</text>`).join('')}</g><g id="d2m">${D.kav.map(d=>`<text data-n="${d.i}" x="${d.cx.toFixed(2)}" y="${d.cy.toFixed(2)}">${d.lt} m²</text>`).join('')}</g><g id="d2l"></g></g></svg>`;
 const g=$('d2g'),nn=$('d2n'),nm=$('d2m'),ll=$('d2l');
 const LL=[...LB.filter(l=>!l.f).map(l=>({t:l.t,x:l.x,y:l.z,b:1})),{t:'Gate entrance',p:gf(-7.6,-.5),f:1,s:1},{t:'Gate name',p:gf(6.4,-12.3),f:1,s:-1},{t:'Kincir dan mushola',p:gf(-20.5,9),f:1,hi:6.2},{t:'Kincir angin',p:gf(-15.6,12.5),f:1,lo:6.2},{t:'Mushola',p:gf(-26.4,10.7),f:1,lo:6.2},{t:'Parkir bersama',p:[24.8,11.2],f:1},{t:'Taman bermain',p:[80,-16.6],f:1,o:[-34,17]}].map(l=>({...l,x:l.p?l.p[0]:l.x,y:l.p?l.p[1]:l.y}));
 LL.forEach(l=>{const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.setAttribute('class',l.f?'l f':'l');l.w=l.t.length*7.1+16;l.dx=l.o?l.o[0]:(l.s||0)*(l.w/2+8);l.dy=l.o?l.o[1]:l.s===1?10:0;e.innerHTML=`<rect x="${l.dx-l.w/2}" y="${l.dy-11}" width="${l.w}" height="22" rx="6"/><text x="${l.dx}" y="${l.dy+4.5}">${esc(l.t)}</text>`;ll.append(e);l.e=e});
 const c={k:4,x:0,y:0},t={k:4,x:0,y:0};let cx=0,cy=0,k0=4,raf=0,W=0,H=0,box=null;
 const kotak=()=>{W=el.clientWidth||innerWidth;H=el.clientHeight||innerHeight;const m=innerWidth<820;box=m?[10,128,W-10,H*.53-44]:[Math.max(W*.024,14)+352+26,92,W-Math.max(W*.024,14)-60,H-52];cx=(box[0]+box[2])/2;cy=(box[1]+box[3])/2};
 // label blok digeser ke tempat yang paling sedikit menutupi kavling
 function atur(){LL.forEach(l=>l.ok=0);LL.forEach(l=>{if(!l.b)return;const a=D.kav.filter(d=>d.b===l.t),w=l.w/k0/2+.5,h=11/k0+.5;let mx=0,my=0;a.forEach(d=>{mx+=d.cx/a.length;my+=d.cy/a.length});let best=1e9;for(let i=-12;i<=12;i++)for(let j=-10;j<=10;j++){const x=mx+i*2.5,y=my+j*2.5;let s=Math.hypot(i,j)*.5;for(const d of D.kav){const q=d.sd.concat([[d.cx,d.cy]]);for(const v of q){const no=v===q[q.length-1];if(Math.abs(v[0]-x)<w+(no?1.3:0)&&Math.abs(v[1]-y)<h+(no?1.1:0))s+=no?(d.s===0?12:7):.8}}const sx=cx+(x-t.x)*k0,sy=cy+(y-t.y)*k0;s+=Math.max(0,box[0]-14+l.w/2-sx,sx+l.w/2-W+6)*.6+Math.max(0,box[1]-6-sy,sy-box[3]-14)*.6;const near=Math.min(...a.map(d=>Math.hypot(d.cx-x,d.cy-y)));if(near>15)s+=(near-15)*2;for(const o of LL)if(o!==l&&(o.f?!(o.lo>k0||o.hi<k0):o.ok)&&Math.abs(o.x+(o.dx||0)/k0-x)<w+o.w/k0/2&&Math.abs(o.y-y)<h*2)s+=6;if(s<best){best=s;l.x=x;l.y=y}}l.ok=1})}
 function gambar(){const k=c.k;g.setAttribute('transform',`translate(${cx-c.x*k} ${cy-c.y*k}) scale(${k})`);const f=Math.max(1.5,Math.min(2.7,15/k)),ada=f*k>=8.4,m=k>=8;nn.style.display=ada?'':'none';nn.style.fontSize=f+'px';nn.setAttribute('transform',`translate(0 ${m?f*.02:f*.35})`);nm.style.display=m?'':'none';nm.style.fontSize=f*.62+'px';nm.setAttribute('transform',`translate(0 ${f*.95})`);
  const pk=[];LL.forEach(l=>{const X=l.x*k+l.dx,Y=l.y*k+l.dy,ok=(l.f?k>=(l.lo||0)&&k<(l.hi||99):k<13)&&!pk.some(q=>Math.abs(q[0]-X)<(q[2]+l.w)/2+2&&Math.abs(q[1]-Y)<23);l.e.style.display=ok?'':'none';if(ok){pk.push([X,Y,l.w]);l.e.setAttribute('transform',`translate(${l.x} ${l.y}) scale(${1/k})`)}});
  const sk=k>9?5:k>4?10:20;$('d2s').style.width=sk*k+'px';$('d2t').textContent=sk+' m';el.style.touchAction=t.k>k0*1.08?'none':'pan-y'}
 function jalan(){cancelAnimationFrame(raf);if(reduce){Object.assign(c,t);gambar();return}let l=performance.now();const f=n=>{const e=1-Math.exp(-Math.min(.05,(n-l)/1000)*11);l=n;let d=0;for(const q of['x','y'])c[q]+=(t[q]-c[q])*e,d=Math.max(d,Math.abs(t[q]-c[q])*c.k);c.k*=Math.pow(t.k/c.k,e);d=Math.max(d,Math.abs(t.k/c.k-1)*200);if(d<.4)Object.assign(c,t);gambar();if(d>=.4)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
 const batas=()=>{t.k=Math.min(26,Math.max(k0*.8,t.k));t.x=Math.min(bb[2],Math.max(bb[0],t.x));t.y=Math.min(bb[3],Math.max(bb[1],t.y))};
 function muat(now){kotak();k0=Math.min((box[2]-box[0])/(bb[2]-bb[0]),(box[3]-box[1])/(bb[3]-bb[1]));t.k=k0;t.x=(bb[0]+bb[2])/2;t.y=(bb[1]+bb[3])/2;if(now){atur();Object.assign(c,t);gambar()}else jalan()}
 function zoom(f,px,py){const a=px==null?0:(px-cx)/t.k,b=py==null?0:(py-cy)/t.k,o=t.k;t.k*=f;batas();const r=1-o/t.k;t.x+=a*r;t.y+=b*r;batas();jalan()}
 {const pt=new Map();let mv=0,x0=0,y0=0,pd=0,id=null;el.addEventListener('pointerdown',e=>{pt.set(e.pointerId,e);mv=0;pd=0;x0=e.clientX;y0=e.clientY;const q=e.target.closest('[data-i]');id=q?+q.dataset.i:null;if(e.pointerType==='mouse')el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;mv=Math.max(mv,Math.hypot(e.clientX-x0,e.clientY-y0));pt.set(e.pointerId,e);if(pt.size===2){const[q,r]=[...pt.values()],l=Math.hypot(q.clientX-r.clientX,q.clientY-r.clientY),b=el.getBoundingClientRect();mv=99;if(pd)zoom(l/pd,(q.clientX+r.clientX)/2-b.left,(q.clientY+r.clientY)/2-b.top);pd=l;return}if(mv<5)return;t.x-=dx/c.k;t.y-=dy/c.k;batas();c.x=t.x;c.y=t.y;c.k=t.k;cancelAnimationFrame(raf);gambar()});
  const up=e=>{const h=pt.delete(e.pointerId);pd=0;if(h&&e.type==='pointerup'&&mv<7)pilih(id==null?null:D.kav[id].id,false)};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();const b=el.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.006),e.clientX-b.left,e.clientY-b.top)}},{passive:false});
  el.addEventListener('dblclick',e=>{const b=el.getBoundingClientRect();zoom(1.8,e.clientX-b.left,e.clientY-b.top)});
  el.addEventListener('keydown',e=>{const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(v){e.preventDefault();t.x+=v[0]*60/t.k;t.y+=v[1]*60/t.k;batas();jalan()}else if(e.key==='+'||e.key==='=')zoom(1.5);else if(e.key==='-')zoom(1/1.5)})}
 function warna(){$$('#d2k>g').forEach(q=>{const d=D.kav[q.dataset.i],ok=lolos(d),sel=S.sel===d.id,f=sel?'#ffe14a':d.s===0?(ok?CT[d.t]:'#e3eadf'):d.s===1?'#efcf94':'#efede7';q.style.setProperty('--f',f);q.classList.toggle('s',sel);q.classList.toggle('v',d.s===0&&ok);if(sel&&q.nextSibling)q.parentNode.append(q)});
  $$('#d2n text,#d2m text').forEach(q=>{const d=D.kav[q.dataset.n],ok=lolos(d);q.style.fill=S.sel===d.id?'#10281a':d.s===0&&ok?(d.t===45||d.t===62?'#fff':'#0b1f14'):d.s===1?'#5b4413':'#7b8379'})}
 return{warna,zoom,muat,ke(d){t.k=Math.max(t.k,innerWidth<820?7:9);t.x=d.cx;t.y=d.cy;batas();jalan()}}})();
function mode2(v,awal){S.m2=!!v;$('m3').setAttribute('aria-pressed',!v);$('m2').setAttribute('aria-pressed',!!v);document.documentElement.classList.toggle('d2on',!!v);$('d2').hidden=$('d2k0').hidden=!v;$('petaT').textContent=v?'Geser denah untuk berpindah, ketuk kavling untuk melihat detailnya.':'Geser peta untuk memutar, ketuk rumah berwarna untuk memilih.';if(v){D2.muat(true);D2.warna();const d=S.sel&&byId(S.sel);if(d&&!awal)D2.ke(d)}aktif();if(!awal)simpan()}
$('m3').onclick=()=>mode2(false);$('m2').onclick=()=>mode2(true);

/* cicilan */
const opts=av.slice().sort((a,b)=>a.id.localeCompare(b.id,'id',{numeric:true})).map(d=>`<option value="${d.id}">${d.id}, tipe ${d.t}, ${d.lt} m²</option>`).join('');
$('kKav').innerHTML='<option value="">Belum pilih kavling</option>'+opts;$('bK').innerHTML='<option value="">Belum tahu, ingin lihat dulu</option>'+opts;
const cicil=(P,m,n)=>{const r=m/1200,k=n*12;return r?P*r/(1-Math.pow(1+r,-k)):P/k};
function kpr(){const h=+$('kH').value*1e6,dp=+$('kD').value,t=+$('kT').value,m=+$('kM').value;$('kHv').textContent=jt(h/1e6);$('kDv').textContent=dp+'%, '+jt(h*dp/1e8);$('kTv').textContent=t+' tahun';$('kMv').textContent=nf(m,2)+'%';
 $$('#cara button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.cara));$$('.k1').forEach(e=>e.hidden=S.cara!=='kpr');$$('.k1').forEach(e=>e.style.display=S.cara==='kpr'?'':'none');let o='';
 if(S.cara==='kpr'){const P=h*(1-dp/100),c=cicil(P,m,t),L=[...new Set([10,15,20,25,t])].sort((a,b)=>a-b),mx=cicil(P,m,L[0]);
  o=`<div><p>Cicilan per bulan</p><div class="bg num">${rp(c)}</div></div><dl class="num"><div><dt>Plafon pembiayaan</dt><dd>${rp(P)}</dd></div><div><dt>Penghasilan gabungan minimal</dt><dd>sekitar ${rp(Math.ceil(c/.5/1e5)*1e5)}</dd></div></dl><div class="tn num" role="group" aria-label="Bandingkan tenor">${L.map(y=>{const v=cicil(P,m,y);return`<button type="button" data-y="${y}" aria-pressed="${y===t}">${y} tahun<span><i style="width:${v/mx*62}%"></i>${nf(v/1e6,1)} juta</span></button>`}).join('')}</div><p class="small">Penghasilan minimal dihitung dari cicilan paling besar 50% penghasilan suami istri. Keputusan akhir ada di bank.</p>`}
 else if(S.cara==='tahap'){const d=h*.3,s=h-d;o=`<div><p>Angsuran per bulan selama 24 bulan</p><div class="bg num">${rp(s/24)}</div></div><dl class="num"><div><dt>Uang muka 30%</dt><dd>${rp(d)}</dd></div><div><dt>Sisa yang diangsur</dt><dd>${rp(s)}</dd></div></dl><p>Dibayar langsung ke pengembang, tanpa SLIK atau BI checking.</p>`}
 else o=`<div><p>Pelunasan paling lama 30 hari setelah booking</p><div class="bg num">${jt(h/1e6)}</div></div><dl class="num"><div><dt>Potongan harga khusus</dt><dd>hingga 30%</dd></div></dl><p>Besar potongan dibicarakan per kavling dengan tim marketing. Harga di atas belum dipotong.</p>`;
 $('hs').innerHTML=o+'<a class="btn" href="#booking" style="justify-self:start">Jadwalkan survey</a>'}
$('cara').onclick=e=>{const b=e.target.closest('button');if(b){S.cara=b.dataset.v;kpr();simpan()}};['kH','kD','kT','kM'].forEach(i=>$(i).oninput=()=>{if(i==='kH'){const d=byId($('kKav').value);if(d&&Math.abs(d.h$-$('kH').value)>.3)$('kKav').value=''}kpr();simpan()});
$('hs').onclick=e=>{const b=e.target.closest('[data-y]');if(b){$('kT').value=b.dataset.y;kpr();simpan()}};$('kKav').onchange=e=>{if(e.target.value)pilih(e.target.value,true);else kpr()};

/* booking */
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
{const d=new Date();d.setDate(d.getDate()+1);$('bT').min=iso(d);while(d.getDay()!==6)d.setDate(d.getDate()+1);$('bT').value=iso(d)}
let teks='';function pesan(){const v=$('bT').value,d=v?new Date(v+'T00:00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'menyusul',k=byId($('bK').value),n=$('bN').value.trim(),c=$('bC').value.trim();
 teks=`Halo Freshea Green Garden, saya ${n||'(nama)'} ingin menjadwalkan survey.\nTanggal: ${d}, ${S.jam}\nJumlah: ${$('bO').value||1} orang\nKavling: ${k?`${k.id}, tipe ${k.t}, tanah ${k.lt} m²`:'belum ditentukan'}${c?'\nCatatan: '+c:''}`;$('msg').textContent=teks;$('wa').href='https://wa.me/6281287993629?text='+encodeURIComponent(teks);$$('#jam button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.jam))}
['bN','bT','bO','bK','bC'].forEach(i=>$(i).addEventListener('input',()=>{pesan();simpan()}));$('jam').onclick=e=>{const b=e.target.closest('button');if(b){S.jam=b.dataset.v;pesan();simpan()}};$('bf').onsubmit=e=>e.preventDefault();
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText(teks);$('cp').textContent='Pesan tersalin'}catch(e){const r=document.createRange();r.selectNodeContents($('msg'));getSelection().removeAllRanges();getSelection().addRange(r);$('cp').textContent='Tekan lama untuk menyalin'}setTimeout(()=>$('cp').textContent='Salin pesan',2200)};

/* simpan isian saat halaman diperbarui */
const FI=['kKav','kH','kD','kT','kM','bN','bT','bO','bK','bC'];const ambil=()=>({S,f:Object.fromEntries(FI.map(i=>[i,$(i).value]))});function simpan(){try{window.claude&&window.claude.hot&&window.claude.hot.snapshot&&window.claude.hot.snapshot(ambil)}catch(e){}}
function mulai(d){if(d&&d.S){S={...S,...d.S};for(const i in d.f||{})if($(i))$(i).value=d.f[i];tipeD()}daftar();if(S.m2)mode2(true,true);if(S.sel)pilih(S.sel);kpr();pesan()}
{const h=window.claude&&window.claude.hot;h&&h.ready?h.ready(mulai):mulai(h&&h.data)}

/* jelajah interior */
const RM=[['tamu','Ruang tamu','Lantai dasar'],['dapur','Dapur','Lantai dasar'],['bawah','Kamar bawah','Lantai dasar'],['tangga','Tangga','Lantai dasar'],['utama','Kamar utama','Lantai atas'],['anak','Kamar anak','Lantai atas'],['mandi','Kamar mandi','Lantai atas'],['balkon','Balkon','Lantai atas'],['teras','Teras','Lantai dasar'],['lt1','Potongan lantai dasar','Dilihat dari atas'],['lt2','Potongan lantai atas','Dilihat dari atas']];let JL=false,JF=null,kembali=null;
const FL=[['semua','Semua fasilitas','Ketuk nama fasilitas untuk mendekat'],['gate','Gate entrance','Satu pintu masuk kompleks, dengan pos jaga dan portal',3.7,67],['kincir','Kincir dan kolam','Kincir angin di tepi kolam, dengan dek kayu',19.5,50.5],['mushola','Mushola','Bangunan kayu berdinding roster bata',20.9,44.5],['parkir','Parkir bersama','Untuk warga dan tamu, di ujung blok Chrysanthemum',24.6,11.4],['bermain','Taman bermain','Ayunan, komidi putar, dan bangku, di sebelah blok Dahlia',82.6,-20.4]];
const isi=a=>{$('jr2').innerHTML=a.map(r=>`<button type="button" data-r="${r[0]}">${r[1]}</button>`).join('');$('jr2').scrollLeft=0};
function ruang(k){const r=RM.find(x=>x[0]===k);$('fd').classList.add('on');setTimeout(()=>{G.explore(k);$('jn').textContent=r[1];$('js').textContent=r[2]+'. Geser untuk melihat sekeliling';jejak(k);setTimeout(()=>$('fd').classList.remove('on'),90)},reduce?0:220)}
const jejak=k=>$$('#jr2 button').forEach(b=>{const v=b.dataset.r===k;b.setAttribute('aria-pressed',v);if(v)b.scrollIntoView({block:'nearest',inline:'center',behavior:reduce?'auto':'smooth'})});
/* fasilitas bersama: terbang dari siteplan ke lokasinya */
function fasilitas(k,sini){const r=FL.find(x=>x[0]===k)||FL[0];JF=r[0];G.fasil(JF,sini);$('jn').textContent=r[1];$('js').textContent=r[2];if(JF!=='semua')$('jp').classList.remove('on');jejak(JF)}
function bukaFas(k){if(!G||!G.ready)return;const sini=!JL&&!solid&&!(S.m2&&document.documentElement.classList.contains('d2on')&&$('sn').classList.contains('pk'));masuk('Fasilitas bersama dalam 3D');isi(FL);if(sini){fasilitas(k,true);$('jx').focus();return}
 $('fd').style.transition='none';$('fd').classList.add('on');$('fd').offsetWidth;$('fd').style.transition='';fasilitas(k,false);setTimeout(()=>$('fd').classList.remove('on'),reduce?0:60);$('jx').focus()}
$('jp').innerHTML=FL.slice(1).map(r=>`<button type="button" data-r="${r[0]}">${r[1]}</button>`).join('');const JP=$$('#jp button');
function pinFas(){$('jp').classList.toggle('on',G.tiba()>.7);const Q=JP.map((b,i)=>{const r=FL[i+1],q=G.project(r[3],r[0]==='kincir'?10.5:r[0]==='gate'?5.5:4.5,r[4]);b.w=b.w||b.offsetWidth;return{b,x:q.x,y:q.y,t:q.y}}).sort((a,b)=>b.y-a.y);
 Q.forEach((q,i)=>{for(let n=0;n<4;n++)for(let j=0;j<i;j++){const o=Q[j];if(Math.abs(q.x-o.x)<(q.b.w+o.b.w)/2+6&&Math.abs(q.t-o.t)<46)q.t=o.t-47}const m=q.b.w/2+8,X=Math.max(m,Math.min(innerWidth-m,q.x)),e=q.b.w/2-12;q.b.style.zIndex=9-i;q.b.style.visibility=q.x<-20||q.x>innerWidth+20||q.t<90||q.y>innerHeight-70?'hidden':'';q.b.style.transform=`translate(${X}px,${q.t-20}px) translate(-50%,-100%)`;q.b.style.setProperty('--x',Math.max(-e,Math.min(e,q.x-X))+'px');q.b.style.setProperty('--h',q.y-q.t+20+'px')})}
function buka(k){if(!G||!G.ready)return;masuk('Jelajah interior tipe 62');isi(RM);ruang(k||'tamu');$('jx').focus()}
function masuk(n){JL=true;$('jl').setAttribute('aria-label',n);turJeda();turUI();kembali=document.activeElement;document.documentElement.style.overflow='hidden';document.documentElement.classList.add('jj');aktif();$('jl').classList.add('on')}
function tutup(){if(!JL)return;JL=false;turUI();document.documentElement.style.overflow='';document.documentElement.classList.remove('jj');$('jl').classList.remove('on');$('jp').classList.remove('on');JF=null;G.fasil(null);G.explore(null);aktif();kembali&&kembali.focus&&kembali.focus({preventScroll:true})}
$('jb').onclick=()=>{const p=G.getP(),i=AK.indexOf('t1');buka(['teras','tamu','dapur','bawah','utama','balkon'][Math.min(5,Math.max(0,Math.round(p-i)))])};$('jx').onclick=tutup;$('jr2').onclick=$('jp').onclick=e=>{const b=e.target.closest('button');if(b)JF?fasilitas(b.dataset.r):ruang(b.dataset.r)};
{const pt=new Map(),j=$('jl');let pd=0;j.addEventListener('pointerdown',e=>{if(e.target.closest('button,.rm'))return;pt.set(e.pointerId,e);pd=0;j.setPointerCapture(e.pointerId)});
 j.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;pt.set(e.pointerId,e);if(pt.size>1){const[u,v]=[...pt.values()],l=Math.hypot(u.clientX-v.clientX,u.clientY-v.clientY);if(pd&&l)G.zum(pd/l);pd=l;return}G.drag(e.clientX-a.clientX,e.clientY-a.clientY)});['pointerup','pointercancel'].forEach(t=>j.addEventListener(t,e=>{pt.delete(e.pointerId);pd=0}));
 j.addEventListener('wheel',e=>{if(!JF||e.target.closest('.rm'))return;e.preventDefault();G.zum(Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.0014))},{passive:false});
 addEventListener('keydown',e=>{if(!JL)return;if(e.key==='Escape')tutup();const k={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(k&&!e.target.closest('.rm')){e.preventDefault();G.drag(...k)}if(e.key==='Tab'){const f=$$('#jl button').filter(b=>b.offsetParent&&getComputedStyle(b).visibility==='visible'),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-pilih]');if(a)pilih(a.dataset.pilih,true);const t=e.target.closest('[data-tipe]');if(t){S.ft=[+t.dataset.tipe];S.fh=1210;daftar();resetPeta()}if(e.target.closest('[data-jelajah]'))buka('tamu');const fa=e.target.closest('[data-fas]');if(fa)bukaFas(fa.dataset.fas)});

/* titik kamera per bagian */
let AK=[],mk=[],ys=[];
function jalur(){const V=G.V,w=G.wp,g=G.gw,f=(x,y,z)=>V(x,y,z);
 const K={
 hero:{p:f(52,27,126),l:f(6,15,20),t:.82,fov:42,orbit:1,ox:.1,oy:-.17,near:2},
 land:{p:f(24,150,96),l:f(-3,0,4),t:.12,b:-1,road:0,ox:.15,oy:.2,fov:44,near:2},
 land2:{p:f(10,142,104),l:f(-3,0,4),t:.15,b:-1,road:0,ox:.15,oy:.2,fov:44,near:2},
 infra:{p:f(-72,82,104),l:f(-4,0,2),t:.24,b:-.02,road:1,ox:.16,oy:.2,fov:44,near:2},
 b0:{p:f(50,40,86),l:f(2,0,18),t:.3,b:0,ox:.17,oy:.18,near:2},
 b1:{p:f(78,54,4),l:f(4,0,-2),t:.42,b:.5,ox:.17,oy:.18,near:2,lin:1,hold:0,via:[f(82,44,46)]},
 b2:{p:f(-92,62,84),l:f(-38,0,16),t:.52,b:1,ox:.15,oy:.18,near:2,lin:1,hold:0,via:[f(40,66,-74),f(-52,70,-52),f(-118,62,14)]},
 nama:{p:innerWidth<innerHeight*.8?g(-5.3,2.3,-29):g(-5.4,2,-22.4),l:innerWidth<innerHeight*.8?g(4.6,1.9,-11.5):g(3.7,1.75,-10.2),azo:-85,t:.5,ox:.17,oy:.14,fov:50,near:.3,via:[f(-40,40,112),g(-4,13,-48)]},
 gate:{p:innerWidth<innerHeight*.8?g(0,2.9,-20):g(0,2.8,-15.5),l:innerWidth<innerHeight*.8?g(-1.9,2.7,4):g(-.7,2.9,8),azo:-62,t:.55,ox:.15,oy:.12,fov:52,near:.3,via:[g(-1.4,2.4,-20.5)]},
 plaza:{p:g(4.5,3.6,8.9),l:g(-13,3.5,10.2),t:.66,ox:.12,oy:.14,fov:54,near:.2,ahead:1,via:[g(.6,2.4,-4),g(0,2.3,3)]},
 street:{p:w(3.9,2.6,-4.5),l:w(2.45,4.75,3.6),azo:-85,t:.5,ox:.12,oy:.16,fov:67,near:.15,ahead:1,via:[g(.3,2.5,19),f(-7.6,2.6,42),f(-3,2.7,35.8),f(6,2.7,30.6),f(13.4,2.6,25),f(13.4,2.4,18.4)]},
 t1:{p:w(3.3,1.72,.1),l:w(1.75,1.55,5),azo:-85,t:.5,ox:.11,oy:.14,fov:62,near:.06,inn:.6,door:.15,via:[w(3.8,2.5,-2.6),w(3.5,2.3,-1.1)]},
 t2:{p:w(2.2,1.6,4.35),l:w(.95,1.02,6.7),azo:-85,t:.52,ox:.09,oy:.12,fov:66,near:.05,inn:1,door:1,via:[w(2.03,1.65,2.4),w(2.02,1.62,3.5)]},
 t3:{p:w(2.28,1.6,6.35),l:w(.55,1.2,8.75),azo:-85,t:.52,ox:.09,oy:.12,fov:66,near:.05,inn:1,door:1},
 t4:{p:w(2.98,1.64,7.2),l:w(4.05,.75,5.1),azo:-85,t:.53,ox:.07,oy:.1,fov:68,near:.05,inn:1,door:1,via:[w(2.25,1.6,7.8),w(2.8,1.62,7.95)]},
 t5:{p:w(2.35,4.82,6.05),l:w(4.15,4.02,4.75),azo:-85,t:.56,ox:.07,oy:.1,fov:68,near:.05,inn:1,door:1,halus:{la:1.15,p:-.1,a:2.3,z:1.9,sg:.34,tl:.95},via:[w(2.96,1.65,8.2),w(2.94,1.76,9.15),w(3.08,2.1,9.74),w(3.5,2.38,9.88),w(4,2.7,9.86),w(4.4,3.02,9.64),w(4.47,3.36,9.2),w(4.47,3.92,8.5),w(4.36,4.38,7.98),w(3.92,4.7,7.86),w(3.2,4.82,7.84),w(2.62,4.83,7.3)]},
 t6:{p:w(3.42,4.86,3.02),l:w(2.4,4,-6),azo:-10,t:.78,ox:.09,oy:.12,fov:64,near:.05,inn:.7,door:.2,via:[w(2.8,4.83,5.6),w(3.42,4.83,4.5)]},
 map:{p:f(-2,190,130),l:f(-2,0,4),t:.44,pick:1,ox:.148,oy:.2,fov:42,near:3,via:[w(1,9,-7),f(20,48,34)]},
 map2:{p:f(-2,190,130),l:f(-2,0,4),t:.44,pick:1,ox:.148,oy:.2,fov:42,near:3},
 book:{p:g(3.4,2.3,-13.5),l:g(-3.2,3.3,6),t:.95,ox:.18,oy:.24,fov:54,near:.2}};
 mk=$$('.k[data-k]');AK=mk.map(e=>e.dataset.k);G.setAnchors(AK.map(k=>K[k]))}
function ukur(){const s=scrollY;ys=mk.map(e=>e.getBoundingClientRect().top+s)}
const pad=$('padat');let solid=false;
function aktif(){if(!G||!G.ready)return;const r=pad.getBoundingClientRect();solid=r.top<=0&&r.bottom>=innerHeight;const q=$('d2').getBoundingClientRect(),tt=S.m2&&q.height>0&&q.top<=0&&q.bottom>=innerHeight-1;const hd=JL||!(solid||tt);G.setActive(hd);const kr=$('kavling').getBoundingClientRect();$('sn').classList.toggle('off',!hd||!JL&&r.top<130&&r.bottom>60||!JL&&S.m2&&kr.top<innerHeight*.5&&kr.bottom>innerHeight*.5||!JL&&innerWidth<=820&&$('booking').getBoundingClientRect().top<130)}
function gulir(now){if(!G||!G.ready)return;const y=scrollY+innerHeight/2;let i=0;while(i<ys.length-2&&y>ys[i+1])i++;const p=y<=ys[0]?0:Math.min(ys.length-1,i+(y-ys[i])/(ys[i+1]-ys[i]));const b=AK.indexOf('book');let jump=now===true;if(Math.abs(p-G.getP())>3.2)jump=true;if(p>b-1&&p<b&&solid)jump=true;G.setP(p,jump);aktif();const a=AK.indexOf('t1');$('jb').classList.toggle('on',p>a-.45&&p<a+5.5)}
let lb=false;
/* suasana: pagi, siang, senja, malam. ketuk lagi untuk kembali mengikuti cerita */
$$('#sn button').forEach(b=>b.onclick=()=>{const k=b.getAttribute('aria-pressed')==='true'?null:b.dataset.s;$$('#sn button').forEach(q=>q.setAttribute('aria-pressed',q.dataset.s===k));if(G&&G.suasana)G.suasana(k)});
function tiap(P,s){const n=Math.max(0,Math.min(176,Math.floor((s.b-.01-.055)/.9*176)+1)),k=s.b<=.06?0:n;if(tiap.k!==k){tiap.k=k;$('n_r').textContent=k;$('n_t').style.width=k/1.76+'%';$('n_b').textContent=k>=176?'Semua blok':'Blok '+D.kav[Math.min(175,k)].b}
 if(JF==='semua')pinFas();const on=s.pick>.9&&!JL;$('sn').classList.toggle('pk',s.pick>.45&&!JL);if(on!==lb){lb=on;$('lb').style.display=on?'':'none'}if(on){const mob=innerWidth<820,L=mob?0:Math.max(innerWidth*.024,14)+352,B=innerHeight*(mob?.52:1);LB.forEach(l=>{const q=G.project(l.x,l.f?6:8,l.z),v=q.v&&!(mob&&(l.t==='Taman bermain'||l.t==='Parkir bersama'))&&q.x>L+34&&q.x<innerWidth-34&&q.y>66&&q.y<B-8;l.el.style.visibility=v?'visible':'hidden';if(v)l.el.style.transform=`translate(${q.x}px,${q.y}px) translate(-50%,-100%)`})}}

/* keliling otomatis: detik jalan dan detik berhenti per titik */
const DT={land:[2.8,1.2],land2:[2,0],infra:[5,.8],b0:[2.2,0],b1:[4.6,0],b2:[5,.3],nama:[4.8,1.5],gate:[3.2,1.3],plaza:[3.6,.6],street:[7,1.4],t1:[3.2,.8],t2:[3.6,1.4],t3:[2.6,1],t4:[3.6,1],t5:[11,1.2],t6:[4,1.4],map:[5,0]};
let tur=null,turA=false,turP=false;const ot=$('ot');
const henti=()=>AK.map((k,i)=>({k,y:Math.round(ys[i]-innerHeight/2)})).filter(q=>DT[q.k]);
function turUI(){const h=henti(),e=h[h.length-1],v=turA&&!JL&&!!e&&scrollY<e.y-90&&(tur||scrollY>40);ot.classList.toggle('on',v);$('otT').textContent=tur?'Jeda':'Lanjut keliling';ot.classList.toggle('jln',!!tur)}
function turJeda(){if(!tur)return;cancelAnimationFrame(tur.r);clearTimeout(tur.w);tur=null;turUI()}
function turMulai(){if(!G||!G.ready)return;turJeda();ukur();turA=true;tur={r:0,w:0,y:scrollY,t:0};turLangkah();turUI()}
function turLangkah(){const h=henti(),i=h.findIndex(q=>q.y>scrollY+8);if(i<0){turJeda();return}const a=scrollY,b=h[i].y,[d,w]=DT[h[i].k],pr=i?h[i-1].y:0;
 if(reduce){scrollTo(0,b);tur.y=scrollY;tur.w=setTimeout(()=>{if(!tur)return;if(i===h.length-1)turJeda();else turLangkah()},3600);return}
 const D2=d*Math.max(.3,Math.min(1,(b-a)/Math.max(1,b-pr)));let t=0,l=performance.now();tur.y=a;
 const f=n=>{if(!tur)return;if(Math.abs(scrollY-tur.y)>6){turJeda();return}t+=Math.min(.1,Math.max(0,(n-l)/1000));l=n;const u=Math.min(1,t/D2),e=u*.55+u*u*(3-2*u)*.45;scrollTo({top:a+(b-a)*e,behavior:'instant'});tur.y=scrollY;
  if(u<1)tur.r=requestAnimationFrame(f);else if(i===h.length-1)turJeda();else tur.w=setTimeout(()=>tur&&turLangkah(),w*1000)};tur.r=requestAnimationFrame(f)}
$('mulai').onclick=e=>{if(document.documentElement.classList.contains('nogl'))return;e.preventDefault();if(G&&G.ready)turMulai();else turP=true};
ot.onclick=()=>tur?turJeda():turMulai();
addEventListener('wheel',turJeda,{passive:true});addEventListener('touchmove',turJeda,{passive:true});
addEventListener('pointerdown',e=>{if(!e.target.closest('#ot,#sn'))turJeda()},{passive:true});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key)&&!e.target.closest('#ot'))turJeda()});
addEventListener('scroll',()=>{if(turA)turUI()},{passive:true});

/* tanpa WebGL: langsung ke siteplan 2D */
function datar(){document.documentElement.classList.add('nogl');mode2(true,true);$$('#lahan,#jalan,#rumah,#nama,#gerbang,#fasad,#tur .st').forEach(e=>e.style.minHeight='auto');$('n_r').textContent=176;$('n_b').textContent='Semua blok';$('n_t').style.width='100%';$$('.card').forEach(c=>c.style.marginBlock='24px');warnai()}

$('ld').style.width='40%';
requestAnimationFrame(()=>setTimeout(()=>{try{if(!window.THREE||!G)throw 0;G.init($('c'),{reduce});G.onframe=tiap;jalur();ukur();resetPeta(true);warnai();gulir(true);if(turP){turP=false;turMulai()}$('ld').style.width='100%'}catch(e){console.warn('3D tidak tersedia',e);datar()}setTimeout(()=>$('ld').style.opacity=0,500);
 addEventListener('scroll',()=>gulir(),{passive:true});{let lw=innerWidth;addEventListener('resize',()=>{ukur();gulir();if(Math.abs(innerWidth-lw)>40){lw=innerWidth;setTimeout(()=>{resetPeta();if(S.m2)D2.muat(true)},60)}})};new ResizeObserver(()=>{ukur();gulir()}).observe(document.body)},30));
}
