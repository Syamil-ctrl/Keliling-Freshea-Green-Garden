// Catatan kunjungan anonim: kavling yang dibuka, arah dan tipe yang dicari, dan di bagian mana orang berhenti.
// Tidak mencatat nama, nomor HP, isi pesan, atau alamat IP, dan tidak memakai cookie. Dibaca di statistik.html.
(()=>{
const LS='fgg-tim',SS='fgg-sesi',$=s=>document.getElementById(s);
const q=new URLSearchParams(location.search);let tim=false;try{tim=localStorage.getItem(LS)==='1'}catch(e){}
window.FGGCatat=()=>{};
const sumber0=()=>{const d=(q.get('dari')||q.get('utm_source')||'').toLowerCase().replace(/[^a-z0-9 ._-]/g,'').slice(0,30);if(d)return d;let h='';try{h=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
 if(!h||h===location.hostname)return'langsung';return/instagram/.test(h)?'instagram':/tiktok/.test(h)?'tiktok':/facebook|fb\./.test(h)?'facebook':/whatsapp|wa\.me/.test(h)?'whatsapp':/google\./.test(h)?'google':/threads/.test(h)?'threads':/youtu/.test(h)?'youtube':h.replace(/^www\./,'').slice(0,30)};
const SB=sumber0();
// tanda asal dihapus dari alamat, supaya tautan yang dibagikan ulang tidak salah tercatat
if(q.has('dari')||q.has('utm_source')){['dari','utm_source','utm_medium','utm_campaign'].forEach(k=>q.delete(k));const s=q.toString();try{history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash)}catch(e){}}
// tidak dicatat: perangkat tim, robot, pengunjung yang meminta tidak dilacak, dan pratinjau di luar web
if(tim||navigator.webdriver||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||!/^https?:$/.test(location.protocol)||window.claude)return;

const acak=()=>{const a=new Uint8Array(10);crypto.getRandomValues(a);return[...a].map(v=>v.toString(16).padStart(2,'0')).join('')};
let Z=null;try{Z=JSON.parse(sessionStorage.getItem(SS))}catch(e){}
if(!Z||Date.now()-Z.t>18e5)Z={id:acak(),sumber:SB,detik:0,akhir:'awal',J:{}};
const ubah=new Set();let kotor=true;
const simpan=()=>{Z.t=Date.now();try{sessionStorage.setItem(SS,JSON.stringify(Z))}catch(e){}};
function catat(j,v,det){v=String(v);const k=j+'|'+v,r=Z.J[k]=Z.J[k]||[0,0];if(det)r[1]+=det;else r[0]++;ubah.add(k);kotor=true}
const alat=matchMedia('(max-width:820px),(max-height:500px)').matches||matchMedia('(pointer:coarse)').matches?'hp':'laptop';

/* lama: hanya dihitung saat halaman terlihat dan ada gerakan dalam 60 detik terakhir */
let bK='',gerak=Date.now(),lalu=Date.now(),kav=null,kd=0;['pointerdown','pointermove','scroll','keydown','touchmove'].forEach(e=>addEventListener(e,()=>{gerak=Date.now()},{passive:true,capture:true}));
function detak(){const n=Date.now(),d=Math.min(5,(n-lalu)/1000);lalu=n;if(document.hidden||n-gerak>6e4)return;Z.detik+=d;if(kav&&bK==='kavling')kd+=d}
const lepas=()=>{if(kav&&kd>=1)catat('kavling',kav,Math.round(kd));kav=null;kd=0};
setInterval(detak,1000);

/* bagian halaman yang sedang dilihat */
const B=[['awal','awal'],['lahan','keliling'],['jalan','keliling'],['rumah','keliling'],['nama','keliling'],['gerbang','keliling'],['fasad','keliling'],['tur','tur'],['kavling','kavling'],['tipe','tipe'],['lokasi','lokasi'],['kpr','cicilan'],['booking','survey']].map(b=>[$(b[0]),b[1]]).filter(b=>b[0]);
let bT=0;
function bagian(){const m=innerHeight*.55;let k='awal';for(const b of B)if(b[0].getBoundingClientRect().top<=m&&b[0].offsetHeight)k=b[1];if(k!==bK){bK=k;bT=Date.now();return}
 // dihitung setelah berhenti di situ 1,2 detik, supaya yang cuma terlewat tidak ikut
 if(Date.now()-bT>1200&&Z.akhir!==k||!Z.J['bagian|'+k]&&Date.now()-bT>1200){Z.akhir=k;kotor=true;if(!Z.J['bagian|'+k])catat('bagian',k)}}
setInterval(()=>{if(!document.hidden&&!document.documentElement.classList.contains('jj'))bagian()},400);

/* kejadian dari ui.js */
window.FGGCatat=(j,v)=>{if(j==='kavling'){if(v===kav)return;detak();lepas();if(v){kav=v;catat(j,v)}}else catat(j,String(v))};

/* tombol yang cukup dibaca dari halaman */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target;if(!t)return;const p=s=>t.closest(s);let b;
 if(b=p('#fT button')){if(b.getAttribute('aria-pressed')!=='true')catat('tipe',b.dataset.t)}
 else if(b=p('#arG button')){if(b.dataset.a!=='x'&&b.getAttribute('aria-pressed')!=='true')catat('arah',['utara','timur laut','timur','tenggara','selatan','barat daya','barat','barat laut'][b.dataset.a])}
 else if(b=p('#tp button'))catat('denah',b.dataset.t);
 else if(b=p('#cara button'))catat('cicilan',b.dataset.v);
 else if(p('#wa')){const k=$('bK').value;catat('wa',k||'-');setTimeout(kirim,0)}
 else if(p('#cp'))catat('fitur','pesan disalin');
 else if(p('#mulai'))catat('fitur','keliling otomatis');
 else if(p('#m2'))catat('fitur','siteplan 2D');
 else if((b=p('#ms'))&&b.getAttribute('aria-pressed')!=='true')catat('fitur','musik');
},true);
const sekali={};const satu=(k,f)=>{if(!sekali[k]){sekali[k]=1;f()}};
addEventListener('change',e=>{const i=e.target.id;if(i==='fH'){if(+e.target.value<1200)catat('harga',Math.ceil(e.target.value/100)*100)}else if(/^k(H|D|T|M|Kav)$/.test(i))satu('cicil',()=>catat('cicilan',(document.querySelector('#cara [aria-pressed=true]')||{dataset:{v:'kpr'}}).dataset.v));else if(/^b[NTOKC]$/.test(i))satu('survey',()=>catat('survey','isi'))},true);
/* layar penuh: keliling sendiri, bedah rumah, interior, fasilitas */
const tampil=(id,f)=>{const e=$(id);if(!e)return;let v=e.classList.contains('on');new MutationObserver(()=>{const n=e.classList.contains('on');if(n&&!v)f(e);v=n}).observe(e,{attributes:true,attributeFilter:['class']})};
addEventListener('load',()=>{tampil('ks',()=>catat('fitur','jalan'));tampil('bd',()=>catat('fitur','bedah'));tampil('jl',e=>{const l=e.getAttribute('aria-label')||'';catat('fitur',/tipe 45/.test(l)?'interior 45':/tipe 62/.test(l)?'interior 62':'fasilitas')})});

