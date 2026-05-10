/**
 * deploy.js — Deploy view rendering.
 * Ron Vibe Coder
 */

const Deploy = (() => {
  const PLATFORMS = [
    { logo:'▲', name:'Vercel',    desc:'Deploy frontend apps instantly',         badge:'Free', bc:'free', url:'https://vercel.com' },
    { logo:'🌿', name:'Netlify',  desc:'Continuous deployment from git',         badge:'Free', bc:'free', url:'https://netlify.com' },
    { logo:'🚂', name:'Railway',  desc:'Deploy backends & databases',            badge:'Free', bc:'free', url:'https://railway.app' },
    { logo:'🐳', name:'Docker',   desc:'Containerize and ship anywhere',         badge:'Pro',  bc:'pro',  url:'https://docker.com' },
    { logo:'☁️', name:'AWS',      desc:'Enterprise cloud infrastructure',        badge:'Pro',  bc:'pro',  url:'https://aws.amazon.com' },
    { logo:'🔥', name:'Firebase', desc:'Google-backed serverless hosting',       badge:'Free', bc:'free', url:'https://firebase.google.com' },
  ];

  const RECENT_DEPLOYS = [
    { proj:'ecommerce-app',      url:'ecommerce-app.vercel.app',        status:'live', time:'2h ago' },
    { proj:'data-analyzer',      url:'data-analyzer.netlify.app',       status:'live', time:'1d ago' },
    { proj:'ai-video-generator', url:'building...',                     status:'bld',  time:'5m ago' },
  ];

  function render() {
    const grid = document.getElementById('dep-grid');
    grid.innerHTML = '';
    PLATFORMS.forEach(p => {
      const card = document.createElement('div'); card.className = 'dep-card';
      card.innerHTML = `
        <div class="dep-logo">${p.logo}</div>
        <div class="dep-name">${p.name}</div>
        <div class="dep-desc">${p.desc}</div>
        <div class="dep-badge ${p.bc}">${p.badge}</div>`;
      card.onclick = () => window.open(p.url, '_blank');
      grid.appendChild(card);
    });

    const list = document.getElementById('dep-list');
    list.innerHTML = '';
    RECENT_DEPLOYS.forEach(d => {
      const el = document.createElement('div'); el.className = 'dep-row';
      el.innerHTML = `
        <div class="dep-dot ${d.status}"></div>
        <div class="dep-info">
          <div class="dep-pname">${d.proj}</div>
          <div class="dep-url">${d.url}</div>
        </div>
        <div class="dep-tm">${d.time}</div>`;
      list.appendChild(el);
    });
  }

  return { render };
})();
