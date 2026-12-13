'use strict';

const ICONS = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.2 8.2 12.3 12.3M14.5 9.5 20.5 3.5M8.2 15.8 12 12"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  ticket: '<path d="M2 9a3 3 0 0 0 0 6v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a3 3 0 0 1 0-6V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  map: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  arrow: '<path d="M5 12h14M13 5l7 7-7 7"/>',
  arrowUpRight: '<path d="M7 17 17 7M7 7h10v10"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.5 8.5 11 11M14 10l6-6M8 16l4-4"/>',
  calendarCheck: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m3 4-4 4-2-2"/>',
  chart: '<path d="M3 3v18h18M8 15l4-4 3 2 5-7"/>',
  shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  spark: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3ZM19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z"/>',
  archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
  close: '<path d="m18 6-12 12M6 6l12 12"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
  receipt: '<path d="M4 2v20l4-2 4 2 4-2 4 2V2l-4 2-4-2-4 2-4-2Z"/><path d="M8 9h8M8 13h8"/>',
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V6a4 4 0 1 1 8 0v4"/>',
  trend: '<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
  filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-1.9L6.1 12l1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 1.9Z"/>',
  clockCheck: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2m-8 3 2 2 4-4"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
};
const ico = (name, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}>${ICONS[name] || ICONS.spark}</svg>`;
document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = ico(el.dataset.icon); });

const state = {
  route: 'discover', tenants: [], user: null, csrf: null, currentTenantId: null,
  searchText: '', cityFilter: 'Todos', detailsCache: {}, agendaFilter: 'all',
  appointments: [], blocks: [], services: [], dashboard: null, platform: null,
  booking: null, workingHours: null, storefrontSlug: null, reviewDraft: null, afterLoginRoute: null, lastError: null,
};
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const money = (value) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(Number(value || 0));
const dateTime = (value, opts = {}) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('es-MX', { day: '2-digit', month: 'short', ...opts });
};
const timeOnly = (value) => dateTime(value, { hour: '2-digit', minute: '2-digit', hour12: false });
const dateOnly = (value) => dateTime(value, { weekday: 'short', day: '2-digit', month: 'short' });
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const initials = (name) => String(name || '?').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const roleName = (role, user) => user?.platform_role === 'platform_admin' ? 'Administración general' : ({owner:'Propietario',barber:'Barbero',receptionist:'Recepción',customer:'Cliente'}[role || user?.platform_role] || 'Invitado');
const statusName = (status) => ({pending:'Pendiente',confirmed:'Confirmada',completed:'Completada',cancelled:'Cancelada'}[status] || status);
const statusClass = (status) => ({pending:'pending',confirmed:'confirmed',completed:'completed',cancelled:'cancelled'}[status] || 'pending');
const statusPill = (status) => `<span class="status-badge ${statusClass(status)}"><i class="status-dot-sm"></i>${statusName(status)}</span>`;
const currentMembership = () => state.user?.memberships?.find((m) => m.tenant_id === state.currentTenantId) || state.user?.memberships?.[0] || null;
const currentRole = () => state.user?.platform_role === 'platform_admin' ? 'platform_admin' : (currentMembership()?.role || state.user?.platform_role || 'guest');
const currentTenant = () => state.tenants.find((t) => t.id === state.currentTenantId) || state.tenants.find((t) => t.slug === 'norte-26') || state.tenants[0] || null;
const api = async (url, options = {}) => {
  const method = (options.method || 'GET').toUpperCase();
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined && !headers['Content-Type'] && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (['POST','PATCH','DELETE','PUT'].includes(method) && state.csrf) headers['X-CSRF-Token'] = state.csrf;
  let response;
  try {
    response = await fetch(url, { ...options, method, headers, credentials: 'same-origin' });
  } catch (error) {
    throw new Error('No pudimos conectar con el servidor. Revisa que BarberHub siga ejecutándose.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof data.detail === 'string' ? data.detail : (data.detail ? 'Revisa los datos que ingresaste.' : 'Ocurrió un error inesperado.');
    const err = new Error(message); err.status = response.status; err.data = data; throw err;
  }
  return data;
};

function showToast(title, message = '', type = 'success') {
  const root = $('#toast-root');
  const el = document.createElement('div'); el.className = `toast ${type === 'error' ? 'error' : ''}`;
  el.innerHTML = `<span class="toast-icon">${type === 'error' ? '!' : '✓'}</span><div><strong>${esc(title)}</strong>${message ? `<p>${esc(message)}</p>` : ''}</div><button class="toast-close" aria-label="Cerrar aviso" data-action="dismiss-toast">×</button>`;
  root.appendChild(el);
  setTimeout(() => el.remove(), 5200);
}
function showError(err, title = 'No se pudo completar la acción') { showToast(title, err?.message || 'Inténtalo de nuevo.', 'error'); }
function setBusy(button, busy, label = 'Guardando…') {
  if (!button) return;
  if (busy) { button.dataset.originalLabel = button.innerHTML; button.disabled = true; button.innerHTML = `<span class="loader mini-loader"></span>${label}`; }
  else { button.disabled = false; if (button.dataset.originalLabel) button.innerHTML = button.dataset.originalLabel; }
}
function showModal(html, size = '') {
  $('#modal-root').innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal ${size}" role="dialog" aria-modal="true">${html}</section></div>`;
  document.body.style.overflow = 'hidden';
  const focusable = $('#modal-root').querySelector('input,button,select,textarea'); if (focusable) setTimeout(() => focusable.focus({preventScroll:true}), 60);
}
function closeModal() { $('#modal-root').innerHTML = ''; document.body.style.overflow = ''; state.booking = null; }

function updateAccountUI() {
  const account = $('#sidebar-account');
  const top = $('#top-avatar');
  if (!state.user) {
    account.innerHTML = `<button class="account-card" data-action="open-login"><span class="user-avatar">?</span><span class="account-meta"><strong>Entra a tu espacio</strong><small>Acceso a tu panel</small></span><span class="account-more">↗</span></button>`;
    top.innerHTML = `<span>G</span>`;
    $$('.customer-nav').forEach(el => el.classList.add('hidden'));
    $$('.admin-nav').forEach(el => el.classList.add('hidden'));
    $$('[data-role-required="owner"]').forEach(el => el.classList.add('hidden'));
    $$('[data-auth-required="true"]').forEach(el => el.classList.remove('hidden'));
    return;
  }
  const role = currentRole();
  account.innerHTML = `<button class="account-card" data-action="account"><span class="user-avatar">${esc(initials(state.user.name))}</span><span class="account-meta"><strong>${esc(state.user.name)}</strong><small>${esc(roleName(role, state.user))}</small></span><span class="account-more">⌄</span></button>`;
  top.innerHTML = `<span>${esc(initials(state.user.name))}</span>`;
  $$('.customer-nav').forEach(el => el.classList.toggle('hidden', role !== 'customer'));
  $$('.admin-nav').forEach(el => el.classList.toggle('hidden', role !== 'platform_admin'));
  $$('[data-role-required="owner"]').forEach(el => el.classList.toggle('hidden', !(role === 'owner' || role === 'platform_admin')));
  $$('[data-auth-required="true"]').forEach(el => el.classList.toggle('hidden', role === 'customer'));
}
function updateNavUI() {
  const labels = {discover:'Explorar',storefront:'Escaparate',dashboard:'Resumen',agenda:'Agenda',services:'Servicios',team:'Equipo','my-bookings':'Mis citas',platform:'Consola global'};
  $('#breadcrumb-current').textContent = labels[state.route] || 'Explorar';
  $$('.nav-link[data-route]').forEach(el => el.classList.toggle('active', el.dataset.route === state.route));
  updateAccountUI();
}
async function loadStartup() {
  try {
    const [tenants, session] = await Promise.all([api('/api/tenants'), api('/api/auth/me')]);
    state.tenants = tenants.items || [];
    state.user = session.user || null; state.csrf = session.csrf_token || null;
    if (state.user?.memberships?.length) state.currentTenantId = state.user.memberships[0].tenant_id;
    else state.currentTenantId = state.tenants.find(t => t.slug === 'norte-26')?.id || state.tenants[0]?.id || null;
    updateNavUI(); await renderRoute();
  } catch (err) {
    $('#view').innerHTML = `<div class="empty-state"><div class="empty-icon">${ico('alert')}</div><strong>No pudimos iniciar BarberHub</strong><p>${esc(err.message)}</p><button class="button button-primary" data-action="retry-start">Reintentar</button></div>`;
  }
}

async function getTenantDetails(slug) {
  if (!state.detailsCache[slug]) state.detailsCache[slug] = await api(`/api/tenants/${encodeURIComponent(slug)}`);
  return state.detailsCache[slug];
}
function coverMarkup(tenant, index) {
  const coverClass = ['','cover-green','cover-blue'][index % 3];
  const words = tenant.name.split(' ');
  const monogram = words.slice(0,2).map(w=>w[0]).join('').toUpperCase();
  return `<div class="tenant-cover ${coverClass}" style="--accent:${esc(tenant.accent || '#c9875a')}"><div class="cover-ring"></div><div class="cover-label">${index === 0 ? 'SELECCIÓN BARBERHUB' : index === 1 ? 'FAVORITO LOCAL' : 'ESTILO PROPIO'}</div><div class="cover-monogram">${esc(monogram)}<small>BARBER CULTURE</small></div><div class="cover-tool">✳</div></div>`;
}
function tenantCard(tenant, index) {
  const city = tenant.neighborhood ? `${tenant.neighborhood}, ${tenant.city}` : tenant.city;
  return `<article class="tenant-card">
    ${coverMarkup(tenant,index)}
    <div class="tenant-card-body">
      <div class="tenant-title-row"><h3>${esc(tenant.name)}</h3><span class="rating"><span class="star">★</span>${Number(tenant.rating || 0).toFixed(1)}</span></div>
      <div class="tenant-location">${ico('map')}<span>${esc(city)}</span><span>·</span><span>${Number(tenant.review_count || 0)} reseñas</span></div>
      <div class="tenant-meta"><div><span>Servicios desde</span><strong class="price">${tenant.starting_price_mxn != null ? money(tenant.starting_price_mxn) : 'Por definir'}</strong></div><div><span>Servicios</span><strong>${tenant.service_count || 0} opciones</strong></div><div><span>Barberos</span><strong>${tenant.barber_count || 0} profesionales</strong></div></div>
      <div class="tenant-card-footer"><div style="display:flex;align-items:center;min-width:0"><div class="avatar-stack"><span>${esc((tenant.name.split(' ')[0]||'B')[0])}</span><span>${esc((tenant.name.split(' ')[1]||'H')[0])}</span><span>+</span></div><span class="barber-count-text">Conoce al equipo</span></div><div class="card-actions"><button class="card-profile" data-action="storefront" data-slug="${esc(tenant.slug)}">Ver perfil</button><button class="card-book" data-action="book" data-slug="${esc(tenant.slug)}">Reservar <span>↗</span></button></div></div>
    </div>
  </article>`;
}
function renderDiscover() {
  const city = state.cityFilter;
  const q = state.searchText.toLowerCase().trim();
  const filtered = state.tenants.filter(t => {
    const matchesText = !q || [t.name,t.city,t.neighborhood,t.tagline].some(x => String(x||'').toLowerCase().includes(q));
    const matchesCity = city === 'Todos' || t.city.toLowerCase().includes(city.toLowerCase()) || t.neighborhood.toLowerCase().includes(city.toLowerCase());
    return matchesText && matchesCity;
  });
  const greetingText = state.user?.platform_role === 'customer' ? `Qué gusto verte, ${state.user.name.split(' ')[0]}. Tu próximo corte está a un par de clics.` : 'Encuentra un lugar que entienda tu estilo. Reserva sin llamadas y sin vueltas.';
  $('#view').innerHTML = `
    <section class="discover-hero">
      <div class="hero-copy">
        <div class="hero-topline"><span></span> EL SIGUIENTE NIVEL DE LA BARBERÍA</div>
        <h1>Tu estilo.<br><em>Tu momento.</em><br>Tu barbería.</h1>
        <p class="hero-desc">${esc(greetingText)}</p>
        <div class="hero-buttons"><button class="button button-copper" data-action="scroll-to-shops">Encontrar mi barbería ${ico('arrowUpRight')}</button><button class="button button-light" data-action="open-login">Soy una barbería ${ico('arrow')}</button></div>
        <div class="hero-note"><span>✦</span> Profesionales locales · Agenda en minutos · Sin llamadas</div>
      </div>
      <div class="hero-art" aria-hidden="true"><div class="hero-orbit-dot"></div><div class="hero-razor"><div class="razor-head"></div><div class="razor-handle"></div></div><div class="art-stamp"><strong>STAY SHARP.</strong><span>YOUR TIME. YOUR STYLE.</span></div></div>
      <div class="hero-bottom-line"></div>
    </section>
    <div id="barbershops-section" class="discover-section-head"><div><div class="eyebrow">ENCUENTRA TU LUGAR</div><h2>Barberías que tienen onda.</h2><p>Espacios únicos, profesionales con experiencia y reservas sin complicaciones.</p></div><div class="discover-filter"><button class="filter-chip ${city==='Todos'?'active':''}" data-action="city-filter" data-city="Todos">Todos</button><button class="filter-chip ${city==='Pachuca'?'active':''}" data-action="city-filter" data-city="Pachuca">Pachuca</button><button class="filter-chip ${city==='Ciudad de México'?'active':''}" data-action="city-filter" data-city="Ciudad de México">CDMX</button><button class="filter-chip ${city==='Guadalajara'?'active':''}" data-action="city-filter" data-city="Guadalajara">Guadalajara</button></div></div>
    <div class="tenant-grid">${filtered.length ? filtered.map((t,i)=>tenantCard(t,state.tenants.indexOf(t))).join('') : `<div class="panel" style="grid-column:1/-1"><div class="empty-state"><div class="empty-icon">${ico('search')}</div><strong>No encontramos barberías</strong><p>Prueba con otra ciudad o modifica tu búsqueda.</p><button class="button button-light" data-action="clear-search">Limpiar filtros</button></div></div>`}</div>
    <div class="discovery-bottom"><div class="value-banner"><div class="value-icon">${ico('shield')}</div><div><strong>Reserva con tranquilidad.</strong><p>Horarios validados en el momento de confirmar y citas guardadas en el sistema, no en una hoja suelta.</p></div></div><div class="mini-stat"><div><strong>${state.tenants.length.toString().padStart(2,'0')}<span style="color:var(--copper)">+</span></strong><p>Espacios listos para descubrir en esta demo</p></div><div class="mini-stat-icon">${ico('spark')}</div></div></div>`;
}

