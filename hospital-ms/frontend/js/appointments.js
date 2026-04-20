/* appointments.js */
requireAuth();
setupLogout();
setSidebarUser();

const user = getStoredUser();

// ── Render table ──────────────────────────────────────────────
const renderAppointments = (list) => {
  const tbody = document.getElementById('appointments-tbody');
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="loading-cell">No appointments found.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(a => {
    const canCancel   = a.status === 'scheduled';
    const canComplete = a.status === 'scheduled' && ['admin', 'doctor'].includes(user?.role);
    return `
      <tr>
        <td>${a.id}</td>
        <td>${a.patient_first} ${a.patient_last}</td>
        <td>Dr. ${a.doctor_first} ${a.doctor_last}</td>
        <td>${a.specialization}</td>
        <td>${fmtDate(a.appointment_date)}</td>
        <td>${a.appointment_time?.slice(0,5)}</td>
        <td>${a.reason || '—'}</td>
        <td>${statusBadge(a.status)}</td>
        <td>
          <div class="action-group">
            ${canCancel   ? `<button class="btn btn-sm btn-danger"  onclick="cancelAppt(${a.id})">Cancel</button>` : ''}
            ${canComplete ? `<button class="btn btn-sm btn-success" onclick="completeAppt(${a.id})">Complete</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
};

// ── Load ──────────────────────────────────────────────────────
const loadAppointments = async (status = '') => {
  try {
    const params = status ? { status } : {};
    const { data } = await API.appointments.getAll(params);
    renderAppointments(data);
  } catch (err) {
    console.error('Load appointments error:', err.message);
  }
};

// ── Filter ────────────────────────────────────────────────────
document.getElementById('filter-status').addEventListener('change', (e) => {
  loadAppointments(e.target.value);
});

// ── Actions ───────────────────────────────────────────────────
window.cancelAppt = async (id) => {
  if (!confirm('Cancel this appointment?')) return;
  try {
    await API.appointments.cancel(id);
    await loadAppointments(document.getElementById('filter-status').value);
  } catch (err) { alert('Error: ' + err.message); }
};

window.completeAppt = async (id) => {
  if (!confirm('Mark this appointment as completed?')) return;
  try {
    await API.appointments.complete(id);
    await loadAppointments(document.getElementById('filter-status').value);
  } catch (err) { alert('Error: ' + err.message); }
};

// ── Modal ─────────────────────────────────────────────────────
const modal   = document.getElementById('appt-modal');
const formErr = document.getElementById('appt-form-error');

const openModal  = () => modal.classList.remove('hidden');
const closeModal = () => {
  modal.classList.add('hidden');
  document.getElementById('appt-form').reset();
  formErr.classList.add('hidden');
};

document.getElementById('book-appt-btn').addEventListener('click', async () => {
  await loadDropdowns();
  openModal();
});
document.getElementById('close-appt-modal').addEventListener('click', closeModal);
document.getElementById('cancel-appt').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// ── Populate dropdowns ────────────────────────────────────────
const loadDropdowns = async () => {
  const [patRes, docRes] = await Promise.all([
    API.patients.getAll(),
    API.doctors.getAll(),
  ]);

  const patSel = document.getElementById('a-patient');
  patSel.innerHTML = `<option value="">— Select Patient —</option>` +
    patRes.data.map(p => `<option value="${p.id}">${p.first_name} ${p.last_name}</option>`).join('');

  const docSel = document.getElementById('a-doctor');
  docSel.innerHTML = `<option value="">— Select Doctor —</option>` +
    docRes.data.map(d => `<option value="${d.id}">Dr. ${d.first_name} ${d.last_name} (${d.specialization})</option>`).join('');
};

// ── Form Submit ───────────────────────────────────────────────
document.getElementById('appt-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  formErr.classList.add('hidden');

  const body = {
    patient_id:       parseInt(document.getElementById('a-patient').value),
    doctor_id:        parseInt(document.getElementById('a-doctor').value),
    appointment_date: document.getElementById('a-date').value,
    appointment_time: document.getElementById('a-time').value,
    reason:           document.getElementById('a-reason').value.trim() || undefined,
    notes:            document.getElementById('a-notes').value.trim()  || undefined,
  };

  if (!body.patient_id || !body.doctor_id) {
    formErr.textContent = 'Please select both a patient and a doctor.';
    formErr.classList.remove('hidden');
    return;
  }

  try {
    await API.appointments.book(body);
    closeModal();
    await loadAppointments(document.getElementById('filter-status').value);
  } catch (err) {
    formErr.textContent = err.message;
    formErr.classList.remove('hidden');
  }
});

// ── Init ──────────────────────────────────────────────────────
loadAppointments();
