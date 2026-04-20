const repo = require('./appointment.repository');

const getAllAppointments = async (filters) => repo.findAll(filters);

const getAppointmentById = async (id) => {
  const appt = await repo.findById(id);
  if (!appt) {
    const err = new Error('Appointment not found.');
    err.statusCode = 404;
    throw err;
  }
  return appt;
};

const bookAppointment = async (data) => repo.create(data);

const cancelAppointment = async (id) => {
  const appt = await getAppointmentById(id);
  if (appt.status === 'cancelled') {
    const err = new Error('Appointment is already cancelled.');
    err.statusCode = 400;
    throw err;
  }
  return repo.updateStatus(id, 'cancelled');
};

const completeAppointment = async (id) => {
  const appt = await getAppointmentById(id);
  if (appt.status !== 'scheduled') {
    const err = new Error('Only scheduled appointments can be completed.');
    err.statusCode = 400;
    throw err;
  }
  return repo.updateStatus(id, 'completed');
};

module.exports = { getAllAppointments, getAppointmentById, bookAppointment, cancelAppointment, completeAppointment };
