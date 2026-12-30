/* EasyWRT Cloud — router, auth flows, console event wiring. */
/* eslint-disable no-undef, no-unused-vars */

const HOME_TITLE = 'EasyWRT Cloud — your EasyWRT router, remembered';

function safeNext(value, fallback = '/app/overview') {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}

function setBodyLight(light) {
  document.body.classList.toggle('surface-light', !!light);
}

function setDocTitle() {
  document.title = UI.pageTitle ? `${UI.pageTitle} · EasyWRT Cloud` : HOME_TITLE;
}

function applyRouteParams(path, params) {
  if (path === '/login' || path === '/signup') UI.pendingMagic = UI.pendingMagic || readPendingMagic();
  if (!state.account && path.startsWith('/app')) {
    const next = location.hash.replace(/^#/, '') || '/app/overview';
    navigate(hrefWith('/login', { next }));
    return false;
  }
  if (!state.account && path === '/pair') {
    navigate(hrefWith('/login', { next: '/pair' }));
    return false;
  }
  return true;
}

function render({ force = false, scroll = false } = {}) {
  const { path, params } = parseHash();
  const legacy = LEGACY_PATHS[path];
  if (legacy) {
    navigate(hrefWith(legacy, params));
    return;
  }
  UI.route = { path, params };
  UI.pageTitle = '';
  let html = '';
  let light = false;
  let ok = true;

  if (path === '/') html = renderHome();
  else if (path === '/community') html = renderCommunity();
  else if (path === '/pricing') html = renderPricing(params);
  else if (path === '/self-host') html = renderSelfHost();
  else if (path === '/security') html = renderSecurity();
  else if (path === '/faq') html = renderFaq();
  else if (path === '/terms') html = renderTerms();
  else if (path === '/login') { light = true; html = renderLogin(params); }
  else if (path === '/signup') { light = true; html = renderSignup(params); }
  else if (path === '/pair') {
    ok = applyRouteParams(path, params);
    if (ok) { light = true; html = renderPair(); }
  } else if (path === '/app' || path.startsWith('/app/')) {
    ok = applyRouteParams(path, params);
    if (ok) { light = true; html = renderApp(path, params); }
  } else {
    html = renderNotFound();
  }
  if (!ok) return;

  setHTML(root, html);
  setBodyLight(light);
  setDocTitle();
  if (path === '/pair' && UI.pairing && UI.pairing.step === 2) {
    const codeInput = document.getElementById('pair-code');
    if (codeInput) codeInput.focus();
  }
  if (scroll) window.scrollTo(0, 0);
}

/* ---------------- Toast + clipboard helpers ---------------- */
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error('Clipboard unavailable'));
}

function csvCell(value) {
  return `"${String(value == null ? '' : value).replace(/"/g, '""')}"`;
}

function downloadDnsCsv() {
  const header = ['time', 'domain', 'type', 'decision', 'device', 'router'];
  const lines = state.dns.map((e) => [new Date(e.ts).toISOString(), e.domain, e.type || 'A', e.status, deviceById(e.deviceId)?.name || e.client || '', routerName(e.routerId)].map(csvCell).join(','));
  downloadFile('easywrt-cloud-dns-history.csv', [header.join(','), ...lines].join('\n'), 'text/csv');
  toast('DNS history CSV downloaded.');
}

function downloadDnsJson() {
  downloadFile('easywrt-cloud-dns-history.json', JSON.stringify(state.dns, null, 2), 'application/json');
  toast('DNS history JSON downloaded.');
}

function downloadWorkspaceJson() {
  downloadFile('easywrt-cloud-workspace.json', JSON.stringify(state, null, 2), 'application/json');
  toast('Workspace JSON downloaded.');
}

