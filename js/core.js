/* EasyWRT Cloud — shared core: data, state, helpers, charts. */
/* eslint-disable no-undef, no-unused-vars */

const root = document.getElementById('app');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modal-content');
const toastsEl = document.getElementById('toasts');

const DAY = 86400000;
const HOUR = 3600000;
const MINUTE = 60000;
const STORAGE_KEY = 'easywrt-cloud-demo-v2';
const PENDING_KEY = 'easywrt-cloud-magic-v2';

const DEMO_ACCOUNT = { email: 'demo@easywrt.cloud', name: 'Arjun Mehta' };

const UI = {
  sessionOnly: false,
  pendingMagic: null,
  pricing: { term: 'annual', currency: 'usd' },
  navOpen: false,
  pairing: null,
  formError: '',
  pageTitle: ''
};

const ICON_PATHS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  router: '<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 16.5h.01M11 16.5h.01"/><path d="M12 13V9"/><path d="M8.5 8.5a5 5 0 0 1 7 0"/><path d="M6 6a8.5 8.5 0 0 1 12 0"/>',
  devices: '<rect x="2.5" y="4" width="13" height="9" rx="2"/><path d="M6 19.5h6"/><path d="M9 13v6.5"/><rect x="17" y="9" width="4.5" height="9" rx="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/><path d="M4 11.5v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  'credit-card': '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/><path d="M6 15h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6"/><path d="M18.2 14.4c2 .8 3.3 2.8 3.3 5.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  'chevron-right': '<path d="m9 5 7 7-7 7"/>',
  'chevron-left': '<path d="m15 5-7 7 7 7"/>',
  'chevron-down': '<path d="m5 9 7 7 7-7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8 5.4-5.7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  'alert-triangle': '<path d="M12 3 2.8 19.5h18.4L12 3Z"/><path d="M12 9.5v4.5M12 17h.01"/>',
  wifi: '<path d="M2.5 8.5a15 15 0 0 1 19 0"/><path d="M5.5 12a10.5 10.5 0 0 1 13 0"/><path d="M8.7 15.4a6 6 0 0 1 6.6 0"/><path d="M12 19h.01"/>',
  ethernet: '<path d="M4 4v6a5 5 0 0 0 5 5h2v5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><path d="M15.5 9v3M18.5 9v3"/>',
  cloud: '<path d="M17.5 19H7a5 5 0 0 1-.8-9.94A6 6 0 0 1 17.9 8.5 5.25 5.25 0 0 1 17.5 19Z"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.9 7.5 9.5 4.4-1.6 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m9 12 2.2 2.2 4-4.4"/>',
  lock: '<rect x="4.5" y="10" width="15" height="10.5" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v3"/>',
  key: '<circle cx="8" cy="15" r="3.5"/><path d="M10.8 12.5 19 4.3M16.5 6.8l2.7 2.7M14 9.3l2 2"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
  download: '<path d="M12 3v12M7.5 10.5 12 15l4.5-4.5"/><path d="M4 20h16"/>',
  upload: '<path d="M12 16V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 20h16"/>',
  refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 8.5A7 7 0 0 1 18.8 7L20 12M4 12l1.2 5a7 7 0 0 0 12.7-1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  message: '<path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17H9l-5 4v-4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5Z"/><path d="M8 10h8M8 13.5h5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 6 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-6-3.8-9S9.5 5.7 12 3Z"/>',
  link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  activity: '<path d="M3 12h4l2.5-7 5 14 2.5-7h4"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  thermometer: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Z"/><path d="M12 9v7"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h5M11 16.5h5"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.2-6-2.7M15 21v-3.2c0-.9.1-1.3-.4-1.8 2.6-.3 5.4-1.3 5.4-5.9a4.6 4.6 0 0 0-1.3-3.2c.1-.4.5-1.8-.1-3.5 0 0-1.1-.3-3.6 1.3a12 12 0 0 0-6.3 0C6.2 2.9 5.1 3.2 5.1 3.2c-.6 1.7-.2 3.1-.1 3.5A4.6 4.6 0 0 0 3.7 9.9c0 4.5 2.8 5.6 5.4 5.9-.4.4-.4 1-.4 1.8V21"/>',
  logout: '<path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5"/><path d="M15 8l4 4-4 4M19 12H9"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  'rotate-ccw': '<path d="M3 4v6h6"/><path d="M4.5 15a8 8 0 1 0 .7-7.5L3 10"/>',
  'cloud-upload': '<path d="M17.5 19H7a5 5 0 0 1-.8-9.94A6 6 0 0 1 17.9 8.5 5.25 5.25 0 0 1 17.5 19Z"/><path d="M12 16V9.5M9.5 12 12 9.5l2.5 2.5"/>',
  'shield-lock': '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.9 7.5 9.5 4.4-1.6 7.5-4.9 7.5-9.5V6L12 3Z"/><rect x="9.5" y="11" width="5" height="4.5" rx="1.2"/><path d="M10.5 11V9.8a1.5 1.5 0 0 1 3 0V11"/>',
  'clipboard-check': '<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="m8.5 12.5 2.4 2.4 4.6-4.8"/>'
};

