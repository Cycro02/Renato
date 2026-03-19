// ─── i18n Translations ───────────────────────────────────────────────────────
const LANGS = {
  es: {
    banner: 'INFORMACIÓN MÉDICA DE EMERGENCIA',
    loading: 'Cargando...',
    notFound: 'Perfil no encontrado',
    notFoundDesc: 'Este enlace no corresponde a ningún perfil registrado o ha sido desactivado.',
    medSection: 'Información Médica',
    actionHeader: 'ACCIÓN DE EMERGENCIA',
    actionTitle: 'Qué hacer primero',
    bloodType: 'Tipo de Sangre',
    dob: 'Fecha de Nacimiento',
    ageYears: 'años',
    allergies: 'Alergias',
    conditions: 'Condiciones Médicas',
    medications: 'Medicamentos',
    notes: 'Notas Adicionales',
    donorSection: 'Donante de Órganos',
    donorYes: 'Sí, donante de órganos registrado',
    donorYesSub: 'En caso de fallecimiento, donar órganos',
    donorNo: 'No es donante de órganos',
    donorNoSub: 'No autoriza donación de órganos',
    doctorSection: 'Médico Tratante',
    doctorName: 'Doctor/a',
    doctorPhone: 'Teléfono',
    insuranceSection: 'Seguro Médico',
    insurer: 'Aseguradora',
    policy: 'N° de Póliza',
    audioSection: 'Mensaje de Voz',
    audioHint: 'Mensaje de voz del titular de la pulsera',
    contactSection: 'Contactos de Emergencia',
    gpsLoading: 'Obteniendo ubicación GPS...',
    gpsOk: 'Ubicación obtenida',
    gpsError: 'Sin ubicación GPS',
    gpsDenied: 'Permiso de ubicación denegado',
    gpsNoSupport: 'GPS no disponible en este dispositivo',
    gpsAccuracy: '±',
    gpsRetry: 'Reintentar',
    whatsapp: 'WhatsApp',
    call: 'Llamar',
    share: 'Compartir',
    print: 'Imprimir',
    noAllergies: 'Ninguna registrada',
    noConditions: 'Ninguna registrada',
    noMeds: 'Ninguno registrado',
    noData: 'No registrado',
    footer: 'Pulsera Médica NFC • Información de emergencia • Confidencial',
    waMsg: (n, blood, al, cond, meds, loc) =>
      `🚨 *ALERTA MÉDICA* 🚨\n\nHola, escaneé la pulsera de *${n}* y necesita ayuda urgente.\n${loc}\n\n🩺 *Información médica:*\n• Sangre: ${blood}\n• Alergias: ${al}\n• Condiciones: ${cond}\n• Medicamentos: ${meds}\n\n⚠️ Por favor responder con urgencia.`,
    waLoc: (lat, lng, acc) => `📍 *Ubicación actual del rescatador:*\nhttps://www.google.com/maps?q=${lat},${lng}&z=17\n(Precisión ±${Math.round(acc)}m — abre en Google Maps)`,
    waNoLoc: '📍 Ubicación: no disponible en este momento',
  },
  en: {
    banner: 'EMERGENCY MEDICAL INFORMATION',
    loading: 'Loading...',
    notFound: 'Profile not found',
    notFoundDesc: 'This link does not match any registered profile or has been deactivated.',
    medSection: 'Medical Information',
    actionHeader: 'EMERGENCY ACTION',
    actionTitle: 'What to do first',
    bloodType: 'Blood Type',
    dob: 'Date of Birth',
    ageYears: 'years old',
    allergies: 'Allergies',
    conditions: 'Medical Conditions',
    medications: 'Medications',
    notes: 'Additional Notes',
    donorSection: 'Organ Donor',
    donorYes: 'Yes, registered organ donor',
    donorYesSub: 'In case of death, donate organs',
    donorNo: 'Not an organ donor',
    donorNoSub: 'Does not authorize organ donation',
    doctorSection: 'Primary Physician',
    doctorName: 'Doctor',
    doctorPhone: 'Phone',
    insuranceSection: 'Medical Insurance',
    insurer: 'Insurer',
    policy: 'Policy Number',
    audioSection: 'Voice Message',
    audioHint: 'Voice message from the bracelet holder',
    contactSection: 'Emergency Contacts',
    gpsLoading: 'Getting GPS location...',
    gpsOk: 'Location obtained',
    gpsError: 'No GPS location',
    gpsDenied: 'Location permission denied',
    gpsNoSupport: 'GPS not available on this device',
    gpsAccuracy: '±',
    gpsRetry: 'Retry',
    whatsapp: 'WhatsApp',
    call: 'Call',
    share: 'Share',
    print: 'Print',
    noAllergies: 'None registered',
    noConditions: 'None registered',
    noMeds: 'None registered',
    noData: 'Not registered',
    footer: 'NFC Medical Bracelet • Emergency information • Confidential',
    waMsg: (n, blood, al, cond, meds, loc) =>
      `🚨 *MEDICAL ALERT* 🚨\n\nHello, I scanned *${n}*'s bracelet and they need urgent help.\n${loc}\n\n🩺 *Medical info:*\n• Blood: ${blood}\n• Allergies: ${al}\n• Conditions: ${cond}\n• Medications: ${meds}\n\n⚠️ Please respond urgently.`,
    waLoc: (lat, lng, acc) => `📍 *Rescuer current location:*\nhttps://www.google.com/maps?q=${lat},${lng}&z=17\n(Accuracy ±${Math.round(acc)}m — opens in Google Maps)`,
    waNoLoc: '📍 Location: unavailable at this time',
  },
  qu: {
    banner: 'HAMPIY MAYDAY WILLAKUY',
    loading: 'Maskhaspa...',
    notFound: 'Riqsiy mana tarisqachu',
    notFoundDesc: 'Kay chaskiy mana ima riqsiyman chayakunchu icha waqaychasqa.',
    medSection: 'Hampiy Willakuy',
    actionHeader: 'MAYDAY RUWAY',
    actionTitle: 'Ñawpaqta ima ruwayta',
    bloodType: 'Yawar Suyu',
    dob: 'Paqarimuy P\'unchay',
    ageYears: 'watayuq',
    allergies: 'Nanachiq Kawsay',
    conditions: 'Unquy',
    medications: 'Hampikuna',
    notes: 'Yapay Willakuy',
    donorSection: 'Kurku Quq',
    donorYes: 'Arí, kurku quqta qillqasqa',
    donorYesSub: 'Wañuqtinmi, kuerponmanta quy',
    donorNo: 'Mana kurku quqchu',
    donorNoSub: 'Mana kuerpon quyta munaqchu',
    doctorSection: 'Hampiq Tayta',
    doctorName: 'Hampiq',
    doctorPhone: 'Rimasqa',
    insuranceSection: 'Hampiy Seguro',
    insurer: 'Seguradora',
    policy: 'Póliza N°',
    audioSection: 'Simipi Willakuy',
    audioHint: 'Muñeqata apaqpa simipi willakuynin',
    contactSection: 'Mayday Rimasqakuna',
    gpsLoading: 'GPS maypi kasqayta maskhachkan...',
    gpsOk: 'Maypi kasqay tarisqa',
    gpsError: 'GPS mana tarisqachu',
    gpsDenied: 'Maypi kasqay mana qusqachu',
    gpsNoSupport: 'GPS mana kanchu kay mirachiqpi',
    gpsAccuracy: '±',
    gpsRetry: 'Kutiy maskhanakuy',
    whatsapp: 'WhatsApp',
    call: 'Rimanakuy',
    share: 'Rakiy',
    print: 'Qillqay',
    noAllergies: 'Mana qillqasqachu',
    noConditions: 'Mana qillqasqachu',
    noMeds: 'Mana qillqasqachu',
    noData: 'Mana qillqasqa',
    footer: 'NFC Hampiy Muñeqa • Mayday willakuy • Pakasqa',
    waMsg: (n, blood, al, cond, meds, loc) =>
      `🚨 *HAMPIY MAYDAY* 🚨\n\nHampiy muñeqata *${n}*-pam maskhani, usqhayta yanapay munanku.\n${loc}\n\n🩺 *Hampiy willakuy:*\n• Yawar: ${blood}\n• Nanachiq: ${al}\n• Unquy: ${cond}\n• Hampikuna: ${meds}\n\n⚠️ Usqhayta kutimuy.`,
    waLoc: (lat, lng, acc) => `📍 *Yanapaqpa kay pacham kasqan:*\nhttps://www.google.com/maps?q=${lat},${lng}&z=17\n(±${Math.round(acc)}m — Google Maps-pi kichariy)`,
    waNoLoc: '📍 Maypi kasqay: mana tarisqachu',
  }
};

