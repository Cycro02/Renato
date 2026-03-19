// ─── Profile Form JS ──────────────────────────────────────────────────────────
(function () {
  const pathParts = location.pathname.split('/');
  const isEdit = pathParts.includes('edit');
  const userId = isEdit ? pathParts[pathParts.length - 1] : null;

  // ─── Init ────────────────────────────────────────────────────────────────────
  async function init() {
    document.getElementById('form-title').textContent    = isEdit ? 'Editar Perfil' : 'Nuevo Perfil';
    document.getElementById('form-subtitle').textContent = isEdit
      ? 'Actualiza la información médica del titular'
      : 'Completa la información médica del titular de la pulsera';

    await loadGroups();

    if (isEdit && userId) {
      await loadUser();
    } else {
      showForm();
    }

    setupFileInputs();
    setupForm();
  }

  // ─── Load groups ──────────────────────────────────────────────────────────────
  async function loadGroups() {
    try {
      const res = await fetch('/api/admin/groups');
      const groups = await res.json();
      const sel = document.getElementById('group_id');
      groups.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.name;
        sel.appendChild(opt);
      });
    } catch { /* silent — groups are optional */ }
  }

  // ─── Load existing user ──────────────────────────────────────────────────────
  async function loadUser() {
    try {
      const res = await fetch(`/api/admin/users/${userId}`);
      if (!res.ok) throw new Error();
      const u = await res.json();
      fillForm(u);
      showForm();
    } catch {
      showToast('No se pudo cargar el perfil', 'error');
      setTimeout(() => location.href = '/admin', 1500);
    }
  }

  function fillForm(u) {
    setVal('name', u.name);
    setVal('birth_date', u.birth_date);
    setVal('blood_type', u.blood_type);
    setVal('allergies', u.allergies);
    setVal('conditions', u.conditions);
    setVal('medications', u.medications);
    setVal('notes', u.notes);
    setVal('contact1_name', u.contact1_name);
    setVal('contact1_phone', u.contact1_phone);
    setVal('contact2_name', u.contact2_name);
    setVal('contact2_phone', u.contact2_phone);
    setVal('emergency_action', u.emergency_action);
    setVal('doctor_name', u.doctor_name);
    setVal('doctor_phone', u.doctor_phone);
    setVal('insurance_name', u.insurance_name);
    setVal('insurance_number', u.insurance_number);
    setVal('group_id', u.group_id);
    if (u.organ_donor) {
      const cb = document.getElementById('organ_donor');
      if (cb) cb.checked = true;
    }

    // Current photo
    if (u.photo_url) {
      const cur = document.getElementById('current-photo');
      cur.style.display = 'flex';
      document.getElementById('current-photo-img').src = u.photo_url;
    }

    // Current audio
    if (u.audio_url) {
      const cur = document.getElementById('current-audio');
      cur.style.display = 'flex';
      document.getElementById('current-audio-player').src = u.audio_url;
    }
  }

  function setVal(id, val) {
    const el = document.getElementById(id);
    if (el && val != null) el.value = val;
  }

  function showForm() {
    document.getElementById('form-loader').style.display = 'none';
    document.getElementById('profile-form').style.display = 'block';
  }

  // ─── File inputs ─────────────────────────────────────────────────────────────
  function setupFileInputs() {
    // Photo
    const photoInput = document.getElementById('photo-input');
    photoInput.addEventListener('change', () => {
      const file = photoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        document.getElementById('photo-preview-img').src = e.target.result;
        document.getElementById('photo-preview-name').textContent = file.name;
        document.getElementById('photo-preview').style.display = 'flex';
        document.getElementById('photo-drop').style.display = 'none';
        document.getElementById('current-photo').style.display = 'none';
      };
      reader.readAsDataURL(file);
    });

    // Audio
    const audioInput = document.getElementById('audio-input');
    audioInput.addEventListener('change', () => {
      const file = audioInput.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      document.getElementById('audio-preview-player').src = url;
      document.getElementById('audio-preview').style.display = 'flex';
      document.getElementById('audio-drop').style.display = 'none';
      document.getElementById('current-audio').style.display = 'none';
    });

    // Drag & drop
    ['photo-drop', 'audio-drop'].forEach(id => {
      const drop = document.getElementById(id);
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('dragover'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('dragover'));
      drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('dragover');
        const input = drop.querySelector('input[type="file"]');
        if (e.dataTransfer.files.length) {
          input.files = e.dataTransfer.files;
          input.dispatchEvent(new Event('change'));
        }
      });
    });
  }

  // ─── Clear file ───────────────────────────────────────────────────────────────
  window.clearFile = function (type) {
    if (type === 'photo') {
      document.getElementById('photo-input').value = '';
      document.getElementById('photo-preview').style.display = 'none';
      document.getElementById('photo-drop').style.display = 'block';
    } else {
      document.getElementById('audio-input').value = '';
      document.getElementById('audio-preview').style.display = 'none';
      document.getElementById('audio-drop').style.display = 'block';
    }
  };

  // ─── Form submit ──────────────────────────────────────────────────────────────
  function setupForm() {
    document.getElementById('profile-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('save-btn');
      btn.disabled = true;
      btn.innerHTML = '<div class="spinner" style="width:16px;height:16px;border-width:2px;"></div> Guardando...';

      const formData = new FormData(e.target);

      try {
        const url    = isEdit ? `/api/admin/users/${userId}` : '/api/admin/users';
        const method = isEdit ? 'PUT' : 'POST';
        const res    = await fetch(url, { method, body: formData });
        const data   = await res.json();

        if (data.success) {
          showToast(isEdit ? 'Perfil actualizado correctamente' : 'Perfil creado correctamente', 'success');
          setTimeout(() => location.href = '/admin', 1200);
        } else {
          throw new Error(data.error || 'Error al guardar');
        }
      } catch (err) {
        showToast(err.message || 'Error al guardar el perfil', 'error');
        btn.disabled = false;
        btn.innerHTML = `<svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:currentColor;"><path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/></svg> Guardar Perfil`;
      }
    });
  }

  // ─── Toast ────────────────────────────────────────────────────────────────────
  function showToast(msg, type = 'success') {
    const c = document.getElementById('toasts');
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  init();
})();
