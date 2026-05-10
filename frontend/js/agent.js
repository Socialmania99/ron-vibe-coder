/**
 * agent.js — Chat engine that calls the Python FastAPI backend.
 * Self-healing is handled server-side in groq_service.py.
 * Ron Vibe Coder
 */

const Agent = (() => {
  const API = '/api/agent/chat';
  const THINK_STATUSES = ['ANALYZING...', 'PLANNING...', 'GENERATING CODE...', 'REVIEWING...', 'OPTIMIZING...'];
  const CHIPS = [
    'Build a REST API in Python',
    'Create a React component',
    'Write a Node.js WebSocket server',
    'Generate a SQL schema',
    'Debug and fix my code',
    'Write unit tests in Jest',
    'Build a CLI tool in Bash',
    'Explain async/await',
  ];

  let msgs     = [];
  let loading  = false;
  let thinkTimer = null;
  let thinkLbl   = null;
  let totalTokens = 0;

  // ── Markdown parser ────────────────────────────────────────────────────────
  function escH(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function mkCodeBlock(lang, code) {
    const wrap = document.createElement('div'); wrap.className = 'cblk';
    const hdr  = document.createElement('div'); hdr.className  = 'cblk-hdr';
    const lbl  = document.createElement('span'); lbl.className = 'cblk-lang'; lbl.textContent = (lang || 'text').toUpperCase();
    const copy = document.createElement('button'); copy.className = 'cblk-copy'; copy.textContent = 'COPY';
    copy.onclick = function () {
      navigator.clipboard.writeText(code).then(() => {
        this.textContent = '✓ COPIED';
        setTimeout(() => (this.textContent = 'COPY'), 2000);
      });
    };
    hdr.appendChild(lbl); hdr.appendChild(copy);
    const pre = document.createElement('pre'); pre.className = 'cblk-pre'; pre.textContent = code;
    wrap.appendChild(hdr); wrap.appendChild(pre);
    return wrap;
  }

  function parseMD(content) {
    const parts = content.split(/(```[\w]*\n[\s\S]*?```)/g);
    const frag  = document.createDocumentFragment();
    parts.forEach(part => {
      const cm = part.match(/```([\w]*)\n([\s\S]*?)```/);
      if (cm) { frag.appendChild(mkCodeBlock(cm[1], cm[2].trim())); return; }
      part.split('\n').forEach((line, li) => {
        const d = document.createElement('div');
        if (li > 0) d.style.marginTop = '1px';
        if (/^PLAN:/i.test(line))  { const s = document.createElement('span'); s.className = 'plan-l';  s.textContent = line; d.appendChild(s); }
        else if (/^USAGE:/i.test(line)) { const s = document.createElement('span'); s.className = 'usage-l'; s.textContent = line; d.appendChild(s); }
        else if (line.startsWith('**') && line.endsWith('**')) { d.innerHTML = `<strong>${escH(line.slice(2,-2))}</strong>`; }
        else { d.textContent = line; }
        frag.appendChild(d);
      });
    });
    return frag;
  }

  // ── Message DOM ────────────────────────────────────────────────────────────
  function appendMsg(role, content) {
    const r = document.createElement('div'); r.className = 'cm';
    if (role === 'fix') {
      r.innerHTML = `<div class="cm-body fb"><span class="fbadge">SELF-HEALING</span>${escH(content)}</div>`;
    } else if (role === 'err') {
      r.innerHTML = `<div class="cm-body eb">${escH(content)}</div>`;
    } else {
      const av   = document.createElement('div'); av.className   = `cm-av ${role}`; av.textContent = role === 'you' ? 'YOU' : 'AI';
      const body = document.createElement('div'); body.className = `cm-body ${role === 'you' ? 'ub' : 'ab'}`;
      if (role === 'ai') body.appendChild(parseMD(content));
      else body.textContent = content;
      r.appendChild(av); r.appendChild(body);
    }
    document.getElementById('chat-msgs').appendChild(r);
    scrollChat();
  }

  function scrollChat() {
    const m = document.getElementById('chat-msgs');
    if (m) m.scrollTop = m.scrollHeight;
  }

  // ── Thinking indicator ─────────────────────────────────────────────────────
  function showThink() {
    removeThink();
    const r = document.createElement('div'); r.className = 'think-row'; r.id = 'vt';
    r.innerHTML = `<div class="think-av"><div class="think-dots"><span></span><span></span><span></span></div></div><div style="padding-top:4px"><span class="think-lbl" id="tlbl">${THINK_STATUSES[0]}</span></div>`;
    document.getElementById('chat-msgs').appendChild(r);
    thinkLbl = r.querySelector('#tlbl');
    let i = 0;
    thinkTimer = setInterval(() => { i = (i + 1) % THINK_STATUSES.length; if (thinkLbl) thinkLbl.textContent = THINK_STATUSES[i]; }, 1400);
    scrollChat();
  }

  function removeThink() {
    clearInterval(thinkTimer);
    const e = document.getElementById('vt');
    if (e) e.remove();
    thinkLbl = null;
  }

  // ── Status bar ─────────────────────────────────────────────────────────────
  function setStatus(online, label) {
    const dot = document.getElementById('sb-dot');
    const lbl = document.getElementById('sb-lbl');
    if (dot) dot.className = 'sb-dot ' + (online ? 'g' : 'r');
    if (lbl) lbl.textContent = label;
  }

  // ── Backend connectivity ────────────────────────────────────────────────────
  async function retryConnect() {
    document.getElementById('key-modal').classList.add('hid');
    setStatus(false, 'CONNECTING...');
    try {
      const r = await fetch('/api/health');
      if (r.ok) { setStatus(true, 'ONLINE'); }
      else { setStatus(false, 'BACKEND ERROR'); }
    } catch {
      setStatus(false, 'BACKEND OFFLINE');
      document.getElementById('key-modal').classList.remove('hid');
    }
  }

  // ── Send ───────────────────────────────────────────────────────────────────
  async function send() {
    const ta   = document.getElementById('chat-ta');
    const btn  = document.getElementById('chat-send');
    if (!ta || !ta.value.trim() || loading) return;

    const text = ta.value.trim();
    ta.value = ''; ta.style.height = 'auto';
    document.getElementById('chat-chips').style.display = 'none';

    msgs.push({ role: 'user', content: text });
    appendMsg('you', text);

    loading = true; btn.disabled = true; ta.disabled = true;
    setStatus(true, 'THINKING...');
    showThink();

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: msgs, model: Theme.getModel() }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }

      const data = await res.json();
      removeThink();

      if (data.fix_applied) appendMsg('fix', data.fix_applied);
      msgs.push({ role: 'assistant', content: data.content });
      appendMsg('ai', data.content);

      // Update token counter
      totalTokens += data.tokens || 0;
      const tok = document.getElementById('sb-tok');
      if (tok) { tok.style.display = 'flex'; tok.textContent = totalTokens.toLocaleString() + ' tokens'; }

      setStatus(true, `ONLINE · ${data.model_used}`);
    } catch (e) {
      removeThink();
      appendMsg('err', '✕ ' + e.message);
      msgs.pop();
      setStatus(false, 'ERROR — READY');
    } finally {
      loading = false;
      btn.disabled = !ta.value.trim();
      ta.disabled = false;
      ta.focus();
    }
  }

  // ── Init chat view ─────────────────────────────────────────────────────────
  function init() {
    const ta  = document.getElementById('chat-ta');
    const btn = document.getElementById('chat-send');
    const cc  = document.getElementById('chat-chips');

    // Chips
    if (cc) {
      cc.innerHTML = '';
      CHIPS.forEach(c => {
        const b = document.createElement('button'); b.className = 'chat-chip'; b.textContent = c;
        b.onclick = () => { ta.value = c; ta.dispatchEvent(new Event('input')); ta.focus(); };
        cc.appendChild(b);
      });
    }

    if (ta) {
      ta.oninput = function () {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 110) + 'px';
        btn.disabled = loading || !this.value.trim();
      };
      ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
    }
    if (btn) btn.onclick = send;

    if (!msgs.length) {
      appendMsg('ai', 'RON VIBE CODER ONLINE.\n\nSelf-healing engine active (server-side). What are we building today?');
    }
  }

  function newChat() {
    msgs = []; totalTokens = 0;
    const cm = document.getElementById('chat-msgs');
    if (cm) cm.innerHTML = '';
    const cc = document.getElementById('chat-chips');
    if (cc) cc.style.display = 'flex';
    const tok = document.getElementById('sb-tok');
    if (tok) tok.style.display = 'none';
    App.go('chat');
    setTimeout(init, 50);
  }

  // Health check on load
  window.addEventListener('DOMContentLoaded', async () => {
    try {
      const r = await fetch('/api/health');
      if (r.ok) {
        const d = await r.json();
        setStatus(true, 'ONLINE');
        document.getElementById('sb-mdl').textContent = d.default_model || '';
        if (!d.groq_key_set) setStatus(false, 'KEY MISSING — check .env');
      } else { setStatus(false, 'BACKEND ERROR'); }
    } catch {
      setStatus(false, 'BACKEND OFFLINE');
      document.getElementById('key-modal').classList.remove('hid');
    }
  });

  return { send, init, newChat, retryConnect };
})();