// ─── App State ────────────────────────────────────────────────────────────────
let currentLang = localStorage.getItem('nfc-lang') || 'es';
let userGps = null;
let gpsWatchId = null;
let userData = null;
const id = location.pathname.split('/').pop();

// ─── Language ─────────────────────────────────────────────────────────────────
function t(key) { return LANGS[currentLang]?.[key] ?? LANGS.es[key] ?? key; }

window.setLang = function (lang) {
  currentLang = lang;
  localStorage.setItem('nfc-lang', lang);
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.l === lang);
  });
  applyTranslations();
  if (userData) renderProfile(userData, true);
};

function applyTranslations() {
  const keys = [
    't-banner','t-loading','t-notfound','t-notfound-desc',
    't-med-section','t-action-header','t-action-title',
    't-blood','t-dob','t-allergies','t-conditions','t-medications','t-notes',
    't-donor-section','t-doctor-section','t-doctor-name','t-doctor-phone',
    't-insurance-section','t-insurer','t-policy',
    't-audio-section','t-audio-hint','t-contact-section',
    't-share','t-print','t-footer'
  ];
  const map = {
    't-banner': 'banner', 't-loading': 'loading',
    't-notfound': 'notFound', 't-notfound-desc': 'notFoundDesc',
    't-med-section': 'medSection', 't-action-header': 'actionHeader',
    't-action-title': 'actionTitle', 't-blood': 'bloodType',
    't-dob': 'dob', 't-allergies': 'allergies', 't-conditions': 'conditions',
    't-medications': 'medications', 't-notes': 'notes',
    't-donor-section': 'donorSection', 't-doctor-section': 'doctorSection',
    't-doctor-name': 'doctorName', 't-doctor-phone': 'doctorPhone',
    't-insurance-section': 'insuranceSection', 't-insurer': 'insurer',
    't-policy': 'policy', 't-audio-section': 'audioSection',
    't-audio-hint': 'audioHint', 't-contact-section': 'contactSection',
    't-share': 'share', 't-print': 'print',
    't-footer': 'footer'
  };
  for (const [id, key] of Object.entries(map)) {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key);
  }
  updateLocStatus();
}

