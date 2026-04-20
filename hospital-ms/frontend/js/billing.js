/* billing.js */
requireAuth();
setupLogout();
setSidebarUser();

const user = getStoredUser();

// Show admin-only elements
if (user?.role === 'admin') {
  document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('hidden'));
}

// ── Render ────────────────────────────────────────────────────
const renderBills = (bills) => {
  const tbody = document.getElementById('bills-tbody');
  if (bills.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="loading-cell">No bills found.</td></tr>`;
    return;
  }
  tbody.innerHTML = bills.map(b => `
    <tr>
      <td>${b.id}</td>
      <td>${b.patient_first} ${b.patient_last}</td>
      <td>${b.description}</td>
      <td><strong>${fmtMoney(b.amount)}</strong></td>
      <td>${statusBadge(b.status)}</td>
      <td>${fmtDate(b.issued_at)}</td>
      <td>
        <div class="action-group">
          ${user?.role === 'admin' && b.status === 'pending'
            ? `<button class="btn btn-sm btn-success" onclick="payBill(${b.id})">Mark Paid</button>
               <button class="btn btn-sm btn-danger"  onclick="cancelBill(${b.id})">Cancel</button>`
            : ''}
        </div>
      </td>
    </tr>
  `).join('');
};

// ── Load ──────────────────────────────────────────────────────
const loadBills = async () => {
  try {
    const { data } = await API.bills.getAll();
    renderBills(data);
  } catch (err) {
    console.error('Load bills error:', err.message);
  }
};

// ── Actions ───────────────────────────────────────────────────
window.payBill = async (id) => {
  if (!confirm('Mark this bill as paid?')) return;
  try {
    await API.bills.markPaid(id);
    await loadBills();
  } catch (err) { alert('Error: ' + err.message); }
};

window.cancelBill = async (id) => {
  if (!confirm('Cancel this bill?')) return;
  try {
    await API.bills.cancel(id);
    await loadBills();
  } catch (err) { alert('Error: ' + err.message); }
};

// ── Modal ─────────────────────────────────────────────────────
const modal   = document.getElementById('bill-modal');
const formErr = document.getElementById('bill-form-error');

const openModal  = () => modal.classList.remove('hidden');
const closeModal = () => {
  modal.classList.add('hidden');
  document.getElementById('bill-form').reset();
  formErr.classList.add('hidden');
};

document.getElementById('create-bill-btn')?.addEventListener('click', async () => {
  await loadPatientDropdown();
  openModal();
});
document.getElementById('close-bill-modal')?.addEventListener('click', closeModal);
document.getElementById('cancel-bill')?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// ── Patient dropdown ──────────────────────────────────────────
const loadPatientDropdown = async () => {
  const { data } = await API.patients.getAll();
  const sel = document.getElementById('b-patient');
  sel.innerHTML = `<option value="">— Select Patient —</option>` +
    data.map(p => `<option value="${p.id}">${p.first_name} ${p.last_name}</option>`).join('');
};

// ── Form Submit ───────────────────────────────────────────────
document.getElementById('bill-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  formErr.classList.add('hidden');

  const body = {
    patient_id:  parseInt(document.getElementById('b-patient').value),
    description: document.getElementById('b-desc').value.trim(),
    amount:      parseFloat(document.getElementById('b-amount').value),
  };

  if (!body.patient_id) {
    formErr.textContent = 'Please select a patient.';
    formErr.classList.remove('hidden');
    return;
  }

  try {
    await API.bills.create(body);
    closeModal();
    await loadBills();
  } catch (err) {
    formErr.textContent = err.message;
    formErr.classList.remove('hidden');
  }
});

// ── Init ──────────────────────────────────────────────────────
loadBills();
