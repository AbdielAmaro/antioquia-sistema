const fs=require('fs');
const p='C:/Users/Braulio Amaro/antioquia-sistema/js/app.js';
let s=fs.readFileSync(p,'utf8');
function rep(old, neu, label){ if(!s.includes(old)){ console.log('MISS:'+label); return; } s=s.replace(old,neu); console.log('OK:'+label); }

rep(`  // ==================== ANUNCIOS ====================
  function renderPublicAnnouncements() {
    const container = $('#public-announcements');
    const items = DB.anuncios.filter(a => a.publicado).sort((a,b) => (b.fecha||'').localeCompare(a.fecha||''));
    if (!items.length) {
      container.innerHTML = '<p class="muted" style="text-align:center;">No hay anuncios publicados por el momento.</p>';
      return;
    }
    container.innerHTML = items.map(a => \`
      <article class="announcement-card">
        <span class="ann-tag \${tagClass(a.tipo)}">\${escapeHtml(tipoLabel(a.tipo))}</span>
        <h3>\${escapeHtml(a.titulo)}</h3>
        <p>\${escapeHtml(a.contenido)}</p>
        <div class="ann-date">Fecha: \${escapeHtml(fmtDate(a.fecha))}</div>
      </article>
    \`).join('');
  }`,
`  // ==================== ANUNCIOS ====================
  async function renderPublicAnnouncements() {
    const container = document.getElementById('public-announcements');
    if (!container) return;
    let items = DB.anuncios.filter(a => a.publicado).sort((a,b) => (b.fecha||'').localeCompare(a.fecha||''));
    // If server mode is available, load public announcements from API (for landing before login)
    try {
      if (SERVER_MODE || location.protocol !== 'file:') {
        const res = await api('public_announcements');
        if (res && res.ok && Array.isArray(res.anuncios)) {
          items = res.anuncios;
          SERVER_MODE = true;
        }
      }
    } catch (e) { /* keep local/demo items */ }

    if (!items.length) {
      container.innerHTML = '<p class="muted" style="text-align:center;">No hay anuncios publicados por el momento.</p>';
      return;
    }
    container.innerHTML = items.map(a => \`
      <article class="announcement-card">
        <span class="ann-tag \${tagClass(a.tipo)}">\${escapeHtml(tipoLabel(a.tipo))}</span>
        <h3>\${escapeHtml(a.titulo)}</h3>
        <p>\${escapeHtml(a.contenido)}</p>
        <div class="ann-date">Fecha: \${escapeHtml(fmtDate(a.fecha))}</div>
      </article>
    \`).join('');
  }`, 'public');

rep(`  function init() {
    try { mountLogos(); } catch (e) { console.error('Error montando logos:', e); }
    try { bindEvents(); } catch (e) { console.error('Error enlazando eventos:', e); }
    try { renderPublicAnnouncements(); } catch (e) { console.error('Error renderizando anuncios:', e); }
    try { bootSession(); } catch (e) { console.error('Error sesión:', e); showLanding(); }

    // Handle hash for kardex link (from notifications)
    try { handleHash(); } catch (e) { /* noop */ }
    window.addEventListener('hashchange', handleHash);

    // Fallback extra: asegura que el botón de login funcione aunque algo falle arriba
    ['btn-show-login','btn-hero-login'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.dataset.loginBound) {
        el.dataset.loginBound = '1';
        el.addEventListener('click', function(ev){ ev.preventDefault(); openModal('login-modal'); });
      }
    });
  }`,
`  async function init() {
    try { mountLogos(); } catch (e) { console.error('Error montando logos:', e); }
    try { bindEvents(); } catch (e) { console.error('Error enlazando eventos:', e); }
    renderPublicAnnouncements().catch(e => console.error('Error renderizando anuncios:', e));
    try { await bootSession(); } catch (e) { console.error('Error sesión:', e); showLanding(); }

    // Handle hash for kardex link (from notifications)
    try { handleHash(); } catch (e) { /* noop */ }
    window.addEventListener('hashchange', handleHash);

    // Fallback extra: asegura que el botón de login funcione aunque algo falle arriba
    ['btn-show-login','btn-hero-login'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.dataset.loginBound) {
        el.dataset.loginBound = '1';
        el.addEventListener('click', function(ev){ ev.preventDefault(); openModal('login-modal'); });
      }
    });
  }`, 'init');

fs.writeFileSync(p,s,'utf8');
console.log('saved');
