/**
 * secrets.js — Client-side secrets manager (localStorage).
 * Ron Vibe Coder
 */

const Secrets = (() => {
  const KEY = 'rvc_secrets';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
  const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));

  function render() {
    const list = document.getElementById('sec-list');
    const data = load();
    list.innerHTML = '';
    if (!data.length) {
      list.innerHTML = '<div style="color:var(--text3);font-size:12px;padding:18px 0;text-align:center">No secrets yet. Add your API keys above.</div>';
      return;
    }
    data.forEach((s, i) => {
      const masked = s.visible ? s.val : s.val.slice(0, 6) + '••••••••';
      const el = document.createElement('div'); el.className = 'sec-it';
      el.innerHTML = `
        <div class="sec-k">${s.key}</div>
        <div class="sec-v">${masked}</div>
        <div class="sec-acts">
          <button class="s-btn" data-i="${i}" data-action="toggle">${s.visible ? '🙈' : '👁'}</button>
          <button class="s-btn" data-i="${i}" data-action="copy">📋</button>
          <button class="s-btn del" data-i="${i}" data-action="del">🗑</button>
        </div>`;
      el.querySelectorAll('[data-action]').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.dataset.i);
          const act = btn.dataset.action;
          const d   = load();
          if (act === 'toggle') { d[idx].visible = !d[idx].visible; save(d); render(); }
          if (act === 'copy')   { navigator.clipboard.writeText(d[idx].val).then(() => alert('Copied!')); }
          if (act === 'del')    { if (!confirm('Delete?')) return; d.splice(idx, 1); save(d); render(); }
        };
      });
      list.appendChild(el);
    });
  }

  function add() {
    const k = document.getElementById('sk-inp').value.trim().toUpperCase().replace(/\s+/g, '_');
    const v = document.getElementById('sv-inp').value.trim();
    if (!k || !v) return;
    const d = load();
    const existing = d.findIndex(s => s.key === k);
    if (existing >= 0) d[existing].val = v;
    else d.unshift({ key: k, val: v, visible: false });
    save(d);
    document.getElementById('sk-inp').value = '';
    document.getElementById('sv-inp').value = '';
    render();
  }

  return { render, add };
})();
