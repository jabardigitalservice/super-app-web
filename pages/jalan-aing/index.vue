<template>
  <main class="jalan-aing">
    <JalanAingHeader active="beranda" />

    <section class="ja-hero ja-wrap" aria-labelledby="hero-title">
      <p class="ja-eyebrow">Layanan mencari rute dan aduan jalan Jawa Barat</p>
      <h1 id="hero-title">
        Tentukan tujuannya. Pantau rutenya.
        <span class="ja-pill">Pantau Jalan.</span>
      </h1>
      <p class="ja-lead">
        Ukur jarak dari lokasi Anda, lihat koridor, halte, dan posisi bus MJT
        secara real-time, lalu ikuti petunjuk arah dari titik awal sampai
        tujuan.
      </p>
      <div class="ja-cta-row">
        <NuxtLink class="ja-btn" :to="routeLink">Mulai Rute Kesini</NuxtLink>
        <a class="ja-btn ja-btn-ghost" href="#rute">Lihat cara kerjanya</a>
      </div>
      <svg
        class="ja-trace"
        viewBox="0 0 720 110"
        role="img"
        aria-label="Ilustrasi rute dengan halte dan posisi bus"
      >
        <path
          d="M10 70 C 80 20, 150 100, 240 70 S 380 20, 460 60 S 620 100, 710 40"
          fill="none"
          stroke="var(--ja-route)"
          stroke-width="4"
          stroke-linecap="round"
        />
        <path
          class="ja-dash"
          d="M10 70 C 80 20, 150 100, 240 70 S 380 20, 460 60 S 620 100, 710 40"
          fill="none"
          stroke="var(--ja-green)"
          stroke-width="2.5"
        />
        <circle
          cx="150"
          cy="70"
          r="8"
          fill="var(--ja-paper)"
          stroke="var(--ja-green)"
          stroke-width="3"
        />
        <circle
          cx="540"
          cy="82"
          r="8"
          fill="var(--ja-paper)"
          stroke="var(--ja-green)"
          stroke-width="3"
        />
        <rect
          x="298"
          y="26"
          width="46"
          height="26"
          rx="8"
          fill="var(--ja-green)"
        />
        <rect x="305" y="31" width="14" height="9" rx="2" fill="#fff" />
        <rect x="323" y="31" width="14" height="9" rx="2" fill="#fff" />
        <circle cx="311" cy="54" r="4" fill="var(--ja-ink)" />
        <circle cx="331" cy="54" r="4" fill="var(--ja-ink)" />
        <path
          d="M690 22c-8 0-14 6-14 14 0 10 14 24 14 24s14-14 14-24c0-8-6-14-14-14z"
          fill="var(--ja-yellow)"
        />
        <circle cx="690" cy="36" r="4.5" fill="var(--ja-paper)" />
      </svg>
    </section>

    <section id="layanan" class="ja-wrap" aria-labelledby="service-title">
      <div class="ja-panel">
        <div class="ja-panel-head">
          <div>
            <p class="ja-eyebrow">Mulai dari sini</p>
            <h2 id="service-title">Apa yang ingin Anda lakukan?</h2>
          </div>
          <NuxtLink class="ja-link" :to="routeLink"
            >Buka Rute Kesini <span aria-hidden="true">→</span></NuxtLink
          >
        </div>

        <div class="ja-grid">
          <NuxtLink class="ja-card is-highlight" :to="routeLink">
            <span class="ja-ico"
              ><svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M3 17 17 3l4 4L7 21z" />
                <path d="m7 13 2 2M10 10l2 2M13 7l2 2" /></svg
            ></span>
            <span class="ja-tag">Rute Kesini</span>
            <h3>Ukur jarak ke tujuan</h3>
            <p>
              Mulai dari lokasi Anda saat ini atau titik awal pilihan, lalu
              lihat jarak ke tujuan.
            </p>
          </NuxtLink>
          <NuxtLink class="ja-card" :to="mapLink">
            <span class="ja-ico"
              ><svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="4" y="3" width="16" height="14" rx="3" />
                <path d="M4 11h16M8 21v-4M16 21v-4" /></svg
            ></span>
            <span class="ja-tag">Informasi Peta</span>
            <h3>Lihat koridor, bus MJT, hingga fasilitas</h3>
            <p>
              Lihat koridor, halte, dan posisi bus MJT secara real-time di
              sepanjang rute Anda.
            </p>
          </NuxtLink>
          <NuxtLink class="ja-card" :to="routeLink">
            <span class="ja-ico"
              ><svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="6" cy="19" r="2" />
                <circle cx="18" cy="5" r="2" />
                <path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" /></svg
            ></span>
            <span class="ja-tag">Petunjuk arah</span>
            <h3>Ikuti arah langkah demi langkah</h3>
            <p>Titik awal, belokan, sampai tujuan dijelaskan berurutan.</p>
          </NuxtLink>
          <NuxtLink
            class="ja-card"
            :to="{
              path: '/jalan-aing/aduan',
              query: { mode: $route.query.mode },
            }"
          >
            <span class="ja-ico"
              ><svg viewBox="0 0 24 24" fill="currentColor">
                <path
                  d="M12 3 1.8 20.5A1 1 0 0 0 2.7 22h18.6a1 1 0 0 0 .9-1.5zM11 10h2v5h-2zm0 6.5h2v2h-2z"
                /></svg
            ></span>
            <span class="ja-tag">Aduan</span>
            <h3>Laporkan jalan rusak</h3>
            <p>Isi jenis kerusakan, keterangan, dan foto pendukung.</p>
          </NuxtLink>
        </div>

        <div class="ja-banner">
          <p class="ja-eyebrow">Siap berangkat?</p>
          <h3>Pilih tujuan, rute langsung tampil.</h3>
          <p>
            Jarak, halte, posisi bus, dan petunjuk arah ada dalam satu layar.
          </p>
          <NuxtLink :to="routeLink"
            >Mulai Rute Kesini <span aria-hidden="true">→</span></NuxtLink
          >
        </div>
      </div>
    </section>

    <section id="rute" class="ja-wrap ja-rute" aria-labelledby="rute-title">
      <div class="ja-rute-copy">
        <p class="ja-eyebrow">Rute Kesini</p>
        <h2 id="rute-title">
          Dari titik awal sampai tiba, semuanya terpantau.
        </h2>
        <p>
          Tidak perlu menebak kapan bus datang atau di mana harus belok. Rute
          Kesini menampilkan perjalanan Anda dari awal sampai akhir.
        </p>
        <ul class="ja-facts">
          <li>
            <span class="ja-ico"
              ><svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M3 17 17 3l4 4L7 21z" />
                <path d="m7 13 2 2M10 10l2 2M13 7l2 2" /></svg
            ></span>
            <div>
              <b>Jarak yang jelas</b
              ><span
                >Dihitung dari lokasi Anda saat ini atau titik awal yang Anda
                tentukan.</span
              >
            </div>
          </li>
          <li>
            <span class="ja-ico"
              ><svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="4" y="3" width="16" height="14" rx="3" />
                <path d="M4 11h16M8 21v-4M16 21v-4" /></svg
            ></span>
            <div>
              <b>Koridor, halte, dan bus MJT</b
              ><span
                >Posisi bus diperbarui secara real-time di sepanjang rute yang
                Anda lacak.</span
              >
            </div>
          </li>
          <li>
            <span class="ja-ico"
              ><svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="6" cy="19" r="2" />
                <circle cx="18" cy="5" r="2" />
                <path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" /></svg
            ></span>
            <div>
              <b>Petunjuk arah berurutan</b
              ><span
                >Titik awal, belok jalan, hingga tujuan akhir, satu per
                satu.</span
              >
            </div>
          </li>
        </ul>
      </div>

      <div
        class="ja-phone"
        role="img"
        aria-label="Contoh tampilan Rute Kesini: jarak 8,6 km, bus MJT 4 menit lagi, dan empat langkah petunjuk arah"
      >
        <div class="ja-phone-map">
          <svg viewBox="0 0 460 210" aria-hidden="true">
            <g
              stroke="rgba(18,131,85,.18)"
              stroke-width="10"
              fill="none"
              stroke-linecap="round"
            >
              <path d="M0 150 L460 90" />
              <path d="M120 0 L170 210" />
              <path d="M300 0 L330 210" />
            </g>
            <path
              d="M40 170 C 110 150, 140 70, 220 80 S 330 130, 410 50"
              fill="none"
              stroke="var(--ja-green)"
              stroke-width="6"
              stroke-linecap="round"
            />
            <circle
              cx="40"
              cy="170"
              r="9"
              fill="#fff"
              stroke="var(--ja-green)"
              stroke-width="4"
            />
            <circle
              cx="150"
              cy="104"
              r="6"
              fill="#fff"
              stroke="var(--ja-green)"
              stroke-width="3"
            />
            <circle
              cx="290"
              cy="112"
              r="6"
              fill="#fff"
              stroke="var(--ja-green)"
              stroke-width="3"
            />
            <rect
              x="196"
              y="52"
              width="46"
              height="26"
              rx="8"
              fill="var(--ja-ink)"
            />
            <rect x="203" y="57" width="14" height="9" rx="2" fill="#fff" />
            <rect x="221" y="57" width="14" height="9" rx="2" fill="#fff" />
            <path
              d="M410 22c-9 0-16 7-16 16 0 11 16 26 16 26s16-15 16-26c0-9-7-16-16-16z"
              fill="var(--ja-yellow)"
            />
            <circle cx="410" cy="38" r="5" fill="var(--ja-ink)" />
          </svg>
        </div>
        <div class="ja-dest">
          <small>Rute dari lokasi Anda</small
          ><strong>Terminal Leuwipanjang → Gedung Sate</strong>
        </div>
        <div class="ja-stats">
          <div><b>8,6 km</b><small>Jarak</small></div>
          <div><b>±24 menit</b><small>Estimasi tiba</small></div>
        </div>
        <div class="ja-bus">
          <i class="ja-live" /><span
            ><b>Bus MJT Koridor 2</b> tiba di halte berikutnya sekitar 4 menit
            lagi.</span
          >
        </div>
        <ol class="ja-steps">
          <li>
            <b>Titik awal</b><span>Halte Leuwipanjang, naik bus MJT</span>
          </li>
          <li>
            <b>Lurus 5,2 km</b
            ><span>Lewati 6 halte, turun di Halte Pasteur</span>
          </li>
          <li>
            <b>Belok kiri ke Jl. Diponegoro</b
            ><span>Berjalan 3,4 km sampai persimpangan</span>
          </li>
          <li class="is-end">
            <b>Tiba di tujuan</b><span>Gedung Sate di sisi kanan jalan</span>
          </li>
        </ol>
      </div>
    </section>

    <section class="ja-wrap ja-final">
      <NuxtLink class="ja-btn ja-btn-yellow" :to="routeLink"
        >Mulai Rute Kesini <span aria-hidden="true">→</span></NuxtLink
      >
    </section>

    <JalanAingFooter />
  </main>