/* ---------------- Search modal ---------------- */
function searchModalHtml(query = '') {
  const q = String(query || '');
  return `<div class="search-modal">
    <form id="search-form" class="search-box" role="search">
      <label class="sr-only" for="workspace-search">Search workspace</label>
      <span class="search-box-icon">${icon('search')}</span>
      <input id="workspace-search" name="q" type="search" placeholder="Search routers, devices, domains, backups…" value="${esc(q)}" autocomplete="off" autofocus>
      <button type="submit" class="btn btn-primary btn-sm">Search</button>
    </form>
    <div id="search-results" class="search-results" aria-live="polite">${searchResultsHtml(searchWorkspace(q), q)}</div>
    <p class="search-foot">${icon('info')} Searches only this demo workspace. Press Esc to close.</p>
  </div>`;
}

function openSearchModal(query = '') {
  if (!state.account) return;
  openModal(searchModalHtml(query));
  const input = document.getElementById('workspace-search');
  if (input) { input.focus(); input.select(); }
}

function updateSearchResults(query) {
  const results = document.getElementById('search-results');
  if (results) setHTML(results, searchResultsHtml(searchWorkspace(query), query));
}

/* ---------------- Auth + pairing ---------------- */
function startMagicLink(mode, email, next) {
  const pending = { email, mode, next: safeNext(next), sentAt: Date.now() };
  UI.pendingMagic = pending;
  writePendingMagic(pending);
  UI.formError = '';
  closeModal();
  render({ force: true });
}

function openMagicLink() {
  const pending = UI.pendingMagic || readPendingMagic();
  if (!pending) {
    UI.pendingMagic = null;
    render({ force: true });
    return;
  }
  const existing = state.account && state.account.email === pending.email;
  if (!existing) state = freshState(makeAccount(pending.email));
  if (state.account) {
    state.account.communityTester = true;
    state.account.access = 'lifetime-premium';
    state.account.testerSince = state.account.testerSince || Date.now();
  }
  UI.pendingMagic = null;
  writePendingMagic(null);
  UI.formError = '';
  UI.navOpen = false;
  UI.pairing = null;
  save();
  const destination = safeNext(pending.next, '/app/overview');
  if (pending.mode === 'signup') toast('Welcome to community testing. Premium is free for life on your account.');
  else if (existing) toast('Signed in with your magic link.');
  else toast('Signed in. This demo workspace is ready.');
  navigate('#' + destination);
}

function signInDemo(next) {
  state = freshState(makeAccount(DEMO_ACCOUNT.email, DEMO_ACCOUNT.name));
  state.account.testerSince = state.account.testerSince || state.createdAt;
  save();
  UI.pendingMagic = null;
  writePendingMagic(null);
  UI.formError = '';
  UI.pairing = null;
  UI.navOpen = false;
  navigate('#' + safeNext(next));
}

function signOut() {
  state = freshState();
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage unavailable */ }
  UI.pendingMagic = null;
  writePendingMagic(null);
  UI.pairing = null;
  UI.formError = '';
  UI.navOpen = false;
  UI.dnsFilter = null;
  closeModal();
  if (location.hash === '#/' || location.hash === '') render({ force: true });
  else navigate('#/');
  toast('Signed out. This browser workspace was cleared.');
}

function beginPairing() {
  if (!state.account) {
    navigate(hrefWith('/login', { next: '/pair' }));
    return;
  }
  const plan = effectivePlan();
  if (state.routers.length >= plan.limits.routers) {
    toast(`All ${plan.limits.routers} router slots on ${plan.name} are in use. Remove a router before pairing another.`, 'error');
    return;
  }
  resetPairing();
  if (location.hash === '#/pair') render({ force: true });
  else navigate('#/pair');
}

function confirmPairing() {
  const s = UI.pairing;
  if (!s) return;
  const plan = effectivePlan();
  if (state.routers.length >= plan.limits.routers) {
    s.step = 1;
    UI.formError = `All ${plan.limits.routers} router slots on ${plan.name} are in use. Remove a router before pairing another.`;
    render({ force: true });
    return;
  }
  const now = Date.now();
  const router = {
    id: makeId('rtr'),
    name: s.name.trim() || 'Home Router',
    model: s.model.trim() || 'EasyWRT gateway',
    location: 'Paired in demo',
    ip: '10.1.1.1',
    wanIp: '203.0.113.10',
    status: 'online',
    paused: false,
    uptimeSec: 0,
    cpu: 6,
    mem: 18,
    temp: 38,
    firmware: 'EasyWRT 24.10',
    lastCheckin: now,
    demo: true
  };
  state.routers.push(router);
  state.routerSeq = (Number(state.routerSeq) || 1) + 1;
  s.routerId = router.id;
  s.step = 4;
  UI.formError = '';
  save();
  render({ force: true });
  toast(`${router.name} paired in this demo workspace.`);
}

