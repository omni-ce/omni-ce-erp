<script setup lang="ts">
import { ref, onMounted } from "vue";

// Animate-in observer
const heroVisible = ref(false);
const featuresVisible = ref(false);
const metricsVisible = ref(false);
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

// Features data
const features = [
  {
    icon: "⚡",
    title: "Real-Time Analytics",
    description:
      "Monitor energy production and consumption with millisecond precision across your entire portfolio.",
  },
  {
    icon: "🌿",
    title: "Carbon Tracking",
    description:
      "Automated carbon credit calculations with full auditability for ESG compliance and reporting.",
  },
  {
    icon: "🔒",
    title: "Enterprise Security",
    description:
      "SOC 2 Type II certified with end-to-end encryption and role-based access controls.",
  },
  {
    icon: "📊",
    title: "Predictive Insights",
    description:
      "AI-powered forecasting models that optimize energy trading and reduce operational costs by up to 30%.",
  },
  {
    icon: "🔗",
    title: "Seamless Integrations",
    description:
      "Connect with 200+ energy systems, SCADA platforms, and market exchanges through our unified API.",
  },
  {
    icon: "🌍",
    title: "Global Coverage",
    description:
      "Multi-region deployments with localized compliance engines for every major energy market.",
  },
];

// Metrics data
const metrics = [
  { value: "2.4 TWh", label: "Energy Tracked" },
  { value: "99.99%", label: "Platform Uptime" },
  { value: "150+", label: "Enterprise Clients" },
  { value: "30%", label: "Cost Reduction" },
];

// Navigation links
const navLinks = ["Platform", "Solutions", "Resources", "Pricing"];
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
            <span class="brand-text">Arcadia</span>
          </div>
        </div>

        <div class="nav-links" :class="{ open: mobileMenuOpen }">
          <a
            v-for="link in navLinks"
            :key="link"
            href="#"
            class="nav-link"
            :id="`nav-link-${link.toLowerCase()}`"
          >
            {{ link }}
          </a>
        </div>

        <div class="nav-actions">
          <button class="btn-ghost" id="btn-sign-in">Sign In</button>
          <button class="btn-primary-cta" id="btn-request-demo">
            Request Demo
          </button>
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
          <span class="badge-text">Now powering 150+ enterprises globally</span>
        </div>

        <h1 class="hero-title" id="hero-title">
          Solutions to power the
          <span class="title-accent">new energy</span> era
        </h1>

        <p class="hero-subtitle" id="hero-subtitle">
          The intelligent data platform that unifies energy analytics, carbon
          tracking, and market insights — empowering organizations to accelerate
          the clean energy transition with confidence.
        </p>

        <div class="hero-actions">
          <button class="btn-primary-cta btn-lg" id="btn-hero-demo">
            Request Demo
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
          </button>
          <button class="btn-ghost btn-lg" id="btn-hero-learn">
            Explore Platform
          </button>
        </div>

        <div class="hero-trust">
          <span class="trust-label">Trusted by leading energy companies</span>
          <div class="trust-logos">
            <div class="trust-logo" v-for="n in 4" :key="n">
              <div class="logo-placeholder">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="2"
                    y="4"
                    width="20"
                    height="16"
                    rx="3"
                    stroke="#798281"
                    stroke-width="1.2"
                    fill="none"
                  />
                  <circle
                    cx="8"
                    cy="12"
                    r="3"
                    stroke="#798281"
                    stroke-width="1"
                  />
                  <path
                    d="M14 9h5M14 12h4M14 15h3"
                    stroke="#798281"
                    stroke-width="1"
                  />
                </svg>
              </div>
            </div>
          </div>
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
          <span class="section-tag">Capabilities</span>
          <h2 class="section-title" id="features-title">
            Everything you need to manage the energy transition
          </h2>
          <p class="section-description">
            A comprehensive suite of tools designed for energy professionals who
            demand precision, speed, and actionable intelligence.
          </p>
        </div>

        <div class="features-grid">
          <div
            v-for="(feature, index) in features"
            :key="feature.title"
            class="feature-card"
            :class="{ visible: featuresVisible }"
            :style="{ transitionDelay: `${index * 100 + 200}ms` }"
            :id="`feature-card-${index}`"
          >
            <div class="feature-icon-wrap">
              <span class="feature-icon">{{ feature.icon }}</span>
            </div>
            <h3 class="feature-title">{{ feature.title }}</h3>
            <p class="feature-description">{{ feature.description }}</p>
            <a href="#" class="feature-link">
              Learn more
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

    <!-- ========== METRICS SECTION ========== -->
    <section
      class="metrics-section"
      id="metrics-section"
      data-section="metrics"
    >
      <div class="section-inner">
        <div class="metrics-grid" :class="{ visible: metricsVisible }">
          <div
            v-for="(metric, index) in metrics"
            :key="metric.label"
            class="metric-card"
            :style="{ transitionDelay: `${index * 120}ms` }"
            :id="`metric-${index}`"
          >
            <span class="metric-value">{{ metric.value }}</span>
            <span class="metric-label">{{ metric.label }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== CTA SECTION ========== -->
    <section class="cta-section" id="cta-section" data-section="cta">
      <div class="cta-gradient-bg"></div>
      <div class="section-inner">
        <div class="cta-content" :class="{ visible: ctaVisible }">
          <span class="section-tag">Get Started</span>
          <h2 class="cta-title" id="cta-title">
            Ready to transform your energy data?
          </h2>
          <p class="cta-description">
            Join 150+ enterprises already using Arcadia to make smarter energy
            decisions. Start with a personalized demo today.
          </p>
          <div class="cta-form">
            <input
              type="email"
              class="cta-input"
              id="cta-email-input"
              placeholder="Enter your work email"
              aria-label="Work email address"
            />
            <button class="btn-primary-cta btn-lg" id="btn-cta-demo">
              Request Demo
            </button>
          </div>
          <p class="cta-note">No credit card required · 14-day free trial</p>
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
              <span class="brand-text">Arcadia</span>
            </div>
            <p class="footer-tagline">
              Powering the future of energy intelligence.
            </p>
          </div>

          <div class="footer-links-grid">
            <div class="footer-col">
              <h4 class="footer-col-title">Platform</h4>
              <a href="#" class="footer-link">Analytics</a>
              <a href="#" class="footer-link">Carbon Tracking</a>
              <a href="#" class="footer-link">Integrations</a>
              <a href="#" class="footer-link">API</a>
            </div>
            <div class="footer-col">
              <h4 class="footer-col-title">Company</h4>
              <a href="#" class="footer-link">About</a>
              <a href="#" class="footer-link">Careers</a>
              <a href="#" class="footer-link">Blog</a>
              <a href="#" class="footer-link">Contact</a>
            </div>
            <div class="footer-col">
              <h4 class="footer-col-title">Resources</h4>
              <a href="#" class="footer-link">Documentation</a>
              <a href="#" class="footer-link">Community</a>
              <a href="#" class="footer-link">Status</a>
              <a href="#" class="footer-link">Security</a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <span class="footer-copyright">
            © 2026 Arcadia Energy, Inc. All rights reserved.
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
