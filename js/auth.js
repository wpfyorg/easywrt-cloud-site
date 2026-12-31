/* EasyWRT Cloud — magic-link auth, pairing demo. */
/* eslint-disable no-undef, no-unused-vars */

function minimalHeader(action = '') {
  return `<header class="minimal-head">
    ${brand('#/')}
    <div class="minimal-actions">
      <a class="text-link" href="#/">${icon('arrow-left')}Back to site</a>
      ${action}
    </div>
  </header>`;
}

function authArt(mode) {
  const isSignup = mode === 'signup';
  const title = isSignup ? 'Start with visibility. Stay for the history.' : 'Your router stays yours. The cloud just remembers.';
  const lead = isSignup
    ? 'A magic link is the only sign-in you need. Testers get every Premium limit free for life while we build the paid launch.'
    : 'One console for health trends, DNS history and encrypted backups. No inbound ports, no agent on the router, no lock-in.';
  const items = isSignup
    ? ['Community testing · Premium free for life', 'Magic link only · no password to remember', 'No card required while we test']
    : ['Local EasyWRT UI keeps working on 10.1.1.1', 'One workspace for every paired router', 'Open-source server under AGPL-3.0'];
  return `<aside class="auth-art" aria-label="About EasyWRT Cloud">
    <div>
      <p class="eyebrow">EasyWRT Cloud / ${isSignup ? 'Community testing' : 'Magic-link sign-in'}</p>
      <h2>${title}</h2>
      <p class="art-lead">${lead}</p>
    </div>
    ${shotFrame('assets/cloud/router-detail.png', 'Real EasyWRT Cloud router page showing online status, throughput, CPU and memory history', { url: 'easywrt.bricksgenius.com — EasyWRT Cloud', loading: 'eager', caption: 'Real EasyWRT Cloud screenshot · router health and history' })}
    <ul class="art-facts">${items.map((item) => `<li>${icon('check')}<span>${esc(item)}</span></li>`).join('')}</ul>
  </aside>`;
}

function renderAuth(mode, params = {}) {
  const isSignup = mode === 'signup';
  UI.pageTitle = isSignup ? 'Create account' : 'Sign in';
  if (UI.pendingMagic) return renderMagicSent(mode);
  const next = typeof params.next === 'string' && params.next.startsWith('/') ? params.next : '/app/overview';
  const action = isSignup
    ? `<a class="text-link" href="#/login">Sign in ${icon('arrow-right')}</a>`
    : `<a class="text-link" href="#/signup">Create account ${icon('arrow-right')}</a>`;
  return `${minimalHeader(action)}
  <main id="main" tabindex="-1">
    <div class="auth-shell">
      <section class="auth-form-side" aria-labelledby="auth-title">
        <div class="auth-card">
          <p class="eyebrow eyebrow--light">${isSignup ? 'Community testing' : 'Welcome back'}</p>
          <h1 class="auth-title" id="auth-title">${isSignup ? 'Start with the cloud companion.' : 'Sign in with a magic link.'}</h1>
          <p class="auth-sub">${isSignup ? 'Enter your email and we’ll prepare a one-time signup link. New accounts join community testing and keep lifetime Premium access free.' : 'No password to remember. Enter your email and we’ll prepare a one-time sign-in link for your workspace.'}</p>
          <div id="auth-notice" class="notice notice--error" role="alert" hidden></div>
          <form id="magic-form" data-mode="${mode}" data-next="${esc(next)}" novalidate>
            <div class="field">
              <label for="auth-email">Email address</label>
              <input class="input" id="auth-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" aria-describedby="auth-email-error" required autofocus>
              <span class="field-error" id="auth-email-error" role="alert"></span>
            </div>
            <button type="submit" class="btn btn-primary btn-block">${isSignup ? 'Email me a signup link' : 'Email me a sign-in link'} ${icon('arrow-right')}</button>
          </form>
          <div class="auth-divider"><span>or</span></div>
          <button type="button" class="btn btn-outline-dark btn-block" data-action="demo-signin" data-next="${esc(next)}">${icon('play')} Open the demo workspace</button>
          <p class="auth-foot">${isSignup ? 'Already testing?' : 'New here?'} <a class="text-button" href="#/${isSignup ? 'login' : 'signup'}">${isSignup ? 'Sign in' : 'Create an account'}</a></p>
        </div>
      </section>
      ${authArt(mode)}
    </div>
  </main>`;
}

function renderLogin(params = {}) { return renderAuth('login', params); }
function renderSignup(params = {}) { return renderAuth('signup', params); }