/* ---------------- Console action helpers ---------------- */
function logAction(kind, routerId, detail) {
  state.actions.unshift({
    id: makeId('act'),
    kind,
    routerId,
    status: 'done',
    requestedAt: Date.now(),
    requestedBy: state.account ? state.account.name : 'Tester',
    detail
  });
}

function runBackup(routerId) {
  const router = routerById(routerId) || primaryRouter();
  if (!router) {
    toast('Pair a router before creating a backup.', 'error');
    return;
  }
  const backup = createDemoBackup(router.id, 'Manual snapshot');
  logAction('backup-now', router.id, `Encrypted backup created: ${backup.label} (${fmtSize(backup.sizeMB)}).`);
  save();
  toast(`Encrypted backup created for ${router.name}.`);
  render({ force: true });
}

function toggleRouterPause(routerId) {
  const router = routerById(routerId);
  if (!router) return;
  router.paused = !router.paused;
  if (!router.paused) router.lastCheckin = Date.now();
  logAction(router.paused ? 'pause-reporting' : 'resume-reporting', router.id, router.paused ? 'Cloud reporting paused from the console.' : 'Cloud reporting resumed from the console.');
  save();
  toast(router.paused ? `${router.name} reporting paused. Local routing is unaffected.` : `${router.name} reporting resumed.`);
  render({ force: true });
}

function runSpeedTest(routerId) {
  const router = routerById(routerId);
  if (!router) return;
  if (!routerOnline(router)) {
    toast('Speed tests need an online, reporting router.', 'error');
    return;
  }
  const seed = Array.from(router.id).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const down = 240 + ((seed * 7) % 640);
  const up = 38 + ((seed * 3) % 180);
  const ping = 5 + (seed % 17);
  const at = Date.now();
  state.speedResults[router.id] = { down, up, ping, at };
  logAction('speed-test', router.id, `Download ${down} Mbps · upload ${up} Mbps · ping ${ping} ms.`);
  save();
  toast(`Speed test complete for ${router.name}.`);
  render({ force: true });
}

function markAlertResolved(alertId) {
  const alert = state.alerts.find((a) => a.id === alertId);
  if (!alert || alert.resolvedAt) return;
  alert.resolvedAt = Date.now();
  save();
  toast('Alert resolved.');
  render({ force: true });
}

function resolveAllAlerts() {
  const open = openAlerts();
  if (!open.length) return;
  const now = Date.now();
  open.forEach((a) => { a.resolvedAt = now; });
  save();
  toast(`${plural(open.length, 'alert')} resolved.`);
  render({ force: true });
}

function openDeleteRouterModal(routerId) {
  const router = routerById(routerId);
  if (!router) return;
  openModal(deleteRouterModal(router));
}

function confirmDeleteRouter(routerId) {
  const router = routerById(routerId);
  if (!router) { closeModal(); return; }
  state.routers = state.routers.filter((r) => r.id !== routerId);
  state.devices = state.devices.filter((d) => d.routerId !== routerId);
  state.dns = state.dns.filter((e) => e.routerId !== routerId);
  state.backups = state.backups.filter((b) => b.routerId !== routerId);
  state.alerts = state.alerts.filter((a) => a.routerId !== routerId);
  state.actions = state.actions.filter((a) => a.routerId !== routerId);
  delete state.speedResults[routerId];
  save();
  closeModal();
  toast(`${router.name} removed from this demo workspace.`);
  const { path } = parseHash();
  if (path === `/app/routers/${routerId}`) navigate('#/app/routers');
  else render({ force: true });
}

