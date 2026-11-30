# Portofolio Analitik — Farshal Rauzani Yuzka

Aplikasi web interaktif berisi lima studi kasus analitik. Setiap angka dihitung ulang
di peramban dari data mentah yang sudah dibersihkan — tidak ada angka yang ditulis
tangan, sehingga narasi dan grafik selalu konsisten.

## Studi kasus

| Studi kasus | Pertanyaan | Sumber data | Baris |
|---|---|---|---|
| Revenue Loss E-Commerce | Ke mana revenue hilang, dan apa yang bisa dikendalikan? | Gayanara fashion dataset | 3.000 order |
| Gelombang PHK Teknologi | Sektor mana yang paling terpukul, bagaimana posisi media? | World Layoffs | 2.361 catatan |
| Attrition Karyawan | Faktor apa yang paling bisa dikendalikan untuk menahan karyawan? | IBM HR Attrition | 1.470 karyawan |
| Segmentasi Pelanggan | Siapa yang benar-benar membeli, dan apa pencirinya? | Bike Buyers survey | 1.000 responden |
| Profitabilitas Retail | Mengapa penjualan besar tidak selalu berarti laba besar? | Sample Superstore | 9.994 transaksi |

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output ke dist/
npm run preview  # cek hasil build
```

## Stack

- React 18 + TypeScript (strict)
- Vite 5
- Tailwind CSS 3
- Recharts 2

## Struktur

```
src/
  App.tsx              # shell, navigasi, header
  Overview.tsx         # halaman ringkasan
  cases/               # satu file per studi kasus
  components/ui.tsx    # Card, Kpi, Callout, Segmented, dll
  lib/format.ts        # formatter angka (IDR, USD, persen, tanggal)
  lib/useData.ts       # pemuat data + cache + accessor kolom
public/data/           # payload JSON (kolom + baris)
scripts/               # skrip Python pembersihan data
```

## Catatan data

- Data pribadi pelanggan (nama, email, telepon) **tidak** dimuat ke aplikasi.
- Dataset PHK bersifat pelaporan sukarela sehingga bias ke perusahaan yang
  terdokumentasi publik; angka absolut bukan total nasional.
- Dataset attrition dan segmentasi bersifat observasional: temuan menunjukkan
  korelasi, bukan kausalitas.
- Nilai moneter mengikuti mata uang asli dataset: IDR untuk e-commerce, USD untuk
  Superstore.

## Menambah studi kasus baru

1. Bersihkan data dengan skrip di `scripts/`, tulis payload `{ cols, rows }` ke
   `public/data/<nama>.json`.
2. Buat `src/cases/CaseNama.tsx` yang memakai `useData("<nama>")`.
3. Daftarkan di `TABS` pada `src/App.tsx` dan di `CASES` pada `src/Overview.tsx`.