function metricCard(iconName, value, label, foot, tint = '') {
  return `<article class="metric-card"><div class="metric-top"><span class="metric-icon" ${tint ? `style="background:${tint}"` : ''}>${ico(iconName)}</span><span class="metric-change">EN VIVO</span></div><div class="metric-value">${esc(value)}</div><div class="metric-label">${esc(label)}</div><div class="metric-foot">${foot}</div></article>`;
}
function initialsAvatar(name, index = 0) { return `<span class="person-avatar ${index%3===1?'green':index%3===2?'blue':''}">${esc(initials(name))}</span>`; }
function scheduleItem(a, index) {
  return `<div class="schedule-item"><div class="schedule-time">${esc(timeOnly(a.starts_at))}<small>${esc(a.duration_minutes)} min</small></div>${initialsAvatar(a.customer_name,index)}<div class="schedule-person"><strong>${esc(a.customer_name)}</strong><small>${esc(a.service_name)} · ${esc(a.barber_name)}</small></div><div class="schedule-end"><strong>${money(a.service_price_mxn)}</strong>${statusPill(a.status)}</div></div>`;
}
function renderWeekly(weekly) {
  const max = Math.max(3, ...weekly.map(d=>d.count));
  return `<div class="weekly-chart">${weekly.map(d=>`<div class="chart-column"><div class="chart-bars"><div class="chart-bar ${d.is_today?'active':''}" style="height:${Math.max(3, d.count / max * 100)}%" title="${d.count} citas"></div></div><span class="chart-day ${d.is_today?'active':''}">${d.day}</span></div>`).join('')}</div><div class="chart-legend"><span></span>Citas registradas ${weekly.some(d=>d.is_today)?'· Hoy marcado en cobre':''}</div>`;
}
async function renderStorefront() {
  const slug = state.storefrontSlug; if (!slug) { state.route='discover'; renderDiscover(); return; }
  try {
    const detail = await getTenantDetails(slug); state.storefrontTenant = detail;
    const branch = detail.branches[0] || {};
    const isOwner = ['owner','platform_admin'].includes(currentRole()) && (currentRole()==='platform_admin' || state.currentTenantId===detail.id);
    const today = (new Date().getDay()+6)%7;
    const todayHours = detail.opening_hours?.find(h=>h.weekday===today);
    const weekdayLabel = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
    const initialsText = detail.name.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase();
    const gallery = detail.gallery || [];
    const galleryContent = gallery.length ? `<div class="work-grid">${gallery.map((item,i)=>`<article class="work-card"><div class="work-image-wrap"><img src="${esc(item.url)}" alt="${esc(item.alt_text)}" loading="lazy"><span class="work-image-label">TRABAJO REAL</span>${isOwner?`<button class="work-delete" title="Quitar de la galería" data-action="delete-gallery" data-id="${item.id}">×</button>`:''}</div><div class="work-card-meta"><strong>${esc(item.title)}</strong><small>${esc(detail.name)}</small></div></article>`).join('')}</div>` : `<div class="gallery-empty"><div class="gallery-empty-art"><span>${esc(initialsText)}</span><i></i><b></b></div><div><strong>${isOwner?'Tu galería está lista para estrenarse.':'Esta barbería aún no ha publicado trabajos.'}</strong><p>${isOwner?'Sube fotografías de cortes y acabados para que los clientes conozcan tu estilo antes de reservar.':'Vuelve pronto para descubrir los trabajos de este equipo.'}</p>${isOwner?`<button class="button button-light button-small" data-action="gallery-upload">${ico('plus')} Añadir primera foto</button>`:''}</div></div>`;
    $('#view').innerHTML = `<div class="storefront-back-row"><button class="back-link" data-action="back-to-discover">← Todas las barberías</button><span class="pill"><i class="status-dot-sm" style="color:#628867"></i> PERFIL PÚBLICO</span></div>
      <section class="storefront-hero"><div class="storefront-hero-copy"><div class="storefront-verified">${ico('shield')} BARBERHUB ${detail.review_count?'· '+detail.review_count+' RESEÑAS':''}</div><div class="storefront-monogram">${esc(initialsText)}</div><h1>${esc(detail.name)}</h1><p class="storefront-tagline">${esc(detail.tagline)}</p><div class="storefront-hero-meta"><span><b class="star">★</b> ${Number(detail.rating||0).toFixed(1)} <small>(${detail.review_count} reseñas)</small></span><span>·</span><span>${ico('map')} ${esc(detail.neighborhood?detail.neighborhood+', ': '')}${esc(detail.city)}</span></div><p class="storefront-description">${esc(detail.description)}</p><div class="storefront-hero-actions"><button class="button button-copper" data-action="book" data-slug="${esc(detail.slug)}">Reservar una cita ${ico('arrowUpRight')}</button><span>${ico('clock')} Agenda en minutos</span></div></div><div class="storefront-hero-art"><div class="storefront-art-ring"></div><div class="storefront-art-mark">${esc(initialsText)}<small>CRAFT · CARE · DETAIL</small></div><div class="storefront-art-line"></div></div></section>
      <div class="storefront-layout"><div class="storefront-main-col"><section class="storefront-section"><div class="storefront-section-heading"><div><div class="eyebrow">EL MENÚ</div><h2>Servicios con intención.</h2><p>Elige tu servicio; la agenda te mostrará únicamente horarios disponibles.</p></div></div><div class="storefront-services">${detail.services.length?detail.services.map(s=>`<article class="storefront-service"><div class="service-icon">${ico(s.category==='Barba'?'user':s.category==='Combo'?'spark':'scissors')}</div><div class="storefront-service-info"><strong>${esc(s.name)}</strong><small>${esc(s.description)}</small><span>${s.duration_minutes} min</span></div><div class="storefront-service-price"><strong>${money(s.price_mxn)}</strong><button class="text-link" data-action="book-service" data-slug="${esc(detail.slug)}" data-service-id="${s.id}">Elegir →</button></div></article>`).join(''):`<div class="gallery-empty"><div><strong>Catálogo en preparación</strong><p>Esta barbería todavía no ha publicado servicios.</p></div></div>`}</div></section>
        <section class="storefront-section"><div class="storefront-section-heading"><div><div class="eyebrow">MANOS EXPERTAS</div><h2>Conoce al equipo.</h2><p>Profesionales, especialidades y técnicas que forman el sello de la barbería.</p></div></div><div class="storefront-barbers">${detail.barbers.length?detail.barbers.map((barber,i)=>`<article class="storefront-barber"><div class="storefront-barber-portrait portrait-${i%3}"><span>${esc(barber.initials)}</span><small>${barber.experience_years} AÑOS DE EXPERIENCIA</small></div><div class="storefront-barber-info"><strong>${esc(barber.name)}</strong><span>${esc(barber.title)}</span><p>${esc(barber.bio)}</p><div class="team-tags">${barber.specialties.map(x=>`<span>${esc(x)}</span>`).join('')}</div></div></article>`).join(''):`<div class="gallery-empty"><div><strong>Equipo por configurar</strong><p>La barbería está preparando sus perfiles.</p></div></div>`}</div></section>
        <section class="storefront-section"><div class="storefront-section-heading"><div><div class="eyebrow">PORTAFOLIO</div><h2>Un poco de su estilo.</h2><p>Trabajos compartidos por la barbería.</p></div>${isOwner?`<button class="button button-light button-small" data-action="gallery-upload">${ico('plus')} Subir foto</button>`:''}</div>${galleryContent}</section>
        <section class="storefront-section"><div class="storefront-section-heading"><div><div class="eyebrow">LO QUE DICE LA GENTE</div><h2>Reseñas de clientes.</h2><p>Opiniones vinculadas a citas completadas.</p></div><div class="reviews-score"><strong>${Number(detail.rating||0).toFixed(1)}</strong><span><span class="star">★★★★★</span><small>${detail.review_count} reseñas</small></span></div></div><div class="reviews-grid">${detail.recent_reviews?.length?detail.recent_reviews.map(r=>`<article class="review-card"><div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div><p>“${esc(r.comment)}”</p><div class="review-author"><span class="review-avatar">${esc(initials(r.customer_name))}</span><div><strong>${esc(r.customer_name)}</strong><small>${r.verified?'Cita verificada':'Cliente'} · ${esc(dateOnly(r.created_at))}</small></div><span class="review-verified">${ico('check')}</span></div></article>`).join(''):`<div class="gallery-empty"><div><strong>Aún no hay reseñas publicadas</strong><p>Las reseñas se habilitan cuando un cliente completa una cita.</p></div></div>`}</div></section></div>
        <aside class="storefront-aside"><section class="panel storefront-info-card"><div class="storefront-aside-header"><span class="value-icon">${ico('map')}</span><div><strong>Visítanos</strong><small>Encuentra la sucursal</small></div></div><div class="storefront-info-row"><span>Dirección</span><strong>${esc(branch.address||'Dirección por configurar')}</strong></div><div class="storefront-info-row"><span>Ciudad</span><strong>${esc(detail.city)}</strong></div><div class="storefront-info-row"><span>Teléfono</span><strong>${esc(detail.phone||'Por confirmar')}</strong></div><button class="button button-light" style="width:100%;margin-top:13px" data-action="copy-address" data-address="${esc(`${branch.address||''}, ${detail.city}`)}">${ico('map')} Copiar dirección</button></section><section class="panel storefront-info-card"><div class="storefront-aside-header"><span class="value-icon">${ico('clock')}</span><div><strong>Horarios</strong><small>Hora local de la sucursal</small></div></div><div class="hours-list">${detail.opening_hours.map(h=>`<div class="hours-row ${h.weekday===today?'today':''}"><span>${h.label}</span><strong>${h.open?`${h.start_time} – ${h.end_time}`:'Cerrado'}</strong></div>`).join('')}</div><div class="hours-today-note">${todayHours?.open?`Hoy abierto · ${todayHours.start_time} a ${todayHours.end_time}`:'Consulta los horarios por día antes de reservar.'}</div></section><section class="storefront-aside-cta"><span class="value-icon">${ico('calendarCheck')}</span><strong>Tu siguiente corte, más fácil.</strong><p>Selecciona servicio y horario; confirmamos la disponibilidad antes de guardar.</p><button class="button button-copper" style="width:100%" data-action="book" data-slug="${esc(detail.slug)}">Reservar ahora ${ico('arrow')}</button></section></aside></div>`;
  } catch (err) {
    $('#view').innerHTML = `${pageHeading('Escaparate','No pudimos cargar el perfil de esta barbería.')}<div class="panel"><div class="empty-state"><strong>${esc(err.message)}</strong><button class="button button-light" data-action="back-to-discover">Volver a explorar</button></div></div>`;
  }
}

