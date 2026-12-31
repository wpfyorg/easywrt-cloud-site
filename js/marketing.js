/* EasyWRT Cloud — public marketing pages. */
/* eslint-disable no-undef, no-unused-vars */

const GITHUB_CLOUD = 'https://github.com/wpfyorg/easywrt-cloud';
const GITHUB_EASYWRT = 'https://github.com/wpfyorg/EasyWRT';

function currentPath() {
  return (typeof UI !== 'undefined' && UI.route && UI.route.path) || '/';
}

function publicHeader(active = '') {
  const path = currentPath();
  const nav = [
    ['platform', 'Platform', '#/'],
    ['pricing', 'Pricing', '#/pricing'],
    ['community', 'Community', '#/community'],
    ['self-host', 'Self-host', '#/self-host'],
    ['security', 'Security', '#/security'],
    ['faq', 'FAQ', '#/faq']
  ];
  const isOpen = typeof UI !== 'undefined' && UI.navOpen;
  const actions = state.account
    ? `<a class="btn btn-primary btn-sm" href="#/app/overview">Open console ${icon('arrow-right')}</a>`
    : `<a class="nav-text" href="#/login">Sign in</a><a class="btn btn-primary btn-sm" href="#/signup">Join testing</a>`;
  return `<div class="launch-bar">
    <div class="container launch-inner">
      <span class="launch-pill"><i class="pulse-dot"></i>Community testing</span>
      <span class="launch-copy">Lifetime Premium is free for pre-launch testers.</span>
      <a class="launch-link" href="#/community">How it works ${icon('arrow-right')}</a>
    </div>
  </div>
  <header class="site-head">
    <div class="container head-inner">
      ${brand('#/')}
      <button type="button" class="nav-toggle" aria-label="${isOpen ? 'Close navigation' : 'Open navigation'}" aria-expanded="${isOpen ? 'true' : 'false'}" aria-controls="site-nav" data-action="toggle-nav">${icon(isOpen ? 'x' : 'menu')}</button>
      <nav id="site-nav" class="site-nav${isOpen ? ' is-open' : ''}" aria-label="Primary">
        <div class="site-links">
          ${nav.map(([key, label, href]) => `<a href="${href}"${active === key || (key === 'platform' && path === '/') ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
        </div>
        <div class="site-actions">${actions}</div>
      </nav>
    </div>
  </header>`;
}

function siteFooter() {
  return `<footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-about">
          ${brand('#/')}
          <p>Hosted monitoring, DNS history, encrypted backups and allowlisted remote actions for EasyWRT routers. The server is open source under AGPL-3.0.</p>
          <p class="footer-community">${icon('users')} Community testing is open · lifetime Premium for testers</p>
        </div>
        <div class="footer-col">
          <h3>Product</h3>
          <ul>
            <li><a href="#/">Platform overview</a></li>
            <li><a href="#/pricing">Pricing</a></li>
            <li><a href="#/community">Community testing</a></li>
            <li><a href="#/app/overview">Open the console</a></li>
            <li><a href="#/pair">Pairing demo</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Open source</h3>
          <ul>
            <li><a href="#/self-host">Self-hosting</a></li>
            <li><a href="${GITHUB_CLOUD}" target="_blank" rel="noopener noreferrer">EasyWRT Cloud on GitHub ${icon('external')}</a></li>
            <li><a href="${GITHUB_EASYWRT}" target="_blank" rel="noopener noreferrer">EasyWRT firmware ${icon('external')}</a></li>
            <li><a href="#/faq">FAQ</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Trust</h3>
          <ul>
            <li><a href="#/security">Security &amp; privacy</a></li>
            <li><a href="#/terms">Terms</a></li>
            <li><a href="#/signup">Join testing</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 EasyWRT Cloud · Server code open source under AGPL-3.0</span>
        <span class="footer-note">${icon('shield')} Hosted in Ashburn, US · Outbound-only connection</span>
      </div>
    </div>
  </footer>`;
}

function publicShell(active, content) {
  return `${publicHeader(active)}<main id="main" tabindex="-1">${content}</main>${siteFooter()}`;
}

function planPrice(planId, term = 'monthly', currency = 'USD') {
  const plan = PLANS[planId];
  if (planId === 'free' || term === 'monthly' || term === 'yearly') {
    const cur = planId === 'free' ? 'USD' : (currency === 'INR' ? 'INR' : 'USD');
    if (cur === 'INR' && planId !== 'free' && plan.priceINR[term] !== undefined) return { symbol: '₹', amount: plan.priceINR[term], currency: 'INR' };
    if (planId === 'free' && currency === 'INR') return { symbol: '₹', amount: 0, currency: 'INR' };
    return { symbol: '$', amount: plan.priceUSD[term], currency: 'USD' };
  }
  return { symbol: '$', amount: plan.priceUSD.lifetime, currency: 'USD' };
}

function publicPlanCard(planId, { dark = true, featured = false, term = 'monthly', currency = 'USD', note = '' } = {}) {
  const plan = PLANS[planId];
  const price = planPrice(planId, term, currency);
  let cadence = 'forever';
  let defaultNote = '';
  if (planId === 'premium') {
    cadence = term === 'monthly' ? '/ month' : term === 'yearly' ? '/ year' : 'one time';
    defaultNote = term === 'lifetime'
      ? 'First 100 members · USD only.'
      : term === 'yearly'
        ? (price.currency === 'INR' ? 'About ₹83/month · billed yearly after launch.' : 'About $1.25/month · billed yearly after launch.')
        : 'Planned public price · billed monthly after launch.';
  } else {
    defaultNote = 'One router, watched from anywhere.';
  }
  const badge = planId === 'free' ? 'Free forever' : 'Free for testers';
  const ctaLabel = planId === 'free' ? 'Start free' : 'Join community testing';
  return `<article class="plan-card${dark ? ' plan-card--dark' : ''}${featured ? ' is-featured' : ''}">
    <div class="plan-head"><h3 class="plan-name">${esc(plan.name)}</h3><span class="plan-badge">${badge}</span></div>
    <div class="plan-price-row"><span class="plan-price">${price.symbol}${price.amount}</span><span class="plan-cadence">${cadence}</span></div>
    <p class="plan-note">${esc(note || defaultNote)}</p>
    ${planId === 'premium' ? `<p class="plan-community-line">${icon('users')} Free for community testers, for life.</p>` : ''}
    <ul class="plan-features">${PLAN_FEATURES[planId].map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>
    <a class="btn ${featured ? 'btn-light' : 'btn-ghost'} btn-block" href="#/signup">${ctaLabel} ${icon('arrow-right')}</a>
    <p class="plan-footnote">No card required · Magic-link sign-in</p>
  </article>`;
}

/* ---------------- FAQ ---------------- */
const FAQS = [
  {
    q: 'What is EasyWRT Cloud?',
    a: 'A hosted companion for routers already running EasyWRT. It collects health and resource telemetry, device counts, DNS query history and encrypted backups in one console, so you can see what happened even when you are away from home.'
  },
  {
    q: 'Do I have to give up the local router UI?',
    a: 'No. EasyWRT on <span class="mono">10.1.1.1</span> remains yours, and local features stay free. Cloud is optional: if the hosted service is unreachable, your router keeps routing and the local UI keeps working.'
  },
  {
    q: 'Do I need to open ports or install an agent?',
    a: 'No. The router initiates an outbound HTTPS connection to the cloud. There is no inbound port-forward, no VPN and no tunnel into your LAN. Normal internet traffic still goes from your router straight to your ISP.'
  },
  {
    q: 'How much DNS history is kept?',
    a: 'Free keeps 7 days and Premium keeps 1 year. Within that window EasyWRT Cloud keeps full query history rather than a sample. Retention is applied automatically, and you can export filtered logs to CSV.'
  },
  {
    q: 'Are backups encrypted?',
    a: 'Yes. Backups are encrypted with a passphrase before they leave the router; the cloud stores ciphertext it cannot read. If you lose the passphrase, we cannot recover the backup. Metadata such as snapshot size and timestamp stays visible to the service.'
  },
  {
    q: 'What can remote actions do?',
    a: 'Remote actions are a short allowlist of cloud jobs, not a shell. The planned set covers maintenance jobs such as a speed test, pausing cloud reporting and requesting an encrypted backup. Every request is queued and recorded in an audit trail. Actions are planned for release and are preview-only in this demo.'
  },
  {
    q: 'Which routers can use encrypted backups?',
    a: 'Cloud backups require EasyWRT on OpenWrt 23.05 or newer, with backups switched on. The README in the cloud repository lists the current router-side requirements.'
  },
  {
    q: 'Can I self-host EasyWRT Cloud?',
    a: 'Yes. The server is open source under AGPL-3.0. You can run the Node.js process with SQLite on your own hardware and put HTTPS in front of it. The repository README is the source of truth for current setup steps.'
  },
  {
    q: 'How much will it cost?',
    a: 'There will be a Free plan and a Premium plan. Planned public prices are $2/month, $15/year or $39 lifetime for the first 100 members, with ₹149/month or ₹999/year in India. Nothing is charged during pre-launch community testing, and testers keep lifetime Premium access for free.'
  },
  {
    q: 'Where is my data stored?',
    a: 'Hosted workspaces are stored in Ashburn, United States. Self-hosting lets you choose the location. In this website preview everything lives in your browser’s local storage; you can export or reset it from Account.'
  },
  {
    q: 'Do I need a credit card to test?',
    a: 'No. Community testing is free, sign-in is a magic link, and there is no payment step in this preview. Paid billing opens only after Dodo Payments approval, and tester accounts stay free.'
  }
];

function faqList(items = FAQS) {
  return `<div class="faq-list">${items.map((f, i) => `<details class="faq-item"${i === 0 ? ' open' : ''}><summary><span>${f.q}</span><span class="faq-plus" aria-hidden="true">${icon('plus')}</span></summary><div class="faq-answer"><p>${f.a}</p></div></details>`).join('')}</div>`;
}

/* ---------------- Home ---------------- */
function renderHome() {
  UI.pageTitle = '';
  const consoleHref = state.account ? '#/app/overview' : hrefWith('/login', { next: '/app/overview' });
  const heroPreview = `<div class="hero-visual">
    <div class="pv-shell" aria-label="Illustrative EasyWRT Cloud console preview">
      <div class="pv-chrome" aria-hidden="true">
        <span class="shot-dots"><span></span><span></span><span></span></span>
        <span class="pv-address">${icon('lock')} cloud.easywrt / overview</span>
        <span class="pv-live"><i></i>Live preview</span>
      </div>
      <div class="pv-top">
        <div><span class="pv-overline">Home network</span><strong>Fleet overview</strong></div>
        <span class="pv-chip">${icon('users')} Premium · tester</span>
      </div>
      <div class="pv-grid">
        <div class="pv-chart-card">
          <div class="pv-chart-head">
            <div><span class="pv-overline">Fleet CPU load</span><strong>26% <small>avg</small></strong></div>
            <span class="pv-delta">${icon('activity')} 7d</span>
          </div>
          ${trendChart({ data: [24, 29, 26, 33, 28, 31, 26], labels: ['00', '04', '08', '12', '16', '20', 'Now'], dark: true, color: '#6db2ff', unit: '%', ariaLabel: 'Illustrative fleet CPU load over 24 hours' })}
        </div>
        <div class="pv-side">
          <div class="pv-tile"><span class="pv-overline">Routers online</span><strong>2 <small>/ 3</small></strong><span class="pv-tiny"><i class="dot dot--on"></i>1 offline</span></div>
          <div class="pv-tile"><span class="pv-overline">Open alerts</span><strong>2</strong><span class="pv-tiny">Needs a look</span></div>
          <div class="pv-tile"><span class="pv-overline">Backups</span><strong>6</strong><span class="pv-tiny">Encrypted</span></div>
        </div>
      </div>
      <div class="pv-flow" aria-hidden="true">
        <span class="pv-node">${icon('router')} EasyWRT router</span>
        <span class="pv-wire"><i></i><em>outbound TLS</em></span>
        <span class="pv-node pv-node--cloud">${icon('cloud')} EasyWRT Cloud</span>
      </div>
    </div>
    <p class="pv-caption">Illustrative console preview · sample data, not a live router</p>
  </div>`;

  const hero = `<section class="hero">
    <div class="container hero-grid">
      <div class="hero-copy">
        <div class="hero-badge"><span class="pulse-dot"></span>Cloud companion for EasyWRT <b>Open testing</b></div>
        <h1>Your router’s health, history &amp; backups — <span class="grad">off the box.</span></h1>
        <p class="hero-lead">EasyWRT Cloud is a hosted companion for the router you already run. It keeps CPU, memory and temperature history, device counts, full DNS query history and encrypted config backups off the box. The router connects outbound: no open ports, no inbound tunnel, nothing to install on your LAN.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/signup">Start community testing ${icon('arrow-right')}</a>
          <a class="btn btn-ghost" href="${consoleHref}">${icon('terminal')} Explore the console</a>
        </div>
        <ul class="hero-proof">
          <li>${icon('shield')} No open ports</li>
          <li>${icon('upload')} Outbound-only telemetry</li>
          <li>${icon('github')} Open-source server</li>
        </ul>
      </div>
      ${heroPreview}
    </div>
  </section>`;

  const facts = `<section class="fact-band" aria-label="EasyWRT Cloud at a glance">
    <div class="container"><div class="fact-grid">
      <div class="fact"><span class="fact-value">4</span><span class="fact-label">pillars in one hosted console: monitor, logs, backups, actions</span></div>
      <div class="fact"><span class="fact-value">0</span><span class="fact-label">inbound ports or tunnels into your LAN</span></div>
      <div class="fact"><span class="fact-value">30</span><span class="fact-label">encrypted backup slots on Premium</span></div>
      <div class="fact"><span class="fact-value">365<small>days</small></span><span class="fact-label">of DNS history on Premium, full rather than sampled</span></div>
    </div></div>
  </section>`;

  const why = `<section class="section" id="why-cloud">
    <div class="container layer-grid">
      <div class="section-head">
        <p class="eyebrow">Why off-box</p>
        <h2>The router keeps the network running. The cloud remembers what happened.</h2>
        <p class="lead">Router flash is small, reboots wipe recent logs, and the local UI only answers while you are on the LAN. EasyWRT Cloud stores that history off the router and shows it from anywhere.</p>
        <div class="section-actions"><a class="btn btn-ghost" href="${consoleHref}">See it with sample data ${icon('arrow-right')}</a></div>
      </div>
      <div class="layers-list">
        <div class="layer"><span class="layer-num">01</span><div><h3>See the whole fleet</h3><p>Check-in health, CPU, memory, temperature and connected-device counts for every paired router, without logging in to each LAN.</p></div></div>
        <div class="layer"><span class="layer-num">02</span><div><h3>Keep history that survives a reboot</h3><p>Full DNS query history lands off-box. Follow a misbehaving client across devices and domains, then export what you need.</p></div></div>
        <div class="layer"><span class="layer-num">03</span><div><h3>Recover from a bad change</h3><p>Encrypted configuration snapshots wait off the router. When a Wi-Fi or firewall edit goes wrong, pick a known-good version.</p></div></div>
        <div class="layer"><span class="layer-num">04</span><div><h3>Act without logging into the LAN</h3><p>Allowlisted jobs such as a speed test or an on-demand backup are queued and recorded in an audit trail. Planned for release.</p></div></div>
      </div>
    </div>
  </section>`;

  const pillars = `<section class="section section--alt" id="platform">
    <div class="container">
      <div class="section-head center">
        <p class="eyebrow">What the cloud adds</p>
        <h2>What the router forgets, the cloud keeps.</h2>
        <p class="lead">One workspace for the questions you ask after something changes: was it running hot, what did that device look up, and can we get yesterday’s config back?</p>
      </div>
      <div class="feature-grid">
        <article class="feature-card">
          <div class="feature-card-head"><span class="feature-icon">${icon('activity')}</span><span class="feature-tag feature-tag--core">Cloud core</span></div>
          <h3>Monitor the fleet</h3>
          <p>CPU, memory and temperature trends, uptime and device counts from every paired router. See a hot CPU or rising memory use before it becomes a support call.</p>
          <ul class="feature-points"><li>${icon('check')}CPU, memory and temperature history</li><li>${icon('check')}Fleet and per-router views</li></ul>
        </article>
        <article class="feature-card">
          <div class="feature-card-head"><span class="feature-icon feature-icon--cyan">${icon('list')}</span><span class="feature-tag feature-tag--core">Cloud core</span></div>
          <h3>Keep DNS history</h3>
          <p>Full query history, not a sample. Follow any client or domain across days and export the rows you need.</p>
          <ul class="feature-points"><li>${icon('check')}7 days on Free, 1 year on Premium</li><li>${icon('check')}Filter and CSV export</li></ul>
        </article>
        <article class="feature-card">
          <div class="feature-card-head"><span class="feature-icon feature-icon--mint">${icon('database')}</span><span class="feature-tag feature-tag--core">Cloud core</span></div>
          <h3>Recover from backups</h3>
          <p>Encrypted configuration snapshots stored off the router, so a bad edit is a rollback rather than a reset.</p>
          <ul class="feature-points"><li>${icon('check')}Manual and scheduled snapshots</li><li>${icon('check')}Passphrase-encrypted before upload</li></ul>
        </article>
        <article class="feature-card">
          <div class="feature-card-head"><span class="feature-icon feature-icon--amber">${icon('zap')}</span><span class="feature-tag feature-tag--next">Next</span></div>
          <h3>Run remote actions</h3>
          <p>A short allowlist of jobs the router picks up on its next check-in, not a shell. Queue one from the console and see when the router acknowledges it.</p>
          <ul class="feature-points"><li>${icon('check')}Speed test, pause reporting, on-demand backup</li><li>${icon('check')}Planned for release · previewed in the demo</li></ul>
        </article>
      </div>
    </div>
  </section>`;

  const openSource = `<section class="section" id="open-source">
    <div class="container layer-grid">
      <div class="section-head">
        <p class="eyebrow">Open source at the core</p>
        <h2>Use our cloud. Or run the same server yourself.</h2>
        <p class="lead">The cloud application is open source under AGPL-3.0. Run it on a small VPS or your own hardware. The hosted plan exists to save you that upkeep, not to lock you in.</p>
        <div class="section-actions">
          <a class="btn btn-primary" href="#/self-host">Self-host overview ${icon('arrow-right')}</a>
          <a class="text-link text-link-light" href="${GITHUB_CLOUD}" target="_blank" rel="noopener noreferrer">View EasyWRT Cloud on GitHub ${icon('external')}</a>
        </div>
      </div>
      <div class="arch-stack">
        <div class="arch-row"><span class="arch-num">01</span><div><h3>The cloud app is the open-source server</h3><p>A single Node.js process with a SQLite data file and HTTPS in front. No black box between your router and your console.</p></div></div>
        <div class="arch-row"><span class="arch-num">02</span><div><h3>Local EasyWRT stays local and free</h3><p>The router UI, local protection rules and network control remain on your hardware. Cloud pairing is optional.</p></div></div>
        <div class="arch-row"><span class="arch-num">03</span><div><h3>Bring your own infrastructure</h3><p>Caddy for HTTPS, Resend for magic links, S3-compatible storage for backups and Dodo for payments are optional building blocks.</p></div></div>
        <div class="repo-links">
          <a class="repo-link" href="${GITHUB_CLOUD}" target="_blank" rel="noopener noreferrer">${icon('github')}<span><strong>EasyWRT Cloud</strong><small>Cloud server · AGPL-3.0</small></span>${icon('external')}</a>
          <a class="repo-link" href="${GITHUB_EASYWRT}" target="_blank" rel="noopener noreferrer">${icon('github')}<span><strong>EasyWRT</strong><small>Router firmware</small></span>${icon('external')}</a>
        </div>
      </div>
    </div>
  </section>`;

  const pairing = `<section class="section section--alt" id="pairing">
    <div class="container">
      <div class="section-head center">
        <p class="eyebrow">Pairing</p>
        <h2>Pair a router in three steps.</h2>
        <p class="lead">Pairing links one router to your workspace. The router dials out; nothing on your LAN is exposed.</p>
      </div>
      <div class="steps-row">
        <div class="step-card"><span class="step-num">01</span><span class="step-icon">${icon('router')}</span><h3>Open Cloud pairing on EasyWRT</h3><p>Find the Cloud screen in the router’s local UI and choose Connect. The router prepares a one-time code.</p></div>
        <div class="step-card"><span class="step-num">02</span><span class="step-icon">${icon('key')}</span><h3>Enter the code in your workspace</h3><p>Type the code on the pairing page. It ties the router to your account and leaves your LAN closed.</p></div>
        <div class="step-card"><span class="step-num">03</span><span class="step-icon">${icon('activity')}</span><h3>Watch the first check-in arrive</h3><p>Health, devices and DNS history begin filling the console within a minute. The local UI keeps working as before.</p></div>
      </div>
      <div class="center"><a class="btn btn-ghost" href="#/pair" data-action="begin-pair">Try the pairing demo ${icon('arrow-right')}</a></div>
    </div>
  </section>`;

  const pricing = `<section class="section" id="pricing-preview">
    <div class="container">
      <div class="section-head center">
        <p class="eyebrow">Pricing preview</p>
        <h2>Free to watch. Premium when you need the longer memory.</h2>
        <p class="lead">Both plans include encrypted backups and alerts. Community testers get every Premium limit free for life; public prices below are planned for after payments launch.</p>
      </div>
      <div class="plan-grid plan-grid--two">
        ${publicPlanCard('free', { dark: true, term: 'monthly' })}
        ${publicPlanCard('premium', { dark: true, featured: true, term: 'monthly', note: 'Planned public price · $15/year or $39 lifetime (first 100) also planned.' })}
      </div>
      <p class="pricing-note">${icon('info')} Nothing is charged during community testing. <a class="text-link text-link-light" href="#/pricing">Compare plans in detail ${icon('arrow-right')}</a></p>
    </div>
  </section>`;

  const proof = `<section class="section section--alt" id="built-on-easywrt">
    <div class="container">
      <div class="section-head center">
        <p class="eyebrow">Underneath the cloud</p>
        <h2>EasyWRT keeps running on the router.</h2>
        <p class="lead">Cloud is a companion, not a replacement. These are real captures of EasyWRT running on a <span class="mono">10.1.1.1</span> router, where the local controls live.</p>
      </div>
      <div class="proof-grid">
        <figure class="proof-card">
          ${shotFrame('assets/router/dashboard.png', 'EasyWRT local dashboard at 10.1.1.1 showing router status and system resources', { url: '10.1.1.1 — EasyWRT', loading: 'lazy' })}
          <figcaption><span class="badge-real">${icon('check-circle')} Real capture</span><h3>Dashboard</h3><p>Uptime, resource load and interface status at a glance on the router.</p></figcaption>
        </figure>
        <figure class="proof-card">
          ${shotFrame('assets/router/clients.png', 'EasyWRT local Client Devices page listing devices connected to the router', { url: '10.1.1.1 — Client Devices', loading: 'lazy' })}
          <figcaption><span class="badge-real">${icon('check-circle')} Real capture</span><h3>Client devices</h3><p>The local device list stays available even when the cloud is unreachable.</p></figcaption>
        </figure>
        <figure class="proof-card">
          ${shotFrame('assets/router/log-storage.png', 'EasyWRT local Log Storage settings page on the router', { url: '10.1.1.1 — Log Storage', loading: 'lazy' })}
          <figcaption><span class="badge-real">${icon('check-circle')} Real capture</span><h3>Log storage</h3><p>Local log retention settings remain part of the router UI and stay free.</p></figcaption>
        </figure>
      </div>
      <p class="proof-note">${icon('info')} Captured from the EasyWRT local UI at 10.1.1.1. The Cloud console shown elsewhere is a separate interactive preview built for this site.</p>
    </div>
  </section>`;

  const security = `<section class="section section--tight">
    <div class="container">
      <div class="security-teaser">
        <div class="security-teaser-copy">
          <p class="eyebrow">Access without a door</p>
          <h2>No inbound ports. No tunnel into your LAN.</h2>
          <p>The router dials out to the cloud; the cloud never dials in. Remote actions are a short allowlist, not a shell, and every request is logged.</p>
        </div>
        <ul class="security-teaser-list">
          <li>${icon('cloud-upload')}<span><strong>Outbound only</strong>HTTPS from router to cloud</span></li>
          <li>${icon('shield-lock')}<span><strong>Encrypted backups</strong>The server stores ciphertext</span></li>
          <li>${icon('clipboard-check')}<span><strong>Audited actions</strong>Every job is recorded</span></li>
        </ul>
        <a class="btn btn-ghost" href="#/security">Read how security works ${icon('arrow-right')}</a>
      </div>
    </div>
  </section>`;

  const faq = `<section class="section" id="faq">
    <div class="container faq-layout">
      <div class="faq-intro">
        <p class="eyebrow">Questions</p>
        <h2>The short answers.</h2>
        <p>What lives in the cloud, what stays on the router, and what we are still building. If something is missing, ask in the repository.</p>
        <div class="section-actions"><a class="text-link text-link-light" href="#/faq">Read all questions ${icon('arrow-right')}</a></div>
      </div>
      <div>${faqList(FAQS.slice(0, 5))}</div>
    </div>
  </section>`;

  const cta = `<section class="section section--tight">
    <div class="container">
      <div class="cta-band">
        <div class="cta-inner">
          <div><p class="eyebrow">Community testing</p><h2>Your router already does the hard work. Let the cloud remember it.</h2><p>Join with a magic link and get Premium free for life as a pre-launch tester. No card and no expiry date.</p></div>
          <div class="cta-actions"><a class="btn btn-light" href="#/signup">Join community testing ${icon('arrow-right')}</a><a class="btn btn-ghost" href="#/login">Sign in</a></div>
        </div>
      </div>
    </div>
  </section>`;

  return publicShell('platform', `${hero}${facts}${why}${pillars}${openSource}${pairing}${pricing}${proof}${security}${faq}${cta}`);
}

/* ---------------- Community ---------------- */
function renderCommunity() {
  UI.pageTitle = 'Community testing';
  const content = `<section class="page-hero">
    <div class="container">
      <div class="hero-badge"><span class="pulse-dot"></span>Community testing <b>Open now</b></div>
      <h1>Help shape EasyWRT Cloud <span class="grad">before paid plans open.</span></h1>
      <p class="lead">We are testing the cloud companion in the open. Join with a magic link, try the console with sample data, and help decide what the first public release gets right. Testers keep Premium free for life.</p>
      <div class="hero-actions"><a class="btn btn-primary" href="#/signup">Join community testing ${icon('arrow-right')}</a><a class="btn btn-ghost" href="#/login">Sign in to your workspace</a></div>
      <ul class="hero-proof"><li>${icon('credit-card')} No card required</li><li>${icon('users')} Lifetime Premium for testers</li><li>${icon('mail')} Magic-link sign-in only</li></ul>
    </div>
  </section>
  <section class="section section--alt">
    <div class="container">
      <div class="section-head center"><p class="eyebrow">How testing works</p><h2>Try the preview. Tell us what’s missing.</h2><p class="lead">Community testing starts in the browser. You do not need to change anything on your router to take part today.</p></div>
      <div class="steps-row">
        <div class="step-card"><span class="step-num">01</span><span class="step-icon">${icon('mail')}</span><h3>Create a free account</h3><p>Enter an email and open the demo magic link. New accounts automatically join community testing.</p></div>
        <div class="step-card"><span class="step-num">02</span><span class="step-icon">${icon('terminal')}</span><h3>Explore the cloud console</h3><p>Use the sample fleet to inspect DNS history, backups, alerts and the remote-actions preview. Everything stays in your browser.</p></div>
        <div class="step-card"><span class="step-num">03</span><span class="step-icon">${icon('github')}</span><h3>Tell us what matters</h3><p>Open an issue in the EasyWRT Cloud repository with what felt confusing, what you need first and what would make you trust it.</p></div>
      </div>
    </div>
  </section>
  <section class="section">
    <div class="container community-grid">
      <div class="feature-card">
        <div class="feature-card-head"><span class="feature-icon">${icon('message')}</span><span class="feature-tag feature-tag--core">What we ask</span></div>
        <h3>Use it as you would at home</h3>
        <p>You do not need to be a router expert. Run the flows the way you would at home and tell us where the console gets confusing, what data is missing and which claim you do not believe.</p>
        <ul class="feature-points">
          <li>${icon('check')}Try at least one console flow and one backup preview</li>
          <li>${icon('check')}Report bugs or confusing copy in GitHub issues</li>
          <li>${icon('check')}Expect changes: this is pre-release software with no SLA</li>
          <li>${icon('check')}Please don’t upload secrets or personal router configs in an issue</li>
        </ul>
      </div>
      <aside class="perk-card" aria-labelledby="perks-title">
        <p class="eyebrow">Tester perks</p>
        <h2 id="perks-title">Premium, free for life.</h2>
        <p class="perk-lead">When paid plans open after Dodo approval, your tester account stays at $0. No card, no trial clock.</p>
        <ul class="perk-list">
          <li>${icon('check-circle')}<span><strong>Lifetime Premium access</strong>Every Premium limit and feature for your account, for life.</span></li>
          <li>${icon('check-circle')}<span><strong>No payment details</strong>We never ask for a card during testing.</span></li>
          <li>${icon('check-circle')}<span><strong>Direct influence</strong>Feedback goes straight into the open-source repository.</span></li>
          <li>${icon('check-circle')}<span><strong>Founding-tester badge</strong>Your workspace is marked as a community tester account.</span></li>
        </ul>
        <a class="btn btn-light" href="#/signup">Create my tester account ${icon('arrow-right')}</a>
      </aside>
    </div>
  </section>
  <section class="section section--tight">
    <div class="container">
      <div class="cta-band">
        <div class="cta-inner">
          <div><p class="eyebrow">One email. No card.</p><h2>See what your router’s history could look like.</h2><p>Create a community tester account and open the console in under a minute.</p></div>
          <div class="cta-actions"><a class="btn btn-light" href="#/signup">Join community testing ${icon('arrow-right')}</a><a class="btn btn-ghost" href="#/faq">Read the FAQ</a></div>
        </div>
      </div>
    </div>
  </section>`;
  return publicShell('community', content);
}

/* ---------------- Pricing ---------------- */
const COMPARE_ROWS = [
  ['Router slots', '1 router', '5 routers'],
  ['DNS query history', '7 days', '1 year'],
  ['Encrypted backup slots', '1 snapshot', '30 snapshots'],
  ['Resource charts & alerts', 'Included', 'Included'],
  ['Alert delivery', 'In-app + email', 'In-app + email + webhook'],
  ['Remote actions', 'Not included', 'When released'],
  ['Community testing access', 'Included', 'Included']
];

function renderPricing(params = {}) {
  UI.pageTitle = 'Pricing';
  const term = ['monthly', 'yearly', 'lifetime'].includes(params.term) ? params.term : 'monthly';
  const currency = params.currency === 'INR' ? 'INR' : 'USD';
  const displayCurrency = term === 'lifetime' ? 'USD' : currency;
  const controls = `<div class="pricing-controls">
    <div class="control-group">
      <span class="control-label" id="term-label">Billing</span>
      <div class="segmented" role="group" aria-labelledby="term-label">
        ${[['monthly', 'Monthly'], ['yearly', 'Yearly'], ['lifetime', 'Lifetime']].map(([value, label]) => `<button type="button" class="seg-btn${term === value ? ' is-active' : ''}" aria-pressed="${term === value ? 'true' : 'false'}" data-action="set-pricing" data-term="${value}" data-currency="${displayCurrency}">${label}</button>`).join('')}
      </div>
    </div>
    <div class="control-group">
      <span class="control-label" id="currency-label">Currency</span>
      <div class="segmented" role="group" aria-labelledby="currency-label">
        ${[['USD', 'USD $'], ['INR', 'INR ₹']].map(([value, label]) => `<button type="button" class="seg-btn${displayCurrency === value ? ' is-active' : ''}" aria-pressed="${displayCurrency === value ? 'true' : 'false'}" data-action="set-pricing" data-term="${term}" data-currency="${value}"${value === 'INR' && term === 'lifetime' ? ' title="Lifetime is USD only; this switches to yearly INR pricing"' : ''}>${label}</button>`).join('')}
      </div>
    </div>
  </div>`;

  const compareRows = COMPARE_ROWS.map(([label, free, premium]) => `<tr>
    <th scope="row">${esc(label)}</th>
    <td>${free === 'Not included' || free === 'Included' ? `<span class="${free === 'Included' ? 'compare-value' : 'compare-muted'}">${esc(free)}</span>` : esc(free)}</td>
    <td class="col-featured"><span class="${premium === 'Included' ? 'compare-value' : 'compare-accent'}">${esc(premium)}</span></td>
  </tr>`).join('');

  const content = `<section class="page-hero">
    <div class="container">
      <div class="hero-badge"><span class="pulse-dot"></span>Community testing <b>Free for testers</b></div>
      <h1>Start free. Upgrade when you want <span class="grad">longer memory.</span></h1>
      <p class="lead">Free covers one router and 7 days of DNS history. Premium adds four more router slots, a full year of history, 30 encrypted backup slots and every alert channel. During community testing, testers get Premium limits for free.</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="ink-note">${icon('users')}<p><strong>No card, no charge during testing.</strong> Community testers keep lifetime Premium access free. The prices below are planned public prices for after Dodo Payments approval; checkout is not live yet.</p></div>
      ${controls}
      <div class="plan-grid plan-grid--two">
        ${publicPlanCard('free', { dark: true, term, currency: displayCurrency })}
        ${publicPlanCard('premium', { dark: true, featured: true, term, currency: displayCurrency })}
      </div>
      <p class="pricing-note">${icon('info')} ${term === 'lifetime' ? 'Lifetime pricing is shown in USD only and applies to the first 100 members.' : 'Prices are shown for the selected billing period. INR pricing is available for monthly and yearly plans.'} Nothing is charged today.</p>
    </div>
  </section>
  <section class="section section--alt">
    <div class="container">
      <div class="section-head center"><p class="eyebrow">Plan comparison</p><h2>What changes when you move to Premium.</h2><p class="lead">Free covers one router and 7 days of history. Premium adds four more router slots, a full year of DNS history, 30 backup slots and every alert channel.</p></div>
      <div class="compare-wrap">
        <table class="compare-table">
          <caption class="sr-only">Comparison of Free and Premium features</caption>
          <thead><tr><th scope="col">Feature</th><th scope="col">Free</th><th scope="col" class="col-featured">Premium</th></tr></thead>
          <tbody>${compareRows}</tbody>
        </table>
      </div>
      <p class="compare-foot">${icon('info')} Remote actions are planned for release and are preview-only in this demo. Alert channels depend on the email and webhook setup of your workspace.</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="cta-band">
        <div class="cta-inner">
          <div><p class="eyebrow">Current price: $0</p><h2>Try it first. Decide about paying later.</h2><p>Join community testing and keep Premium free for life. No payment details are collected while checkout is off.</p></div>
          <div class="cta-actions"><a class="btn btn-light" href="#/signup">Join community testing ${icon('arrow-right')}</a><a class="btn btn-ghost" href="#/faq">Read pricing questions</a></div>
        </div>
      </div>
    </div>
  </section>`;
  return publicShell('pricing', content);
}

/* ---------------- Self-host ---------------- */
function renderSelfHost() {
  UI.pageTitle = 'Self-hosting';
  const content = `<section class="page-hero">
    <div class="container">
      <div class="hero-badge"><span class="pulse-dot"></span>Open source under AGPL-3.0 <b>Self-host ready</b></div>
      <h1>Run the cloud yourself. <span class="grad">Or let us run it.</span></h1>
      <p class="lead">The EasyWRT Cloud server is open source under AGPL-3.0. Run it on your own hardware if you want to keep the data yourself, or use the hosted plan if you would rather not maintain a server.</p>
      <div class="hero-actions"><a class="btn btn-primary" href="${GITHUB_CLOUD}" target="_blank" rel="noopener noreferrer">${icon('github')} Read the repository ${icon('external')}</a><a class="btn btn-ghost" href="#/signup">Or join hosted testing</a></div>
    </div>
  </section>
  <section class="section">
    <div class="container selfhost-grid">
      <div>
        <div class="section-head">
          <p class="eyebrow">The shape of a self-hosted install</p>
          <h2>One Node.js process and a SQLite file.</h2>
          <p class="lead">The hosted cloud runs the same code you can run yourself. Nothing about the router integration depends on a proprietary agent.</p>
        </div>
        <div class="selfhost-steps">
          <div class="sh-step"><div><h3>Your routers dial your endpoint</h3><p>Pair EasyWRT routers with your server’s workspace. Telemetry and DNS snapshots travel over outbound HTTPS, and encrypted backups arrive as ciphertext.</p></div></div>
          <div class="sh-step"><div><h3>Run the Node.js process with SQLite</h3><p>The server stores the workspace, retention data and audit log in a local SQLite file. Keep that file on a disk you control and include it in your own backups.</p></div></div>
          <div class="sh-step"><div><h3>Put HTTPS in front, then pick your integrations</h3><p>Terminate TLS with Caddy or your usual reverse proxy. Resend can deliver magic links, an S3-compatible bucket can hold backup objects and Dodo can handle payments when you charge.</p></div></div>
          <div class="sh-step"><div><h3>Update from the public repository</h3><p>Pull new releases from GitHub and restart the process. Your data stays in the SQLite file and storage bucket; no export dance is required.</p></div></div>
        </div>
        <p class="selfhost-note">${icon('info')} Setup commands, environment variables and runtime requirements live in the repository README and may change between releases. That README is the source of truth.</p>
      </div>
      <div class="arch-card" aria-label="Self-hosted architecture overview">
        <div class="arch-card-head"><span class="eyebrow">Self-hosted shape</span><span class="badge-real">${icon('check-circle')} AGPL-3.0</span></div>
        <div class="arch-flow arch-flow--col">
          <div class="arch-node"><span class="flow-icon">${icon('router')}</span><div><strong>EasyWRT routers</strong><span>Outbound check-ins · DNS snapshots · encrypted backups</span></div></div>
          <div class="arch-arrow"><span class="arch-arrow-line">↓</span><span>HTTPS to the endpoint you choose</span></div>
          <div class="arch-node arch-node--cloud"><span class="flow-icon">${icon('server')}</span><div><strong>Your EasyWRT Cloud server</strong><span>Node.js process · SQLite data file · magic-link auth</span></div></div>
          <div class="arch-arrow"><span class="arch-arrow-line">↓</span><span>Optional integrations</span></div>
          <div class="arch-chips"><span class="req-chip">${icon('shield')} Caddy HTTPS</span><span class="req-chip">${icon('mail')} Resend magic links</span><span class="req-chip">${icon('database')} S3-compatible backups</span><span class="req-chip">${icon('credit-card')} Dodo payments</span></div>
        </div>
        <div class="arch-nope">${icon('info')} These are building blocks, not a fixed recipe. The repository README is the source of truth for current requirements.</div>
      </div>
    </div>
  </section>
  <section class="section section--alt">
    <div class="container">
      <div class="section-head center"><p class="eyebrow">Local first, cloud optional</p><h2>What stays free on the router.</h2><p class="lead">Hosted or self-hosted, the router keeps its job: route traffic, protect the LAN and stay manageable on <span class="mono">10.1.1.1</span>. The cloud adds memory and remote visibility; it does not replace local control.</p></div>
      <div class="feature-trio">
        <div class="mini-feature">${icon('router')}<h3>Local UI and routing</h3><p>EasyWRT on the router stays available even when the cloud is unreachable. Local networking and management do not depend on a subscription.</p></div>
        <div class="mini-feature">${icon('shield')}<h3>Local protection</h3><p>Router-side protection rules remain part of EasyWRT. Cloud DNS history is an observability feature, not a gate on your internet connection.</p></div>
        <div class="mini-feature">${icon('github')}<h3>No managed lock-in</h3><p>Take the same open-source server and run it yourself. Export your workspace data and walk away whenever you like.</p></div>
      </div>
      <div class="compare-wrap" style="margin-top:28px">
        <table class="compare-table">
          <caption class="sr-only">Comparison of hosted EasyWRT Cloud and self-hosted EasyWRT Cloud</caption>
          <thead><tr><th scope="col">Aspect</th><th scope="col">Hosted cloud</th><th scope="col" class="col-featured">Self-hosted</th></tr></thead>
          <tbody>
            <tr><th scope="row">Server licence</th><td>Included with plan</td><td class="col-featured">AGPL-3.0, free to run</td></tr>
            <tr><th scope="row">Router telemetry &amp; DNS logs</th><td>Included</td><td class="col-featured">Included</td></tr>
            <tr><th scope="row">Encrypted backups</th><td>Plan-based slots, cloud storage</td><td class="col-featured">Your object storage</td></tr>
            <tr><th scope="row">Magic-link email</th><td>Managed for you</td><td class="col-featured">Bring a Resend account</td></tr>
            <tr><th scope="row">Payments</th><td>Dodo after approval</td><td class="col-featured">Optional; not needed</td></tr>
            <tr><th scope="row">Updates &amp; backups of the server</th><td>Handled by us</td><td class="col-featured">You run them from GitHub</td></tr>
          </tbody>
        </table>
      </div>
      <p class="compare-foot">${icon('info')} Hosted data is stored in Ashburn, US. Self-hosting lets you choose the machine and location.</p>
    </div>
  </section>
  <section class="section section--tight">
    <div class="container">
      <div class="cta-band">
        <div class="cta-inner">
          <div><p class="eyebrow">Pick your level of ownership</p><h2>Same open core. Two ways to run it.</h2><p>Start with hosted community testing, or clone the server and run it on your own hardware.</p></div>
          <div class="cta-actions"><a class="btn btn-light" href="#/signup">Join community testing ${icon('arrow-right')}</a><a class="btn btn-ghost" href="${GITHUB_CLOUD}" target="_blank" rel="noopener noreferrer">View the source ${icon('external')}</a></div>
        </div>
      </div>
    </div>
  </section>`;
  return publicShell('self-host', content);
}

/* ---------------- Security ---------------- */
function renderSecurity() {
  UI.pageTitle = 'Security & privacy';
  const tableRows = [
    ['Account & workspace', 'Email address, display name, membership and tester status', 'Until account deletion'],
    ['Router telemetry', 'Health check-ins, resource snapshots, uptime and connected-device counts', 'While the router is paired'],
    ['DNS query logs', 'Domain, record type, client identifier, router and timestamp · full history by default', '7 days on Free · 1 year on Premium'],
    ['Encrypted backups', 'Ciphertext plus visible metadata such as size and timestamp', 'Latest 1 on Free · 30 on Premium'],
    ['Action audit log', 'Requested allowlisted job, target router, time and outcome', 'While the workspace is active']
  ].map(([name, includes, keep]) => `<tr><td>${esc(name)}</td><td>${esc(includes)}</td><td>${esc(keep)}</td></tr>`).join('');

  const content = `<section class="page-hero">
    <div class="container">
      <div class="hero-badge"><span class="pulse-dot"></span>Security overview <b>Outbound by design</b></div>
      <h1>Cloud visibility without <span class="grad">opening your router to the internet.</span></h1>
      <p class="lead">No port-forwards and no inbound tunnel. Here is what the hosted service can see, what it cannot, and what storing full DNS history means for privacy.</p>
      <div class="hero-actions"><a class="btn btn-primary" href="#/faq">Read common questions ${icon('arrow-right')}</a><a class="btn btn-ghost" href="#/community">Join community testing</a></div>
    </div>
  </section>
  <section class="section">
    <div class="container security-grid">
      <div class="security-copy">
        <p class="eyebrow">The connection path</p>
        <h2>Your router starts the conversation. Nothing starts one with your router.</h2>
        <p class="lead">EasyWRT Cloud uses an outbound HTTPS check-in from the router. There is no inbound listener, no VPN and no tunnel into your LAN, and normal internet traffic still goes straight from your router to your ISP.</p>
        <ul class="check-list">
          <li>${icon('check')}No port forwarding, public router port or inbound firewall hole</li>
          <li>${icon('check')}Browser traffic flows from your router to your ISP, not through our servers</li>
          <li>${icon('check')}Remote actions, when released, are queued for the router to collect and limited to an allowlist</li>
          <li>${icon('check')}The cloud is optional: local EasyWRT features keep working if it is unreachable</li>
        </ul>
      </div>
      <div class="arch-card" aria-label="Outbound only connection diagram">
        <div class="arch-card-head"><span class="eyebrow">Connection path</span><span class="badge-real">${icon('check-circle')} Outbound only</span></div>
        <div class="arch-flow">
          <div class="arch-node arch-node--router"><span class="flow-icon">${icon('router')}</span><div><strong>EasyWRT router</strong><span>Your LAN stays on your LAN</span></div><span class="flow-tag">LAN</span></div>
          <div class="arch-arrow arch-arrow--right"><span>HTTPS · TLS</span><span class="arch-arrow-line">→</span><span>every 60 seconds</span></div>
          <div class="arch-node arch-node--cloud"><span class="flow-icon">${icon('cloud')}</span><div><strong>EasyWRT Cloud</strong><span>Ashburn, US · hosted</span></div><span class="flow-tag">TLS</span></div>
        </div>
        <div class="arch-nope">${icon('lock')} No inbound arrows. No port-forward. No tunnel.</div>
      </div>
    </div>
  </section>
  <section class="section section--alt">
    <div class="container">
      <div class="section-head center"><p class="eyebrow">Trust boundaries</p><h2>What the cloud can and cannot do.</h2><p class="lead">These are the limits we design to. Where a guarantee stops, we say so.</p></div>
      <div class="trust-grid">
        <div class="trust-card"><span class="trust-icon">${icon('shield')}</span><h3>Outbound-only access</h3><p>No inbound port is opened on the router, and no agent accepts connections from the internet. There is no route from the cloud into your LAN.</p></div>
        <div class="trust-card"><span class="trust-icon">${icon('zap')}</span><h3>A short action allowlist</h3><p>Remote jobs such as a speed test, reporting pause or on-demand backup are fixed commands queued for the next check-in. There is no arbitrary shell.</p></div>
        <div class="trust-card"><span class="trust-icon">${icon('database')}</span><h3>Encrypted backups</h3><p>Backups are encrypted with your passphrase before upload. The server stores a blob it cannot read. Lose the passphrase and the backup is unrecoverable.</p></div>
        <div class="trust-card"><span class="trust-icon">${icon('list')}</span><h3>Full DNS history, stated plainly</h3><p>Within your plan’s retention window we store every query record, not a sample. DNS history can reveal browsing habits, so it is sensitive data.</p></div>
        <div class="trust-card"><span class="trust-icon">${icon('download')}</span><h3>Export and reset</h3><p>Filtered DNS logs export to CSV, and the workspace data can be downloaded from Account. In this preview, reset removes local browser data only.</p></div>
        <div class="trust-card"><span class="trust-icon">${icon('github')}</span><h3>Open-source server</h3><p>The cloud application is open source under AGPL-3.0. You can audit the code or self-host the same server on your own hardware.</p></div>
      </div>
    </div>
  </section>
  <section class="section" id="privacy">
    <div class="container">
      <div class="section-head"><p class="eyebrow">Privacy & data</p><h2>What we store, and for how long.</h2><p class="lead">This is the data model behind the hosted service. Hosted workspaces live in Ashburn, United States. In this demo, everything is stored only in your browser.</p></div>
      <div class="data-card">
        <h3>Hosted workspace data</h3>
        <div style="overflow-x:auto">
          <table class="data-table">
            <caption class="sr-only">Data stored by hosted EasyWRT Cloud</caption>
            <thead><tr><th scope="col">Data</th><th scope="col">What it includes</th><th scope="col">Retention</th></tr></thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </div>
      <div class="privacy-notes-head">
        <p class="eyebrow">Boundaries worth knowing</p>
        <h3>Three limits worth knowing.</h3>
      </div>
      <div class="privacy-notes">
        <article class="privacy-note">
          <span class="privacy-note-icon privacy-note-icon--warn">${icon('shield-lock')}</span>
          <span class="privacy-note-tag">Threat model</span>
          <strong>What a compromised server could do</strong>
          <p>Read stored telemetry and DNS history, and queue allowlisted actions to paired routers. It could not read the contents of encrypted backups or route your internet traffic through the service.</p>
        </article>
        <article class="privacy-note">
          <span class="privacy-note-icon privacy-note-icon--key">${icon('key')}</span>
          <span class="privacy-note-tag">Recovery</span>
          <strong>Passphrase limits</strong>
          <p>Backup metadata such as size and timestamp remains visible to the service. The passphrase is never sent; if you lose it, no recovery path exists, including for us.</p>
        </article>
        <article class="privacy-note">
          <span class="privacy-note-icon privacy-note-icon--geo">${icon('globe')}</span>
          <span class="privacy-note-tag">Residency</span>
          <strong>Regional storage</strong>
          <p>Hosted workspaces are stored in Ashburn, United States. Self-hosting lets you pick the machine and country. Export or reset your preview data from Account at any time.</p>
        </article>
      </div>
    </div>
  </section>
  <section class="section section--tight">
    <div class="container">
      <div class="cta-band">
        <div class="cta-inner">
          <div><p class="eyebrow">Questions about a specific boundary?</p><h2>Read the FAQ, or ask in the open repository.</h2><p>The server code and issue tracker are public. If an answer here is missing, open an issue.</p></div>
          <div class="cta-actions"><a class="btn btn-light" href="#/faq">Read the FAQ ${icon('arrow-right')}</a><a class="btn btn-ghost" href="${GITHUB_CLOUD}" target="_blank" rel="noopener noreferrer">Open GitHub ${icon('external')}</a></div>
        </div>
      </div>
    </div>
  </section>`;
  return publicShell('security', content);
}

/* ---------------- FAQ ---------------- */
function renderFaq() {
  UI.pageTitle = 'FAQ';
  const content = `<section class="page-hero">
    <div class="container">
      <p class="eyebrow">Questions & answers</p>
      <h1>Everything you might ask <span class="grad">before pairing a router.</span></h1>
      <p class="lead">What lives in the cloud, what stays on the router, what is still planned, and what the preview does not do yet.</p>
    </div>
  </section>
  <section class="section">
    <div class="container faq-layout">
      <div class="faq-intro">
        <p class="eyebrow">The full list</p>
        <h2>Short answers, with the limits included.</h2>
        <p>Still unsure about something? Open an issue in the EasyWRT Cloud repository and we will add the answer here.</p>
        <div class="section-actions"><a class="btn btn-ghost btn-sm" href="${GITHUB_CLOUD}" target="_blank" rel="noopener noreferrer">${icon('github')} Ask on GitHub ${icon('external')}</a></div>
      </div>
      <div>${faqList(FAQS)}</div>
    </div>
  </section>
  <section class="section section--tight">
    <div class="container">
      <div class="cta-band">
        <div class="cta-inner">
          <div><p class="eyebrow">Try it first</p><h2>Open the console without touching your router.</h2><p>Create a community tester account and explore every screen with sample data. No card required.</p></div>
          <div class="cta-actions"><a class="btn btn-light" href="#/signup">Join community testing ${icon('arrow-right')}</a><a class="btn btn-ghost" href="#/security">Security overview</a></div>
        </div>
      </div>
    </div>
  </section>`;
  return publicShell('faq', content);
}

/* ---------------- Terms ---------------- */
function renderTerms() {
  UI.pageTitle = 'Terms';
  const toc = [
    ['terms-preview', 'Pre-launch preview'],
    ['terms-accounts', 'Accounts and sign-in'],
    ['terms-testing', 'Community testing'],
    ['terms-acceptable', 'Acceptable use'],
    ['terms-data', 'Your data'],
    ['terms-backups', 'Backups and passphrases'],
    ['terms-actions', 'Remote actions'],
    ['terms-billing', 'Billing'],
    ['terms-availability', 'Availability and changes'],
    ['terms-contact', 'Contact and licence']
  ];
  const content = `<div class="prose-shell">
    <div class="container">
      <article class="prose-card">
        <div class="prose-head">
          <p class="eyebrow eyebrow--light">Pre-launch terms</p>
          <h1 class="prose-title">Terms &amp; plain-English notes</h1>
          <p class="prose-lede">These notes cover the pre-launch preview of EasyWRT Cloud. They describe the service we are building, not a finished paid product. If something here is unclear, ask in the repository before relying on it.</p>
        </div>
        <div class="prose-meta"><span class="pill-light">Last updated · December 30, 2026</span><span>Pre-launch preview · no charges</span></div>
        <nav class="toc" aria-label="On this page">
          <h2>On this page</h2>
          <ol>${toc.map(([id, label]) => `<li><button type="button" class="toc-link" data-action="scroll-to" data-target="${id}">${esc(label)}</button></li>`).join('')}</ol>
        </nav>
        <section id="terms-preview" tabindex="-1"><h2>1. Pre-launch preview</h2><p>EasyWRT Cloud is in pre-launch community testing. The website and console are an interactive preview: sample data is stored only in your browser, no live router is contacted, and no payments are taken. Features labelled “planned”, including remote actions and paid billing, are not live yet.</p></section>
        <section id="terms-accounts" tabindex="-1"><h2>2. Accounts and sign-in</h2><p>Access uses a one-time magic link sent to your email. There is no password to store. In this preview, no email is actually sent; a “simulate opening the link” button signs you in locally. Keep access to the email address you use, because it is the only sign-in path.</p></section>
        <section id="terms-testing" tabindex="-1"><h2>3. Community testing</h2><p>Community testing is free. Testers receive Premium limits and features at no charge and keep lifetime Premium access free after paid billing launches. During testing we do not promise an uptime or response-time SLA, and features may change as we build them.</p></section>
        <section id="terms-acceptable" tabindex="-1"><h2>4. Acceptable use</h2><p>Do not use the hosted service to break the law, probe or disrupt other systems, send abusive content, or interfere with other workspaces. The server code is open source under AGPL-3.0; self-hosted deployments are governed by that licence and by the operator of that deployment.</p></section>
        <section id="terms-data" tabindex="-1"><h2>5. Your data</h2><p>You keep ownership of the telemetry, DNS logs and backups associated with your routers. You give the service permission to host and process that data to operate the console, retention windows, alerts and backups.</p><p>DNS logs contain the domains looked up, the client, the router and a timestamp. Within your plan’s retention window the hosted service keeps full history, not a sample. DNS history can reveal browsing habits and is treated as sensitive workspace data.</p><p>In this preview, everything lives in your browser’s local storage. Account lets you download it or reset it. Hosted production controls will provide export and deletion for the same workspace data.</p></section>
        <section id="terms-backups" tabindex="-1"><h2>6. Backups and passphrases</h2><p>Backups are encrypted with a passphrase before upload. The service stores ciphertext it cannot read; visible metadata such as size and timestamp is not encrypted. You are responsible for remembering your passphrase. If it is lost, the backup cannot be recovered, including by us. Encrypted cloud backups require a compatible EasyWRT release on OpenWrt 23.05 or newer.</p></section>
        <section id="terms-actions" tabindex="-1"><h2>7. Remote actions</h2><p>When released, remote actions will be limited to a short allowlist of pre-defined jobs that the router collects on its next check-in. Every request will be recorded in an audit log. Remote actions are not a general-purpose shell, and the preview does not send commands to any router.</p></section>
        <section id="terms-billing" tabindex="-1"><h2>8. Billing</h2><p>There are no charges today and no card is collected. Prices shown are planned public prices and may change before launch. When payments open, Dodo Payments is expected to act as merchant of record and handle payment details. Community tester accounts stay at $0, with lifetime Premium access.</p></section>
        <section id="terms-availability" tabindex="-1"><h2>9. Availability and changes</h2><p>The pre-launch service is provided as-is while we test it, without availability guarantees. We may change or pause features, limits or these notes as the product develops. Material changes to these terms will be posted on this page with a new date. Self-hosting remains available under the AGPL-3.0 licence.</p></section>
        <section id="terms-contact" tabindex="-1"><h2>10. Contact and licence</h2><p>Questions about these notes can be raised through the EasyWRT Cloud repository on GitHub. The cloud server is licensed under AGPL-3.0. EasyWRT router firmware is a separate project and keeps its own licence.</p><p><a href="${GITHUB_CLOUD}" target="_blank" rel="noopener noreferrer">Open the EasyWRT Cloud repository</a></p></section>
        <p class="prose-end">EasyWRT Cloud · Pre-launch preview · These notes are product and privacy explanations for the preview and are not legal advice.</p>
      </article>
    </div>
  </div>`;
  return publicShell('', content);
}

/* ---------------- 404 ---------------- */
function renderNotFound() {
  UI.pageTitle = 'Page not found';
  const content = `<main id="main" tabindex="-1" class="notfound">
    <div>
      <div class="notfound-code">404</div>
      <h1>This route is off the map.</h1>
      <p>The page you asked for does not exist, or it has moved as the cloud preview took shape.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#/">Back to the homepage ${icon('arrow-right')}</a>
        <a class="btn btn-ghost" href="${state.account ? '#/app/overview' : '#/login'}">${state.account ? 'Open the console' : 'Sign in'}</a>
      </div>
    </div>
  </main>`;
  return `${publicHeader('')}${content}${siteFooter()}`;
}