function openResetWorkspaceModal() { openModal(resetWorkspaceModal()); }

function confirmResetWorkspace() {
  const account = state.account;
  state = freshState(account);
  save();
  closeModal();
  UI.formError = '';
  UI.dnsFilter = null;
  UI.overviewRange = '7d';
  UI.metricRange = '24h';
  UI.alertRouter = 'all';
  toast('Workspace reset to the original sample data.');
  render({ force: true });
}

/* ---------------- Click events ---------------- */
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const isLink = el.tagName === 'A' && el.hasAttribute('href');

  if (action === 'scroll-to') {
    event.preventDefault();
    const target = document.getElementById(el.dataset.target || '');
    if (target) {
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    return;
  }
  if (action === 'close-modal') { closeModal(); return; }
  if (action === 'toggle-nav') {
    event.preventDefault();
    UI.navOpen = !UI.navOpen;
    render({ force: true });
    return;
  }
  if (action === 'copy-value') {
    event.preventDefault();
    const value = el.dataset.value || '';
    copyText(value).then(() => toast('Code copied.')).catch(() => toast('Could not copy automatically. Select the code and copy it.', 'error'));
    return;
  }
  if (action === 'begin-pair') {
    if (!state.account) {
      if (isLink) return;
      event.preventDefault();
      beginPairing();
      return;
    }
    const plan = effectivePlan();
    if (state.routers.length >= plan.limits.routers) {
      event.preventDefault();
      toast(`All ${plan.limits.routers} router slots on ${plan.name} are in use. Remove a router before pairing another.`, 'error');
      return;
    }
    resetPairing();
    if (isLink) return;
    if (location.hash === '#/pair') render({ force: true });
    else navigate('#/pair');
    return;
  }
  if (isLink) return;

  event.preventDefault();
  switch (action) {
    case 'demo-signin':
      signInDemo(el.dataset.next || '/app/overview');
      break;
    case 'reset-magic':
      UI.pendingMagic = null;
      writePendingMagic(null);
      UI.formError = '';
      render({ force: true });
      break;
    case 'open-magic-link':
      openMagicLink();
      break;
    case 'pair-cancel':
      resetPairing();
      navigate('#/app/routers');
      break;
    case 'pair-back':
    case 'pair-edit':
      if (UI.pairing) UI.pairing.step = 1;
      UI.formError = '';
      render({ force: true });
      break;
    case 'pair-confirm':
      confirmPairing();
      break;
    case 'pair-restart':
      resetPairing();
      render({ force: true });
      break;
    case 'pair-view-router':
      if (UI.pairing && UI.pairing.routerId) navigate(`#/app/routers/${UI.pairing.routerId}`);
      else navigate('#/app/routers');
      break;
    case 'toggle-nav':
      UI.navOpen = !UI.navOpen;
      render({ force: true });
      break;
    case 'overview-range':
      UI.overviewRange = el.dataset.range || '7d';
      render({ force: true });
      break;
    case 'router-metric-range':
      UI.metricRange = el.dataset.range || '24h';
      render({ force: true });
      break;
    case 'router-pause':
      toggleRouterPause(el.dataset.id || '');
      break;
    case 'router-speed-test':
      runSpeedTest(el.dataset.id || '');
      break;
    case 'run-backup':
      runBackup(el.dataset.id || '');
      break;
    case 'restart-router': {
      const router = routerById(el.dataset.id || '');
      if (router) {
        router.status = 'online';
        router.lastCheckin = Date.now();
        router.uptimeSec = 0;
        save();
        toast(`Restart request sent to ${router.name}. It is reporting online in this demo.`);
        render({ force: true });
      }
      break;
    }
    case 'ack-alert':
      markAlertResolved(el.dataset.id || '');
      break;
    case 'resolve-all-alerts':
      resolveAllAlerts();
      break;
    case 'open-search':
      openSearchModal('');
      break;
    case 'dns-clear-filters':
      UI.dnsFilter = { router: 'all', status: 'all', q: '' };
      navigate('#/app/logs/dns');
      break;
    case 'download-dns-csv':
      downloadDnsCsv();
      break;
    case 'download-dns-json':
      downloadDnsJson();
      break;
    case 'download-data-json':
      downloadWorkspaceJson();
      break;
    case 'open-delete-router':
      openDeleteRouterModal(el.dataset.id || '');
      break;
    case 'confirm-delete-router':
      confirmDeleteRouter(el.dataset.id || '');
      break;
    case 'open-reset-workspace':
      openResetWorkspaceModal();
      break;
    case 'confirm-reset-workspace':
      confirmResetWorkspace();
      break;
    case 'sign-out':
      signOut();
      break;
    case 'set-pricing': {
      const term = el.dataset.term || 'monthly';
      const currency = (el.dataset.currency || 'usd').toLowerCase();
      const path = UI.route ? UI.route.path : '/';
      if (path === '/pricing') {
        navigate(hrefWith('/pricing', { term, currency: currency === 'inr' ? 'INR' : 'USD' }));
      } else {
        UI.pricing = {
          term: term === 'yearly' ? 'annual' : term === 'lifetime' ? 'annual' : term,
          currency: currency === 'inr' ? 'inr' : 'usd'
        };
        render({ force: true });
      }
      break;
    }
    default:
      break;
  }
});

