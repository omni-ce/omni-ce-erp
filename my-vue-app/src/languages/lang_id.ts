import Language from "@/types/language";
import { LanguageKey } from "@/types/world";

const lang: Language = {
  code: LanguageKey.ID,
  text: {
    // landing - hero
    landing_badge: "Template Starter Open Source",
    landing_title: "Bangun Aplikasi Full-Stack",
    landing_subtitle:
      "Clone proyek ini dan mulai coding. Sudah dikonfigurasi dengan autentikasi, dasbor admin, tema gelap/terang, multi-bahasa, dan pengaturan Docker siap produksi.",
    landing_go_to_dashboard: "Ke Dashboard",
    landing_login_now: "Masuk Sekarang",
    landing_view_on_github: "Lihat di GitHub",
    landing_ready_in: "siap dalam",

    // landing - features
    landing_capabilities: "Fitur",
    landing_everything_you_need: "Semua yang Anda Butuhkan",
    landing_features_description:
      "Sudah dikonfigurasi dan siap produksi. Tinggal clone, kustomisasi, dan deploy.",
    landing_learn_more: "Pelajari selengkapnya",
    landing_feature_blazing_fast_title: "Sangat Cepat",
    landing_feature_blazing_fast_desc:
      "Vue 3 + Vite untuk HMR instan, Go backend untuk performa terbaik.",
    landing_feature_app_layout_title: "Layout Siap Pakai",
    landing_feature_app_layout_desc:
      "Sidebar, top bar, navigasi responsif, dan mode gelap/terang bawaan.",
    landing_feature_auth_roles_title: "Auth & Peran",
    landing_feature_auth_roles_desc:
      "Autentikasi JWT dengan kontrol akses berbasis peran langsung dari kotak.",
    landing_feature_theme_system_title: "Sistem Tema",
    landing_feature_theme_system_desc:
      "CSS custom properties dengan TailwindCSS v4. Mode gelap dan terang didukung.",
    landing_feature_multi_language_title: "Multi-Bahasa",
    landing_feature_multi_language_desc:
      "Store i18n bawaan dengan toggle. Tambah bahasa baru dalam hitungan menit.",
    landing_feature_database_ready_title: "Database Siap",
    landing_feature_database_ready_desc:
      "GORM + SQLite (atau PostgreSQL/MySQL). Auto-migrasi saat startup.",

    // landing - requirements
    landing_minimum_requirements: "Persyaratan Minimum",

    // landing - quickstart
    landing_steps: "Langkah-Langkah",
    landing_get_started_in_seconds: "Mulai dalam Hitungan Detik",
    landing_three_steps: "Tiga langkah menuju proyek baru Anda.",
    landing_run: "Jalankan",

    // landing - cta
    landing_get_started: "Mulai",
    landing_ready_to_build: "Siap Membangun?",
    landing_cta_description:
      "Template ini open source dan gratis digunakan. Beri bintang di GitHub dan mulai kirim proyek berikutnya.",
    landing_open_dashboard: "Buka Dashboard",
    landing_read_docs: "Baca Dokumentasi",

    // shared - nav
    shared_logout: "Keluar",
    shared_login: "Masuk",
    shared_switch_language: "Ganti bahasa",
    shared_light_mode: "Mode terang",
    shared_dark_mode: "Mode gelap",

    // auth
    auth_admin_dashboard: "Dasbor Admin",
    auth_authentication_required: "autentikasi diperlukan",
    auth_username: "Nama pengguna",
    auth_password: "Kata sandi",
    auth_connecting: "Menghubungkan...",
    auth_sign_in: "Masuk",
    auth_secure_dashboard_access: "Akses Dasbor Aman",
    auth_invalid_credentials: "Username atau password salah",
    auth_select_role: "Pilih Peran",
    auth_select_division_and_role: "pilih divisi dan jabatan",
    auth_welcome: "Selamat datang,",

    // auth - register
    auth_create_account: "Buat Akun",
    auth_register: "Daftar",
    auth_full_name: "Nama Lengkap",
    auth_email: "Email",
    auth_confirm_password: "Konfirmasi Kata Sandi",
    auth_registering: "Mendaftar...",
    auth_already_have_account: "Sudah punya akun?",
    auth_dont_have_account: "Belum punya akun?",
    auth_password_mismatch: "Kata sandi tidak cocok",

    // auth - forgot password
    auth_forgot_password: "Lupa Kata Sandi",
    auth_forgot_password_description:
      "Masukkan alamat email Anda dan kami akan mengirimkan tautan untuk mengatur ulang kata sandi.",
    auth_send_reset_link: "Kirim Tautan Reset",
    auth_sending: "Mengirim...",
    auth_back_to_login: "Kembali ke Login",
    auth_reset_link_sent:
      "Jika akun dengan email tersebut ada, tautan reset telah dikirim.",

    // auth - reset password
    auth_reset_password: "Atur Ulang Kata Sandi",
    auth_new_password: "Kata Sandi Baru",
    auth_resetting: "Mengatur ulang...",
    auth_password_reset_success:
      "Kata sandi berhasil diatur ulang. Anda sekarang bisa masuk.",

    // shared - error
    error: {
      client: {
        badRequest: "Permintaan Tidak Valid",
        unauthorized: "Tidak Terotorisasi",
        notFound: "Tidak Ditemukan",
        forbidden: "Dilarang",
      },
      server: {
        internalServerError: "Kesalahan Server Internal",
        serviceUnavailable: "Layanan Tidak Tersedia",
        unknownError: "Kesalahan Tidak Diketahui",
        unknownErrorCode: "Kode Kesalahan Tidak Diketahui",
      },
    },
  },
};

export default lang;
