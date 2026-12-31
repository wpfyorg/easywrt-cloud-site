/* EasyWRT Cloud — authenticated console demo views. */
/* eslint-disable no-undef, no-unused-vars */

function workspaceName() {
  if (!state.account) return 'Your workspace';
  const first = String(state.account.name || '').trim().split(/\s+/)[0];
  return `${first || 'Your'}'s Workspace`;
}

function pageHead({ eyebrow = '', title = '', sub = '', actions = '' } = {}) {
  return `<div class="page-head">
    <div class="page-head-main">
      ${eyebrow ? `<p class="eyebrow eyebrow--light">${esc(eyebrow)}</p>` : ''}
      <h1>${title}</h1>
      ${sub ? `<p class="page-sub">${sub}</p>` : ''}
    </div>
    ${actionWrap(actions)}
  </div>`;
}
function actionWrap(actions) {
  return actions ? `<div class="page-actions">${actions}</div>` : '';
}

function primaryRouter() {
  return onlineRouters()[0] || state.routers[0] || null;
}
function onlineRouters() {
  return state.routers.filter((r) => routerOnline(r));
}
function deviceById(id) {
  return state.devices.find((d) => d.id === id) || null;
}
function routerStatusPill(r) {
  if (r.paused) return `<span class="status-pill status-pill--neutral">${icon('pause')} Paused</span>`;
  if (r.status === 'online') return `<span class="status-pill"><span class="status-dot"></span> Online</span>`;
  return `<span class="status-pill status-pill--off"><span class="status-dot status-dot--off"></span> Offline</span>`;
}
function routerCheckinText(r) {
  if (r.paused) return `Reporting paused · last check-in ${relTime(r.lastCheckin)}`;
  return `${relTime(r.lastCheckin)}`;
}
function highestAlertCount() {
  return openAlerts().length;
}
function alertIcon(kind) {
  if (kind === 'backup') return 'archive';
  if (kind === 'cpu') return 'cpu';
  if (kind === 'memory') return 'server';
  if (kind === 'temperature') return 'thermometer';
  if (kind === 'newDevice') return 'devices';
  return 'cloud';
}
function alertDetail(a) {
  const router = a.routerId ? routerName(a.routerId) : 'Workspace';
  return `${router}${a.detail ? ' · ' + a.detail : ''}`;
}

/* ---------------- Shell ---------------- */
const CONSOLE_NAV = [
  { path: '/app/overview', label: 'Overview', icon: 'grid' },
  { path: '/app/routers', label: 'Routers', icon: 'router' },
  { path: '/app/alerts', label: 'Alerts', icon: 'alert' },
  { path: '/app/backups', label: 'Backups', icon: 'archive' },
  { path: '/app/billing', label: 'Billing & plan', icon: 'credit-card' },
  { path: '/app/account', label: 'Account & terms', icon: 'user' }
];

function navActive(path, target) {
  if (target === '/app/routers') return path === '/app/routers' || path.startsWith('/app/routers/') || path === '/app/logs/dns';
  if (target === '/app/alerts') return path === '/app/alerts' || path.startsWith('/app/alerts/');
  return path === target;
}

function consoleSidebar(path) {
  const account = state.account || { name: 'Tester', email: '' };
  const plan = effectivePlan();
  const used = state.routers.length;
  const max = plan.limits.routers;
  const pct = Math.round((used / Math.max(1, max)) * 100);
  const alerts = highestAlertCount();
  const links = CONSOLE_NAV.map((item) => {
    const alertBadge = item.path === '/app/alerts' && alerts > 0 ? `<span class="badge badge--alert" aria-label="${alerts} open alerts">${alerts}</span>` : '';
    return `<a class="side-link${navActive(path, item.path) ? ' is-active' : ''}" href="#${item.path}"${navActive(path, item.path) ? ' aria-current="page"' : ''}>${icon(item.icon)}<span>${esc(item.label)}</span>${alertBadge}</a>`;
  });
  return `<aside class="app-side" id="app-side" aria-label="Workspace navigation">
    <div class="side-brand">${brand('#/')}</div>
    <div class="workspace-chip">
      <span class="workspace-tile" aria-hidden="true">${initials(workspaceName())}</span>
      <span class="workspace-text"><strong class="workspace-name">${esc(workspaceName())}</strong><span class="workspace-role">Demo workspace · local data</span></span>
    </div>
    <nav class="side-nav" aria-label="Console pages">
      <p class="side-section-label">Workspace</p>
      ${links.slice(0, 5).join('')}
      <p class="side-section-label">Settings & help</p>
      ${links.slice(5).join('')}
      <a class="side-link" href="#/terms">${icon('file-text')}<span>Terms of service</span></a>
      <a class="side-link" href="#/community">${icon('message')}<span>Community & testing</span></a>
    </nav>
    <div class="side-spacer"></div>
    <div class="side-usage">
      <div class="usage-head"><strong>Premium</strong><span>Free for life</span></div>
      <div class="usage-row"><span>Routers</span><b>${used} / ${max} used</b></div>
      <div class="meter meter--mint"><span style="width:${clamp(pct, 0, 100)}%"></span></div>
      <p class="usage-meta">Community testing · lifetime Premium unlocked</p>
    </div>
    <div class="side-user">
      <span class="avatar" aria-hidden="true">${initials(account.name)}</span>
      <div class="side-user-text"><strong>${esc(account.name)}</strong><span>${esc(account.email)}</span></div>
      <button type="button" class="od-icon side-signout" data-action="sign-out" aria-label="Sign out" title="Sign out">${icon('logout')}</button>
    </div>
  </aside>`;
}

function appBar() {
  const alerts = highestAlertCount();
  const router = primaryRouter();
  const backupBtn = router
    ? `<button type="button" class="btn btn-outline-dark btn-sm app-backup-btn" data-action="run-backup" data-id="${esc(router.id)}">${icon('archive')} Back up</button>`
    : '';
  return `<header class="app-bar">
    <button type="button" class="app-menu-btn od-icon" data-action="toggle-nav" aria-label="Open navigation" aria-controls="app-side" aria-expanded="${UI.navOpen ? 'true' : 'false'}">${icon('menu')}</button>
    <div class="app-crumb">${icon('cloud')}<span>${esc(workspaceName())}</span><span aria-hidden="true">/</span><strong>${esc(UI.pageTitle || 'Console')}</strong></div>
    <div class="app-bar-actions">
      <button type="button" class="app-search" data-action="open-search" aria-label="Search workspace (opens search)">${icon('search')}<span>Search workspace</span><kbd>Ctrl K</kbd></button>
      ${backupBtn}
      <a class="od-icon app-bell" href="#/app/alerts" aria-label="${alerts ? alerts + ' open alerts' : 'No open alerts'}">${icon('bell')}${alerts ? `<span class="alert-count-dot">${alerts}</span>` : ''}</a>
    </div>
  </header>`;
}

function appBackdrop() {
  return `<button type="button" class="app-backdrop" data-action="toggle-nav" aria-label="Close navigation"></button>`;
}

function consoleNotFound() {
  return pageHead({ title: 'That console page moved.', sub: 'The address you opened isn’t part of this demo workspace, or it may have been renamed.' })
    + `<div class="panel"><div class="empty">${icon('info')}<h2>Nothing at this address</h2><p>Try the overview or pick a page from the sidebar.</p><a class="btn btn-primary" href="#/app/overview">Go to overview ${icon('arrow-right')}</a></div></div>`;
}

