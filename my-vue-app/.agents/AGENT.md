# 🤖 Antigravity Agent Hub (`.agents/`)

Selamat datang di pusat konfigurasi Agen AI **Antigravity**. Direktori `.agents/` menyimpan instruksi khusus, *rules*, dan *skills* modular yang dirancang untuk mengoptimalkan interaksi, efisiensi token, kualitas UI/UX, serta keamanan dari asisten AI Anda selama proses pengembangan di repositori ini.

---

## 📁 Struktur Direktori

Direktori `.agents/` memiliki struktur terorganisir berikut:

```
.agents/
├── AGENT.md               # Dokumentasi utama (File ini)
├── rules/                 # Aturan sistem/perilaku global proyek
│   └── antigravity-rtk-rules.md
└── skills/                # Keterampilan modular & spesialisasi AI
    ├── caveman/           # Mode komunikasi ultra-kompresi (~75% token hemat)
    ├── caveman-commit/    # Generator pesan commit ultra-singkat & informatif
    ├── caveman-compress/  # Kompresi file memori (.md, .txt) ke format caveman
    ├── caveman-help/      # Kartu referensi cepat untuk semua perintah caveman
    ├── caveman-review/    # Tinjauan kode (PR review) ultra-terkompresi
    ├── compress/          # Core script untuk mengompresi memori natural language
    ├── ui-ux-pro-max/     # Sistem desain, warna, font, dan visual premium
    └── vibe-security/     # Audit keamanan otomatis terhadap celah buatan AI
```

---

## ⚙️ Aturan Global (`rules/`)

### 1. [RTK - Rust Token Killer](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/rules/antigravity-rtk-rules.md)
* **Tujuan**: Meminimalisir konsumsi token context window dengan memfilter dan mengompresi output dari command shell sebelum dikirim ke LLM.
* **Aturan Utama**: Selalu gunakan awalan `rtk` saat menjalankan perintah terminal.
* **Contoh Penggunaan**:
  ```bash
  rtk git status
  rtk cargo test
  rtk ls src/
  rtk grep "pattern" src/
  ```
* **Meta Commands**:
  * `rtk gain` — Menampilkan total penghematan token.
  * `rtk discover` — Menemukan peluang penggunaan RTK yang terlewat.

---

## 🛠️ Katalog Keterampilan Modular (`skills/`)

Setiap *skill* di bawah ini didefinisikan dengan file `SKILL.md` masing-masing yang dibaca secara otomatis oleh AI ketika dipicu oleh kata kunci tertentu.

### 1. [Caveman (Ultra Terse Mode)](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/skills/caveman/SKILL.md)
* **Deskripsi**: Memotong penggunaan token hingga **~75%** dengan gaya bicara seperti manusia purba cerdas (*caveman*). Menghilangkan kata sandang (a/an/the), basa-basi, dan kata pengisi tanpa mengurangi akurasi teknis.
* **Pemicu**: Kata kunci `"caveman mode"`, `"talk like caveman"`, `"use caveman"`, `/caveman`, atau permintaan efisiensi token.
* **Tingkat Intensitas**:
  * `lite` — Profesional, singkat, tetap menggunakan tata bahasa lengkap.
  * `full` (Default) — Gaya caveman klasik (menghapus artikel, frasa fragmen).
  * `ultra` — Singkatan ekstrem, panah kausalitas (`X → Y`), pesan satu kata.
  * `wenyan-lite / full / ultra` — Mode tersaji dalam bahasa Klasik Tiongkok (文言文) untuk efisiensi karakter ekstrem.

### 2. [Caveman-Commit](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/skills/caveman-commit/SKILL.md)
* **Deskripsi**: Generator pesan commit yang sangat ringkas namun tetap mempertahankan niat, alasan, dan format *Conventional Commits*.
* **Pemicu**: `"write a commit"`, `"commit message"`, `/commit`, `/caveman-commit`.