async function renderDashboard() {
  if (!state.user) { state.afterLoginRoute = 'dashboard'; openLogin(); state.route = 'discover'; updateNavUI(); renderDiscover(); return; }
  if (state.user.platform_role === 'platform_admin') { state.route = 'platform'; updateNavUI(); return renderPlatform(); }
  const membership = currentMembership();
  if (!membership || membership.role === 'customer') { state.route = membership ? 'my-bookings' : 'discover'; updateNavUI(); return membership ? renderMyBookings() : renderDiscover(); }
  if (!state.currentTenantId) { $('#view').innerHTML = emptyPage('No tienes una barbería asignada','Solicita al administrador que te añada a un espacio de trabajo.','user'); return; }
  try {
    state.dashboard = await api(`/api/dashboard?tenant_id=${state.currentTenantId}`);
    const d = state.dashboard; const stats = d.stats;
    const who = state.user.name.split(' ')[0];
    const role = membership.role;
    $('#view').innerHTML = `
      <div class="dashboard-welcome"><div><div class="eyebrow">${esc(d.tenant.name.toUpperCase())} / ${role==='barber'?'TU AGENDA':'PANEL DE CONTROL'}</div><h1>Buen día, ${esc(who)} <span style="font-size:22px">✦</span></h1><p>Así se mueve tu barbería hoy. Aquí tienes lo importante, sin ruido.</p></div><div class="welcome-actions"><button class="button button-light" data-action="navigate" data-route="agenda">Ver agenda ${ico('calendar')}</button><button class="button button-primary" data-action="book-own">${ico('plus')} Nueva cita</button></div></div>
      <div class="metric-grid">${metricCard('calendar',stats.appointments_today,'Citas de hoy',`<strong>${stats.pending_count} pendientes</strong> por resolver`)}${metricCard('clock',`${stats.occupancy_percent}%`,'Ocupación de hoy','Según los horarios configurados','#e8eee5')}${metricCard('check',stats.completed_month,'Servicios completados','En el mes actual','#e5eaf0')}${metricCard('chart',money(stats.revenue_month_mxn),'Ingresos del mes','Solo servicios completados','#f4e7dc')}</div>
      <div class="dashboard-grid"><section class="panel"><div class="panel-header"><div><h2>Próximas citas</h2><p>Lo que viene en tu agenda.</p></div><button class="text-link" data-action="navigate" data-route="agenda">Ver toda la agenda →</button></div><div class="panel-body"><div class="schedule-list">${d.upcoming.length ? d.upcoming.slice(0,5).map(scheduleItem).join('') : `<div class="empty-state"><div class="empty-icon">${ico('calendar')}</div><strong>Agenda despejada</strong><p>Cuando entren nuevas reservas, aparecerán aquí automáticamente.</p></div>`}</div></div></section>
      <div style="display:flex;flex-direction:column;gap:17px"><section class="panel"><div class="panel-header"><div><h2>Ritmo de la semana</h2><p>Citas por día · semana actual</p></div><span class="pill">7 días</span></div><div class="panel-body">${renderWeekly(d.weekly)}</div></section><section class="panel"><div class="panel-header"><div><h2>Accesos rápidos</h2><p>Lo que necesitas con frecuencia.</p></div></div><div class="panel-body"><div class="quick-actions"><button class="quick-action" data-action="navigate" data-route="agenda"><span>${ico('calendar')}</span><strong>Agenda</strong><small>Ver horarios</small></button><button class="quick-action" data-action="navigate" data-route="services"><span>${ico('scissors')}</span><strong>Servicios</strong><small>Precios y tiempos</small></button><button class="quick-action" data-action="navigate" data-route="team"><span>${ico('users')}</span><strong>Equipo</strong><small>Administrar</small></button></div></div></section></div></div>`;
    $('#nav-today-count').textContent = stats.appointments_today || '';
  } catch (err) {
    $('#view').innerHTML = `${pageHeading('Tu espacio de trabajo', 'No pudimos cargar los indicadores de esta barbería.')}${`<div class="panel"><div class="empty-state"><div class="empty-icon">${ico('alert')}</div><strong>${esc(err.message)}</strong><p>Comprueba que tu sesión tenga permisos para el espacio seleccionado.</p><button class="button button-primary" data-action="retry-route">Reintentar</button></div></div>`}`;
  }
}
function pageHeading(title, subtitle, action = '') {
  return `<div class="page-heading"><div><div class="eyebrow">BARBERHUB / OPERACIÓN</div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>${action}</div>`;
}
function emptyPage(title, desc, iconName = 'spark') { return `${pageHeading(title,desc)}<div class="panel"><div class="empty-state"><div class="empty-icon">${ico(iconName)}</div><strong>${esc(title)}</strong><p>${esc(desc)}</p></div></div>`; }