// ─── Load Profile ─────────────────────────────────────────────────────────────
async function loadProfile() {
  try {
    const res = await fetch(`/api/profile/${id}`);
    if (!res.ok) throw new Error();
    userData = await res.json();
    renderProfile(userData, false);
  } catch {
    document.getElementById('loader').style.display = 'none';
    document.getElementById('error-state').style.display = 'block';
    applyTranslations();
  }
}

// ─── Render ───────────────────────────────────────────────────────────────────
function renderProfile(u, langOnly) {
  document.title = `${u.name} — ${t('medSection')}`;

  if (!langOnly) {
    // Photo
    if (u.photo_url) {
      const img = document.getElementById('profile-photo');
      img.src = u.photo_url; img.alt = u.name;
      img.style.display = 'block';
      document.getElementById('photo-placeholder').style.display = 'none';
    }
    // Blood badge
    if (u.blood_type) {
      const b = document.getElementById('blood-badge');
      b.textContent = u.blood_type; b.style.display = 'inline-block';
    }
    // Name
    document.getElementById('profile-name').textContent = u.name;
  }

  // Age (depends on lang for "años")
  if (u.birth_date) {
    const age = calcAge(u.birth_date);
    const fmt = new Date(u.birth_date + 'T00:00:00').toLocaleDateString(
      currentLang === 'en' ? 'en-US' : 'es-MX',
      { day: '2-digit', month: 'long', year: 'numeric' }
    );
    document.getElementById('profile-age').textContent = `${fmt} · ${age} ${t('ageYears')}`;
    document.getElementById('info-dob').textContent = fmt;
  } else {
    document.getElementById('info-dob').textContent = t('noData');
    document.getElementById('info-dob').classList.add('empty');
  }

  // Blood type
  const bloodEl = document.getElementById('info-blood');
  if (u.blood_type) {
    bloodEl.innerHTML = `<span class="badge badge-red" style="font-size:.85rem;">${esc(u.blood_type)}</span>`;
  } else {
    bloodEl.textContent = t('noData'); bloodEl.classList.add('empty');
  }

  // Allergies
  const alEl = document.getElementById('info-allergies');
  if (u.allergies?.trim()) {
    alEl.innerHTML = u.allergies.split(',').map(a => `<span class="allergy-tag">${esc(a.trim())}</span>`).join('');
  } else {
    alEl.innerHTML = `<span class="info-value empty">${t('noAllergies')}</span>`;
  }

  // Conditions
  setText('info-conditions', u.conditions, t('noConditions'));
  setText('info-medications', u.medications, t('noMeds'));

  // Notes
  if (u.notes?.trim()) {
    document.getElementById('notes-row').style.display = 'flex';
    document.getElementById('info-notes').textContent = u.notes;
  }

  // Emergency action
  if (u.emergency_action?.trim()) {
    document.getElementById('emergency-action-section').style.display = 'block';
    document.getElementById('info-emergency-action').textContent = u.emergency_action;
  }

  // Organ donor
  renderDonor(u.organ_donor);

  // Doctor
  if (u.doctor_name?.trim()) {
    document.getElementById('doctor-section').style.display = 'block';
    document.getElementById('info-doctor-name').textContent = u.doctor_name;
    if (u.doctor_phone?.trim()) {
      document.getElementById('doctor-phone-row').style.display = 'flex';
      const ph = document.getElementById('info-doctor-phone');
      ph.textContent = u.doctor_phone;
      ph.href = `tel:${u.doctor_phone.replace(/\s/g,'')}`;
    }
  }

  // Insurance
  if (u.insurance_name?.trim() || u.insurance_number?.trim()) {
    document.getElementById('insurance-section').style.display = 'block';
    setText('info-insurance-name', u.insurance_name, t('noData'));
    setText('info-insurance-number', u.insurance_number, t('noData'));
  }

  // Audio
  if (u.audio_url) {
    document.getElementById('audio-section').style.display = 'block';
    if (!langOnly) document.getElementById('profile-audio').src = u.audio_url;
  }

  // Contacts
  renderContacts(u);

  // Share button (Web Share API)
  if (navigator.share) {
    document.getElementById('btn-share').style.display = 'inline-flex';
  }

  applyTranslations();

  if (!langOnly) {
    document.getElementById('loader').style.display = 'none';
    document.getElementById('profile-card').style.display = 'block';
    startGps();
  }
}