function consoleRoute(path, params) {
  if (path === '/app/overview') return { title: 'Overview', html: renderOverview() };
  if (path === '/app/routers') return { title: 'Routers', html: renderRouters() };
  const routerMatch = path.match(/^\/app\/routers\/([^/]+)$/);
  if (routerMatch) {
    const router = routerById(routerMatch[1]);
    return { title: router ? router.name : 'Router', html: renderRouterDetail(routerMatch[1], params) };
  }
  if (path === '/app/logs/dns') {
    UI.dnsFilter = { router: params.router || 'all', status: params.status === 'blocked' || params.status === 'allowed' ? params.status : 'all', q: params.q || '' };
    return { title: 'DNS history', html: renderDns() };
  }
  if (path === '/app/backups') return { title: 'Backups', html: renderBackups() };
  if (path === '/app/alerts') {
    UI.alertRouter = params.router || 'all';
    return { title: 'Alerts', html: renderAlerts() };
  }
  if (path === '/app/billing') return { title: 'Billing & plan', html: renderBilling() };
  if (path === '/app/account') return { title: 'Account & terms', html: renderAccount() };
  return { title: 'Not found', html: consoleNotFound() };
}

function renderApp(path, params) {
  const route = consoleRoute(path, params);
  UI.pageTitle = route.title;
  return `<div class="app-shell${UI.navOpen ? ' app-nav-open' : ''}">
    ${consoleSidebar(path)}
    ${appBackdrop()}
    <div class="app-frame">
      ${appBar()}
      <main id="main" class="app-content" tabindex="-1"><div class="console-page">${route.html}</div></main>
    </div>
  </div>`;
}

/* ---------------- Overview ---------------- */
function dnsSeries(range) {
  const span = range === '24h' ? DAY : range === '30d' ? 30 * DAY : 7 * DAY;
  const start = Date.now() - span;
  const labels = rangeLabels(range);
  const data = labels.map((_, i) => {
    const end = start + span * ((i + 1) / labels.length);
    return state.dns.filter((e) => e.ts >= start && e.ts <= end).length;
  });
  return { labels, data };
}
function rangeButtons(action, current, routerId = '') {
  const ranges = [['24h', '24 hours'], ['7d', '7 days'], ['30d', '30 days']];
  return `<div class="range-group" role="group" aria-label="Chart period">
    ${ranges.map(([value, label]) => `<button type="button" class="range-btn${current === value ? ' is-active' : ''}" data-action="${action}" data-range="${value}"${routerId ? ` data-id="${esc(routerId)}"` : ''} aria-pressed="${current === value}">${label}</button>`).join('')}
  </div>`;
}
function kpiCard({ label, value, unit = '', note = '', caption = '', iconName = 'grid', tone = 'mint' }) {
  return `<article class="kpi">
    <div class="kpi-top"><span class="kpi-label">${label}</span><span class="kpi-icon kpi-icon--${tone}">${icon(iconName)}</span></div>
    <div class="kpi-value">${value}${unit ? `<span class="unit">${unit}</span>` : ''}</div>
    ${note ? `<p class="kpi-note">${note}</p>` : ''}
    ${caption ? `<p class="kpi-caption">${caption}</p>` : ''}
  </article>`;
}
function fleetRow(r) {
  const isOn = routerOnline(r);
  const health = r.paused ? 'Paused' : r.status === 'offline' ? 'Offline' : `${r.cpu}% CPU`;
  return `<a class="fleet-item" href="#/app/routers/${esc(r.id)}">
    <span class="fleet-main">
      <span class="fleet-name"><span class="status-dot${isOn ? '' : ' status-dot--off'}"></span>${esc(r.name)}</span>
      <span class="fleet-meta">${esc(r.model)} · ${isOn || !r.paused ? `up ${fmtUptime(r.uptimeSec)}` : 'reporting paused'}</span>
    </span>
    <span class="fleet-side"><span class="fleet-health${isOn ? '' : ' fleet-health--off'}">${health}</span><span class="fleet-chev">${icon('chevron-right')}</span></span>
  </a>`;
}
function openAlertRows(limit = 3) {
  const alerts = openAlerts().slice(0, limit);
  if (!alerts.length) return `<div class="empty">${icon('check-circle')}<h2>All clear</h2><p>No open alerts across your routers.</p></div>`;
  return alerts.map((a) => `<a class="alert-row" href="#/app/alerts" aria-label="${esc(a.title)}">
    <span class="alert-glyph alert-glyph--${esc(a.tone || 'warn')}">${icon(alertIcon(a.kind))}</span>
    <span class="alert-main"><span class="alert-title">${esc(a.title)}</span><span class="alert-detail">${esc(alertDetail(a))}</span></span>
    <span class="alert-time">${relTime(a.createdAt)}</span>
  </a>`).join('');
}