function icon(name, extra = '') {
  const paths = ICON_PATHS[name] || ICON_PATHS.info;
  return `<svg class="od-icon${extra ? ' ' + extra : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
}

function setHTML(el, html = '') {
  if (!el) return;
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, 'text/html');
  el.replaceChildren(...Array.from(doc.body.childNodes));
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function clamp(value, min = 0, max = 100) {
  const n = Number(value);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
}

function brand(href = '#/') {
  return `<a class="brand" href="${href}" aria-label="EasyWRT Cloud home"><img src="assets/brand/logo.svg" alt="" width="30" height="30">EasyWRT <em>Cloud</em></a>`;
}

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'EW';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function nameFromEmail(email) {
  const local = String(email).split('@')[0] || 'Tester';
  return local.split(/[._-]+/).filter(Boolean).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ') || 'Tester';
}

function makeAccount(email, name) {
  const now = Date.now();
  return {
    email,
    name: name || nameFromEmail(email),
    joinedAt: now,
    communityTester: true,
    testerSince: now,
    access: 'lifetime-premium'
  };
}

/* ---------------- Plans ---------------- */
const PLANS = {
  free: {
    id: 'free', name: 'Free',
    priceUSD: { monthly: 0, yearly: 0, lifetime: 0 },
    priceINR: { monthly: 0, yearly: 0 },
    limits: { routers: 1, dnsDays: 7, backups: 1, actions: false, webhook: false }
  },
  premium: {
    id: 'premium', name: 'Premium',
    priceUSD: { monthly: 2, yearly: 15, lifetime: 39 },
    priceINR: { monthly: 149, yearly: 999 },
    limits: { routers: 5, dnsDays: 365, backups: 30, actions: true, webhook: true }
  }
};

const PLAN_FEATURES = {
  free: [
    '1 router in your workspace',
    '7-day DNS query history',
    '1 encrypted backup slot',
    'Offline and resource alerts',
    'In-app and email alerts'
  ],
  premium: [
    '5 routers in your workspace',
    '1-year DNS query history',
    '30 encrypted backup slots',
    'All alert rules plus webhook delivery',
    'Remote actions when available'
  ]
};

/* ---------------- Sample workspace data ---------------- */
const DEVICE_SEED = [
  { id: 'dev_mac', name: "Arjun's MacBook", routerId: 'rtr_home', ip: '10.1.1.24', mac: '9A:4C:32:1F:88:0B', connection: 'wifi', vendor: 'Apple', lastSeenAgo: 40 * 1000 },
  { id: 'dev_iphone', name: 'iPhone 15', routerId: 'rtr_home', ip: '10.1.1.31', mac: 'BE:12:6D:44:9A:71', connection: 'wifi', vendor: 'Apple', lastSeenAgo: 2 * MINUTE },
  { id: 'dev_tv', name: 'Living room TV', routerId: 'rtr_home', ip: '10.1.1.42', mac: '2C:54:91:0A:33:6E', connection: 'wired', vendor: 'LG', lastSeenAgo: 15 * MINUTE },
  { id: 'dev_kindle', name: 'Kindle Paperwhite', routerId: 'rtr_home', ip: '10.1.1.58', mac: 'F0:27:2D:61:BC:3A', connection: 'wifi', vendor: 'Amazon', lastSeenAgo: 44 * MINUTE },
  { id: 'dev_mini', name: 'Studio Mac mini', routerId: 'rtr_studio', ip: '10.1.1.20', mac: '3A:7E:44:90:2D:16', connection: 'wired', vendor: 'Apple', lastSeenAgo: 20 * 1000 },
  { id: 'dev_pixel', name: 'Pixel 9', routerId: 'rtr_studio', ip: '10.1.1.36', mac: 'D2:8B:19:6C:AA:04', connection: 'wifi', vendor: 'Google', lastSeenAgo: 3 * MINUTE },
  { id: 'dev_work', name: 'Work laptop', routerId: 'rtr_studio', ip: '10.1.1.49', mac: '5E:31:A8:77:4C:92', connection: 'wifi', vendor: 'Lenovo', lastSeenAgo: 9 * MINUTE },
  { id: 'dev_cabin', name: 'Cabin thermostat', routerId: 'rtr_cabin', ip: '10.1.1.22', mac: 'AC:67:B2:15:0E:4D', connection: 'wifi', vendor: 'Nest', lastSeenAgo: 2 * HOUR + 10 * MINUTE }
];

const DNS_SEED = [
  [2, 'dev_mac', 'api.github.com', 'HTTPS', 'allowed'],
  [3, 'dev_iphone', 'time.apple.com', 'A', 'allowed'],
  [4, 'dev_pixel', 'api.github.com', 'A', 'allowed'],
  [5, 'dev_mac', 'fonts.googleapis.com', 'A', 'allowed'],
  [6, 'dev_tv', 'youtube.com', 'HTTPS', 'allowed'],
  [7, 'dev_mini', 'updates.openwrt.org', 'A', 'allowed'],
  [9, 'dev_iphone', 'ads.doubleclick.net', 'A', 'blocked'],
  [11, 'dev_work', 'slack.com', 'HTTPS', 'allowed'],
  [14, 'dev_mac', 'github.com', 'A', 'allowed'],
  [18, 'dev_pixel', 'telemetry.mozilla.org', 'A', 'blocked'],
  [22, 'dev_kindle', 'www.wikipedia.org', 'HTTPS', 'allowed'],
  [27, 'dev_work', 'cdn.jsdelivr.net', 'A', 'allowed'],
  [34, 'dev_iphone', 'netflix.com', 'HTTPS', 'allowed'],
  [42, 'dev_tv', 'api.github.com', 'A', 'allowed'],
  [51, 'dev_mac', 'chatgpt.com', 'HTTPS', 'allowed'],
  [65, 'dev_mini', 'mail.google.com', 'A', 'allowed'],
  [82, 'dev_pixel', 'analytics.google.com', 'A', 'blocked'],
  [105, 'dev_work', 'docs.google.com', 'HTTPS', 'allowed'],
  [128, 'dev_iphone', 'weather.com', 'A', 'allowed'],
  [168, 'dev_cabin', 'api.weather.gov', 'A', 'allowed'],
  [192, 'dev_mac', 'spotify.com', 'HTTPS', 'allowed'],
  [215, 'dev_tv', 'ads.doubleclick.net', 'A', 'blocked'],
  [270, 'dev_mini', 'registry.npmjs.org', 'A', 'allowed'],
  [330, 'dev_pixel', 'reddit.com', 'HTTPS', 'allowed'],
  [410, 'dev_work', 'linear.app', 'HTTPS', 'allowed'],
  [520, 'dev_mac', 'speedtest.net', 'A', 'allowed'],
  [690, 'dev_iphone', 'telemetry.mozilla.org', 'A', 'blocked'],
  [920, 'dev_tv', 'netflix.com', 'A', 'allowed'],
  [1250, 'dev_mini', 'github.com', 'HTTPS', 'allowed'],
  [1650, 'dev_mac', 'time.apple.com', 'A', 'allowed'],
  [2300, 'dev_work', 'slack.com', 'A', 'allowed'],
  [3400, 'dev_tv', 'youtube.com', 'A', 'allowed'],
  [5200, 'dev_mac', 'updates.openwrt.org', 'A', 'allowed'],
  [7300, 'dev_iphone', 'www.wikipedia.org', 'A', 'allowed']
];

function sampleRouters(now) {
  return [
    { id: 'rtr_home', name: 'Home Gateway', model: 'GL-MT6000', location: 'Living room', ip: '10.1.1.1', wanIp: '203.0.113.24', status: 'online', paused: false, uptimeSec: 14 * 86400 + 5 * 3600 + 22 * 60, cpu: 24, mem: 41, temp: 52, firmware: 'EasyWRT 24.10 · OpenWrt 23.05+', lastCheckin: now - 38 * 1000 },
    { id: 'rtr_studio', name: 'Studio Gateway', model: 'GL-MT3000', location: 'Studio', ip: '10.1.1.1', wanIp: '198.51.100.42', status: 'online', paused: false, uptimeSec: 6 * 86400 + 22 * 3600 + 14 * 60, cpu: 37, mem: 56, temp: 61, firmware: 'EasyWRT 24.10 · OpenWrt 23.05+', lastCheckin: now - 51 * 1000 },
    { id: 'rtr_cabin', name: 'Cabin Router', model: 'Cudy WR3000', location: 'Cabin', ip: '10.1.1.1', wanIp: '203.0.113.91', status: 'offline', paused: false, uptimeSec: 0, cpu: 0, mem: 0, temp: 0, firmware: 'EasyWRT 24.10 · OpenWrt 23.05+', lastCheckin: now - 2 * HOUR - 14 * MINUTE }
  ];
}

function sampleDevices(now) {
  return DEVICE_SEED.map((d) => ({ ...d, lastSeen: now - d.lastSeenAgo }));
}

function sampleDns(now, devices) {
  const byId = new Map(devices.map((d) => [d.id, d]));
  return DNS_SEED.map(([minutesAgo, deviceId, domain, type, status], i) => {
    const device = byId.get(deviceId) || devices[0];
    return {
      id: `dns_${i + 1}`,
      ts: now - minutesAgo * MINUTE,
      deviceId: device.id,
      client: device.name,
      routerId: device.routerId,
      domain,
      type,
      status
    };
  });
}

function sampleBackups(now) {
  return [
    { id: 'bkp_1', routerId: 'rtr_cabin', label: 'Pre-upgrade snapshot', sizeMB: 4.8, createdAt: now - 1 * DAY - 2 * HOUR, encrypted: true, status: 'verified' },
    { id: 'bkp_2', routerId: 'rtr_home', label: 'Weekly snapshot', sizeMB: 5.6, createdAt: now - 2 * DAY - 3 * HOUR, encrypted: true, status: 'verified' },
    { id: 'bkp_3', routerId: 'rtr_studio', label: 'Wi-Fi change rollback point', sizeMB: 4.1, createdAt: now - 3 * DAY - 3 * HOUR, encrypted: true, status: 'verified' },
    { id: 'bkp_4', routerId: 'rtr_home', label: 'Before firewall rules edit', sizeMB: 5.9, createdAt: now - 6 * DAY - 3 * HOUR, encrypted: true, status: 'verified' },
    { id: 'bkp_5', routerId: 'rtr_studio', label: 'Weekly snapshot', sizeMB: 4.3, createdAt: now - 9 * DAY - 3 * HOUR, encrypted: true, status: 'verified' },
    { id: 'bkp_6', routerId: 'rtr_home', label: 'Initial cloud backup', sizeMB: 5.2, createdAt: now - 14 * DAY - 3 * HOUR, encrypted: true, status: 'verified' }
  ];
}

function sampleAlerts(now) {
  return [
    { id: 'alt_cabin_offline', kind: 'offline', tone: 'coral', routerId: 'rtr_cabin', title: 'Cabin Router has gone offline', detail: 'No check-in received for 2 hours 14 minutes. Local traffic may be unaffected.', createdAt: now - (2 * HOUR + 14 * MINUTE), resolvedAt: null },
    { id: 'alt_backup_fail', kind: 'backup', tone: 'amber', routerId: 'rtr_cabin', title: 'Scheduled backup could not run', detail: 'The router was offline when the nightly backup was due.', createdAt: now - (2 * HOUR + 5 * MINUTE), resolvedAt: null },
    { id: 'alt_studio_temp', kind: 'temperature', tone: 'amber', routerId: 'rtr_studio', title: 'Studio Gateway temperature peaked at 74°C', detail: 'Above the 70°C threshold for 6 minutes. Now back at 61°C.', createdAt: now - 5 * HOUR, resolvedAt: now - 4 * HOUR - 20 * MINUTE },
    { id: 'alt_home_cpu', kind: 'cpu', tone: 'amber', routerId: 'rtr_home', title: 'Home Gateway CPU stayed above 90%', detail: 'A large backup job held the router above 90% for 8 minutes.', createdAt: now - 1 * DAY, resolvedAt: now - 22 * HOUR }
  ];
}

function sampleActions(now) {
  return [
    { id: 'act_sample_1', kind: 'speed-test', routerId: 'rtr_home', status: 'done', requestedAt: now - 3 * HOUR, requestedBy: 'Arjun Mehta', detail: '94.2 Mbps down · 41.8 Mbps up · 12 ms ping' },
    { id: 'act_sample_2', kind: 'backup-now', routerId: 'rtr_studio', status: 'done', requestedAt: now - 1 * DAY, requestedBy: 'Arjun Mehta', detail: 'Encrypted snapshot created' }
  ];
}

/* ---------------- State ---------------- */
function defaultPrefs() {
  return { inApp: true, email: true, webhook: false, webhookUrl: '' };
}

function defaultRules() {
  return { offline: true, cpu: true, memory: true, temperature: true, backup: true, newDevice: false };
}

function freshState(account = null) {
  const now = Date.now();
  const devices = sampleDevices(now);
  return {
    version: 2,
    account,
    createdAt: now,
    routers: sampleRouters(now),
    devices,
    dns: sampleDns(now, devices),
    backups: sampleBackups(now),
    alerts: sampleAlerts(now),
    actions: sampleActions(now),
    prefs: defaultPrefs(),
    rules: defaultRules(),
    backupSchedule: true,
    speedResults: {},
    routerSeq: 1
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.routers)) return freshState();
    parsed.prefs = { ...defaultPrefs(), ...(parsed.prefs || {}) };
    parsed.rules = { ...defaultRules(), ...(parsed.rules || {}) };
    if (!Array.isArray(parsed.devices)) parsed.devices = [];
    if (!Array.isArray(parsed.dns)) parsed.dns = [];
    if (!Array.isArray(parsed.backups)) parsed.backups = [];
    if (!Array.isArray(parsed.alerts)) parsed.alerts = [];
    if (!Array.isArray(parsed.actions)) parsed.actions = [];
    if (!parsed.speedResults || typeof parsed.speedResults !== 'object') parsed.speedResults = {};
    if (typeof parsed.backupSchedule !== 'boolean') parsed.backupSchedule = true;
    return parsed;
  } catch {
    return freshState();
  }
}

function readPendingMagic() {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.email && (parsed.mode === 'login' || parsed.mode === 'signup') ? parsed : null;
  } catch {
    return null;
  }
}

function writePendingMagic(pending) {
  try {
    if (pending) sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    else sessionStorage.removeItem(PENDING_KEY);
  } catch { /* storage unavailable: pending stays in memory */ }
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    if (!save._warned) {
      save._warned = true;
      toast('This browser blocked local storage, so changes last only until you reload.', 'error');
    }
  }
}

function isCommunityTester() {
  return !!(state.account && state.account.communityTester);
}

function effectivePlan() {
  return isCommunityTester() ? PLANS.premium : PLANS.free;
}

function getRouters() { return state.routers; }
function routerById(id) { return state.routers.find((r) => r.id === id) || null; }
function routerName(id) { const r = routerById(id); return r ? r.name : 'Removed router'; }
function routerOnline(r) { return !!(r && r.status === 'online' && !r.paused); }
function getDevices() { return state.devices; }
function getAlerts() { return state.alerts.slice().sort((a, b) => Number(!!a.resolvedAt) - Number(!!b.resolvedAt) || b.createdAt - a.createdAt); }
function openAlerts() { return getAlerts().filter((a) => !a.resolvedAt); }
function resolvedAlerts() { return getAlerts().filter((a) => !!a.resolvedAt); }
function getBackups() { return state.backups.slice().sort((a, b) => b.createdAt - a.createdAt); }
function backupById(id) { return state.backups.find((b) => b.id === id) || null; }

/* ---------------- Formatting ---------------- */
const dateTimeFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function fmtDateTime(ts) {
  if (!ts) return '—';
  try { return dateTimeFmt.format(new Date(ts)); } catch { return '—'; }
}

function fmtDate(ts) {
  if (!ts) return '—';
  try { return dateFmt.format(new Date(ts)); } catch { return '—'; }
}

function relTime(ts) {
  const diff = Math.max(0, Date.now() - ts);
  if (diff < 45 * 1000) return 'just now';
  if (diff < HOUR) return `${Math.max(1, Math.round(diff / MINUTE))} min ago`;
  if (diff < DAY) return `${Math.round(diff / HOUR)} h ago`;
  if (diff < 2 * DAY) return 'yesterday';
  if (diff < 14 * DAY) return `${Math.round(diff / DAY)} d ago`;
  return fmtDate(ts);
}

function fmtUptime(sec) {
  if (!sec) return '—';
  const days = Math.floor(sec / 86400);
  const hours = Math.floor((sec % 86400) / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function fmtSize(mb) {
  const n = Number(mb) || 0;
  return n >= 1024 ? `${(n / 1024).toFixed(1)} GB` : `${n.toFixed(1)} MB`;
}

function plural(n, one, many) {
  return `${n} ${n === 1 ? one : (many || one + 's')}`;
}

/* ---------------- Routing ---------------- */
function parseHash() {
  let raw = location.hash.replace(/^#/, '') || '/';
  if (!raw.startsWith('/')) raw = '/' + raw;
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.replace(/\/+$/, '') || '/';
  const params = {};
  new URLSearchParams(queryPart).forEach((v, k) => { params[k] = v; });
  return { path, params, full: path + (queryPart ? '?' + queryPart : '') };
}

function hrefWith(path, params = {}) {
  const usp = new URLSearchParams();
  Object.keys(params).forEach((k) => {
    if (params[k] !== undefined && params[k] !== null && params[k] !== '') usp.set(k, params[k]);
  });
  const q = usp.toString();
  return `#${path}${q ? '?' + q : ''}`;
}

