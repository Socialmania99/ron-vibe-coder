/**
 * theme.js — Light/Dark mode, settings modal, user preferences
 * Ron Vibe Coder
 */

const Theme = (() => {
  const ls  = (k)     => localStorage.getItem(k);
  const lss = (k, v)  => localStorage.setItem(k, v);

  let state = {
    theme: ls('rvc_theme') || 'light',
    name:  ls('rvc_name')  || 'Ron',
    role:  ls('rvc_role')  || 'Vibe Coder',
    model: ls('rvc_model') || 'llama-3.3-70b-versatile',
  };

  function apply(t) {
    document.documentElement.setAttribute('data-theme', t);
    lss('rvc_theme', t);
    state.theme = t;
    const btn = document.getElementById('theme-btn');
    if (btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
    const sel = document.getElementById('s-theme');
    if (sel) sel.value = t;
  }

  function toggle() { apply(state.theme === 'light' ? 'dark' : 'light'); }

  function updateUI() {
    const nm = document.getElementById('u-name');
    const rl = document.getElementById('u-role');
    const av = document.getElementById('u-av');
    const gn = document.getElementById('greet-name');
    if (nm) nm.textContent = state.name;
    if (rl) rl.textContent = state.role;
    if (gn) gn.textContent = state.name;
    if (av) av.textContent = state.name.split(' ').map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
  }

  function openSettings() {
    const sm = document.getElementById('set-modal');
    document.getElementById('s-name').value  = state.name;
    document.getElementById('s-role').value  = state.role;
    document.getElementById('s-model').value = state.model;
    document.getElementById('s-theme').value = state.theme;
    sm.classList.remove('hid');
  }

  function closeSettings() {
    document.getElementById('set-modal').classList.add('hid');
  }

  function saveSettings() {
    state.name  = document.getElementById('s-name').value.trim()  || state.name;
    state.role  = document.getElementById('s-role').value.trim()  || state.role;
    state.model = document.getElementById('s-model').value;
    const t     = document.getElementById('s-theme').value;
    lss('rvc_name',  state.name);
    lss('rvc_role',  state.role);
    lss('rvc_model', state.model);
    apply(t);
    updateUI();
    document.getElementById('n-badge').style.display = 'none';
    closeSettings();
    // Broadcast model change
    document.dispatchEvent(new CustomEvent('modelChanged', { detail: state.model }));
  }

  function getModel() { return state.model; }

  // Init
  apply(state.theme);
  document.addEventListener('DOMContentLoaded', updateUI);

  return { apply, toggle, openSettings, closeSettings, saveSettings, updateUI, getModel };
})();