function renderOverview() {
  const plan = effectivePlan();
  const routers = state.routers;
  const online = onlineRouters();
  const offline = routers.filter((r) => r.status === 'offline');
  const paused = routers.filter((r) => r.paused);
  const blocked = state.dns.filter((e) => e.status === 'blocked');
  const verified = getBackups().filter((b) => b.status === 'verified');
  const lastBackup = verified[0];
  const mostDevicesRouter = routers.slice().sort((a, b) => state.devices.filter((d) => d.routerId === b.id).length - state.devices.filter((d) => d.routerId === a.id).length)[0];
  const deviceTop = mostDevicesRouter ? state.devices.filter((d) => d.routerId === mostDevicesRouter.id).length : 0;
  const range = UI.overviewRange || '7d';
  const series = dnsSeries(range);
  const router = primaryRouter();
  const count = routers.length;
  const routerPct = Math.min(100, Math.round((count / plan.limits.routers) * 100));

  const head = pageHead({
    eyebrow: 'Overview',
    title: `Here’s what your routers have been up to.`,
    sub: 'A single view of check-ins, devices, DNS decisions and encrypted backups across your EasyWRT fleet.',
    actions: `<button type="button" class="btn btn-primary" data-action="begin-pair">${icon('plus')} Pair a router</button>`
  });

  const kpis = `<div class="kpi-grid">
    ${kpiCard({
      label: 'Routers online', iconName: 'router', tone: 'mint',
      value: online.length, unit: `of ${routers.length}`,
      note: offline.length ? `${plural(offline.length, 'router')} offline` : paused.length ? `${plural(paused.length, 'router')} paused` : 'Every paired router is checking in.'
    })}
    ${kpiCard({
      label: 'Devices seen', iconName: 'devices', tone: 'mint',
      value: state.devices.length, unit: 'across the fleet',
      note: mostDevicesRouter ? `${deviceTop} on ${esc(mostDevicesRouter.name)}` : 'No device check-ins yet.'
    })}
    ${kpiCard({
      label: 'Blocked DNS lookups', iconName: 'shield', tone: 'amber',
      value: blocked.length, unit: 'blocked',
      note: `${plan.limits.dnsDays}-day window · ${plural(state.dns.length, 'lookup')} recorded.`
    })}
    ${kpiCard({
      label: 'Last verified backup', iconName: 'archive', tone: 'mint',
      value: verified.length ? relTime(lastBackup.createdAt) : '—',
      note: lastBackup ? `${esc(lastBackup.label)} · ${fmtSize(lastBackup.sizeMB)}` : 'No verified backups yet.'
    })}
  </div>`;

  const chartPanel = `<section class="panel">
    <div class="panel-head"><div><h2 class="panel-title">DNS lookups checked</h2><p class="panel-desc">Cumulative lookups recorded in the selected period.</p></div>${rangeButtons('overview-range', range)}</div>
    ${trendChart({ data: series.data, labels: series.labels, unit: '', color: '#2f7dff', ariaLabel: 'Cumulative DNS lookups recorded in the selected period' })}
    <div class="chart-foot"><span class="chart-legend"><span class="legend-dot" style="background:#2f7dff"></span>Sample DNS history</span><span>Demo workspace · bars are not live traffic</span></div>
  </section>`;

  const fleetPanel = `<section class="panel">
    <div class="panel-head"><div><h2 class="panel-title">Fleet health</h2><p class="panel-desc">CPU, check-in and power state at a glance.</p></div><a class="text-link" href="#/app/routers">All routers ${icon('arrow-right')}</a></div>
    <div class="fleet-list">${routers.length ? routers.map(fleetRow).join('') : `<div class="empty">${icon('router')}<h2>No routers yet</h2><p>Pair your first EasyWRT router to start collecting health and DNS history.</p><button type="button" class="btn btn-primary" data-action="begin-pair">${icon('plus')} Pair a router</button></div>`}</div>
  </section>`;

  const alertPanel = `<section class="panel">
    <div class="panel-head"><div><h2 class="panel-title">Open alerts</h2><p class="panel-desc">Conditions that need a look.</p></div><a class="text-link" href="#/app/alerts">${openAlerts().length ? 'View all' : 'Alert rules'} ${icon('arrow-right')}</a></div>
    <div class="alert-list">${openAlertRows(3)}</div>
  </section>`;

  const planPanel = `<section class="panel">
    <div class="plan-mini">
      <div class="plan-mini-head"><div><p class="eyebrow eyebrow--light">Your plan</p><h2 class="plan-mini-name">Premium <span class="status-pill status-pill--trial">Community testing</span></h2></div><span class="status-pill">Free for life</span></div>
      <p class="kpi-note">You joined during community testing, so every Premium limit stays free for your account when paid plans launch.</p>
      <div class="usage-line"><span>${count} of ${plan.limits.routers} routers</span><span>${plan.limits.backups} backup slots</span></div>
      <div class="meter meter--mint" role="img" aria-label="${count} of ${plan.limits.routers} router slots used"><span style="width:${routerPct}%"></span></div>
      <a class="text-link" href="#/app/billing">Review plan & launch pricing ${icon('arrow-right')}</a>
    </div>
  </section>`;

  return head + kpis
    + `<div class="overview-grid"><div class="stack">${chartPanel}${fleetPanel}</div><div class="stack">${alertPanel}${planPanel}
      <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Quick actions</h2><p class="panel-desc">Demo actions finish instantly in this browser workspace.</p></div></div>
        <div class="quick-actions">
          <button type="button" class="btn btn-outline-dark btn-sm" data-action="run-backup" data-id="${router ? esc(router.id) : ''}" ${router ? '' : 'disabled'}>${icon('archive')} Back up a router</button>
          <a class="btn btn-outline-dark btn-sm" href="#/app/routers${router ? '/' + esc(router.id) : ''}">${icon('router')} Open a router</a>
          <a class="btn btn-outline-dark btn-sm" href="#/app/logs/dns">${icon('list')} View DNS history</a>
        </div>
      </section>
    </div></div>`;
}

/* ---------------- Routers ---------------- */
function metricBlock(r, key) {
  const meta = METRIC_META[key];
  const value = r[key];
  const off = !routerOnline(r);
  return `<div class="metric">
    <div class="metric-label">${icon(meta.icon)} ${meta.label}</div>
    <div class="metric-value">${off ? '—' : `${value}${meta.unit}`}</div>
    ${off ? '' : `<div class="meter meter--${key === 'cpu' ? 'amber' : 'mint'}" role="img" aria-label="${key === 'cpu' ? 'CPU load' : key === 'mem' ? 'Memory' : 'Temperature'} ${value}${meta.unit}"><span style="width:${key === 'temp' ? clamp(value, 0, 100) : clamp(value, 0, 100)}%"></span></div>`}
  </div>`;
}

function renderRouters() {
  const plan = effectivePlan();
  const routers = getRouters();
  const atCap = routers.length >= plan.limits.routers;
  const actions = `<button type="button" class="btn btn-primary" data-action="begin-pair"${atCap ? ' disabled title="Router limit reached"' : ''}>${icon('plus')} Pair a router</button>`;
  const head = pageHead({
    eyebrow: 'Routers',
    title: 'Every gateway, one workspace.',
    sub: 'Health, DNS and backups for each EasyWRT router you pair. Routers initiate every connection over outbound HTTPS.',
    actions
  });
  if (!routers.length) {
    return head + `<div class="panel"><div class="empty">${icon('router')}<h2>No routers paired yet</h2><p>Pair your first router to see health, device, DNS and backup history in this workspace.</p><button type="button" class="btn btn-primary" data-action="begin-pair">${icon('plus')} Pair a router</button></div></div>`;
  }
  const capNote = atCap ? `<div class="notice notice--warn" role="status">${icon('info')} You’re using all ${plan.limits.routers} router slots on ${esc(plan.name)}. Delete a router or wait for a capacity change before adding another.</div>` : '';
  return head + capNote + `<div class="router-grid">${routers.map((r) => `<article class="router-card">
    <div class="router-card-top"><div><h2 class="router-name"><a href="#/app/routers/${esc(r.id)}">${esc(r.name)}</a></h2><p class="router-model">${esc(r.model)}${r.location ? ' · ' + esc(r.location) : ''}</p></div>${routerStatusPill(r)}</div>
    <div class="router-metrics">${metricBlock(r, 'cpu')}${metricBlock(r, 'mem')}${metricBlock(r, 'temp')}</div>
    <div class="router-health-row"><div><span class="metric-label">Uptime</span><strong>${routerOnline(r) || !r.paused ? fmtUptime(r.uptimeSec) : '—'}</strong></div><div><span class="metric-label">WAN address</span><strong class="mono">${esc(r.wanIp || '—')}</strong></div></div>
    <div class="router-card-foot"><span class="router-checkin">${icon('clock')} ${routerCheckinText(r)}</span><span class="row-actions"><button type="button" class="od-icon" data-action="run-backup" data-id="${esc(r.id)}" aria-label="Back up ${esc(r.name)}" title="Back up now">${icon('archive')}</button><a class="od-icon" href="#/app/routers/${esc(r.id)}" aria-label="Open ${esc(r.name)}" title="Open router">${icon('chevron-right')}</a></span></div>
  </article>`).join('')}</div>
  <p class="demo-caption">${icon('info')} Demo workspace: routers are sample data stored in this browser. Pairing and backups change only this local preview; no live router is contacted.</p>`;
}

/* ---------------- Router detail ---------------- */
function actionRow(a) {
  const meta = ACTION_DEFS[a.kind] || { icon: 'activity' };
  const queued = a.status === 'queued' ? '<span class="status-pill status-pill--info">Queued</span>' : '';
  return `<div class="action-row">
    <span class="action-glyph">${icon(meta.icon)}</span>
    <div class="action-main"><div class="action-title">${esc(actionKindLabel(a.kind))} ${queued}</div><div class="action-desc">${esc(a.detail || '')}</div></div>
    <span class="alert-time">${relTime(a.requestedAt)}</span>
  </div>`;
}
function metricRangeAction(router) {
  const range = UI.metricRange || '24h';
  return `<section class="panel">
    <div class="panel-head"><div><h2 class="panel-title">CPU load</h2><p class="panel-desc">${routerOnline(router) ? 'CPU samples from the selected period.' : 'Resource reporting is unavailable while this router is offline or paused.'}</p></div>${rangeButtons('router-metric-range', range, router.id)}</div>
    ${routerOnline(router) ? trendChart({ data: resourceSeries(router, 'cpu', range), labels: rangeLabels(range), unit: '%', color: '#2f7dff', ariaLabel: `CPU load trend for ${router.name}` }) + `<div class="chart-foot"><span class="chart-legend"><span class="legend-dot" style="background:#2f7dff"></span>CPU load</span><span>Demo resource series · not live telemetry</span></div>` : `<div class="empty">${icon('pause')}<h2>No live resource trend</h2><p>${router.paused ? 'Cloud reporting is paused for this router. Resume it from Actions above to see CPU history.' : 'This router is offline. It will report again on its next check-in.'}</p></div>`}
  </section>`;
}