function navigate(href) {
  const clean = String(href || '').startsWith('#') ? href : '#' + href;
  if (location.hash === clean) render({ force: true });
  else location.hash = clean.slice(1);
}

const LEGACY_PATHS = {
  '/app': '/app/overview',
  '/app/': '/app/overview',
  '/app/protection': '/app/overview',
  '/app/rules': '/app/alerts',
  '/app/logs': '/app/logs/dns',
  '/app/logs/protection': '/app/alerts',
  '/app/dns': '/app/logs/dns',
  '/pair-device': '/pair'
};

/* ---------------- Modal + toasts ---------------- */
function openModal(html, { bare = false } = {}) {
  if (!modal || !modalContent) return;
  if (modal.open) modal.close();
  setHTML(modalContent, bare ? html : `<div class="modal-inner">${html}</div>`);
  modal.showModal();
}

function closeModal() {
  if (modal && modal.open) modal.close();
}

function toast(message, tone = 'ok') {
  if (!toastsEl) return;
  const el = document.createElement('div');
  el.className = `toast${tone === 'error' ? ' toast--error' : tone === 'info' ? ' toast--info' : ''}`;
  const iconName = tone === 'error' ? 'alert-triangle' : tone === 'info' ? 'info' : 'check-circle';
  setHTML(el, `${icon(iconName)}<span>${esc(message)}</span>`);
  toastsEl.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 200);
  }, 3600);
}