</template>

<script>
export default {
  name: 'JalanAingPage',
  head() {
    return {
      title: 'Pantau Jalan — Layanan Mencari Rute dan Aduan Jalan Jawa Barat',
    }
  },
  computed: {
    mapLink() {
      return {
        path: '/jalan-aing/peta',
        query: { mode: this.$route.query.mode },
      }
    },
    routeLink() {
      return {
        path: '/jalan-aing/peta',
        query: { mode: this.$route.query.mode, rute: '1' },
      }
    },
  },
}
</script>

<style scoped>
/* Light mode only — palette follows the "Pantau Jalan – Rute Kesini" mockup. */
.jalan-aing {
  --ja-ink: #14243f;
  --ja-muted: #4a5670;
  --ja-paper: #fdfdfa;
  --ja-surface: #f4f7f5;
  --ja-card: #fffffe;
  --ja-line: #dde8e2;
  --ja-green: #128355;
  --ja-green-dark: #0e6b42;
  --ja-mint: #ddf3e8;
  --ja-yellow: #ffd04f;
  --ja-banner: #32805a;
  --ja-route: #a9d8c0;
  min-height: 100vh;
  overflow-x: clip;
  background: var(--ja-paper);
  color: var(--ja-ink);
  color-scheme: light;
  font-family: Roboto, system-ui, -apple-system, 'Segoe UI', Arial, sans-serif;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.jalan-aing a {
  color: inherit;
  text-decoration: none;
}
.jalan-aing a:focus-visible {
  outline: 3px solid var(--ja-yellow);
  outline-offset: 3px;
  border-radius: 8px;
}
.ja-wrap {
  width: min(1120px, 100% - 40px);
  margin-inline: auto;
}
.ja-eyebrow {
  margin: 0;
  color: var(--ja-green-dark);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

/* hero */
.ja-hero {
  position: relative;
  padding: 48px 0 40px;
  overflow: hidden;
  text-align: left;
}
.ja-hero h1 {
  margin: 18px 0 22px;
  font-size: clamp(2.7rem, 11vw, 5.6rem);
  font-weight: 900;
  letter-spacing: -0.045em;
  line-height: 1.02;
}
.ja-pill {
  display: inline-block;
  margin-top: 0.12em;
  padding: 0.02em 0.22em 0.08em;
  border-radius: 18px;
  background: var(--ja-green);
  color: #fff;
}
.ja-lead {
  max-width: 34em;
  margin: 0 0 26px;
  color: var(--ja-muted);
  font-size: 1.1rem;
}
.ja-cta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.ja-btn {
  display: inline-flex;
  min-height: 52px;
  align-items: center;
  gap: 10px;
  padding: 0 26px;
  border: 2px solid var(--ja-green);
  border-radius: 999px;
  background: var(--ja-green);
  color: #fff !important;
  font-size: 1rem;
  font-weight: 700;
  transition: background-color 180ms ease, border-color 180ms ease;
}
.ja-btn:hover {
  border-color: var(--ja-green-dark);
  background: var(--ja-green-dark);
}
.ja-btn-ghost {
  border-color: var(--ja-line);
  background: transparent;
  color: var(--ja-green-dark) !important;
}
.ja-btn-ghost:hover {
  border-color: var(--ja-green);
  background: transparent;
}
.ja-btn-yellow {
  width: 100%;
  max-width: 420px;
  justify-content: space-between;
  border-color: var(--ja-yellow);
  background: var(--ja-yellow);
  color: var(--ja-ink) !important;
}
.ja-btn-yellow:hover {
  border-color: #f5c22e;
  background: #f5c22e;
}
.ja-trace {
  display: block;
  width: 100%;
  max-width: 720px;
  height: auto;
  margin-top: 34px;
}
.ja-trace .ja-dash {
  stroke-dasharray: 7 7;
  animation: ja-flow 1.6s linear infinite;
}
@keyframes ja-flow {
  to {
    stroke-dashoffset: -28;
  }
}

/* panel */
.ja-panel {
  padding: 28px 20px 20px;
  border: 1px solid var(--ja-line);
  border-radius: 32px 32px 28px 28px;
  background: var(--ja-surface);
}
.ja-panel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 22px;
}
.jalan-aing h2 {
  margin: 8px 0 0;
  font-size: clamp(1.8rem, 5.5vw, 2.6rem);
  font-weight: 900;
  letter-spacing: -0.035em;
  line-height: 1.1;
}
.ja-link {
  color: var(--ja-green-dark) !important;
  font-weight: 700;
}
.ja-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}
.ja-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px;
  border: 1px solid var(--ja-line);
  border-radius: 24px;
  background: var(--ja-card);
  transition: border-color 180ms ease, transform 180ms ease;
}
.ja-card:hover {
  border-color: var(--ja-green);
  transform: translateY(-2px);
}
.ja-card.is-highlight {
  border: 2px solid var(--ja-green);
}
.ja-ico {
  display: grid;
  width: 56px;
  height: 56px;
  flex: none;
  place-items: center;
  border-radius: 16px;
  background: var(--ja-mint);
  color: var(--ja-green-dark);
}
.ja-ico svg {
  width: 28px;
  height: 28px;
}
.ja-tag {
  align-self: flex-start;
  padding: 4px 14px;
  border-radius: 999px;
  background: var(--ja-green);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
}
.ja-card h3 {
  margin: 0;
  font-size: 1.25rem;
  letter-spacing: -0.01em;
}
.ja-card p {
  margin: 0;
  color: var(--ja-muted);
}
.ja-banner {
  display: grid;
  gap: 12px;
  margin-top: 16px;
  padding: 24px;
  border-radius: 24px;
  background: var(--ja-banner);
  color: #fff;
}
.ja-banner .ja-eyebrow {
  color: #fff;
  font-size: 0.78rem;
}
.ja-banner h3 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 900;
  letter-spacing: -0.03em;
  line-height: 1.15;
}
.ja-banner p {
  margin: 0;
  opacity: 0.95;
}
.ja-banner a {
  font-weight: 700;
}