function renderMagicSent(mode) {
  const pending = UI.pendingMagic;
  const isSignup = mode === 'signup';
  UI.pageTitle = 'Magic link ready';
  const action = `<a class="text-link" href="#/${isSignup ? 'signup' : 'login'}">Use another email</a>`;
  return `${minimalHeader(action)}
  <main id="main" tabindex="-1">
    <div class="auth-centered">
      <div class="auth-state-card">
        <div class="auth-state-icon">${icon('mail')}</div>
        <p class="eyebrow eyebrow--light">${isSignup ? 'One more step' : 'Magic link ready'}</p>
        <h1>Check your inbox.</h1>
        <p>We prepared a one-time ${isSignup ? 'signup' : 'sign-in'} link for <strong>${esc(pending.email)}</strong>. This is a front-end demo, so no email is actually sent.</p>
        <div class="auth-state-actions">
          <button type="button" class="btn btn-primary" data-action="open-magic-link">${icon('send')} Simulate opening the link</button>
          <button type="button" class="btn btn-outline-dark" data-action="reset-magic">${icon('arrow-left')} Use a different email</button>
        </div>
        <p class="auth-foot">${isSignup ? 'Opening the link creates your workspace, joins community testing, and gives you lifetime Premium.' : 'Opening the link signs you in to your workspace.'} In the real service, the link would arrive by email and expire quickly.</p>
      </div>
    </div>
  </main>`;
}

/* ---------------- Pairing demo ---------------- */
function pairCodeChars(count = 8) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < count; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

function formatPairCode(code = '') {
  const clean = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return clean.length > 4 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean;
}

