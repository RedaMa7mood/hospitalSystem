/* doctors.js */
requireAuth();
setupLogout();
setSidebarUser();

const user = getStoredUser();

// Show admin-only UI elements
if (user?.role === 'admin') {
  document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
}

// ── Render doctor cards ───────────────────────────────────────
const renderDoctors = (doctors) => {
  const grid = document.getElementById('doctors-grid');
  if (doctors.length === 0) {
    grid.innerHTML = `<p class="loading-cell">No doctors found.</p>`;
    return;
  }
  grid.innerHTML = doctors.map(d => `
    <div class="doctor-card">
      <div class="doctor-avatar">🩺</div>
      <div class="doctor-name">Dr. ${d.first_name} ${d.last_name}</div>
      <div class="doctor-spec">${d.specialization}</div>
      <div class="doctor-detail">📧 ${d.email}</div>
      <div class="doctor-detail">📞 ${d.phone || '—'}</div>
      <div class="doctor-detail">🗓 ${d.schedule_days || '—'}</div>
      <div class="doctor-fee">${fmtMoney(d.consultation_fee)} / visit</div>
      <div style="margin-top:10px">
        <span class="badge ${d.is_available ? 'badge-completed' : 'badge-cancelled'}">
          ${d.is_available ? 'Available' : 'Unavailable'}
        </span>
      </div>
    </div>
  `).join('');
};

// ── Load doctors ──────────────────────────────────────────────
const loadDoctors = async () => {
  try {
    const { data } = await API.doctors.getAll();
    renderDoctors(data);
  } catch (err) {
    document.getElementById('doctors-grid').innerHTML =
      `<p class="loading-cell" style="color:var(--danger)">${err.message}</p>`;
  }
};

// ── Modal ─────────────────────────────────────────────────────
const modal   = document.getElementById('doctor-modal');
const formErr = document.getElementById('doctor-form-error');

const openModal  = () => modal.classList.remove('hidden');
const closeModal = () => {
  modal.classList.add('hidden');
  document.getElementById('doctor-form').reset();
  formErr.classList.add('hidden');
};

document.getElementById('add-doctor-btn')?.addEventListener('click', openModal);
document.getElementById('close-doctor-modal')?.addEventListener('click', closeModal);
document.getElementById('cancel-doctor')?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// ── Form Submit ───────────────────────────────────────────────
document.getElementById('doctor-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  formErr.classList.add('hidden');

  const body = {
    first_name:       document.getElementById('d-first').value.trim(),
    last_name:        document.getElementById('d-last').value.trim(),
    email:            document.getElementById('d-email').value.trim(),
    phone:            document.getElementById('d-phone').value.trim() || undefined,
    specialization:   document.getElementById('d-spec').value.trim(),
    consultation_fee: parseFloat(document.getElementById('d-fee').value) || 0,
    schedule_days:    document.getElementById('d-schedule').value.trim() || 'Mon-Fri',
  };

  try {
    await API.doctors.create(body);
    closeModal();
    await loadDoctors();
  } catch (err) {
    formErr.textContent = err.message;
    formErr.classList.remove('hidden');
  }
});

// ── Init ──────────────────────────────────────────────────────
loadDoctors();