async function renderAgenda() {
  if (!state.user || currentRole() === 'customer') return renderMyBookings();
  const tenant = currentTenant(); if (!tenant) return renderDiscover();
  try {
    const [response, blocks] = await Promise.all([api(`/api/appointments?tenant_id=${state.currentTenantId}${state.agendaFilter !== 'all' ? `&status_filter=${state.agendaFilter}` : ''}`), api(`/api/blocks?tenant_id=${state.currentTenantId}`)]);
    state.appointments = response.items || []; state.blocks = blocks.items || [];
    const counts = {pending:0,confirmed:0,completed:0,cancelled:0};
    state.appointments.forEach(a => { counts[a.status] = (counts[a.status]||0)+1; });
    const filters = [['all','Todas'],['pending','Pendientes'],['confirmed','Confirmadas'],['completed','Completadas'],['cancelled','Canceladas']];
    const isOwner = currentRole() === 'owner' || currentRole() === 'platform_admin';
    const agendaActions = isOwner ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="button button-light" data-action="working-hours">${ico('clock')} Horarios semanales</button><button class="button button-primary" data-action="new-block">${ico('plus')} Bloquear horario</button></div>` : `<button class="button button-light" data-action="refresh-route">${ico('trend')} Actualizar agenda</button>`;
    $('#view').innerHTML = `${pageHeading('Agenda de citas','Controla cada reserva, confirma solicitudes y mantén los horarios en orden.', agendaActions)}
      <div class="toolbar-row"><div class="segmented">${filters.map(([value,label])=>`<button class="${state.agendaFilter===value?'active':''}" data-action="agenda-filter" data-filter="${value}">${label}${value!=='all' && counts[value] ? ` · ${counts[value]}`:''}</button>`).join('')}</div><div class="toolbar-actions"><span class="pill">${response.total} citas</span><button class="button button-light button-small" data-action="refresh-route">${ico('trend')} Actualizar</button></div></div>
      <section class="panel"><div class="panel-header"><div><h2>Reservas registradas</h2><p>Información actualizada desde la base de datos.</p></div><div class="agenda-summary"><span class="summary-item"><i></i><strong>${counts.pending}</strong> pendientes</span><span class="summary-item"><i></i><strong>${counts.confirmed}</strong> confirmadas</span><span class="summary-item"><i></i><strong>${counts.completed}</strong> completadas</span></div></div><div class="table-wrap"><table class="appointment-table"><thead><tr><th>Cliente</th><th>Servicio / Barbero</th><th>Fecha y hora</th><th>Importe</th><th>Estado</th><th>Acción</th></tr></thead><tbody>${state.appointments.length ? state.appointments.map(appointmentRow).join('') : `<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">${ico('calendar')}</div><strong>No hay citas en este filtro</strong><p>Prueba otro estado o espera a que llegue una nueva reserva.</p></div></td></tr>`}</tbody></table></div></section>
      <section class="panel" style="margin-top:17px"><div class="panel-header"><div><h2>Bloqueos de agenda</h2><p>Vacaciones, pausas y cierres extraordinarios.</p></div><button class="text-link" data-action="new-block">Añadir bloqueo →</button></div><div class="panel-body">${state.blocks.length ? state.blocks.slice(0,5).map(b=>`<div class="platform-tenant-row"><span class="tenant-dot">${ico('clock')}</span><div class="platform-tenant-meta"><strong>${esc(b.reason)}</strong><small>${esc(b.barber_name)} · ${esc(dateTime(b.starts_at,{weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:false}))}–${esc(timeOnly(b.ends_at))}</small></div><button class="button button-light button-small" data-action="delete-block" data-id="${b.id}" ${!isOwner?'disabled title="Solo propietarios pueden administrar bloqueos"':''}>Eliminar</button></div>`).join('') : `<div class="empty-state" style="padding:18px"><strong>No hay bloqueos futuros</strong><p>Usa “Bloquear horario” para registrar pausas o cierres.</p></div>`}</div></section>`;
  } catch (err) {
    $('#view').innerHTML = `${pageHeading('Agenda de citas','Gestiona reservas y estados.') }<div class="panel"><div class="empty-state"><div class="empty-icon">${ico('lock')}</div><strong>${esc(err.message)}</strong><p>Es posible que tu rol no tenga permiso para consultar esta agenda.</p><button class="button button-light" data-action="retry-route">Reintentar</button></div></div>`;
  }
}
function appointmentRow(a) {
  const actions = a.status === 'pending' ? `<button class="button button-small button-primary" data-action="change-status" data-id="${a.id}" data-status="confirmed">Confirmar</button>` : a.status === 'confirmed' ? `<button class="button button-small button-light" data-action="change-status" data-id="${a.id}" data-status="completed">Completar</button>` : `<span class="muted">—</span>`;
  const canCancel = ['pending','confirmed'].includes(a.status);
  return `<tr><td><div class="table-customer">${initialsAvatar(a.customer_name,a.id)}<div><strong>${esc(a.customer_name)}</strong><small>${esc(a.customer_email)}</small></div></div></td><td><div class="table-service"><strong>${esc(a.service_name)}</strong><small>${esc(a.barber_name)} · ${a.duration_minutes} min</small></div></td><td><div class="table-date"><strong>${esc(dateOnly(a.starts_at))}</strong><small>${esc(timeOnly(a.starts_at))}–${esc(timeOnly(a.ends_at))}</small></div></td><td><strong>${money(a.service_price_mxn)}</strong></td><td>${statusPill(a.status)}</td><td><div style="display:flex;align-items:center;gap:5px">${actions}${canCancel?`<button class="table-more" title="Cancelar cita" aria-label="Cancelar cita" data-action="change-status" data-id="${a.id}" data-status="cancelled">×</button>`:''}</div></td></tr>`;
}

async function renderServices() {
  if (!state.user || !['owner','platform_admin'].includes(currentRole())) return guardAccess('Servicios', 'Solo el propietario puede administrar el catálogo de servicios.');
  try {
    const response = await api(`/api/services?tenant_id=${state.currentTenantId}`); state.services = response.items || [];
    const activeCount = state.services.filter(s=>s.active).length;
    $('#view').innerHTML = `${pageHeading('Servicios','Define qué ofreces, cuánto cuesta y cuánto tiempo ocupa cada servicio.', `<button class="button button-primary" data-action="new-service">${ico('plus')} Añadir servicio</button>`)}
      <div class="toolbar-row"><div class="agenda-summary"><span class="summary-item"><i></i><strong>${activeCount}</strong> publicados</span><span class="summary-item"><i style="background:#b8b8ad"></i><strong>${state.services.length-activeCount}</strong> archivados</span></div><span class="pill">Cambios guardados en la plataforma</span></div>
      <div class="service-grid">${state.services.map(serviceCard).join('')}${`<button class="service-card" style="border-style:dashed;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:215px;background:transparent;color:#85897f" data-action="new-service"><span class="value-icon" style="margin-bottom:12px">${ico('plus')}</span><strong style="font:700 12px Manrope,sans-serif">Crear otro servicio</strong><span style="font-size:9px;margin-top:6px">Configura precio y duración</span></button>`}</div>`;
  } catch (err) { guardAccess('Servicios', err.message); }
}
function serviceCard(s) {
  const iconName = s.category === 'Barba' ? 'user' : s.category === 'Combo' ? 'spark' : 'scissors';
  return `<article class="service-card" style="${s.active?'':'opacity:.6'}"><div class="service-card-top"><span class="service-icon">${ico(iconName)}</span><span class="pill ${s.active?'pill-success':'pill-neutral'}">${s.active?'Publicado':'Archivado'}</span></div><h3>${esc(s.name)}</h3><p>${esc(s.description || 'Servicio de barbería')}</p><div class="service-card-bottom"><div><div class="service-price">${money(s.price_mxn)} <small>MXN</small></div><div class="service-duration">${ico('clock')}${s.duration_minutes} min de servicio · ${s.buffer_minutes} min de margen</div></div><div class="service-actions"><button title="${s.active?'Archivar':'Publicar'} servicio" aria-label="${s.active?'Archivar':'Publicar'} servicio" data-action="toggle-service" data-id="${s.id}" data-active="${s.active?'true':'false'}">${ico(s.active?'archive':'check')}</button></div></div></article>`;
}

async function renderTeam() {
  if (!state.user || !['owner','platform_admin'].includes(currentRole())) return guardAccess('Equipo', 'Solo el propietario puede administrar el equipo.');
  try {
    const tenant = currentTenant(); const detail = await getTenantDetails(tenant.slug);
    const services = detail.services || [];
    $('#view').innerHTML = `${pageHeading('Tu equipo','Conoce a las personas detrás de cada buen corte y administra sus especialidades.', `<button class="button button-primary" data-action="new-barber">${ico('userPlus')} Añadir barbero</button>`)}
      <div class="toolbar-row"><div class="agenda-summary"><span class="summary-item"><i></i><strong>${detail.barbers.length}</strong> profesionales activos</span><span class="summary-item"><i style="background:#90a18b"></i><strong>${services.length}</strong> servicios en catálogo</span></div><span class="pill">${esc(detail.name)}</span></div>
      <div class="team-grid">${detail.barbers.map((b,i)=>`<article class="team-card"><div class="team-card-cover"></div><div class="team-card-content"><div class="team-avatar">${esc(b.initials)}</div><h3>${esc(b.name)}</h3><div class="team-title">${esc(b.title)}</div><p class="team-bio">${esc(b.bio)}</p><div class="team-tags">${b.specialties.map(tag=>`<span>${esc(tag)}</span>`).join('')}</div><div class="team-card-foot"><span>${b.experience_years} años de experiencia</span><strong>${b.service_ids.length} servicios</strong></div></div></article>`).join('')}${`<button class="team-card" style="min-height:245px;border-style:dashed;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#85897f" data-action="new-barber"><span class="value-icon" style="margin-bottom:12px">${ico('userPlus')}</span><strong style="font:700 12px Manrope,sans-serif">Sumar talento al equipo</strong><span style="font-size:9px;margin-top:6px">Crea un perfil de barbero</span></button>`}</div>`;
  } catch (err) { guardAccess('Equipo', err.message); }
}
function guardAccess(title, message) {
  $('#view').innerHTML = `${pageHeading(title,'Administra la operación desde tu espacio autorizado.')}<div class="panel"><div class="empty-state"><div class="empty-icon">${ico('shield')}</div><strong>Acceso restringido</strong><p>${esc(message)}</p><button class="button button-light" data-action="navigate" data-route="dashboard">Volver al resumen</button></div></div>`;
}

async function renderMyBookings() {
  if (!state.user || state.user.platform_role !== 'customer') { $('#view').innerHTML = `${pageHeading('Mis citas','Inicia sesión como cliente para consultar tus próximas reservas.')}<div class="panel"><div class="empty-state"><div class="empty-icon">${ico('ticket')}</div><strong>Tu agenda personal</strong><p>Usa una cuenta de cliente o reserva como invitado desde el escaparate.</p><button class="button button-primary" data-action="open-login">Iniciar sesión</button></div></div>`; return; }
  try {
    const response = await api('/api/my-appointments');
    $('#view').innerHTML = `${pageHeading('Mis citas','Tus reservas en un solo lugar. Puedes cancelar una cita hasta dos horas antes de su inicio.', `<button class="button button-primary" data-action="navigate" data-route="discover">${ico('plus')} Reservar otra cita</button>`)}<section class="panel"><div class="panel-header"><div><h2>Tu agenda</h2><p>Reservas vinculadas a ${esc(state.user.email)}</p></div><span class="pill">${response.total} citas</span></div><div class="panel-body">${response.items.length ? response.items.map((a,i)=>`<div class="platform-tenant-row"><span class="tenant-dot">${ico('calendar')}</span><div class="platform-tenant-meta"><strong>${esc(a.service_name)} · ${esc(a.tenant_name)}</strong><small>${esc(dateTime(a.starts_at,{weekday:'long',day:'2-digit',month:'long',hour:'2-digit',minute:'2-digit',hour12:false}))} · ${esc(a.barber_name)} · ${money(a.service_price_mxn)}</small><small>Código ${esc(a.public_code)}</small></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:7px">${statusPill(a.status)}${['pending','confirmed'].includes(a.status)?`<button class="button button-small button-ghost" data-action="customer-cancel" data-id="${a.id}">Cancelar</button>`:''}${a.status==='completed'&&!a.has_reviewed?`<button class="button button-small button-light" data-action="new-review" data-id="${a.id}" data-service="${esc(a.service_name)}">Dejar reseña</button>`:''}</div></div>`).join('') : `<div class="empty-state"><div class="empty-icon">${ico('ticket')}</div><strong>Aún no tienes citas</strong><p>Explora una barbería y reserva tu siguiente corte.</p><button class="button button-primary" data-action="navigate" data-route="discover">Explorar barberías</button></div>`}</div></section>`;
  } catch (err) { showError(err); $('#view').innerHTML = `${pageHeading('Mis citas','Tus reservas en un solo lugar.')}<div class="panel"><div class="empty-state"><strong>${esc(err.message)}</strong><button class="button button-light" data-action="retry-route">Reintentar</button></div></div>`; }
}

async function renderPlatform() {
  if (!state.user || state.user.platform_role !== 'platform_admin') return guardAccess('Consola global','Solo administración general puede acceder a las métricas de toda la plataforma.');
  try {
    const summary = await api('/api/platform/summary'); state.platform = summary;
    $('#view').innerHTML = `<section class="platform-hero"><div><div class="eyebrow" style="color:#d9a27d">ADMINISTRACIÓN GLOBAL</div><h1>El pulso de BarberHub.</h1><p>Control de tenants, usuarios y reservas activas en toda la plataforma.</p></div><button class="button button-copper" data-action="create-tenant">${ico('plus')} Registrar barbería</button></section>
      <div class="platform-stats"><div class="platform-stat"><span>Barberías registradas</span><strong>${summary.stats.tenants}</strong></div><div class="platform-stat"><span>Reservas activas</span><strong>${summary.stats.active_appointments}</strong></div><div class="platform-stat"><span>Usuarios activos</span><strong>${summary.stats.users}</strong></div></div>
      <section class="panel"><div class="panel-header"><div><h2>Barberías de la plataforma</h2><p>Estado de cada negocio registrado.</p></div><span class="pill">${summary.tenants.length} espacios</span></div><div class="panel-body">${summary.tenants.map(t=>`<div class="platform-tenant-row"><span class="tenant-dot">${esc(initials(t.name))}</span><div class="platform-tenant-meta"><strong>${esc(t.name)}</strong><small>${esc(t.city)} · <code>/${esc(t.slug)}</code></small></div><span class="tenant-state">${t.active?'● Activa':'○ Suspendida'}</span><button class="button button-light button-small" data-action="book" data-slug="${esc(t.slug)}">Vista pública</button></div>`).join('')}</div></section>`;
  } catch (err) { $('#view').innerHTML = `${pageHeading('Consola global','Administración de la plataforma')}<div class="panel"><div class="empty-state"><strong>${esc(err.message)}</strong></div></div>`; }
}

async function renderRoute() {
  updateNavUI();
  if (state.route === 'discover') renderDiscover();
  else if (state.route === 'storefront') await renderStorefront();
  else if (state.route === 'dashboard') await renderDashboard();
  else if (state.route === 'agenda') await renderAgenda();
  else if (state.route === 'services') await renderServices();
  else if (state.route === 'team') await renderTeam();
  else if (state.route === 'my-bookings') await renderMyBookings();
  else if (state.route === 'platform') await renderPlatform();
  else { state.route = 'discover'; updateNavUI(); renderDiscover(); }
}
async function navigate(route) {
  if (route === 'dashboard' || route === 'agenda' || route === 'services' || route === 'team') {
    if (!state.user) { state.afterLoginRoute = route; openLogin(); return; }
    if (state.user.platform_role === 'customer') { route = 'my-bookings'; }
  }
  if (route === 'platform' && !state.user) { state.afterLoginRoute='platform'; openLogin(); return; }
  if (route === 'my-bookings' && !state.user) { state.afterLoginRoute='my-bookings'; openLogin(); return; }
  state.route = route; $('#sidebar').classList.remove('open'); await renderRoute(); window.scrollTo({top:0,behavior:'smooth'});
}

// ---------- Booking flow ----------
function nextBookableDate() {
  const d = new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+1);
  while (d.getDay() === 1) d.setDate(d.getDate()+1); // Monday closed in demo schedules.
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
async function openBooking(slug) {
  try {
    const detail = await getTenantDetails(slug);
    if (!detail.branches.length || !detail.services.length || !detail.barbers.length) throw new Error('Esta barbería aún no tiene servicios o personal disponible.');
    state.booking = {
      tenant: detail, step:1, serviceId:null, barberId:null, date:nextBookableDate(), slots:[], selectedSlot:null,
      customerName:state.user?.platform_role==='customer'?state.user.name:'',
      customerEmail:state.user?.platform_role==='customer'?state.user.email:'', customerPhone:'', notes:'',
      loadingSlots:false, result:null, error:'', idempotencyKey: (crypto.randomUUID ? crypto.randomUUID() : `bh-${Date.now()}-${Math.random().toString(16).slice(2)}`),
    };
    renderBookingModal();
  } catch (err) { showError(err, 'No pudimos abrir la reserva'); }
}
function renderBookingModal() {
  const b = state.booking; if (!b) return;
  const t = b.tenant;
  if (b.result) {
    const a = b.result;
    showModal(`<div class="modal-header"><div><div class="eyebrow">BARBERHUB / RESERVA</div><h2>Listo. Ya tienes tu lugar.</h2><p>Guarda tu código de reserva para cualquier consulta.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><div class="confirmation-panel"><div class="confirmation-mark">${ico('check')}</div><h3>${a.status==='confirmed'?'¡Tu cita está confirmada!':'Tu solicitud está enviada'}</h3><p>${a.status==='confirmed'?'La barbería ya tiene tu horario registrado.':'La barbería debe confirmar esta solicitud. El horario queda retenido mientras está pendiente.'}</p><div class="confirmation-code">${esc(a.public_code)} <button class="text-link" data-action="copy-code" data-code="${esc(a.public_code)}">Copiar</button></div><div class="confirmation-details"><p><span>Barbería</span><strong>${esc(t.name)}</strong></p><p><span>Servicio</span><strong>${esc(a.service_name)}</strong></p><p><span>Barbero</span><strong>${esc(a.barber_name)}</strong></p><p><span>Fecha y hora</span><strong>${esc(dateTime(a.starts_at,{weekday:'short',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:false}))}</strong></p><p><span>Total</span><strong>${money(a.service_price_mxn)}</strong></p></div><div style="display:flex;justify-content:center;gap:8px;margin-top:18px;flex-wrap:wrap"><button class="button button-light" data-action="close-modal">Volver al sitio</button>${state.user?.platform_role==='customer'?`<button class="button button-primary" data-action="close-and-mybookings">Ver mis citas ${ico('arrow')}</button>`:''}</div></div></div>`, 'modal-wide');
    return;
  }
  const steps = [['Servicio',1],['Barbero',2],['Horario',3],['Tus datos',4]];
  const stepper = `<div class="booking-steps">${steps.map(([label,n],i)=>`${i?'<span class="booking-step-line"></span>':''}<div class="booking-step ${b.step===n?'active':b.step>n?'done':''}"><span class="booking-step-number">${b.step>n?'✓':n}</span><span>${label}</span></div>`).join('')}</div>`;
  let body = '';
  if (b.step===1) {
    body = `<div class="tiny-label" style="margin-bottom:11px">ELIGE EL SERVICIO QUE BUSCAS</div><div class="selection-grid">${t.services.map((s)=>`<button class="selection-card ${b.serviceId===s.id?'selected':''}" data-action="booking-service" data-id="${s.id}"><span class="selection-mark">${ico(s.category==='Barba'?'user':s.category==='Combo'?'spark':'scissors')}</span><span class="selection-copy"><strong>${esc(s.name)}</strong><small>${esc(s.description)}</small><span class="selection-price">${money(s.price_mxn)} · ${s.duration_minutes} min</span></span><span class="selection-check">✓</span></button>`).join('')}</div>`;
  } else if (b.step===2) {
    const service = t.services.find(s=>s.id===b.serviceId);
    const barbers = t.barbers.filter(x=>x.service_ids.includes(b.serviceId));
    body = `<div class="booking-summary"><div><strong>${esc(service?.name||'Servicio')}</strong><small>${service?.duration_minutes||0} min · ${esc(t.name)}</small></div><div class="booking-summary-price">${money(service?.price_mxn||0)}</div></div><div class="tiny-label" style="margin-bottom:11px">¿QUIÉN TE VA A ATENDER?</div><div class="selection-grid">${barbers.map((barber)=>`<button class="selection-card ${b.barberId===barber.id?'selected':''}" data-action="booking-barber" data-id="${barber.id}"><span class="barber-select-avatar">${esc(barber.initials)}</span><span class="selection-copy"><strong>${esc(barber.name)}</strong><small>${esc(barber.title)} · ${barber.experience_years} años</small><small>${esc(barber.specialties.join(' · '))}</small></span><span class="selection-check">✓</span></button>`).join('')}${!barbers.length?`<p class="form-error">No hay profesionales asignados a este servicio.</p>`:''}</div>`;
  } else if (b.step===3) {
    body = `<div class="booking-summary"><div><strong>${esc(t.services.find(s=>s.id===b.serviceId)?.name||'Servicio')} · ${esc(t.barbers.find(x=>x.id===b.barberId)?.name||'Barbero')}</strong><small>${esc(t.name)} · ${esc(t.branches[0].address)}</small></div><div class="booking-summary-price">${money(t.services.find(s=>s.id===b.serviceId)?.price_mxn||0)}</div></div><div class="date-time-layout"><div class="calendar-box"><div class="field"><label for="booking-date">Selecciona una fecha</label><input id="booking-date" type="date" min="${todayIso()}" value="${esc(b.date)}"></div><p class="date-hint">Los horarios se consultan directamente con la agenda de la barbería. Las horas ocupadas no aparecerán disponibles.</p></div><div class="slots-panel"><h3>Horarios disponibles</h3>${b.loadingSlots?`<div class="slots-empty"><span class="loader" style="display:block;margin:0 auto 10px"></span>Consultando agenda…</div>`:b.slots.length?`<div class="slots-grid">${b.slots.map(slot=>`<button class="slot-button ${b.selectedSlot===slot.starts_at?'selected':''}" data-action="booking-slot" data-start-at="${esc(slot.starts_at)}">${esc(slot.label)}</button>`).join('')}</div>`:`<div class="slots-empty">${b.error?esc(b.error):'No hay horarios para esta fecha. Prueba otro día.'}</div>`}</div></div>`;
  } else if (b.step===4) {
    const service = t.services.find(s=>s.id===b.serviceId); const barber = t.barbers.find(x=>x.id===b.barberId);
    body = `<div class="booking-summary"><div><strong>${esc(service?.name)} · ${esc(barber?.name)}</strong><small>${esc(dateTime(b.selectedSlot,{weekday:'long',day:'2-digit',month:'long',hour:'2-digit',minute:'2-digit',hour12:false}))}</small></div><div class="booking-summary-price">${money(service?.price_mxn||0)}</div></div><form id="booking-form" data-form="booking"><div class="field-row"><div class="field"><label for="customer-name">Nombre completo</label><input id="customer-name" name="customer_name" required minlength="2" maxlength="140" autocomplete="name" value="${esc(b.customerName)}" placeholder="¿Cómo te llamas?"></div><div class="field"><label for="customer-phone">Teléfono</label><input id="customer-phone" name="customer_phone" maxlength="40" autocomplete="tel" value="${esc(b.customerPhone)}" placeholder="+52 771 000 0000"></div></div><div class="field" style="margin-top:13px"><label for="customer-email">Correo electrónico</label><input id="customer-email" name="customer_email" type="email" required maxlength="255" autocomplete="email" value="${esc(b.customerEmail)}" placeholder="tu@correo.com"><small>Usaremos este correo para identificar la reserva y enviar las confirmaciones cuando el correo esté configurado.</small></div><div class="field" style="margin-top:13px"><label for="booking-notes">Notas para tu barbero <span class="muted" style="font-weight:400">(opcional)</span></label><textarea id="booking-notes" name="notes" maxlength="500" placeholder="Algún detalle que debamos saber…">${esc(b.notes)}</textarea></div><p class="form-error" id="booking-error">${esc(b.error)}</p><div class="notice-box" style="margin-top:12px">${ico('shield')} <span>Antes de confirmar, el servidor vuelve a validar el horario. Si alguien lo reservó primero, podrás elegir otra hora sin perder tus datos.</span></div></form>`;
  }
  const header = `<div class="modal-header"><div><div class="eyebrow">RESERVA EN ${esc(t.name.toUpperCase())}</div><h2>${['','Elige tu servicio','Elige a tu barbero','Encuentra tu horario','Confirma tus datos'][b.step]}</h2><p>Paso ${b.step} de 4 · Reserva segura, sin llamadas.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div>`;
  const actions = `<div class="modal-actions">${b.step===1?`<button class="button button-ghost" data-action="close-modal">Cancelar</button>`:`<button class="button button-light" data-action="booking-back">← Atrás</button>`}<div class="right-actions">${b.step<4?`<button class="button button-primary" data-action="booking-next" ${!canAdvanceBooking(b)?'disabled':''}>Continuar ${ico('arrow')}</button>`:`<button class="button button-primary" data-action="booking-submit" form="booking-form">Confirmar reserva ${ico('check')}</button>`}</div></div>`;
  showModal(`${header}<div class="modal-content">${stepper}${body}${actions}</div>`, 'modal-wide');
  if (b.step===3 && !b.loadingSlots && b.slots.length===0 && !b.error) loadBookingSlots();
}
function canAdvanceBooking(b) {
  if (b.step===1) return !!b.serviceId;
  if (b.step===2) return !!b.barberId;
  if (b.step===3) return !!b.selectedSlot;
  return true;
}
async function loadBookingSlots() {
  const b = state.booking; if (!b || b.step !== 3 || b.loadingSlots) return;
  const tenant = b.tenant; b.loadingSlots = true; b.error = ''; renderBookingModal();
  try {
    const url = `/api/tenants/${tenant.id}/availability?branch_id=${tenant.branches[0].id}&service_id=${b.serviceId}&barber_id=${b.barberId}&day=${encodeURIComponent(b.date)}`;
    const response = await api(url); b.slots = response.slots || []; b.error = response.message || '';
    if (b.selectedSlot && !b.slots.some(s=>s.starts_at===b.selectedSlot)) b.selectedSlot = null;
  } catch (err) { b.slots = []; b.error = err.message; }
  b.loadingSlots = false; if (state.booking === b && b.step===3) renderBookingModal();
}
async function submitBooking(form) {
  const b = state.booking; if (!b) return;
  if (!form.reportValidity()) return;
  const fd = new FormData(form); b.customerName = fd.get('customer_name'); b.customerEmail = fd.get('customer_email'); b.customerPhone = fd.get('customer_phone'); b.notes = fd.get('notes'); b.error = '';
  const button = $('[data-action="booking-submit"]', form) || $('#modal-root [data-action="booking-submit"]');
  if (button) setBusy(button,true,'Confirmando…');
  try {
    const response = await api('/api/appointments', {method:'POST',body:JSON.stringify({
      tenant_slug:b.tenant.slug, branch_id:b.tenant.branches[0].id, service_id:b.serviceId, barber_id:b.barberId,
      starts_at:b.selectedSlot, customer_name:b.customerName, customer_email:b.customerEmail,
      customer_phone:b.customerPhone, notes:b.notes, idempotency_key:b.idempotencyKey,
    })});
    b.result = response.appointment; renderBookingModal();
    // Keep marketplace listing fresh; public count/price data will be re-read on next page render.
    showToast(response.appointment.status==='confirmed'?'Cita confirmada':'Solicitud registrada',`Código ${response.appointment.public_code}`);
  } catch (err) {
    if (button) setBusy(button,false);
    b.error = err.message;
    if (err.status === 409) { b.slots = []; b.selectedSlot = null; b.step = 3; await loadBookingSlots(); showToast('El horario cambió',err.message,'error'); }
    else { renderBookingModal(); showToast('No se pudo reservar',err.message,'error'); }
  }
}

// ---------- Login/account modals ----------
function openLogin() {
  showModal(`<div class="modal-header"><div><div class="eyebrow">BARBERHUB / ACCESO</div><h2>Entra a tu espacio.</h2><p>Gestiona tu agenda o retoma tus reservas.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><div class="modal-logo-row"><div class="modal-logo-mark">b.</div><div><strong style="font:800 14px Manrope,sans-serif">Una buena experiencia empieza aquí.</strong><div style="font-size:9px;color:#92968c;margin-top:4px">Usa una cuenta demo o tus credenciales.</div></div></div><form id="login-form" data-form="login"><div class="field"><label for="login-email">Correo electrónico</label><input id="login-email" name="email" type="email" required autocomplete="username" value="dueno@norte26.mx" placeholder="nombre@barberia.mx"></div><div class="field" style="margin-top:13px"><label for="login-password">Contraseña</label><input id="login-password" name="password" type="password" required autocomplete="current-password" value="Demo123!" placeholder="Tu contraseña"></div><p class="form-error" id="login-error"></p><button class="button button-primary" style="width:100%;margin-top:17px" type="submit">Iniciar sesión ${ico('arrow')}</button></form><div class="modal-divider">PRUEBA CON UNA CUENTA DEMO</div><div class="demo-login-grid"><button class="demo-login" data-action="fill-demo" data-email="dueno@norte26.mx"><span class="demo-role-icon">${ico('grid')}</span><span><strong>Dueño de barbería</strong><small>Panel, citas y catálogo</small></span></button><button class="demo-login" data-action="fill-demo" data-email="barbero@norte26.mx"><span class="demo-role-icon">${ico('scissors')}</span><span><strong>Barbero</strong><small>Agenda asignada</small></span></button><button class="demo-login" data-action="fill-demo" data-email="cliente@barberhub.mx"><span class="demo-role-icon">${ico('ticket')}</span><span><strong>Cliente</strong><small>Reservas personales</small></span></button><button class="demo-login" data-action="fill-demo" data-email="admin@barberhub.mx"><span class="demo-role-icon">${ico('layers')}</span><span><strong>Admin. general</strong><small>Consola de la plataforma</small></span></button></div><p style="font-size:9px;color:#999c93;line-height:1.6;margin:13px 0 0">Contraseña de demostración para todas las cuentas: <strong>Demo123!</strong>. Cambia estas credenciales antes de cualquier despliegue público.</p></div>`, 'modal-small');
}
function openAccountModal() {
  if (!state.user) return openLogin();
  const memberships = state.user.memberships || [];
  showModal(`<div class="modal-header"><div><div class="eyebrow">BARBERHUB / CUENTA</div><h2>Tu cuenta.</h2><p>Sesión activa y espacios disponibles.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><div class="booking-summary"><div style="display:flex;align-items:center;gap:11px"><span class="user-avatar" style="width:41px;height:41px">${esc(initials(state.user.name))}</span><div><strong>${esc(state.user.name)}</strong><small>${esc(state.user.email)}</small></div></div><span class="pill pill-success">Sesión activa</span></div><div class="tiny-label" style="margin:18px 0 10px">${state.user.platform_role==='platform_admin'?'ADMINISTRACIÓN GLOBAL':'ESPACIOS DE TRABAJO'}</div>${state.user.platform_role==='platform_admin'?`<button class="selection-card" style="width:100%;margin-bottom:8px" data-action="select-platform"><span class="selection-mark">${ico('layers')}</span><span class="selection-copy"><strong>Consola global</strong><small>Administración de barberías y usuarios</small></span>${ico('arrow')}</button>`:memberships.map(m=>`<button class="selection-card ${m.tenant_id===state.currentTenantId?'selected':''}" style="width:100%;margin-bottom:8px" data-action="select-tenant" data-id="${m.tenant_id}"><span class="selection-mark">${ico('grid')}</span><span class="selection-copy"><strong>${esc(m.tenant_name)}</strong><small>${esc(roleName(m.role))}${m.barber_name?` · ${esc(m.barber_name)}`:''}</small></span><span class="selection-check">✓</span></button>`).join('')}<div class="divider" style="margin:17px 0"></div><button class="button button-light" style="width:100%" data-action="logout">${ico('logout')} Cerrar sesión</button></div>`, 'modal-small');
}
async function submitLogin(form) {
  const fd = new FormData(form); const email = String(fd.get('email')||'').toLowerCase().trim(); const password = String(fd.get('password')||'');
  const button = $('button[type="submit"]',form); const errorBox = $('#login-error'); if (errorBox) errorBox.textContent = '';
  if (button) setBusy(button,true,'Entrando…');
  try {
    const response = await api('/api/auth/login',{method:'POST',body:JSON.stringify({email,password})});
    state.user = response.user; state.csrf = response.csrf_token;
    if (state.user.memberships?.length) state.currentTenantId = state.user.memberships[0].tenant_id;
    const route = state.afterLoginRoute || (state.user.platform_role==='platform_admin'?'platform':state.user.platform_role==='customer'?'discover':'dashboard');
    state.afterLoginRoute = null; closeModal(); showToast('Bienvenido, '+state.user.name.split(' ')[0],`Acceso como ${roleName(currentRole(),state.user).toLowerCase()}.`);
    await navigate(route);
  } catch (err) { if (button) setBusy(button,false); if (errorBox) errorBox.textContent = err.message; else showError(err,'No pudimos iniciar sesión'); }
}
async function logout() {
  try { await api('/api/auth/logout',{method:'POST',body:JSON.stringify({})}); } catch (err) { /* Local logout still closes this browser session UI. */ }
  state.user=null; state.csrf=null; state.currentTenantId=state.tenants.find(t=>t.slug==='norte-26')?.id||null; closeModal(); state.route='discover'; updateNavUI(); renderDiscover(); showToast('Sesión cerrada','Tu sesión se cerró en este navegador.');
}

function openServiceModal() {
  showModal(`<div class="modal-header"><div><div class="eyebrow">CATÁLOGO / NUEVO SERVICIO</div><h2>Agrega un servicio.</h2><p>Precio, duración y margen de preparación para una agenda precisa.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><form id="service-form" data-form="service"><div class="field"><label for="service-name">Nombre del servicio</label><input id="service-name" name="name" required maxlength="140" placeholder="Ej. Corte clásico"></div><div class="field" style="margin-top:12px"><label for="service-description">Descripción</label><textarea id="service-description" name="description" maxlength="500" placeholder="Qué incluye este servicio…"></textarea></div><div class="field-row" style="margin-top:12px"><div class="field"><label for="service-price">Precio (MXN)</label><input id="service-price" name="price_mxn" type="number" min="0" max="100000" step="1" value="250" required></div><div class="field"><label for="service-duration">Duración (minutos)</label><input id="service-duration" name="duration_minutes" type="number" min="5" max="360" step="5" value="35" required></div></div><div class="field-row" style="margin-top:12px"><div class="field"><label for="service-buffer">Margen posterior (min)</label><input id="service-buffer" name="buffer_minutes" type="number" min="0" max="120" step="5" value="5" required></div><div class="field"><label for="service-category">Categoría</label><select id="service-category" name="category"><option>Corte</option><option>Barba</option><option>Combo</option><option>Tratamiento</option></select></div></div><p class="form-error" id="service-error"></p><div class="modal-actions"><button class="button button-light" type="button" data-action="close-modal">Cancelar</button><div class="right-actions"><button class="button button-primary" type="submit">Guardar servicio ${ico('check')}</button></div></div></form></div>`, 'modal-small');
}
async function submitService(form) {
  if (!form.reportValidity()) return; const fd = new FormData(form); const button = $('button[type="submit"]',form); setBusy(button,true,'Guardando…');
  try {
    await api(`/api/services?tenant_id=${state.currentTenantId}`,{method:'POST',body:JSON.stringify({name:fd.get('name'),description:fd.get('description'),price_mxn:Number(fd.get('price_mxn')),duration_minutes:Number(fd.get('duration_minutes')),buffer_minutes:Number(fd.get('buffer_minutes')),category:fd.get('category'),active:true})});
    closeModal(); showToast('Servicio creado','Ya aparece en el catálogo de tu barbería.'); state.detailsCache={}; await renderServices();
  } catch(err) { setBusy(button,false); $('#service-error').textContent=err.message; }
}
async function toggleService(id, active) {
  try { await api(`/api/services/${id}?tenant_id=${state.currentTenantId}`,{method:'PATCH',body:JSON.stringify({active:!active})}); state.detailsCache={}; showToast(active?'Servicio archivado':'Servicio publicado'); await renderServices(); }
  catch(err){showError(err);}
}
function openBarberModal() {
  const tenant = currentTenant(); const details = state.detailsCache[tenant.slug];
  const services = details?.services || [];
  showModal(`<div class="modal-header"><div><div class="eyebrow">EQUIPO / NUEVO PERFIL</div><h2>Incorpora a un barbero.</h2><p>Configura el perfil público y los servicios que podrá atender.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><form id="barber-form" data-form="barber"><div class="field"><label for="barber-name">Nombre completo</label><input id="barber-name" name="name" required maxlength="140" placeholder="Ej. Daniel Ramírez"></div><div class="field-row" style="margin-top:12px"><div class="field"><label for="barber-title">Puesto</label><input id="barber-title" name="title" maxlength="120" value="Barbero" required></div><div class="field"><label for="barber-experience">Años de experiencia</label><input id="barber-experience" name="experience_years" type="number" min="0" max="60" value="1" required></div></div><div class="field" style="margin-top:12px"><label for="barber-specialties">Especialidades</label><input id="barber-specialties" name="specialties" maxlength="300" value="Corte clásico, Fade" required><small>Separa cada especialidad con coma.</small></div><div class="field" style="margin-top:12px"><label for="barber-bio">Biografía</label><textarea id="barber-bio" name="bio" maxlength="500" placeholder="Cuenta algo de su técnica o experiencia…"></textarea></div><div class="field" style="margin-top:12px"><label for="barber-account-email">Correo de acceso (opcional)</label><input id="barber-account-email" name="account_email" type="email" maxlength="255" autocomplete="off" placeholder="barbero@barberia.mx"><small>Si lo defines, se crea una cuenta con permisos limitados a sus citas asignadas y se genera una contraseña temporal.</small></div><div class="field" style="margin-top:15px"><span class="field-label">Servicios que puede realizar</span><div class="selection-grid">${services.map(s=>`<label class="selection-card" style="cursor:pointer"><input type="checkbox" name="service_ids" value="${s.id}" style="width:15px;height:15px;accent-color:#c9875a;margin:2px 0 0"><span class="selection-copy"><strong>${esc(s.name)}</strong><small>${money(s.price_mxn)} · ${s.duration_minutes} min</small></span></label>`).join('')}</div></div><p class="form-error" id="barber-error"></p><div class="modal-actions"><button class="button button-light" type="button" data-action="close-modal">Cancelar</button><div class="right-actions"><button class="button button-primary" type="submit">Guardar perfil ${ico('check')}</button></div></div></form></div>`, 'modal-small');
}
async function submitBarber(form) {
  if (!form.reportValidity()) return; const fd = new FormData(form); const tenant = currentTenant(); const button = $('button[type="submit"]',form); setBusy(button,true,'Guardando…');
  try {
    const response = await api(`/api/barbers?tenant_id=${state.currentTenantId}&branch_id=${tenant.branch_id}`,{method:'POST',body:JSON.stringify({name:fd.get('name'),title:fd.get('title'),bio:fd.get('bio'),specialties:fd.get('specialties'),experience_years:Number(fd.get('experience_years')),service_ids:fd.getAll('service_ids').map(Number),account_email:String(fd.get('account_email')||'').trim()||null})});
    closeModal(); state.detailsCache={}; showToast('Perfil añadido','El barbero ya forma parte del equipo.'); await renderTeam();
    if(response.account_credentials){const credentials=response.account_credentials;showModal(`<div class="modal-header"><div><div class="eyebrow">EQUIPO / ACCESO CREADO</div><h2>Cuenta del barbero lista.</h2><p>La contraseña temporal se muestra una sola vez. Compártela por un canal seguro.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><div class="booking-summary"><div><strong>${esc(credentials.email)}</strong><small>Rol: barbero · Solo sus citas asignadas</small></div><span class="pill pill-success">Activa</span></div><div class="field"><label>Contraseña temporal</label><input readonly value="${esc(credentials.temporary_password)}" id="new-barber-password" style="font-family:ui-monospace,monospace"></div><div class="notice-box" style="margin-top:13px">${ico('shield')}<span>Recomienda cambiar la contraseña después del primer inicio de sesión. No vuelvas a compartir estas credenciales por canales públicos.</span></div><div class="modal-actions"><button class="button button-light" type="button" data-action="close-modal">Cerrar</button><div class="right-actions"><button class="button button-primary" data-action="copy-credentials" data-email="${esc(credentials.email)}" data-password="${esc(credentials.temporary_password)}">Copiar credenciales ${ico('copy')}</button></div></div></div>`, 'modal-small');}

  } catch(err) { setBusy(button,false); $('#barber-error').textContent=err.message; }
}
async function openWorkingHoursModal() {
  try {
    const tenant = currentTenant();
    const [detail, hours] = await Promise.all([getTenantDetails(tenant.slug), api(`/api/working-hours?tenant_id=${state.currentTenantId}`)]);
    if (!detail.barbers.length) { showToast('Primero añade un barbero','Los horarios se configuran por profesional.','error'); return; }
    state.workingHours = { detail, items: hours.items || [], barberId: detail.barbers[0].id, weekday: 2 };
    renderWorkingHoursModal();
  } catch (err) { showError(err, 'No se pudieron cargar los horarios'); }
}
function renderWorkingHoursModal() {
  const w = state.workingHours; if (!w) return;
  const days = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
  const row = w.items.find(x => x.barber_id === Number(w.barberId) && x.weekday === Number(w.weekday));
  const closed = !row;
  const disabled = closed ? 'disabled' : '';
  showModal(`<div class="modal-header"><div><div class="eyebrow">AGENDA / DISPONIBILIDAD</div><h2>Horarios semanales.</h2><p>La disponibilidad de reservas se recalcula usando estos horarios, descansos y bloqueos.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><form id="working-hours-form" data-form="working-hours"><div class="field-row"><div class="field"><label for="work-barber">Profesional</label><select id="work-barber" name="barber_id">${w.detail.barbers.map(b=>`<option value="${b.id}" ${b.id===Number(w.barberId)?'selected':''}>${esc(b.name)}</option>`).join('')}</select></div><div class="field"><label for="work-weekday">Día de la semana</label><select id="work-weekday" name="weekday">${days.map((day,i)=>`<option value="${i}" ${i===Number(w.weekday)?'selected':''}>${day}</option>`).join('')}</select></div></div><label style="display:flex;align-items:center;gap:9px;margin:17px 0 14px;font-size:10px;font-weight:700;color:#5e6258"><input id="work-closed" type="checkbox" ${closed?'checked':''} style="accent-color:#c9875a;width:15px;height:15px"> Día de descanso (sin reservas)</label><div class="field-row"><div class="field"><label for="work-start">Apertura</label><input id="work-start" name="start_time" type="time" value="${row?.start_time||'10:00'}" ${disabled} required></div><div class="field"><label for="work-end">Cierre</label><input id="work-end" name="end_time" type="time" value="${row?.end_time||'20:00'}" ${disabled} required></div></div><div class="field-row" style="margin-top:12px"><div class="field"><label for="work-break-start">Inicio de descanso</label><input id="work-break-start" name="break_start_time" type="time" value="${row?.break_start_time||''}" ${disabled}></div><div class="field"><label for="work-break-end">Fin de descanso</label><input id="work-break-end" name="break_end_time" type="time" value="${row?.break_end_time||''}" ${disabled}></div></div><div class="notice-box" style="margin-top:14px">${ico('clock')}<span>Los horarios son locales de la sucursal. El cierre incluye el margen posterior del servicio; los nuevos cambios no alteran la duración histórica de citas ya creadas.</span></div><p class="form-error" id="working-hours-error"></p><div class="modal-actions"><button class="button button-light" type="button" data-action="close-modal">Cerrar</button><div class="right-actions"><button class="button button-primary" type="submit">Guardar horario ${ico('check')}</button></div></div></form></div>`, 'modal-small');
  const checkbox = $('#work-closed');
  if (checkbox) checkbox.addEventListener('change', () => { ['work-start','work-end','work-break-start','work-break-end'].forEach(id=>{const input=$('#'+id);input.disabled=checkbox.checked;input.required=!checkbox.checked && (id==='work-start'||id==='work-end');}); });
}
async function submitWorkingHours(form) {
  const w = state.workingHours; if (!w) return;
  const closed = $('#work-closed').checked; const fd = new FormData(form); const button = $('button[type="submit"]',form); setBusy(button,true,'Guardando…');
  const body = { branch_id:w.detail.branches[0].id, barber_id:Number(w.barberId), weekday:Number(w.weekday), start_time:closed?null:fd.get('start_time'), end_time:closed?null:fd.get('end_time'), break_start_time:closed?null:(fd.get('break_start_time')||null), break_end_time:closed?null:(fd.get('break_end_time')||null) };
  try {
    await api(`/api/working-hours?tenant_id=${state.currentTenantId}`,{method:'PUT',body:JSON.stringify(body)});
    const hours = await api(`/api/working-hours?tenant_id=${state.currentTenantId}`); w.items = hours.items || [];
    showToast('Horario actualizado',closed?'El día quedó marcado como descanso.':'La disponibilidad usa el nuevo horario.'); renderWorkingHoursModal();
  } catch(err) { setBusy(button,false); $('#working-hours-error').textContent=err.message; }
}

function openBlockModal() {
  const tenant= currentTenant();
  getTenantDetails(tenant.slug).then(detail=>{
    const minDate=todayIso(); const start = new Date(); start.setDate(start.getDate()+1); start.setHours(12,0,0,0); const end = new Date(start); end.setHours(13,0,0,0);
    const localValue = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
    showModal(`<div class="modal-header"><div><div class="eyebrow">AGENDA / BLOQUEO</div><h2>Bloquear un horario.</h2><p>El intervalo dejará de mostrarse como disponible para nuevas reservas.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><form id="block-form" data-form="block"><div class="field"><label for="block-reason">Motivo</label><input id="block-reason" name="reason" required maxlength="240" value="Pausa / horario no disponible"></div><div class="field" style="margin-top:12px"><label for="block-barber">A quién afecta</label><select id="block-barber" name="barber_id"><option value="">Todo el equipo de la sucursal</option>${detail.barbers.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select></div><div class="field-row" style="margin-top:12px"><div class="field"><label for="block-start">Inicio</label><input id="block-start" name="starts_at" type="datetime-local" min="${minDate}T00:00" value="${localValue(start)}" required></div><div class="field"><label for="block-end">Fin</label><input id="block-end" name="ends_at" type="datetime-local" min="${minDate}T00:00" value="${localValue(end)}" required></div></div><p class="form-error" id="block-error"></p><div class="modal-actions"><button class="button button-light" type="button" data-action="close-modal">Cancelar</button><div class="right-actions"><button class="button button-primary" type="submit">Crear bloqueo ${ico('check')}</button></div></div></form></div>`, 'modal-small');
  }).catch(err=>showError(err));
}
async function submitBlock(form) {
  if (!form.reportValidity()) return; const fd=new FormData(form); const tenant=currentTenant(); const toIso = v => new Date(v).toISOString(); const button=$('button[type="submit"]',form); setBusy(button,true,'Guardando…');
  try {
    await api('/api/blocks',{method:'POST',body:JSON.stringify({branch_id:tenant.branch_id,barber_id:fd.get('barber_id')?Number(fd.get('barber_id')):null,starts_at:toIso(fd.get('starts_at')),ends_at:toIso(fd.get('ends_at')),reason:fd.get('reason')})});
    closeModal(); showToast('Bloqueo creado','La disponibilidad se actualizará con el nuevo horario.'); await renderAgenda();
  } catch(err) { setBusy(button,false); $('#block-error').textContent=err.message; }
}
function openReviewModal(appointmentId, serviceName='tu servicio') {
  state.reviewDraft = { appointmentId:Number(appointmentId), rating:5, serviceName };
  renderReviewModal();
}
function renderReviewModal() {
  const r=state.reviewDraft;if(!r)return;
  showModal(`<div class="modal-header"><div><div class="eyebrow">TU EXPERIENCIA / RESEÑA</div><h2>¿Cómo estuvo tu cita?</h2><p>Tu opinión ayuda a otras personas a elegir y al equipo a mejorar.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><div class="booking-summary"><div><strong>${esc(r.serviceName)}</strong><small>Reseña vinculada a una cita completada</small></div><span class="pill pill-success">Cita verificada</span></div><form id="review-form" data-form="review"><div class="rating-picker" role="radiogroup" aria-label="Calificación">${[1,2,3,4,5].map(n=>`<button type="button" class="rating-star ${n<=r.rating?'selected':''}" data-action="review-rating" data-rating="${n}" aria-label="${n} estrellas" aria-pressed="${n===r.rating}">★</button>`).join('')}</div><p class="rating-hint">${({1:'Necesita mejorar',2:'Podría ser mejor',3:'Estuvo bien',4:'Muy buena experiencia',5:'Excelente experiencia'})[r.rating]}</p><div class="field" style="margin-top:13px"><label for="review-comment">Cuéntanos cómo te fue</label><textarea id="review-comment" name="comment" minlength="4" maxlength="1000" required placeholder="Atención, puntualidad, acabado…"></textarea></div><p id="review-error" class="form-error"></p><div class="modal-actions"><button class="button button-light" type="button" data-action="close-modal">Cancelar</button><div class="right-actions"><button class="button button-primary" type="submit">Publicar reseña ${ico('check')}</button></div></div></form></div>`, 'modal-small');
}
async function submitReview(form) {
  if(!form.reportValidity())return;const r=state.reviewDraft;if(!r)return;const fd=new FormData(form);const button=$('button[type="submit"]',form);setBusy(button,true,'Publicando…');
  try { await api(`/api/appointments/${r.appointmentId}/review`,{method:'POST',body:JSON.stringify({rating:r.rating,comment:fd.get('comment')})});closeModal();state.detailsCache={};showToast('Reseña publicada','Gracias por compartir tu experiencia.');await renderMyBookings(); }
  catch(err){setBusy(button,false);$('#review-error').textContent=err.message;}
}
function openGalleryUploadModal() {
  showModal(`<div class="modal-header"><div><div class="eyebrow">ESCAPARATE / GALERÍA</div><h2>Sube un trabajo.</h2><p>Fotografías reales de cortes y acabados. JPG, PNG o WebP, máximo 5 MB.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><form id="gallery-form" data-form="gallery" enctype="multipart/form-data"><div class="field"><label for="gallery-title">Título del trabajo</label><input id="gallery-title" name="title" required minlength="2" maxlength="140" placeholder="Ej. Mid fade con textura"></div><div class="field" style="margin-top:12px"><label for="gallery-alt">Descripción de imagen</label><input id="gallery-alt" name="alt_text" maxlength="240" placeholder="Corte degradado, vista lateral"></div><div class="field" style="margin-top:12px"><label for="gallery-file">Archivo de imagen</label><input id="gallery-file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required style="height:auto;padding:11px"><small>La imagen se guarda en el servidor y solo aparecerá en el escaparate de esta barbería.</small></div><p id="gallery-error" class="form-error"></p><div class="modal-actions"><button class="button button-light" type="button" data-action="close-modal">Cancelar</button><div class="right-actions"><button class="button button-primary" type="submit">Subir a galería ${ico('arrowUpRight')}</button></div></div></form></div>`, 'modal-small');
}
async function submitGallery(form) {
  if(!form.reportValidity())return;const file=$('#gallery-file').files[0];if(!file)return;if(file.size>5*1024*1024){$('#gallery-error').textContent='La imagen supera el límite de 5 MB.';return;}
  const fd=new FormData(form);const button=$('button[type="submit"]',form);setBusy(button,true,'Subiendo…');
  try { await api(`/api/gallery?tenant_id=${state.currentTenantId}`,{method:'POST',body:fd});closeModal();state.detailsCache={};showToast('Trabajo publicado','La fotografía ya aparece en tu escaparate.');await renderStorefront(); }
  catch(err){setBusy(button,false);$('#gallery-error').textContent=err.message;}
}

function openTenantModal() {
  showModal(`<div class="modal-header"><div><div class="eyebrow">PLATAFORMA / NUEVO TENANT</div><h2>Registra una barbería.</h2><p>Crea su espacio independiente y su primera sucursal.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><form id="tenant-form" data-form="tenant"><div class="field"><label for="tenant-name">Nombre comercial</label><input id="tenant-name" name="name" required maxlength="120" placeholder="Ej. Distrito Barber Studio"></div><div class="field-row" style="margin-top:12px"><div class="field"><label for="tenant-slug">URL corta</label><input id="tenant-slug" name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxlength="90" placeholder="distrito-barber"><small>Minúsculas, números y guiones.</small></div><div class="field"><label for="tenant-city">Ciudad</label><input id="tenant-city" name="city" required maxlength="100" placeholder="Pachuca de Soto"></div></div><div class="field" style="margin-top:12px"><label for="tenant-address">Dirección de la primera sucursal</label><input id="tenant-address" name="address" required maxlength="240" placeholder="Calle, número, colonia"></div><div class="field-row" style="margin-top:12px"><div class="field"><label for="tenant-owner-name">Nombre del propietario</label><input id="tenant-owner-name" name="owner_name" required minlength="2" maxlength="140" placeholder="Nombre completo"></div><div class="field"><label for="tenant-owner-email">Correo del propietario</label><input id="tenant-owner-email" name="owner_email" type="email" required maxlength="255" placeholder="dueno@barberia.mx"></div></div><div class="field-row" style="margin-top:12px"><div class="field"><label for="tenant-phone">Teléfono</label><input id="tenant-phone" name="phone" maxlength="40" placeholder="+52 …"></div><div class="field"><label for="tenant-timezone">Zona horaria</label><select id="tenant-timezone" name="timezone"><option value="America/Mexico_City">Centro de México</option><option value="America/Tijuana">Tijuana</option><option value="America/Cancun">Quintana Roo</option></select></div></div><div class="field" style="margin-top:12px"><label for="tenant-tagline">Frase de marca</label><input id="tenant-tagline" name="tagline" maxlength="180" value="Tu estilo, a tu manera."></div><p class="form-error" id="tenant-error"></p><div class="modal-actions"><button class="button button-light" type="button" data-action="close-modal">Cancelar</button><div class="right-actions"><button class="button button-primary" type="submit">Crear barbería ${ico('check')}</button></div></div></form></div>`, 'modal-small');
}
async function submitTenant(form) {
  if (!form.reportValidity()) return;const fd=new FormData(form);const button=$('button[type="submit"]',form);setBusy(button,true,'Creando…');
  try { const created = await api('/api/tenants',{method:'POST',body:JSON.stringify({name:fd.get('name'),slug:fd.get('slug'),city:fd.get('city'),address:fd.get('address'),owner_name:fd.get('owner_name'),owner_email:fd.get('owner_email'),phone:fd.get('phone'),timezone:fd.get('timezone'),tagline:fd.get('tagline'),description:''})});const list=await api('/api/tenants');state.tenants=list.items;state.detailsCache={};state.platform=null;showToast('Barbería registrada','También se creó la cuenta del propietario.');showModal(`<div class="modal-header"><div><div class="eyebrow">ALTA COMPLETADA</div><h2>${esc(created.tenant.name)}</h2><p>Tenant, sucursal y cuenta del propietario creados correctamente.</p></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div><div class="modal-content"><div class="notice-box">${ico('shield')}<span>La contraseña temporal se muestra aquí una sola vez. Compártela por un canal seguro y pide al propietario cambiarla antes de operar.</span></div><div class="confirmation-details" style="max-width:none"><p><span>URL pública</span><strong>/${esc(created.tenant.slug)}</strong></p><p><span>Propietario</span><strong>${esc(created.owner_email)}</strong></p><p><span>Contraseña temporal</span><strong style="font-family:monospace;letter-spacing:.2px">${esc(created.temporary_password||'Definida por administración')}</strong></p></div><div class="modal-actions"><button class="button button-light" data-action="copy-credentials" data-email="${esc(created.owner_email)}" data-password="${esc(created.temporary_password||'')}">Copiar credenciales</button><div class="right-actions"><button class="button button-primary" data-action="close-and-platform">Listo ${ico('check')}</button></div></div></div>`, 'modal-small'); }
  catch(err){setBusy(button,false);$('#tenant-error').textContent=err.message;}
}

// ---------- User interactions ----------
document.addEventListener('click', async (event) => {
  const el = event.target.closest('[data-action]'); if (!el) return;
  const action = el.dataset.action;
  if (action === 'backdrop-close') { if (event.target === el) closeModal(); return; }
  if (action === 'close-modal') { closeModal(); return; }
  if (action === 'dismiss-toast') { el.closest('.toast')?.remove(); return; }
  if (action === 'navigate') { event.preventDefault(); await navigate(el.dataset.route); return; }
  if (action === 'open-login') { openLogin(); return; }
  if (action === 'account') { openAccountModal(); return; }
  if (action === 'logout') { await logout(); return; }
  if (action === 'fill-demo') { const email=$('#login-email');const pass=$('#login-password');if(email)email.value=el.dataset.email;if(pass)pass.value='Demo123!';const error=$('#login-error');if(error)error.textContent='';return; }
  if (action === 'toggle-sidebar') { $('#sidebar').classList.toggle('open'); return; }
  if (action === 'notifications') { showToast('Todo al día','Las notificaciones reales por correo se activan al configurar SMTP en el servidor.'); return; }
  if (action === 'retry-start') { await loadStartup(); return; }
  if (action === 'retry-route' || action === 'refresh-route') { await renderRoute(); return; }
  if (action === 'book') { await openBooking(el.dataset.slug); return; }
  if (action === 'storefront') { state.storefrontSlug=el.dataset.slug;state.route='storefront';await renderRoute();window.scrollTo({top:0,behavior:'smooth'});return; }
  if (action === 'back-to-discover') { state.route='discover';state.storefrontSlug=null;await renderRoute();return; }
  if (action === 'book-service') { await openBooking(el.dataset.slug);if(state.booking){const b=state.booking;b.serviceId=Number(el.dataset.serviceId);b.step=2;renderBookingModal();}return; }
  if (action === 'copy-address') { try{await navigator.clipboard.writeText(el.dataset.address);showToast('Dirección copiada',el.dataset.address);}catch{showToast('Dirección',el.dataset.address);}return; }
  if (action === 'gallery-upload') { openGalleryUploadModal();return; }
  if (action === 'delete-gallery') { if(!window.confirm('¿Quitar esta imagen del escaparate?'))return;try{await api(`/api/gallery/${el.dataset.id}?tenant_id=${state.currentTenantId}`,{method:'DELETE'});state.detailsCache={};showToast('Imagen retirada','Ya no aparece en la galería pública.');await renderStorefront();}catch(err){showError(err);}return; }
  if (action === 'new-review') { openReviewModal(el.dataset.id,el.dataset.service||'tu servicio');return; }
  if (action === 'review-rating') { if(state.reviewDraft){state.reviewDraft.rating=Number(el.dataset.rating);renderReviewModal();}return; }
  if (action === 'scroll-to-shops') { $('#barbershops-section')?.scrollIntoView({behavior:'smooth',block:'start'}); return; }
  if (action === 'city-filter') { state.cityFilter=el.dataset.city;renderDiscover();return; }
  if (action === 'clear-search') { state.searchText='';state.cityFilter='Todos';$('#global-search').value='';renderDiscover();return; }
  if (action === 'booking-service') { const b=state.booking;if(!b)return;b.serviceId=Number(el.dataset.id);b.barberId=null;b.selectedSlot=null;b.slots=[];renderBookingModal();return; }
  if (action === 'booking-barber') { const b=state.booking;if(!b)return;b.barberId=Number(el.dataset.id);b.selectedSlot=null;b.slots=[];renderBookingModal();return; }
  if (action === 'booking-slot') { const b=state.booking;if(!b)return;b.selectedSlot=el.dataset.startAt;renderBookingModal();return; }
  if (action === 'booking-back') { const b=state.booking;if(!b)return;b.step=Math.max(1,b.step-1);b.error='';renderBookingModal();return; }
  if (action === 'booking-next') { const b=state.booking;if(!b||!canAdvanceBooking(b))return;b.step+=1;b.error='';if(b.step===3){b.slots=[];b.selectedSlot=null;}renderBookingModal();if(b.step===3)await loadBookingSlots();return; }
  if (action === 'booking-submit') { event.preventDefault(); const form=$('#booking-form');if(form)await submitBooking(form);return; }
  if (action === 'copy-code') { try { await navigator.clipboard.writeText(el.dataset.code);showToast('Código copiado',el.dataset.code); } catch { showToast('Código de reserva',el.dataset.code); } return; }
  if (action === 'copy-credentials') { const textValue=`Correo: ${el.dataset.email}\nContraseña temporal: ${el.dataset.password}`;try { await navigator.clipboard.writeText(textValue);showToast('Credenciales copiadas','Compártelas por un canal seguro.'); } catch { showToast('Correo del propietario',el.dataset.email,'error'); }return; }
  if (action === 'close-and-platform') { closeModal(); await renderPlatform(); return; }
  if (action === 'close-and-mybookings') { closeModal();await navigate('my-bookings');return; }
  if (action === 'book-own') { const t=currentTenant();if(t)await openBooking(t.slug);else await navigate('discover');return; }
  if (action === 'agenda-filter') { state.agendaFilter=el.dataset.filter;await renderAgenda();return; }
  if (action === 'change-status') { const status=el.dataset.status;if(status==='cancelled'&&!window.confirm('¿Confirmas la cancelación de esta cita? El horario quedará libre.'))return;setBusy(el,true,'…');try{await api(`/api/appointments/${el.dataset.id}/status`,{method:'PATCH',body:JSON.stringify({status})});showToast('Estado actualizado',`La cita ahora está ${statusName(status).toLowerCase()}.`);state.detailsCache={};await renderRoute();}catch(err){setBusy(el,false);showError(err);}return; }
  if (action === 'customer-cancel') { if(!window.confirm('¿Cancelar esta reserva?'))return;try{await api(`/api/my-appointments/${el.dataset.id}/cancel`,{method:'POST',body:JSON.stringify({})});showToast('Cita cancelada','La reserva ya no ocupa tu agenda.');await renderMyBookings();}catch(err){showError(err);}return; }
  if (action === 'new-service') { if(!state.detailsCache[currentTenant()?.slug]){try{await getTenantDetails(currentTenant().slug)}catch(err){showError(err);return;}}openServiceModal();return; }
  if (action === 'toggle-service') { await toggleService(Number(el.dataset.id),el.dataset.active==='true');return; }
  if (action === 'new-barber') { if(!state.detailsCache[currentTenant()?.slug]){try{await getTenantDetails(currentTenant().slug)}catch(err){showError(err);return;}}openBarberModal();return; }
  if (action === 'new-block') { openBlockModal();return; }
  if (action === 'working-hours') { await openWorkingHoursModal();return; }
  if (action === 'delete-block') { if(!window.confirm('¿Eliminar este bloqueo de agenda?'))return;try{await api(`/api/blocks/${el.dataset.id}`,{method:'DELETE'});showToast('Bloqueo eliminado','El horario vuelve a calcularse según la disponibilidad.');await renderAgenda();}catch(err){showError(err);}return; }
  if (action === 'create-tenant') { openTenantModal();return; }
  if (action === 'platform-tenant-open') { const t=state.tenants.find(x=>x.id===Number(el.dataset.id));if(!t)return;state.currentTenantId=t.id;state.route='dashboard';await renderDashboard();return; }
  if (action === 'select-tenant') { state.currentTenantId=Number(el.dataset.id);const m=state.user.memberships.find(x=>x.tenant_id===state.currentTenantId);state.route=m?.role==='customer'?'my-bookings':'dashboard';closeModal();await renderRoute();return; }
  if (action === 'select-platform') { state.route='platform';closeModal();await renderRoute();return; }
});

document.addEventListener('submit', async (event) => {
  const form = event.target.closest('form[data-form]'); if (!form) return; event.preventDefault();
  if (form.dataset.form === 'login') await submitLogin(form);
  else if (form.dataset.form === 'booking') await submitBooking(form);
  else if (form.dataset.form === 'service') await submitService(form);
  else if (form.dataset.form === 'barber') await submitBarber(form);
  else if (form.dataset.form === 'block') await submitBlock(form);
  else if (form.dataset.form === 'working-hours') await submitWorkingHours(form);
  else if (form.dataset.form === 'review') await submitReview(form);
  else if (form.dataset.form === 'gallery') await submitGallery(form);
  else if (form.dataset.form === 'tenant') await submitTenant(form);
});
document.addEventListener('change', async (event) => {
  if (event.target.id === 'booking-date') { const b=state.booking;if(!b)return;b.date=event.target.value;b.selectedSlot=null;b.slots=[];b.error='';renderBookingModal();await loadBookingSlots(); }
  if (event.target.id === 'work-barber' && state.workingHours) { state.workingHours.barberId=Number(event.target.value);renderWorkingHoursModal(); }
  if (event.target.id === 'work-weekday' && state.workingHours) { state.workingHours.weekday=Number(event.target.value);renderWorkingHoursModal(); }
});
$('#global-search').addEventListener('input', (event) => {
  state.searchText = event.target.value;
  if (state.route === 'discover') renderDiscover();
});
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#global-search').focus(); }
  if (event.key === 'Escape' && $('#modal-root').innerHTML) closeModal();
});

loadStartup();
