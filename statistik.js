// Halaman statistik untuk tim: membaca /api/statistik (server/worker.js) dan menggambarnya.
{
const $=s=>document.getElementById(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(n,d)=>Number(n).toLocaleString('id-ID',{maximumFractionDigits:d||0}),ps=(a,b)=>b?a/b*100:0,pct=v=>v>0&&v<1?'<1%':nf(v)+'%';
const lama=s=>s<60?nf(s)+' dtk':Math.floor(s/60)+' mnt'+(Math.round(s%60)&&s<600?' '+Math.round(s%60)+' dtk':'');
const tgl=(h,o)=>new Date(h+'T00:00:00').toLocaleDateString('id-ID',o||{day:'numeric',month:'long',year:'numeric'}),tp=h=>tgl(h,{day:'numeric',month:'short'});
const WEB='https://keliling-freshea-green-garden.syamilharmony.workers.dev/',KS='fgg-statistik',ST=['Tersedia','Proses','Terjual'];
const K=window.FGG.kav.map(d=>({id:d.b+' '+d.n,b:d.b,n:d.n,t:d.t,lt:d.lt,s:d.s,q:(()=>{const c=Math.cos(d.a),s=Math.sin(d.a),r=[];for(let i=0;i<d.p.length;i+=2)r.push([d.o[0]+d.p[i]*c-d.p[i+1]*s,d.o[1]+d.p[i]*s+d.p[i+1]*c]);return r})()}));
let R=null,H=30,semua=false,urut='ramai',buka=false,sandi='';
const get=(s,k)=>{try{return s.getItem(k)}catch(e){return null}},set=(s,k,v)=>{try{v==null?s.removeItem(k):s.setItem(k,v)}catch(e){}};

/* masuk */
function pintu(teks,belum){$('isi').hidden=true;$('pintu').hidden=false;$('cara0').hidden=!belum;$('sd0').hidden=!!belum;$('sd0').style.display=belum?'none':'grid';$('ps').textContent=teks||'';if(!belum)$('sd').focus()}
async function ambil(){$('isi').classList.add('sb');let r;try{r=await fetch('/api/statistik?hari='+H,{headers:{authorization:'Bearer '+encodeURIComponent(sandi)}})}catch(e){$('isi').classList.remove('sb');if(!R)pintu('Tidak tersambung. Periksa internet lalu coba lagi.');return}
 $('isi').classList.remove('sb');if(r.status===503){pintu('',true);return}if(r.status===401){set(localStorage,KS);set(sessionStorage,KS);pintu(sandi?'Kata sandi salah.':'');return}if(r.status===429){pintu('Terlalu banyak percobaan. Coba lagi 10 menit lagi.');return}if(!r.ok){pintu('Statistik gagal dimuat. Coba lagi sebentar.');return}
 R=await r.json();set($('ig').checked||get(localStorage,KS)?localStorage:sessionStorage,KS,sandi);if(get(localStorage,'fgg-tim')==null)set(localStorage,'fgg-tim','1');$('tm').checked=get(localStorage,'fgg-tim')==='1';$('pintu').hidden=true;$('isi').hidden=false;gambar()}
$('fm').onsubmit=e=>{e.preventDefault();sandi=$('sd').value;$('ps').textContent='';ambil()};
$('kl').onclick=()=>{set(localStorage,KS);set(sessionStorage,KS);sandi='';R=null;$('sd').value='';pintu()};
$('tm').onchange=e=>set(localStorage,'fgg-tim',e.target.checked?'1':'0');

/* keterangan mengambang */
const tt=$('tt');function tip(h,x,y){if(!h){tt.classList.remove('on');return}tt.innerHTML=h;const w=tt.offsetWidth,t=tt.offsetHeight;tt.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';tt.style.top=(y-t-14<8?y+18:y-t-14)+'px';tt.classList.add('on')}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-i],[data-tip]'))tip()});addEventListener('scroll',()=>tip(),{passive:true});
document.addEventListener('pointerover',e=>{const b=e.target.closest('[data-tip]');if(b){const r=b.getBoundingClientRect();tip(b.dataset.tip,r.left+r.width/2,b.dataset.y?r.top+r.height*b.dataset.y:r.top)}});
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-tip]')&&e.pointerType==='mouse')tip()});
document.addEventListener('focusin',e=>{const b=e.target.closest('[data-tip]');if(b&&b.matches(':focus-visible')){const r=b.getBoundingClientRect();tip(b.dataset.tip,r.left+r.width/2,r.top)}});