function renderDonor(isDonor) {
  const wrap = document.getElementById('donor-badge-wrap');
  if (isDonor) {
    wrap.innerHTML = `
      <div class="donor-badge donor-yes">
        <svg viewBox="0 0 24 24"><path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"/></svg>
        <div><strong>${t('donorYes')}</strong><span>${t('donorYesSub')}</span></div>
      </div>`;
  } else {
    wrap.innerHTML = `
      <div class="donor-badge donor-no">
        <svg viewBox="0 0 24 24"><path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"/></svg>
        <div><strong>${t('donorNo')}</strong><span>${t('donorNoSub')}</span></div>
      </div>`;
  }
}

function renderContacts(u) {
  const list = document.getElementById('contact-list');
  const contacts = [
    { name: u.contact1_name, phone: u.contact1_phone },
    { name: u.contact2_name, phone: u.contact2_phone }
  ].filter(c => c.name || c.phone);

  if (!contacts.length) {
    list.innerHTML = `<p style="font-size:.85rem;color:var(--text-muted);">${t('noData')}</p>`;
    return;
  }

  list.innerHTML = contacts.map((c, i) => `
    <div class="contact-card">
      <div>
        <div class="contact-name">${esc(c.name || `Contacto ${i+1}`)}</div>
        <div class="contact-phone">${esc(c.phone || '—')}</div>
      </div>
      <div class="contact-btns">
        ${c.phone ? `<a class="btn-call" href="tel:${esc(c.phone.replace(/\s/g,''))}">
          <svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
          ${t('call')}
        </a>` : ''}
        <button class="btn-wa" onclick="sendWhatsApp('${escAttr(c.phone)}','${escAttr(c.name)}')">
          <svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          ${t('whatsapp')}
        </button>
      </div>
    </div>`).join('');
}

// ─── GPS (High Accuracy) ──────────────────────────────────────────────────────
function startGps() {
  if (!navigator.geolocation) {
    setLocStatus('error', t('gpsNoSupport'));
    return;
  }
  setLocStatus('loading', t('gpsLoading'));
  requestGps();
}

