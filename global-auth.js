/* Vidya Nirman shared sign-in widget. Supabase sessions persist on the same origin. */
(() => {
  const url = window.VN_SUPABASE_URL;
  const key = window.VN_SUPABASE_ANON_KEY;
  const configured = typeof url === 'string' && url.startsWith('https://') &&
    typeof key === 'string' && key.length > 20 && !key.includes('PASTE_YOUR_');
  const css = `
  #vn-auth-chip{position:static;z-index:auto;display:flex;align-items:center;gap:7px;flex:0 0 auto;max-width:100%;padding:0;border:0;border-radius:0;background:transparent;color:#fff9e6;font:600 12px/1.2 Arial,sans-serif;box-shadow:none;backdrop-filter:none}
  #vn-auth-chip button,#vn-auth-chip a{display:inline-flex;align-items:center;justify-content:center;border:1px solid #d4af37;border-radius:999px;padding:8px 11px;background:linear-gradient(135deg,#ffd700,#d4af37);color:#220308;text-decoration:none;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap}
  #vn-auth-chip .vn-muted{background:transparent;border:1px solid #d4af37;color:#ffe9a0}
  #vn-auth-chip #vn-auth-name{max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  @media(max-width:640px){
    header .max-w-7xl{min-width:0;gap:7px}
    header .max-w-7xl>a:first-child{min-width:0;flex:1 1 auto;gap:7px}
    header .max-w-7xl>a:first-child h1{font-size:clamp(11px,3.8vw,16px);letter-spacing:.035em;white-space:nowrap}
    header .max-w-7xl>a:first-child span{font-size:8px;letter-spacing:.04em}
    header .max-w-7xl>a:first-child .w-12{width:38px;height:38px;flex:0 0 38px}
    #vn-auth-chip{margin:0;gap:0}
    #vn-auth-chip #vn-auth-name,#vn-auth-chip #vn-study-link,#vn-auth-chip #vn-dashboard-link{display:none!important}
    #vn-auth-chip #vn-auth-action{min-height:35px;padding:7px 9px;font-size:9px;line-height:1}
    #vn-auth-chip #vn-auth-action:focus-visible{outline:2px solid #fff0a8;outline-offset:2px}
  }
  @media(max-width:360px){
    header .max-w-7xl{padding-left:9px;padding-right:9px;gap:5px}
    header .max-w-7xl>a:first-child{gap:5px}
    header .max-w-7xl>a:first-child h1{font-size:11px}
    header .max-w-7xl>a:first-child span{display:none}
    header .max-w-7xl>a:first-child .w-12{width:34px;height:34px;flex:0 0 34px}
    #vn-auth-chip #vn-auth-action{padding:7px 7px;font-size:8px}
  }
  `;
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
  const chip = document.createElement('div'); chip.id='vn-auth-chip'; chip.setAttribute('aria-live','polite');
  chip.innerHTML = '<span id="vn-auth-name">Vidya Nirman</span><a id="vn-study-link" class="vn-muted" href="study-hub.html" title="Study Hub">Study Hub</a><a id="vn-dashboard-link" class="vn-muted" href="dashboard.html" title="Student dashboard">Dashboard</a><a id="vn-auth-action" href="auth.html">Sign in</a>';
  const dash = chip.querySelector('#vn-dashboard-link');
  const header = document.querySelector('header');
  const mobileMenuButton = header && header.querySelector('#mobileMenuBtn');
  const headerActions = mobileMenuButton && mobileMenuButton.parentElement;
  if (headerActions) headerActions.insertBefore(chip, mobileMenuButton);
  else if (header) header.appendChild(chip);
  else document.body.appendChild(chip);
  const action = chip.querySelector('#vn-auth-action');
  const name = chip.querySelector('#vn-auth-name');
  const next = encodeURIComponent(location.pathname + location.search + location.hash);
  action.href = 'auth.html?next=' + next;
  if (!configured || !window.supabase || !window.supabase.createClient) {
    name.textContent = 'VN Account';
    action.textContent = 'Sign in';
    action.title = 'Add Supabase project URL and publishable key in auth-config.js';
    return;
  }
  const client = window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage }
  });
  window.VN_AUTH = client;
  async function render(session) {
    if (session && session.user) {
      dash.style.display = 'inline-block';
      name.textContent = session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email || 'Signed in';
      action.textContent = 'Sign out'; action.href='#';
      action.onclick = async (e) => { e.preventDefault(); action.textContent='Signing out…'; const {error}=await client.auth.signOut(); if(error){action.textContent='Retry sign out'; alert(error.message);} else { location.reload(); } };
    } else {
      dash.style.display = 'none';
      name.textContent='Vidya Nirman'; action.textContent='Sign in'; action.href='auth.html?next='+next; action.onclick=null;
    }
  }
  client.auth.getSession().then(({data})=>render(data.session));
  client.auth.onAuthStateChange((_event, session)=>render(session));
})();