/* rute */
.ja-rute {
  display: grid;
  gap: 36px;
  padding: 72px 0 24px;
}
.ja-rute-copy > p {
  max-width: 32em;
  margin: 14px 0 0;
  color: var(--ja-muted);
}
.ja-facts {
  display: grid;
  gap: 14px;
  margin: 22px 0 0;
  padding: 0;
  list-style: none;
}
.ja-facts li {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}
.ja-facts .ja-ico {
  width: 44px;
  height: 44px;
  border-radius: 12px;
}
.ja-facts .ja-ico svg {
  width: 22px;
  height: 22px;
}
.ja-facts b {
  display: block;
}
.ja-facts span:not(.ja-ico) {
  color: var(--ja-muted);
  font-size: 0.95rem;
}
.ja-phone {
  width: 100%;
  max-width: 460px;
  justify-self: center;
  overflow: hidden;
  border: 1px solid var(--ja-line);
  border-radius: 28px;
  background: var(--ja-card);
  box-shadow: 0 18px 40px -22px rgba(20, 36, 63, 0.35);
}
.ja-phone-map {
  background: var(--ja-mint);
}
.ja-phone-map svg {
  display: block;
  width: 100%;
  height: auto;
}
.ja-dest {
  display: grid;
  gap: 2px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--ja-line);
}
.ja-dest small {
  color: var(--ja-muted);
}
.ja-dest strong {
  font-size: 1.05rem;
}
.ja-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid var(--ja-line);
}
.ja-stats div {
  padding: 14px 20px;
}
.ja-stats div + div {
  border-left: 1px solid var(--ja-line);
}
.ja-stats b {
  font-size: 1.5rem;
  font-weight: 900;
  letter-spacing: -0.02em;
}
.ja-stats small {
  display: block;
  color: var(--ja-muted);
}
.ja-bus {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 20px 0;
  padding: 12px 14px;
  border-radius: 16px;
  background: var(--ja-mint);
  font-size: 0.92rem;
}
.ja-bus b {
  color: var(--ja-green-dark);
}
.ja-live {
  width: 10px;
  height: 10px;
  flex: none;
  border-radius: 50%;
  background: var(--ja-green);
  animation: ja-pulse 1.8s ease-out infinite;
}
@keyframes ja-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(18, 131, 85, 0.5);
  }
  100% {
    box-shadow: 0 0 0 10px rgba(18, 131, 85, 0);
  }
}
.ja-steps {
  margin: 0;
  padding: 18px 20px 22px;
  list-style: none;
}
.ja-steps li {
  position: relative;
  padding: 0 0 18px 34px;
  font-size: 0.95rem;
}
.ja-steps li:last-child {
  padding-bottom: 0;
}
.ja-steps li::before {
  position: absolute;
  top: 20px;
  bottom: -2px;
  left: 7px;
  border-left: 2px dashed var(--ja-route);
  content: '';
}
.ja-steps li:last-child::before {
  display: none;
}
.ja-steps li::after {
  position: absolute;
  top: 3px;
  left: 0;
  width: 16px;
  height: 16px;
  box-sizing: border-box;
  border: 3px solid var(--ja-green);
  border-radius: 50%;
  background: var(--ja-card);
  content: '';
}
.ja-steps li.is-end::after {
  border-color: var(--ja-yellow);
  border-radius: 50% 50% 50% 0;
  background: var(--ja-yellow);
  transform: rotate(-45deg);
}
.ja-steps b {
  display: block;
}
.ja-steps span {
  color: var(--ja-muted);
}

.ja-final {
  padding: 56px 0 0;
}

@media (min-width: 600px) {
  .ja-grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (min-width: 860px) {
  .ja-hero {
    padding: 96px 0 64px;
    text-align: center;
  }
  .ja-lead {
    margin-inline: auto;
  }
  .ja-cta-row {
    justify-content: center;
  }
  .ja-trace {
    margin-inline: auto;
  }
  .ja-panel {
    padding: 40px 48px 48px;
    border-radius: 40px 40px 32px 32px;
  }
  .ja-banner {
    grid-template-columns: auto 1.4fr 1.3fr auto;
    align-items: center;
    gap: 28px;
    padding: 24px 36px;
  }
  .ja-rute {
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 72px;
    padding-top: 110px;
  }
}
@media (min-width: 1040px) {
  .ja-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (max-width: 640px) {
  .jalan-aing {
    padding-bottom: calc(64px + env(safe-area-inset-bottom));
  }
}
@media (prefers-reduced-motion: reduce) {
  .ja-trace .ja-dash,
  .ja-live {
    animation: none;
  }
  .ja-card,
  .ja-btn {
    transition-duration: 0ms;
  }
}
</style>
