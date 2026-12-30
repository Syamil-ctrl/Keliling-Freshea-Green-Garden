// Pemandangan dari rumah: konsumen berdiri di balkon kavling yang dipilih dan melihat ke depan rumahnya.
// Fasad tanpa balkon dilihat dari jendela lantai atas, tipe 39 dari teras. Titik matanya dari mataRumah di scene.js.
(function(){
const D=window.FGG,G=window.FGG3D;if(!G)return;
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),$=s=>document.getElementById(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NM={balkon:'balkon',jendela:'lantai atas',teras:'teras'};
// arah dan tinggi matahari, derajat dari utara searah jarum jam. kira-kira pukul 07.30, 11.00, dan 17.15
const MATA={pagi:[88,22],siang:[66,72],senja:[-88,10],malam:[-155,40]};

document.head.insertAdjacentHTML('beforeend',`<style>
#bk{position:fixed;inset:0;z-index:40;display:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab;overflow:hidden}#bk.on{display:block}#bk:active{cursor:grabbing}#bk button{touch-action:manipulation;cursor:pointer}
#bkN{position:absolute;left:14px;top:14px;background:#fff;border-radius:14px;padding:13px 17px 12px;max-width:min(400px,calc(100vw - 160px));pointer-events:none}#bkN b{display:block;font:700 23px/1.08 "League Spartan",sans-serif}#bkN span{display:block;font-size:14.5px;line-height:1.42;color:var(--mute);margin-top:5px}
#bkX{position:absolute;right:14px;top:14px}
#bkB{position:absolute;left:0;right:0;bottom:0;display:grid;gap:9px;justify-items:center;padding:0 0 calc(14px + env(safe-area-inset-bottom,0px));pointer-events:none}
#bkL{display:flex;gap:7px;max-width:100%;overflow-x:auto;scrollbar-width:none;padding:2px 14px;pointer-events:auto;touch-action:pan-x}#bkL::-webkit-scrollbar{display:none}#bkL button{flex:none;min-height:44px;border:0;border-radius:10px;background:#fff;color:var(--ink);font-weight:700;font-size:15px;padding:0 14px}#bkL button:hover{background:#e6f3d6}#bkL button[aria-pressed=true]{background:var(--lime);color:#12301a}
#bkC{margin:0 14px;background:rgba(13,53,32,.82);color:#fff;border-radius:9px;padding:6px 12px;font-size:13px;line-height:1.4;text-align:center;max-width:760px;text-wrap:balance}
@media(min-width:821px) and (min-height:501px){#bkL{flex-wrap:wrap;justify-content:center;max-width:1000px}}
@media(max-width:820px),(max-height:500px){#bkN{left:10px;top:10px;padding:11px 14px;max-width:calc(100vw - 142px)}#bkN b{font-size:20px}#bkN span{font-size:14px}#bkX{right:10px;top:10px;min-height:42px;padding:0 15px}#bkL{padding:2px 10px}#bkC{margin:0 10px}}
@media(max-height:500px){#bkB{gap:6px;padding-bottom:8px}#bkC{font-size:12px;padding:4px 10px}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="bk" role="dialog" aria-modal="true" aria-labelledby="bkJ"><div id="bkN" aria-live="polite"><b id="bkJ"></b><span id="bkS"></span></div><button class="btn" type="button" id="bkX">Tutup</button>
<div id="bkB"><div id="bkL" role="group" aria-label="Kavling lain yang tersedia di blok ini"></div><p id="bkC"></p></div></div>`);

const el=$('bk'),AR=['utara','timur laut','timur','tenggara','selatan','barat daya','barat','barat laut'],HP=matchMedia('(max-width:820px),(max-height:500px)');
let on=false,kav=null,M=null,yaw=0,pit=0,ty=0,tp=0,t0=0,sendiri=false;const MT={az:66,el:72};
const id=d=>d.b+' '+d.n,cari=k=>D.kav.find(d=>id(d)===k);
const sisi=r=>{r=((r+540)%360)-180;const a=Math.abs(r);return a<=30?'depan':a>=150?'belakang':a<65?'depan '+(r>0?'kanan':'kiri'):a>115?'belakang '+(r>0?'kanan':'kiri'):r>0?'kanan':'kiri'};

function kamera(dt,pos,look,S){
 const w=G.waktu()||'siang',q=MATA[w],e=reduce?1:1-Math.exp(-dt*3.6);MT.az+=(q[0]-MT.az)*e;MT.el+=(q[1]-MT.el)*e;
 // saat baru masuk, pandangan menyapu pelan dari kiri ke tengah
 if(t0>0){t0=Math.max(0,t0-dt/2.6);const s=1-t0,h=s*s*(3-2*s);yaw=ty=M.yaw+(1-h)*.5}
 const k=reduce?1:1-Math.exp(-dt*12);yaw+=(ty-yaw)*k;pit+=(tp-pit)*k;
 const c=Math.cos(pit),[W,H]=G.ukuran(),por=W/H<.8;pos.set(...M.p);look.set(Math.sin(yaw)*c,Math.sin(pit),Math.cos(yaw)*c).multiplyScalar(10).add(pos);
 Object.assign(S,{b:1,road:1,pick:0,ox:0,oy:0,orbit:0,near:.05,door:0,inn:0,t:.4,azo:0,fov:por?90:66})}

// lurus ke depan rumah: keluar batas proyek sebelum bertemu rumah lain?
const SITE=D.site.reduce((r,v,i,A)=>(i%2||r.push([v,A[i+1]]),r),[]);
function keLuar(d){const x=Math.sin(M.yaw),z=Math.cos(M.yaw);for(let s=2;s<70;s+=.5){const X=M.p[0]+x*s,Z=M.p[2]+z*s;for(const k of D.kav){if(k===d)continue;const a=X-k.o[0],b=Z-k.o[1],c=Math.cos(k.a),q=Math.sin(k.a);if(k._p&&G.inPoly(k._p,a*c+b*q,-a*q+b*c))return false}if(!G.inPoly(SITE,X,Z))return true}return false}
function isi(d){kav=d;M=G.mataRumah(d);const a=((d.hd%360)+360)%360;
 $('bkJ').textContent=`Dari ${NM[M.nama]} ${id(d)}`;
 $('bkS').textContent=`Tipe ${d.t}, menghadap ${d.ar.map(i=>AR[i]).join(' atau ')}. Matahari pagi dari ${sisi(90-a)}, sore dari ${sisi(270-a)}.`;
 const L=D.kav.filter(k=>k.b===d.b&&(k.s===0||k===d)).sort((a,b)=>a.n.localeCompare(b.n,'id',{numeric:true}));$('bkL').innerHTML=L.length>1?L.map(k=>`<button type="button" data-k="${esc(id(k))}" aria-pressed="${k===d}">${esc(id(k))}</button>`).join(''):'';
 const b=$('bkL').querySelector('[aria-pressed=true]');if(b)b.scrollIntoView({block:'nearest',inline:'center'});
 $('bkC').textContent=keLuar(d)?'Rumah ini menghadap ke luar kompleks. Lahan dan pohon di depannya hanya ilustrasi, lihat aslinya saat survey.':'Ilustrasi saat semua rumah sudah berdiri. Pohon dan bukit di luar kompleks bukan aslinya.';
 pit=tp=-.13;yaw=ty=M.yaw+(reduce?0:.5);t0=reduce?0:1}
const gelap=f=>{const g=$('fd');g.classList.add('on');setTimeout(()=>{f();G.dirty();setTimeout(()=>g.classList.remove('on'),120)},reduce?0:230)};
function buka(d){if(on||!d||!G.ready||!window.FGGHalaman)return;gelap(()=>{on=true;window.FGGHalaman.masuk();el.classList.add('on');isi(d);
 // tanpa pilihan suasana, dibuka siang hari
 sendiri=!G.waktu();if(sendiri){const b=document.querySelector('#snl [data-s=siang]');b&&b.click()}const q=MATA[G.waktu()||'siang'];MT.az=q[0];MT.el=q[1];
 G.matahari(MT);G.setJalan(kamera);document.documentElement.classList.add('kel');$('bkX').focus({preventScroll:true})})}
function tutup(){if(!on)return;gelap(()=>{on=false;G.setJalan(null);G.matahari(null);if(sendiri&&G.waktu()==='siang'){const b=document.querySelector('#snl [data-s=siang]');b&&b.click()}
 el.classList.remove('on');document.documentElement.classList.remove('kel');window.FGGHalaman.keluar(kav)})}

/* geser untuk menoleh, dibatasi supaya tidak menembus dinding di belakang */
const toleh=(x,y)=>{t0=0;ty=cl(ty+x,M.yaw-1.45,M.yaw+1.45);tp=cl(tp+y,-1,.7)};
let p=null;el.addEventListener('pointerdown',e=>{if(p||e.target.closest('button,#bkL'))return;p={i:e.pointerId,x:e.clientX,y:e.clientY};try{el.setPointerCapture(e.pointerId)}catch(_){}});
el.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.i)return;const k=HP.matches?.0052:.0036;toleh((e.clientX-p.x)*k,(e.clientY-p.y)*k*.85);p.x=e.clientX;p.y=e.clientY});
const lepas=e=>{if(p&&e.pointerId===p.i)p=null};el.addEventListener('pointerup',lepas);el.addEventListener('pointercancel',lepas);el.addEventListener('contextmenu',e=>e.preventDefault());
$('bkX').onclick=tutup;$('bkL').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.k!==id(kav))gelap(()=>isi(cari(b.dataset.k)))};
addEventListener('keydown',e=>{if(!on||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){e.preventDefault();tutup();return}
 const k={ArrowLeft:[.14,0],ArrowRight:[-.14,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();toleh(...k);return}
 if(e.key==='Tab'){const f=[...document.querySelectorAll('#bk button,#sn button')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility==='visible'),i=f.indexOf(document.activeElement);e.preventDefault();f.length&&f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-balkon]');if(b){e.preventDefault();buka(cari(b.dataset.balkon))}});
window.FGGBalkon={buka,tutup,uji:{ke:(y,t)=>{t0=0;yaw=ty=M.yaw+y;pit=tp=t},isi:k=>isi(cari(k)),get M(){return M},keLuar:()=>keLuar(kav),MT,aktif:()=>on}};
})();