function renderRouterDetail(id) {
  const router = routerById(id);
  if (!router) {
    return pageHead({ title: 'Router not found', sub: 'That router isn’t in this workspace. It may have been deleted or this is a stale link.' }) + `<div class="panel"><div class="empty">${icon('server')}<h2>Nothing to show here</h2><p>Head back to your router list to pick another gateway.</p><a class="btn btn-primary" href="#/app/routers">${icon('arrow-left')} Back to routers</a></div></div>`;
  }
  const online = routerOnline(router);
  const devices = state.devices.filter((d) => d.routerId === id);
  const actions = state.actions.filter((a) => a.routerId === id).sort((a, b) => b.requestedAt - a.requestedAt);
  const result = state.speedResults[id] || null;
  const lastBackup = getBackups().filter((b) => b.routerId === id && b.status === 'verified')[0];
  const head = `<a class="detail-back" href="#/app/routers">${icon('arrow-left')} Routers</a>
    ${pageHead({
      title: `<span class="detail-title-name">${esc(router.name)}</span> ${routerStatusPill(router)}`,
      sub: `${esc(router.model)}${router.location ? ' · ' + esc(router.location) : ''} · paired to ${esc(workspaceName())}`,
      actions: `<button type="button" class="btn btn-outline-dark" data-action="router-pause" data-id="${esc(router.id)}">${icon(router.paused ? 'play' : 'pause')} ${router.paused ? 'Resume reporting' : 'Pause reporting'}</button>
        <button type="button" class="btn btn-primary" data-action="router-speed-test" data-id="${esc(router.id)}"${online ? '' : ' disabled'}>${icon('activity')} Run speed test</button>
        <button type="button" class="btn btn-outline-dark" data-action="run-backup" data-id="${esc(router.id)}">${icon('archive')} Back up now</button>`
    })}`;
  const tabs = `<div class="tabs" role="tablist" aria-label="Router views">
    <a class="tab" href="#/app/routers/${esc(id)}" role="tab" aria-selected="true">Overview</a>
    <a class="tab" href="#/app/logs/dns?router=${esc(id)}" role="tab" aria-selected="false">DNS history</a>
    <a class="tab" href="#/app/alerts?router=${esc(id)}" role="tab" aria-selected="false">Alerts</a>
  </div>`;
  const stats = `<div class="detail-stats">
    <div class="detail-stat"><span class="label">Uptime</span><span class="value">${online || !router.paused ? fmtUptime(router.uptimeSec) : '—'}</span></div>
    <div class="detail-stat"><span class="label">Last check-in</span><span class="value">${relTime(router.lastCheckin)} <small>seen by cloud</small></span></div>
    <div class="detail-stat"><span class="label">WAN address</span><span class="value mono">${esc(router.wanIp || '—')}</span></div>
    <div class="detail-stat"><span class="label">LAN address</span><span class="value mono">${esc(router.ip || '—')}</span></div>
  </div>`;
  const left = `<div class="stack">${metricRangeAction(router)}
    <section class="panel">
      <div class="panel-head"><div><h2 class="panel-title">Devices behind this router</h2><p class="panel-desc">LAN clients seen by EasyWRT on recent check-ins.</p></div><span class="status-pill status-pill--neutral">${devices.length} seen</span></div>
      ${devices.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Device</th><th>Address</th><th>Link</th><th>Last seen</th></tr></thead><tbody>${devices.map((d) => `<tr><td><div class="cell-main"><span class="device-glyph">${icon(d.connection === 'wired' ? 'ethernet' : 'wifi')}</span><div class="cell-main-text"><strong>${esc(d.name)}</strong><span>${esc(d.vendor || 'Unknown vendor')}</span></div></div></td><td class="mono">${esc(d.ip)}</td><td><span class="status-pill status-pill--neutral">${d.connection === 'wired' ? 'Wired' : 'Wi-Fi'}</span></td><td>${relTime(d.lastSeen)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${icon('devices')}<h2>No devices seen yet</h2><p>Devices will appear after this router's next check-in.</p></div>`}
    </section></div>`;
  const right = `<div class="aside-panel-stack">
    <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Connection</h2><p class="panel-desc">Outbound check-ins only. No inbound port is opened on your LAN.</p></div></div>
      <dl class="fact-list"><div><dt>Cloud transport</dt><dd>HTTPS initiated by router</dd></div><div><dt>Router firmware</dt><dd>${esc(router.firmware || '—')}</dd></div><div><dt>Cloud status</dt><dd>${router.paused ? 'Reporting paused by you' : router.status === 'online' ? 'Checking in normally' : 'Waiting for next check-in'}</dd></div></dl>
      ${router.status === 'offline' ? `<div class="panel-foot"><button type="button" class="btn btn-outline-dark btn-sm" data-action="restart-router" data-id="${esc(router.id)}">${icon('refresh')} Send restart request</button><span class="demo-caption">Demo: marks this sample router online.</span></div>` : ''}
    </section>
    <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Latest speed test</h2><p class="panel-desc">Measured from the router's WAN, not from this browser.</p></div></div>
      ${result ? `<div class="speed-result"><div class="speed-item"><span class="speed-label">Download</span><span class="speed-value">${esc(result.down)} <small>Mbps</small></span></div><div class="speed-item"><span class="speed-label">Upload</span><span class="speed-value">${esc(result.up)} <small>Mbps</small></span></div><div class="speed-item"><span class="speed-label">Ping</span><span class="speed-value">${esc(result.ping)} <small>ms</small></span></div></div><p class="demo-caption">${icon('clock')} Ran ${relTime(result.at)} from the cloud console.</p>` : `<p class="panel-desc">No speed test has been run for this router in this demo.</p>`}
    </section>
    <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Recent actions</h2><p class="panel-desc">Requests sent from the cloud to this router.</p></div></div>
      ${actions.length ? `<div class="action-list">${actions.slice(0, 4).map(actionRow).join('')}</div>` : `<div class="empty">${icon('activity')}<h2>No actions yet</h2><p>Backups, reporting changes and speed tests will show up here.</p></div>`}
      ${lastBackup ? `<div class="panel-foot"><span class="demo-caption">${icon('lock')} Last backup: ${esc(lastBackup.label)} · ${fmtSize(lastBackup.sizeMB)} · ${fmtDateTime(lastBackup.createdAt)}</span></div>` : ''}
    </section>
  </div>`;
  return head + tabs + stats + `<div class="detail-grid">${left}${right}</div>
    <section class="panel danger-panel"><div class="panel-head"><div><h2 class="panel-title">Remove this router</h2><p class="panel-sub">Deleting a router removes its devices, DNS records, backups and alerts from this workspace. The physical router and its local EasyWRT UI are not changed.</p></div><button type="button" class="btn btn-danger-outline btn-sm" data-action="open-delete-router" data-id="${esc(router.id)}">Remove router</button></div></section>`;
}

/* ---------------- DNS history ---------------- */
function dnsFilterState() {
  if (!UI.dnsFilter) UI.dnsFilter = { router: 'all', status: 'all', q: '' };
  return UI.dnsFilter;
}
function dnsFilteredEntries() {
  const f = dnsFilterState();
  const cutoff = Date.now() - effectivePlan().limits.dnsDays * DAY;
  const q = String(f.q || '').trim().toLowerCase();
  return state.dns.filter((e) => {
    if (e.ts < cutoff) return false;
    if (f.router !== 'all' && e.routerId !== f.router) return false;
    if (f.status !== 'all' && e.status !== f.status) return false;
    if (q && !`${e.domain} ${e.client || ''} ${deviceById(e.deviceId)?.name || ''}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => b.ts - a.ts);
}
function dnsRowsHtml(entries) {
  if (!entries.length) return `<tr><td colspan="5"><div class="empty">${icon('list')}<h2>No lookups match these filters</h2><p>Try a different period, router, decision or search term.</p><button type="button" class="btn btn-outline-dark btn-sm" data-action="dns-clear-filters">Clear filters</button></div></td></tr>`;
  return entries.slice(0, 80).map((e) => `<tr>
    <td><span class="mono">${fmtDateTime(e.ts)}</span></td>
    <td><div class="dns-domain"><strong>${esc(e.domain)}</strong> <span class="status-pill status-pill--neutral">${esc(e.type || 'A')}</span></div></td>
    <td>${esc(deviceById(e.deviceId)?.name || e.client || 'Unknown device')}</td>
    <td>${esc(routerName(e.routerId))}</td>
    <td>${e.status === 'blocked' ? `<span class="status-pill status-pill--warn"><span class="status-dot status-dot--warn"></span>Blocked</span>` : `<span class="status-pill"><span class="status-dot"></span>Allowed</span>`}</td>
  </tr>`).join('');
}
function renderDns() {
  const plan = effectivePlan();
  const f = dnsFilterState();
  const all = dnsFilteredEntries();
  const head = pageHead({
    title: 'DNS history',
    eyebrow: 'Visibility without interception',
    sub: `Domain lookups and allow/block decisions from your paired routers, kept for ${plan.limits.dnsDays} days on ${esc(plan.name)}.`,
    actions: `<button type="button" class="btn btn-outline-dark btn-sm" data-action="download-dns-csv">${icon('download')} CSV</button><button type="button" class="btn btn-outline-dark btn-sm" data-action="download-dns-json">${icon('download')} JSON</button>`
  });
  const routers = state.routers.map((r) => `<option value="${esc(r.id)}"${f.router === r.id ? ' selected' : ''}>${esc(r.name)}</option>`).join('');
  const filters = `<div class="dns-toolbar"><form id="dns-filter-form" class="filter-form" role="search" aria-label="Filter DNS history">
      <label class="sr-only" for="dns-search">Search domain or device</label>
      <input class="input" id="dns-search" name="q" type="search" placeholder="Search domain or device" value="${esc(f.q)}">
      <label class="sr-only" for="dns-router">Filter by router</label>
      <select class="select" id="dns-router" name="router"><option value="all">All routers</option>${routers}</select>
      <label class="sr-only" for="dns-status">Filter by decision</label>
      <select class="select" id="dns-status" name="status"><option value="all"${f.status === 'all' ? ' selected' : ''}>All decisions</option><option value="allowed"${f.status === 'allowed' ? ' selected' : ''}>Allowed</option><option value="blocked"${f.status === 'blocked' ? ' selected' : ''}>Blocked</option></select>
      <button type="submit" class="btn btn-primary btn-sm">${icon('search')} Apply</button>
      ${f.router !== 'all' || f.status !== 'all' || f.q ? `<button type="button" class="btn btn-outline-dark btn-sm" data-action="dns-clear-filters">Clear</button>` : ''}
    </form></div>`;
  const note = `<div class="panel dns-note"><div class="alert-row"><span class="action-glyph">${icon('lock')}</span><div class="alert-main"><div class="action-title">Query names and decisions only — not page contents or packet captures.</div><div class="alert-desc">EasyWRT Cloud keeps domains and allow/block decisions so you can spot a misbehaving client. It does not capture traffic or full page history. DNS-level blocking also can't see names resolved inside an encrypted tunnel or by a client using its own encrypted resolver.</div></div></div></div>`;
  const countLine = `<p class="demo-caption" aria-live="polite">Showing ${Math.min(80, all.length)} of ${plural(all.length, 'lookup')} in the current filters · ${esc(plan.name)} retention: ${plan.limits.dnsDays} days · demo sample data</p>`;
  const table = `<section class="panel"><div class="panel-head"><div><h2 class="panel-title">Recorded lookups</h2><p class="panel-desc">Most recent first. Search checks the domain, client label and device name.</p></div><span class="status-pill status-pill--neutral">${esc(plan.name)} · ${plan.limits.dnsDays}d</span></div>
    <div class="table-wrap"><table class="data"><thead><tr><th>Time</th><th>Domain</th><th>Device</th><th>Router</th><th>Decision</th></tr></thead><tbody id="dns-table-body">${dnsRowsHtml(all)}</tbody></table></div>
    ${countLine}
  </section>`;
  return head + note + filters + table;
}

