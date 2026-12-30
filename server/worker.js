// Catatan kunjungan anonim untuk Keliling Freshea Green Garden.
// POST /api/catat     : dikirim catat.js dari halaman konsumen
// GET  /api/statistik : dibaca statistik.html, wajib kata sandi (secret KUNCI_STATISTIK)
// Yang disimpan hanya nomor sesi acak. Tidak ada nama, nomor HP, alamat IP, atau cookie.
import { DurableObject } from 'cloudflare:workers';

const BAGIAN = ['awal', 'keliling', 'tur', 'kavling', 'tipe', 'lokasi', 'cicilan', 'survey'];
const ARAH = ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'];
const TIPE = ['39', '45', '52', '62'];
const KAV = /^[A-Z][A-Za-z]+( \d)? [A-Z]?\d{1,2}[A-Za-z]?$/;
// jenis catatan yang diterima, dan bentuk nilainya
const JENIS = {
  bagian: v => BAGIAN.includes(v),
  kavling: v => KAV.test(v),
  arah: v => ARAH.includes(v),
  tipe: v => TIPE.includes(v),
  denah: v => TIPE.includes(v),
  harga: v => /^\d{3,4}$/.test(v),
  cicilan: v => ['kpr', 'tahap', 'keras'].includes(v),
  fitur: v => ['jalan', 'interior 62', 'interior 45', 'bedah', 'fasilitas', 'siteplan 2D', 'musik', 'keliling otomatis', 'pesan disalin'].includes(v),
  survey: v => v === 'isi',
  wa: v => v === '-' || KAV.test(v),
};
const SUMBER = /^[a-z0-9 ._-]{1,30}$/;
const wib = t => new Date(t + 7 * 36e5).toISOString();
const json = (d, s = 200) => Response.json(d, { status: s, headers: { 'cache-control': 'no-store' } });
const bulat = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v)) || 0));

export class Statistik extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.q = ctx.storage.sql;
    this.salah = new Map(); // percobaan kata sandi yang gagal, hanya di memori
    this.q.exec(`CREATE TABLE IF NOT EXISTS sesi(id TEXT PRIMARY KEY, hari TEXT NOT NULL, jam INTEGER, alat TEXT, sumber TEXT, detik INTEGER DEFAULT 0, akhir TEXT) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS sesi_hari ON sesi(hari);
      CREATE TABLE IF NOT EXISTS jejak(sesi TEXT, jenis TEXT, nilai TEXT, n INTEGER, detik INTEGER, PRIMARY KEY(sesi, jenis, nilai)) WITHOUT ROWID;`);
  }

  catat(b, kini) {
    const w = wib(kini), hari = w.slice(0, 10), q = this.q;
    const ada = q.exec('SELECT hari FROM sesi WHERE id=?', b.id).toArray()[0];
    if (!ada) {
      if (q.exec('SELECT count(*) n FROM sesi WHERE hari=?', hari).one().n >= 20000) return false; // batas wajar per hari
      q.exec('INSERT INTO sesi VALUES(?,?,?,?,?,?,?)', b.id, hari, +w.slice(11, 13), b.alat, b.sumber, b.detik, b.akhir);
      if (Math.random() < .02) this.bersih(kini);
    } else q.exec('UPDATE sesi SET detik=max(detik,?), akhir=? WHERE id=?', b.detik, b.akhir, b.id);
    // nilai yang dikirim adalah jumlah sejauh ini, jadi kiriman ganda tidak terhitung dua kali
    let sisa = 250 - q.exec('SELECT count(*) n FROM jejak WHERE sesi=?', b.id).one().n;
    for (const [j, v, n, d] of b.jejak) {
      if (sisa-- <= 0) break;
      q.exec('INSERT INTO jejak VALUES(?,?,?,?,?) ON CONFLICT(sesi,jenis,nilai) DO UPDATE SET n=max(n,excluded.n), detik=max(detik,excluded.detik) WHERE excluded.n>n OR excluded.detik>detik', b.id, j, v, n, d);
    }
    return true;
  }

  // catatan lebih dari 13 bulan dihapus
  bersih(kini) {
    const batas = wib(kini - 395 * 864e5).slice(0, 10);
    this.q.exec('DELETE FROM jejak WHERE sesi IN (SELECT id FROM sesi WHERE hari<?)', batas);
    this.q.exec('DELETE FROM sesi WHERE hari<?', batas);
  }

  // maksimal 10 salah sandi per 10 menit dari alamat yang sama
  boleh(ip, kini) { const a = (this.salah.get(ip) || []).filter(t => kini - t < 6e5); this.salah.set(ip, a); return a.length < 10; }
  gagal(ip, kini) { if (this.salah.size > 5000) this.salah.clear(); this.salah.set(ip, [...(this.salah.get(ip) || []), kini]); }

  ringkas(n, kini) {
    const q = this.q, sampai = wib(kini).slice(0, 10), dari = wib(kini - (n - 1) * 864e5).slice(0, 10), lalu = wib(kini - (2 * n - 1) * 864e5).slice(0, 10);
    const A = (s, ...p) => q.exec(s, ...p).toArray(), J = 'jejak j JOIN sesi s ON s.id=j.sesi WHERE s.hari>=?';
    const pokok = (a, b) => ({
      ...q.exec('SELECT count(*) sesi, coalesce(avg(detik),0) detik FROM sesi WHERE hari>=? AND hari<?', a, b).one(),
      kavling: q.exec("SELECT count(DISTINCT j.sesi) n FROM jejak j JOIN sesi s ON s.id=j.sesi WHERE s.hari>=? AND s.hari<? AND j.jenis='kavling'", a, b).one().n,
      wa: q.exec("SELECT count(DISTINCT j.sesi) n FROM jejak j JOIN sesi s ON s.id=j.sesi WHERE s.hari>=? AND s.hari<? AND j.jenis='wa'", a, b).one().n,
    });
    return {
      dari, sampai, lalu0: lalu, hari: n, pertama: q.exec('SELECT min(hari) h FROM sesi').one().h,
      kini: pokok(dari, '9999'), lalu: pokok(lalu, dari),
      harian: A("SELECT s.hari hari, count(*) sesi, sum(EXISTS(SELECT 1 FROM jejak j WHERE j.sesi=s.id AND j.jenis='wa')) wa FROM sesi s WHERE s.hari>=? GROUP BY s.hari ORDER BY s.hari", dari),
      jam: A('SELECT jam, count(*) n FROM sesi WHERE hari>=? GROUP BY jam', dari),
      alat: A('SELECT alat k, count(*) n FROM sesi WHERE hari>=? GROUP BY alat ORDER BY n DESC', dari),
      sumber: A("SELECT s.sumber k, count(*) n, sum(EXISTS(SELECT 1 FROM jejak j WHERE j.sesi=s.id AND j.jenis='wa')) wa FROM sesi s WHERE s.hari>=? GROUP BY s.sumber ORDER BY n DESC LIMIT 12", dari),
      akhir: A('SELECT akhir k, count(*) n FROM sesi WHERE hari>=? GROUP BY akhir', dari),
      jejak: A(`SELECT j.jenis jenis, j.nilai k, count(*) n, sum(j.n) kali, sum(j.detik) detik FROM ${J} GROUP BY j.jenis, j.nilai`, dari),
      jenis: A(`SELECT j.jenis k, count(DISTINCT j.sesi) n FROM ${J} GROUP BY j.jenis`, dari),
    };
  }
}