function normalizePairCode(value = '') {
  return String(value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function newPairing() {
  return { step: 1, name: '', model: '', code: pairCodeChars(8), routerId: null };
}

function resetPairing() {
  UI.pairing = newPairing();
  UI.formError = '';
}

function pairStepper(step) {
  const labels = ['Router details', 'Verify code', 'Confirm pairing'];
  return `<ol class="stepper" aria-label="Pairing progress">
    ${labels.map((label, i) => {
      const n = i + 1;
      const stateClass = step > n || step === 4 ? 'is-done' : step === n ? 'is-current' : '';
      return `<li class="step ${stateClass}"><span class="step-index">${step > n || step === 4 ? icon('check') : n}</span><span class="step-label">${esc(label)}</span></li>`;
    }).join('')}
  </ol>`;
}

function pairAside() {
  const plan = effectivePlan();
  const count = getRouters().length;
  return `<aside class="pair-aside" aria-labelledby="pair-aside-title">
    <div>
      <p class="eyebrow">Pairing · outbound only</p>
      <h2 id="pair-aside-title">One code. No port forwarding.</h2>
      <p>The router checks in on its own outbound HTTPS connection. The cloud never dials into your LAN, and traffic keeps flowing straight to your ISP.</p>
    </div>
    ${shotFrame('assets/cloud/router-history.png', 'Real EasyWRT Cloud router page showing 7 days of throughput, CPU, memory, temperature and latency charts', { url: 'easywrt.bricksgenius.com — EasyWRT Cloud', loading: 'eager', caption: 'Real EasyWRT Cloud screenshot · router history' })}
    <div class="pair-flow" aria-label="Router to cloud connection path">
      <div class="pair-flow-node"><span class="flow-icon">${icon('router')}</span><div><strong>EasyWRT router</strong><span>Starts the check-in</span></div></div>
      <div class="pair-flow-link"><span>HTTPS · outbound</span><span class="pair-flow-arrow">→</span></div>
      <div class="pair-flow-node pair-flow-node--cloud"><span class="flow-icon">${icon('cloud')}</span><div><strong>EasyWRT Cloud</strong><span>Receives telemetry and encrypted backups</span></div></div>
    </div>
    <div class="pair-aside-foot">${icon('info')}<span><strong>${count} of ${plan.limits.routers}</strong> router slots used on ${esc(plan.name)}. Pairing links the router to this workspace.</span></div>
  </aside>`;
}

function renderPair() {
  UI.pageTitle = 'Pair a router';
  let s = UI.pairing;
  if (!s) { resetPairing(); s = UI.pairing; }
  const atCap = getRouters().length >= effectivePlan().limits.routers;
  const headerAction = `<a class="text-link" href="#/app/routers">${icon('arrow-left')} Back to routers</a>`;
  let card = '';

  if (s.step === 1) {
    card = `<div class="pair-card">
      ${pairStepper(1)}
      <p class="eyebrow eyebrow--light">Step 1 of 3</p>
      <h1 class="pair-title">Which router are we pairing?</h1>
      <p class="pair-sub">Give it a name you’ll recognise in the fleet. A model label is optional.</p>
      <div id="pair-notice" class="notice notice--warn" role="alert" ${atCap && !UI.formError ? '' : 'hidden'}>${atCap ? `${icon('info')} You’re already using all ${esc(PLANS[effectivePlan().id].limits.routers)} router slots on ${esc(effectivePlan().name)}. Remove a router before adding another.` : ''}</div>
      <div id="pair-error" class="notice notice--error" role="alert" ${UI.formError ? '' : 'hidden'}>${UI.formError ? esc(UI.formError) : ''}</div>
      <form id="pair-form-1" novalidate>
        <div class="field">
          <label for="pair-name">Router name</label>
          <input class="input" id="pair-name" name="name" type="text" autocomplete="off" placeholder="Home router" value="${esc(s.name)}" maxlength="40" aria-describedby="pair-name-error" required autofocus>
          <span class="field-error" id="pair-name-error" role="alert"></span>
        </div>
        <div class="field">
          <label for="pair-model">Hardware and firmware <span class="optional">optional</span></label>
          <input class="input" id="pair-model" name="model" type="text" autocomplete="off" placeholder="GL-MT6000 · EasyWRT 24.10" value="${esc(s.model)}" maxlength="60">
        </div>
        <div class="pair-actions">
          <button type="button" class="btn btn-outline-dark" data-action="pair-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Continue ${icon('arrow-right')}</button>
        </div>
      </form>
    </div>`;
  } else if (s.step === 2) {
    card = `<div class="pair-card">
      ${pairStepper(2)}
      <p class="eyebrow eyebrow--light">Step 2 of 3</p>
      <h1 class="pair-title">Enter the code from your router.</h1>
      <p class="pair-sub">Open <strong>EasyWRT → Cloud</strong> on <strong>${esc(s.name || 'your router')}</strong> and choose Connect. The one-time code appears there for 10 minutes.</p>
      <div class="demo-code" aria-label="Demo pairing code">
        <div><span class="demo-code-label">${icon('info')} Demo code · the router screen would show this</span><strong class="demo-code-value">${formatPairCode(s.code)}</strong></div>
        <button type="button" class="btn btn-outline-dark btn-sm" data-action="copy-value" data-value="${formatPairCode(s.code)}">${icon('copy')} Copy code</button>
      </div>
      <div id="pair-error" class="notice notice--error" role="alert" ${UI.formError ? '' : 'hidden'}>${UI.formError ? esc(UI.formError) : ''}</div>
      <form id="pair-code-form" novalidate>
        <div class="field">
          <label for="pair-code">One-time pairing code</label>
          <input class="input input-code" id="pair-code" name="code" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" value="${esc(s.codeInput || '')}" maxlength="9" aria-describedby="pair-code-error" required autofocus>
          <span class="field-error" id="pair-code-error" role="alert"></span>
        </div>
        <div class="pair-actions">
          <button type="button" class="btn btn-outline-dark" data-action="pair-back">${icon('arrow-left')} Back</button>
          <button type="submit" class="btn btn-primary">Verify code ${icon('arrow-right')}</button>
        </div>
      </form>
    </div>`;
  } else if (s.step === 3) {
    card = `<div class="pair-card">
      ${pairStepper(3)}
      <p class="eyebrow eyebrow--light">Step 3 of 3</p>
      <h1 class="pair-title">Ready to pair ${esc(s.name || 'this router')}?</h1>
      <p class="pair-sub">The router will start sending outbound check-ins to your workspace. You can pause reporting or remove the router later.</p>
      <dl class="pair-review">
        <div><dt>Router</dt><dd class="pair-review-value">${esc(s.name || 'Home router')}</dd></div>
        <div><dt>Hardware</dt><dd>${esc(s.model || 'Not specified')}</dd></div>
        <div><dt>Ownership</dt><dd>Arjun’s Workspace <span class="pair-review-note">demo workspace</span></dd></div>
        <div><dt>First sync</dt><dd>Health, devices and DNS history <span class="pair-review-note">on the next check-in</span></dd></div>
        <div><dt>Slots after pairing</dt><dd>${getRouters().length + 1} of ${effectivePlan().limits.routers} on ${esc(effectivePlan().name)}</dd></div>
      </dl>
      <div id="pair-error" class="notice notice--error" role="alert" ${UI.formError ? '' : 'hidden'}>${UI.formError ? esc(UI.formError) : ''}</div>
      <div class="pair-actions">
        <button type="button" class="btn btn-outline-dark" data-action="pair-edit">Edit details</button>
        <button type="button" class="btn btn-primary" data-action="pair-confirm">${icon('link')} Pair router</button>
      </div>
    </div>`;
  } else {
    const r = routerById(s.routerId);
    const routerLabel = r ? r.name : (s.name || 'Your router');
    card = `<div class="pair-card">
      ${pairStepper(4)}
      <div class="pair-done">
        <div class="pair-done-mark">${icon('check-circle')}</div>
        <p class="eyebrow eyebrow--light">Pairing complete</p>
        <h1 class="pair-title">${esc(routerLabel)} is paired.</h1>
        <p class="pair-sub">In a live workspace, health and DNS history would start arriving on the first check-in. This demo has added a sample router to your browser workspace.</p>
        <div class="pair-done-slot">${icon('router')}<span><strong>1 of ${effectivePlan().limits.routers}</strong> router slots now in use · <span>${esc(effectivePlan().name)} limits</span></span></div>
        <div class="pair-actions">
          <button type="button" class="btn btn-primary" data-action="pair-view-router" data-id="${esc(s.routerId || '')}">View ${esc(routerLabel)} ${icon('arrow-right')}</button>
          <button type="button" class="btn btn-outline-dark" data-action="pair-restart">Pair another router</button>
        </div>
        <a class="text-link text-link-light" href="#/app/overview">Back to overview</a>
      </div>
    </div>`;
  }

  return `${minimalHeader(headerAction)}
  <main id="main" tabindex="-1">
    <div class="pair-shell">
      ${card}
      ${pairAside()}
    </div>
  </main>`;
}
