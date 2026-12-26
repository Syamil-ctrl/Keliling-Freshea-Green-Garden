# Keliling Freshea Green Garden

Web 3D Freshea Green Garden. Buka `index.html`, tidak perlu proses build.

## Isi

- `index.html`: halaman dan tampilannya
- `data.js`: kavling, luas, dan status (`s`: 0 tersedia, 1 proses, 2 terjual)
- `scene.js`, `mobil.js`, `rute.js`: adegan 3D, mobil, dan jalur kendaraan
- `ui.js`: tombol, siteplan, cicilan, dan form survey
- `img/`: foto dan logo

## Memasang di Cloudflare

Repo ini tersambung ke Cloudflare Workers dengan nama `keliling-freshea-green-garden`. Pengaturannya ada di `wrangler.jsonc`. Build command dikosongkan, deploy command `npx wrangler deploy`. Setiap perubahan di cabang `main` langsung tampil di web.