/* ---------------- Backups ---------------- */
function renderBackups() {
  const backups = getBackups();
  const verified = backups.filter((b) => b.status === 'verified').length;
  const router = primaryRouter();
  const head = pageHead({
    title: 'Encrypted backups',
    eyebrow: 'Recoverability, off the router',
    sub: 'EasyWRT configuration snapshots are encrypted before they leave your router and kept off-box, ready when a flash fails or a config change goes wrong.',
    actions: `<button type="button" class="btn btn-primary" data-action="run-backup" data-id="${router ? esc(router.id) : ''}"${router ? '' : ' disabled'}>${icon('plus')} Back up now</button>`
  });
  const schedule = `<div class="panel"><div class="rule-row"><span class="rule-glyph">${icon('clock')}</span><div class="rule-main"><div class="rule-title">Daily automatic backups</div><div class="rule-desc">Each paired router creates an encrypted configuration snapshot once a day. Saved as a preference in this demo.</div></div><input type="checkbox" class="switch" role="switch" aria-label="Daily automatic backups" data-action="toggle-backup-schedule"${state.backupSchedule ? ' checked' : ''}></div></div>`;
  const stats = `<div class="kpi-grid kpi-grid--three">
    ${kpiCard({ label: 'Verified backups', value: verified, unit: 'available', note: `${plural(backups.length, 'backup')} stored`, iconName: 'archive', tone: 'mint' })}
    ${kpiCard({ label: 'Latest snapshot', value: backups[0] ? relTime(backups[0].createdAt) : '—', note: backups[0] ? `${fmtSize(backups[0].sizeMB)} · ${esc(routerName(backups[0].routerId))}` : 'No snapshots yet', iconName: 'clock', tone: 'mint' })}
    ${kpiCard({ label: 'Coverage', value: new Set(backups.map((b) => b.routerId)).size, unit: `of ${state.routers.length} routers`, note: 'Routers with at least one backup in this demo sample', iconName: 'shield', tone: 'mint' })}
  </div>`;
  const list = backups.length ? backups.map((b) => `<div class="backup-row">
    <span class="backup-glyph">${icon('lock')}</span>
    <div class="backup-main"><div class="backup-title">${esc(b.label)} <span class="status-pill"><span class="status-dot"></span>${b.status === 'verified' ? 'Verified' : 'Pending'}</span></div><div class="backup-meta">${esc(routerName(b.routerId))} · ${fmtSize(b.sizeMB)} · ${fmtDateTime(b.createdAt)}</div></div>
    <div class="backup-actions"><span class="status-pill status-pill--neutral">${icon('lock')} Encrypted (demo)</span></div>
  </div>`).join('') : `<div class="panel"><div class="empty">${icon('archive')}<h2>No backups yet</h2><p>Create an encrypted snapshot from a paired router. It will appear here once verified.</p><button type="button" class="btn btn-primary" data-action="run-backup" data-id="${router ? esc(router.id) : ''}"${router ? '' : ' disabled'}>${icon('plus')} Back up now</button></div></div>`;
  const footNote = `<p class="demo-caption">${icon('info')} Demo workspace: "Back up now" adds a verified sample snapshot. Real backup creation, download and restore run through the open-source server deployment, not this browser preview.</p>`;
  return head + schedule + stats + (backups.length ? `<div class="panel"><div class="panel-head"><div><h2 class="panel-title">Backup history</h2><p class="panel-desc">Newest first. Only verified snapshots should be offered for restore.</p></div><span class="status-pill status-pill--neutral">${backups.length} stored</span></div><div class="backup-list">${list}</div></div>` : list) + footNote;
}

