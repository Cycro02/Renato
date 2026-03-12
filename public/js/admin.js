// ─── Admin Dashboard JS ───────────────────────────────────────────────────────
(function () {
  let allUsers = [];
  let deleteTargetId = null;

  // ─── Load users ─────────────────────────────────────────────────────────────
  async function loadUsers() {
    try {
      const res = await fetch('/api/admin/users');
      allUsers = await res.json();
      renderStats(allUsers);
      renderUsers(allUsers);
    } catch {
      document.getElementById('users-grid').innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
          <h3>Error al cargar perfiles</h3>
          <p>Intenta recargar la página</p>
        </div>`;
    }
  }

  // ─── Render stats ────────────────────────────────────────────────────────────
  function renderStats(users) {
    document.getElementById('stat-total').textContent = users.length;
    const withContacts = users.filter(u => u.contact1_phone || u.contact2_phone).length;
    document.getElementById('stat-contacts').textContent = withContacts;
  }

  // ─── Render user cards ──────────────────────────────────────────────────────
  function renderUsers(users) {
    const grid = document.getElementById('users-grid');

    if (!users.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
          <h3>No hay perfiles registrados</h3>
          <p>Crea el primer perfil haciendo clic en "Nuevo Perfil"</p>
        </div>`;
      return;
    }

    grid.innerHTML = users.map(u => {
      const avatarHtml = u.photo_url
        ? `<img class="user-avatar" src="${escHtml(u.photo_url)}" alt="${escHtml(u.name)}">`
        : `<div class="user-avatar-placeholder"><svg viewBox="0 0 24 24"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg></div>`;

      const bloodBadge = u.blood_type
        ? `<span class="badge badge-red">${escHtml(u.blood_type)}</span>`
        : '';

      const contacts = [u.contact1_name, u.contact2_name].filter(Boolean);
      const contactBadge = contacts.length
        ? `<span class="badge badge-green">${contacts.length} contacto${contacts.length > 1 ? 's' : ''}</span>`
        : '<span class="badge" style="background:#F5F5F5;color:#9E9E9E;">Sin contactos</span>';

      const createdDate = new Date(u.created_at).toLocaleDateString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric'
      });

      const profileUrl = `${location.origin}/profile/${u.id}`;

      return `
        <div class="user-card" id="card-${u.id}">
          <div class="user-card-top">
            ${avatarHtml}
            <div class="user-card-name">
              ${escHtml(u.name)}
              <small>Registrado: ${createdDate}</small>
            </div>
          </div>
          <div class="user-card-body">
            <div class="user-card-meta">
              ${bloodBadge}
              ${contactBadge}
            </div>
            <div class="user-card-actions">
              <a href="/profile/${u.id}" target="_blank" class="btn btn-ghost btn-sm">
                <svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                Ver
              </a>
              <button class="btn btn-primary btn-sm" onclick="showQr('${u.id}', '${escAttr(u.name)}')">
                <svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;"><path d="M3 11h2v2H3zm0 4h2v2H3zm0-8h2v2H3zm4-4v4h4V3H7zm0 6h4v4H7V9zm6-6v4h4V3h-4zm0 6h4v4h-4V9zm-6 6v4h4v-4H7zm6 0v4h4v-4h-4zm-6-4v2h2v-2H7zm6 0v2h2v-2h-2zM7 7h2v2H7zm4-4h2v2h-2zm0 4h2v2h-2zm4-4h2v2h-2z"/></svg>
                QR / NFC
              </button>
              <a href="/admin/edit/${u.id}" class="btn btn-ghost btn-sm">
                <svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                Editar
              </a>
              <button class="btn btn-danger btn-sm" onclick="confirmDelete('${u.id}')">
                <svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                Eliminar
              </button>
            </div>
          </div>
        </div>`;
    }).join('');
  }

  // ─── Search ─────────────────────────────────────────────────────────────────
  document.getElementById('search-input').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = allUsers.filter(u => u.name.toLowerCase().includes(q));
    renderUsers(filtered);
  });

  // ─── QR Modal ────────────────────────────────────────────────────────────────
  let qrInstance = null;

  window.showQr = function (id, name) {
    const url = `${location.origin}/profile/${id}`;
    document.getElementById('qr-url-text').textContent = url;

    const canvas = document.getElementById('qr-canvas');
    canvas.innerHTML = '';

    if (typeof QRCode !== 'undefined') {
      if (qrInstance) { canvas.innerHTML = ''; }
      qrInstance = new QRCode(canvas, {
        text: url,
        width: 220,
        height: 220,
        colorDark: '#0D47A1',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
    } else {
      // Fallback: show URL only
      canvas.innerHTML = `<p style="font-size:.85rem;color:var(--text-muted);">Biblioteca QR no disponible.<br>Usa el enlace de abajo.</p>`;
    }

    document.getElementById('qr-modal').classList.add('show');
  };

  window.closeQrModal = function () {
    document.getElementById('qr-modal').classList.remove('show');
  };

  window.copyQrUrl = function () {
    const url = document.getElementById('qr-url-text').textContent;
    navigator.clipboard.writeText(url).then(() => {
      showToast('Enlace copiado al portapapeles', 'success');
    });
  };

  // ─── Delete Modal ────────────────────────────────────────────────────────────
  window.confirmDelete = function (id) {
    deleteTargetId = id;
    document.getElementById('delete-modal').classList.add('show');
  };

  window.closeDeleteModal = function () {
    document.getElementById('delete-modal').classList.remove('show');
    deleteTargetId = null;
  };

  document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
    if (!deleteTargetId) return;
    try {
      await fetch(`/api/admin/users/${deleteTargetId}`, { method: 'DELETE' });
      closeDeleteModal();
      showToast('Perfil eliminado correctamente', 'success');
      loadUsers();
    } catch {
      showToast('Error al eliminar el perfil', 'error');
    }
  });

  // Close modals on overlay click
  document.getElementById('qr-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeQrModal();
  });
  document.getElementById('delete-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDeleteModal();
  });

  // ─── Helpers ────────────────────────────────────────────────────────────────
  function escHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function escAttr(str) {
    if (!str) return '';
    return String(str).replace(/'/g, "\\'");
  }

  window.showToast = function (msg, type = 'success') {
    const c = document.getElementById('toasts');
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  };

  loadUsers();
})();
