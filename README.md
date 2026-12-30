# Keliling Freshea Green Garden

Web 3D Freshea Green Garden. Buka `index.html`, tidak perlu proses build.

## Isi

- `index.html`: halaman dan tampilannya
- `data.js`: kavling, luas, dan status (`s`: 0 tersedia, 1 proses, 2 terjual)
- `scene.js`, `mobil.js`, `rute.js`: adegan 3D, mobil, dan jalur kendaraan
- `gambar.js`: pengolah gambar akhir (bayangan sudut, pantulan jalan basah, warna)
- `jalan.js`: mode Keliling sendiri (jalan bebas, tabrakan, peta kecil)
- `balkon.js`: Pemandangan dari balkon kavling yang dipilih. Titik matanya diatur `mataRumah` di `scene.js`, mengikuti fasad. Fasad tanpa balkon (tipe 52) dilihat dari jendela lantai atas, tipe 39 dari teras. Arah matahari mengikuti arah hadap di siteplan
- `bedah.js`: Bedah rumah (lapisan rumah, urai, dan rakit) beserta rumah tipe 45. Isi material ada di daftar `LAP`
- `bedah62.js`: rumah tipe 62 untuk Bedah rumah, fasad coklat. Isi material ada di daftar `LAP`
- `contoh45.js`: rumah contoh tipe 45 yang bisa dimasuki, berdiri di kavling Chrysanthemum 22 (ganti `KAVLING` untuk memindahkannya)
- Fasad tiap kavling diatur di `scene.js`, daftar `FASAD` (1 coklat berbalkon, 2 putih, 3 coklat tanpa balkon, 4 serba putih)
- `aset/`: tekstur dinding, atap, paving, dan rumput
- `ui.js`: tombol, siteplan, cicilan, dan form survey
- `img/`: foto dan logo

## Memasang di Cloudflare

Repo ini tersambung ke Cloudflare Workers dengan nama `keliling-freshea-green-garden`. Pengaturannya ada di `wrangler.jsonc`. Build command dikosongkan, deploy command `npx wrangler deploy`. Setiap perubahan di cabang `main` langsung tampil di web.
