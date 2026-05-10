/**
 * app.js — Router, navigation, home view, global init.
 * Ron Vibe Coder
 */

const App = (() => {
  const VIEWS = ['home', 'projects', 'deploy', 'secrets', 'chat'];
  const TEMPLATES = [
    { ico:'🌐', name:'Web App',    desc:'Build and launch modern web apps effortlessly with AI code generation.', prompt:'Build a modern web app with:' },
    { ico:'📊', name:'Data App',   desc:'Visualize and interpret your data with AI-driven dashboards.',           prompt:'Build a data visualization dashboard with:' },
    { ico:'🎮', name:'3D Game',    desc:'Create immersive 3D gaming experiences with AI-generated scripts.',     prompt:'Build a browser 3D game with:' },
    { ico:'📱', name:'Mobile App', desc:'Design and prototype mobile apps for iOS and Android instantly.',       prompt:'Build a mobile app (React Native) with:' },
    { ico:'🤖', name:'AI Agent',   desc:'Build intelligent agents that reason, plan, and execute tasks.',        prompt:'Build an AI agent that can:' },
    { ico:'⚡', name:'API Backend',desc:'Scaffold production-ready REST or GraphQL APIs in seconds.',            prompt:'Build a REST API backend with:' },
  ];

  const SUGGESTIONS = [
    'Build a React dashboard with charts and dark mode',
    'Create a REST API with Node.js and Express',
    'Write a Python FastAPI with authentication',
    'Build a real-time chat app with WebSockets',
    'Create a mobile-first e-commerce landing page',
    'Build an AI chatbot with memory',
  ];

  // ── Navigation ─────────────────────────────────────────────────────────────
  function go(view, el) {
    VIEWS.forEach(v => {
      const e = document.getElementById('v' + v[0]);
      if (!e) return;
      e.style.display = 'none';
    });

    const target = document.getElementById('v' + view[0]);
    if (target) {
      target.style.display = view === 'chat' ? 'flex' : 'block';
      if (view === 'chat') target.style.flexDirection = 'column';
    }

    document.querySelectorAll('.nav-it[data-v]').forEach(n => n.classList.remove('on'));
    const ni = document.querySelector(`.nav-it[data-v="${view}"]`);
    if (ni) ni.classList.add('on');

    // Lazy-render views
    if (view === 'projects') Projects.load();
    if (view === 'secrets')  Secrets.render();
    if (view === 'deploy')   Deploy.render();
    if (view === 'chat')     { setTimeout(Agent.init, 50); }
  }

  // ── Templates ──────────────────────────────────────────────────────────────
  function renderTemplates() {
    const grid = document.getElementById('tpl-grid');
    if (!grid) return;
    TEMPLATES.forEach(t => {
      const card = document.createElement('div'); card.className = 'tpl-card';
      card.innerHTML = `<div class="tpl-ico">${t.ico}</div><div class="tpl-name">${t.name}</div><div class="tpl-desc">${t.desc}</div>`;
      card.onclick = () => {
        document.getElementById('build-inp').value = t.prompt + ' ';
        document.getElementById('build-inp').focus();
      };
      grid.appendChild(card);
    });
  }

  // ── Home actions ───────────────────────────────────────────────────────────
  function startBuild() {
    const txt = document.getElementById('build-inp').value.trim();
    if (!txt) { document.getElementById('build-inp').focus(); return; }
    go('chat');
    setTimeout(() => {
      const ta = document.getElementById('chat-ta');
      if (ta) {
        ta.value = txt;
        ta.dispatchEvent(new Event('input'));
        document.getElementById('build-inp').value = '';
        Agent.send();
      }
    }, 80);
  }

  function suggest() {
    document.getElementById('build-inp').value = SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)];
  }

  function share() {
    navigator.clipboard.writeText(window.location.href).then(() => alert('Link copied to clipboard!'));
  }

  // ── Config strip ───────────────────────────────────────────────────────────
  function toggleCfg() {
    const p = document.getElementById('cfg-panel');
    const shown = p.style.display === 'flex';
    p.style.display = shown ? 'none' : 'flex';
    if (!shown) {
      document.getElementById('cfg-model').value = Theme.getModel();
    }
  }

  function saveCfg() {
    const m = document.getElementById('cfg-model').value;
    localStorage.setItem('rvc_model', m);
    document.getElementById('cfg-panel').style.display = 'none';
  }

  // ── Init ───────────────────────────────────────────────────────────────────
  window.addEventListener('DOMContentLoaded', () => {
    renderTemplates();
    Theme.updateUI();

    // Load recents from API
    fetch('/api/projects').then(r => r.json()).then(data => {
      const list = document.getElementById('rec-list');
      list.innerHTML = '';
      data.slice(0, 5).forEach(p => {
        const el = document.createElement('div'); el.className = 'rec-it';
        el.innerHTML = `<div class="rec-icon">${p.icon}</div><span class="rec-name">${p.name}</span>`;
        el.onclick = () => Projects.openProject(p);
        list.appendChild(el);
      });
    }).catch(() => {});

    go('home');
  });

  return { go, startBuild, suggest, share, toggleCfg, saveCfg };
})();