### 3. [Caveman-Compress](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/skills/caveman-compress/SKILL.md)
* **Deskripsi**: Memicu asisten untuk mengompresi file dokumentasi, TODO, atau catatan memori Anda menggunakan format caveman guna menghemat ruang token di masa mendatang.
* **Pemicu**: `/caveman:compress <filepath>` atau `"compress memory file"`.

### 4. [Caveman-Help](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/skills/caveman-help/SKILL.md)
* **Deskripsi**: Kartu referensi cepat untuk menampilkan opsi perintah, intensitas, dan bantuan seputar ekosistem *caveman*.
* **Pemicu**: `/caveman-help` atau `"caveman help"`.

### 5. [Caveman-Review](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/skills/caveman-review/SKILL.md)
* **Deskripsi**: Melakukan peninjauan kode (*code review* / Pull Request review) dengan komentar ultra-ringkas satu baris yang mencakup: lokasi, masalah, dan solusi konkret tanpa basa-basi.
* **Pemicu**: `"review this PR"`, `"code review"`, `/review`, `/caveman-review`.

### 6. [Compress Core](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/skills/compress/SKILL.md)
* **Deskripsi**: Mesin inti di balik kompresi file dokumentasi. Menghilangkan elemen teks non-teknis sembari mempertahankan **100% tepat** blok kode, URL, *environment variables*, dan perintah shell.

### 7. [UI/UX Pro Max](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/skills/ui-ux-pro-max/SKILL.md)
* **Deskripsi**: Otak kecerdasan desain premium yang berisi puluhan gaya visual, palet warna harmonis, pasangan font modern (Google Fonts), visualisasi bagan, dan best practices interaksi.
* **Pemicu**: Setiap permintaan UI/UX seperti *"desain halaman"*, *"buat tombol modern"*, *"buat dashboard"*.
* **Fitur Utama**:
  * Otomatisasi pembuatan sistem desain (`MASTER.md` & overrides per halaman).
  * Panduan khusus framework (`Vue`, `React`, `html-tailwind`).
  * Checklist pra-pengiriman (interaksi hover, kontras gelap/terang, aksesibilitas, responsivitas).

### 8. [Vibe-Security](file:///Users/jefripunza/Documents/Projects/react-go/my-vue-app/.agents/skills/vibe-security/SKILL.md)
* **Deskripsi**: Auditor keamanan kode khusus untuk mendeteksi kerentanan yang sering kali tidak sengaja dibuat oleh generator AI ("vibe-coding").
* **Pemicu**: `"is this safe?"`, `"audit this code"`, `"check security"`, `/vibe-security`.
* **Area Fokus**:
  * Kebocoran API keys & kredensial (`.env` yang tidak ter-ignore).
  * Keamanan basis data (Supabase RLS, Firebase rules).
  * Manipulasi harga di sisi klien (E-commerce payments).
  * Validasi input & pencegahan SQL Injection.

---

## 🚀 Alur Kerja Rekomendasi (Best Practices)

Saat bekerja dengan proyek ini, kombinasikan kekuatan agen Anda dengan urutan berikut:

```mermaid
graph TD
    A[Terima Fitur Baru / Perubahan UI] --> B[Gunakan UI/UX Pro Max untuk merancang Sistem Desain]
    B --> C[Implementasikan Kode menggunakan rules/RTK di terminal]
    C --> D[Gunakan Vibe-Security untuk mengaudit hasil implementasi]
    D --> E[Gunakan Caveman-Review untuk meninjau perubahan]
    E --> F[Gunakan Caveman-Commit untuk membuat pesan commit hemat token]
```

---

## ➕ Cara Menambah Skill Baru

Jika Anda ingin menambahkan spesialisasi agen baru:
1. Buat direktori baru di dalam `.agents/skills/<nama-skill>/`.
2. Buat file `SKILL.md` dengan metadata di bagian paling atas:
   ```yaml
   ---
   name: nama-skill
   description: Deskripsi pemicu dan kegunaan skill ini secara ringkas.
   ---
   ```
3. Tambahkan aturan instruksi terperinci di bawah metadata tersebut agar agen dapat memahaminya saat berpasangan dengan Anda.
