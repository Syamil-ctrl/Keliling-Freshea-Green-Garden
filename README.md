# Keliling Freshea Green Garden

Web 3D Freshea Green Garden. Buka `index.html`, tidak perlu proses build.

## Isi

- `index.html`: halaman dan tampilannya
- `data.js`: kavling, luas, dan status (`s`: 0 tersedia, 1 proses, 2 terjual)
- `scene.js`, `mobil.js`, `rute.js`: adegan 3D, mobil, dan jalur kendaraan
- `gambar.js`: pengolah gambar akhir (bayangan sudut, pantulan jalan basah, warna)
- `jalan.js`: mode Keliling sendiri (jalan bebas, tabrakan, peta kecil)
- `bedah.js`: Bedah rumah (lapisan rumah, urai, dan rakit) beserta rumah tipe 45. Isi material ada di daftar `LAP`
- `bedah62.js`: rumah tipe 62 untuk Bedah rumah, fasad coklat. Isi material ada di daftar `LAP`
- `contoh45.js`: rumah contoh tipe 45 yang bisa dimasuki, berdiri di kavling Chrysanthemum 22 (ganti `KAVLING` untuk memindahkannya)
- Fasad tiap kavling diatur di `scene.js`, daftar `FASAD` (1 coklat berbalkon, 2 putih, 3 coklat tanpa balkon, 4 serba putih)
- `aset/`: tekstur dinding, atap, paving, dan rumput
- `ui.js`: tombol, siteplan, cicilan, dan form survey
- `img/`: foto dan logo
- `catat.js`: catatan kunjungan anonim dari halaman konsumen
- `statistik.html`, `statistik.js`: halaman statistik untuk tim
- `server/worker.js`: penyimpan dan pembaca catatan kunjungan (`/api/catat`, `/api/statistik`)

## Memasang di Cloudflare

Repo ini tersambung ke Cloudflare Workers dengan nama `keliling-freshea-green-garden`. Pengaturannya ada di `wrangler.jsonc`. Build command dikosongkan, deploy command `npx wrangler deploy`. Setiap perubahan di cabang `main` langsung tampil di web.

## Statistik kunjungan

Alamatnya `/statistik` dan dikunci kata sandi. Kata sandinya adalah secret `KUNCI_STATISTIK` di Cloudflare: Workers & Pages, `keliling-freshea-green-garden`, Settings, Variables and Secrets, Add, jenis Secret. Selama secret itu belum diisi, halaman statistik tertutup, tetapi kunjungan tetap tercatat. Jangan menulis kata sandinya di repo ini.

- Yang dicatat: kavling yang dibuka dan lama dilihatnya, bagian halaman yang dicapai, saringan arah, tipe, dan harga, fitur yang dipakai, klik WhatsApp beserta kavlingnya, jenis perangkat, dan asal kunjungan.
- Yang tidak dicatat: nama, nomor HP, isi pesan, alamat IP, dan cookie. Pengunjung yang menyalakan "jangan lacak" di browser juga dilewati.
- Asal kunjungan dibaca dari akhiran tautan, misalnya `/?dari=instagram`. Tautannya bisa disalin dari halaman statistik.
- Perangkat yang sudah masuk ke halaman statistik tidak ikut dihitung.
- Catatan disimpan 13 bulan di Durable Object bernama `Statistik`. Jangan menghapus bagian `migrations` di `wrangler.jsonc`.
- Mencoba di laptop: buat berkas `.dev.vars` berisi `KUNCI_STATISTIK="sandi-uji"`, lalu `npx wrangler dev`.
