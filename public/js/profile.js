// ─── Profile Page ─────────────────────────────────────────────────────────────
(function () {
  const id = location.pathname.split('/').pop();
  let userGps = null;
  let userData = null;

  async function loadProfile() {
    try {
      const res = await fetch(`/api/profile/${id}`);
      if (!res.ok) throw new Error();
      userData = await res.json();
      renderProfile(userData);
    } catch {
      document.getElementById('loader').style.display = 'none';
      document.getElementById('error-state').style.display = 'block';
    }
  }

  function renderProfile(u) {
    document.title = `${u.name} — Perfil Médico`;

    // Photo
    if (u.photo_url) {
      const img = document.getElementById('profile-photo');
      img.src = u.photo_url;
      img.style.display = 'block';
      document.getElementById('photo-placeholder').style.display = 'none';
    }

    // Blood type badge
    if (u.blood_type) {
      const b = document.getElementById('blood-badge');
      b.textContent = u.blood_type;
      b.style.display = 'inline-block';
    }

    // Name
    document.getElementById('profile-name').textContent = u.name;

    // DOB / Age
    if (u.birth_date) {
      const age = calcAge(u.birth_date);
      const fmt = new Date(u.birth_date + 'T00:00:00').toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
      document.getElementById('profile-age').textContent = `${fmt} · ${age} años`;
      document.getElementById('info-dob').textContent = fmt;
    } else {
      document.getElementById('info-dob').textContent = 'No registrada';
      document.getElementById('info-dob').classList.add('empty');
    }

    // Blood type in grid
    const bloodEl = document.getElementById('info-blood');
    if (u.blood_type) {
      bloodEl.innerHTML = `<span class="badge badge-red" style="font-size:.85rem;">${esc(u.blood_type)}</span>`;
    } else {
      bloodEl.textContent = 'No registrado'; bloodEl.classList.add('empty');
    }

    // Allergies
    const alEl = document.getElementById('info-allergies');
    if (u.allergies && u.allergies.trim()) {
      alEl.innerHTML = u.allergies.split(',').map(a => `<span class="allergy-tag">${esc(a.trim())}</span>`).join('');
    } else {
      alEl.innerHTML = '<span class="info-value empty">Ninguna registrada</span>';
    }

    // Conditions
    const cEl = document.getElementById('info-conditions');
    if (u.conditions && u.conditions.trim()) { cEl.textContent = u.conditions; }
    else { cEl.textContent = 'Ninguna registrada'; cEl.classList.add('empty'); }

    // Medications
    const mEl = document.getElementById('info-medications');
    if (u.medications && u.medications.trim()) { mEl.textContent = u.medications; }
    else { mEl.textContent = 'Ninguno registrado'; mEl.classList.add('empty'); }

    // Notes
    if (u.notes && u.notes.trim()) {
      document.getElementById('notes-row').style.display = 'flex';
      document.getElementById('info-notes').textContent = u.notes;
    }

    // Audio
    if (u.audio_url) {
      document.getElementById('audio-section').style.display = 'block';
      document.getElementById('profile-audio').src = u.audio_url;
    }

    // Contacts
    renderContacts(u);

    document.getElementById('loader').style.display = 'none';
    document.getElementById('profile-card').style.display = 'block';

    startGps();
  }

  function renderContacts(u) {
    const list = document.getElementById('contact-list');
    const contacts = [
      { name: u.contact1_name, phone: u.contact1_phone },
      { name: u.contact2_name, phone: u.contact2_phone }
    ].filter(c => c.name || c.phone);

    if (!contacts.length) {
      list.innerHTML = '<p style="font-size:.85rem;color:var(--text-muted);">No hay contactos registrados.</p>';
      return;
    }

    list.innerHTML = contacts.map((c, i) => `
      <div class="contact-card">
        <div>
          <div class="contact-name">${esc(c.name || 'Contacto ' + (i + 1))}</div>
          <div class="contact-phone">${esc(c.phone || '—')}</div>
        </div>
        <button class="btn-wa" onclick="sendWhatsApp('${escAttr(c.phone)}','${escAttr(c.name)}')">
          <svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          WhatsApp
        </button>
      </div>`).join('');
  }

  function startGps() {
    if (!navigator.geolocation) {
      setLocStatus('error', 'GPS no disponible en este dispositivo');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        userGps = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocStatus('ok', `Ubicación obtenida (${userGps.lat.toFixed(4)}, ${userGps.lng.toFixed(4)})`);
      },
      () => setLocStatus('error', 'Ubicación no disponible — el mensaje se enviará sin ella'),
      { timeout: 10000, maximumAge: 30000 }
    );
  }

  function setLocStatus(type, msg) {
    const el = document.getElementById('location-status');
    el.className = `loc-status loc-${type}`;
    const icons = {
      ok:      '<svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;flex-shrink:0;"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>',
      loading: '<svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;flex-shrink:0;"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>',
      error:   '<svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;flex-shrink:0;"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>'
    };
    el.innerHTML = `${icons[type]}<span>${msg}</span>`;
  }

  window.sendWhatsApp = function (phone, contactName) {
    if (!phone) { toast('No hay número registrado', 'error'); return; }
    if (!userData) return;

    const blood   = document.getElementById('info-blood').textContent.trim();
    const allergy = document.getElementById('info-allergies').textContent.trim();
    const cond    = document.getElementById('info-conditions').textContent.trim();
    const meds    = document.getElementById('info-medications').textContent.trim();

    const locLine = userGps
      ? `\n📍 *Ubicación del rescatador:*\nhttps://maps.google.com/?q=${userGps.lat},${userGps.lng}`
      : '\n📍 *Ubicación:* No disponible';

    const msg = `🚨 *ALERTA MÉDICA* 🚨

Hola${contactName ? ' ' + contactName : ''}, escaneé la pulsera de *${userData.name}* y necesita ayuda.${locLine}

🩺 *Información médica:*
• Sangre: ${blood}
• Alergias: ${allergy}
• Condiciones: ${cond}
• Medicamentos: ${meds}

⚠️ Responder con urgencia.`;

    const clean = phone.replace(/[\s\-().]/g, '');
    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  function calcAge(d) {
    const b = new Date(d + 'T00:00:00'), t = new Date();
    let a = t.getFullYear() - b.getFullYear();
    if (t.getMonth() - b.getMonth() < 0 || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--;
    return a;
  }

  function esc(s) {
    if (!s) return '';
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function escAttr(s) { return String(s||'').replace(/'/g,"\\'"); }

  function toast(msg, type = 'success') {
    const c = document.getElementById('toasts');
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  loadProfile();
})();
