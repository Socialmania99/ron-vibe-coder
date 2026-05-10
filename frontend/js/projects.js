/**
 * projects.js — Project CRUD. Reads/writes via Python backend API.
 * Ron Vibe Coder
 */

const Projects = (() => {
  const API = '/api/projects';
  let filter = 'all';
  let cache  = [];

  async function load() {
    try {
      const url = filter === 'all' ? API : `${API}?type=${filter}`;
      const res = await fetch(url);
      cache = await res.json();
      render();
      renderRecents(cache);
    } catch {
      document.getElementById('proj-grid').innerHTML =
        '<div style="color:var(--danger);font-size:13px;grid-column:1/-1">Could not load projects — is the backend running?</div>';
    }
  }

  function render() {
    const grid = document.getElementById('proj-grid');
    grid.innerHTML = '';
    if (!cache.length) {
      grid.innerHTML = `<div style="color:var(--text3);font-size:13px;grid-column:1/-1;padding:16px 0">No ${filter === 'all' ? '' : filter + ' '}projects yet.</div>`;
      return;
    }
    cache.forEach(p => {
      const card = document.createElement('div'); card.className = 'proj-card';
      card.innerHTML = `
        <div class="proj-top">
          <div class="proj-ico">${p.icon}</div>
          <div><div class="proj-n">${p.name}</div><div class="proj-t">${p.type}</div></div>
        </div>
        <div class="proj-desc">${p.description}</div>
        <div class="proj-foot">
          <span class="proj-date">Modified ${p.created}</span>
          <div class="proj-btns">
            <button class="proj-ob" data-id="${p.id}" data-name="${p.name}" data-ico="${p.icon}">Open</button>
            <button class="proj-del" data-id="${p.id}">✕</button>
          </div>
        </div>`;
      card.querySelector('.proj-ob').onclick = (e) => {
        e.stopPropagation();
        openProject(p);
      };
      card.querySelector('.proj-del').onclick = (e) => {
        e.stopPropagation();
        deleteProject(p.id);
      };
      grid.appendChild(card);
    });
  }

  function renderRecents(projects) {
    const list = document.getElementById('rec-list');
    list.innerHTML = '';
    projects.slice(0, 5).forEach(p => {
      const el = document.createElement('div'); el.className = 'rec-it';
      el.innerHTML = `<div class="rec-icon">${p.icon}</div><span class="rec-name">${p.name}</span>`;
      el.onclick = () => openProject(p);
      list.appendChild(el);
    });
  }

  function openProject(p) {
    const tb = document.getElementById('tb-pname');
    if (tb) tb.childNodes[1].textContent = ` ${p.name} `;
    App.go('chat');
    setTimeout(() => {
      Agent.init();
      const ta = document.getElementById('chat-ta');
      if (ta) { ta.value = `I want to work on the project: ${p.name}`; ta.dispatchEvent(new Event('input')); }
    }, 80);
  }

  async function deleteProject(id) {
    if (!confirm('Delete this project?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    load();
  }

  function filter_set(f, el) {
    filter = f;
    document.querySelectorAll('.ftab').forEach(t => t.classList.remove('on'));
    el.classList.add('on');
    load();
  }

  function openModal() { document.getElementById('proj-modal').classList.remove('hid'); }
  function closeModal() { document.getElementById('proj-modal').classList.add('hid'); }

  async function create() {
    const name = document.getElementById('pj-name').value.trim();
    const type = document.getElementById('pj-type').value;
    const desc = document.getElementById('pj-desc').value.trim();
    if (!name) return;
    await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, type, description: desc }),
    });
    closeModal();
    document.getElementById('pj-name').value = '';
    document.getElementById('pj-desc').value = '';
    load();
  }

  return {
    load,
    render,
    filter: filter_set,
    openModal,
    closeModal,
    create,
    openProject,
  };
})();
