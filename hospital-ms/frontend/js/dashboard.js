/* dashboard.js */
requireAuth();
setupLogout();
setSidebarUser();

const user = getStoredUser();
if (user) document.getElementById('user-name').textContent = user.name;

const loadDashboard = async () => {
  try {
    const [patients, doctors, appointments, bills] = await Promise.all([
      API.patients.getAll(),
      API.doctors.getAll(),
      API.appointments.getAll(),
      API.bills.getAll(),
    ]);

    document.getElementById('stat-patients').textContent     = patients.data.length;
    document.getElementById('stat-doctors').textContent      = doctors.data.length;
    document.getElementById('stat-appointments').textContent = appointments.data.length;

    const pendingBills = bills.data.filter(b => b.status === 'pending').length;
    document.getElementById('stat-bills').textContent = pendingBills;

    // Recent 5 appointments
    const recent = appointments.data.slice(0, 5);
    const tbody  = document.getElementById('appt-tbody');
    if (recent.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="loading-cell">No appointments yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = recent.map(a => `
      <tr>
        <td>${a.patient_first} ${a.patient_last}</td>
        <td>Dr. ${a.doctor_first} ${a.doctor_last}</td>
        <td>${fmtDate(a.appointment_date)}</td>
        <td>${a.appointment_time?.slice(0,5)}</td>
        <td>${statusBadge(a.status)}</td>
      </tr>
    `).join('');
  } catch (err) {
    console.error('Dashboard load error:', err.message);
  }
};

loadDashboard();
