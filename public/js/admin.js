// ─── Admin Dashboard ──────────────────────────────────────────────────────────
(function () {
  let allUsers = [];
  let allGroups = [];
  let deleteTargetId = null;
  let currentQrId = null;
  let editingGroupId = null;
  let selectedColor = '#00897B';

  // ─── Load ────────────────────────────────────────────────────────────────────
  async function loadUsers() {
    try {
      const res = await fetch('/api/admin/users');
      allUsers = await res.json();
      renderStats(allUsers);
      renderUsers(allUsers);
    } catch {
      document.getElementById('users-grid').innerHTML = `
        <div class="empty-state">
          <div class="empty-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg></div>
          <h3>Error al cargar</h3><p>Recarga la página</p>
        </div>`;
    }
  }

  async function loadGroups() {
    try {
      const res = await fetch('/api/admin/groups');
      allGroups = await res.json();
      populateGroupFilter();
    } catch { /* silent */ }
  }

  function populateGroupFilter() {
    const sel = document.getElementById('group-filter');
    const current = sel.value;
    sel.innerHTML = '<option value="">Todos los grupos</option>';
    allGroups.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = g.name;
      sel.appendChild(opt);
    });
    sel.value = current || '';
  }

  // ─── Stats ───────────────────────────────────────────────────────────────────
  function renderStats(users) {
    document.getElementById('stat-total').textContent    = users.length;
    document.getElementById('stat-active').textContent   = users.filter(u => u.status === 'active').length;
    document.getElementById('stat-contacts').textContent = users.filter(u => u.contact1_phone || u.contact2_phone).length;
    document.getElementById('stat-scans').textContent    = users.reduce((s, u) => s + (u.scan_count || 0), 0);
  }

  // ─── Render cards ────────────────────────────────────────────────────────────
  function renderUsers(users) {
    const grid = document.getElementById('users-grid');
    if (!users.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon"><svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg></div>
          <h3>No hay perfiles registrados</h3>
          <p>Crea el primero haciendo clic en "Nuevo Perfil"</p>
        </div>`;
      return;
    }

    grid.innerHTML = users.map(u => {
      const avatar = u.photo_url
        ? `<img class="user-avatar" src="${h(u.photo_url)}" alt="${h(u.name)}">`
        : `<div class="user-avatar-placeholder"><svg viewBox="0 0 24 24"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg></div>`;

      const blood    = u.blood_type ? `<span class="badge badge-red">${h(u.blood_type)}</span>` : '';
      const contacts = [u.contact1_name, u.contact2_name].filter(Boolean).length;
      const ctBadge  = contacts
        ? `<span class="badge badge-green"><svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>${contacts}</span>`
        : '';
      const statusBadge = `<span class="badge badge-${u.status === 'active' ? 'active' : 'inactive'}">${u.status === 'active' ? 'Activo' : 'Inactivo'}</span>`;
      const scanPill = `<span class="scan-pill"><svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>${u.scan_count || 0} escáneos</span>`;
      const groupBadge = u.group_name
        ? `<span class="group-badge" style="background:${h(u.group_color||'#00897B')};">
            <svg viewBox="0 0 24 24" style="width:9px;height:9px;fill:currentColor;"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            ${h(u.group_name)}
           </span>`
        : '';

      const date = new Date(u.created_at).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });

      return `
        <div class="user-card" id="card-${u.id}">
          <div class="user-card-header">
            ${avatar}
            <div class="user-card-info">
              <div class="user-card-name" title="${h(u.name)}">${h(u.name)}</div>
              <div class="user-card-date">Desde ${date}</div>
            </div>
            ${statusBadge}
          </div>
          <div class="user-card-meta">
            ${blood}${ctBadge}${groupBadge}${scanPill}
          </div>
          <div class="user-card-actions">
            <a href="/profile/${u.id}" target="_blank" class="btn btn-ghost btn-sm">
              <svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
              Ver Perfil
            </a>
            <button class="btn btn-blue btn-sm" onclick="showQr('${u.id}')">
              <svg viewBox="0 0 24 24"><path d="M3 11h2v2H3zm0 4h2v2H3zm0-8h2v2H3zm4-4v4h4V3H7zm0 6h4v4H7V9zm6-6v4h4V3h-4zm0 6h4v4h-4V9zm-6 6v4h4v-4H7zm6 0v4h4v-4h-4z"/></svg>
              QR / NFC
            </button>
            <a href="/admin/edit/${u.id}" class="btn btn-ghost-muted btn-sm">
              <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
              Editar
            </a>
            <button class="btn btn-warning btn-sm" onclick="toggleStatus('${u.id}', '${u.status}')">
              <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              ${u.status === 'active' ? 'Desactivar' : 'Activar'}
            </button>
            <button class="btn btn-danger btn-sm" onclick="confirmDelete('${u.id}')" style="grid-column:1/-1;">
              <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
              Eliminar Perfil
            </button>
          </div>
        </div>`;
    }).join('');
  }

  // ─── Filters ─────────────────────────────────────────────────────────────────
  function applyFilters() {
    const q  = document.getElementById('search-input').value.toLowerCase();
    const bt = document.getElementById('blood-filter').value;
    const st = document.getElementById('status-filter').value;
    const gp = document.getElementById('group-filter').value;
    const filtered = allUsers.filter(u =>
      (!q  || u.name.toLowerCase().includes(q)) &&
      (!bt || u.blood_type === bt) &&
      (!st || u.status === st) &&
      (!gp || u.group_id === gp)
    );
    renderUsers(filtered);
  }

  document.getElementById('search-input').addEventListener('input', applyFilters);
  document.getElementById('blood-filter').addEventListener('change', applyFilters);
  document.getElementById('status-filter').addEventListener('change', applyFilters);
  document.getElementById('group-filter').addEventListener('change', applyFilters);

  // ─── Groups Modal ─────────────────────────────────────────────────────────────
  window.openGroupsModal = async function () {
    await loadGroups();
    renderGroupsList();
    document.getElementById('groups-modal').classList.add('show');
  };

  window.closeGroupsModal = function () {
    document.getElementById('groups-modal').classList.remove('show');
    cancelGroupForm();
  };

  function renderGroupsList() {
    const list = document.getElementById('groups-list');
    if (!allGroups.length) {
      list.innerHTML = '<p style="font-size:.82rem;color:var(--text-muted);text-align:center;padding:.5rem;">No hay grupos creados aún</p>';
      return;
    }
    list.innerHTML = allGroups.map(g => `
      <div class="group-item" id="gitem-${g.id}">
        <div class="group-item-color" style="background:${h(g.color||'#00897B')};"></div>
        <div class="group-item-info">
          <div class="group-item-name">${h(g.name)}</div>
          ${g.description ? `<div class="group-item-desc">${h(g.description)}</div>` : ''}
        </div>
        <span class="group-item-count">${g.user_count || 0} perfiles</span>
        <div class="group-item-actions">
          <button class="btn btn-ghost-muted btn-sm" style="padding:.25rem .5rem;" onclick="editGroup('${g.id}')">
            <svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
          </button>
          <button class="btn btn-danger btn-sm" style="padding:.25rem .5rem;" onclick="deleteGroup('${g.id}','${h(g.name)}')">
            <svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
          </button>
        </div>
      </div>`).join('');
  }

  window.showGroupForm = function (id) {
    editingGroupId = null;
    selectedColor = '#00897B';
    document.getElementById('gf-name').value = '';
    document.getElementById('gf-desc').value = '';
    updateSwatches('#00897B');
    document.getElementById('group-form-wrap').style.display = 'block';
    document.getElementById('show-group-form-btn').style.display = 'none';
    document.getElementById('gf-name').focus();
  };

  window.editGroup = function (id) {
    const g = allGroups.find(g => g.id === id);
    if (!g) return;
    editingGroupId = id;
    selectedColor = g.color || '#00897B';
    document.getElementById('gf-name').value = g.name;
    document.getElementById('gf-desc').value = g.description || '';
    updateSwatches(selectedColor);
    document.getElementById('group-form-wrap').style.display = 'block';
    document.getElementById('show-group-form-btn').style.display = 'none';
    document.getElementById('gf-name').focus();
  };

  window.cancelGroupForm = function () {
    editingGroupId = null;
    document.getElementById('group-form-wrap').style.display = 'none';
    document.getElementById('show-group-form-btn').style.display = '';
  };

  window.saveGroup = async function () {
    const name = document.getElementById('gf-name').value.trim();
    const desc = document.getElementById('gf-desc').value.trim();
    if (!name) { toast('El nombre es requerido', 'error'); return; }

    const body = { name, description: desc, color: selectedColor };
    const url  = editingGroupId ? `/api/admin/groups/${editingGroupId}` : '/api/admin/groups';
    const method = editingGroupId ? 'PUT' : 'POST';

    try {
      const res  = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!data.success && !data.id) { toast(data.error || 'Error', 'error'); return; }
      toast(editingGroupId ? 'Grupo actualizado' : 'Grupo creado', 'success');
      cancelGroupForm();
      await loadGroups();
      renderGroupsList();
      await loadUsers();
    } catch {
      toast('Error al guardar grupo', 'error');
    }
  };

  window.deleteGroup = async function (id, name) {
    if (!confirm(`¿Eliminar el grupo "${name}"? Los perfiles asignados quedarán sin grupo.`)) return;
    try {
      await fetch(`/api/admin/groups/${id}`, { method: 'DELETE' });
      toast('Grupo eliminado', 'success');
      await loadGroups();
      renderGroupsList();
      await loadUsers();
    } catch {
      toast('Error al eliminar grupo', 'error');
    }
  };

  // Color swatch picker
  document.getElementById('color-picker').addEventListener('click', e => {
    const swatch = e.target.closest('.color-swatch');
    if (!swatch) return;
    selectedColor = swatch.dataset.color;
    updateSwatches(selectedColor);
  });

  function updateSwatches(color) {
    document.querySelectorAll('.color-swatch').forEach(s => {
      s.classList.toggle('selected', s.dataset.color === color);
    });
  }

  // ─── QR ──────────────────────────────────────────────────────────────────────
  window.showQr = function (id) {
    currentQrId = id;
    const url = `${location.origin}/profile/${id}`;
    document.getElementById('qr-url-text').textContent = url;

    const wrap = document.getElementById('qr-image-wrap');
    wrap.innerHTML = '<div class="qr-loader"><div class="spinner"></div><span>Generando QR...</span></div>';

    const img = new Image();
    img.onload = () => {
      wrap.innerHTML = '';
      wrap.appendChild(img);
      const dl = document.getElementById('qr-download-btn');
      dl.href = `/api/qr/${id}`;
      dl.download = `qr-${id}.png`;
    };
    img.onerror = () => {
      wrap.innerHTML = '<p style="color:var(--text-muted);font-size:.8rem;text-align:center;padding:1rem;">Error al generar QR.<br>Usa el enlace de abajo.</p>';
    };
    img.src = `/api/qr/${id}`;
    img.alt = 'Código QR';
    img.style.cssText = 'width:100%;height:100%;object-fit:contain;';

    document.getElementById('qr-modal').classList.add('show');
  };

  window.closeQrModal = function () { document.getElementById('qr-modal').classList.remove('show'); };

  window.copyQrUrl = function () {
    const url = document.getElementById('qr-url-text').textContent;
    navigator.clipboard.writeText(url).then(() => toast('Enlace copiado', 'success'));
  };

  // ─── Delete ───────────────────────────────────────────────────────────────────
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
      toast('Perfil eliminado', 'success');
      loadUsers();
    } catch {
      toast('Error al eliminar', 'error');
    }
  });

  // ─── Status toggle ────────────────────────────────────────────────────────────
  window.toggleStatus = async function (id, current) {
    try {
      const res  = await fetch(`/api/admin/users/${id}/status`, { method: 'PATCH' });
      const data = await res.json();
      toast(`Perfil ${data.status === 'active' ? 'activado' : 'desactivado'}`, 'success');
      loadUsers();
    } catch {
      toast('Error al cambiar estado', 'error');
    }
  };

  // ─── Change password ──────────────────────────────────────────────────────────
  window.openPwModal  = () => { document.getElementById('pw-modal').classList.add('show'); };
  window.closePwModal = () => {
    document.getElementById('pw-modal').classList.remove('show');
    document.getElementById('pw-current').value = '';
    document.getElementById('pw-new').value     = '';
    document.getElementById('pw-confirm').value = '';
    document.getElementById('pw-error').style.display = 'none';
  };

  window.savePassword = async function () {
    const cur  = document.getElementById('pw-current').value;
    const nw   = document.getElementById('pw-new').value;
    const conf = document.getElementById('pw-confirm').value;
    const err  = document.getElementById('pw-error');

    if (nw !== conf) { err.textContent = 'Las contraseñas no coinciden'; err.style.display = 'block'; return; }
    if (nw.length < 6) { err.textContent = 'Mínimo 6 caracteres'; err.style.display = 'block'; return; }

    const btn = document.getElementById('pw-save-btn');
    btn.disabled = true;

    const res  = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current: cur, newPassword: nw })
    });
    const data = await res.json();

    btn.disabled = false;
    if (data.success) {
      closePwModal();
      toast('Contraseña actualizada', 'success');
    } else {
      err.textContent = data.error || 'Error al cambiar contraseña';
      err.style.display = 'block';
    }
  };

  // ─── Close modals on overlay click ───────────────────────────────────────────
  ['qr-modal','delete-modal','pw-modal','groups-modal'].forEach(id => {
    document.getElementById(id).addEventListener('click', e => {
      if (e.target === e.currentTarget) {
        if (id === 'qr-modal')      closeQrModal();
        if (id === 'delete-modal')  closeDeleteModal();
        if (id === 'pw-modal')      closePwModal();
        if (id === 'groups-modal')  closeGroupsModal();
      }
    });
  });

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  function h(s) {
    if (!s) return '';
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  window.toast = function (msg, type = 'success') {
    const c = document.getElementById('toasts');
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 3200);
  };

  loadGroups();
  loadUsers();
})();