/* ---------------- Change events ---------------- */
document.addEventListener('change', (event) => {
  const el = event.target.closest('input[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'toggle-backup-schedule') {
    state.backupSchedule = !!el.checked;
    save();
    toast(state.backupSchedule ? 'Daily backups will be requested in the full service.' : 'Daily backups turned off.');
  } else if (action === 'rule-change') {
    const key = el.dataset.key || '';
    if (key && Object.prototype.hasOwnProperty.call(state.rules, key)) {
      state.rules[key] = !!el.checked;
      save();
      toast('Alert rule saved.');
    }
  } else if (action === 'pref-change') {
    const key = el.dataset.key || '';
    if (key && Object.prototype.hasOwnProperty.call(state.prefs, key)) {
      state.prefs[key] = !!el.checked;
      save();
      toast('Notification channel saved.');
      render({ force: true });
    }
  }
});

/* ---------------- Input events ---------------- */
document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'workspace-search') {
    updateSearchResults(el.value);
  } else if (el.id === 'auth-email') {
    setFieldError('auth-email-error', '');
    el.removeAttribute('aria-invalid');
  } else if (el.id === 'pair-name') {
    setFieldError('pair-name-error', '');
    el.removeAttribute('aria-invalid');
  } else if (el.id === 'pair-code') {
    setFieldError('pair-code-error', '');
    el.removeAttribute('aria-invalid');
    const cleaned = formatPairCode(el.value);
    if (el.value !== cleaned) el.value = cleaned;
  } else if (el.id === 'webhook-url') {
    setFieldError('webhook-error', '');
  }
});