function requestGps() {
  if (gpsWatchId) navigator.geolocation.clearWatch(gpsWatchId);
  gpsWatchId = navigator.geolocation.watchPosition(
    pos => {
      const { latitude: lat, longitude: lng, accuracy } = pos.coords;
      userGps = { lat, lng, accuracy };
      const accStr = `${t('gpsAccuracy')}${Math.round(accuracy)}m`;
      setLocStatus('ok', `${t('gpsOk')} (${accStr})`);
      document.getElementById('btn-gps-retry').style.display = 'none';
      // Stop watching after first good fix (accuracy < 200m)
      if (accuracy < 200) {
        navigator.geolocation.clearWatch(gpsWatchId);
      }
    },
    err => {
      const msg = err.code === 1 ? t('gpsDenied') : t('gpsError');
      setLocStatus('error', msg);
      document.getElementById('btn-gps-retry').style.display = 'inline';
      document.getElementById('btn-gps-retry').textContent = t('gpsRetry');
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
}

window.retryGps = function () {
  userGps = null;
  setLocStatus('loading', t('gpsLoading'));
  document.getElementById('btn-gps-retry').style.display = 'none';
  requestGps();
};

function updateLocStatus() {
  if (!userData) return;
  if (userGps) {
    const accStr = `${t('gpsAccuracy')}${Math.round(userGps.accuracy)}m`;
    setLocStatus('ok', `${t('gpsOk')} (${accStr})`);
  }
  document.getElementById('btn-gps-retry').textContent = t('gpsRetry');
}

function setLocStatus(type, msg) {
  const el = document.getElementById('location-status');
  el.className = `loc-status loc-${type}`;
  const icons = {
    ok:      `<svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;flex-shrink:0;"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`,
    loading: `<svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;flex-shrink:0;"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`,
    error:   `<svg viewBox="0 0 24 24" style="width:13px;height:13px;fill:currentColor;flex-shrink:0;"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`
  };
  const retry = document.getElementById('btn-gps-retry');
  el.innerHTML = `${icons[type]}<span>${msg}</span>${retry ? retry.outerHTML : ''}`;
  // Re-attach listener after innerHTML reset
  const newRetry = el.querySelector('#btn-gps-retry');
  if (newRetry) newRetry.addEventListener('click', window.retryGps);
}

// ─── WhatsApp ─────────────────────────────────────────────────────────────────
window.sendWhatsApp = function (phone, contactName) {
  if (!phone) { toast(t('noData'), 'error'); return; }
  if (!userData) return;

  const blood = document.getElementById('info-blood').textContent.trim();
  const al    = document.getElementById('info-allergies').textContent.trim();
  const cond  = document.getElementById('info-conditions').textContent.trim();
  const meds  = document.getElementById('info-medications').textContent.trim();
  const loc   = userGps
    ? LANGS[currentLang].waLoc(userGps.lat.toFixed(6), userGps.lng.toFixed(6), userGps.accuracy)
    : LANGS[currentLang].waNoLoc;

  const msg = LANGS[currentLang].waMsg(userData.name, blood, al, cond, meds, loc);
  const clean = phone.replace(/[\s\-().]/g, '');
  window.open(`https://wa.me/${clean}?text=${encodeURIComponent(msg)}`, '_blank');
};

// ─── Web Share ────────────────────────────────────────────────────────────────
window.shareProfile = async function () {
  if (!navigator.share || !userData) return;
  try {
    await navigator.share({
      title: `${userData.name} — ${t('medSection')}`,
      text: t('banner'),
      url: location.href
    });
  } catch (e) {
    if (e.name !== 'AbortError') toast('Error al compartir', 'error');
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function setText(elId, val, fallback) {
  const el = document.getElementById(elId);
  if (val?.trim()) { el.textContent = val; el.classList.remove('empty'); }
  else { el.textContent = fallback; el.classList.add('empty'); }
}

function calcAge(d) {
  const b = new Date(d + 'T00:00:00'), now = new Date();
  let a = now.getFullYear() - b.getFullYear();
  if (now.getMonth() - b.getMonth() < 0 || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--;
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

// ─── Init ─────────────────────────────────────────────────────────────────────
// Apply saved language immediately
document.querySelectorAll('.lang-btn').forEach(b => {
  b.classList.toggle('active', b.dataset.l === currentLang);
});
loadProfile();