const J=(j,k)=>R.jejak.find(r=>r.jenis===j&&r.k===String(k))||{n:0,kali:0,detik:0};
const bar=(id,L,mx,f)=>{mx=mx||Math.max(1,...L.map(r=>r[1]));$(id).innerHTML=L.map(r=>`<li class="${r[1]?'':'nl'}"><span>${esc(r[0])}</span><span class="t"><i style="width:${r[1]/mx*100}%"></i></span><span class="v">${f?f(r[1]):nf(r[1])}</span></li>`).join('')};
const dilihat=d=>d.v.n?d.v.detik/d.v.n:0;

function gambar(){const a=R.kini,l=R.lalu,N=a.sesi,banding=R.pertama&&R.pertama<=R.lalu0&&l.sesi>0;
 $$('#rg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.h===H));
 $('rt').textContent=(R.pertama&&R.pertama>R.dari?tgl(R.pertama):tgl(R.dari))+' sampai '+tgl(R.sampai)+(R.pertama&&R.pertama>R.dari?', sejak pencatatan dimulai':'');
 const beda=(x,y)=>{if(!banding||!y)return'';const d=Math.round((x/y-1)*100);return d?`${d>0?'Naik':'Turun'} ${nf(Math.abs(d))}% dari ${H} hari sebelumnya`:`Sama dengan ${H} hari sebelumnya`};
 $('ak').innerHTML=[['Kunjungan',nf(N),beda(a.sesi,l.sesi)],['Membuka kavling',nf(a.kavling),N?pct(ps(a.kavling,N))+' dari kunjungan':''],['Klik WhatsApp',nf(a.wa),N?pct(ps(a.wa,N))+' dari kunjungan':''],['Rata-rata lama melihat',lama(a.detik).replace(/ (mnt|dtk)/g,'<small> $1</small>'),beda(a.detik,l.detik)]].map(r=>`<div><dt>${r[0]}</dt><dd class="n">${r[1]}</dd><dd class="s">${r[2]}</dd></div>`).join('');
 $('ks0').hidden=N>0;$('ada').hidden=!N;if(!N)return;
 K.forEach(d=>{d.v=J('kavling',d.id);d.wa=J('wa',d.id).n});peta();daftar();

 /* perjalanan */
 const B=[['awal','Halaman awal'],['keliling','Keliling 3D'],['tur','Isi rumah'],['kavling','Peta kavling'],['tipe','Tipe rumah'],['lokasi','Fasilitas'],['cicilan','Cicilan'],['survey','Jadwal survey']],ak=k=>(R.akhir.find(r=>r.k===k)||{n:0}).n;
 $('fn').innerHTML='<li class="kp"><span>Bagian</span><span></span><span class="v">Sampai</span><span class="h">Berhenti</span></li>'+B.map(b=>[b[1],Math.max(J('bagian',b[0]).n,b[0]==='awal'?N:0),ak(b[0])]).concat([['Klik WhatsApp',a.wa,null]]).map(r=>`<li><span>${r[0]}</span><span class="t"><i style="width:${ps(r[1],N)}%"></i></span><span class="v">${pct(ps(r[1],N))}</span><span class="h">${r[2]==null?'':nf(r[2])}</span></li>`).join('');

 /* yang dicari */
 const JN=k=>(R.jenis.find(r=>r.k===k)||{n:0}).n,ket=(n,x)=>n?`${nf(n)} kunjungan ${x}.`:`Belum ada yang ${x}.`;
 const AR=['Utara','Timur laut','Timur','Tenggara','Selatan','Barat daya','Barat','Barat laut'];$('arS').textContent=ket(JN('arah'),'memakai pilihan arah');bar('arB',AR.map(x=>[x,J('arah',x.toLowerCase()).n]).sort((p,q)=>q[1]-p[1]));
 $('tpS').textContent=ket(JN('tipe'),'menyaring tipe di peta');bar('tpB',[39,45,52,62].map(t=>['Tipe '+t,J('tipe',t).n]));
 const hg=[700,800,900,1000,1100,1200].map(h=>[h<1000?`Rp${h} juta`:`Rp${nf(h/1000,1)} miliar`,J('harga',h).n]);$('hgS').textContent=ket(JN('harga'),'menurunkan batas harga');bar('hgB',hg);

 /* per hari, minggu, atau bulan */
 const m=new Map(R.harian.map(r=>[r.hari,r])),P=[],aw=R.pertama>R.dari?R.pertama:R.dari;for(let t=new Date(aw+'T00:00:00Z');;t.setUTCDate(t.getUTCDate()+1)){const h=t.toISOString().slice(0,10);if(h>R.sampai)break;P.push({hari:h,sesi:0,wa:0,...m.get(h)})}
 let G=P.map(p=>({j:tp(p.hari),l:tgl(p.hari,{weekday:'long',day:'numeric',month:'long'}),n:p.sesi,wa:p.wa}));const mg=P.length>31,bl=P.length>120;
 if(mg){G=[];const kel=new Map();P.forEach((p,i)=>{const k=bl?p.hari.slice(0,7):Math.floor((P.length-1-i)/7),g=kel.get(k)||kel.set(k,{a:p.hari,b:p.hari,n:0,wa:0}).get(k);g.b=p.hari;g.n+=p.sesi;g.wa+=p.wa});kel.forEach(g=>G.push({j:bl?tgl(g.a,{month:'short'}):tp(g.a),l:bl?tgl(g.a,{month:'long',year:'numeric'}):tp(g.a)+' sampai '+tp(g.b),n:g.n,wa:g.wa}))}
 $('hrJ').textContent='Kunjungan per '+(bl?'bulan':mg?'minggu':'hari');kolom('hr',G,1100,230,x=>`<b>${nf(x.n)} kunjungan</b><br>${x.l}<br>${nf(x.wa)} klik WhatsApp`);
 $('hrT').innerHTML=G.slice().reverse().map(x=>`<tr><td>${x.l}</td><td>${nf(x.n)}</td><td>${nf(x.wa)}</td></tr>`).join('');

 const SN={langsung:'Langsung atau tidak terbaca',whatsapp:'WhatsApp',tiktok:'TikTok',youtube:'YouTube'};$('sb').innerHTML=R.sumber.map(r=>`<tr><td>${esc(SN[r.k]||(r.k[0].toUpperCase()+r.k.slice(1)).replace(/-/g,' '))}</td><td>${nf(r.n)}</td><td>${nf(r.wa)}</td></tr>`).join('');
 const jm=Array.from({length:24},(_,i)=>{const n=(R.jam.find(r=>r.jam===i)||{n:0}).n,z=v=>String(v).padStart(2,'0')+'.00';return{j:i%6?'':z(i),l:z(i)+' sampai '+z((i+1)%24),n}}),mx=jm.reduce((p,q)=>q.n>p.n?q:p);
 $('jmS').textContent='Paling ramai pukul '+mx.l+' WIB.';kolom('jm',jm,540,190,x=>`<b>${nf(x.n)} kunjungan</b><br>${x.l}`,true);

 bar('ft',[['Keliling sendiri','jalan'],['Keliling otomatis','keliling otomatis'],['Masuk rumah tipe 62','interior 62'],['Masuk rumah tipe 45','interior 45'],['Bedah rumah','bedah'],['Fasilitas 3D','fasilitas'],['Siteplan 2D','siteplan 2D'],['Musik','musik'],['Salin pesan','pesan disalin']].map(f=>[f[0],ps(J('fitur',f[1]).n,N)]).sort((p,q)=>q[1]-p[1]),0,pct);
 $('cc').textContent=ket(JN('cicilan'),'mencoba hitungan cicilan')+(JN('survey')?` ${nf(JN('survey'))} mulai mengisi jadwal survey.`:'');bar('ccB',CR.map(c=>[c[1],J('cicilan',c[0]).n]));
 bar('al',['hp','laptop'].map(k=>[k==='hp'?'HP':'Laptop',ps((R.alat.find(r=>r.k===k)||{n:0}).n,N)]),100,pct)}
const CR=[['kpr','KPR'],['tahap','Tunai bertahap'],['keras','Tunai keras']];

/* grafik kolom */
function kolom(id,L,W,Hh,f,tight){const sempit=$(id).clientWidth<560;if(sempit){W=Math.max(320,$(id).clientWidth);Hh=190}const mx=Math.max(...L.map(x=>x.n),1),st=[1,2,5,10,20,50,100,200,500,1000,2000,5000,1e4,2e4,5e4].find(s=>mx/s<=4)||1e5,top=Math.ceil(mx/st)*st,l=String(nf(top)).length*7.5+8,b=24,y=v=>10+(Hh-b-10)*(1-v/top),w=(W-l)/L.length,bw=Math.min(24,w-Math.max(2,w*.24)),ti=tight?1:Math.ceil(L.length/(W/(sempit?62:74)));
 let s='';for(let v=0;v<=top;v+=st)s+=`<line class="g" x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${l-8}" y="${y(v)+4}" text-anchor="end">${nf(v)}</text>`;
 L.forEach((x,i)=>{const X=l+w*i+(w-bw)/2,Y=y(x.n),h=y(0)-Y,r=Math.min(4,h,bw/2);s+=`<rect class="h" x="${l+w*i}" y="0" width="${w}" height="${Hh-b}" ${tight?'':'tabindex="0"'} data-tip="${esc(f(x))}" data-y="${(Y/(Hh-b)).toFixed(3)}" aria-label="${esc(x.l+', '+x.n+' kunjungan')}" role="img"/>`+(x.n?`<path class="b" pointer-events="none" d="M${X} ${y(0)}v${-(h-r)}q0 ${-r} ${r} ${-r}h${bw-2*r}q${r} 0 ${r} ${r}v${h-r}z"/>`:'')+((L.length-1-i)%ti===0||tight?`<text x="${tight?l+w*i:Math.min(W-16,l+w*(i+.5))}" y="${Hh-5}" text-anchor="${tight?'start':'middle'}">${x.j}</text>`:'')});
 $(id).innerHTML=`<svg viewBox="0 0 ${W} ${Hh}">${s}</svg>`}

/* peta: warna makin tua, makin banyak pengunjung yang membuka */
let kls=[];const kelas=n=>{if(!n)return 0;let i=0;while(i<kls.length-1&&n>kls[i])i++;return Math.round((i+1)*5/kls.length)};
function peta(){const put=$('pt').clientWidth<620,T=p=>put?[-p[1],p[0]]:p,L=K.filter(d=>semua||d.s===0),mx=Math.max(0,...L.map(d=>d.v.n)),c=Math.min(5,mx);kls=Array.from({length:c},(_,i)=>Math.ceil(mx*(i+1)/c));
 const A=K.flatMap(d=>d.q.map(T)),x0=Math.min(...A.map(p=>p[0]))-5,y0=Math.min(...A.map(p=>p[1]))-5,x1=Math.max(...A.map(p=>p[0]))+5,y1=Math.max(...A.map(p=>p[1]))+5;
 const lb=[...new Set(K.map(d=>d.b))].map(b=>{const q=K.filter(d=>d.b===b).flatMap(d=>d.q.map(T));return[b,q.reduce((s,p)=>s+p[0],0)/q.length,q.reduce((s,p)=>s+p[1],0)/q.length]}),fs=put?4.3:3.5;
 $('pt').innerHTML=`<svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" role="img" aria-label="Siteplan Freshea Green Garden, warna kavling menunjukkan jumlah pengunjung yang membukanya. Angkanya ada di daftar di bawah.">${K.map((d,i)=>{const a=semua||d.s===0;return`<polygon class="k${a&&!d.v.n?' nol':''}" data-i="${i}" points="${d.q.map(p=>T(p).map(v=>v.toFixed(2)).join()).join(' ')}" fill="var(--${a?'q'+kelas(d.v.n):'mati'})"/>`}).join('')}${lb.map(l=>`<text x="${l[1].toFixed(1)}" y="${l[2].toFixed(1)}" font-size="${fs}">${l[0]}</text>`).join('')}</svg>`;
 $$('#km button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='1')===semua));
 const nol=L.filter(d=>!d.v.n).length;$('kp').textContent=`${nf(L.length-nol)} dari ${nf(L.length)} kavling${semua?'':' yang tersedia'} pernah dibuka. Ketuk kavling untuk melihat angkanya.`;
 $('lg').innerHTML=(nol?'<span><i style="background:#fff;box-shadow:inset 0 0 0 1.5px #9db09f"></i>Belum dibuka</span>':'')+kls.map((v,i)=>`<span><i style="background:var(--q${Math.round((i+1)*5/kls.length)})"></i>${(i?kls[i-1]+1:1)===v?v:(i?kls[i-1]+1:1)+' sampai '+v}${i===kls.length-1?' pengunjung':''}</span>`).join('')+(semua?'':'<span><i style="background:var(--mati)"></i>Proses atau terjual</span>')}
const isiK=d=>`<b>${esc(d.id)}</b><br>Tipe ${d.t}, tanah ${d.lt} m², ${ST[d.s].toLowerCase()}<br>${d.v.n?`${nf(d.v.n)} pengunjung, dilihat rata-rata ${lama(dilihat(d))}<br>${nf(d.wa)} klik WhatsApp`:'Belum ada yang membuka'}`;
const pilih=(i,x,y)=>{$$('#pt .k.on').forEach(e=>e.classList.remove('on'));if(i==null){tip();return}const e=$('pt').querySelector(`[data-i="${i}"]`);e.classList.add('on');if(x==null){const r=e.getBoundingClientRect();x=r.left+r.width/2;y=r.top}tip(isiK(K[i]),x,y)};
$('pt').addEventListener('pointermove',e=>{const k=e.target.closest('.k');if(e.pointerType==='mouse')k?pilih(k.dataset.i,e.clientX,e.clientY):pilih()});$('pt').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')pilih()});
$('pt').addEventListener('click',e=>{const k=e.target.closest('.k');k?pilih(k.dataset.i):pilih()});

/* daftar kavling */
const susun=()=>{const L=K.map((d,i)=>({d,i})).filter(o=>semua||o.d.s===0);return urut==='sepi'?L.sort((a,b)=>a.d.v.n-b.d.v.n||dilihat(a.d)-dilihat(b.d)):urut==='wa'?L.filter(o=>o.d.wa).sort((a,b)=>b.d.wa-a.d.wa||b.d.v.n-a.d.v.n):L.sort((a,b)=>b.d.v.n-a.d.v.n||b.d.v.detik-a.d.v.detik)};
function daftar(){const L=susun(),mx=Math.max(1,...K.map(d=>d.v.n)),M=buka?L:L.slice(0,10);$$('#ur button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.u===urut));
 $('uk').textContent={ramai:'Diurutkan dari yang paling banyak dibuka.',sepi:'Kavling yang jarang atau belum pernah dibuka. Bisa jadi bahan konten atau ditawarkan duluan.',wa:'Kavling yang dipilih saat pengunjung menekan tombol WhatsApp.'}[urut]+(semua?' Semua status.':' Hanya yang tersedia.');
 $('tb').innerHTML=M.map(({d,i})=>`<tr data-k="${i}"><td><b>${esc(d.id)}</b><small>Tipe ${d.t}, ${d.lt} m²${semua?', '+ST[d.s].toLowerCase():''}</small></td><td><span class="bs"><span class="trk">${d.v.n?`<i style="width:${d.v.n/mx*100}%"></i>`:''}</span><span>${nf(d.v.n)}</span></span></td><td style="white-space:nowrap">${d.v.n?lama(dilihat(d)):'-'}</td><td>${d.wa||'-'}</td></tr>`).join('')||'<tr><td colspan="4" style="text-align:left">Belum ada klik WhatsApp dengan kavling terpilih di rentang ini.</td></tr>';
 $('lb').hidden=L.length<=10;$('lb').textContent=buka?'Ringkas jadi 10':`Lihat semua ${nf(L.length)} kavling`}
$('ur').onclick=e=>{const b=e.target.closest('button');if(b){urut=b.dataset.u;daftar()}};$('lb').onclick=()=>{buka=!buka;daftar()};
$('km').onclick=e=>{const b=e.target.closest('button');if(b){semua=b.dataset.m==='1';peta();daftar()}};
$('rg').onclick=e=>{const b=e.target.closest('button');if(b&&+b.dataset.h!==H){H=+b.dataset.h;$$('#rg button').forEach(x=>x.setAttribute('aria-pressed',x===b));ambil()}};
$('csv').onclick=()=>{const L=[['Kavling','Tipe','Luas tanah','Status','Pengunjung','Kali dibuka','Rata-rata dilihat (detik)','Klik WhatsApp'],...K.slice().sort((a,b)=>b.v.n-a.v.n).map(d=>[d.id,d.t,d.lt,ST[d.s],d.v.n,d.v.kali,Math.round(dilihat(d)),d.wa])],a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+L.map(r=>r.map(v=>typeof v==='string'?`"${v}"`:v).join(';')).join('\r\n')],{type:'text/csv'}));a.download=`Kavling dilirik ${R.dari} sampai ${R.sampai}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};

/* tautan per tempat */
const tl=()=>WEB+'?dari='+$('tlS').value.replace(/ /g,'-');$('tlS').onchange=()=>$('tlO').textContent=tl();$('tlO').textContent=tl();
$('tlC').onclick=async()=>{try{await navigator.clipboard.writeText(tl());$('tlC').textContent='Tersalin'}catch(e){const r=document.createRange();r.selectNodeContents($('tlO'));getSelection().removeAllRanges();getSelection().addRange(r);$('tlC').textContent='Tekan lama'}setTimeout(()=>$('tlC').textContent='Salin',1800)};
let lw=innerWidth;addEventListener('resize',()=>{if(Math.abs(innerWidth-lw)>30&&R&&!$('isi').hidden){lw=innerWidth;gambar()}});

sandi=get(localStorage,KS)||get(sessionStorage,KS)||'';ambil();
}