function downloadFile(filename, text, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function setNotice(id, html = '') {
  const el = document.getElementById(id);
  if (!el) return;
  if (html) { setHTML(el, html); el.hidden = false; }
  else { setHTML(el, ''); el.hidden = true; }
}

function setFieldError(id, message = '') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message || '';
  const input = el.closest('.field')?.querySelector('input, select, textarea');
  if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function shotFrame(src, alt, { url = 'easywrt.cloud', loading = 'lazy', caption = '' } = {}) {
  return `<figure class="shot-frame">
    <div class="shot-chrome" aria-hidden="true"><span class="shot-dots"><span></span><span></span><span></span></span><span class="shot-url">${icon('lock')}${esc(url)}</span></div>
    <img src="${esc(src)}" alt="${esc(alt)}" width="2160" height="1350" loading="${esc(loading)}" decoding="async">
    ${caption ? `<figcaption class="shot-caption">${icon('info')} ${esc(caption)}</figcaption>` : ''}
  </figure>`;
}

function emptyHtml({ iconName = 'info', title = 'Nothing here yet', text = '', action = '' } = {}) {
  return `<div class="empty">${icon(iconName)}<strong>${esc(title)}</strong>${text ? `<p>${esc(text)}</p>` : ''}${action || ''}</div>`;
}

/* ---------------- Charts ---------------- */
let chartSeq = 0;

function rangeLabels(range) {
  const now = Date.now();
  if (range === '24h') return ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now'];
  if (range === '7d') {
    return [6, 5, 4, 3, 2, 1, 0].map((d) => d === 0 ? 'Now' : new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(new Date(now - d * DAY)));
  }
  return [30, 25, 20, 15, 10, 5, 0].map((d) => d === 0 ? 'Now' : `${d}d`);
}

function smoothLine(points) {
  if (!points.length) return '';
  let d = `M ${points[0][0].toFixed(2)},${points[0][1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d;
}

function trendChart({ data, labels, dark = false, color = '#2f7dff', unit = '%', ariaLabel = 'Trend chart' }) {
  const vals = (data || []).map(Number);
  if (vals.length < 2) return '';
  const w = 640, h = 200, padL = 6, padR = 6, padT = 12, padB = 10;
  const rawMax = Math.max(...vals, 1);
  const max = Math.max(10, Math.ceil(rawMax * 1.18 / 10) * 10);
  const xFor = (i) => padL + (i / (vals.length - 1)) * (w - padL - padR);
  const yFor = (v) => padT + (1 - clamp(v, 0, max) / max) * (h - padT - padB);
  const pts = vals.map((v, i) => [xFor(i), yFor(v)]);
  const line = smoothLine(pts);
  const area = `${line} L ${pts[pts.length - 1][0].toFixed(2)},${(h - padB).toFixed(2)} L ${pts[0][0].toFixed(2)},${(h - padB).toFixed(2)} Z`;
  const id = ++chartSeq;
  const ticks = [0, 0.5, 1].map((t) => padT + t * (h - padT - padB));
  return `<div class="trend${dark ? ' trend--dark' : ''}" role="img" aria-label="${esc(ariaLabel)}">
    <div class="trend-y" aria-hidden="true"><span>${max}${esc(unit)}</span><span>${Math.round(max / 2)}${esc(unit)}</span><span>0${esc(unit)}</span></div>
    <div class="trend-plot">
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs><linearGradient id="trendFill${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${esc(color)}" stop-opacity="0.3"/><stop offset="100%" stop-color="${esc(color)}" stop-opacity="0"/></linearGradient></defs>
        <g class="trend-grid">${ticks.map((y) => `<line x1="${padL}" x2="${w - padR}" y1="${y.toFixed(2)}" y2="${y.toFixed(2)}"/>`).join('')}</g>
        <path d="${area}" fill="url(#trendFill${id})"/>
        <path class="trend-line" d="${line}" stroke="${esc(color)}"/>
      </svg>
    </div>
    <div class="trend-x" aria-hidden="true">${labels.map((l) => `<span>${esc(l)}</span>`).join('')}</div>
  </div>`;
}

/* ---------------- Resource helpers ---------------- */
const METRIC_META = {
  cpu: { label: 'CPU load', unit: '%', color: '#2f7dff', icon: 'cpu' },
  mem: { label: 'Memory', unit: '%', color: '#2bb98f', icon: 'server' },
  temp: { label: 'Temperature', unit: '°C', color: '#e39a33', icon: 'thermometer' }
};

function resourceSeries(router, metric, range = '24h') {
  if (!router || router.status !== 'online' || router.paused) return null;
  const base = metric === 'cpu' ? router.cpu : metric === 'mem' ? router.mem : router.temp;
  const amp = metric === 'temp' ? 5 : 7;
  const offsets = range === '7d' ? [-9, -4, -6, -1, -3, 2, -2] : range === '30d' ? [-12, -7, -9, -3, -5, 1, -4] : [-8, -4, -6, -1, -3, 3, -2];
  const seed = router.id.length + metric.length;
  return offsets.map((d, i) => clamp(Math.round(base + (d * amp) / 5 + ((seed * (i + 1)) % 5 - 2)), metric === 'temp' ? 28 : 1, 99));
}

function fleetSeries(range = '24h') {
  const online = getRouters().filter((r) => routerOnline(r));
  if (!online.length) return null;
  const avg = (key) => Math.round(online.reduce((sum, r) => sum + (Number(r[key]) || 0), 0) / online.length);
  const base = [avg('cpu'), avg('cpu') + 5, avg('cpu') + 2, avg('cpu') + 7, avg('cpu') + 3, avg('cpu') + 6, avg('cpu') + 1];
  const mod = range === '7d' ? [-2, 1, -1, 3, 0, 2, 1] : range === '30d' ? [-4, -1, -2, 2, 0, 3, -1] : [0, 1, -1, 2, 0, 1, 0];
  return base.map((v, i) => clamp(v + mod[i], 1, 99));
}

/* ---------------- Action definitions ---------------- */
const ACTION_DEFS = {
  'speed-test': { title: 'Run a speed test', desc: 'Measure download, upload, and ping through the current WAN.', button: 'Run speed test', icon: 'activity', done: 'Speed test complete' },
  'pause-reporting': { title: 'Pause cloud reporting', desc: 'Stop check-ins and DNS snapshots from this router. Local routing and the local UI keep working.', button: 'Pause reporting', icon: 'pause', done: 'Cloud reporting paused' },
  'resume-reporting': { title: 'Resume cloud reporting', desc: 'Let this router send check-ins and DNS snapshots again.', button: 'Resume reporting', icon: 'play', done: 'Cloud reporting resumed' },
  'backup-now': { title: 'Create encrypted backup', desc: 'Ask the router for an on-demand config snapshot and store the ciphertext off-box.', button: 'Create backup', icon: 'database', done: 'Encrypted backup created' }
};

function actionKindLabel(kind) {
  return ACTION_DEFS[kind]?.title || kind;
}

function actionStatusPill(status) {
  if (status === 'done') return '<span class="status-pill"><span class="status-dot"></span>Done</span>';
  if (status === 'failed') return '<span class="status-pill status-pill--off"><span class="status-dot status-dot--off"></span>Failed</span>';
  return '<span class="status-pill status-pill--info"><span class="status-dot status-dot--info"></span>Queued</span>';
}

function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 1000).toString(36)}`;
}

function createDemoBackup(routerId, label = 'Manual snapshot') {
  const at = Date.now();
  const backup = {
    id: makeId('bkp'),
    routerId,
    label,
    sizeMB: Number((3.8 + Math.random() * 2.2).toFixed(1)),
    createdAt: at,
    encrypted: true,
    status: 'verified',
    demo: true
  };
  state.backups.unshift(backup);
  return backup;
}
