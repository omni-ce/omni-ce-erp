<script setup lang="ts">
import { ref, onMounted } from "vue";

// Animate-in observer
const heroVisible = ref(false);
const featuresVisible = ref(false);
const metricsVisible = ref(false);
const quickStartVisible = ref(false);
const ctaVisible = ref(false);

onMounted(() => {
  heroVisible.value = true;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("data-section");
          if (id === "features") featuresVisible.value = true;
          if (id === "metrics") metricsVisible.value = true;
          if (id === "quickstart") quickStartVisible.value = true;
          if (id === "cta") ctaVisible.value = true;
        }
      });
    },
    { threshold: 0.15 },
  );

  document
    .querySelectorAll("[data-section]")
    .forEach((el) => observer.observe(el));
});

// Navigation mobile toggle
const mobileMenuOpen = ref(false);

// Multi-language implementation matching React's languageStore
const getInitialLanguage = (): "id" | "en" => {
  try {
    const saved = localStorage.getItem("app-language");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.state?.languageCode) {
        return parsed.state.languageCode;
      }
    }
  } catch (e) {
    // ignore
  }
  return "id"; // Default language
};

const languageCode = ref<"id" | "en">(getInitialLanguage());

const setLanguage = (code: "id" | "en") => {
  languageCode.value = code;
  try {
    localStorage.setItem(
      "app-language",
      JSON.stringify({ state: { languageCode: code } })
    );
  } catch (e) {
    // ignore
  }
};

const toggleLanguage = () => {
  const nextLang = languageCode.value === "id" ? "en" : "id";
  setLanguage(nextLang);
};

const language = (textMap: { id: string; en: string }) => {
  return textMap[languageCode.value] || textMap["en"];
};

// Features data
const features = [
  {
    icon: "⚡",
    title: { id: "Sangat Cepat", en: "Blazing Fast" },
    description: {
      id: "React 19 + Vite untuk HMR instan, Go backend untuk performa terbaik.",
      en: "React 19 + Vite for instant HMR, Go compiled backend for peak performance.",
    },
  },
  {
    icon: "📦",
    title: { id: "Layout Siap Pakai", en: "App Layout Ready" },
    description: {
      id: "Sidebar, top bar, navigasi responsif, dan mode gelap/terang bawaan.",
      en: "Sidebar, top bar, responsive navigation, and dark/light mode built-in.",
    },
  },
  {
    icon: "🛡️",
    title: { id: "Auth & Peran", en: "Auth & Roles" },
    description: {
      id: "Autentikasi JWT dengan kontrol akses berbasis peran langsung dari kotak.",
      en: "JWT authentication with role-based access control out of the box.",
    },
  },
  {
    icon: "🎨",
    title: { id: "Sistem Tema", en: "Theme System" },
    description: {
      id: "CSS custom properties dengan TailwindCSS v4. Mode gelap dan terang didukung.",
      en: "CSS custom properties with TailwindCSS v4. Dark and light modes supported.",
    },
  },
  {
    icon: "🌐",
    title: { id: "Multi-Bahasa", en: "Multi-Language" },
    description: {
      id: "Store i18n bawaan dengan toggle. Tambah bahasa baru dalam hitungan menit.",
      en: "Built-in i18n store with toggle. Add new languages in minutes.",
    },
  },
  {
    icon: "💾",
    title: { id: "Database Siap", en: "Database Ready" },
    description: {
      id: "GORM + SQLite (atau PostgreSQL/MySQL). Auto-migrasi saat startup.",
      en: "GORM + SQLite (or PostgreSQL/MySQL). Auto-migration on startup.",
    },
  },
];