/* kirim: jumlah sejauh ini, hanya yang berubah. saat halaman ditinggalkan semuanya dikirim ulang, jaga-jaga ada kiriman yang hilang */
function kirim(semua){if(!kotor&&!ubah.size)return;if(kav){const d=Math.round(kd);if(d>=1){catat('kavling',kav,d);kd-=d}}
 const U=(semua===true?Object.keys(Z.J):[...ubah]).slice(-80),jejak=U.map(k=>{const i=k.indexOf('|'),r=Z.J[k];return[k.slice(0,i),k.slice(i+1),Math.max(1,r[0]),r[1]]});
 const isi=JSON.stringify({id:Z.id,alat,sumber:Z.sumber,detik:Math.round(Z.detik),akhir:Z.akhir,jejak});simpan();
 let ok=false;try{ok=navigator.sendBeacon&&navigator.sendBeacon('/api/catat',isi)}catch(e){}
 if(!ok)try{fetch('/api/catat',{method:'POST',body:isi,keepalive:true}).catch(()=>{})}catch(e){}
 U.forEach(k=>ubah.delete(k));kotor=ubah.size>0}
setTimeout(kirim,5000);setInterval(()=>{if(!document.hidden)kirim()},30000);
document.addEventListener('visibilitychange',()=>{detak();if(document.hidden){kotor=true;kirim(true)}else lalu=Date.now()});addEventListener('pagehide',()=>{detak();kotor=true;kirim(true)});
})();
