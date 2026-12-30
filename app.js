'use strict';
(() => {
  /* ---------------------------------------------------------------
     EasyWRT Cloud — interactive front-end demo
     No framework, no network requests. All sample console data is
     clearly labelled as demo data inside the app.
  --------------------------------------------------------------- */

  const root = document.getElementById('app');
  const modal = document.getElementById('modal');
  const modalContent = document.getElementById('modal-content');
  const $ = (sel, el = document) => el.querySelector(sel);
  // Parse template strings into inert nodes before inserting them; every dynamic value is escaped with esc().
  function setHTML(el, html = '') {
    if (!el) return;
    if (!html) { el.replaceChildren(); return; }
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const frag = document.createDocumentFragment();
    Array.from(doc.body.childNodes).forEach((node) => frag.appendChild(document.importNode(node, true)));
    el.replaceChildren(frag);
  }
  function setTableRows(tbody, html = '') {
    const doc = new DOMParser().parseFromString(`<table><tbody>${html}</tbody></table>`, 'text/html');
    const source = doc.querySelector('table > tbody');
    const frag = document.createDocumentFragment();
    if (source) Array.from(source.childNodes).forEach((node) => frag.appendChild(document.importNode(node, true)));
    tbody.replaceChildren(frag);
  }
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clampPct = (value) => `${Math.max(0, Math.min(100, Math.round(value)))}%`;
  const iconPaths = {
    wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.45a6 6 0 0 1 6.95 0"/><path d="M12 20h.01"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 16 4-6 4 4 5-8"/>',
    archive: '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19h16"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M3 3l18 18"/><path d="M10.6 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3 3.7"/><path d="M6.5 6.7C3.6 8.6 2 12 2 12s3.5 7 10 7a18 18 0 0 0 4.4-1"/><path d="M9.9 9.9a2.1 2.1 0 0 0 3 3"/>',
    'chevron-right': '<path d="m9 5 7 7-7 7"/>',
    'chevron-left': '<path d="m15 5-7 7 7 7"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    external: '<path d="M14 4h6v6"/><path d="m20 4-9 9"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 4 9 14 14 0 0 1-4 9 14 14 0 0 1-4-9 14 14 0 0 1 4-9z"/>',
    router: '<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 16.5h.01M11 16.5h.01"/><path d="M12 9V6"/><path d="M8.5 8.5a5 5 0 0 1 7 0"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    cloud: '<path d="M7 18a5 5 0 0 1-.6-9.97A7 7 0 0 1 19.4 10 4 4 0 0 1 18 18H7z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 2-3 9h18c0-7-3-2-3-9"/><path d="M10 21h4"/>',
    alert: '<path d="M12 3 2.5 20h19L12 3z"/><path d="M12 9v5M12 17h.01"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    'file-text': '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 8.5A7 7 0 0 1 19 12"/><path d="M17.9 15.5A7 7 0 0 1 5 12"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M14 11v6"/>',
    play: '<path d="m8 5 11 7-11 7V5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    zap: '<path d="m13 2-9 12h7l-1 8 9-12h-7l1-8z"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m2 6 10 7 10-7"/>',
    code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a4 8 0 0 1 16 0"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    'hard-drive': '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 15h.01M10 15h.01"/><path d="M2 10h20"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 9-9 2 2-2 2"/><path d="m15 8 2 2"/>',
    terminal: '<path d="m4 6 6 6-6 6M12 19h8"/>'
  };

  function icon(name, extra = '') {
    const body = iconPaths[name] || iconPaths.info;
    return `<span class="od-icon ${extra}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg></span>`;
  }

  const brand = (href = '#/') => `<a class="brand" href="${href}" aria-label="EasyWRT Cloud home"><img src="assets/brand/logo.svg" alt="" width="30" height="30"><span>EasyWRT&nbsp;<em>Cloud</em></span></a>`;

  /* ---------------- Time, money, plans ---------------- */
  const DAY = 86400000;
  const DEMO = { email: 'demo@easywrt.cloud', password: 'easywrt-demo', name: 'Arjun Mehta' };
  const runtimePasswords = {}; // browser-session only; no passwords are written to storage

  const PLAN_IDS = ['starter', 'plus', 'pro'];
  const PLANS = {
    starter: {
      id: 'starter', name: 'Starter', tagline: 'Forever free',
      note: 'For one router and the essentials.',
      prices: { USD: { monthly: 0, yearly: 0 }, INR: { monthly: 0, yearly: 0 } },
      limits: { routers: 1, backups: 1, historyDays: 7 },
      features: ['1 router', '1 encrypted backup', '7 days of DNS history', 'Offline alerts']
    },
    plus: {
      id: 'plus', name: 'EasyWRT Plus', tagline: '/ month',
      note: 'For households and home labs with a few routers.',
      prices: { USD: { monthly: 8, yearly: 80 }, INR: { monthly: 349, yearly: 3490 } },
      limits: { routers: 5, backups: 30, historyDays: 365 },
      features: ['5 routers', '30 encrypted backups', '365 days of DNS history', 'Offline + app alerts']
    },
    pro: {
      id: 'pro', name: 'Pro', tagline: '/ month',
      note: 'For consultants and small offices.',
      prices: { USD: { monthly: 16, yearly: 160 }, INR: { monthly: 799, yearly: 7990 } },
      limits: { routers: 25, backups: 90, historyDays: 1095 },
      features: ['25 routers', '90 encrypted backups', '3 years of DNS history', 'Offline + app + storage alerts']
    }
  };
  const formatMoney = (amount, currency) => new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  const priceOf = (planId, currency = 'USD', term = 'monthly') => PLANS[planId].prices[currency][term];
  const cadenceOf = (planId, term = 'monthly') => planId === 'starter' ? 'forever' : (term === 'yearly' ? '/ yr' : '/ mo');
  const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const shortFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const timeFmt = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  const fmtDate = (ts) => dateFmt.format(new Date(ts));
  const fmtShort = (ts) => shortFmt.format(new Date(ts));
  const relativeTime = (ts) => {
    const diff = Math.max(0, Date.now() - ts);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} d ago`;
    return fmtShort(ts);
  };
  const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'EW';
  const titleCase = (value) => value ? value[0].toUpperCase() + value.slice(1) : value;
  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  const isHttpsUrl = (value) => /^https:\/\/[^\s]+$/i.test(value);

  /* ---------------- Persistent demo state ---------------- */
  const STORAGE_KEY = 'easywrt-cloud-demo-v1';

  function freshState() {
    const now = Date.now();
    return {
      version: 1,
      account: null,
      sessionOnly: false,
      prefs: { currency: 'USD', pricingTerm: 'monthly', billingTerm: 'monthly' },
      sub: { plan: 'plus', status: 'trial', startedAt: now - 2 * DAY },
      rules: { offline: true, app: true, storage: true, backup: true },
      channel: 'in_app',
      channelConfig: { email: '', webhook: '' },
      channelNotice: '',
      baseDeleted: false,
      customRouters: [],
      renames: {},
      paused: {},
      speedResults: {},
      backups: [
        { id: 'bkp-01', routerId: 'rtr-01', createdAt: now - 2 * 3600000, sizeMb: 1.4, restoreQueued: false },
        { id: 'bkp-02', routerId: 'rtr-02', createdAt: now - 27 * 3600000, sizeMb: 1.1, restoreQueued: false },
        { id: 'bkp-03', routerId: 'rtr-03', createdAt: now - 3 * DAY, sizeMb: 0.9, restoreQueued: false }
      ],
      invoices: [
        { id: 'INV-DEMO-001', ts: now - 2 * DAY, plan: 'plus', term: 'monthly', currency: 'USD', amount: 8, status: 'sample' }
      ],
      payment: null,
      alertsResolved: {},
      dnsQuery: '', dnsRouter: 'all', dnsStatus: 'all',
      routerQuery: '', routerStatus: 'all',
      range: '24h', resourcesRange: '7d',
      pairing: { step: 1, code: '', name: '', model: '', routerId: '', customId: '' },
      tourIndex: 0
    };
  }

  function loadState() {
    const base = freshState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      if (!saved || saved.version !== 1) return base;
      const merged = { ...base, ...saved };
      merged.prefs = { ...base.prefs, ...(saved.prefs || {}) };
      merged.sub = { ...base.sub, ...(saved.sub || {}) };
      merged.rules = { ...base.rules, ...(saved.rules || {}) };
      merged.channelConfig = { ...base.channelConfig, ...(saved.channelConfig || {}) };
      merged.pairing = { ...base.pairing, ...(saved.pairing || {}) };
      if (!Array.isArray(merged.customRouters)) merged.customRouters = [];
      if (!Array.isArray(merged.backups)) merged.backups = [];
      if (!Array.isArray(merged.invoices)) merged.invoices = [];
      if (!PLAN_IDS.includes(merged.sub.plan)) merged.sub.plan = 'plus';
      if (!['trial', 'active', 'canceled'].includes(merged.sub.status)) merged.sub.status = 'trial';
      if (!['USD', 'INR'].includes(merged.prefs.currency)) merged.prefs.currency = 'USD';
      if (!['monthly', 'yearly'].includes(merged.prefs.pricingTerm)) merged.prefs.pricingTerm = 'monthly';
      if (!['monthly', 'yearly'].includes(merged.prefs.billingTerm)) merged.prefs.billingTerm = 'monthly';
      if (!['in_app', 'email', 'webhook'].includes(merged.channel)) merged.channel = 'in_app';
      merged.account = saved.account && typeof saved.account === 'object' && isEmail(saved.account.email || '') ? saved.account : null;
      if (!Number.isFinite(merged.sub.startedAt)) merged.sub.startedAt = base.sub.startedAt;
      return merged;
    } catch (err) {
      console.warn('Demo state could not be read; using fresh sample data.', err);
      return base;
    }
  }

  let state = loadState();
  function save() {
    try {
      const toStore = state.sessionOnly ? { ...state, account: null } : state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch (err) { console.warn('Demo state could not be saved', err); }
  }
  save();

  /* ---------------- Sample console data ---------------- */
  const BASE_ROUTERS = [
    { id: 'rtr-01', name: 'Studio Gateway', model: 'GL-MT6000', status: 'online', health: 98, wan: '8 ms', uptime: '14d 06h', firmware: '4.6.8', ip: '10.1.1.1', mac: '94:83:c4:2f:11:a8', lastCheckin: '36 s ago', backups: 2 },
    { id: 'rtr-02', name: 'Warehouse AP', model: 'RT-AX86U', status: 'online', health: 94, wan: '11 ms', uptime: '9d 21h', firmware: '4.5.2', ip: '10.1.2.1', mac: '2c:fd:a1:6b:42:0e', lastCheckin: '44 s ago', backups: 1 },
    { id: 'rtr-03', name: 'Backup 5G', model: 'GL-X3000', status: 'offline', health: 0, wan: '—', uptime: '—', firmware: '4.6.1', ip: '10.1.3.1', mac: 'a4:5e:60:91:c3:77', lastCheckin: '14 min ago', backups: 1 }
  ];
  const SAMPLE_LEASES = [
    { host: 'studio-mbp', ip: '10.1.1.24', mac: 'f0:18:98:4a:21:c2', link: '5 GHz · Wi-Fi 6', expires: '23 h' },
    { host: 'desk-mini', ip: '10.1.1.31', mac: '3c:22:fb:90:13:6d', link: '2.5 GbE', expires: '22 h' },
    { host: 'meeting-room-tv', ip: '10.1.1.48', mac: '8c:79:f0:02:4e:b1', link: '5 GHz · Wi-Fi 6', expires: '11 h' },
    { host: 'printer-north', ip: '10.1.1.62', mac: '74:ac:b9:1f:e2:05', link: '2.4 GHz', expires: '6 h' },
    { host: 'guest-pixel', ip: '10.1.1.87', mac: 'd8:3a:dd:31:9c:7f', link: 'Guest · 5 GHz', expires: '3 h' },
    { host: 'warehouse-ap', ip: '10.1.2.1', mac: '2c:fd:a1:6b:3a:41', link: '2.5 GbE', expires: 'static' }
  ];
  const SAMPLE_DNS = [
    { ts: '09:42:18', client: 'studio-mbp', ip: '10.1.1.24', domain: 'updates.example.com', type: 'HTTPS', router: 'rtr-01', resolver: 'DoH · Cloudflare', latency: '18 ms', status: 'allowed' },
    { ts: '09:41:52', client: 'desk-mini', ip: '10.1.1.31', domain: 'cdn.example.net', type: 'A', router: 'rtr-01', resolver: 'DoH · Cloudflare', latency: '24 ms', status: 'allowed' },
    { ts: '09:40:07', client: 'meeting-room-tv', ip: '10.1.1.48', domain: 'media.example.org', type: 'A', router: 'rtr-01', resolver: 'DoT · Quad9', latency: '31 ms', status: 'allowed' },
    { ts: '09:38:44', client: 'guest-pixel', ip: '10.1.1.87', domain: 'ads.example.com', type: 'A', router: 'rtr-01', resolver: 'DoH · Cloudflare', latency: '12 ms', status: 'blocked' },
    { ts: '09:36:11', client: 'studio-mbp', ip: '10.1.1.24', domain: 'api.example.dev', type: 'HTTPS', router: 'rtr-01', resolver: 'DoH · Cloudflare', latency: '16 ms', status: 'allowed' },
    { ts: '09:34:29', client: 'printer-north', ip: '10.1.1.62', domain: 'firmware.example.net', type: 'A', router: 'rtr-02', resolver: 'DoT · Quad9', latency: '42 ms', status: 'allowed' },
    { ts: '08:58:03', client: 'warehouse-scanner', ip: '10.1.2.38', domain: 'inventory.example.org', type: 'A', router: 'rtr-02', resolver: 'DoT · Quad9', latency: '29 ms', status: 'allowed' },
    { ts: '08:57:41', client: 'warehouse-ap', ip: '10.1.2.1', domain: 'ntp.example.net', type: 'A', router: 'rtr-02', resolver: 'DoT · Quad9', latency: '33 ms', status: 'allowed' },
    { ts: '08:51:16', client: 'studio-mbp', ip: '10.1.1.24', domain: 'tracker.example.org', type: 'A', router: 'rtr-01', resolver: 'DoH · Cloudflare', latency: '10 ms', status: 'blocked' },
    { ts: '08:42:55', client: 'desk-mini', ip: '10.1.1.31', domain: 'telemetry.example.net', type: 'HTTPS', router: 'rtr-01', resolver: 'DoH · Cloudflare', latency: '19 ms', status: 'allowed' },
    { ts: '08:30:22', client: 'printer-north', ip: '10.1.1.62', domain: 'telemetry.example.net', type: 'A', router: 'rtr-02', resolver: 'DoT · Quad9', latency: '39 ms', status: 'allowed' },
    { ts: '08:14:09', client: 'backup-camera', ip: '10.1.3.26', domain: 'cloud.example.com', type: 'A', router: 'rtr-03', resolver: 'DoH · Cloudflare', latency: '142 ms', status: 'allowed' }
  ];
  const SAMPLE_ALERTS = [
    { id: 'alr-01', severity: 'critical', title: 'Backup 5G is offline', detail: 'Missed 14 check-ins. Last known IP 10.1.3.1.', time: '14 min ago' },
    { id: 'alr-02', severity: 'warning', title: 'High memory use on Studio Gateway', detail: 'RAM held above 82% for 20 minutes.', time: '1 h ago' },
    { id: 'alr-03', severity: 'info', title: 'New backup stored for Warehouse AP', detail: 'Encrypted config snapshot · 1.1 MB · 1d ago.', time: '1 d ago' }
  ];
  const RULES = {
    offline: { icon: 'wifi', title: 'Offline router', desc: 'Alert when a router misses two consecutive check-ins.' },
    app: { icon: 'spark', title: 'App-blocked query', desc: 'Flag blocked domains opened by managed clients.' },
    storage: { icon: 'hard-drive', title: 'Backup storage', desc: 'Notify when backup storage passes 80% of its plan.' },
    backup: { icon: 'archive', title: 'Missed backup', desc: 'Flag a router that has no fresh backup for 3 days.' }
  };

  function currentSub() { return state.sub; }
  function currentPlan() { return PLANS[currentSub().plan]; }
  function trialDaysLeft() {
    if (currentSub().status !== 'trial') return 0;
    return Math.max(0, Math.ceil((currentSub().startedAt + 14 * DAY - Date.now()) / DAY));
  }
  function planEndsAt() { return currentSub().startedAt + 14 * DAY; }
  function isPaused(id) { return !!state.paused[id]; }
  function getRouters() {
    const base = state.baseDeleted ? [] : BASE_ROUTERS;
    return [...base, ...state.customRouters].map((router) => {
      const paused = isPaused(router.id);
      return { ...router, name: state.renames[router.id] || router.name, status: paused ? 'paused' : router.status };
    });
  }
  const findRouter = (id) => getRouters().find((r) => r.id === id);
  function routerByIdAny(id) {
    return getRouters().find((r) => r.id === id) || BASE_ROUTERS.find((r) => r.id === id) || null;
  }
  const onlineCount = () => getRouters().filter((r) => r.status === 'online').length;
  const pausedCount = () => getRouters().filter((r) => r.status === 'paused').length;
  const offlineCount = () => getRouters().filter((r) => r.status === 'offline').length;
  const backupsFor = (routerId) => state.backups.filter((b) => b.routerId === routerId);
  const totalBackupMb = () => state.backups.reduce((sum, b) => sum + (Number(b.sizeMb) || 0), 0);
  function getDnsLogs() {
    if (state.baseDeleted) return [];
    return SAMPLE_DNS;
  }
  function getAlerts() {
    if (state.baseDeleted) return [];
    return SAMPLE_ALERTS;
  }
  function openAlerts() { return getAlerts().filter((a) => !state.alertsResolved[a.id]); }
  function resolvedAlerts() { return getAlerts().filter((a) => state.alertsResolved[a.id]); }
  function channelDescription() {
    const cfg = state.channelConfig;
    if (state.channel === 'email') return cfg.email ? `Email · ${cfg.email}` : 'Email';
    if (state.channel === 'webhook') return cfg.webhook ? `Webhook · ${cfg.webhook.replace(/^https?:\/\//, '').slice(0, 32)}${cfg.webhook.replace(/^https?:\/\//, '').length > 32 ? '…' : ''}` : 'Webhook';
    return 'In-app';
  }
  function accountFirstName() {
    const name = state.account ? state.account.name : 'there';
    return name.split(/\s+/)[0] || 'there';
  }
  function workspaceFor(account) {
    if (!account) return '';
    if (account.email === DEMO.email) return { name: 'Northstar Studio', role: 'Owner · demo workspace' };
    const sub = currentSub();
    const role = sub.status === 'trial' ? 'Owner · 14-day trial' : sub.plan === 'starter' ? 'Owner · Free forever' : `Owner · ${PLANS[sub.plan].name} plan`;
    return { name: `${accountFirstName()}'s workspace`, role };
  }
  function demoId(prefix = 'rtr') {
    let n = 1;
    while (document.getElementById(`${prefix}-${String(n).padStart(2, '0')}`) || getRouters().some((r) => r.id === `${prefix}-${String(n).padStart(2, '0')}`)) n += 1;
    return `${prefix}-${String(n).padStart(2, '0')}`;
  }

  function downloadFile(filename, text, mime = 'application/json') {
    const blob = new Blob([text], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  let toastTimer = 0;
  function toast(message, tone = 'ok') {
    const host = $('#toasts');
    if (!host) return;
    const entry = document.createElement('div');
    entry.className = `toast${tone === 'error' ? ' toast--error' : tone === 'info' ? ' toast--info' : ''}`;
    setHTML(entry, `${icon(tone === 'error' ? 'alert' : tone === 'info' ? 'info' : 'check-circle')}<span>${esc(message)}</span>`);
    host.replaceChildren(entry);
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      entry.classList.add('is-leaving');
      window.setTimeout(() => entry.remove(), 180);
    }, 3600);
  }

  /* ---------------- Modal ---------------- */
  function openModal(html, { bare = false } = {}) {
    if (modal.open) modal.close();
    setHTML(modalContent, bare ? html : `<div class="modal-inner">${html}</div>`);
    modal.showModal();
    const initial = $('[autofocus]', modalContent) || $('input:not([type="hidden"]), select, textarea, button', modalContent);
    if (initial) window.setTimeout(() => initial.focus(), 30);
  }
  function closeModal() { if (modal.open) modal.close(); }
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    modal.addEventListener('cancel', () => { modalContent.replaceChildren(); });
  }

  /* ---------------- Shared visual pieces ---------------- */
  function shotFrame(src, alt, { url = 'easywrt.cloud/app/overview', loading = 'lazy', caption = '' } = {}) {
    return `<figure class="shot-frame shot-frame--dark">
      <div class="shot-chrome" aria-hidden="true">
        <span class="shot-dots"><span></span><span></span><span></span></span>
        <span class="shot-url">${icon('check-circle')}${esc(url)}</span>
      </div>
      <img src="${esc(src)}" alt="${esc(alt)}" width="2160" height="1350" loading="${esc(loading)}" decoding="async">
      ${caption ? `<figcaption class="shot-caption">${icon('info')}<span>${esc(caption)}</span></figcaption>` : ''}
    </figure>`;
  }

  function plotChart({ data, labels, light = false, color = '#2f7dff', fill = '#2f7dff', ariaLabel, height = 240 }) {
    const max = Math.max(1, ...data) * 1.15;
    const topPad = 0.04;
    const W = 1000, H = height;
    const points = data.map((v, i) => {
      const x = (i / Math.max(1, data.length - 1)) * W;
      const y = (H - topPad * H) - (v / max) * (H - topPad * H);
      return [x, y];
    });
    const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L${W} ${H} L0 ${H} Z`;
    const gridYs = [0.02, 0.27, 0.52, 0.77, 1.0].map((f) => (f * H).toFixed(1));
    const ticks = gridYs.map((_, i) => {
      const val = Math.round((max * (1 - i / 4)) / 4) * 4;
      return `<span>${val}</span>`;
    }).join('');
    const dots = points.map(([x, y]) => `<span class="plot-dot" style="left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%;background:${color}"></span>`).join('');
    const gradId = `plot-${Math.random().toString(36).slice(2, 8)}`;
    const xLabels = labels.map((l) => `<span>${esc(l)}</span>`).join('');
    const gridLines = gridYs.map((y) => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('');
    return `<div class="plot ${light ? 'plot--light' : ''}" role="img" aria-label="${esc(ariaLabel)}">
      <div class="plot-y" aria-hidden="true">${ticks}</div>
      <div class="plot-area">
        <svg class="plot-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" focusable="false" aria-hidden="true">
          <defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${fill}" stop-opacity="0.26"/><stop offset="100%" stop-color="${fill}" stop-opacity="0"/></linearGradient></defs>
          <g class="plot-grid">${gridLines}</g>
          <path d="${area}" fill="url(#${gradId})"/>
          <path d="${line}" fill="none" stroke="${color}" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>
        </svg>
        ${dots}
      </div>
      <div class="plot-x" aria-hidden="true">${xLabels}</div>
    </div>`;
  }

  function consoleChart() {
    return plotChart({
      data: [8, 11, 9, 15, 13, 18, 14, 22, 17, 25, 20, 16],
      labels: ['02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22', '00'],
      ariaLabel: 'Sample outbound traffic line chart over 24 hours',
      color: '#71b5ff', fill: '#2f7dff', height: 186
    });
  }

  /* ---------------- Public pages ---------------- */
  function publicHeader(active = '') {
    const nav = [
      ['/', 'Platform', 'home'],
      ['/pricing', 'Pricing', 'pricing'],
      ['/self-host', 'Self-host', 'self-host'],
      ['/security', 'Security', 'security'],
      ['/faq', 'FAQ', 'faq']
    ];
    const links = nav.map(([path, label, key]) => `<a href="#${path}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`).join('');
    const actions = state.account
      ? `<a class="btn btn-ghost btn-sm" href="#/app/overview">Open console ${icon('arrow-right')}</a>`
      : `<a class="nav-text" href="#/login">Sign in</a><a class="btn btn-primary btn-sm" href="#/signup">Start free trial ${icon('arrow-right')}</a>`;
    return `<header class="site-head">
      <div class="container head-inner">
        ${brand('#/')}
        <button type="button" class="nav-toggle" id="nav-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="site-nav">${icon('menu')}</button>
        <div class="site-nav" id="site-nav">
          <nav class="site-links" aria-label="Primary">${links}</nav>
          <div class="site-actions">${actions}</div>
        </div>
      </div>
    </header>`;
  }

  function siteFooter() {
    return `<footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-about">
            ${brand('/')}
            <p>A calm cloud console for EasyWRT routers: fleet health, DNS history, and encrypted backups in one place.</p>
          </div>
          <div class="footer-col">
            <h3>Product</h3>
            <ul>
              <li><a href="#/">Platform</a></li>
              <li><a href="#/pricing">Pricing</a></li>
              <li><a href="#/self-host">Self-host</a></li>
              <li><a href="#/faq">FAQ</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h3>Console</h3>
            <ul>
              <li><a href="#/login">Sign in</a></li>
              <li><a href="#/signup">Create account</a></li>
              <li><a href="#/app/overview">Dashboard</a></li>
              <li><a href="#/app/billing">Billing</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h3>Trust</h3>
            <ul>
              <li><a href="#/security">Security</a></li>
              <li><a href="#/terms">Terms</a></li>
              <li><a href="#/pair">Pair a router</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span class="footer-note">${icon('terminal')} Self-hostable · one Node process + SQLite</span>
          <span>Front-end demo · sample console data · no live cloud connection</span>
        </div>
      </div>
    </footer>`;
  }

  function publicShell(active, content, extra = '') {
    document.body.className = '';
    setHTML(root, `<a class="skip-link" href="#main" data-action="scroll-section" data-target="main">Skip to content</a>${publicHeader(active)}<main id="main" tabindex="-1">${content}</main>${siteFooter()}${extra}`);
  }

  function homePlanCta(planId) {
    if (state.account) {
      return `<button type="button" class="btn ${planId === 'plus' ? 'btn-primary' : 'btn-outline-dark'}" data-action="open-checkout" data-plan="${planId}" data-term="monthly">${planId === 'starter' ? 'Switch to Starter' : 'Choose ' + esc(PLANS[planId].name)}</button>`;
    }
    if (planId === 'starter') return `<a class="btn btn-outline-dark" href="#/signup?plan=starter">Create free account</a>`;
    return `<a class="btn ${planId === 'plus' ? 'btn-primary' : 'btn-outline-dark'}" href="#/signup?plan=${planId}">Start 14-day trial</a>`;
  }

  function publicPlanCard(planId, { dark = false, featured = false } = {}) {
    const p = PLANS[planId];
    return `<article class="plan-card${dark ? ' plan-card--dark' : ''}${featured ? ' is-featured' : ''}">
      <div class="plan-head"><span class="plan-name">${esc(p.name)}</span>${featured ? '<span class="plan-badge">Most popular</span>' : ''}</div>
      <div class="plan-price-row"><span class="plan-price">${formatMoney(priceOf(planId, 'USD', 'monthly'), 'USD')}</span><span class="plan-cadence">${cadenceOf(planId, 'monthly')}</span></div>
      <p class="plan-note">${esc(p.note)}</p>
      <ul class="plan-features">${p.features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>
      ${homePlanCta(planId)}
    </article>`;
  }

  const FAQS = [
    {
      q: 'What is EasyWRT Cloud?',
      a: [
        'It is a cloud console for routers running EasyWRT. It brings router health, DNS history, alerting, and encrypted config backups into one browser view, so you do not have to open seven LuCI tabs to answer "what is my network doing?"',
        'This site is an interactive front-end demo: the console shows labelled sample data and does not connect to a live cloud service.'
      ]
    },
    {
      q: 'How does a router pair with the cloud?',
      a: [
        'Pairing takes three steps. Name the router and its model, enter the one-time code from the console (or use the demo code), confirm the router details, and the cloud records its first check-in.',
        'In a real deployment the router dials out to EasyWRT Cloud once a minute. There is no port forwarding and nothing new to expose on your LAN.'
      ]
    },
    {
      q: 'Does my router traffic flow through EasyWRT Cloud?',
      a: [
        'No. The router still handles LAN and outbound traffic directly. In the reference architecture it checks in once a minute, uploads DNS snapshots, and sends encrypted backups. EasyWRT Cloud stores and summarises that data; it does not sit in the traffic path.'
      ]
    },
    {
      q: 'What happens after the 14-day trial?',
      a: [
        'Pick a plan before the trial ends. Starter is free forever and covers 1 router, 1 encrypted backup, and 7 days of DNS history. EasyWRT Plus raises that to 5 routers, 30 backups, and 365 days of history. Pro covers 25 routers, 90 backups, and 3 years of history.',
        'This demo never charges a card. Checkout, plan changes, and invoices are simulated so you can see the whole flow.'
      ]
    },
    {
      q: 'What is stored in an encrypted backup?',
      a: [
        'A backup is a snapshot of the router configuration, encrypted before it leaves the router and stored as an encrypted file in cloud storage. You can trigger one from the console or from the router detail page, then restore it when a router needs to be rebuilt.',
        'In this demo, "Download" gives you a readable manifest describing the sample backup, not a router-ready encrypted archive.'
      ]
    },
    {
      q: 'Can I run EasyWRT Cloud myself?',
      a: [
        'Yes. The reference self-host setup runs as one Node process with a SQLite database on disk: no npm dependencies and no build step. Put it behind HTTPS with Caddy, and add Resend, Dodo, and r2 only if you want managed email, payments, and nightly off-site backups.',
        'The full walkthrough, including environment variables and the 30-day r2 backup window, is on the self-host page.'
      ]
    }
  ];

  function faqList() {
    return `<div class="faq-list">${FAQS.map((item, i) => `<details class="faq-item"${i === 0 ? ' open' : ''}>
      <summary><span>${esc(item.q)}</span><span class="faq-plus" aria-hidden="true">${icon('plus')}</span></summary>
      <div class="faq-answer">${item.a.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    </details>`).join('')}</div>`;
  }

  const TOUR = [
    {
      key: 'overview', label: 'Overview', small: 'Fleet health at a glance', shot: 'dashboard.png',
      url: 'easywrt.cloud/app/overview',
      alt: 'Real capture of the EasyWRT Cloud dashboard at 10.1.1.1, showing fleet telemetry and router health.',
      title: 'The first screen answers "is everything okay?"',
      copy: 'Online routers, WAN latency, backup status, and recent alerts sit above the fold. When a number moves, you can drill in without decoding a wall of graphs.',
      badge: 'Real capture · dashboard'
    },
    {
      key: 'routers', label: 'Routers', small: 'Topology and check-ins', shot: 'topology.png',
      url: 'easywrt.cloud/app/routers',
      alt: 'Real capture of the EasyWRT router topology page at 10.1.1.1, mapping the routers on the network.',
      title: 'See the shape of the network before you touch it.',
      copy: 'Topology shows how the gateways, access points, and downstream hops fit together. Each node carries its status and links straight into the router detail view.',
      badge: 'Real capture · topology'
    },
    {
      key: 'clients', label: 'Clients', small: 'Who is on which router', shot: 'clients.png',
      url: 'easywrt.cloud/app/clients',
      alt: 'Real capture of the EasyWRT clients page at 10.1.1.1, listing connected devices.',
      title: 'Every connected device, already tied to a router.',
      copy: 'Client names, addresses, and link details come from the router\'s lease table. Filter down to one host, then jump to its DNS questions or ask a router for a fresh check-in.',
      badge: 'Real capture · clients'
    },
    {
      key: 'wifi', label: 'Wireless', small: 'Radios, SSIDs, and channels', shot: 'wifi.png',
      url: 'easywrt.cloud/app/wireless',
      alt: 'Real capture of the EasyWRT wireless configuration page at 10.1.1.1.',
      title: 'Wireless settings you can read from the sofa.',
      copy: 'See the radios, SSIDs, and channels in one view. Change a setting on the router itself and the next check-in brings the cloud console up to date.',
      badge: 'Real capture · wireless'
    },
    {
      key: 'protection', label: 'Protection', small: 'Filtering and parental controls', shot: 'protection.png',
      url: 'easywrt.cloud/app/protection',
      alt: 'Real capture of the EasyWRT protection page at 10.1.1.1, showing filtering and network protection settings.',
      title: 'Filtering belongs with the network, not with each device.',
      copy: 'Protection controls are enforced on the router, so every device on the LAN follows the same rules. The cloud console keeps a record of what is blocked and who asked for it.',
      badge: 'Real capture · protection'
    }
  ];

  function renderHome() {
    const tour = TOUR[Math.max(0, Math.min(TOUR.length - 1, state.tourIndex ?? 0))];
    const facts = [
      { value: '168', label: 'DNS queries logged today in the captured dashboard' },
      { value: '60<span class="unit">s</span>', label: 'Router check-in cadence in the reference design' },
      { value: '14<span class="unit">days</span>', label: 'Full trial access from the billing model' },
      { value: '1', label: 'Self-hosted Node process with SQLite on disk' }
    ];
    const layers = [
      ['01', 'Cloud console', 'Fleet health, outbound traffic, DNS history, encrypted backups, and alerts — viewable from a browser without opening seven LuCI tabs.'],
      ['02', 'Routers', 'OpenWRT boxes running EasyWRT. They check in once a minute, push DNS snapshots, and upload encrypted config backups.'],
      ['03', 'Owner controls', 'Pair a router with a one-time code, trigger a speed test, pause reporting, or remove cloud data without touching the router.']
    ];
    const flowNodes = [
      { icon: 'users', title: 'Managed client', sub: 'Laptop, phone, or camera', tag: 'LAN' },
      { icon: 'router', title: 'EasyWRT router', sub: 'Resolves and filters on the box', tag: 'CHECK-IN 60 S' },
      { icon: 'shield', title: 'Upstream resolver', sub: 'DoH or DoT endpoint', tag: 'RECURSION' },
      { icon: 'cloud', title: 'EasyWRT Cloud', sub: 'Stores snapshots, summaries, and alerts', tag: 'CLOUD' }
    ];
    const content = `
      <section class="hero" aria-labelledby="hero-title">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-copy">
              <div class="hero-badge"><span class="pulse-dot" aria-hidden="true"></span><b>Open source</b><span>Cloud console for EasyWRT</span></div>
              <h1 id="hero-title">Every router.<br><span class="grad">One calm console.</span></h1>
              <p class="hero-lead">EasyWRT Cloud brings your routers, DNS history, and encrypted backups into one place. Check in from anywhere, spot a flat WAN line early, and recover a config without hunting through LuCI.</p>
              <div class="hero-actions">
                <button type="button" class="btn btn-primary" data-action="demo-signin">Open demo console ${icon('arrow-right')}</button>
                <a class="btn btn-ghost" href="#/signup">Create free account</a>
              </div>
              <ul class="hero-proof" aria-label="Product properties">
                <li>${icon('check')} Self-hosted in one Node process</li>
                <li>${icon('check')} SQLite database, no Redis</li>
                <li>${icon('check')} Encrypted off-site backups</li>
              </ul>
            </div>
            <div class="hero-visual">
              ${shotFrame('assets/router/dashboard.png', 'Real capture of the EasyWRT Cloud dashboard at 10.1.1.1, showing fleet telemetry and router health.', { url: 'easywrt.cloud/app/overview', loading: 'eager', caption: 'Real EasyWRT Cloud UI · captured from the router at 10.1.1.1' })}
              <div class="hero-rail">
                <div class="rail-card"><span class="rail-label">${icon('router')} Routers</span><span class="rail-value">3</span></div>
                <div class="rail-card"><span class="rail-label">${icon('clock')} Check-in</span><span class="rail-value">60 s</span></div>
                <div class="rail-card"><span class="rail-label">${icon('database')} DNS history</span><span class="rail-value">365 <small>days</small></span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="fact-band" aria-label="Product facts">
        <div class="container">
          <div class="fact-grid">
            ${facts.map((f) => `<div class="fact"><span class="fact-value">${f.value}</span><span class="fact-label">${esc(f.label)}</span></div>`).join('')}
          </div>
        </div>
      </section>

      <section class="section" id="platform" aria-labelledby="layers-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">The model</p>
            <h2 id="layers-title">Three surfaces. One place to look.</h2>
            <p class="lead">Your router does not need another dashboard to babysit. EasyWRT Cloud splits the work into three quiet layers, each with one clear job.</p>
          </div>
          <div class="layer-grid">
            <ol class="layers-list">
              ${layers.map(([num, title, body]) => `<li class="layer"><span class="layer-num">${num}</span><div><h3>${esc(title)}</h3><p>${esc(body)}</p></div></li>`).join('')}
            </ol>
            <div class="console-shell">
              <div class="console-head"><strong>Fleet telemetry · live view</strong><span class="demo-tag"><i></i> Sample data</span></div>
              <div class="console-chart">
                <div class="console-chart-top"><span class="label">Outbound traffic · last 24 hours</span><span class="value">168 <small>queries today</small></span></div>
                ${consoleChart()}
              </div>
              <div class="console-foot">
                <div class="console-stat"><strong>2 / 3</strong><span>routers online</span></div>
                <div class="console-stat"><strong>8 ms</strong><span>WAN latency</span></div>
                <div class="console-stat"><strong>3</strong><span>backups stored</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--alt" id="tour" aria-labelledby="tour-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Product tour · real captures</p>
            <h2 id="tour-title">The screens you will actually use.</h2>
            <p class="lead">Five real views captured from the EasyWRT Cloud UI at <span class="mono">10.1.1.1</span>. Pick a surface to see what it is for.</p>
          </div>
          <div class="tour-layout">
            <div class="tour-tabs" role="tablist" aria-label="Product views">
              ${TOUR.map((t, i) => `<button type="button" class="tour-tab" role="tab" id="tour-tab-${esc(t.key)}" aria-controls="tour-panel" aria-selected="${i === state.tourIndex}" tabindex="${i === state.tourIndex ? '0' : '-1'}" data-action="tour-tab" data-index="${i}">
                <span class="tab-num">${String(i + 1).padStart(2, '0')}</span>
                <span><strong>${esc(t.label)}</strong><small>${esc(t.small)}</small></span>
              </button>`).join('')}
            </div>
            <div class="tour-panel" id="tour-panel" role="tabpanel" aria-labelledby="tour-tab-${esc(tour.key)}">
              ${shotFrame('assets/router/' + tour.shot, tour.alt, { url: tour.url, caption: 'Real capture · ' + tour.badge.replace('Real capture · ', '') })}
              <div class="tour-copy">
                <div><h3>${esc(tour.title)}</h3><p>${esc(tour.copy)}</p></div>
                <span class="badge-real">${icon('check-circle')} ${esc(tour.badge)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section outbound" id="outbound" aria-labelledby="outbound-title">
        <div class="container">
          <div class="outbound-grid">
            <div>
              <p class="eyebrow">Outbound visibility</p>
              <h2 id="outbound-title">Follow a request out. End to end.</h2>
              <p class="outbound-lead">See which client opened a domain, which router forwarded it, which upstream resolver answered, and how long it took. DNS history stays searchable for the lifetime of your plan.</p>
              <ul class="check-list">
                <li>${icon('check')} Per-device DNS history with domain, record type, resolver, and latency</li>
                <li>${icon('check')} Domain allow and block rules enforced on the router</li>
                <li>${icon('check')} Encrypted DNS transport over DoH or DoT</li>
                <li>${icon('check')} Offline, app-block, storage, and missed-backup alerts</li>
              </ul>
              <div class="section-actions">
                <button type="button" class="btn btn-primary" data-action="demo-open" data-path="/app/logs/dns">Open DNS history demo ${icon('arrow-right')}</button>
                <a class="text-link text-link-light" href="#/pricing">See what each plan keeps ${icon('arrow-right')}</a>
              </div>
            </div>
            <div class="flow-card">
              <div class="flow-card-head"><strong>One request, four hops</strong><span class="pill"><i class="pulse-dot" aria-hidden="true"></i> Sample topology</span></div>
              <div class="flow-stack">
                ${flowNodes.map((n, i) => `${i > 0 ? `<div class="flow-connector"><span class="flow-line"></span><span>${i === 1 ? 'Encrypted DNS query' : i === 2 ? 'Encrypted check-in' : 'DNS snapshot + hourly aggregate'}</span></div>` : ''}<div class="flow-node${i === 3 ? ' flow-node--cloud' : ''}"><span class="flow-icon">${icon(n.icon)}</span><span class="flow-node-text"><strong>${esc(n.title)}</strong><span>${esc(n.sub)}</span></span><span class="flow-tag">${esc(n.tag)}</span></div>`).join('')}
              </div>
              <div class="pill-row">
                <span class="pill">${icon('lock')} DNS-over-HTTPS</span>
                <span class="pill">${icon('lock')} DNS-over-TLS</span>
                <span class="pill">${icon('shield')} WireGuard</span>
                <span class="pill">${icon('bell')} Offline alerts</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--alt" id="pricing" aria-labelledby="pricing-title">
        <div class="container">
          <div class="section-head center">
            <p class="eyebrow">Pricing</p>
            <h2 id="pricing-title">Start with one router. Grow when you need to.</h2>
            <p class="lead">14 days free, then a flat price per month. No per-query metering and no surprise overage.</p>
          </div>
          <div class="plan-grid">
            ${PLAN_IDS.map((id) => publicPlanCard(id, { dark: true, featured: id === 'plus' })).join('')}
          </div>
          <p class="pricing-note">${icon('info')} Prices shown in USD, billed monthly. Demo pricing and checkout — no card is charged. <a class="text-link text-link-light" href="#/pricing">Compare every limit ${icon('arrow-right')}</a></p>
        </div>
      </section>

      <section class="section" id="faq" aria-labelledby="faq-title">
        <div class="container">
          <div class="faq-layout">
            <div class="faq-intro">
              <p class="eyebrow">Questions</p>
              <h2 id="faq-title">The short answers, before you pair anything.</h2>
              <p>Anything still unclear? The <a class="text-link text-link-light" href="#/faq">full FAQ</a> covers plans, backups, and self-hosting.</p>
            </div>
            ${faqList()}
          </div>
        </div>
      </section>

      <section class="section section--tight" aria-labelledby="cta-title">
        <div class="container">
          <div class="cta-band">
            <div class="cta-inner">
              <div>
                <h2 id="cta-title">Give every router a check-in you can see.</h2>
                <p>Start the 14-day trial, pair a router in three steps, and keep the first encrypted backup on us.</p>
              </div>
              <div class="cta-actions">
                <button type="button" class="btn btn-light" data-action="demo-signin">Open demo console</button>
                <a class="btn btn-ghost" href="#/signup">Start free trial ${icon('arrow-right')}</a>
              </div>
            </div>
          </div>
        </div>
      </section>`;
    publicShell('home', content);
  }

  function renderPricing() {
    const cur = state.prefs.currency === 'INR' ? 'INR' : 'USD';
    const term = state.prefs.pricingTerm;
    const rows = [
      ['Routers', (id) => `${PLANS[id].limits.routers}`],
      ['Encrypted backups', (id) => `${PLANS[id].limits.backups}`],
      ['DNS history window', (id) => PLANS[id].limits.historyDays >= 365 ? `${Math.round(PLANS[id].limits.historyDays / 365)} year${PLANS[id].limits.historyDays >= 730 ? 's' : ''}` : `${PLANS[id].limits.historyDays} days`],
      ['Offline router alerts', () => 'yes'],
      ['App-blocked query alerts', (id) => id === 'starter' ? 'no' : 'yes'],
      ['Backup storage alerts', (id) => id === 'pro' ? 'yes' : 'no'],
      ['Self-hostable source', () => 'yes'],
      ['Alert delivery channels', (id) => id === 'pro' ? 'In-app + email + webhook' : id === 'plus' ? 'In-app + email' : 'In-app']
    ];
    const content = `
      <section class="page-hero center" aria-labelledby="pricing-h1">
        <div class="container">
          <p class="eyebrow">Pricing</p>
          <h1 id="pricing-h1">A calm price for a <span class="grad">calm network.</span></h1>
          <p class="lead">Start with 14 days of full access. Then choose the smallest plan that covers your routers, backups, and how far back you want to search DNS history.</p>
        </div>
      </section>
      <section class="section" aria-labelledby="plans-h2">
        <div class="container">
          <h2 class="sr-only" id="plans-h2">Plans</h2>
          <div class="pricing-controls">
            <div class="control-group">
              <span class="control-label">Billing</span>
              <div class="segmented" role="group" aria-label="Billing period">
                <button type="button" class="seg-btn ${term === 'monthly' ? 'is-active' : ''}" data-action="pref-set" data-key="pricingTerm" data-value="monthly" aria-pressed="${term === 'monthly'}">Monthly</button>
                <button type="button" class="seg-btn ${term === 'yearly' ? 'is-active' : ''}" data-action="pref-set" data-key="pricingTerm" data-value="yearly" aria-pressed="${term === 'yearly'}">Yearly · 2 months free</button>
              </div>
            </div>
            <div class="control-group">
              <span class="control-label">Currency</span>
              <div class="segmented" role="group" aria-label="Currency">
                <button type="button" class="seg-btn ${cur === 'USD' ? 'is-active' : ''}" data-action="pref-set" data-key="currency" data-value="USD" aria-pressed="${cur === 'USD'}">USD $</button>
                <button type="button" class="seg-btn ${cur === 'INR' ? 'is-active' : ''}" data-action="pref-set" data-key="currency" data-value="INR" aria-pressed="${cur === 'INR'}">INR ₹</button>
              </div>
            </div>
          </div>
          <div class="plan-grid">
            ${PLAN_IDS.map((id) => {
              const p = PLANS[id];
              const current = state.account && currentSub().plan === id;
              const cta = current
                ? '<button type="button" class="btn btn-outline-dark" disabled>Current plan</button>'
                : state.account
                  ? `<button type="button" class="btn ${id === 'plus' ? 'btn-primary' : 'btn-outline-dark'}" data-action="open-checkout" data-plan="${id}" data-term="${term}">${id === 'starter' ? 'Switch to Starter' : (currentSub().plan === 'pro' && id === 'plus' ? 'Switch to Plus' : 'Choose ' + esc(p.name))}</button>`
                  : id === 'starter'
                    ? '<a class="btn btn-outline-dark" href="#/signup?plan=starter">Create free account</a>'
                    : `<a class="btn ${id === 'plus' ? 'btn-primary' : 'btn-outline-dark'}" href="#/signup?plan=${id}">Start 14-day trial</a>`;
              return `<article class="plan-card plan-card--dark${id === 'plus' ? ' is-featured' : ''}${current ? ' is-current' : ''}">
                <div class="plan-head"><span class="plan-name">${esc(p.name)}</span>${current ? '<span class="plan-badge">Current</span>' : id === 'plus' ? '<span class="plan-badge">Most popular</span>' : ''}</div>
                <div class="plan-price-row"><span class="plan-price">${formatMoney(priceOf(id, cur, term), cur)}</span><span class="plan-cadence">${cadenceOf(id, term)}</span></div>
                <p class="plan-note">${esc(p.note)}</p>
                <ul class="plan-features">${p.features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>
                ${cta}
              </article>`;
            }).join('')}
          </div>
          <p class="pricing-note">${icon('info')} Tax is not calculated in this demo. Yearly plans bill ten months for twelve. No per-query fees, ever.</p>
        </div>
      </section>
      <section class="section section--alt" aria-labelledby="compare-title">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">Compare</p>
            <h2 id="compare-title">Every limit, side by side.</h2>
            <p class="lead">No asterisks hiding a retention window. This is the whole difference between the three plans.</p>
          </div>
          <div class="compare-wrap">
            <table class="compare-table">
              <thead><tr><th scope="col">What you get</th>${PLAN_IDS.map((id) => `<th scope="col" class="${id === 'plus' ? 'col-featured' : ''}">${esc(PLANS[id].name)}</th>`).join('')}</tr></thead>
              <tbody>
                ${rows.map(([label, fn]) => `<tr><th scope="row">${esc(label)}</th>${PLAN_IDS.map((id) => {
                  const v = fn(id);
                  const isText = !['yes', 'no'].includes(v);
                  return `<td class="${id === 'plus' ? 'col-featured' : ''}">${v === 'yes' ? `<span class="yes" aria-label="Included">${icon('check')}</span>` : v === 'no' ? '<span class="no" aria-label="Not included">—</span>' : `<span class="${isText ? 'compare-value' : ''}">${esc(v)}</span>`}</td>`;
                }).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
          <p class="compare-foot">${icon('info')} All plans include pairing codes, 60-second check-ins, DNS snapshots, and the comfort of no per-query billing.</p>
        </div>
      </section>
      <section class="section section--tight">
        <div class="container">
          <div class="cta-band">
            <div class="cta-inner">
              <div><h2>Try the whole console for 14 days.</h2><p>No card required. Pairing, DNS history, backups, and alerts are all unlocked during the trial.</p></div>
              <div class="cta-actions">
                <a class="btn btn-light" href="#/signup">Start free trial</a>
                <button type="button" class="btn btn-ghost" data-action="demo-signin">Open demo console</button>
              </div>
            </div>
          </div>
        </div>
      </section>`;
    publicShell('pricing', content);
  }

  function renderSelfHost() {
    const content = `
      <section class="page-hero" aria-labelledby="selfhost-h1">
        <div class="container">
          <p class="eyebrow">Self-host / Node + SQLite</p>
          <h1 id="selfhost-h1">Your cloud. <span class="grad">One process.</span> Your data.</h1>
          <p class="lead">Run EasyWRT Cloud on a small VPS or an always-free instance. No npm dependencies, no build step, no queue to babysit — just Node 22.13+, a SQLite file, and HTTPS.</p>
        </div>
      </section>
      <section class="section" aria-labelledby="setup-title">
        <div class="container">
          <div class="selfhost-grid">
            <div>
              <p class="eyebrow">Setup</p>
              <h2 id="setup-title" class="section-h2-like" style="margin-top:14px;color:#fff;font-size:clamp(2.05rem,4.2vw,3.3rem);line-height:1.04;letter-spacing:-0.048em;font-weight:650">From clone to first check-in.</h2>
              <p class="outbound-lead">The reference deployment lives on an Oracle Cloud Always Free VM in Ashburn, running Ubuntu 24.04. Adapt the same five steps to any Linux box you control.</p>
              <ol class="selfhost-steps">
                <li class="sh-step"><div><h3>Install the runtime</h3><p>You need <strong>Node 22.13 or newer</strong> and a place for the SQLite file. No npm install, no build step, and no external database are required.</p></div></li>
                <li class="sh-step"><div><h3>Clone the repository</h3><p>Point <code>BASE_URL</code> at the address your routers will dial. Keep the folder small: the server, static assets, and <code>public/</code> are the whole app.</p></div></li>
                <li class="sh-step"><div><h3>Start the process</h3><p>Run the command on the right. The first boot creates the <code>./data</code> directory and starts serving on port 3000. Keep it alive with your favourite process supervisor.</p></div></li>
                <li class="sh-step"><div><h3>Put it behind HTTPS</h3><p>Routers refuse plain HTTP check-ins in a real deployment. Put <strong>Caddy</strong> in front for automatic certificates, and set <code>BASE_URL</code> to your public HTTPS origin.</p></div></li>
                <li class="sh-step"><div><h3>Add only the services you want</h3><p><strong>Resend</strong> for transactional email, <strong>Dodo</strong> for payments, and <strong>r2</strong> for nightly off-site backups. The reference backup job keeps 30 days of copies.</p></div></li>
              </ol>
              <div class="selfhost-note"><strong>What stays local:</strong> the account database, router records, DNS snapshots, and backup metadata all live in the SQLite file on your box. EasyWRT Cloud does not proxy your LAN traffic.</div>
            </div>
            <div>
              <div class="code-window">
                <div class="code-head"><div class="shot-dots" aria-hidden="true"><span></span><span></span><span></span></div><span class="code-title mono">quickstart.sh</span><button type="button" class="icon-button" data-action="copy-code" data-target="host-code" aria-label="Copy self-host commands" title="Copy commands">${icon('copy')}</button></div>
                <pre tabindex="0" aria-label="Self-host quickstart commands"><code id="host-code"><span class="tok-comment"># 1. Check the runtime (Node 22.13+)</span>
node --version

<span class="tok-comment"># 2. Clone your copy and enter it</span>
git clone &lt;your-repo-url&gt; easywrt-cloud
cd easywrt-cloud

<span class="tok-comment"># 3. Start the single process</span>
DATA_DIR=./data \
PORT=3000 \
BASE_URL=http://localhost:3000 \
node server.mjs

<span class="tok-comment"># 4. Open the console locally</span>
<span class="tok-key">http</span>://localhost:3000</code></pre>
                <div class="code-foot"><span>${icon('check-circle')} No npm install</span><span>${icon('check-circle')} No build step</span><span>${icon('check-circle')} SQLite in ./data</span></div>
              </div>
              <div class="req-chips" aria-label="Requirements">
                <span class="req-chip">${icon('check')} Node 22.13+</span>
                <span class="req-chip">${icon('check')} Ubuntu 24.04</span>
                <span class="req-chip">${icon('check')} Caddy HTTPS</span>
                <span class="req-chip">${icon('check')} SQLite on disk</span>
              </div>
              <div class="feature-trio">
                <article class="mini-feature">${icon('terminal')}<h3>One Node process</h3><p>API, server-rendered pages, and background jobs share a single runtime.</p></article>
                <article class="mini-feature">${icon('database')}<h3>SQLite on disk</h3><p>Backups are a file copy. No Redis, no Postgres, no migration service.</p></article>
                <article class="mini-feature">${icon('shield')}<h3>Caddy-ready</h3><p>Automatic TLS in front, so routers can dial an HTTPS base URL.</p></article>
              </div>
              <div class="selfhost-note" style="margin-top:14px">${icon('info')} The hosted trial below is a demo. For production, replace <code>&lt;your-repo-url&gt;</code> with your own fork or deployable copy.</div>
            </div>
          </div>
        </div>
      </section>
      <section class="section section--tight">
        <div class="container">
          <div class="cta-band">
            <div class="cta-inner">
              <div><h2>Prefer someone else to keep the lights on?</h2><p>Use the hosted console. Start with 14 days on EasyWRT Plus, then stay on Plus or move down to Starter.</p></div>
              <div class="cta-actions"><a class="btn btn-light" href="#/signup">Start hosted trial</a><a class="btn btn-ghost" href="#/terms">Read the demo terms</a></div>
            </div>
          </div>
        </div>
      </section>`;
    publicShell('self-host', content);
  }

  function renderSecurity() {
    const content = `
      <section class="page-hero" aria-labelledby="security-h1">
        <div class="container">
          <p class="eyebrow">Security / privacy</p>
          <h1 id="security-h1">Your network data <span class="grad">stays yours.</span></h1>
          <p class="lead">EasyWRT Cloud is built to watch your network, not to become another party in the middle of it. Encryption covers the trip out, and leaving with your data takes one button.</p>
        </div>
      </section>
      <section class="section" aria-labelledby="trust-title">
        <div class="container">
          <div class="security-grid">
            <div class="security-copy">
              <p class="eyebrow">How it is built</p>
              <h2 id="trust-title">Encrypted on the way out. Simple to leave with.</h2>
              <p class="lead">The router is the enforcement point. The cloud is the record keeper. That split keeps the security model small enough to explain in plain English.</p>
              <div class="trust-grid">
                <article class="trust-card"><span class="trust-icon">${icon('lock')}</span><h3>TLS in transit</h3><p>Check-ins and DNS snapshots travel over HTTPS. Encrypted backups are uploaded as encrypted files.</p></article>
                <article class="trust-card"><span class="trust-icon">${icon('hard-drive')}</span><h3>Your retention window</h3><p>The reference backup job keeps 30 days on r2. DNS history follows your plan, from 7 days on Starter up to 3 years on Pro.</p></article>
                <article class="trust-card"><span class="trust-icon">${icon('trash')}</span><h3>Yours to remove</h3><p>Export router and DNS data as JSON, or delete cloud-side workspace data. The router keeps running either way.</p></article>
              </div>
            </div>
            <div class="security-card">
              ${shotFrame('assets/router/protection.png', 'Real capture of the EasyWRT protection page at 10.1.1.1 showing filtering and protection settings.', { url: 'easywrt.cloud/app/protection', caption: 'Real capture · Protection settings on an EasyWRT router' })}
              <p class="security-note">${icon('info')}<span>Filtering and parental controls are configured on the router — every LAN device follows the same rules. This screenshot is a real capture of that screen.</span></p>
            </div>
          </div>
        </div>
      </section>
      <section class="section section--alt" aria-labelledby="data-title">
        <div class="container">
          <div class="selfhost-grid">
            <div>
              <p class="eyebrow">Data map</p>
              <h2 id="data-title" style="margin-top:14px;color:#fff;font-size:clamp(2.05rem,4.2vw,3.3rem);line-height:1.04;letter-spacing:-0.048em;font-weight:650">What EasyWRT Cloud stores.</h2>
              <p class="outbound-lead">A short list, so you know exactly what you are trusting a server with. No browsing history behind your own DNS activity, and no traffic payloads.</p>
              <ul class="check-list">
                <li>${icon('check')} Account details: name, email, plan, and trial dates</li>
                <li>${icon('check')} Router state: model, firmware, health, WAN latency, and last check-in</li>
                <li>${icon('check')} DNS answers and decisions made on the router</li>
                <li>${icon('check')} Encrypted config snapshots, listed with size and upload time</li>
              </ul>
              <div class="selfhost-note">${icon('info')} This page describes the product's intended data model. The console in this build uses labelled sample data and never contacts a router or cloud backend.</div>
            </div>
            <div class="data-card">
              <h3>Stored in the console</h3>
              <table class="data-table">
                <thead><tr><th scope="col">Record</th><th scope="col">What it holds</th><th scope="col">Yours to</th></tr></thead>
                <tbody>
                  <tr><td>Account</td><td>Name, email, plan, and subscription state.</td><td>Edit or delete</td></tr>
                  <tr><td>Router</td><td>Name, hardware model, IP, firmware, health, check-in time.</td><td>Rename or remove</td></tr>
                  <tr><td>DNS history</td><td>Time, client, domain, record type, resolver, latency, allowed or blocked.</td><td>Export or delete</td></tr>
                  <tr><td>Backups</td><td>Encrypted config snapshot, size, upload time, restore state.</td><td>Download or delete</td></tr>
                  <tr><td>Alerts</td><td>Rule, severity, timestamp, and resolved state.</td><td>Resolve or reopen</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
      <section class="section section--tight">
        <div class="container">
          <div class="cta-band">
            <div class="cta-inner">
              <div><h2>Security should be quiet, not mysterious.</h2><p>Try the demo console, then read the draft terms for the limits of this build.</p></div>
              <div class="cta-actions"><button type="button" class="btn btn-light" data-action="demo-signin">Open demo console</button><a class="btn btn-ghost" href="#/terms">Read demo terms</a></div>
            </div>
          </div>
        </div>
      </section>`;
    publicShell('security', content);
  }

  function renderFaq() {
    const content = `
      <section class="page-hero center">
        <div class="container">
          <p class="eyebrow">Questions / quick answers</p>
          <h1>Everything you might ask <span class="grad">before pairing.</span></h1>
          <p class="lead">Six straight answers about what EasyWRT Cloud does, what it stores, and what this demo can and cannot do.</p>
        </div>
      </section>
      <section class="section">
        <div class="container" style="max-width:900px">
          ${faqList()}
          <div class="section-actions">
            <a class="btn btn-primary" href="#/signup">Start free trial ${icon('arrow-right')}</a>
            <a class="btn btn-ghost" href="#/pricing">See plans</a>
          </div>
        </div>
      </section>`;
    publicShell('faq', content);
  }

  function renderTerms() {
    document.body.className = 'surface-light';
    const sections = [
      ['The service', 'EasyWRT Cloud is a cloud console for routers running EasyWRT. It collects router health, DNS snapshots, alerts, and encrypted configuration backups, and presents them in a browser dashboard. The console does not sit in the path of your LAN or outbound traffic.', 'This website is a front-end demo of that product. It runs entirely in your browser, uses labelled sample console data, and does not connect to a live cloud service or to your router.'],
      ['Accounts and the trial', 'A new workspace starts with 14 days of full access. No card is required to start the trial. You may move to Starter (free forever) or choose a paid plan before the trial ends.', 'In this demo, sign-in accepts only the displayed demo account, and sign-up creates an account for the current browser only. Do not enter a real password you use elsewhere. Password and profile changes last for the browser session, not on a server.'],
      ['Your router data', 'Routers check in over HTTPS, upload DNS snapshots, and send encrypted backups. The console stores account records, router metadata, DNS history, encrypted backups, alerts, and subscription state. Freeing cloud data does not reconfigure or disable the router.', 'The demo never contacts a router. "Rename", "Speed test", "Backup", "Restore", and alert delivery are simulations of the real product workflow, and are labelled as such in the console.'],
      ['Plans and billing', 'Starter covers 1 router, 1 encrypted backup, and 7 days of DNS history. EasyWRT Plus covers 5 routers, 30 backups, and 365 days. Pro covers 25 routers, 90 backups, and 3 years. Limits apply to storage and history, not to queries per day.', 'Prices, checkout, payment methods, and invoices in this demo are illustrations. No payment is processed, no card data is collected, and every simulated invoice is marked as a sample.'],
      ['Acceptable use', 'Do not use the hosted service to access networks you do not own or administer. Keep your account credentials private, and tell us promptly if you believe a workspace has been compromised.', 'This draft is not a substitute for the operating terms of a production deployment. A real launch needs reviewed terms, a privacy notice, and a security contact.'],
      ['Availability and changes', 'The reference self-host setup runs as a single Node 22.13+ process with SQLite on disk. Hosted availability, maintenance windows, retention, and support response times should be defined in the production agreement before you rely on them.', 'Features and sample data in this demo may change without notice. There is no uptime commitment, status page, or support queue attached to this build.'],
      ['Contact and changes to these terms', 'Questions about these draft terms should go to the operator of the EasyWRT Cloud deployment you use. Material changes should be announced before they take effect.', 'This page is a website-redesign placeholder. Replace it with counsel-reviewed terms before offering the hosted service commercially.']
    ];
    setHTML(root, `${minimalHeader({ action: `<a class="text-link" href="#/">${icon('chevron-left')} Back to site</a>` })}
      <main id="main" tabindex="-1">
        <div class="prose-shell">
          <div class="container">
            <article class="prose-card">
              <header class="prose-head">
                <p class="eyebrow eyebrow--light">Legal / demo draft</p>
                <h1 class="prose-title">Terms of use</h1>
                <p class="prose-lede">Plain-English ground rules for the EasyWRT Cloud demo and a sketch of the operating terms for a real deployment.</p>
                <div class="prose-meta"><span class="pill-light">Draft</span><span>Last updated December 2026</span><span>Demo copy · not legal advice</span></div>
              </header>
              <nav class="toc" aria-label="On this page">
                <h2>On this page</h2>
                <ol>${sections.map(([title], i) => `<li><a href="#terms-${i + 1}" data-action="scroll-section" data-target="terms-${i + 1}">${esc(title)}</a></li>`).join('')}</ol>
              </nav>
              ${sections.map(([title, body, note], i) => `<section id="terms-${i + 1}" aria-labelledby="terms-h-${i + 1}"><h2 id="terms-h-${i + 1}">${i + 1}. ${esc(title)}</h2><p>${esc(body)}</p><p>${esc(note)}</p></section>`).join('')}
              <p class="prose-end">This is a website-redesign placeholder, not a lawyer-reviewed agreement. It explains the intended product model and the limits of the interactive demo; replace it with reviewed terms before commercial launch.</p>
            </article>
          </div>
        </div>
      </main>`);
  }

  function minimalHeader({ action = '' } = {}) {
    return `<header class="minimal-head">${brand('#/')}<div class="minimal-actions">${action}</div></header>`;
  }

  function renderNotFound() {
    document.body.className = '';
    setHTML(root, `${publicHeader('')}
      <main id="main" tabindex="-1">
        <section class="notfound">
          <div>
            <div class="notfound-code" aria-hidden="true">404</div>
            <h1>That route slipped off the network.</h1>
            <p>The page you were looking for is not here. Try the demo console, or head back to the product overview.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#/">Back to home ${icon('arrow-right')}</a>
              <button type="button" class="btn btn-ghost" data-action="demo-signin">Open demo console</button>
            </div>
          </div>
        </section>
      </main>`);
  }

  /* ---------------- Auth, pairing, account utilities ---------------- */
  function loginArt() {
    return `<aside class="auth-art" aria-label="Product preview">
      <div>
        <p class="eyebrow">EasyWRT Cloud</p>
        <h2>Your routers are already talking. Listen in.</h2>
        <p class="art-lead">Health, DNS history, and encrypted backups in one calm console — no seven-tab LuCI hunt required.</p>
      </div>
      ${shotFrame('assets/router/topology.png', 'Real capture of the EasyWRT router topology page at 10.1.1.1.', { url: 'easywrt.cloud/app/routers', caption: 'Real capture · Router topology, captured at 10.1.1.1' })}
      <ul class="art-facts">
        <li>${icon('check')} Routers check in once a minute — no port forwarding</li>
        <li>${icon('check')} DNS history searchable across the fleet</li>
        <li>${icon('check')} Encrypted backups, one click to queue a restore</li>
      </ul>
    </aside>`;
  }

  function signupArt(plan = '') {
    const starter = plan === 'starter';
    return `<aside class="auth-art" aria-label="Product preview">
      <div>
        <p class="eyebrow">${starter ? 'Free forever' : '14 days · full access'}</p>
        <h2>${starter ? 'Start small. Stay free.' : 'Fourteen days to see if it fits.'}</h2>
        <p class="art-lead">${starter ? 'One router, one encrypted backup, and a week of DNS history — free for as long as you need it.' : 'Pair a router, read your DNS history, queue a backup, and test an alert channel. No card needed to start.'}</p>
      </div>
      ${shotFrame('assets/router/dashboard.png', 'Real capture of the EasyWRT Cloud dashboard at 10.1.1.1.', { url: 'easywrt.cloud/app/overview', caption: 'Real capture · Dashboard at 10.1.1.1' })}
      <ul class="art-facts">
        ${starter
          ? `<li>${icon('check')} Starter plan — 1 router, 1 encrypted backup, 7 days of DNS history</li>
             <li>${icon('check')} No card and no trial clock</li>`
          : `<li>${icon('check')} Full trial access — 5 routers, 30 backup slots, 365 days of DNS history</li>
             <li>${icon('check')} Switch to Starter free forever when the trial ends</li>`}
        <li>${icon('check')} Sign-up is a front-end demo; nothing is sent to a server</li>
      </ul>
    </aside>`;
  }

  function renderLogin(params) {
    document.body.className = 'surface-light';
    const email = params.get('email') || '';
    setHTML(root, `${minimalHeader({ action: `<span class="field-hint">New here?</span><a class="text-link" href="#/signup">Create account ${icon('arrow-right')}</a>` })}
      <main id="main" tabindex="-1">
        <div class="auth-shell">
          <section class="auth-form-side" aria-labelledby="login-title">
            <div class="auth-card">
              <p class="eyebrow eyebrow--light">Welcome back</p>
              <h1 class="auth-title" id="login-title">Sign in to your console.</h1>
              <p class="auth-sub">Pick up where you left off. Your routers keep checking in while you are gone.</p>
              <form id="login-form" data-next="${esc(params.get('next') || '')}" novalidate>
                <div class="notice notice--error" id="login-error" role="alert" hidden></div>
                <div class="field">
                  <label for="login-email">Email</label>
                  <input class="input" id="login-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" value="${esc(email)}" aria-describedby="login-email-error" required>
                  <span class="field-error" id="login-email-error" role="alert"></span>
                </div>
                <div class="field">
                  <label for="login-password">Password</label>
                  <div class="input-wrap">
                    <input class="input" id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Your password" aria-describedby="login-password-error" required>
                    <button type="button" class="input-action" data-action="toggle-password" data-target="login-password" aria-label="Show password" aria-pressed="false">${icon('eye')}</button>
                  </div>
                  <span class="field-error" id="login-password-error" role="alert"></span>
                </div>
                <div class="form-row-between">
                  <label class="check-row"><input type="checkbox" name="remember" checked> Keep me signed in on this browser</label>
                  <button type="button" class="text-button" data-action="forgot-password">Forgot password?</button>
                </div>
                <button type="submit" class="btn btn-primary btn-block">Sign in ${icon('arrow-right')}</button>
              </form>
              <div class="auth-divider">or</div>
              <div class="demo-note">
                <p><strong>Demo account.</strong> Email <span class="mono">demo@easywrt.cloud</span> · password <span class="mono">easywrt-demo</span>. Use these, or open the console directly.</p>
                <button type="button" class="btn btn-outline-dark btn-block" data-action="demo-signin">Open demo console instead</button>
              </div>
              <p class="auth-foot">No account yet? <a class="text-link" href="#/signup">Create one</a></p>
            </div>
          </section>
          ${loginArt()}
        </div>
      </main>`);
  }

  function renderSignup(params) {
    document.body.className = 'surface-light';
    const requestedPlan = PLAN_IDS.includes(params.get('plan')) ? params.get('plan') : '';
    setHTML(root, `${minimalHeader({ action: `<span class="field-hint">Already have one?</span><a class="text-link" href="#/login">Sign in ${icon('arrow-right')}</a>` })}
      <main id="main" tabindex="-1">
        <div class="auth-shell">
          <section class="auth-form-side" aria-labelledby="signup-title">
            <div class="auth-card">
              <p class="eyebrow eyebrow--light">${requestedPlan === 'starter' ? 'Free forever' : 'Start free'}</p>
              <h1 class="auth-title" id="signup-title">${requestedPlan === 'starter' ? 'Create your free account.' : 'Start your 14-day trial.'}</h1>
              <p class="auth-sub">${requestedPlan === 'starter' ? 'Starter is free forever — one router, one encrypted backup, and 7 days of DNS history. No card, no trial clock.' : 'Full access for two weeks. No card required today, and Starter is free forever if you decide to stay small.'}</p>
              <form id="signup-form" data-plan="${esc(requestedPlan)}" novalidate>
                <div class="notice notice--error" id="signup-error" role="alert" hidden></div>
                <div class="field">
                  <label for="signup-name">Name</label>
                  <input class="input" id="signup-name" name="name" type="text" autocomplete="name" placeholder="Your name" aria-describedby="signup-name-error" required>
                  <span class="field-error" id="signup-name-error" role="alert"></span>
                </div>
                <div class="field">
                  <label for="signup-email">Email</label>
                  <input class="input" id="signup-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" aria-describedby="signup-email-error" required>
                  <span class="field-error" id="signup-email-error" role="alert"></span>
                </div>
                <div class="field">
                  <label for="signup-password">Password</label>
                  <div class="input-wrap">
                    <input class="input" id="signup-password" name="password" type="password" autocomplete="new-password" placeholder="At least 8 characters" minlength="8" aria-describedby="signup-password-error signup-password-hint" required>
                    <button type="button" class="input-action" data-action="toggle-password" data-target="signup-password" aria-label="Show password" aria-pressed="false">${icon('eye')}</button>
                  </div>
                  <span class="field-hint" id="signup-password-hint">Demo only — pick something you do not use anywhere else. 8 characters minimum.</span>
                  <span class="field-error" id="signup-password-error" role="alert"></span>
                </div>
                <div class="field">
                  <label for="signup-confirm">Confirm password</label>
                  <input class="input" id="signup-confirm" name="confirm" type="password" autocomplete="new-password" placeholder="Repeat your password" aria-describedby="signup-confirm-error" required>
                  <span class="field-error" id="signup-confirm-error" role="alert"></span>
                </div>
                <div class="form-row-between">
                  <label class="check-row"><input type="checkbox" name="terms" id="signup-terms" required> I agree to the <a href="#/terms">demo terms</a></label>
                </div>
                <span class="field-error" id="signup-terms-error" role="alert" style="display:block;margin-top:-12px;margin-bottom:14px"></span>
                <button type="submit" class="btn btn-primary btn-block">${requestedPlan === 'starter' ? 'Create free account' : 'Create account · start trial'} ${icon('arrow-right')}</button>
              </form>
              <p class="auth-foot">Sign-up stays in this browser tab. Nothing is sent to a server. <a class="text-link" href="#/login">Sign in instead</a></p>
            </div>
          </section>
          ${signupArt(requestedPlan)}
        </div>
      </main>`);
  }

  function setNotice(id, html, tone = 'error') {
    const node = document.getElementById(id);
    if (!node) return;
    if (!html) { node.hidden = true; node.replaceChildren(); return; }
    node.className = `notice notice--${tone}`;
    setHTML(node, `<span aria-hidden="true" class="notice-icon">${icon(tone === 'error' ? 'alert' : tone === 'success' ? 'check-circle' : 'info')}</span><div>${html}</div>`);
    node.hidden = false;
  }
  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(`${inputId}-error`);
    if (err) err.textContent = message || '';
    if (input) { if (message) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
  }
  function setAccount(account, { sessionOnly = false } = {}) {
    state.account = { name: account.name, email: account.email };
    state.sessionOnly = !!sessionOnly;
    save();
  }
  function signOut() {
    state.account = null;
    state.sessionOnly = false;
    state.pairing = { step: 1, code: '', name: '', model: '', routerId: '', customId: '' };
    save();
    closeModal();
    navigate('/');
    toast('Signed out.', 'info');
  }

  function openForgotModal() {
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">Demo only</p>
      <h2 id="modal-title">Password reset is not wired up.</h2>
      <p class="modal-copy">There is no mail server behind this front-end demo, so no reset email can be sent. Sign in with the demo account shown on the form, or create a fresh account to walk through the trial flow.</p>
      <div class="modal-actions"><button type="button" class="btn btn-primary" data-action="close-modal">Got it</button></div>`);
  }

  function newPairCode() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(5);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    return 'EWR' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  }
  function normalizeCode(value) { return String(value || '').toUpperCase().replace(/\s+/g, ''); }

  function copyText(text, okMessage = 'Copied.') {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (err) { console.warn('Copy fallback failed', err); }
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast(okMessage)).catch(() => { fallback(); toast(okMessage); });
    } else { fallback(); toast(okMessage); }
  }

  function pairSlotsText() {
    const plan = currentPlan();
    return `${getRouters().length} of ${plan.limits.routers} router slots used on ${plan.name}`;
  }

  function pairAside() {
    return `<aside class="pair-aside" aria-labelledby="pair-aside-title">
      <div>
        <p class="eyebrow">Pairing / 60-second check-ins</p>
        <h2 id="pair-aside-title">One minute. No port forwarding.</h2>
        <p>The router dials out to EasyWRT Cloud once a minute. Pairing links it to your workspace; it does not move your traffic through the cloud.</p>
      </div>
      <div class="pair-flow">
        <div class="flow-node"><span class="flow-icon">${icon('router')}</span><span class="flow-node-text"><strong>Your router</strong><span>Generates the config snapshot</span></span><span class="flow-tag">LAN</span></div>
        <div class="flow-connector"><span class="flow-line"></span><span>HTTPS check-in · every 60 seconds</span></div>
        <div class="flow-node flow-node--cloud"><span class="flow-icon">${icon('cloud')}</span><span class="flow-node-text"><strong>EasyWRT Cloud</strong><span>Records health, DNS, backups</span></span><span class="flow-tag">OUTBOUND</span></div>
      </div>
      <p style="margin-top:22px;font-size:12.5px;color:#8ea4bb">${icon('info')} Sample slots: ${esc(pairSlotsText())}. Pairing here adds a demo router to this browser workspace.</p>
    </aside>`;
  }

  function pairStepper(step) {
    const labels = ['Router details', 'Pairing code', 'Confirm']; 
    const current = step > 3 ? 3 : step;
    return `<div>
      <div class="stepper" aria-label="Pairing progress">
        ${labels.map((label, i) => `<div class="stepper-step ${step >= 4 || i + 1 < current ? 'is-complete' : i + 1 === current ? 'is-current' : ''}"><span class="stepper-bar"></span><span class="stepper-label">${i + 1}. ${esc(label)}</span></div>`).join('')}
      </div>
      <span class="sr-only" role="status">Pairing step ${Math.min(step, 3)} of 3</span>
    </div>`;
  }

  function renderPair() {
    document.body.className = 'surface-light';
    const s = state.pairing;
    if (![1, 2, 3, 4].includes(s.step)) s.step = 1;
    let body = '';
    if (s.step === 1) {
      body = `<p class="eyebrow eyebrow--light">Step 1 of 3</p>
        <h1 class="pair-h2" id="pair-title">Name your router.</h1>
        <p class="page-sub">Use the label you will recognise later. The model is optional; you can add it after the first check-in.</p>
        ${pairStepper(1)}
        <div id="pair-error" class="notice notice--error" role="alert" hidden></div>
        <form id="pair-form-1" novalidate>
          <div class="field">
            <label for="pair-name">Router name</label>
            <input class="input" id="pair-name" name="name" type="text" maxlength="48" placeholder="e.g. Studio Gateway" value="${esc(s.name)}" aria-describedby="pair-name-error" autofocus required>
            <span class="field-error" id="pair-name-error" role="alert"></span>
          </div>
          <div class="field">
            <label for="pair-model">Hardware model <span class="field-hint">(optional)</span></label>
            <input class="input" id="pair-model" name="model" type="text" maxlength="48" placeholder="e.g. GL-MT6000" value="${esc(s.model)}">
          </div>
          <div class="notice">${icon('info')} The router will dial out to EasyWRT Cloud. Nothing on your LAN needs to be exposed.</div>
          <div class="pair-actions">
            <button type="submit" class="btn btn-primary">Generate pairing code ${icon('arrow-right')}</button>
            <a class="btn btn-outline-dark" href="#/app/overview">Cancel</a>
          </div>
        </form>`;
    } else if (s.step === 2) {
      body = `<p class="eyebrow eyebrow--light">Step 2 of 3</p>
        <h1 class="pair-h2" id="pair-title">Enter the pairing code.</h1>
        <p class="page-sub">This one-time code ties <strong>${esc(s.name)}</strong> to your workspace. In a live build it is displayed on the router; here, copy the demo code below.</p>
        ${pairStepper(2)}
        <div class="demo-code">
          <div><span class="label">Demo pairing code</span><code id="pair-demo-code">${esc(s.code)}</code></div>
          <div class="inline-actions">
            <button type="button" class="btn btn-outline-dark btn-sm" data-action="copy-value" data-value="${esc(s.code)}">${icon('copy')} Copy</button>
            <button type="button" class="btn btn-soft btn-sm" data-action="pair-regenerate">${icon('refresh')} New code</button>
          </div>
        </div>
        <div id="pair-error" class="notice notice--error" role="alert" hidden></div>
        <form id="pair-code-form" novalidate>
          <div class="field">
            <label for="pair-code">Pairing code</label>
            <input class="input code-input" id="pair-code" name="code" type="text" maxlength="8" placeholder="EWR7K2Q9" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="pair-code-error" required>
            <span class="field-error" id="pair-code-error" role="alert"></span>
          </div>
          <div class="pair-actions">
            <button type="submit" class="btn btn-primary">Verify code ${icon('arrow-right')}</button>
            <button type="button" class="btn btn-outline-dark" data-action="pair-edit">Edit details</button>
            <button type="button" class="btn btn-outline-dark" data-action="pair-restart">Start over</button>
          </div>
        </form>`;
    } else if (s.step === 3) {
      const routerId = s.routerId || demoId('rtr');
      body = `<p class="eyebrow eyebrow--light">Step 3 of 3</p>
        <h1 class="pair-h2" id="pair-title">Check the details, then pair.</h1>
        <p class="page-sub">Nothing changes on the router yet. Confirming adds this router to your workspace and opens its first reporting slot.</p>
        ${pairStepper(3)}
        <div class="review-box">
          <div class="review-router">
            <span class="review-router-icon">${icon('router')}</span>
            <span class="review-router-text"><strong>${esc(s.name)}</strong><span>${esc(s.model || 'Model not specified')} · ${esc(routerId)}</span></span>
          </div>
          <dl class="fact-list">
            <div class="fact-row"><dt>Router name</dt><dd>${esc(s.name)}</dd></div>
            <div class="fact-row"><dt>Hardware model</dt><dd>${esc(s.model || 'Not specified')}</dd></div>
            <div class="fact-row"><dt>Router ID</dt><dd class="mono">${esc(routerId)}</dd></div>
            <div class="fact-row"><dt>Pairing code</dt><dd class="mono">${esc(s.code)}</dd></div>
            <div class="fact-row"><dt>Check-in interval</dt><dd>60 seconds</dd></div>
            <div class="fact-row"><dt>Workspace plan</dt><dd>${esc(currentPlan().name)} · ${esc(pairSlotsText())}</dd></div>
          </dl>
        </div>
        <div id="pair-error" class="notice notice--error" role="alert" hidden></div>
        <div class="pair-actions">
          <button type="button" class="btn btn-primary" data-action="pair-confirm">Confirm &amp; pair ${icon('arrow-right')}</button>
          <button type="button" class="btn btn-outline-dark" data-action="pair-edit">Edit details</button>
          <button type="button" class="btn btn-outline-dark" data-action="pair-restart">Start over</button>
        </div>`;
    } else {
      const paired = findRouter(s.customId) || { name: s.name, id: s.routerId };
      body = `<div class="success-mark">${icon('check-circle')}</div>
        <p class="eyebrow eyebrow--light">Paired</p>
        <h1 class="pair-h2" id="pair-title">Router paired.</h1>
        <p class="page-sub"><strong>${esc(paired.name)}</strong> is set up as <span class="mono">${esc(paired.id)}</span> in this demo workspace. In the live product its first check-in lands within a minute.</p>
        ${pairStepper(4)}
        <div class="review-box">
          <dl class="fact-list">
            <div class="fact-row"><dt>Router</dt><dd>${esc(paired.name)}</dd></div>
            <div class="fact-row"><dt>Router ID</dt><dd class="mono">${esc(paired.id)}</dd></div>
            <div class="fact-row"><dt>Status</dt><dd><span class="status-pill"><span class="status-dot"></span> Paired · demo</span></dd></div>
          </dl>
        </div>
        <div class="pair-actions">
          <a class="btn btn-primary" href="#/app/overview">Open dashboard ${icon('arrow-right')}</a>
          <button type="button" class="btn btn-outline-dark" data-action="pair-restart">Pair another router</button>
        </div>`;
    }
    setHTML(root, `${minimalHeader({ action: `<a class="text-link" href="#/app/overview">${icon('chevron-left')} Back to console</a>` })}
      <main id="main" tabindex="-1">
        <div class="pair-shell">
          <section class="pair-card" aria-labelledby="pair-title">
            ${body}
          </section>
          ${s.step === 4 ? '' : pairAside()}
        </div>
      </main>`);
  }

  /* ---------------- Console shell ---------------- */
  let detailUI = { id: null, tab: 'overview' };

  function statusMeta(status) {
    if (status === 'online') return { label: 'Online', pill: '', dot: '' };
    if (status === 'paused') return { label: 'Paused', pill: 'status-pill--info', dot: 'status-dot--info' };
    return { label: 'Offline', pill: 'status-pill--off', dot: 'status-dot--off' };
  }
  function planUsage() {
    const plan = currentPlan();
    const routers = getRouters().length;
    const backups = state.backups.length;
    const limits = plan.limits;
    return {
      routers, backups, limits,
      routerPct: limits.routers ? (routers / limits.routers) * 100 : 0,
      backupPct: limits.backups ? (backups / limits.backups) * 100 : 0,
      routerOver: routers > limits.routers,
      backupOver: backups > limits.backups
    };
  }
  function subStatusPill() {
    const sub = currentSub();
    if (sub.status === 'trial') {
      const d = trialDaysLeft();
      return `<span class="status-pill status-pill--trial">${icon('clock')} Trial · ${d} day${d === 1 ? '' : 's'} left</span>`;
    }
    if (sub.status === 'canceled') return `<span class="status-pill status-pill--warn">${icon('clock')} Cancels at period end</span>`;
    if (sub.plan === 'starter') return `<span class="status-pill">${icon('check')} Free forever</span>`;
    return `<span class="status-pill">${icon('check')} Active</span>`;
  }
  function demoCaption(text = 'Interactive demo · sample console data, no live connection.') {
    return `<p class="demo-caption" style="margin-top:16px">${icon('info')}<span>${esc(text)}</span></p>`;
  }
  function capacityRow(label, value, pctValue, tone = '') {
    return `<div class="capacity-row"><div class="capacity-top"><span>${esc(label)}</span><b>${esc(value)}</b></div><div class="meter ${tone}"><span style="width:${clampPct(pctValue)}"></span></div></div>`;
  }

  function appShell(active, crumb, content) {
    document.body.className = 'surface-light app-shell';
    const account = state.account;
    const ws = workspaceFor(account);
    const plan = currentPlan();
    const usage = planUsage();
    const openCount = openAlerts().length;
    const sub = currentSub();
    const statusLabel = sub.status === 'trial' ? 'TRIAL' : sub.status === 'canceled' ? 'CANCELING' : 'ACTIVE';
    const navLink = (key, path, label, iconName, badge = '') => `<a class="side-link${active === key ? ' is-active' : ''}" href="#${path}"${active === key ? ' aria-current="page"' : ''}>${icon(iconName)}<span>${esc(label)}</span>${badge}</a>`;
    setHTML(root, `<a class="skip-link" href="#main" data-action="scroll-section" data-target="main">Skip to content</a>
      <div class="app-shell">
        <aside class="app-side" id="app-side" aria-label="Console sidebar">
          <a class="side-brand" href="#/app/overview" aria-label="EasyWRT Cloud console home"><img src="assets/brand/logo.svg" alt="" width="28" height="28"><span>EasyWRT&nbsp;<em>Cloud</em></span></a>
          <div class="workspace-chip"><span class="workspace-tile" aria-hidden="true">${esc(initials(ws.name))}</span><span class="workspace-text"><span class="workspace-name">${esc(ws.name)}</span><span class="workspace-role">${esc(ws.role)}</span></span></div>
          <nav class="side-nav" aria-label="Console">
            ${navLink('overview', '/app/overview', 'Overview', 'home')}
            <span class="side-section-label">Network</span>
            ${navLink('routers', '/app/routers', 'Routers', 'wifi')}
            ${navLink('alerts', '/app/alerts', 'Alerts', 'bell', openCount ? `<span class="badge badge--alert">${openCount}</span>` : '')}
            <span class="side-section-label">Cloud</span>
            ${navLink('logs', '/app/logs/dns', 'DNS history', 'search')}
            ${navLink('backups', '/app/backups', 'Backups', 'archive')}
            <span class="side-section-label">Workspace</span>
            ${navLink('billing', '/app/billing', 'Billing', 'credit-card')}
            ${navLink('account', '/app/account', 'Account', 'user')}
          </nav>
          <div class="side-spacer"></div>
          <div class="side-usage">
            <div class="usage-head"><strong>${esc(plan.name)}</strong><span>${statusLabel}</span></div>
            <div class="usage-line"><div class="usage-meta"><span>Routers</span><b>${usage.routers} / ${usage.limits.routers}</b></div><div class="meter${usage.routerOver ? ' meter--over' : ''}"><span style="width:${clampPct(usage.routerPct)}"></span></div></div>
            <div class="usage-line"><div class="usage-meta"><span>Backups</span><b>${usage.backups} / ${usage.limits.backups}</b></div><div class="meter meter--mint${usage.backupOver ? ' meter--over' : ''}"><span style="width:${clampPct(usage.backupPct)}"></span></div></div>
            <a class="btn btn-ghost btn-sm" href="#/app/billing">Manage plan</a>
          </div>
          <div class="side-user"><span class="avatar" aria-hidden="true">${esc(initials(account.name))}</span><span class="side-user-text"><strong>${esc(account.name)}</strong><span>${esc(account.email)}</span></span><button type="button" class="icon-button" data-action="signout" aria-label="Sign out" title="Sign out">${icon('log-out')}</button></div>
        </aside>
        <button type="button" class="app-backdrop" data-action="nav-close" aria-label="Close navigation" tabindex="-1"></button>
        <div class="app-frame">
          <header class="app-bar">
            <button type="button" class="icon-button app-menu-btn" data-action="toggle-app-nav" aria-label="Open navigation" aria-controls="app-side" aria-expanded="false">${icon('menu')}</button>
            <div class="app-crumb"><span>Console</span>${icon('chevron-right')}<strong>${esc(crumb)}</strong></div>
            <div class="app-bar-actions">
              <button type="button" class="app-search" data-action="open-search" aria-label="Search console">${icon('search')}<span>Search</span><kbd>/</kbd></button>
              <a class="icon-button" href="#/app/alerts" aria-label="Alerts, ${openCount} open" title="Alerts">${icon('bell')}${openCount ? `<span class="alert-count-dot">${openCount}</span>` : ''}</a>
              <a class="avatar" href="#/app/account" aria-label="Account settings" title="Account settings">${esc(initials(account.name))}</a>
            </div>
          </header>
          <div class="app-content"><main id="main" tabindex="-1">${content}</main></div>
        </div>
      </div>`);
  }

  /* ---------------- Overview ---------------- */
  function renderOverview() {
    const routers = getRouters();
    const total = routers.length;
    const online = onlineCount();
    const offline = offlineCount();
    const paused = pausedCount();
    const usage = planUsage();
    const sub = currentSub();
    const plan = currentPlan();
    const days = trialDaysLeft();
    const recentBackup = state.backups.slice().sort((a, b) => b.createdAt - a.createdAt)[0];
    const firstOffline = routers.find((r) => r.status === 'offline');
    const kpis = `
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">Routers online</span><span class="kpi-icon">${icon('wifi')}</span></div>
        <div class="kpi-value">${online}<span class="unit">/ ${total} online</span></div>
        <p class="kpi-note">${total === 0 ? 'No routers in this workspace yet.' : offline ? `${offline} offline${paused ? ` · ${paused} paused` : ''}${firstOffline ? ` · last seen ${esc(firstOffline.lastCheckin)}` : ''}` : paused ? `${paused} paused · the rest are checking in` : 'Every router checked in within the last minute.'}</p>
        <div class="meter meter--mint"><span style="width:${clampPct(total ? (online / total) * 100 : 0)}"></span></div>
        <div class="kpi-caption"><span>Check-in window</span><span>60 s</span></div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">DNS queries today</span><span class="kpi-icon">${icon('activity')}</span></div>
        <div class="kpi-value">168<span class="unit">queries</span></div>
        <p class="kpi-note">Peak hour 14:00 · 41 queries. <a href="#/app/logs/dns">Inspect history</a></p>
        <div class="meter"><span style="width:64%"></span></div>
        <div class="kpi-caption"><span>Sample telemetry</span><span>Last 24 h</span></div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">Backups stored</span><span class="kpi-icon kpi-icon--mint">${icon('archive')}</span></div>
        <div class="kpi-value">${usage.backups}<span class="unit">of ${usage.limits.backups}</span></div>
        <p class="kpi-note">${state.backups.length === 0 ? 'No snapshots stored yet. <a href="#/app/backups">Create the first one</a>' : recentBackup ? `Latest: ${esc((routerByIdAny(recentBackup.routerId) || {}).name || recentBackup.routerId)} · ${esc(relativeTime(recentBackup.createdAt))}` : 'No snapshots stored yet.'}</p>
        <div class="meter meter--mint${usage.backupOver ? ' meter--amber' : ''}"><span style="width:${clampPct(usage.backupPct)}"></span></div>
        <div class="kpi-caption"><span>Plan slots</span><span>${usage.limits.backups}</span></div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">${sub.status === 'trial' ? 'Trial remaining' : 'Current plan'}</span><span class="kpi-icon kpi-icon--amber">${icon(sub.status === 'trial' ? 'clock' : 'credit-card')}</span></div>
        ${sub.status === 'trial'
          ? `<div class="kpi-value">${days}<span class="unit">day${days === 1 ? '' : 's'} left</span></div><p class="kpi-note">${esc(plan.name)} · ends ${esc(fmtDate(planEndsAt()))}. <a href="#/app/billing">Manage plan</a></p><div class="meter meter--amber"><span style="width:${clampPct(((14 - days) / 14) * 100)}"></span></div><div class="kpi-caption"><span>Day ${Math.min(14, 14 - days)} of 14</span><span>${days} left</span></div>`
          : `<div class="kpi-value">${esc(plan.name)}</div><p class="kpi-note">${sub.status === 'canceled' ? 'Cancels at the end of this period.' : sub.plan === 'starter' ? 'Free forever · no billing period.' : `Active · ${esc(state.prefs.billingTerm)} billing.`} <a href="#/app/billing">Manage plan</a></p><div class="meter meter--mint"><span style="width:100%"></span></div><div class="kpi-caption"><span>Workspace plan</span><span>${esc(plan.name)}</span></div>`}
      </div>`;

    const traffic = state.range === '7d'
      ? { data: [96, 112, 104, 128, 119, 142, 168], labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], aria: 'Sample outbound traffic line chart over the last seven days' }
      : { data: [8, 11, 9, 15, 13, 18, 14, 22, 17, 25, 20, 16], labels: ['02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22', '00'], aria: 'Sample outbound traffic line chart over the last 24 hours' };
    const clients = state.resourcesRange === '30d'
      ? { data: [9, 10, 12, 11, 13, 15, 14, 16, 15, 18], labels: ['W1', '', 'W2', '', 'W3', '', 'W4', '', 'W5', ''], aria: 'Sample active client device count over 30 days' }
      : { data: [11, 12, 11, 14, 15, 13, 18], labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], aria: 'Sample active client device count over seven days' };
    const fleetList = routers.length === 0
      ? `<div class="empty">${icon('router')}<strong>No routers in this workspace</strong><p>Pair your first EasyWRT router, or restore the sample data from Account.</p><a class="btn btn-soft btn-sm" href="#/pair">Pair a router</a></div>`
      : `<div class="fleet-list">${routers.map((r) => {
          const meta = statusMeta(r.status);
          return `<a class="fleet-item" href="#/app/routers/${esc(r.id)}"><span class="status-dot ${meta.dot}"></span><span class="fleet-main"><span class="fleet-name">${esc(r.name)}</span><span class="fleet-meta">${esc(r.model)} · ${esc(r.ip)}</span></span><span class="fleet-side"><span class="fleet-health${r.status === 'offline' ? ' fleet-health--off' : ''}">${r.status === 'online' ? `${r.health}%` : meta.label}</span><span class="fleet-chev">${icon('chevron-right')}</span></span></a>`;
        }).join('')}</div>`;
    const alerts = openAlerts();
    const alertPreview = alerts.length === 0
      ? `<div class="empty">${icon('check-circle')}<strong>All clear</strong><p>No open alerts. Resolved alerts can be reopened from the Alerts page.</p></div>`
      : `<div class="alert-list">${alerts.slice(0, 3).map((a) => {
          const dot = a.severity === 'critical' ? 'status-dot--off' : a.severity === 'warning' ? 'status-dot--warn' : 'status-dot--info';
          return `<div class="alert-row"><span class="status-dot ${dot}" style="margin-top:5px"></span><div class="alert-main"><div class="alert-title">${esc(a.title)}</div><div class="alert-detail">${esc(a.detail)}</div><span class="alert-time">${esc(a.time)}</span></div></div>`;
        }).join('')}</div>`;
    const content = `
      <div class="page-head">
        <div class="page-head-main"><p class="eyebrow eyebrow--light">Overview</p><h1>Here is your network at a glance.</h1><p class="page-sub">A quick read on router health, DNS history, backups, and your plan for this demo workspace.</p></div>
        <div class="page-actions"><a class="btn btn-primary" href="#/pair">${icon('plus')} Pair a router</a></div>
      </div>
      <div class="kpi-grid">${kpis}</div>
      <div class="overview-grid">
        <div class="stack">
          <section class="panel" aria-labelledby="traffic-title">
            <div class="panel-head"><div><h2 class="panel-title" id="traffic-title">Outbound traffic</h2><p class="panel-sub">All routers · sample telemetry</p></div><div class="range-group" role="group" aria-label="Traffic range">${[['24h', 'Last 24 h'], ['7d', 'Last 7 days']].map(([v, l]) => `<button type="button" class="range-btn${state.range === v ? ' is-active' : ''}" data-action="range-change" data-target="range" data-value="${v}" aria-pressed="${state.range === v}">${l}</button>`).join('')}</div></div>
            ${plotChart({ data: traffic.data, labels: traffic.labels, ariaLabel: traffic.aria, color: '#2f7dff', fill: '#2f7dff' })}
            <div class="chart-foot"><span class="chart-legend"><span class="legend-dot"></span> ${state.range === '7d' ? 'Queries per day' : 'Queries per 2-hour window'}</span><span>168 queries today · sample chart</span></div>
          </section>
          <section class="panel" aria-labelledby="clients-title">
            <div class="panel-head"><div><h2 class="panel-title" id="clients-title">Active client devices</h2><p class="panel-sub">Seen in DNS history · sample telemetry</p></div><div class="range-group" role="group" aria-label="Device range">${[['7d', '7 days'], ['30d', '30 days']].map(([v, l]) => `<button type="button" class="range-btn${state.resourcesRange === v ? ' is-active' : ''}" data-action="range-change" data-target="resourcesRange" data-value="${v}" aria-pressed="${state.resourcesRange === v}">${l}</button>`).join('')}</div></div>
            ${plotChart({ data: clients.data, labels: clients.labels, ariaLabel: clients.aria, color: '#0a5bd6', fill: '#7fb2ff', light: true })}
            <div class="chart-foot"><span class="chart-legend"><span class="legend-dot" style="background:#2fd09d"></span> Clients with at least one DNS query</span><span>18 active today</span></div>
          </section>
          <div class="panel">
            <div class="panel-head"><div><h2 class="panel-title">How this demo works</h2><p class="panel-sub">A working front-end, not a live cloud service.</p></div></div>
            <ul class="primer-list">
              <li>${icon('check')} Every action here updates a local browser workspace — nothing is sent to your router.</li>
              <li>${icon('check')} Values on these screens are labelled sample data, so you can test each workflow end to end.</li>
              <li>${icon('check')} The real product keeps these views backed by router check-ins, DNS snapshots, and encrypted backups.</li>
            </ul>
          </div>
        </div>
        <div class="stack">
          <section class="panel" aria-labelledby="fleet-title">
            <div class="panel-head"><div><h2 class="panel-title" id="fleet-title">Routers</h2><p class="panel-sub">${total} in this workspace · sample data</p></div><a class="text-link" href="#/app/routers">View all ${icon('arrow-right')}</a></div>
            ${fleetList}
          </section>
          <section class="panel" aria-labelledby="alerts-mini-title">
            <div class="panel-head"><div><h2 class="panel-title" id="alerts-mini-title">Open alerts</h2><p class="panel-sub">${alerts.length} awaiting review</p></div><a class="text-link" href="#/app/alerts">View all ${icon('arrow-right')}</a></div>
            ${alertPreview}
          </section>
          <section class="panel plan-mini" aria-labelledby="plan-mini-title">
            <div class="panel-head" style="margin-bottom:0"><div><h2 class="panel-title" id="plan-mini-title">Plan &amp; usage</h2><p class="panel-sub">${esc(plan.name)}${sub.status === 'trial' ? ` · ${days} day${days === 1 ? '' : 's'} left` : ` · ${esc(sub.status)}`}</p></div>${subStatusPill()}</div>
            <div class="capacity-row"><div class="capacity-top"><span>Routers</span><b>${usage.routers} / ${usage.limits.routers}</b></div><div class="meter ${usage.routerOver ? 'meter--amber' : ''}"><span style="width:${clampPct(usage.routerPct)}"></span></div></div>
            <div class="capacity-row"><div class="capacity-top"><span>Backup slots</span><b>${usage.backups} / ${usage.limits.backups}</b></div><div class="meter meter--mint${usage.backupOver ? ' meter--amber' : ''}"><span style="width:${clampPct(usage.backupPct)}"></span></div></div>
            ${usage.routerOver || usage.backupOver ? `<div class="notice notice--warn">${icon('info')} One or more counts are above this plan's limits. <a class="text-link" href="#/app/billing">Compare plans</a></div>` : ''}
            <a class="btn btn-outline-dark btn-block" href="#/app/billing">Manage plan</a>
            ${demoCaption()}
          </section>
        </div>
      </div>`;
    appShell('overview', 'Overview', content);
  }

  /* ---------------- Routers ---------------- */
  function filteredRouters() {
    const q = state.routerQuery.trim().toLowerCase();
    return getRouters().filter((r) => {
      const haystack = `${r.name} ${r.model} ${r.ip} ${r.mac}`.toLowerCase();
      const matchesQuery = !q || haystack.includes(q);
      const matchesStatus = state.routerStatus === 'all' || r.status === state.routerStatus;
      return matchesQuery && matchesStatus;
    });
  }
  function renderRouterCard(r) {
    const meta = statusMeta(r.status);
    const healthKnown = r.status !== 'offline';
    const healthPct = healthKnown ? clampPct(r.health) : '0%';
    return `<article class="panel router-card">
      <div class="router-card-top">
        <div class="router-card-title"><a class="router-name" href="#/app/routers/${esc(r.id)}">${esc(r.name)}</a><div class="router-model">${esc(r.model)} · ${esc(r.ip)}</div></div>
        <span class="status-pill ${meta.pill}"><span class="status-dot ${meta.dot}"></span> ${meta.label}</span>
      </div>
      <div class="router-metrics">
        <div class="metric"><span class="metric-label">WAN latency</span><span class="metric-value">${esc(r.wan)}</span></div>
        <div class="metric"><span class="metric-label">Uptime</span><span class="metric-value">${esc(r.uptime)}</span></div>
        <div class="metric"><span class="metric-label">Firmware</span><span class="metric-value">${esc(r.firmware)}</span></div>
        <div class="metric"><span class="metric-label">Last check-in</span><span class="metric-value">${esc(r.lastCheckin)}</span></div>
      </div>
      <div class="router-health-row"><span>${r.status === 'paused' ? 'Cloud reporting' : 'Health'}</span><b>${r.status === 'paused' ? 'Paused' : healthKnown ? `${r.health}%` : '—'}</b></div>
      <div class="meter ${r.status === 'online' && r.health >= 70 ? 'meter--mint' : healthKnown ? 'meter--amber' : ''}"><span style="width:${healthPct}"></span></div>
      <div class="router-card-foot"><span class="router-checkin">${icon('clock')} ${r.status === 'paused' ? 'Reporting paused' : r.status === 'offline' ? 'Last seen ' + esc(r.lastCheckin) : 'Checked in ' + esc(r.lastCheckin)}</span><a class="btn btn-soft btn-sm" href="#/app/routers/${esc(r.id)}">Details ${icon('chevron-right')}</a></div>
    </article>`;
  }
  function routerCounterText() {
    const all = getRouters().length;
    const list = filteredRouters().length;
    if (all === 0) return 'No routers yet';
    return `${list} of ${all} routers`;
  }
  function updateRouterCards() {
    const grid = document.getElementById('router-grid');
    const empty = document.getElementById('router-empty');
    const count = document.getElementById('router-count');
    if (!grid || !empty) return;
    const all = getRouters().length;
    const list = filteredRouters();
    setHTML(grid, list.map(renderRouterCard).join(''));
    grid.hidden = list.length === 0;
    empty.hidden = list.length !== 0;
    if (list.length === 0) {
      setHTML(empty, all === 0
        ? `<div class="empty">${icon('router')}<strong>No routers in this workspace yet</strong><p>Pair your first router to start seeing check-ins here, or restore the sample data from Account.</p><a class="btn btn-soft btn-sm" href="#/pair">Pair a router</a></div>`
        : `<div class="empty">${icon('search')}<strong>No routers match those filters</strong><p>Try a shorter search, or switch the status filter back to All statuses.</p><button type="button" class="btn btn-outline-dark btn-sm" data-action="clear-router-filters">Clear filters</button></div>`);
    }
    if (count) count.textContent = routerCounterText();
  }

  function renderRouters() {
    const all = getRouters().length;
    const list = filteredRouters();
    const online = onlineCount();
    const offline = offlineCount();
    const paused = pausedCount();
    const latest = getRouters().map((r) => r.lastCheckin).filter(Boolean)[0] || '—';
    const emptyMarkup = list.length === 0
      ? (all === 0
        ? `<div class="empty">${icon('router')}<strong>No routers in this workspace yet</strong><p>Pair your first router to start seeing check-ins here, or restore the sample data from Account.</p><a class="btn btn-soft btn-sm" href="#/pair">Pair a router</a></div>`
        : `<div class="empty">${icon('search')}<strong>No routers match those filters</strong><p>Try a shorter search, or switch the status filter back to All statuses.</p><button type="button" class="btn btn-outline-dark btn-sm" data-action="clear-router-filters">Clear filters</button></div>`)
      : '';
    const content = `
      <div class="page-head">
        <div class="page-head-main"><p class="eyebrow eyebrow--light">Network</p><h1>Routers</h1><p class="page-sub">Every EasyWRT router in this workspace, with the last check-in in plain sight.</p></div>
        <div class="page-actions"><a class="btn btn-primary" href="#/pair">${icon('plus')} Pair a router</a></div>
      </div>
      <div class="detail-stats" aria-label="Router summary">
        <div class="detail-stat"><span class="label">Total</span><span class="value">${all}<small> routers</small></span></div>
        <div class="detail-stat"><span class="label">Online</span><span class="value">${online}<small> of ${all}</small></span></div>
        <div class="detail-stat"><span class="label">Offline</span><span class="value">${offline}${paused ? `<small> · ${paused} paused</small>` : ''}</span></div>
        <div class="detail-stat"><span class="label">Latest check-in</span><span class="value" style="font-family:var(--font-mono);font-size:14px">${esc(latest)}</span></div>
      </div>
      <div class="filter-bar" role="search" aria-label="Filter routers">
        <div class="filter-field filter-field--search"><label for="router-search">Search routers</label><div class="search-input">${icon('search')}<input class="input" id="router-search" type="search" placeholder="Name, model, IP, or MAC" value="${esc(state.routerQuery)}" autocomplete="off"></div></div>
        <div class="filter-field"><label for="router-status">Status</label><select class="select" id="router-status"><option value="all"${state.routerStatus === 'all' ? ' selected' : ''}>All statuses</option><option value="online"${state.routerStatus === 'online' ? ' selected' : ''}>Online</option><option value="offline"${state.routerStatus === 'offline' ? ' selected' : ''}>Offline</option><option value="paused"${state.routerStatus === 'paused' ? ' selected' : ''}>Paused</option></select></div>
        <span class="filter-count" id="router-count" aria-live="polite">${esc(routerCounterText())}</span>
      </div>
      <div class="router-grid" id="router-grid"${list.length === 0 ? ' hidden' : ''}>${list.map(renderRouterCard).join('')}</div>
      <div id="router-empty"${list.length !== 0 ? ' hidden' : ''}>${emptyMarkup}</div>
      ${state.baseDeleted ? '' : demoCaption('Sample router fleet · 3 routers seeded for the demo workspace.')}`;
    appShell('routers', 'Routers', content);
  }

  /* ---------------- Router detail ---------------- */
  function ruleRows() {
    return Object.entries(RULES).map(([key, rule]) => `<label class="rule-row" for="rule-${key}"><span class="rule-glyph">${icon(rule.icon)}</span><span class="rule-main"><span class="rule-title">${esc(rule.title)}</span><span class="rule-desc">${esc(rule.desc)}</span></span><input class="switch" type="checkbox" id="rule-${key}" data-rule="${key}"${state.rules[key] ? ' checked' : ''}></label>`).join('');
  }
  function routerTabContent(router, tab) {
    const meta = statusMeta(router.status);
    if (tab === 'overview') {
      const latest = backupsFor(router.id).slice().sort((a, b) => b.createdAt - a.createdAt)[0];
      const speed = state.speedResults[router.id];
      const backupOver = state.backups.length >= currentPlan().limits.backups;
      return `<div class="detail-grid">
        <div class="stack">
          <section class="panel" aria-labelledby="actions-title">
            <div class="panel-head"><div><h2 class="panel-title" id="actions-title">Router actions</h2><p class="panel-sub">Demo actions update this browser workspace only.</p></div></div>
            <div class="action-row"><span class="action-glyph">${icon('gauge')}</span><span class="action-main"><span class="action-title" style="display:block">Speed test</span><span class="action-desc" style="display:block">Measure download, upload, and ping through the current WAN.</span></span><button type="button" class="btn btn-outline-dark btn-sm" data-action="speed-test" data-id="${esc(router.id)}">${icon('play')} ${speed ? 'Run again' : 'Run test'}</button></div>
            <div class="action-row"><span class="action-glyph">${icon('archive')}</span><span class="action-main"><span class="action-title" style="display:block">Create backup</span><span class="action-desc" style="display:block">${backupOver ? 'Your backup slots are full. Delete one or change plan first.' : 'Queue an encrypted config snapshot for this router.'}</span></span><button type="button" class="btn btn-outline-dark btn-sm" data-action="backup-router" data-id="${esc(router.id)}">${icon('plus')} Back up now</button></div>
            <div class="action-row"><span class="action-glyph">${icon(isPaused(router.id) ? 'play' : 'pause')}</span><span class="action-main"><span class="action-title" style="display:block">${isPaused(router.id) ? 'Resume reporting' : 'Pause reporting'}</span><span class="action-desc" style="display:block">${isPaused(router.id) ? 'Let this router send check-ins and DNS snapshots again.' : 'Stop this router sending check-ins and DNS snapshots to the cloud.'}</span></span><button type="button" class="btn btn-outline-dark btn-sm" data-action="toggle-pause" data-id="${esc(router.id)}">${icon(isPaused(router.id) ? 'play' : 'pause')} ${isPaused(router.id) ? 'Resume' : 'Pause'}</button></div>
            <div class="action-row"><span class="action-glyph">${icon('search')}</span><span class="action-main"><span class="action-title" style="display:block">Inspect DNS history</span><span class="action-desc" style="display:block">Open the query log already filtered to this router.</span></span><a class="btn btn-outline-dark btn-sm" href="#/app/logs/dns?router=${esc(router.id)}">Open logs ${icon('arrow-right')}</a></div>
          </section>
          <section class="panel" aria-labelledby="recent-checks-title">
            <div class="panel-head"><div><h2 class="panel-title" id="recent-checks-title">Recent check-ins</h2><p class="panel-sub">Sample cadence for this router</p></div><span class="status-pill ${meta.pill}"><span class="status-dot ${meta.dot}"></span> ${meta.label}</span></div>
            <div class="capacity-row"><div class="capacity-top"><span>Reporting cadence</span><b>${router.status === 'paused' ? 'Paused' : 'Every 60 s'}</b></div><div class="meter meter--mint"><span style="width:${router.status === 'paused' ? '12' : '100'}%"></span></div></div>
            <div class="panel-foot"><span>${icon('clock')} Last check-in: ${esc(router.lastCheckin)}</span><span>${icon('shield')} ${router.status === 'paused' ? 'No new data is being recorded.' : 'HTTPS check-in to EasyWRT Cloud.'}</span></div>
          </section>
        </div>
        <div class="aside-panel-stack">
          <section class="panel" aria-labelledby="facts-title">
            <div class="panel-head"><div><h2 class="panel-title" id="facts-title">Router facts</h2><p class="panel-sub">Sample identity and network details</p></div></div>
            <dl class="fact-list">
              <div class="fact-row"><dt>Model</dt><dd>${esc(router.model)}</dd></div>
              <div class="fact-row"><dt>Router ID</dt><dd class="mono">${esc(router.id)}</dd></div>
              <div class="fact-row"><dt>LAN address</dt><dd class="mono">${esc(router.ip)}</dd></div>
              <div class="fact-row"><dt>MAC address</dt><dd class="mono">${esc(router.mac)}</dd></div>
              <div class="fact-row"><dt>Firmware</dt><dd>${esc(router.firmware)}</dd></div>
              <div class="fact-row"><dt>Uptime</dt><dd>${esc(router.uptime)}</dd></div>
              <div class="fact-row"><dt>Health</dt><dd>${router.status === 'offline' ? '—' : router.status === 'paused' ? 'Paused' : `${router.health}%`}</dd></div>
              <div class="fact-row"><dt>Cloud reporting</dt><dd>${router.status === 'paused' ? 'Paused' : 'Every 60 seconds'}</dd></div>
            </dl>
          </section>
          <section class="panel" aria-labelledby="last-backup-title">
            <div class="panel-head"><div><h2 class="panel-title" id="last-backup-title">Latest backup</h2><p class="panel-sub">${latest ? `${esc(relativeTime(latest.createdAt))} · ${esc(Number(latest.sizeMb).toFixed(1))} MB` : 'No snapshot stored yet'}</p></div></div>
            ${latest ? `<div class="fact-list"><div class="fact-row"><dt>Stored</dt><dd>${esc(fmtDate(latest.createdAt))}</dd></div><div class="fact-row"><dt>Restore</dt><dd>${latest.restoreQueued ? 'Queued' : 'Ready'}</dd></div></div>` : `<div class="empty">${icon('archive')}<strong>No backups yet</strong><p>Create an encrypted config snapshot for ${esc(router.name)}.</p></div>`}
            <div class="panel-foot"><a class="text-link" href="#/app/backups">All backups ${icon('arrow-right')}</a><span>Restore is queued at next check-in.</span></div>
          </section>
        </div>
      </div>`;
    }
    if (tab === 'leases') {
      return `<section class="panel" aria-labelledby="leases-title"><div class="panel-head"><div><h2 class="panel-title" id="leases-title">DHCP leases</h2><p class="panel-sub">Active leases · sample data from the router's lease table</p></div></div>
        <div class="table-wrap"><table class="data"><thead><tr><th scope="col">Hostname</th><th scope="col">IP address</th><th scope="col">MAC address</th><th scope="col">Link</th><th scope="col">Lease</th></tr></thead><tbody>
          ${SAMPLE_LEASES.map((l) => `<tr><td><div class="cell-main"><span class="device-glyph">${icon('users')}</span><span class="cell-main-text"><strong>${esc(l.host)}</strong></span></div></td><td class="mono" style="font-size:11.5px">${esc(l.ip)}</td><td class="mono" style="font-size:11.5px">${esc(l.mac)}</td><td>${esc(l.link)}</td><td>${esc(l.expires)}</td></tr>`).join('')}
        </tbody></table></div>${demoCaption('Sample DHCP leases · not a live lease table.')}</section>`;
    }
    if (tab === 'dns') {
      const rows = getDnsLogs().filter((l) => l.router === router.id).slice(0, 8);
      return `<section class="panel" aria-labelledby="rdns-title"><div class="panel-head"><div><h2 class="panel-title" id="rdns-title">Recent DNS queries</h2><p class="panel-sub">Latest entries handled by ${esc(router.name)}</p></div><a class="text-link" href="#/app/logs/dns?router=${esc(router.id)}">Open in DNS history ${icon('arrow-right')}</a></div>
        ${rows.length === 0 ? `<div class="empty">${icon('search')}<strong>No DNS rows for this router</strong><p>Sample DNS history is only seeded for the three example routers.</p><a class="btn btn-outline-dark btn-sm" href="#/app/logs/dns">Open DNS history</a></div>` : `<div class="table-wrap"><table class="data" style="min-width:640px"><thead><tr><th scope="col">Time</th><th scope="col">Client</th><th scope="col">Domain</th><th scope="col">Type</th><th scope="col">Resolver</th><th scope="col">Status</th></tr></thead><tbody>${rows.map((l) => `<tr><td class="mono" style="font-size:11.5px">${esc(l.ts)}</td><td>${esc(l.client)}</td><td class="dns-domain">${esc(l.domain)}</td><td>${esc(l.type)}</td><td>${esc(l.resolver)}</td><td><span class="status-pill ${l.status === 'allowed' ? '' : 'status-pill--warn'}">${l.status === 'allowed' ? 'Allowed' : 'Blocked'}</span></td></tr>`).join('')}</tbody></table></div>`}
        ${demoCaption('Sample DNS entries · not captured from your network.')}</section>`;
    }
    if (tab === 'backups') {
      const backups = backupsFor(router.id).slice().sort((a, b) => b.createdAt - a.createdAt);
      const over = state.backups.length >= currentPlan().limits.backups;
      return `<section class="panel" aria-labelledby="rbkp-title"><div class="panel-head"><div><h2 class="panel-title" id="rbkp-title">Backups for ${esc(router.name)}</h2><p class="panel-sub">${backups.length} stored · encrypted config snapshots (demo files)</p></div><button type="button" class="btn btn-primary btn-sm" data-action="backup-router" data-id="${esc(router.id)}">${icon('plus')} Create backup</button></div>
        ${over ? `<div class="notice notice--warn">${icon('info')} This workspace has reached its ${esc(currentPlan().name)} backup limit (${currentPlan().limits.backups}). Delete a backup or change plan before adding another.</div>` : ''}
        ${backups.length === 0 ? `<div class="empty">${icon('archive')}<strong>No backups for this router yet</strong><p>Create an encrypted config snapshot to get started.</p></div>` : `<div>${backups.map((b) => renderBackupRow(b, { showRouter: false })).join('')}</div>`}
        <div class="panel-foot"><span>Downloads are readable demo manifests, not router-ready archives.</span><a class="text-link" href="#/app/backups">All backups ${icon('arrow-right')}</a></div>
      </section>`;
    }
    return `<section class="panel" aria-labelledby="rrules-title"><div class="panel-head"><div><h2 class="panel-title" id="rrules-title">Alert rules</h2><p class="panel-sub">These rules apply to every router in this workspace.</p></div><a class="text-link" href="#/app/alerts">Delivery settings ${icon('arrow-right')}</a></div><div>${ruleRows()}</div>${demoCaption('Rule toggles are saved as demo preferences.')}</section>`;
  }

  function renderRouterDetail(id) {
    const router = findRouter(id);
    if (!router) {
      appShell('routers', 'Routers', `<div class="page-head"><div class="page-head-main"><a class="detail-back" href="#/app/routers">${icon('chevron-left')} All routers</a><h1>Router not found</h1><p class="page-sub">That router ID is not part of this demo workspace. It may have been removed with the cloud data.</p></div><div class="page-actions"><a class="btn btn-primary" href="#/app/routers">Back to routers</a></div></div>`);
      return;
    }
    if (detailUI.id !== router.id) detailUI = { id: router.id, tab: 'overview' };
    const tab = detailUI.tab;
    const meta = statusMeta(router.status);
    const speed = state.speedResults[router.id];
    const tabs = [['overview', 'Overview'], ['leases', 'DHCP leases'], ['dns', 'DNS logs'], ['backups', 'Backups'], ['rules', 'Alert rules']];
    const content = `
      <a class="detail-back" href="#/app/routers">${icon('chevron-left')} All routers</a>
      <div class="page-head">
        <div class="page-head-main"><p class="eyebrow eyebrow--light">Routers / ${esc(router.id)}</p><div class="detail-title-row"><h1>${esc(router.name)}</h1><span class="status-pill ${meta.pill}"><span class="status-dot ${meta.dot}"></span> ${meta.label}</span></div><p class="page-sub">${esc(router.model)} · ${esc(router.ip)} · ${router.status === 'paused' ? 'Reporting paused' : `Checked in ${esc(router.lastCheckin)}`}</p></div>
        <div class="page-actions"><button type="button" class="btn btn-primary" data-action="speed-test" data-id="${esc(router.id)}">${icon('gauge')} Run speed test</button><button type="button" class="btn btn-outline-dark" data-action="rename-router" data-id="${esc(router.id)}">Rename</button><button type="button" class="btn btn-outline-dark" data-action="toggle-pause" data-id="${esc(router.id)}">${icon(isPaused(router.id) ? 'play' : 'pause')} ${isPaused(router.id) ? 'Resume reporting' : 'Pause reporting'}</button></div>
      </div>
      <div class="detail-stats">
        <div class="detail-stat"><span class="label">WAN latency</span><span class="value">${esc(router.wan)}</span></div>
        <div class="detail-stat"><span class="label">Uptime</span><span class="value">${esc(router.uptime)}</span></div>
        <div class="detail-stat"><span class="label">Health</span><span class="value">${router.status === 'offline' ? '—' : router.status === 'paused' ? 'Paused' : `${router.health}%`}</span></div>
        <div class="detail-stat"><span class="label">Firmware</span><span class="value">${esc(router.firmware)}</span></div>
      </div>
      ${speed ? `<section class="panel" aria-labelledby="speed-title" style="margin-bottom:16px"><div class="panel-head" style="margin-bottom:0"><div><h2 class="panel-title" id="speed-title">Latest speed test</h2><p class="panel-sub">Demo reading · ${esc(speed.time)} · WAN path at test time</p></div><button type="button" class="btn btn-outline-dark btn-sm" data-action="speed-test" data-id="${esc(router.id)}">${icon('refresh')} Run again</button></div><div class="speed-result"><div class="speed-item"><span class="speed-label">Download</span><span class="speed-value">${speed.down} <small>Mbps</small></span></div><div class="speed-item"><span class="speed-label">Upload</span><span class="speed-value">${speed.up} <small>Mbps</small></span></div><div class="speed-item"><span class="speed-label">Ping</span><span class="speed-value">${speed.ping} <small>ms</small></span></div></div></section>` : ''}
      <div class="tabs" role="tablist" aria-label="Router detail sections">${tabs.map(([key, label]) => `<button type="button" class="tab" role="tab" aria-selected="${tab === key}" data-action="detail-tab" data-id="${esc(router.id)}" data-tab="${key}">${label}</button>`).join('')}</div>
      <div role="tabpanel" aria-label="${esc(tabs.find(([key]) => key === tab)[1])}">${routerTabContent(router, tab)}</div>
      ${demoCaption('Sample router data and demo actions · no commands are sent to your router.')}`;
    appShell('routers', `Routers / ${router.name}`, content);
  }

  /* ---------------- DNS history ---------------- */
  function filteredDns() {
    const q = state.dnsQuery.trim().toLowerCase();
    return getDnsLogs().filter((l) => {
      const haystack = `${l.client} ${l.ip} ${l.domain} ${l.type} ${l.resolver}`.toLowerCase();
      const matchesQuery = !q || haystack.includes(q);
      const matchesRouter = state.dnsRouter === 'all' || l.router === state.dnsRouter;
      const matchesStatus = state.dnsStatus === 'all' || l.status === state.dnsStatus;
      return matchesQuery && matchesRouter && matchesStatus;
    });
  }
  function dnsTableRowsHtml() {
    const list = filteredDns();
    const total = getDnsLogs().length;
    if (total === 0) {
      return `<tr><td colspan="7"><div class="empty">${icon('search')}<strong>No DNS history in this workspace</strong><p>Pair a router to start collecting DNS queries, or restore the sample data from Account to explore these logs again.</p><a class="btn btn-outline-dark btn-sm" href="#/app/account">Open Account</a></div></td></tr>`;
    }
    if (list.length === 0) {
      return `<tr><td colspan="7"><div class="empty">${icon('search')}<strong>No queries match those filters</strong><p>Try a different domain or client, or clear the filters.</p><button type="button" class="btn btn-outline-dark btn-sm" data-action="dns-clear-filters">Clear filters</button></div></td></tr>`;
    }
    return list.map((l) => {
      const r = routerByIdAny(l.router);
      return `<tr><td class="mono" style="font-size:11.5px;white-space:nowrap">${esc(l.ts)}</td><td><div class="cell-main-text"><strong>${esc(l.client)}</strong><small>${esc(l.ip)}</small></div></td><td class="dns-domain">${esc(l.domain)}</td><td>${esc(l.type)}</td><td><a class="text-link" href="#/app/routers/${esc(l.router)}">${esc(r ? r.name : l.router)}</a></td><td>${esc(l.resolver)}</td><td><span class="status-pill ${l.status === 'allowed' ? '' : 'status-pill--warn'}">${l.status === 'allowed' ? 'Allowed' : 'Blocked'}</span></td></tr>`;
    }).join('');
  }
  function dnsCountText() { return `${filteredDns().length} of ${getDnsLogs().length} entries`; }
  function updateDnsTable() {
    const body = document.getElementById('dns-table-body');
    const count = document.getElementById('dns-count');
    if (!body) return;
    setTableRows(body, dnsTableRowsHtml());
    if (count) count.textContent = dnsCountText();
  }
  function renderDnsPage(params) {
    const routerParam = params.get('router');
    if (routerParam && getRouters().some((r) => r.id === routerParam)) {
      state.dnsRouter = routerParam; save();
      history.replaceState(null, '', location.pathname + location.search + '#/app/logs/dns');
    }
    const routers = getRouters();
    const content = `
      <div class="page-head">
        <div class="page-head-main"><p class="eyebrow eyebrow--light">Cloud</p><h1>DNS history</h1><p class="page-sub">Every DNS question the routers forwarded, with the client, resolver, and decision attached.</p></div>
        <div class="page-actions"><button type="button" class="btn btn-outline-dark" data-action="export-dns">${icon('download')} Export JSON</button></div>
      </div>
      <section class="panel" aria-labelledby="dns-log-title">
        <div class="panel-head"><div><h2 class="panel-title" id="dns-log-title">Query log</h2><p class="panel-sub">${esc(currentPlan().name)} keeps ${currentPlan().limits.historyDays} days of DNS history · sample entries</p></div></div>
        <div class="filter-bar" role="search" aria-label="Filter DNS history">
          <div class="filter-field filter-field--search"><label for="dns-search">Search</label><div class="search-input">${icon('search')}<input class="input" id="dns-search" type="search" placeholder="Domain, client, IP, or resolver" value="${esc(state.dnsQuery)}" autocomplete="off"></div></div>
          <div class="filter-field"><label for="dns-router">Router</label><select class="select" id="dns-router"><option value="all"${state.dnsRouter === 'all' ? ' selected' : ''}>All routers</option>${routers.map((r) => `<option value="${esc(r.id)}"${state.dnsRouter === r.id ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>
          <div class="filter-field"><label for="dns-status">Decision</label><select class="select" id="dns-status"><option value="all"${state.dnsStatus === 'all' ? ' selected' : ''}>All decisions</option><option value="allowed"${state.dnsStatus === 'allowed' ? ' selected' : ''}>Allowed</option><option value="blocked"${state.dnsStatus === 'blocked' ? ' selected' : ''}>Blocked</option></select></div>
          <span class="filter-count" id="dns-count" aria-live="polite">${esc(dnsCountText())}</span>
        </div>
        <div class="table-wrap"><table class="data" style="min-width:860px"><thead><tr><th scope="col">Time</th><th scope="col">Client</th><th scope="col">Domain</th><th scope="col">Type</th><th scope="col">Router</th><th scope="col">Resolver</th><th scope="col">Decision</th></tr></thead><tbody id="dns-table-body">${dnsTableRowsHtml()}</tbody></table></div>
        ${demoCaption('Sample DNS entries · not captured from your network.')}
      </section>`;
    appShell('logs', 'DNS history', content);
  }

  /* ---------------- Backups ---------------- */
  function renderBackupRow(b, { showRouter = true } = {}) {
    const router = routerByIdAny(b.routerId);
    const routerName = router ? router.name : b.routerId;
    return `<div class="backup-row">
      <span class="backup-glyph">${icon('archive')}</span>
      <div class="backup-main"><strong>${esc(showRouter ? `${routerName} · config snapshot` : 'Config snapshot')}</strong><span>${esc(fmtDate(b.createdAt))} · ${esc(timeFmt.format(new Date(b.createdAt)))} · ${esc(Number(b.sizeMb).toFixed(1))} MB${showRouter ? ` · ${esc(routerName)}` : ''}</span>${b.restoreQueued ? '<span class="status-pill status-pill--warn" style="justify-self:start;margin-top:4px">Restore queued</span>' : ''}</div>
      <div class="backup-actions">
        <button type="button" class="btn btn-outline-dark btn-sm" data-action="backup-download" data-id="${esc(b.id)}">${icon('download')} Download</button>
        <button type="button" class="btn btn-outline-dark btn-sm" data-action="backup-restore" data-id="${esc(b.id)}">${icon('refresh')} Restore</button>
        <button type="button" class="btn btn-danger-outline btn-sm" data-action="backup-delete" data-id="${esc(b.id)}">${icon('trash')} Delete</button>
      </div>
    </div>`;
  }

  function renderBackups() {
    const usage = planUsage();
    const backups = state.backups.slice().sort((a, b) => b.createdAt - a.createdAt);
    const latest = backups[0];
    const content = `
      <div class="page-head">
        <div class="page-head-main"><p class="eyebrow eyebrow--light">Cloud</p><h1>Backups</h1><p class="page-sub">Encrypted router config snapshots, stored and ready when a router needs to be rebuilt.</p></div>
        <div class="page-actions"><button type="button" class="btn btn-primary" data-action="backup-open" data-router="">${icon('plus')} Create backup</button></div>
      </div>
      <div class="detail-stats">
        <div class="detail-stat"><span class="label">Stored backups</span><span class="value">${usage.backups}<small> / ${usage.limits.backups} slots</small></span></div>
        <div class="detail-stat"><span class="label">Total size</span><span class="value">${totalBackupMb().toFixed(1)}<small> MB</small></span></div>
        <div class="detail-stat"><span class="label">Latest upload</span><span class="value" style="font-family:var(--font-mono);font-size:14px">${latest ? esc(relativeTime(latest.createdAt)) : '—'}</span></div>
        <div class="detail-stat"><span class="label">Plan</span><span class="value">${esc(currentPlan().name)}</span></div>
      </div>
      ${usage.backupOver ? `<div class="notice notice--warn" role="status">${icon('alert')} <div><strong>Over the backup limit.</strong> This workspace has ${usage.backups} backups on ${esc(currentPlan().name)} (limit ${usage.limits.backups}). Delete one or choose a larger plan.</div></div>` : ''}
      <div class="detail-grid">
        <section class="panel" aria-labelledby="stored-backups-title">
          <div class="panel-head"><div><h2 class="panel-title" id="stored-backups-title">Stored backups</h2><p class="panel-sub">${usage.backups} snapshot${usage.backups === 1 ? '' : 's'} · newest first · demo data</p></div><span class="status-pill status-pill--trial">${icon('lock')} Encrypted at rest</span></div>
          ${backups.length === 0 ? `<div class="empty">${icon('archive')}<strong>No backups stored</strong><p>Create an encrypted snapshot from the button above, or restore the sample workspace from Account.</p><button type="button" class="btn btn-soft btn-sm" data-action="backup-open" data-router="">Create a backup</button></div>` : `<div>${backups.map((b) => renderBackupRow(b, { showRouter: true })).join('')}</div>`}
          <div class="panel-foot"><span>Downloads are readable demo manifests, not router-ready encrypted archives.</span><span>Restore queues for the next check-in.</span></div>
        </section>
        <div class="stack">
          <section class="panel" aria-labelledby="backup-primer-title">
            <div class="panel-head"><div><h2 class="panel-title" id="backup-primer-title">What a backup does</h2><p class="panel-sub">The workflow in plain English</p></div></div>
            <div class="action-row"><span class="action-glyph">${icon('archive')}</span><div class="action-main"><div class="action-title">1. Router builds a config snapshot</div><div class="action-desc">Wi-Fi, network, DHCP, firewall, and VPN settings are collected on the router.</div></div></div>
            <div class="action-row"><span class="action-glyph">${icon('lock')}</span><div class="action-main"><div class="action-title">2. It is encrypted and uploaded</div><div class="action-desc">The snapshot leaves the router encrypted, over its outgoing HTTPS check-in.</div></div></div>
            <div class="action-row"><span class="action-glyph">${icon('refresh')}</span><div class="action-main"><div class="action-title">3. Restore plugs back in</div><div class="action-desc">Choose a backup and the restore is queued for that router's next check-in.</div></div></div>
            ${demoCaption('Demo backups are stored in your browser only and contain no real router secrets.')}
          </section>
          <section class="panel" aria-labelledby="backup-tips-title">
            <div class="panel-head"><div><h2 class="panel-title" id="backup-tips-title">Good to know</h2></div></div>
            <ul class="primer-list"><li>${icon('check')} ${esc(currentPlan().name)} includes ${currentPlan().limits.backups} backup slot${currentPlan().limits.backups === 1 ? '' : 's'}.</li><li>${icon('check')} Backups are counted per stored snapshot, not per router.</li><li>${icon('check')} Deleting a backup removes it from cloud storage permanently; the router keeps its running config.</li></ul>
          </section>
        </div>
      </div>`;
    appShell('backups', 'Backups', content);
  }

  /* ---------------- Alerts ---------------- */
  function channelFieldHidden(channel, wanted) { return channel === wanted ? '' : ' hidden'; }
  function renderAlerts() {
    const open = openAlerts();
    const resolved = resolvedAlerts();
    const alertRow = (a, isResolved) => {
      const dot = a.severity === 'critical' ? 'status-dot--off' : a.severity === 'warning' ? 'status-dot--warn' : 'status-dot--info';
      const pill = a.severity === 'critical' ? 'status-pill--off' : a.severity === 'warning' ? 'status-pill--warn' : 'status-pill--info';
      return `<div class="alert-row"><span class="status-dot ${dot}" style="margin-top:5px"></span><div class="alert-main"><div class="alert-title">${esc(a.title)}</div><div class="alert-detail">${esc(a.detail)}</div><span class="alert-time">${esc(a.time)}</span></div><span class="status-pill ${pill}">${titleCase(a.severity)}</span>${isResolved ? `<button type="button" class="btn btn-soft btn-sm" data-action="reopen-alert" data-id="${esc(a.id)}">Reopen</button>` : `<button type="button" class="btn btn-outline-dark btn-sm" data-action="resolve-alert" data-id="${esc(a.id)}">Resolve</button>`}</div>`;
    };
    const content = `
      <div class="page-head">
        <div class="page-head-main"><p class="eyebrow eyebrow--light">Network</p><h1>Alerts</h1><p class="page-sub">${open.length} open · ${resolved.length} resolved. Rules and delivery preferences for this demo workspace.</p></div>
      </div>
      <div class="alerts-grid">
        <div class="stack">
          <section class="panel" aria-labelledby="open-alerts-title">
            <div class="panel-head"><div><h2 class="panel-title" id="open-alerts-title">Open alerts</h2><p class="panel-sub">Sample notifications for the demo workspace</p></div><span class="status-pill ${open.length ? 'status-pill--warn' : ''}">${open.length} open</span></div>
            ${open.length === 0 ? `<div class="empty">${icon('check-circle')}<strong>All clear</strong><p>No open alerts. Reopen one below to bring it back into the queue.</p></div>` : `<div class="alert-list">${open.map((a) => alertRow(a, false)).join('')}</div>`}
            ${demoCaption('Alert rows are samples. Resolving one updates this browser workspace.')}
          </section>
          ${resolved.length ? `<section class="panel" aria-labelledby="resolved-alerts-title"><div class="panel-head"><div><h2 class="panel-title" id="resolved-alerts-title">Recently resolved</h2><p class="panel-sub">Kept here so nothing disappears without a trace</p></div></div><div class="alert-list">${resolved.map((a) => alertRow(a, true)).join('')}</div></section>` : ''}
        </div>
        <div class="stack">
          <section class="panel" aria-labelledby="alert-rules-title">
            <div class="panel-head"><div><h2 class="panel-title" id="alert-rules-title">Alert rules</h2><p class="panel-sub">Choose what the cloud should flag</p></div></div>
            <div>${ruleRows()}</div>
            <div class="panel-foot"><span>Changes save instantly as demo preferences.</span></div>
          </section>
          <section class="panel" aria-labelledby="channel-title">
            <div class="panel-head"><div><h2 class="panel-title" id="channel-title">Alert delivery</h2><p class="panel-sub">Current channel: ${esc(channelDescription())}</p></div></div>
            <div class="notice notice--success" id="channel-saved" role="status"${state.channelNotice ? '' : ' hidden'}>${icon('check-circle')} ${esc(state.channelNotice || '')}</div>
            <div class="notice notice--error" id="channel-error" role="alert" hidden></div>
            <form class="channel-form" id="channel-form" novalidate>
              <div class="channel-grid" role="radiogroup" aria-label="Alert delivery channel">
                <label class="channel-option"><input type="radio" name="alert-channel" value="in_app"${state.channel === 'in_app' ? ' checked' : ''}><span><strong>In-app</strong><small>Show alerts in the console bell menu.</small></span></label>
                <label class="channel-option"><input type="radio" name="alert-channel" value="email"${state.channel === 'email' ? ' checked' : ''}><span><strong>Email</strong><small>Send to one operations address.</small></span></label>
                <label class="channel-option"><input type="radio" name="alert-channel" value="webhook"${state.channel === 'webhook' ? ' checked' : ''}><span><strong>Webhook</strong><small>POST JSON to an HTTPS endpoint.</small></span></label>
              </div>
              <div class="field" id="channel-email-field"${channelFieldHidden(state.channel, 'email')}>
                <label for="channel-email">Email address</label>
                <input class="input" id="channel-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="ops@example.com" value="${esc(state.channelConfig.email || '')}" aria-describedby="channel-email-error">
                <span class="field-error" id="channel-email-error" role="alert"></span>
              </div>
              <div class="field" id="channel-webhook-field"${channelFieldHidden(state.channel, 'webhook')}>
                <label for="channel-webhook">Webhook URL</label>
                <input class="input" id="channel-webhook" name="webhook" type="url" inputmode="url" autocomplete="url" placeholder="https://hooks.example.com/easywrt" value="${esc(state.channelConfig.webhook || '')}" aria-describedby="channel-webhook-error">
                <span class="field-error" id="channel-webhook-error" role="alert"></span>
              </div>
              <div class="form-actions"><button type="submit" class="btn btn-primary">Save channel</button></div>
            </form>
            ${demoCaption('Demo preference only — this build does not send email or webhook requests.')}
          </section>
        </div>
      </div>`;
    appShell('alerts', 'Alerts', content);
  }

  /* ---------------- Billing ---------------- */
  function invoiceTitle(inv) {
    return `${PLANS[inv.plan].name} · ${titleCase(inv.term)}`;
  }
  function renderBilling(params) {
    const sub = currentSub();
    const plan = currentPlan();
    const usage = planUsage();
    const cur = state.prefs.currency;
    const term = state.prefs.billingTerm;
    const days = trialDaysLeft();
    const invoices = state.invoices.slice().sort((a, b) => b.ts - a.ts);
    const trialBlock = sub.status === 'trial'
      ? `<div class="trial-meter"><div class="meter meter--amber"><span style="width:${clampPct(((14 - days) / 14) * 100)}"></span></div><div class="trial-caption"><span>${Math.min(14, 14 - days)} of 14 days used</span><span>${days} day${days === 1 ? '' : 's'} left</span></div></div>`
      : '';
    const planCards = PLAN_IDS.map((id) => {
      const p = PLANS[id];
      const isCurrent = sub.plan === id;
      const isUpgrade = PLAN_IDS.indexOf(id) > PLAN_IDS.indexOf(sub.plan);
      let cta;
      if (isCurrent) cta = '<button type="button" class="btn btn-outline-dark" disabled>Current plan</button>';
      else if (id === 'starter') cta = '<button type="button" class="btn btn-outline-dark" data-action="switch-starter">Switch to Starter</button>';
      else cta = `<button type="button" class="btn ${id === 'plus' ? 'btn-primary' : 'btn-outline-dark'}" data-action="open-checkout" data-plan="${id}" data-term="${term}">${isUpgrade ? 'Upgrade to' : 'Switch to'} ${esc(p.name)}</button>`;
      return `<article class="plan-card${id === 'plus' ? ' is-featured' : ''}${isCurrent ? ' is-current' : ''}">
        <div class="plan-head"><span class="plan-name">${esc(p.name)}</span>${isCurrent ? '<span class="plan-badge">Current</span>' : id === 'plus' ? '<span class="plan-badge">Most popular</span>' : ''}</div>
        <div class="plan-price-row"><span class="plan-price">${formatMoney(priceOf(id, cur, term), cur)}</span><span class="plan-cadence">${cadenceOf(id, term)}</span></div>
        <p class="plan-note">${esc(p.note)}</p>
        <ul class="plan-features">${p.features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>
        ${cta}
      </article>`;
    }).join('');
    const paymentCard = state.payment
      ? `<div class="payment-card"><span class="payment-glyph">${icon('credit-card')}</span><span class="payment-main"><strong>Visa ending ${esc(state.payment.last4)}</strong><span>Expires ${esc(state.payment.exp)} · demo payment method</span></span><button type="button" class="btn btn-outline-dark btn-sm" data-action="payment-modal">Replace</button></div>`
      : `<div class="payment-card"><span class="payment-glyph">${icon('credit-card')}</span><span class="payment-main"><strong>No payment method on file</strong><span>Add one before the trial ends to keep EasyWRT Plus.</span></span><button type="button" class="btn btn-outline-dark btn-sm" data-action="payment-modal">Add method</button></div>`;
    const invoiceRows = invoices.length === 0
      ? `<div class="empty">${icon('file-text')}<strong>No invoices yet</strong><p>Your trial has not been charged. Simulated payments will appear here as demo receipts.</p></div>`
      : invoices.map((inv) => `<div class="invoice-row"><span class="backup-glyph">${icon('file-text')}</span><span class="invoice-main"><strong>${esc(invoiceTitle(inv))}</strong><span>${esc(fmtDate(inv.ts))} · ${inv.status === 'sample' ? 'Sample invoice · not charged' : 'Simulated payment (demo)'}</span></span><span class="status-pill ${inv.status === 'sample' ? 'status-pill--neutral' : ''}">${inv.status === 'sample' ? 'Sample' : 'Demo'}</span><span class="invoice-amount">${formatMoney(inv.amount, inv.currency)}</span><button type="button" class="icon-button icon-button--light" data-action="invoice-download" data-id="${esc(inv.id)}" aria-label="Download invoice ${esc(inv.id)}" title="Download invoice">${icon('download')}</button></div>`).join('');
    const content = `
      <div class="page-head">
        <div class="page-head-main"><p class="eyebrow eyebrow--light">Workspace</p><h1>Billing</h1><p class="page-sub">Your plan, trial status, usage, payment method, and receipts in one place.</p></div>
      </div>
      <section class="panel" aria-labelledby="current-plan-title">
        <div class="current-plan">
          <div class="current-plan-main"><p class="eyebrow eyebrow--light">Current plan</p><div class="current-title"><h2 id="current-plan-title">${esc(plan.name)}</h2>${subStatusPill()}</div><p class="page-sub">${sub.status === 'trial' ? `Full access during your 14-day trial. Trial ends ${esc(fmtDate(planEndsAt()))}${days === 0 ? ' — choose a plan to continue.' : '.'}` : sub.plan === 'starter' ? 'Free forever. 1 router, 1 backup, and 7 days of DNS history.' : `Active on ${esc(term)} billing · ${formatMoney(priceOf(sub.plan, cur, term), cur)} ${cadenceOf(sub.plan, term)}.`}</p>${trialBlock}</div>
          <div class="current-actions">${sub.plan !== 'starter' ? `<button type="button" class="btn btn-danger-outline" data-action="cancel-plan">${sub.status === 'trial' ? 'Cancel trial' : 'Cancel paid plan'}</button>` : ''}<button type="button" class="btn btn-outline-dark" data-action="scroll-section" data-target="plans-panel">Compare plans</button></div>
        </div>
      </section>
      <section class="panel plans-panel" id="plans-panel" aria-labelledby="plans-panel-title" tabindex="-1">
        <div class="panel-head"><div><h2 class="panel-title" id="plans-panel-title">Plans &amp; billing period</h2><p class="plans-head-sub">Choose the smallest plan that fits. Changes take effect immediately in this demo.</p></div><div class="billing-controls"><div class="segmented" role="group" aria-label="Billing period">${[['monthly', 'Monthly'], ['yearly', 'Yearly · 2 months free']].map(([v, l]) => `<button type="button" class="seg-btn${term === v ? ' is-active' : ''}" data-action="pref-set" data-key="billingTerm" data-value="${v}" aria-pressed="${term === v}">${l}</button>`).join('')}</div><div class="segmented" role="group" aria-label="Currency">${[['USD', 'USD $'], ['INR', 'INR ₹']].map(([v, l]) => `<button type="button" class="seg-btn${cur === v ? ' is-active' : ''}" data-action="pref-set" data-key="currency" data-value="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div></div></div>
        <div class="plan-grid">${planCards}</div>
        <div class="panel-foot"><span>${cur === 'INR' ? 'Prices shown in Indian rupees.' : 'Prices shown in US dollars.'} ${term === 'yearly' ? 'Yearly plans bill ten months for twelve.' : 'Monthly plans can be cancelled at any time.'}</span><span>Tax is not calculated in this demo.</span></div>
        ${demoCaption('Checkout, payment methods, and invoices are simulated. No charge is made.')}
      </section>
      <div class="billing-grid">
        <div class="stack">
          <section class="panel" aria-labelledby="payment-title"><div class="panel-head"><div><h2 class="panel-title" id="payment-title">Payment method</h2><p class="panel-sub">Used when a trial becomes a paid plan</p></div></div>${paymentCard}<div class="panel-foot"><span>Demo methods never collect real card details.</span></div></section>
          <section class="panel" aria-labelledby="invoices-title"><div class="panel-head"><div><h2 class="panel-title" id="invoices-title">Invoices</h2><p class="panel-sub">Sample receipts and simulated payments</p></div></div>${invoiceRows}<div class="panel-foot"><span>Invoice downloads are plain-text demo receipts, not tax documents.</span></div></section>
        </div>
        <div class="stack">
          <section class="panel" aria-labelledby="usage-title"><div class="panel-head"><div><h2 class="panel-title" id="usage-title">Plan usage</h2><p class="panel-sub">Current workspace against ${esc(plan.name)}</p></div></div>
            <div class="capacity-row"><div class="capacity-top"><span>Routers</span><b>${usage.routers} / ${usage.limits.routers}</b></div><div class="meter ${usage.routerOver ? 'meter--amber' : ''}"><span style="width:${clampPct(usage.routerPct)}"></span></div></div>
            ${capacityRow('Backups', `${usage.backups} / ${usage.limits.backups}`, usage.backupPct, `meter--mint${usage.backupOver ? ' meter--amber' : ''}`)}
            ${capacityRow('DNS history window', `${usage.limits.historyDays} days`, 100)}
            <div class="capacity-row"><div class="capacity-top"><span>Alert delivery</span><b>${esc(channelDescription())}</b></div></div>
            ${usage.routerOver || usage.backupOver ? `<div class="notice notice--warn">${icon('info')} One or more counts are above this plan's limits. Delete items or choose a larger plan.</div>` : ''}
            <div class="panel-foot"><a class="text-link" href="#/app/backups">Review backups ${icon('arrow-right')}</a><span>${esc(plan.name)} · ${subStatusPill()}</span></div>
          </section>
          <section class="panel" aria-labelledby="counts-title"><div class="panel-head"><div><h2 class="panel-title" id="counts-title">What counts against a plan</h2></div></div><ul class="primer-list"><li>${icon('check')} Each paired router takes one router slot.</li><li>${icon('check')} Each stored config snapshot takes one backup slot.</li><li>${icon('check')} DNS history is limited by look-back window, not by query volume.</li></ul></section>
        </div>
      </div>`;
    appShell('billing', 'Billing', content);
    const requested = params ? params.get('plan') : null;
    const wantsCheckout = params && params.get('checkout') === '1';
    if (requested && wantsCheckout && ['plus', 'pro'].includes(requested)) {
      history.replaceState(null, '', location.pathname + location.search + '#/app/billing');
      openCheckout(requested, state.prefs.billingTerm);
    }
  }

  /* ---------------- Account ---------------- */
  function passwordFor(email) {
    const key = String(email || '').toLowerCase();
    if (runtimePasswords[key]) return runtimePasswords[key];
    if (key === DEMO.email) return DEMO.password;
    return null;
  }
  function renderAccount() {
    const account = state.account;
    const ws = workspaceFor(account);
    const plan = currentPlan();
    const sub = currentSub();
    const hasCloudData = getRouters().length > 0 || state.backups.length > 0 || getDnsLogs().length > 0;
    const content = `
      <div class="page-head">
        <div class="page-head-main"><p class="eyebrow eyebrow--light">Workspace</p><h1>Account</h1><p class="page-sub">Your identity, password, and the controls for everything this workspace stores.</p></div>
        <div class="page-actions"><a class="btn btn-outline-dark" href="#/pair">${icon('plus')} Pair a router</a></div>
      </div>
      <div class="account-grid">
        <div class="stack">
          <section class="panel" aria-labelledby="profile-title">
            <div class="panel-head"><div><h2 class="panel-title" id="profile-title">Profile</h2><p class="panel-sub">Shown across the console</p></div></div>
            <div class="profile-head"><span class="avatar-lg" aria-hidden="true">${esc(initials(account.name))}</span><span class="profile-head-text"><strong>${esc(account.name)}</strong><span>${esc(account.email)} · ${esc(ws.name)}</span></span></div>
            <form id="profile-form" novalidate>
              <div class="notice notice--error" id="profile-error" role="alert" hidden></div>
              <div class="field"><label for="profile-name">Name</label><input class="input" id="profile-name" name="name" type="text" autocomplete="name" value="${esc(account.name)}" aria-describedby="profile-name-error" required><span class="field-error" id="profile-name-error" role="alert"></span></div>
              <div class="field"><label for="profile-email">Email</label><input class="input" id="profile-email" name="email" type="email" inputmode="email" autocomplete="email" value="${esc(account.email)}" aria-describedby="profile-email-error" required><span class="field-error" id="profile-email-error" role="alert"></span></div>
              <button type="submit" class="btn btn-primary">Save profile</button>
            </form>
            <div class="panel-foot"><span>Stored in this browser only. No email verification is sent.</span></div>
          </section>
          <section class="panel" aria-labelledby="password-title">
            <div class="panel-head"><div><h2 class="panel-title" id="password-title">Change password</h2><p class="panel-sub">Demo mode: changes last for this browser session</p></div></div>
            <form id="password-form" class="account-password-form" novalidate>
              <div class="notice notice--error" id="password-error" role="alert" hidden></div>
              <div class="field"><label for="current-password">Current password</label><input class="input" id="current-password" name="current" type="password" autocomplete="current-password" aria-describedby="current-password-error" required><span class="field-error" id="current-password-error" role="alert"></span></div>
              <div class="field"><label for="new-password">New password</label><input class="input" id="new-password" name="next" type="password" autocomplete="new-password" minlength="8" placeholder="At least 8 characters" aria-describedby="new-password-error" required><span class="field-error" id="new-password-error" role="alert"></span></div>
              <div class="field"><label for="confirm-password">Confirm new password</label><input class="input" id="confirm-password" name="confirm" type="password" autocomplete="new-password" aria-describedby="confirm-password-error" required><span class="field-error" id="confirm-password-error" role="alert"></span></div>
              <button type="submit" class="btn btn-outline-dark">Update password</button>
            </form>
            <div class="panel-foot"><span>Passwords are never stored in localStorage. A page reload restores demo sign-in rules.</span></div>
          </section>
          <section class="panel danger-panel" aria-labelledby="data-title">
            <div class="panel-head"><div><h2 class="panel-title" id="data-title">Your data</h2><p class="panel-sub">Export or remove what EasyWRT Cloud keeps for this workspace.</p></div></div>
            <div class="data-actions">
              <div class="data-action-row"><div class="data-action-main"><strong>Export workspace data</strong><span>Download routers, DNS history, backups, and account details as JSON (demo sample).</span></div><button type="button" class="btn btn-outline-dark btn-sm" data-action="export-account">${icon('download')} Export JSON</button></div>
              <div class="data-action-row"><div class="data-action-main"><strong>Delete cloud data</strong><span>Remove routers, DNS history, backups, and alert state from this demo workspace. Your account and billing stay.</span></div><button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-cloud"${hasCloudData ? '' : ' disabled'}>${icon('trash')} Delete cloud data</button></div>
              ${state.baseDeleted ? `<div class="data-action-row"><div class="data-action-main"><strong>Restore sample data</strong><span>Bring back the three example routers, DNS history, alerts, and backups.</span></div><button type="button" class="btn btn-soft btn-sm" data-action="restore-sample">${icon('refresh')} Restore sample data</button></div>` : ''}
            </div>
            <div class="panel-foot"><span>Deleting cloud data never touches a physical router; it keeps forwarding traffic.</span></div>
          </section>
        </div>
        <div class="stack">
          <section class="panel" aria-labelledby="session-title">
            <div class="panel-head"><div><h2 class="panel-title" id="session-title">Session &amp; workspace</h2><p class="panel-sub">A quick receipt of where you are</p></div></div>
            <dl class="fact-list">
              <div class="fact-row"><dt>Signed in as</dt><dd>${esc(account.email)}</dd></div>
              <div class="fact-row"><dt>Workspace</dt><dd>${esc(ws.name)}</dd></div>
              <div class="fact-row"><dt>Plan</dt><dd>${esc(plan.name)} · ${esc(sub.status === 'trial' ? `${trialDaysLeft()} day${trialDaysLeft() === 1 ? '' : 's'} left in trial` : sub.status)}</dd></div>
              <div class="fact-row"><dt>Stay signed in</dt><dd>${state.sessionOnly ? 'This tab only' : 'Remembered on this browser'}</dd></div>
              <div class="fact-row"><dt>Data location</dt><dd>This browser's local storage</dd></div>
              <div class="fact-row"><dt>Build</dt><dd>Interactive front-end demo</dd></div>
            </dl>
            <div class="section-actions" style="margin-top:22px"><button type="button" class="btn btn-outline-dark btn-block" data-action="signout">${icon('log-out')} Sign out</button></div>
            <div class="panel-foot"><a class="text-link" href="#/app/billing">Open billing ${icon('arrow-right')}</a><a class="text-link" href="#/terms">Read demo terms ${icon('arrow-right')}</a></div>
          </section>
          <section class="panel" aria-labelledby="demo-account-title">
            <div class="panel-head"><div><h2 class="panel-title" id="demo-account-title">About this demo</h2></div></div>
            <ul class="primer-list"><li>${icon('check')} Everything you change here stays in this browser; clear site data for a clean slate.</li><li>${icon('check')} Router data, DNS rows, alerts, and charts are labelled sample values.</li><li>${icon('check')} No real credentials, payment details, or router commands are sent anywhere.</li></ul>
          </section>
        </div>
      </div>`;
    appShell('account', 'Account', content);
  }

  /* ---------------- Checkout, backups, modals ---------------- */
  function nextInvoiceId() {
    const ids = new Set(state.invoices.map((i) => i.id));
    let n = 1;
    while (ids.has(`INV-DEMO-${String(n).padStart(3, '0')}`)) n += 1;
    return `INV-DEMO-${String(n).padStart(3, '0')}`;
  }
  function nextBackupId() {
    const ids = new Set(state.backups.map((b) => b.id));
    let n = 1;
    while (ids.has(`bkp-${String(n).padStart(2, '0')}`)) n += 1;
    return `bkp-${String(n).padStart(2, '0')}`;
  }
  function openCheckout(planId, term = 'monthly') {
    const plan = PLANS[planId];
    if (!plan || planId === 'starter') return;
    const cur = state.prefs.currency;
    const amount = priceOf(planId, cur, term);
    const isTrial = currentSub().status === 'trial';
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">Demo checkout</p>
      <h2 id="modal-title">${isTrial ? 'Switch to' : 'Choose'} ${esc(plan.name)}</h2>
      <p class="modal-copy">${isTrial ? 'Keep the trial days you have left and change plans now. No card is charged in this demo.' : `Move this workspace to ${esc(plan.name)} now. This creates a simulated ${esc(term)} invoice; no real payment is taken.`}</p>
      <div class="checkout-summary"><div><span>${esc(plan.name)} · ${esc(titleCase(term))}</span><small>${isTrial ? 'Trial days stay unchanged' : 'Simulated payment (demo)'}</small></div><strong>${formatMoney(amount, cur)}<small>${cadenceOf(planId, term)}</small></strong></div>
      <ul class="check-list"><li>${icon('check')} ${esc(plan.features[0])} and ${esc(plan.features[1])}</li><li>${icon('check')} ${esc(plan.features[2])}</li><li>${icon('check')} ${esc(plan.features[3])}</li></ul>
      <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Not now</button><button type="button" class="btn btn-primary" data-action="confirm-checkout" data-plan="${esc(planId)}" data-term="${esc(term)}">${isTrial ? 'Switch plan' : 'Confirm demo payment'} ${icon('arrow-right')}</button></div>`);
  }
  function confirmCheckout(planId, term) {
    const plan = PLANS[planId];
    if (!plan || planId === 'starter' || !['monthly', 'yearly'].includes(term)) return;
    const wasTrial = currentSub().status === 'trial';
    state.sub.plan = planId;
    if (wasTrial) {
      state.sub.status = 'trial';
      toast(`Plan changed to ${plan.name}. Trial days unchanged — no charge was made.`);
    } else {
      state.sub.status = 'active';
      const cur = state.prefs.currency;
      state.invoices.unshift({ id: nextInvoiceId(), ts: Date.now(), plan: planId, term, currency: cur, amount: priceOf(planId, cur, term), status: 'demo' });
      toast(`You are now on ${plan.name}. A simulated invoice was added.`);
    }
    save(); closeModal(); renderRoute();
  }
  function openSwitchStarter() {
    const usage = planUsage();
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">Plan change</p>
      <h2 id="modal-title">Switch to Starter?</h2>
      <p class="modal-copy">Starter is free forever: 1 router, 1 encrypted backup, and 7 days of DNS history. No charge is ever made on this plan.</p>
      ${usage.routers > 1 || usage.backups > 1 ? `<div class="notice notice--warn">${icon('info')} <div>Your workspace currently has ${usage.routers} router${usage.routers === 1 ? '' : 's'} and ${usage.backups} backup${usage.backups === 1 ? '' : 's'}. Existing data stays, but nothing above the Starter limits can be added until you delete items or upgrade.</div></div>` : ''}
      <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Stay on ${esc(currentPlan().name)}</button><button type="button" class="btn btn-primary" data-action="confirm-switch-starter">Switch to Starter</button></div>`);
  }
  function confirmSwitchStarter() {
    state.sub.plan = 'starter'; state.sub.status = 'active'; save(); closeModal(); renderRoute(); toast('Switched to Starter. No charge was made.', 'info');
  }
  function openCancelModal() {
    if (currentSub().plan === 'starter') { toast('Starter is free forever — there is nothing to cancel.', 'info'); return; }
    const isTrial = currentSub().status === 'trial';
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">Plan change</p>
      <h2 id="modal-title">${isTrial ? 'Cancel your trial?' : 'Cancel ' + esc(currentPlan().name) + '?'}</h2>
      <p class="modal-copy">${isTrial ? 'Your demo trial ends immediately and the workspace moves to Starter. Trial access cannot be restarted on this account in the demo.' : 'The workspace moves to Starter immediately in this demo. You will not be charged again; existing data stays, but limits drop to Starter.'}</p>
      <div class="delete-warning">${icon('alert')}<span>After moving to Starter, you keep existing routers and backups, but adding more requires an upgrade or deleting items. No real subscription or charge exists in this demo.</span></div>
      <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Keep ${esc(currentPlan().name)}</button><button type="button" class="btn btn-danger" data-action="confirm-cancel">${isTrial ? 'Cancel trial' : 'Move to Starter'}</button></div>`);
  }
  function confirmCancel() {
    const wasTrial = currentSub().status === 'trial';
    state.sub.plan = 'starter'; state.sub.status = 'active'; save(); closeModal(); renderRoute(); toast(wasTrial ? 'Trial cancelled. You are on Starter.' : 'Moved to Starter. No further charge.', 'info');
  }
  function openPaymentModal() {
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">Demo payment method</p>
      <h2 id="modal-title">${state.payment ? 'Replace the demo card?' : 'Add a payment method'}</h2>
      <p class="modal-copy">This demo never asks for real card details or sends anything to a payment processor. Add the built-in demo Visa so the billing screen shows a complete state.</p>
      <div class="checkout-summary"><div><span>Demo Visa</span><small>Visa · expires 12/29 · not a real card</small></div><strong>•••• 4242</strong></div>
      <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-action="confirm-payment">Use demo card</button></div>`);
  }
  function confirmPayment() {
    state.payment = { brand: 'Visa', last4: '4242', exp: '12/29' }; save(); closeModal(); renderRoute(); toast('Demo Visa added. No real card was stored.', 'info');
  }

  function createBackup(routerId) {
    const router = findRouter(routerId);
    if (!router) return { ok: false, error: 'router' };
    const usage = planUsage();
    if (state.backups.length >= usage.limits.backups) {
      return { ok: false, error: `Your ${currentPlan().name} plan includes ${usage.limits.backups} backup slot${usage.limits.backups === 1 ? '' : 's'}. Delete a backup or choose a larger plan first.` };
    }
    const backup = { id: nextBackupId(), routerId: router.id, createdAt: Date.now(), sizeMb: Number((1.1 + (state.backups.length % 5) * 0.1).toFixed(1)), restoreQueued: false };
    state.backups.push(backup); save();
    return { ok: true, backup, router };
  }
  function openBackupModal(routerId = '') {
    const routers = getRouters();
    if (routers.length === 0) {
      openModal(`<button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button><p class="eyebrow eyebrow--light">Cloud backups</p><h2 id="modal-title">Pair a router first.</h2><p class="modal-copy">A backup is created by a router, so there is nothing to snapshot in this workspace yet. Pair a router, or restore the sample workspace from Account.</p><div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Close</button><a class="btn btn-primary" href="#/pair" data-action="close-modal">Pair a router ${icon('arrow-right')}</a></div>`);
      return;
    }
    const usage = planUsage();
    if (usage.backups >= usage.limits.backups) {
      openModal(`<button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button><p class="eyebrow eyebrow--light">Cloud backups</p><h2 id="modal-title">Your backup slots are full.</h2><p class="modal-copy">${esc(currentPlan().name)} includes ${usage.limits.backups} backup slot${usage.limits.backups === 1 ? '' : 's'} and this workspace is using ${usage.backups}. Delete a snapshot from the Backups page or choose a larger plan.</p><div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Close</button><a class="btn btn-primary" href="#/app/billing" data-action="close-modal">Compare plans ${icon('arrow-right')}</a></div>`);
      return;
    }
    const preferred = routers.some((r) => r.id === routerId) ? routerId : ((routers.find((r) => r.status === 'online') || routers[0]).id);
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">Cloud backups</p>
      <h2 id="modal-title">Create a backup</h2>
      <p class="modal-copy">Queue an encrypted configuration snapshot for a router. In this demo the backup is recorded instantly in your browser workspace.</p>
      <form id="backup-form" novalidate>
        <div class="modal-field"><label for="backup-router">Router</label><select class="select" id="backup-router" name="router">${routers.map((r) => `<option value="${esc(r.id)}"${r.id === preferred ? ' selected' : ''}>${esc(r.name)} · ${esc(r.model)}</option>`).join('')}</select></div>
        <div class="notice notice--error" id="modal-error" role="alert" hidden></div>
        <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">${icon('plus')} Create backup</button></div>
      </form>`);
  }
  function openRenameModal(id) {
    const router = findRouter(id);
    if (!router) return;
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">${esc(router.id)}</p>
      <h2 id="modal-title">Rename router</h2>
      <form id="rename-form" data-id="${esc(router.id)}" novalidate>
        <div class="modal-field"><label for="rename-input">Router name</label><input class="input" id="rename-input" name="name" type="text" maxlength="48" value="${esc(router.name)}" aria-describedby="rename-input-error" autofocus required><span class="field-error" id="rename-input-error" role="alert"></span></div>
        <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">Save name</button></div>
      </form>`);
  }
  function openDeleteBackupModal(id) {
    const backup = state.backups.find((b) => b.id === id);
    if (!backup) return;
    const router = routerByIdAny(backup.routerId);
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">Cloud backups</p>
      <h2 id="modal-title">Delete this backup?</h2>
      <p class="modal-copy">This removes the config snapshot for <strong>${esc(router ? router.name : backup.routerId)}</strong> (${esc(fmtDate(backup.createdAt))}) from cloud storage. It cannot be undone.</p>
      <div class="delete-warning">${icon('alert')}<span>The router keeps running with its current configuration. Deleting this snapshot frees one backup slot.</span></div>
      <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Keep backup</button><button type="button" class="btn btn-danger" data-action="confirm-delete-backup" data-id="${esc(backup.id)}">${icon('trash')} Delete backup</button></div>`);
  }
  function confirmDeleteBackup(id) {
    const idx = state.backups.findIndex((b) => b.id === id);
    if (idx === -1) { closeModal(); return; }
    state.backups.splice(idx, 1); save(); closeModal(); renderRoute(); toast('Backup deleted. One slot is free again.', 'info');
  }
  function backupDownload(id) {
    const b = state.backups.find((x) => x.id === id);
    if (!b) return;
    const router = routerByIdAny(b.routerId);
    const manifest = { demo: true, note: 'Readable demo manifest — not an encrypted router archive.', backupId: b.id, router: { id: b.routerId, name: router ? router.name : b.routerId }, createdAt: new Date(b.createdAt).toISOString(), sizeMb: b.sizeMb, encrypted: true, restoreQueued: !!b.restoreQueued, wouldContain: ['wireless', 'network', 'dhcp', 'firewall', 'vpn'] };
    downloadFile(`easywrt-${b.id}-manifest.json`, JSON.stringify(manifest, null, 2));
    toast('Backup manifest downloaded (demo).', 'info');
  }
  function backupRestore(id) {
    const b = state.backups.find((x) => x.id === id);
    if (!b) return;
    const router = routerByIdAny(b.routerId);
    b.restoreQueued = true; save(); renderRoute();
    toast(`Restore queued for ${router ? router.name : b.routerId}. Demo only — nothing is sent to a router.`, 'info');
  }
  function invoiceDownload(id) {
    const inv = state.invoices.find((x) => x.id === id);
    if (!inv) return;
    const lines = [
      inv.status === 'sample' ? 'EASYWRT CLOUD — SAMPLE INVOICE (NOT A VALID RECEIPT)' : 'EASYWRT CLOUD — DEMO PAYMENT RECEIPT (SIMULATED)',
      '-------------------------------------------------------------',
      `Invoice: ${inv.id}`,
      `Date: ${fmtDate(inv.ts)}`,
      `Plan: ${invoiceTitle(inv)}`,
      `Amount: ${formatMoney(inv.amount, inv.currency)}`,
      `Status: ${inv.status === 'sample' ? 'Sample only — no payment was processed or owed' : 'Simulated payment — no funds moved'}`,
      '',
      'This document was generated by the EasyWRT Cloud front-end demo.',
      'It is not a tax invoice and cannot be used as proof of payment.'
    ];
    downloadFile(`easywrt-${inv.id}.txt`, lines.join('\n'), 'text/plain');
    toast('Demo invoice downloaded.', 'info');
  }
  function openDeleteCloudModal() {
    const routerCount = getRouters().length;
    const backupCount = state.backups.length;
    const dnsCount = getDnsLogs().length;
    openModal(`
      <button type="button" class="icon-button modal-x" data-action="close-modal" aria-label="Close">${icon('x')}</button>
      <p class="eyebrow eyebrow--light">Your data</p>
      <h2 id="modal-title">Delete cloud data?</h2>
      <p class="modal-copy">This removes <strong>${routerCount} router${routerCount === 1 ? '' : 's'}</strong>, <strong>${dnsCount} DNS ${dnsCount === 1 ? 'entry' : 'entries'}</strong>, and <strong>${backupCount} backup${backupCount === 1 ? '' : 's'}</strong> from this demo workspace. Your account, plan, invoices, and payment method stay.</p>
      <div class="delete-warning">${icon('alert')}<span>This cannot be undone here. A physical router would keep forwarding traffic with its current configuration.</span></div>
      <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Keep data</button><button type="button" class="btn btn-danger" data-action="confirm-delete-cloud">${icon('trash')} Delete cloud data</button></div>`);
  }
  function deleteCloudData() {
    state.baseDeleted = true;
    state.customRouters = []; state.renames = {}; state.paused = {}; state.speedResults = {}; state.backups = []; state.alertsResolved = {};
    state.pairing = { step: 1, code: '', name: '', model: '', routerId: '', customId: '' };
    state.routerQuery = ''; state.routerStatus = 'all'; state.dnsQuery = ''; state.dnsRouter = 'all'; state.dnsStatus = 'all';
    save();
  }
  function restoreSampleData() {
    const now = Date.now();
    state.baseDeleted = false; state.customRouters = []; state.renames = {}; state.paused = {}; state.speedResults = {}; state.alertsResolved = {};
    state.backups = [
      { id: 'bkp-01', routerId: 'rtr-01', createdAt: now - 2 * 3600000, sizeMb: 1.4, restoreQueued: false },
      { id: 'bkp-02', routerId: 'rtr-02', createdAt: now - 27 * 3600000, sizeMb: 1.1, restoreQueued: false },
      { id: 'bkp-03', routerId: 'rtr-03', createdAt: now - 3 * 86400000, sizeMb: 0.9, restoreQueued: false }
    ];
    state.pairing = { step: 1, code: '', name: '', model: '', routerId: '', customId: '' };
    state.routerQuery = ''; state.routerStatus = 'all'; state.dnsQuery = ''; state.dnsRouter = 'all'; state.dnsStatus = 'all';
    save(); closeModal(); renderRoute(); toast('Sample workspace restored (demo).', 'info');
  }
  function exportDns() {
    const entries = filteredDns();
    downloadFile('easywrt-dns-history.json', JSON.stringify({ demo: true, exportedAt: new Date().toISOString(), filters: { search: state.dnsQuery || null, router: state.dnsRouter, decision: state.dnsStatus }, count: entries.length, entries }, null, 2));
    toast(`Exported ${entries.length} DNS ${entries.length === 1 ? 'entry' : 'entries'} (demo).`, 'info');
  }
  function exportAccountData() {
    const account = state.account || {};
    const data = { demo: true, exportedAt: new Date().toISOString(), account: { name: account.name, email: account.email }, workspace: workspaceFor(account), plan: { id: currentSub().plan, status: currentSub().status, limits: currentPlan().limits, trialDaysLeft: trialDaysLeft() }, routers: getRouters(), backups: state.backups, dnsHistory: getDnsLogs(), alerts: getAlerts().map((a) => ({ ...a, resolved: !!state.alertsResolved[a.id] })) };
    downloadFile('easywrt-workspace-export.json', JSON.stringify(data, null, 2));
    toast('Workspace export downloaded (demo).', 'info');
  }

  /* ---------------- Search ---------------- */
  let searchCurrent = [];
  function searchEntries() {
    const pages = [
      { title: 'Overview', sub: 'Console home', icon: 'home', path: '/app/overview' },
      { title: 'Routers', sub: 'Fleet list and filters', icon: 'wifi', path: '/app/routers' },
      { title: 'DNS history', sub: 'Search the query log', icon: 'search', path: '/app/logs/dns' },
      { title: 'Backups', sub: 'Snapshots and restores', icon: 'archive', path: '/app/backups' },
      { title: 'Alerts', sub: 'Open alerts, rules, and delivery', icon: 'bell', path: '/app/alerts' },
      { title: 'Billing', sub: 'Plan, usage, and invoices', icon: 'credit-card', path: '/app/billing' },
      { title: 'Account', sub: 'Profile, password, and data controls', icon: 'user', path: '/app/account' },
      { title: 'Pair a router', sub: 'Add a router to this workspace', icon: 'plus', path: '/pair' }
    ];
    const routers = getRouters().map((r) => ({ title: r.name, sub: `${r.model} · ${r.ip} · ${r.status}`, icon: 'router', path: `/app/routers/${r.id}` }));
    const actions = [
      { title: 'Create backup', sub: 'Open the backup dialog', icon: 'archive', action: 'backup' },
      { title: 'Alert delivery settings', sub: 'Choose in-app, email, or webhook', icon: 'bell', action: 'alerts' },
      { title: 'Export workspace data', sub: 'Download a JSON bundle (demo)', icon: 'download', action: 'export' }
    ];
    return [...pages, ...routers, ...actions];
  }
  function renderSearchResults(query = '') {
    const host = document.getElementById('search-results');
    if (!host) return;
    const q = query.trim().toLowerCase();
    const matched = searchEntries().filter((e) => !q || `${e.title} ${e.sub} ${e.path || e.action}`.toLowerCase().includes(q)).slice(0, 9);
    searchCurrent = matched;
    if (matched.length === 0) {
      setHTML(host, `<div class="search-empty">No matches for “${esc(query.trim())}”. Try a router name, “backup”, or “billing”.</div>`);
      return;
    }
    setHTML(host, matched.map((e, i) => `<button type="button" class="search-result" data-search-index="${i}"><span class="sr-icon">${icon(e.icon)}</span><span class="sr-text"><strong>${esc(e.title)}</strong><small>${esc(e.sub)}</small></span>${icon(e.path ? 'arrow-right' : 'chevron-right')}</button>`).join(''));
  }
  function runSearch(index) {
    const entry = searchCurrent[index];
    if (!entry) return;
    closeModal();
    if (entry.path) { navigate(entry.path); return; }
    if (entry.action === 'backup') openBackupModal('');
    else if (entry.action === 'alerts') navigate('/app/alerts');
    else if (entry.action === 'export') exportAccountData();
  }
  function openSearch() {
    if (!state.account) return;
    openModal(`<h2 id="modal-title" class="sr-only">Search console</h2>
      <div class="search-modal">
        <div class="search-box">${icon('search')}<input id="global-search" type="search" placeholder="Search pages, routers, actions…" autocomplete="off" aria-label="Search console" aria-controls="search-results"><button type="button" class="btn btn-outline-dark btn-sm" data-action="close-modal" aria-label="Close search">Esc</button></div>
        <div class="search-results" id="search-results" aria-live="polite"></div>
        <div class="search-foot"><span>${'↑↓'} to move · Enter to open · Esc to close</span><span>Demo workspace</span></div>
      </div>`, { bare: true });
    const input = document.getElementById('global-search');
    if (!input) return;
    input.addEventListener('input', () => renderSearchResults(input.value));
    input.addEventListener('keydown', (e) => {
      const items = Array.from(modalContent.querySelectorAll('.search-result'));
      if (e.key === 'Enter') {
        e.preventDefault();
        const focused = modalContent.querySelector('.search-result:focus');
        const idx = focused ? Number(focused.dataset.searchIndex) : 0;
        runSearch(Number.isFinite(idx) ? idx : 0);
      }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!items.length) return; e.preventDefault();
        const at = items.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
        items[next].focus();
      }
    });
    renderSearchResults('');
    window.setTimeout(() => input.focus(), 40);
  }

  /* ---------------- Form handlers ---------------- */
  const runtimeNames = {};

  function handleLoginSubmit(form) {
    const fd = new FormData(form);
    const email = String(fd.get('email') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');
    const remember = fd.get('remember') !== null;
    setNotice('login-error', '');
    setFieldError('login-email', ''); setFieldError('login-password', '');
    let first = '';
    if (!email) { setFieldError('login-email', 'Enter your email address.'); first = first || 'login-email'; }
    else if (!isEmail(email)) { setFieldError('login-email', 'That email address does not look right.'); first = first || 'login-email'; }
    if (!password) { setFieldError('login-password', 'Enter your password.'); first = first || 'login-password'; }
    if (first) { const el = document.getElementById(first); if (el) el.focus(); return; }
    const actual = passwordFor(email);
    if (actual === null) {
      setNotice('login-error', `No demo account exists for <strong>${esc(email)}</strong> in this tab. Use the demo account below, or <a class="text-link" href="#/signup">create an account</a>.`, 'error');
      return;
    }
    if (password !== actual) {
      setFieldError('login-password', 'Incorrect password. Try again or use the demo account.');
      setNotice('login-error', 'That password does not match this demo account.', 'error');
      const pw = document.getElementById('login-password'); if (pw) pw.focus();
      return;
    }
    const name = email === DEMO.email ? DEMO.name : (runtimeNames[email] || email.split('@')[0]);
    setAccount({ name, email }, { sessionOnly: !remember });
    const next = form.dataset.next && form.dataset.next.startsWith('/app') ? form.dataset.next : '/app/overview';
    navigate(next);
    toast(`Welcome back, ${name.split(/\s+/)[0]}.`, 'info');
  }

  function handleSignupSubmit(form) {
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim().toLowerCase();
    const password = String(fd.get('password') || '');
    const confirm = String(fd.get('confirm') || '');
    const terms = fd.get('terms') !== null;
    const requestedPlan = PLAN_IDS.includes(form.dataset.plan) ? form.dataset.plan : '';
    ['signup-name', 'signup-email', 'signup-password', 'signup-confirm', 'signup-terms'].forEach((id) => setFieldError(id, ''));
    setNotice('signup-error', '');
    let first = '';
    const fail = (id, message) => { setFieldError(id, message); if (!first) first = id; };
    if (name.length < 2) fail('signup-name', 'Enter your name (at least 2 characters).');
    else if (name.length > 60) fail('signup-name', 'Keep your name under 60 characters.');
    if (!email) fail('signup-email', 'Enter your email address.');
    else if (!isEmail(email)) fail('signup-email', 'That email address does not look right.');
    else if (email === DEMO.email) fail('signup-email', 'That email is reserved for the demo account. Use another one, or sign in with it.');
    else if (passwordFor(email) !== null) fail('signup-email', 'An account already exists for that email in this browser. Sign in instead.');
    if (password.length < 8) fail('signup-password', 'Use at least 8 characters.');
    else if (password.length > 72) fail('signup-password', 'Keep the password under 72 characters.');
    if (!confirm) fail('signup-confirm', 'Repeat your password.');
    else if (confirm !== password) fail('signup-confirm', 'Passwords do not match.');
    if (!terms) fail('signup-terms', 'Accept the demo terms to continue.');
    if (first) {
      setNotice('signup-error', 'Check the highlighted fields and try again.', 'error');
      const el = document.getElementById(first); if (el) el.focus();
      return;
    }
    runtimePasswords[email] = password;
    runtimeNames[email] = name;
    const fresh = freshState();
    state = fresh;
    state.account = { name, email };
    state.sessionOnly = false;
    state.invoices = [];
    if (requestedPlan === 'starter') { state.baseDeleted = true; state.backups = []; }
    state.sub = requestedPlan === 'starter' ? { plan: 'starter', status: 'active', startedAt: Date.now() } : { plan: requestedPlan || 'plus', status: 'trial', startedAt: Date.now() };
    state.pairing = { step: 1, code: '', name: '', model: '', routerId: '', customId: '' };
    save();
    const firstName = name.split(/\s+/)[0];
    if (requestedPlan === 'starter') toast(`Welcome, ${firstName}. You are on Starter — free forever.`, 'info');
    else toast(`Welcome, ${firstName}. Your 14-day trial is active on ${PLANS[state.sub.plan].name}.`, 'info');
    navigate('/app/overview');
  }

  function handlePairStep1(form) {
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const model = String(fd.get('model') || '').trim();
    setNotice('pair-error', ''); setFieldError('pair-name', '');
    if (name.length < 2) { setFieldError('pair-name', 'Give this router a name of at least 2 characters.'); document.getElementById('pair-name').focus(); return; }
    if (name.length > 48) { setFieldError('pair-name', 'Keep the router name under 48 characters.'); document.getElementById('pair-name').focus(); return; }
    const plan = currentPlan();
    const used = getRouters().length;
    if (used >= plan.limits.routers) {
      setNotice('pair-error', `Your ${esc(plan.name)} plan includes ${plan.limits.routers} router slot${plan.limits.routers === 1 ? '' : 's'} and ${used} are already in use. <a class="text-link" href="#/app/billing">Open Billing</a> to change plan, or delete a router from your workspace first.`, 'error');
      return;
    }
    const s = state.pairing;
    s.name = name; s.model = model.slice(0, 48); s.routerId = demoId('rtr'); s.code = newPairCode(); s.customId = ''; s.step = 2;
    save(); renderRoute();
    const codeInput = document.getElementById('pair-code'); if (codeInput) codeInput.focus();
  }

  function handlePairCodeSubmit(form) {
    const s = state.pairing;
    if (s.step !== 2) return;
    const fd = new FormData(form);
    const code = normalizeCode(fd.get('code'));
    setNotice('pair-error', ''); setFieldError('pair-code', '');
    if (!code) { setFieldError('pair-code', 'Enter the 8-character pairing code.'); document.getElementById('pair-code').focus(); return; }
    if (code !== s.code) {
      setFieldError('pair-code', 'That code does not match this pairing session. Copy the demo code above and try again.');
      document.getElementById('pair-code').focus();
      return;
    }
    s.step = 3; save(); renderRoute();
  }

  function pairConfirm() {
    const s = state.pairing;
    if (s.step !== 3) return;
    const name = String(s.name || '').trim();
    if (name.length < 2) { s.step = 1; save(); renderRoute(); return; }
    const plan = currentPlan();
    if (getRouters().length >= plan.limits.routers) {
      setNotice('pair-error', `Your ${esc(plan.name)} plan includes ${plan.limits.routers} router slot${plan.limits.routers === 1 ? '' : 's'}, and this workspace is already using ${getRouters().length}. <a class="text-link" href="#/app/billing">Open Billing</a> to change plan first.`, 'error');
      return;
    }
    let id = s.routerId || demoId('rtr');
    if (getRouters().some((r) => r.id === id)) id = demoId('rtr');
    const router = { id, name, model: String(s.model || '').trim() || 'EasyWRT-compatible router', status: 'online', health: 100, wan: '—', uptime: '0m', firmware: 'Pairing complete', ip: '—', mac: '—', lastCheckin: 'just now', backups: 0, custom: true };
    state.customRouters.push(router);
    s.customId = id; s.routerId = id; s.step = 4;
    save(); renderRoute();
    toast(`Paired ${name} in this demo workspace.`, 'info');
  }
  function pairRestart() {
    state.pairing = { step: 1, code: '', name: '', model: '', routerId: '', customId: '' };
    save(); renderRoute();
    window.setTimeout(() => { const el = document.getElementById('pair-name'); if (el) el.focus(); }, 30);
  }
  function pairEdit() {
    state.pairing.step = 1; save(); renderRoute();
    window.setTimeout(() => { const el = document.getElementById('pair-name'); if (el) el.focus(); }, 30);
  }
  function pairRegenerate() {
    state.pairing.code = newPairCode(); state.pairing.step = 2; save(); renderRoute();
    window.setTimeout(() => { const el = document.getElementById('pair-code'); if (el) el.focus(); }, 30);
    toast('New pairing code generated.', 'info');
  }

  function handleProfileSubmit(form) {
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim().toLowerCase();
    setNotice('profile-error', ''); setFieldError('profile-name', ''); setFieldError('profile-email', '');
    let first = '';
    if (name.length < 2) { setFieldError('profile-name', 'Enter at least 2 characters.'); first = first || 'profile-name'; }
    else if (name.length > 60) { setFieldError('profile-name', 'Keep your name under 60 characters.'); first = first || 'profile-name'; }
    if (!email) { setFieldError('profile-email', 'Enter your email address.'); first = first || 'profile-email'; }
    else if (!isEmail(email)) { setFieldError('profile-email', 'That email address does not look right.'); first = first || 'profile-email'; }
    else if (email !== state.account.email && passwordFor(email) !== null) { setFieldError('profile-email', 'Another demo account already uses that email in this browser.'); first = first || 'profile-email'; }
    if (first) { const el = document.getElementById(first); if (el) el.focus(); return; }
    const oldEmail = state.account.email;
    if (email !== oldEmail) {
      const oldPw = passwordFor(oldEmail);
      if (oldPw) { delete runtimePasswords[oldEmail]; runtimePasswords[email] = oldPw; }
      if (runtimeNames[oldEmail]) { runtimeNames[email] = runtimeNames[oldEmail]; delete runtimeNames[oldEmail]; }
    }
    state.account = { name, email };
    save(); renderRoute(); toast('Profile saved in this browser.', 'info');
  }

  function handlePasswordSubmit(form) {
    const fd = new FormData(form);
    const current = String(fd.get('current') || '');
    const next = String(fd.get('next') || '');
    const confirm = String(fd.get('confirm') || '');
    setNotice('password-error', '');
    ['current-password', 'new-password', 'confirm-password'].forEach((id) => setFieldError(id, ''));
    const actual = passwordFor(state.account.email);
    if (actual === null) {
      setNotice('password-error', 'Password changes are unavailable for this remembered demo account in this tab. Sign out and use the demo account, or sign up again.', 'error');
      return;
    }
    let first = '';
    if (!current) { setFieldError('current-password', 'Enter your current password.'); first = first || 'current-password'; }
    else if (current !== actual) { setFieldError('current-password', 'Current password is incorrect.'); first = first || 'current-password'; }
    if (next.length < 8) { setFieldError('new-password', 'Use at least 8 characters.'); first = first || 'new-password'; }
    else if (next === current) { setFieldError('new-password', 'Choose a password different from your current one.'); first = first || 'new-password'; }
    if (!confirm) { setFieldError('confirm-password', 'Repeat the new password.'); first = first || 'confirm-password'; }
    else if (confirm !== next) { setFieldError('confirm-password', 'Passwords do not match.'); first = first || 'confirm-password'; }
    if (first) { const el = document.getElementById(first); if (el) el.focus(); return; }
    runtimePasswords[state.account.email] = next;
    form.reset();
    toast('Password updated for this browser session.', 'info');
  }

  function syncChannelFields() {
    const selected = document.querySelector('input[name="alert-channel"]:checked');
    const channel = selected ? selected.value : 'in_app';
    ['email', 'webhook'].forEach((name) => {
      const field = document.getElementById(`channel-${name}-field`);
      if (field) field.hidden = channel !== name;
      const input = document.getElementById(`channel-${name}`);
      if (input) { input.required = channel === name; input.removeAttribute('aria-invalid'); }
      const err = document.getElementById(`channel-${name}-error`); if (err) err.textContent = '';
    });
    const saved = document.getElementById('channel-saved'); if (saved) saved.hidden = true;
    const err = document.getElementById('channel-error'); if (err) { err.hidden = true; err.replaceChildren(); }
    state.channelNotice = '';
  }

  function handleChannelSubmit(form) {
    const fd = new FormData(form);
    const raw = String(fd.get('alert-channel') || 'in_app');
    const channel = ['in_app', 'email', 'webhook'].includes(raw) ? raw : 'in_app';
    const email = String(fd.get('email') || '').trim();
    const webhook = String(fd.get('webhook') || '').trim();
    setNotice('channel-error', ''); setFieldError('channel-email', ''); setFieldError('channel-webhook', '');
    if (channel === 'email') {
      if (!email) { setFieldError('channel-email', 'Enter an email address for alerts.'); document.getElementById('channel-email').focus(); return; }
      if (!isEmail(email)) { setFieldError('channel-email', 'That email address does not look right.'); document.getElementById('channel-email').focus(); return; }
    }
    if (channel === 'webhook') {
      if (!webhook) { setFieldError('channel-webhook', 'Enter a webhook URL.'); document.getElementById('channel-webhook').focus(); return; }
      if (!isHttpsUrl(webhook)) { setFieldError('channel-webhook', 'Use a full https:// URL, for example https://hooks.example.com/easywrt.'); document.getElementById('channel-webhook').focus(); return; }
    }
    state.channel = channel;
    if (channel === 'email') state.channelConfig.email = email;
    if (channel === 'webhook') state.channelConfig.webhook = webhook;
    state.channelNotice = channel === 'in_app' ? 'Saved. Alerts will appear in the console.' : channel === 'email' ? `Saved. Demo alerts would be sent to ${email}.` : 'Saved. Demo alerts would be POSTed to your webhook.';
    save(); renderRoute(); toast('Alert delivery channel saved (demo).', 'info');
  }

  function handleBackupForm(form) {
    const fd = new FormData(form);
    const routerId = String(fd.get('router') || '');
    const result = createBackup(routerId);
    if (!result.ok) { setNotice('modal-error', esc(result.error), 'error'); return; }
    closeModal(); renderRoute(); toast(`Backup created for ${result.router.name} (demo).`, 'info');
  }

  function handleRenameForm(form) {
    const id = form.dataset.id;
    const router = findRouter(id);
    if (!router) return;
    const name = String(new FormData(form).get('name') || '').trim();
    setFieldError('rename-input', '');
    if (name.length < 2) { setFieldError('rename-input', 'Use at least 2 characters.'); document.getElementById('rename-input').focus(); return; }
    if (name.length > 48) { setFieldError('rename-input', 'Keep the name under 48 characters.'); document.getElementById('rename-input').focus(); return; }
    state.renames[id] = name; save(); closeModal(); renderRoute(); toast('Router renamed.', 'info');
  }

  /* ---------------- Action handlers ---------------- */
  function runSpeedTest(id) {
    const router = findRouter(id);
    if (!router) return;
    if (router.status === 'offline') { toast(`${router.name} is offline. Speed tests are unavailable until it checks in again.`, 'error'); return; }
    if (router.status === 'paused') { toast(`Reporting is paused for ${router.name}. Resume reporting before running a speed test.`, 'error'); return; }
    const presets = { 'rtr-01': { down: 482, up: 96, ping: 8 }, 'rtr-02': { down: 311, up: 64, ping: 17 } };
    const tail = id.charCodeAt(id.length - 1) || 1;
    const reading = presets[id] || { down: 420 + (tail % 5) * 12, up: 88 + (tail % 4) * 8, ping: 10 + (tail % 5) };
    state.speedResults[id] = { ...reading, time: timeFmt.format(new Date()) };
    save(); renderRoute(); toast(`Speed test finished for ${router.name} (demo reading).`, 'info');
  }
  function togglePause(id) {
    const router = findRouter(id);
    if (!router) return;
    state.paused[id] = !state.paused[id];
    save(); renderRoute();
    toast(`${router.name} reporting ${state.paused[id] ? 'paused' : 'resumed'} (demo).`, 'info');
  }
  function handleAction(action, el) {
    switch (action) {
      case 'demo-signin': closeSiteNav(); setAccount({ name: DEMO.name, email: DEMO.email }); navigate('/app/overview'); toast('Signed in to the demo workspace.', 'info'); return true;
      case 'demo-open': closeSiteNav(); if (!state.account) setAccount({ name: DEMO.name, email: DEMO.email }); navigate(el.dataset.path || '/app/overview'); return true;
      case 'signout': signOut(); return true;
      case 'toggle-password': {
        const input = document.getElementById(el.dataset.target);
        if (!input) return true;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        el.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        el.setAttribute('aria-pressed', String(show));
        setHTML(el, icon(show ? 'eye-off' : 'eye'));
        return true;
      }
      case 'forgot-password': openForgotModal(); return true;
      case 'copy-value': copyText(el.dataset.value || '', 'Copied.'); return true;
      case 'copy-code': { const code = document.getElementById(el.dataset.target); copyText(code ? code.textContent : '', 'Commands copied.'); return true; }
      case 'pair-regenerate': pairRegenerate(); return true;
      case 'pair-edit': pairEdit(); return true;
      case 'pair-restart': pairRestart(); return true;
      case 'pair-confirm': pairConfirm(); return true;
      case 'open-checkout': openCheckout(el.dataset.plan, el.dataset.term || state.prefs.billingTerm); return true;
      case 'confirm-checkout': confirmCheckout(el.dataset.plan, el.dataset.term); return true;
      case 'switch-starter': openSwitchStarter(); return true;
      case 'confirm-switch-starter': confirmSwitchStarter(); return true;
      case 'cancel-plan': openCancelModal(); return true;
      case 'confirm-cancel': confirmCancel(); return true;
      case 'payment-modal': openPaymentModal(); return true;
      case 'confirm-payment': confirmPayment(); return true;
      case 'pref-set': {
        const key = el.dataset.key; const value = el.dataset.value;
        const allowed = { currency: ['USD', 'INR'], pricingTerm: ['monthly', 'yearly'], billingTerm: ['monthly', 'yearly'] };
        if (allowed[key] && allowed[key].includes(value)) { state.prefs[key] = value; save(); renderRoute(); }
        return true;
      }
      case 'range-change': {
        const key = el.dataset.target; const value = el.dataset.value;
        if ((key === 'range' && ['24h', '7d'].includes(value)) || (key === 'resourcesRange' && ['7d', '30d'].includes(value))) { state[key] = value; save(); renderRoute(); }
        return true;
      }
      case 'tour-tab': {
        const idx = Number(el.dataset.index);
        if (Number.isInteger(idx) && idx >= 0 && idx < TOUR.length) { state.tourIndex = idx; save(); renderRoute(); window.setTimeout(() => { const t = document.querySelector(`.tour-tab[data-index="${idx}"]`); if (t) t.focus(); }, 0); }
        return true;
      }
      case 'detail-tab': detailUI = { id: el.dataset.id, tab: el.dataset.tab }; renderRoute(); window.setTimeout(() => { const t = document.querySelector('.tabs .tab[aria-selected="true"]'); if (t) t.focus(); }, 0); return true;
      case 'speed-test': runSpeedTest(el.dataset.id); return true;
      case 'toggle-pause': togglePause(el.dataset.id); return true;
      case 'rename-router': openRenameModal(el.dataset.id); return true;
      case 'backup-router': { const r = createBackup(el.dataset.id); if (!r.ok) toast(r.error, 'error'); else { renderRoute(); toast(`Backup created for ${r.router.name} (demo).`, 'info'); } return true; }
      case 'backup-open': openBackupModal(el.dataset.router || ''); return true;
      case 'backup-download': backupDownload(el.dataset.id); return true;
      case 'backup-restore': backupRestore(el.dataset.id); return true;
      case 'backup-delete': openDeleteBackupModal(el.dataset.id); return true;
      case 'confirm-delete-backup': confirmDeleteBackup(el.dataset.id); return true;
      case 'invoice-download': invoiceDownload(el.dataset.id); return true;
      case 'export-dns': exportDns(); return true;
      case 'export-account': exportAccountData(); return true;
      case 'resolve-alert': if (getAlerts().some((a) => a.id === el.dataset.id)) { state.alertsResolved[el.dataset.id] = true; save(); renderRoute(); toast('Alert resolved (demo).', 'info'); } return true;
      case 'reopen-alert': delete state.alertsResolved[el.dataset.id]; save(); renderRoute(); toast('Alert reopened.', 'info'); return true;
      case 'clear-router-filters': state.routerQuery = ''; state.routerStatus = 'all'; save(); renderRoute(); return true;
      case 'dns-clear-filters': state.dnsQuery = ''; state.dnsRouter = 'all'; state.dnsStatus = 'all'; save(); renderRoute(); return true;
      case 'delete-cloud': openDeleteCloudModal(); return true;
      case 'confirm-delete-cloud': deleteCloudData(); closeModal(); renderRoute(); toast('Cloud workspace data deleted (demo).', 'info'); return true;
      case 'restore-sample': restoreSampleData(); return true;
      case 'scroll-section': {
        const target = document.getElementById(el.dataset.target);
        if (target) { const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true }); }
        return true;
      }
      case 'close-modal': closeModal(); return el.tagName !== 'A';
      case 'open-search': openSearch(); return true;
      case 'toggle-app-nav': toggleAppNav(); return true;
      case 'nav-close': closeAppNav(); closeSiteNav(); return true;
      default: return false;
    }
  }

  /* ---------------- Event delegation ---------------- */
  function onClickDelegated(e) {
    const navToggle = e.target.closest('#nav-toggle');
    if (navToggle) { toggleSiteNav(); return; }
    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const handled = handleAction(actionEl.dataset.action, actionEl);
      if (handled) e.preventDefault();
      return;
    }
    const result = e.target.closest('.search-result');
    if (result) { runSearch(Number(result.dataset.searchIndex)); return; }
    const sideLink = e.target.closest('.side-link');
    if (sideLink) closeAppNav();
    const siteLink = e.target.closest('.site-nav a');
    if (siteLink) closeSiteNav();
  }

  function onSubmitDelegated(e) {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    const handlers = {
      'login-form': handleLoginSubmit,
      'signup-form': handleSignupSubmit,
      'pair-form-1': handlePairStep1,
      'pair-code-form': handlePairCodeSubmit,
      'profile-form': handleProfileSubmit,
      'password-form': handlePasswordSubmit,
      'channel-form': handleChannelSubmit,
      'backup-form': handleBackupForm,
      'rename-form': handleRenameForm
    };
    const handler = handlers[form.id];
    if (!handler) return;
    e.preventDefault();
    handler(form);
  }

  function onInputDelegated(e) {
    const t = e.target;
    if (t.id === 'router-search') { state.routerQuery = t.value; save(); updateRouterCards(); }
    else if (t.id === 'dns-search') { state.dnsQuery = t.value; save(); updateDnsTable(); }
  }

  function onChangeDelegated(e) {
    const t = e.target;
    if (t.id === 'router-status') { state.routerStatus = t.value; save(); updateRouterCards(); }
    else if (t.id === 'dns-router') { state.dnsRouter = t.value; save(); updateDnsTable(); }
    else if (t.id === 'dns-status') { state.dnsStatus = t.value; save(); updateDnsTable(); }
    else if (t.matches('input[data-rule]')) {
      const key = t.dataset.rule;
      if (RULES[key]) { state.rules[key] = t.checked; save(); toast(`${RULES[key].title} rule ${t.checked ? 'enabled' : 'disabled'}.`, 'info'); }
    }
    else if (t.matches('input[name="alert-channel"]')) syncChannelFields();
  }

  function toggleSiteNav() {
    const nav = document.getElementById('site-nav');
    const btn = document.getElementById('nav-toggle');
    if (!nav || !btn) return;
    const open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    setHTML(btn, icon(open ? 'x' : 'menu'));
  }
  function closeSiteNav() {
    const nav = document.getElementById('site-nav');
    const btn = document.getElementById('nav-toggle');
    if (!nav || !nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open');
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open navigation'); setHTML(btn, icon('menu')); }
  }
  function toggleAppNav() {
    const shell = document.querySelector('div.app-shell');
    if (!shell) return;
    const open = shell.classList.toggle('app-nav-open');
    const btn = document.querySelector('.app-menu-btn');
    if (btn) { btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); }
  }
  function closeAppNav() {
    const shell = document.querySelector('div.app-shell');
    if (shell) shell.classList.remove('app-nav-open');
    const btn = document.querySelector('.app-menu-btn');
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open navigation'); }
  }

  function onKeydownDelegated(e) {
    if (e.key === 'Escape') { closeSiteNav(); closeAppNav(); return; }
    const tab = e.target.closest && e.target.closest('.tour-tab');
    if (tab && ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const tabs = Array.from(document.querySelectorAll('.tour-tab'));
      let idx = Number(tab.dataset.index);
      if (e.key === 'ArrowRight') idx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') idx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') idx = 0;
      else idx = tabs.length - 1;
      state.tourIndex = idx; save(); renderRoute();
      window.setTimeout(() => { const next = document.querySelector(`.tour-tab[data-index="${idx}"]`); if (next) next.focus(); }, 0);
      return;
    }
    const detailTab = e.target.closest && e.target.closest('.tabs .tab');
    if (detailTab && ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const tabs = Array.from(document.querySelectorAll('.tabs .tab'));
      let idx = tabs.indexOf(detailTab);
      if (e.key === 'ArrowRight') idx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') idx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') idx = 0;
      else idx = tabs.length - 1;
      detailUI = { id: detailTab.dataset.id, tab: tabs[idx].dataset.tab }; renderRoute();
      window.setTimeout(() => { const next = document.querySelector('.tabs .tab[aria-selected="true"]'); if (next) next.focus(); }, 0);
      return;
    }
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = ['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable;
    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && !(modal && modal.open)) {
      if (state.account && parseRoute().path.startsWith('/app')) { e.preventDefault(); openSearch(); }
    }
  }

  /* ---------------- Routing & init ---------------- */
  let lastRoutePath = null;
  function parseRoute() {
    // Deployment-safe: routes live in the hash, so the app works from any subpath (e.g. /easywrt-cloud-site/).
    const full = location.hash.startsWith('#/') ? location.hash.slice(1) : '/';
    const splitAt = full.indexOf('?');
    const pathPart = splitAt === -1 ? full : full.slice(0, splitAt);
    const queryPart = splitAt === -1 ? '' : full.slice(splitAt + 1);
    const path = pathPart.replace(/\/+$/, '') || '/';
    return { path, params: new URLSearchParams(queryPart) };
  }
  function navigate(path) {
    if (!path) return;
    const next = '#' + path;
    if (location.hash === next) renderRoute();
    else location.hash = next;
  }

  function renderRoute() {
    const route = parseRoute();
    const path = route.path;
    const params = route.params;
    if (path === '/app') { navigate('/app/overview'); return; }
    if (path === '/pair' && !state.account) { navigate('/login?next=' + encodeURIComponent('/pair')); return; }
    if (path.startsWith('/app') && !state.account) {
      const q = params.toString();
      navigate('/login?next=' + encodeURIComponent(path + (q ? '?' + q : '')));
      return;
    }
    if ((path === '/login' || path === '/signup') && state.account) { navigate('/app/overview'); return; }
    const pathChanged = path !== lastRoutePath;
    lastRoutePath = path;
    if (pathChanged) window.scrollTo(0, 0);
    if (path === '/') { document.title = 'EasyWRT Cloud — Every router. One calm console.'; renderHome(); return; }
    if (path === '/pricing') { document.title = 'Pricing — EasyWRT Cloud'; renderPricing(); return; }
    if (path === '/self-host') { document.title = 'Self-host — EasyWRT Cloud'; renderSelfHost(); return; }
    if (path === '/security') { document.title = 'Security — EasyWRT Cloud'; renderSecurity(); return; }
    if (path === '/faq') { document.title = 'FAQ — EasyWRT Cloud'; renderFaq(); return; }
    if (path === '/terms') { document.title = 'Terms — EasyWRT Cloud'; renderTerms(); return; }
    if (path === '/login') { document.title = 'Sign in — EasyWRT Cloud'; renderLogin(params); return; }
    if (path === '/signup') { document.title = 'Start your trial — EasyWRT Cloud'; renderSignup(params); return; }
    if (path === '/pair') { document.title = 'Pair a router — EasyWRT Cloud'; renderPair(); return; }
    if (path === '/app/overview') { document.title = 'Overview — EasyWRT Cloud'; renderOverview(); return; }
    if (path === '/app/routers') { document.title = 'Routers — EasyWRT Cloud'; renderRouters(); return; }
    const routerMatch = path.match(/^\/app\/routers\/([^/]+)$/);
    if (routerMatch) {
      const id = decodeURIComponent(routerMatch[1]);
      const router = findRouter(id);
      document.title = router ? `${router.name} — EasyWRT Cloud` : 'Router not found — EasyWRT Cloud';
      renderRouterDetail(id); return;
    }
    if (path === '/app/logs/dns') { document.title = 'DNS history — EasyWRT Cloud'; renderDnsPage(params); return; }
    if (path === '/app/backups') { document.title = 'Backups — EasyWRT Cloud'; renderBackups(); return; }
    if (path === '/app/alerts') { document.title = 'Alerts — EasyWRT Cloud'; renderAlerts(); return; }
    if (path === '/app/billing') { document.title = 'Billing — EasyWRT Cloud'; renderBilling(params); return; }
    if (path === '/app/account') { document.title = 'Account — EasyWRT Cloud'; renderAccount(); return; }
    document.title = 'Page not found — EasyWRT Cloud';
    renderNotFound();
  }

  function init() {
    document.addEventListener('click', onClickDelegated);
    document.addEventListener('submit', onSubmitDelegated);
    document.addEventListener('input', onInputDelegated);
    document.addEventListener('change', onChangeDelegated);
    document.addEventListener('keydown', onKeydownDelegated);
    window.addEventListener('hashchange', renderRoute);
    renderRoute();
  }

  init();
})();