/* ---------------- Alerts ---------------- */
const RULE_META = [
  { key: 'offline', title: 'Router goes offline', desc: 'Raised when a router misses check-ins for 15 minutes.' },
  { key: 'cpu', title: 'High CPU load', desc: 'Raised when CPU stays above 85% for 10 minutes.' },
  { key: 'memory', title: 'High memory use', desc: 'Raised when memory stays above 90% for 10 minutes.' },
  { key: 'temperature', title: 'High temperature', desc: 'Raised when a router reports above 75°C.' },
  { key: 'backup', title: 'Backup did not verify', desc: 'Raised when an encrypted backup fails verification.' },
  { key: 'newDevice', title: 'New device joined', desc: 'Raised when an unknown device is first seen on a LAN.' }
];

function alertItem(a, open) {
  return `<div class="alert-row">
    <span class="alert-glyph alert-glyph--${esc(a.tone || 'warn')}">${icon(alertIcon(a.kind))}</span>
    <div class="alert-main"><div class="alert-title">${esc(a.title)}</div><div class="alert-detail">${esc(alertDetail(a))} · ${fmtDateTime(a.createdAt)}</div></div>
    ${open ? `<button type="button" class="btn btn-outline-dark btn-sm alert-action" data-action="ack-alert" data-id="${esc(a.id)}" aria-label="Resolve ${esc(a.title)}">Resolve</button>` : `<span class="alert-time">${a.resolvedAt ? 'Resolved ' + relTime(a.resolvedAt) : ''}</span>`}
  </div>`;
}

function renderAlerts() {
  const routerFilter = UI.alertRouter || 'all';
  const byRouter = (a) => routerFilter === 'all' || a.routerId === routerFilter;
  const open = openAlerts().filter(byRouter);
  const resolved = resolvedAlerts().filter(byRouter);
  const filterNotice = routerFilter !== 'all' ? `<div class="notice notice--info" role="status">${icon('info')} Showing alerts for ${esc(routerName(routerFilter))}. <a class="text-link" href="#/app/alerts">Show all routers</a></div>` : '';
  const head = pageHead({
    eyebrow: 'Alerts',
    title: 'Know before your users do.',
    sub: 'Offline routers, resource pressure and backup failures become a single clear queue — with the rules and channels that decide what reaches you.',
    actions: `<button type="button" class="btn btn-primary" data-action="resolve-all-alerts"${open.length ? '' : ' disabled'}>${icon('check')} Resolve all</button>`
  });
  const queue = `<div class="stack">
    <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Open alerts</h2><p class="panel-desc">${open.length ? plural(open.length, 'condition') + ' waiting for a look.' : 'Nothing needs attention right now.'}</p></div><span class="status-pill ${open.length ? 'status-pill--warn' : ''}">${open.length ? open.length + ' open' : 'All clear'}</span></div>
      ${open.length ? `<div class="alert-list">${open.map((a) => alertItem(a, true)).join('')}</div>` : `<div class="empty">${icon('check-circle')}<h2>All clear</h2><p>No open offline, resource, temperature or backup alerts across your routers.</p></div>`}
    </section>
    <section class="panel"><div class="panel-head"><div><h2 class="panel-title">Recently resolved</h2><p class="panel-desc">Resolved alerts stay in history so you can look back at what happened.</p></div><span class="status-pill status-pill--neutral">${resolved.length} resolved</span></div>
      ${resolved.length ? `<div class="alert-list">${resolved.slice(0, 8).map((a) => alertItem(a, false)).join('')}</div>` : `<div class="empty">${icon('archive')}<h2>Nothing resolved yet</h2><p>When you resolve an alert it will be kept here.</p></div>`}
    </section>
  </div>`;
  const rulesPanel = `<section class="panel"><div class="panel-head"><div><h2 class="panel-title">Alert rules</h2><p class="panel-desc">Choose which conditions should raise an alert. Thresholds are sample defaults in this demo.</p></div></div>
    <div class="rule-list">${RULE_META.map((r) => `<div class="rule-row"><span class="rule-glyph">${icon(r.icon || alertIcon(r.key))}</span><div class="rule-main"><div class="rule-title"><label for="rule-${r.key}">${r.title}</label></div><div class="rule-desc">${r.desc}</div></div><input type="checkbox" class="switch" id="rule-${r.key}" role="switch" data-action="rule-change" data-key="${r.key}"${state.rules[r.key] ? ' checked' : ''}></div>`).join('')}</div>
    <p class="demo-caption">${icon('info')} Rule switches save locally. They do not schedule real checks in this browser preview.</p>
  </section>`;
  const channels = `<section class="panel"><div class="panel-head"><div><h2 class="panel-title">Notification channels</h2><p class="panel-desc">Where alerts would be delivered from the open-source server deployment. Saved as preferences here; no messages are sent.</p></div></div>
    <div class="channel-form">
      <label class="channel-option"><input type="checkbox" data-action="pref-change" data-key="inApp"${state.prefs.inApp ? ' checked' : ''}><span><strong>In-app alerts</strong><small>Show an alert queue in this console</small></span></label>
      <label class="channel-option"><input type="checkbox" data-action="pref-change" data-key="email" ${state.prefs.email ? ' checked' : ''}><span><strong>Email</strong><small>Send to ${esc(state.account?.email || 'your account email')}</small></span></label>
      <label class="channel-option"><input type="checkbox" data-action="pref-change" data-key="webhook"${state.prefs.webhook ? ' checked' : ''}><span><strong>Webhook</strong><small>POST a JSON alert payload to your endpoint</small></span></label>
      <form id="webhook-form" class="webhook-form" novalidate><label for="webhook-url">Webhook URL</label><input class="input" id="webhook-url" type="url" placeholder="https://hooks.example.com/easywrt" value="${esc(state.prefs.webhookUrl || '')}" ${state.prefs.webhook ? '' : 'disabled'} autocomplete="off" aria-describedby="webhook-error"><button type="submit" class="btn btn-outline-dark btn-sm" ${state.prefs.webhook ? '' : 'disabled'}>Save URL</button><span class="field-error" id="webhook-error" role="alert"></span></form>
    </div>
    <p class="demo-caption">${icon('lock')} Demo channels are saved in this browser only. Nothing leaves your device.</p>
  </section>`;
  return head + filterNotice + `<div class="alerts-grid">${queue}<div class="stack">${rulesPanel}${channels}</div></div>`;
}

