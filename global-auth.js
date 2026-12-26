/* Vidya Nirman shared account menu. Supabase sessions persist on the same origin. */
(() => {
  if (document.getElementById('vn-auth-chip')) return;

  const url = window.VN_SUPABASE_URL;
  const key = window.VN_SUPABASE_ANON_KEY;
  const configured = typeof url === 'string' && url.startsWith('https://') &&
    typeof key === 'string' && key.length > 20 && !key.includes('PASTE_YOUR_');

  const css = `
  #vn-auth-chip{position:fixed;z-index:99999;right:16px;top:16px;color:#fff9e6;font:600 13px/1.35 Arial,sans-serif}
  #vn-auth-chip{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}
  #vn-auth-trigger{all:unset!important;box-sizing:border-box!important;width:44px!important;height:44px!important;display:grid!important;place-items:center!important;padding:0!important;margin:0!important;border:1px solid rgba(212,175,55,.8)!important;border-radius:50%!important;background:rgba(25,3,8,.96)!important;background-image:none!important;color:#ffe7a0!important;box-shadow:0 8px 24px #0006!important;backdrop-filter:blur(10px);cursor:pointer!important;appearance:none!important;-webkit-appearance:none!important;line-height:1!important;transition:transform .18s,border-color .18s}
  #vn-auth-trigger::before,#vn-auth-trigger::after{content:none!important;display:none!important}
  #vn-auth-trigger:hover{transform:translateY(-2px);border-color:#ffd700!important}
  #vn-auth-trigger:focus-visible,#vn-auth-menu a:focus-visible{outline:2px solid #ffd700;outline-offset:3px}
  #vn-auth-menu{position:absolute;right:0;top:54px;width:min(250px,calc(100vw - 28px));padding:10px;border:1px solid rgba(212,175,55,.65);border-radius:16px;background:rgba(25,3,8,.98);box-shadow:0 16px 40px #0008;backdrop-filter:blur(14px)}
  #vn-auth-menu[hidden]{display:none}
  #vn-auth-name{display:block;padding:9px 10px 11px;color:#ffe7a0;font-size:12px;overflow-wrap:anywhere;border-bottom:1px solid rgba(212,175,55,.25);margin-bottom:7px}
  #vn-auth-menu a{display:flex;align-items:center;gap:10px;padding:11px 10px;border-radius:10px;color:#fff3c4;text-decoration:none;font-weight:700}
  #vn-auth-menu a:hover{background:rgba(212,175,55,.14);color:#ffd700}
  #vn-auth-menu a.vn-primary{background:linear-gradient(135deg,#ffd700,#d4af37);color:#220308;margin-top:5px;justify-content:center}
  @media(max-width:1023px){#vn-auth-chip{position:relative!important;top:auto!important;right:auto!important;left:auto!important;z-index:60;flex:0 0 auto;display:block}#vn-auth-trigger{width:42px!important;height:42px!important}#vn-auth-menu{top:50px;right:0;left:auto;width:min(250px,calc(100vw - 24px))}}
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const chip = document.createElement('div');
  chip.id = 'vn-auth-chip';
  chip.innerHTML = `
    <button id="vn-auth-trigger" type="button" aria-label="Open account menu" aria-expanded="false" aria-controls="vn-auth-menu" title="Account">
      <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5"></circle><path d="M4.8 20c.7-3.5 3.3-5.3 7.2-5.3s6.5 1.8 7.2 5.3"></path>
      </svg>
    </button>
    <nav id="vn-auth-menu" aria-label="Account options" hidden>
      <span id="vn-auth-name">Vidya Nirman</span>
      <a id="vn-study-link" href="study-hub.html"><span aria-hidden="true">✦</span> Study Hub</a>
      <a id="vn-dashboard-link" href="dashboard.html"><span aria-hidden="true">▦</span> Dashboard</a>
      <a id="vn-auth-action" class="vn-primary" href="auth.html">Sign in</a>
    </nav>`;
  document.body.appendChild(chip);

  // On tablet/mobile, place the account icon inside the existing header action row,
  // immediately before the hamburger button. This keeps it clear of the brand logo
  // and prevents overlap with the three-line navigation control.
  const mobileMenuButton = document.getElementById('mobileMenuBtn');
  if (mobileMenuButton && mobileMenuButton.parentElement) {
    mobileMenuButton.parentElement.insertBefore(chip, mobileMenuButton);
  }

  const trigger = chip.querySelector('#vn-auth-trigger');
  const menu = chip.querySelector('#vn-auth-menu');
  const action = chip.querySelector('#vn-auth-action');
  const name = chip.querySelector('#vn-auth-name');
  const dash = chip.querySelector('#vn-dashboard-link');
  const next = encodeURIComponent(location.pathname + location.search + location.hash);
  action.href = 'auth.html?next=' + next;

  function setMenu(open) {
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
  }
  trigger.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('click', event => {
    if (!chip.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setMenu(false);
      trigger.focus();
    }
  });

  if (!configured || !window.supabase || !window.supabase.createClient) {
    name.textContent = 'Vidya Nirman Account';
    action.textContent = 'Sign in';
    return;
  }

  const client = window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage }
  });
  window.VN_AUTH = client;

  async function render(session) {
    if (session && session.user) {
      dash.style.display = 'flex';
      name.textContent = session.user.user_metadata?.full_name ||
        session.user.user_metadata?.name || session.user.email || 'Signed in';
      action.textContent = 'Sign out';
      action.href = '#';
      action.onclick = async event => {
        event.preventDefault();
        action.textContent = 'Signing out…';
        const { error } = await client.auth.signOut();
        if (error) {
          action.textContent = 'Retry sign out';
          alert(error.message);
        } else {
          location.reload();
        }
      };
    } else {
      dash.style.display = 'none';
      name.textContent = 'Vidya Nirman';
      action.textContent = 'Sign in';
      action.href = 'auth.html?next=' + next;
      action.onclick = null;
    }
  }

  client.auth.getSession()
    .then(({ data, error }) => {
      if (error) {
        name.textContent = 'Account status unavailable';
        action.textContent = 'Retry sign in';
        action.href = 'auth.html?next=' + next;
        return;
      }
      return render(data?.session || null);
    })
    .catch(() => {
      name.textContent = 'Account status unavailable';
      action.textContent = 'Retry sign in';
      action.href = 'auth.html?next=' + next;
    });
  client.auth.onAuthStateChange((_event, session) => {
    render(session).catch(() => { name.textContent = 'Account status unavailable'; });
  });
})();
