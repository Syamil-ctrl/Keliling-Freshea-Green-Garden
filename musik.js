// Musik latar: lagu asli untuk FGG (musik.mp3, 96 detik, berulang mulus).
// Menyala saat pengunjung mulai keliling. Tombol "Musik" mematikan dan menyalakannya, pilihannya diingat di perangkat itu.
{
const b=document.getElementById('ms'),VOL=.42,LAMA=96,AWAL=.25;
let c=null,g=null,src=null,muat=null,on=false,mau=null;
try{mau=localStorage.getItem('fgg-musik')}catch(e){}
const ingat=v=>{mau=v;try{localStorage.setItem('fgg-musik',v)}catch(e){}};
const tampil=()=>{b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Matikan musik':'Nyalakan musik')};
const kecil=matchMedia('(max-width:820px),(max-height:500px)').matches;
// di HP suara dibaca pada 24 kHz supaya hemat memori
const baca=a=>{const p=o=>new Promise((y,n)=>{const r=o.decodeAudioData(a.slice(0),y,n);r&&r.then&&r.then(y,n)});try{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;return p(new O(2,1,kecil?24000:44100)).catch(()=>p(c))}catch(e){return p(c)}};
const ambil=()=>muat||(muat=fetch('musik.mp3').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(baca).catch(e=>{muat=null;throw e}));
const ke=(v,d)=>{const t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+d)};
function nyala(){
  const A=window.AudioContext||window.webkitAudioContext;if(!A||on)return;
  if(!c){c=new A();g=c.createGain();g.gain.value=0;g.connect(c.destination)}
  on=true;tampil();c.resume();b.classList.add('mt');
  ambil().then(buf=>{b.classList.remove('mt');if(!src){src=c.createBufferSource();src.buffer=buf;src.loop=true;src.loopStart=AWAL;src.loopEnd=AWAL+LAMA;src.connect(g);src.start(0,.5)}if(on)ke(VOL,2.5)})
   .catch(e=>{console.warn('Musik tidak bisa dimuat',e);b.classList.remove('mt');on=false;tampil()});
}
function mati(){if(!on)return;on=false;tampil();ke(0,.5);setTimeout(()=>{if(!on&&c.state==='running')c.suspend()},650)}
b.addEventListener('click',()=>{if(on){mati();ingat('0')}else{nyala();ingat('1')}});
document.addEventListener('click',e=>{if(!on&&mau!=='0'&&e.target.closest('#mulai,#ot,#ktM,#bn [data-n=tur]'))nyala()});
// berhenti saat halaman tidak dilihat
document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden)c.suspend();else if(on)c.resume()});
addEventListener('pointerdown',()=>{if(on&&c&&c.state!=='running')c.resume()},{passive:true});
window.FGGMusik={get on(){return on},get ctx(){return c},get g(){return g}};
}