/* ---------------- Billing ---------------- */
function moneyAmount(amount, currency) {
  const n = Math.round(Number(amount) || 0);
  if (currency === 'inr') return '₹' + n.toLocaleString('en-IN');
  return '$' + n;
}

function launchPrice(planId, term, currency) {
  const plan = PLANS[planId];
  if (!plan) return '—';
  if (planId === 'free') return moneyAmount(0, currency);
  const amount = currency === 'inr' ? plan.priceINR?.[term] : plan.priceUSD?.[term];
  if (amount === undefined) return '—';
  const suffix = term === 'monthly' ? '/month' : term === 'annual' ? '/year' : ' once';
  return `${moneyAmount(amount, currency)}${suffix}`;
}

function pricingPreviewCard(planId) {
  const plan = PLANS[planId];
  const { term, currency } = UI.pricing;
  const isPremium = planId === 'premium';
  const features = PLAN_FEATURES[planId] || [];
  return `<article class="price-card${isPremium ? ' price-card--featured' : ''}">
    <div class="price-card-head"><div><h3>${plan.name}</h3><p>${isPremium ? 'Every limit unlocked for one person or a small home lab.' : 'The baseline companion for a single router.'}</p></div>${isPremium ? '<span class="status-pill status-pill--trial">Launch preview</span>' : '<span class="status-pill status-pill--neutral">Baseline</span>'}</div>
    <div class="price-amount"><strong>${launchPrice(planId, term, currency)}</strong><span>${isPremium ? 'billed as selected above · not active yet' : 'free, no account required to self-host'}</span></div>
    <ul class="price-features">${features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>
    ${isPremium ? '<div class="price-note"><span class="status-pill"><span class="status-dot"></span>Free for you as a tester</span><p>You already have Premium for life. Launch pricing is shown for transparency and is not charged while community testing continues.</p></div>' : '<div class="price-note"><span class="status-pill status-pill--neutral">Host it yourself</span><p>The open-source server is AGPL-3.0. The hosted Free tier is not active during community testing.</p></div>'}
  </article>`;
}

function renderBilling() {
  const plan = effectivePlan();
  const account = state.account;
  const used = state.routers.length;
  const max = plan.limits.routers;
  const backupCount = state.backups.length;
  const dnsCount = state.dns.length;
  const pct = Math.min(100, Math.round((used / Math.max(1, max)) * 100));
  const head = pageHead({
    eyebrow: 'Billing & plan',
    title: 'Testing is free. Launch pricing is an open preview.',
    sub: 'No checkout, no card on file while we test. If you’re a community tester, Premium stays free for life when paid plans begin.',
    actions: `<a class="btn btn-outline-dark" href="#/app/account">${icon('user')} Account & terms</a>`
  });
  const current = `<section class="panel current-plan">
    <div class="current-plan-main">
      <p class="eyebrow eyebrow--light">Current plan</p>
      <h2 class="current-title">Premium <span class="status-pill status-pill--trial">Community testing</span></h2>
      <p class="kpi-note">${account ? `${esc(account.name)} joined community testing on ${fmtDate(account.testerSince || account.joinedAt)}. Your account keeps every Premium limit free for life.` : 'Testers keep every Premium limit free for life.'}</p>
      <div class="current-actions"><span class="status-pill"><span class="status-dot"></span>Lifetime tester access</span><span class="status-pill status-pill--neutral">${icon('credit-card')} No payment method</span></div>
    </div>
    <div class="trial-meter">
      <div class="usage-line"><span>Routers</span><strong>${used} / ${max}</strong></div>
      <div class="meter meter--mint" role="img" aria-label="${used} of ${max} router slots used"><span style="width:${pct}%"></span></div>
      <div class="usage-line"><span>DNS history</span><strong>${plan.limits.dnsDays} days retained</strong></div>
      <div class="meter meter--mint"><span style="width:100%"></span></div>
      <div class="usage-line"><span>Backup slots</span><strong>${backupCount < 30 ? backupCount : 30} / ${plan.limits.backups} used</strong></div>
      <div class="meter meter--mint"><span style="width:${Math.min(100, Math.round((backupCount / plan.limits.backups) * 100))}%"></span></div>
      <p class="trial-caption">Demo sample usage from this browser workspace. ${plural(dnsCount, 'DNS lookup')} recorded.</p>
    </div>
  </section>`;
  const pricing = `<section class="panel plans-panel" id="billing-pricing">
    <div class="panel-head"><div><p class="eyebrow eyebrow--light">Planned after testing</p><h2 class="panel-title">Launch pricing preview</h2><p class="panel-desc">These are the prices we intend to charge when community testing ends. Nothing is charged now, and testers are not moved onto a paid plan.</p></div></div>
    <div class="billing-controls">
      <div class="range-group" role="group" aria-label="Billing term preview">
        ${[['monthly', 'Monthly'], ['annual', 'Annual']].map(([term, label]) => `<button type="button" class="range-btn${UI.pricing.term === term ? ' is-active' : ''}" data-action="set-pricing" data-term="${term}" data-currency="${UI.pricing.currency}" aria-pressed="${UI.pricing.term === term}">${label}</button>`).join('')}
      </div>
      <div class="range-group" role="group" aria-label="Currency preview">
        ${[['usd', 'USD'], ['inr', 'INR']].map(([currency, label]) => `<button type="button" class="range-btn${UI.pricing.currency === currency ? ' is-active' : ''}" data-action="set-pricing" data-term="${UI.pricing.term}" data-currency="${currency}" aria-pressed="${UI.pricing.currency === currency}">${label}</button>`).join('')}
      </div>
    </div>
    <div class="plans-grid">${pricingPreviewCard('free')}${pricingPreviewCard('premium')}</div>
    <p class="demo-caption">${icon('info')} INR launch prices are shown only as a preview. Annual is the default preview term; lifetime pricing is not part of this preview.</p>
  </section>`;
  const invoices = `<section class="panel" id="invoices">
    <div class="panel-head"><div><h2 class="panel-title">Invoices & receipts</h2><p class="panel-desc">Nothing to pay means nothing to download.</p></div><span class="status-pill status-pill--neutral">0 invoices</span></div>
    <div class="empty">${icon('file-text')}<h2>No invoices yet</h2><p>Community testers aren’t billed, so there are no charges or receipts. If paid plans launch, invoices will appear here before any tester is charged — and testers stay free.</p></div>
  </section>`;
  return head + `<div class="stack">${current}${invoices}${pricing}</div>`;
}