/* ---------------- Form submits ---------------- */
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!form || !form.id) return;

  if (form.id === 'magic-form') {
    event.preventDefault();
    const emailEl = document.getElementById('auth-email');
    const email = (emailEl?.value || '').trim().toLowerCase();
    if (!email) {
      setFieldError('auth-email-error', 'Enter your email address.');
      emailEl?.setAttribute('aria-invalid', 'true');
      emailEl?.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setFieldError('auth-email-error', 'Enter a valid email address, like you@example.com.');
      emailEl?.setAttribute('aria-invalid', 'true');
      emailEl?.focus();
      return;
    }
    startMagicLink(form.dataset.mode === 'signup' ? 'signup' : 'login', email, form.dataset.next || '/app/overview');
    return;
  }

  if (form.id === 'pair-form-1') {
    event.preventDefault();
    const nameEl = document.getElementById('pair-name');
    const modelEl = document.getElementById('pair-model');
    const name = (nameEl?.value || '').trim();
    if (!name) {
      setFieldError('pair-name-error', 'Give this router a name so you can recognise it later.');
      nameEl?.setAttribute('aria-invalid', 'true');
      nameEl?.focus();
      return;
    }
    if (name.length > 40) {
      setFieldError('pair-name-error', 'Keep the name to 40 characters or fewer.');
      nameEl?.setAttribute('aria-invalid', 'true');
      nameEl?.focus();
      return;
    }
    if (state.routers.length >= effectivePlan().limits.routers) {
      UI.formError = `All ${effectivePlan().limits.routers} router slots on ${effectivePlan().name} are in use. Remove a router before pairing another.`;
      render({ force: true });
      return;
    }
    if (!UI.pairing) resetPairing();
    UI.pairing.name = name;
    UI.pairing.model = (modelEl?.value || '').trim();
    UI.pairing.step = 2;
    UI.pairing.codeInput = '';
    UI.formError = '';
    render({ force: true });
    return;
  }

  if (form.id === 'pair-code-form') {
    event.preventDefault();
    const codeEl = document.getElementById('pair-code');
    const entered = normalizePairCode(codeEl?.value || '');
    if (!UI.pairing) { resetPairing(); UI.pairing.step = 2; }
    if (entered.length !== 8) {
      setFieldError('pair-code-error', 'Enter the full 8-character pairing code.');
      codeEl?.setAttribute('aria-invalid', 'true');
      codeEl?.focus();
      return;
    }
    if (entered !== normalizePairCode(UI.pairing.code)) {
      UI.pairing.codeInput = formatPairCode(entered);
      setFieldError('pair-code-error', 'That code doesn’t match the one on your router’s Cloud screen. Check it and try again.');
      codeEl?.setAttribute('aria-invalid', 'true');
      codeEl?.focus();
      return;
    }
    UI.pairing.codeInput = '';
    UI.pairing.step = 3;
    UI.formError = '';
    render({ force: true });
    return;
  }

  if (form.id === 'dns-filter-form') {
    event.preventDefault();
    const q = (document.getElementById('dns-search')?.value || '').trim();
    const router = document.getElementById('dns-router')?.value || 'all';
    const status = document.getElementById('dns-status')?.value || 'all';
    const params = { q: q || '', router: router !== 'all' ? router : '', status: status !== 'all' ? status : '' };
    navigate(hrefWith('/app/logs/dns', params));
    return;
  }

  if (form.id === 'webhook-form') {
    event.preventDefault();
    const input = document.getElementById('webhook-url');
    const value = (input?.value || '').trim();
    let valid = false;
    try {
      const url = new URL(value);
      valid = (url.protocol === 'https:' || url.protocol === 'http:') && !!url.hostname;
    } catch { valid = false; }
    if (!valid) {
      setFieldError('webhook-error', 'Enter a full URL starting with https:// or http://.');
      input?.setAttribute('aria-invalid', 'true');
      input?.focus();
      return;
    }
    state.prefs.webhookUrl = value;
    save();
    setFieldError('webhook-error', '');
    toast('Webhook URL saved for this demo.');
    return;
  }

  if (form.id === 'search-form') {
    event.preventDefault();
    const input = document.getElementById('workspace-search');
    updateSearchResults(input?.value || '');
    input?.focus();
  }
});

/* ---------------- Keyboard shortcuts ---------------- */
document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const modifier = event.metaKey || event.ctrlKey;
  const target = event.target;
  const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
  if (modifier && key === 'k' && state.account && !(modal && modal.open)) {
    event.preventDefault();
    openSearchModal('');
  }
});

/* ---------------- Boot ---------------- */
function init() {
  if (!location.hash || location.hash === '#') {
    try { history.replaceState(null, '', '#/'); } catch { location.hash = '/'; }
  }
  UI.pendingMagic = readPendingMagic();
  UI.pricing = { term: 'annual', currency: 'usd' };
  window.addEventListener('hashchange', () => {
    UI.navOpen = false;
    UI.formError = '';
    if (modal && modal.open) closeModal();
    render({ scroll: true });
  });
  render({ force: true });
}

init();