async function sama(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

function periksa(b) {
  if (!b || typeof b !== 'object' || !/^[a-z0-9]{16,32}$/.test(b.id || '')) return null;
  const jejak = [];
  for (const r of Array.isArray(b.jejak) ? b.jejak.slice(0, 80) : []) {
    if (!Array.isArray(r)) continue;
    const [j, v, n, d] = r;
    if (typeof j === 'string' && Object.hasOwn(JENIS, j) && typeof v === 'string' && v.length <= 40 && JENIS[j](v)) jejak.push([j, v, Math.max(1, bulat(n, 500)), bulat(d, 7200)]);
  }
  const s = String(b.sumber || '').toLowerCase();
  return { id: b.id, alat: b.alat === 'hp' ? 'hp' : 'laptop', sumber: SUMBER.test(s) ? s : 'langsung', detik: bulat(b.detik, 14400), akhir: BAGIAN.includes(b.akhir) ? b.akhir : 'awal', jejak };
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    const S = env.STATISTIK.get(env.STATISTIK.idFromName('fgg')), kini = Date.now();

    if (u.pathname === '/api/catat' && req.method === 'POST') {
      const asal = req.headers.get('origin');
      if (asal && asal !== u.origin) return json({ salah: 'asal' }, 403);
      if (/bot|crawl|spider|preview|facebookexternalhit|whatsapp\/|headless/i.test(req.headers.get('user-agent') || '')) return new Response(null, { status: 204 });
      const t = await req.text();
      if (t.length > 12000) return json({ salah: 'terlalu besar' }, 413);
      let b; try { b = periksa(JSON.parse(t)); } catch { b = null; }
      if (!b) return json({ salah: 'isi' }, 400);
      await S.catat(b, kini);
      return new Response(null, { status: 204 });
    }

    if (u.pathname === '/api/statistik' && req.method === 'GET') {
      if (!env.KUNCI_STATISTIK) return json({ belum: true }, 503);
      const ip = req.headers.get('cf-connecting-ip') || '-';
      if (!await S.boleh(ip, kini)) return json({ salah: 'terlalu sering' }, 429);
      const k = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
      let sandi = ''; try { sandi = decodeURIComponent(k); } catch {}
      if (!sandi) return json({ salah: 'sandi' }, 401);
      if (!await sama(sandi, env.KUNCI_STATISTIK)) { await S.gagal(ip, kini); return json({ salah: 'sandi' }, 401); }
      const n = [7, 30, 90, 365].includes(+u.searchParams.get('hari')) ? +u.searchParams.get('hari') : 30;
      return json(await S.ringkas(n, kini));
    }
    return json({ salah: 'tidak ada' }, 404);
  },
};