/* ---------------- Account ---------------- */
function renderAccount() {
  const account = state.account || { name: 'Tester', email: '', joinedAt: Date.now(), communityTester: true };
  const plan = effectivePlan();
  const head = pageHead({
    eyebrow: 'Account & terms',
    title: 'Your workspace, your data, your call.',
    sub: 'Profile, tester status, export and reset controls, plus the terms that apply while EasyWRT Cloud is in community testing.',
    actions: `<button type="button" class="btn btn-outline-dark" data-action="sign-out">${icon('logout')} Sign out</button>`
  });
  const profile = `<section class="panel">
    <div class="profile-head"><span class="avatar avatar-lg" aria-hidden="true">${initials(account.name)}</span><div class="profile-head-text"><strong>${esc(account.name)}</strong><span>${esc(account.email)}</span><span class="status-pill status-pill--trial">Community tester · Premium free for life</span></div></div>
    <dl class="fact-list"><div><dt>Workspace</dt><dd>${esc(workspaceName())}</dd></div><div><dt>Member since</dt><dd>${fmtDate(account.joinedAt)}</dd></div><div><dt>Tester since</dt><dd>${fmtDate(account.testerSince || account.joinedAt)}</dd></div><div><dt>Plan</dt><dd>Premium · ${plan.limits.routers} routers, ${plan.limits.dnsDays}-day DNS, ${plan.limits.backups} backup slots</dd></div></dl>
  </section>`;
  const terms = `<section class="panel">
    <div class="panel-head"><div><p class="eyebrow eyebrow--light">Terms while testing</p><h2 class="panel-title">Plain-language promises</h2><p class="panel-desc">The full terms are linked below. These are the parts that matter most during community testing.</p></div><a class="text-link" href="#/terms">Read full terms ${icon('arrow-right')}</a></div>
    <ul class="plain-list">
      <li>${icon('check')}<span><strong>Free for testers, for life.</strong> You aren’t charged while we test and won’t be moved onto a paid plan later.</li>
      <li>${icon('check')}<span><strong>No card, no checkout.</strong> Paid launch prices are a preview only right now.</li>
      <li>${icon('check')}<span><strong>Testing means no SLA.</strong> Cloud features may change or pause while we build; your router’s local EasyWRT UI keeps working.</li>
      <li>${icon('check')}<span><strong>Your router is not locked in.</strong> You can disconnect from the cloud and use EasyWRT locally. The server code is open source under AGPL-3.0.</li>
      <li>${icon('check')}<span><strong>Data stays yours.</strong> Export this browser workspace at any time. Clearing local site data removes it from this browser.</li>
    </ul>
  </section>`;
  const dataPanel = `<section class="panel">
    <div class="panel-head"><div><h2 class="panel-title">Your data in this demo</h2><p class="panel-desc">This site is a front-end demo. Your sample workspace lives in this browser’s local storage, not on a server. Export it as JSON or CSV, or reset it to the original sample set.</p></div></div>
    <div class="data-actions">
      <div class="data-action-row"><div class="data-action-main"><strong>Download workspace data</strong><span>Full demo workspace as JSON, or DNS records as CSV.</span></div><div class="data-action-buttons"><button type="button" class="btn btn-outline-dark btn-sm" data-action="download-data-json">${icon('download')} JSON</button><button type="button" class="btn btn-outline-dark btn-sm" data-action="download-dns-csv">${icon('download')} DNS CSV</button></div></div>
      <div class="data-action-row"><div class="data-action-main"><strong>Reset demo workspace</strong><span>Restore the original sample routers, devices, lookups, backups and alerts. Your account and tester status stay signed in.</span></div><button type="button" class="btn btn-danger-outline btn-sm" data-action="open-reset-workspace">Reset workspace</button></div>
      <div class="data-action-row"><div class="data-action-main"><strong>Read security & privacy</strong><span>What the cloud can see, what it can’t, and how to self-host.</span></div><a class="btn btn-outline-dark btn-sm" href="#/security">${icon('shield')} Security & privacy</a></div>
    </div>
  </section>`;
  return head + `<div class="account-grid">${profile}${terms}</div>${dataPanel}`;
}

/* ---------------- Modals + search utilities ---------------- */
function deleteRouterModal(router) {
  const devices = state.devices.filter((d) => d.routerId === router.id).length;
  const dns = state.dns.filter((e) => e.routerId === router.id).length;
  const backups = state.backups.filter((b) => b.routerId === router.id).length;
  const alerts = state.alerts.filter((a) => a.routerId === router.id).length;
  return `<h2 class="modal-title">Remove ${esc(router.name)}?</h2>
    <p class="modal-copy">This removes the sample router and its related demo records from this browser workspace. The physical router and its local EasyWRT interface are not touched.</p>
    <ul class="modal-list"><li>${icon('devices')} ${plural(devices, 'device')} removed</li><li>${plural(dns, 'DNS lookup')} removed</li><li>${plural(backups, 'backup')} removed</li><li>${plural(alerts, 'alert')} removed</li></ul>
    <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Cancel</button><button type="button" class="btn btn-danger" data-action="confirm-delete-router" data-id="${esc(router.id)}">Remove router</button></div>`;
}

function resetWorkspaceModal() {
  return `<h2 class="modal-title">Reset this demo workspace?</h2>
    <p class="modal-copy">This replaces the routers, devices, DNS lookups, backups, alerts and preferences in this browser with the original sample set. Your account and community-tester status stay signed in.</p>
    <div class="modal-actions"><button type="button" class="btn btn-outline-dark" data-action="close-modal">Cancel</button><button type="button" class="btn btn-danger" data-action="confirm-reset-workspace">Reset workspace</button></div>`;
}

function searchWorkspace(query) {
  const q = String(query || '').trim().toLowerCase();
  const pages = [
    { title: 'Overview', meta: 'Console page', icon: 'grid', href: '#/app/overview' },
    { title: 'Routers', meta: 'Console page', icon: 'router', href: '#/app/routers' },
    { title: 'DNS history', meta: 'Console page', icon: 'list', href: '#/app/logs/dns' },
    { title: 'Backups', meta: 'Console page', icon: 'archive', href: '#/app/backups' },
    { title: 'Alerts', meta: `${openAlerts().length} open`, icon: 'alert', href: '#/app/alerts' },
    { title: 'Account & terms', meta: 'Console page', icon: 'user', href: '#/app/account' }
  ];
  if (!q) return pages.slice(0, 6);
  const results = [];
  pages.forEach((p) => { if (p.title.toLowerCase().includes(q)) results.push(p); });
  state.routers.forEach((r) => { if (`${r.name} ${r.model} ${r.location} ${r.status}`.toLowerCase().includes(q)) results.push({ title: r.name, meta: `Router · ${r.status}`, icon: 'router', href: `#/app/routers/${r.id}` }); });
  state.devices.forEach((d) => { if (`${d.name} ${d.vendor} ${d.ip} ${d.mac}`.toLowerCase().includes(q)) results.push({ title: d.name, meta: `Device on ${routerName(d.routerId)} · ${d.ip}`, icon: 'devices', href: `#/app/routers/${d.routerId}` }); });
  state.dns.forEach((e) => { if (`${e.domain} ${e.client || ''} ${e.status}`.toLowerCase().includes(q)) results.push({ title: e.domain, meta: `DNS ${e.status} · ${e.client || 'device'} · ${routerName(e.routerId)}`, icon: 'list', href: `#/app/logs/dns?q=${encodeURIComponent(e.domain)}` }); });
  state.backups.forEach((b) => { if (`${b.label} ${routerName(b.routerId)}`.toLowerCase().includes(q)) results.push({ title: b.label, meta: `Backup · ${fmtSize(b.sizeMB)} · ${routerName(b.routerId)}`, icon: 'archive', href: '#/app/backups' }); });
  resolvedAlerts().concat(openAlerts()).forEach((a) => { if (`${a.title} ${a.detail} ${routerName(a.routerId)}`.toLowerCase().includes(q)) results.push({ title: a.title, meta: `Alert · ${a.resolvedAt ? 'resolved' : 'open'}`, icon: 'alert', href: '#/app/alerts' }); });
  const seen = new Set();
  return results.filter((r) => (seen.has(r.href) ? false : (seen.add(r.href), true))).slice(0, 10);
}
function searchResultsHtml(results, query) {
  if (!results.length) return `<div class="search-empty">${icon('search')}<h2>No matches for “${esc(query)}”</h2><p>Try a router name, device, domain, backup label or console page.</p></div>`;
  return results.map((r) => `<a class="search-result" href="${r.href}" data-action="close-modal">${icon(r.icon)}<span class="sr-text"><strong>${esc(r.title)}</strong><span>${esc(r.meta)}</span></span></a>`).join('');
}