// Tech stack list matching React
const techStack = [
  { label: "React 19", link: "https://react.dev/" },
  { label: "VitePWA", link: "https://vite-pwa-org.netlify.app/" },
  { label: "TailwindCSS v4", link: "https://tailwindcss.com/" },
  { label: "Go/Fiber v2", link: "https://gofiber.io/" },
  { label: "Zustand", link: "https://zustand-demo.pmnd.rs/" },
  { label: "GORM", link: "https://gorm.io/" },
  { label: "SSE", link: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events" },
  { label: "Docker", link: "https://www.docker.com/" },
];

const openDocs = () => {
  window.open("/doc", "_blank", "noopener,noreferrer");
};
</script>

<template>
  <div class="arcadia-landing">
    <!-- ========== NAVIGATION ========== -->
    <nav class="arcadia-nav" id="arcadia-nav">
      <div class="nav-inner">
        <div class="nav-brand">
          <div class="brand-mark">
            <div class="brand-icon">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path
                  d="M14 2L26 8v12l-12 6L2 20V8l12-6z"
                  fill="#0fff87"
                  stroke="#104336"
                  stroke-width="1.5"
                />
                <path
                  d="M14 8l6 3v6l-6 3-6-3v-6l6-3z"
                  fill="#104336"
                  opacity="0.8"
                />
              </svg>
            </div>
            <span class="brand-text">React-Go</span>
          </div>
        </div>

        <div class="nav-links" :class="{ open: mobileMenuOpen }">
          <a
            href="#features-section"
            class="nav-link"
            id="nav-link-features"
            @click="mobileMenuOpen = false"
          >
            {{ language({ id: "Fitur", en: "Features" }) }}
          </a>
          <a
            href="#requirements-section"
            class="nav-link"
            id="nav-link-requirements"
            @click="mobileMenuOpen = false"
          >
            {{ language({ id: "Persyaratan", en: "Requirements" }) }}
          </a>
          <a
            href="#quick-start-section"
            class="nav-link"
            id="nav-link-quick-start"
            @click="mobileMenuOpen = false"
          >
            {{ language({ id: "Mulai Cepat", en: "Quick Start" }) }}
          </a>
        </div>

        <div class="nav-actions">
          <button
            class="btn-ghost language-toggle-btn"
            @click="toggleLanguage"
            :title="language({ id: 'Ganti bahasa', en: 'Switch language' })"
          >
            🌐 {{ languageCode.toUpperCase() }}
          </button>
          <a
            href="https://github.com/omni-ce/omni-ce-react-go"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-ghost"
            id="btn-github"
          >
            GitHub
          </a>
          <a
            href="/auth/login"
            class="btn-primary-cta"
            id="btn-sign-in"
          >
            {{ language({ id: "Masuk Sekarang", en: "Login Now" }) }}
          </a>
        </div>

        <button
          class="mobile-toggle"
          id="btn-mobile-toggle"
          @click="mobileMenuOpen = !mobileMenuOpen"
          :aria-expanded="mobileMenuOpen"
          aria-label="Toggle navigation menu"
        >
          <span class="toggle-bar" :class="{ active: mobileMenuOpen }"></span>
        </button>
      </div>
    </nav>

    <!-- ========== HERO SECTION ========== -->
    <section class="hero-section" id="hero-section">
      <div class="hero-gradient-bg"></div>
      <div class="hero-orb hero-orb-1"></div>
      <div class="hero-orb hero-orb-2"></div>

      <div class="hero-content" :class="{ visible: heroVisible }">
        <div class="hero-badge">
          <span class="badge-dot"></span>
          <span class="badge-text">
            {{ language({ id: "Template Starter Open Source", en: "Open Source Starter Template" }) }}
          </span>
        </div>

        <h1 class="hero-title" id="hero-title">
          {{ language({ id: "Bangun Aplikasi Full-Stack", en: "Build Full-Stack Apps" }) }}
          <br />
          <span class="title-accent">React + Go</span>
        </h1>

        <p class="hero-subtitle" id="hero-subtitle">
          {{ language({
            id: "Clone proyek ini dan mulai coding. Sudah dikonfigurasi dengan autentikasi, dasbor admin, tema gelap/terang, multi-bahasa, dan pengaturan Docker siap produksi.",
            en: "Clone this project and start coding. Pre-configured with authentication, admin dashboard, dark/light theme, multi-language, and production-ready Docker setup."
          }) }}
        </p>

        <div class="hero-actions">
          <a href="/auth/login" class="btn-primary-cta btn-lg" id="btn-hero-demo">
            {{ language({ id: "Masuk Sekarang", en: "Login Now" }) }}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              class="btn-arrow"
            >
              <path
                d="M3 8h10m0 0L9 4m4 4L9 12"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </a>
          <a
            href="https://github.com/omni-ce/omni-ce-react-go"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-ghost btn-lg"
            id="btn-hero-learn"
          >
            {{ language({ id: "Lihat di GitHub", en: "View on GitHub" }) }}
          </a>
        </div>

        <!-- Terminal Preview replaces Arcadia trust section -->
        <div class="terminal-preview-container">
          <div class="terminal-box">
            <div class="terminal-header">
              <div class="terminal-dots">
                <div class="terminal-dot dot-red"></div>
                <div class="terminal-dot dot-yellow"></div>
                <div class="terminal-dot dot-green"></div>
              </div>
              <span class="terminal-title">terminal</span>
            </div>
            <pre class="terminal-body"><span class="text-prompt">$</span> <span class="text-cmd">git clone https://github.com/omni-ce/omni-ce-react-go.git .</span>
<span class="text-prompt">$</span> <span class="text-cmd">bash initialize.sh</span>
<span class="text-prompt">$(terminal-1:fe)</span> <span class="text-cmd">bun run dev</span>
<span class="text-prompt">$(terminal-2:be)</span> <span class="text-cmd">air</span>

<span class="text-comment">  VITE v6.x {{ language({ id: "siap dalam", en: "ready in" }) }} 200ms</span>
<span class="text-comment">  ➜ Local: </span><span class="text-prompt">http://localhost:5173/</span></pre>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== TECH STACK SECTION ========== -->
    <section class="tech-stack-section" id="tech-stack-section">
      <div class="section-inner">
        <div class="tech-stack-wrap">
          <a
            v-for="tech in techStack"
            :key="tech.label"
            :href="tech.link"
            target="_blank"
            rel="noopener noreferrer"
            class="tech-link"
          >
            {{ tech.label }}
          </a>
        </div>
      </div>
    </section>

    <!-- ========== FEATURES SECTION ========== -->
    <section
      class="features-section"
      id="features-section"
      data-section="features"
    >
      <div class="section-inner">
        <div class="section-header" :class="{ visible: featuresVisible }">
          <span class="section-tag">{{ language({ id: "Fitur", en: "Capabilities" }) }}</span>
          <h2 class="section-title" id="features-title">
            {{ language({ id: "Semua yang Anda Butuhkan", en: "Everything You Need" }) }}
          </h2>
          <p class="section-description">
            {{ language({ id: "Sudah dikonfigurasi dan siap produksi. Tinggal clone, kustomisasi, dan deploy.", en: "Pre-configured and production-ready. Just clone, customize, and deploy." }) }}
          </p>
        </div>

        <div class="features-grid">
          <div
            v-for="(feature, index) in features"
            :key="language(feature.title)"
            class="feature-card"
            :class="{ visible: featuresVisible }"
            :style="{ transitionDelay: `${index * 100 + 200}ms` }"
            :id="`feature-card-${index}`"
          >
            <div class="feature-icon-wrap">
              <span class="feature-icon">{{ feature.icon }}</span>
            </div>
            <h3 class="feature-title">{{ language(feature.title) }}</h3>
            <p class="feature-description">{{ language(feature.description) }}</p>
            <a href="/doc" class="feature-link">
              {{ language({ id: "Pelajari selengkapnya", en: "Learn more" }) }}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M3 7h8m0 0L8 4.5M11 7L8 9.5"
                  stroke="currentColor"
                  stroke-width="1.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== MINIMUM REQUIREMENTS SECTION ========== -->
    <section
      class="metrics-section"
      id="requirements-section"
      data-section="metrics"
    >
      <div class="section-inner">
        <h2 class="requirements-title" style="text-align: center; color: var(--color-white-canvas); margin-bottom: 48px; font-size: 36px; font-weight: 700;">
          {{ language({ id: "Persyaratan Minimum", en: "Minimum Requirements" }) }}
        </h2>
        <div class="metrics-grid metrics-grid-3" :class="{ visible: metricsVisible }">
          <div
            class="metric-card"
            style="transition-delay: 0ms;"
            id="req-node"
          >
            <span class="metric-value">v20.20.2+</span>
            <span class="metric-label">Node.js</span>
          </div>
          <div
            class="metric-card"
            style="transition-delay: 120ms;"
            id="req-bun"
          >
            <span class="metric-value">v1.3.6+</span>
            <span class="metric-label">Bun</span>
          </div>
          <div
            class="metric-card"
            style="transition-delay: 240ms;"
            id="req-go"
          >
            <span class="metric-value">v1.25.6+</span>
            <span class="metric-label">Go</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== QUICK START SECTION ========== -->
    <section
      class="quick-start-section"
      id="quick-start-section"
      data-section="quickstart"
    >
      <div class="section-inner">
        <div class="section-header" :class="{ visible: quickStartVisible }">
          <span class="section-tag">{{ language({ id: "Langkah-Langkah", en: "Steps" }) }}</span>
          <h2 class="section-title">
            {{ language({ id: "Mulai dalam Hitungan Detik", en: "Get Started in Seconds" }) }}
          </h2>
          <p class="section-description">
            {{ language({ id: "Tiga langkah menuju proyek baru Anda.", en: "Three steps to your new project." }) }}
          </p>
        </div>
        <div class="quick-start-grid">
          <div class="quick-start-card" :style="{ opacity: quickStartVisible ? 1 : 0, transform: quickStartVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)', transitionDelay: '100ms' }">
            <div class="quick-start-step">01</div>
            <h3 class="quick-start-title">Clone</h3>
            <code class="quick-start-code">git clone https://github.com/omni-ce/omni-ce-react-go.git .</code>
          </div>
          <div class="quick-start-card" :style="{ opacity: quickStartVisible ? 1 : 0, transform: quickStartVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)', transitionDelay: '200ms' }">
            <div class="quick-start-step">02</div>
            <h3 class="quick-start-title">Setup</h3>
            <code class="quick-start-code">bash initialize.sh</code>
          </div>
          <div class="quick-start-card" :style="{ opacity: quickStartVisible ? 1 : 0, transform: quickStartVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.6s cubic-bezier(0.22, 1, 0.36, 1)', transitionDelay: '300ms' }">
            <div class="quick-start-step">03</div>
            <h3 class="quick-start-title">{{ language({ id: "Jalankan", en: "Run" }) }}</h3>
            <code class="quick-start-code">bun run dev && air</code>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== CTA SECTION ========== -->
    <section class="cta-section" id="cta-section" data-section="cta">
      <div class="cta-gradient-bg"></div>
      <div class="section-inner">
        <div class="cta-content" :class="{ visible: ctaVisible }">
          <span class="section-tag">{{ language({ id: "Mulai", en: "Get Started" }) }}</span>
          <h2 class="cta-title" id="cta-title">
            {{ language({ id: "Siap Membangun?", en: "Ready to Build?" }) }}
          </h2>
          <p class="cta-description">
            {{ language({
              id: "Template ini open source dan gratis digunakan. Beri bintang di GitHub dan mulai kirim proyek berikutnya.",
              en: "This template is open source and free to use. Star it on GitHub and start shipping your next project."
            }) }}
          </p>
          <div class="cta-actions">
            <a href="/auth/login" class="btn-primary-cta btn-lg" id="btn-cta-demo">
              {{ language({ id: "Masuk Sekarang", en: "Login Now" }) }}
            </a>
            <button @click="openDocs" class="btn-ghost btn-lg" id="btn-cta-docs">
              {{ language({ id: "Baca Dokumentasi", en: "Read Docs" }) }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== FOOTER ========== -->
    <footer class="arcadia-footer" id="arcadia-footer">
      <div class="section-inner">
        <div class="footer-top">
          <div class="footer-brand">
            <div class="brand-mark">
              <div class="brand-icon">
                <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                  <path
                    d="M14 2L26 8v12l-12 6L2 20V8l12-6z"
                    fill="#0fff87"
                    stroke="#104336"
                    stroke-width="1.5"
                  />
                  <path
                    d="M14 8l6 3v6l-6 3-6-3v-6l6-3z"
                    fill="#104336"
                    opacity="0.8"
                  />
                </svg>
              </div>
              <span class="brand-text">React-Go</span>
            </div>
            <p class="footer-tagline">
              {{ language({
                id: "Template Starter Open Source React & Go",
                en: "Open Source React & Go Starter Template"
              }) }}
            </p>
          </div>

          <div class="footer-links-grid">
            <div class="footer-col">
              <h4 class="footer-col-title">Platform</h4>
              <a href="/app/dashboard" class="footer-link">Dashboard</a>
              <a href="/app/application" class="footer-link">{{ language({ id: "Aplikasi", en: "Application" }) }}</a>
              <a href="/app/role" class="footer-link">{{ language({ id: "Peran", en: "Role" }) }}</a>
            </div>
            <div class="footer-col">
              <h4 class="footer-col-title">Resources</h4>
              <a href="/doc" class="footer-link">{{ language({ id: "Dokumentasi", en: "Documentation" }) }}</a>
              <a href="https://github.com/omni-ce/omni-ce-react-go" class="footer-link">GitHub</a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <span class="footer-copyright">
            © 2026 React-Go. All rights reserved.
          </span>
          <div class="footer-legal">
            <a href="#" class="footer-legal-link">Privacy</a>
            <a href="#" class="footer-legal-link">Terms</a>
            <a href="#" class="footer-legal-link">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* Scoped layout styles for React-Go Landing page */

.tech-stack-section {
  padding: var(--spacing-24) 0;
  border-top: 1px solid var(--color-silver-pine);
  border-bottom: 1px solid var(--color-silver-pine);
  background: var(--color-white-canvas);
}

.tech-stack-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-32);
}

