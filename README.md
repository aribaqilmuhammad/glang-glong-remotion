# Glang Glong — Remotion

Proyek Remotion pertama untuk halaman Facebook Glang Glong: animasi vertikal
gosip bola ala ibu-ibu di tukang sayur keliling (Bu Lastri, Bu Yuni, dan
Bang Dedi), dibuat 2026-12-22.

Komposisi contohnya `GlangGlongTemplate`, 1080×1920, 30 fps, 18,5 detik,
dengan voiceover Bahasa Indonesia per karakter. Hasil render contoh ada di
`out/glang-glong-remotion-contoh.mp4`.

## Perintah

```console
npm i                  # pasang dependensi
npm run dev            # buka Remotion Studio untuk preview
npm run render         # render contoh ke out/glang-glong-remotion-contoh.mp4
npm run lint           # eslint + typecheck
```

Render manual:

```console
npx remotion render GlangGlongTemplate out/video.mp4 --license-key=free-license --is-production=false
```

## Struktur

- `src/Root.tsx` — registrasi komposisi `GlangGlongTemplate`.
- `src/GlangGlong.tsx` — template video: latar gang pagi, gerobak sayur,
  karakter, gelembung dialog, dan outro pertanyaan skor. Naskah contoh ada
  di konstanta `LINES` di file ini.
- `public/audio/` — file voiceover per baris dialog, disimpan di repo sebagai
  teks base64 (`*.mp3.b64`) dan di-decode jadi `.mp3` oleh
  `scripts/decode-audio.mjs` (otomatis jalan sebelum `npm run dev` dan
  `npm run render`).
- `out/` — hasil render dan frame pengecekan.

## Membuat episode baru

1. Tulis naskah dialognya, hook di 3 detik pertama, tutup dengan pertanyaan
   skor untuk penonton.
2. Buat voiceover per baris, simpan di `public/audio/`, ukur durasinya
   dengan `ffprobe`.
3. Ganti isi `LINES` di `src/GlangGlong.tsx`: pembicara, teks, chip kata
   kunci, file audio, frame mulai (`from`), dan durasi dalam frame
   (detik × 30). Sesuaikan `durationInFrames` komposisi di `src/Root.tsx`
   dan frame outro bila total durasinya berubah.
4. Preview di Studio (`npm run dev`), render, lalu cek file hasilnya
   (resolusi, fps, durasi, audio) dan lihat beberapa frame sebelum dikirim
   untuk ditinjau. Jangan posting sebelum video dan caption final disetujui.

Skill resmi Remotion terpasang di `../.agents/skills/` (versi 4.0.551);
baca `remotion-best-practices` dulu sebelum mengubah proyek ini.

## Deploy Studio ke GitHub Pages

Workflow `.github/workflows/deploy-studio.yml` mem-bundle Studio
(`npx remotion bundle`) dan mem-publish hasilnya ke branch `gh-pages`
setiap push ke `main`. Aktifkan sekali di repo GitHub:
Settings → Pages → Build and deployment → Deploy from a branch →
branch `gh-pages`, folder `/ (root)`, lalu Save. Studio-nya kemudian bisa
dibuka di https://aribaqilmuhammad.github.io/glang-glong-remotion/

## Lisensi

Remotion gratis untuk individu dan tim sampai 3 orang. Lihat
[ketentuan lisensinya](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
