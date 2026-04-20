/* patients.js */
requireAuth();
setupLogout();
setSidebarUser();

const user = getStoredUser();
let allPatients = [];
let editingId   = null;

// ── Render ────────────────────────────────────────────────────
const renderPatients = (list) => {
  const tbody = document.getElementById('patients-tbody');
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="loading-cell">No patients found.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(p => `
    <tr>
      <td><strong>${p.first_name} ${p.last_name}</strong></td>
      <td>${fmtDate(p.date_of_birth)}</td>
      <td style="text-transform:capitalize">${p.gender || '—'}</td>
      <td>${p.phone || '—'}</td>
      <td>${p.blood_type || '—'}</td>
      <td>
        <div class="action-group">
          <button class="btn btn-sm btn-outline" onclick="openEdit(${p.id})">Edit</button>
          ${user?.role === 'admin' ? `<button class="btn btn-sm btn-danger" onclick="deletePatient(${p.id})">Delete</button>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
};

// ── Load ──────────────────────────────────────────────────────
const loadPatients = async (q = '') => {
  try {
    const res = await API.patients.getAll(q);
    allPatients = res.data;
    renderPatients(allPatients);
  } catch (err) {
    console.error(err.message);
  }
};

// ── Search ────────────────────────────────────────────────────
let searchTimer;
document.getElementById('search-input').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadPatients(e.target.value), 350);
});

// ── Modal ─────────────────────────────────────────────────────
const modal    = document.getElementById('patient-modal');
const formErr  = document.getElementById('patient-form-error');

const openModal = () => modal.classList.remove('hidden');
const closeModal = () => {
  modal.classList.add('hidden');
  document.getElementById('patient-form').reset();
  document.getElementById('patient-id').value = '';
  document.getElementById('modal-title').textContent = 'Add Patient';
  formErr.classList.add('hidden');
  editingId = null;
};

document.getElementById('add-patient-btn').addEventListener('click', openModal);
document.getElementById('close-modal').addEventListener('click', closeModal);
document.getElementById('cancel-patient').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// Show add button for admin/doctor
if (['admin', 'doctor'].includes(user?.role)) {
  document.getElementById('add-patient-btn').classList.remove('hidden');
}

// ── Open Edit ─────────────────────────────────────────────────
window.openEdit = async (id) => {
  try {
    const { data: p } = await API.patients.getOne(id);
    editingId = id;
    document.getElementById('patient-id').value = id;
    document.getElementById('modal-title').textContent = 'Edit Patient';
    document.getElementById('p-first').value  = p.first_name || '';
    document.getElementById('p-last').value   = p.last_name  || '';
    document.getElementById('p-dob').value    = p.date_of_birth?.split('T')[0] || '';
    document.getElementById('p-gender').value = p.gender    || '';
    document.getElementById('p-phone').value  = p.phone     || '';
    document.getElementById('p-blood').value  = p.blood_type || '';
    document.getElementById('p-address').value   = p.address   || '';
    document.getElementById('p-emergency').value = p.emergency_contact || '';
    openModal();
  } catch (err) { alert('Failed to load patient: ' + err.message); }
};

// ── Delete ────────────────────────────────────────────────────
window.deletePatient = async (id) => {
  if (!confirm('Delete this patient? This cannot be undone.')) return;
  try {
    await API.patients.delete(id);
    await loadPatients();
  } catch (err) { alert('Delete failed: ' + err.message); }
};

// ── Form Submit ───────────────────────────────────────────────
document.getElementById('patient-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  formErr.classList.add('hidden');

  const body = {
    first_name:        document.getElementById('p-first').value.trim(),
    last_name:         document.getElementById('p-last').value.trim(),
    date_of_birth:     document.getElementById('p-dob').value   || undefined,
    gender:            document.getElementById('p-gender').value || undefined,
    phone:             document.getElementById('p-phone').value  || undefined,
    blood_type:        document.getElementById('p-blood').value  || undefined,
    address:           document.getElementById('p-address').value   || undefined,
    emergency_contact: document.getElementById('p-emergency').value || undefined,
  };

  try {
    const btn = document.getElementById('save-patient-btn');
    btn.disabled = true;
    if (editingId) {
      await API.patients.update(editingId, body);
    } else {
      await API.patients.create(body);
    }
    closeModal();
    await loadPatients();
  } catch (err) {
    formErr.textContent = err.message;
    formErr.classList.remove('hidden');
  } finally {
    document.getElementById('save-patient-btn').disabled = false;
  }
});

// ── Init ──────────────────────────────────────────────────────
loadPatients();