.tech-link {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-graphite);
  text-decoration: none;
  opacity: 0.75;
  transition: all 0.2s ease;
}

.tech-link:hover {
  opacity: 1;
  color: var(--color-evergreen-deep);
  transform: translateY(-1px);
}

/* Terminal Preview Container */
.terminal-preview-container {
  margin-top: var(--spacing-48);
  max-width: 600px;
  width: 100%;
  margin-left: auto;
  margin-right: auto;
}

.terminal-box {
  background: var(--color-mid-tone-charcoal);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  text-align: left;
}

.terminal-header {
  background: rgba(255, 255, 255, 0.05);
  padding: 10px 16px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.terminal-dots {
  display: flex;
  gap: 6px;
}

.terminal-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.dot-red { background: #ff5f56; }
.dot-yellow { background: #ffbd2e; }
.dot-green { background: #27c93f; }

.terminal-title {
  font-size: 11px;
  color: var(--color-silver-pine);
  margin-left: 12px;
  font-family: monospace;
}

.terminal-body {
  padding: 16px;
  margin: 0;
  font-family: monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #e5ebe7;
  overflow-x: auto;
}

.text-prompt {
  color: var(--color-verdant-accent);
}

.text-cmd {
  color: #ffffff;
}

.text-comment {
  color: var(--color-fog-gray);
}

/* Quick Start section styles */
.quick-start-section {
  padding: var(--spacing-96) 0;
  background: var(--color-white-canvas);
  border-bottom: 1px solid var(--color-silver-pine);
}

.quick-start-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-24);
  margin-top: var(--spacing-40);
}

.quick-start-card {
  background: var(--color-pampas);
  border-radius: var(--radius-cards);
  padding: var(--card-padding);
  border: 1px solid var(--color-silver-pine);
  text-align: center;
  transition: all 0.3s ease;
}

.quick-start-card:hover {
  transform: translateY(-2px);
  border-color: var(--color-evergreen-deep);
  box-shadow: 0 8px 24px rgba(16, 67, 54, 0.05);
}

.quick-start-step {
  font-size: 28px;
  font-weight: 800;
  color: rgba(16, 67, 54, 0.2);
  margin-bottom: var(--spacing-8);
}

.quick-start-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-evergreen-deep);
  margin-bottom: var(--spacing-16);
}

.quick-start-code {
  display: block;
  font-family: monospace;
  font-size: 11px;
  color: var(--color-evergreen-deep);
  background: rgba(16, 67, 54, 0.05);
  padding: var(--spacing-8) var(--spacing-16);
  border-radius: 6px;
  word-break: break-all;
}

.requirements-title {
  font-family: var(--font-dm-sans);
}

.language-toggle-btn {
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 600;
  border-radius: var(--radius-buttons);
}

.cta-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-16);
}

.metrics-grid-3 {
  grid-template-columns: repeat(3, 1fr) !important;
}

@media (max-width: 900px) {
  .quick-start-grid {
    grid-template-columns: 1fr;
    gap: var(--spacing-16);
  }
}

@media (max-width: 680px) {
  .metrics-grid-3 {
    grid-template-columns: 1fr !important;
  }
}
</style>
