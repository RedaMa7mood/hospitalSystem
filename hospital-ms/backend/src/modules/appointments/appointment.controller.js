const svc = require('./appointment.service');
const { sendSuccess } = require('../../utils/response');

const getAll = async (req, res, next) => {
  try {
    const { patient_id, doctor_id, status } = req.query;
    const appts = await svc.getAllAppointments({
      patientId: patient_id ? Number(patient_id) : undefined,
      doctorId:  doctor_id  ? Number(doctor_id)  : undefined,
      status,
    });
    return sendSuccess(res, appts, 'Appointments fetched.');
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const appt = await svc.getAppointmentById(Number(req.params.id));
    return sendSuccess(res, appt, 'Appointment fetched.');
  } catch (err) { next(err); }
};

const book = async (req, res, next) => {
  try {
    const appt = await svc.bookAppointment(req.body);
    return sendSuccess(res, appt, 'Appointment booked.', 201);
  } catch (err) { next(err); }
};

const cancel = async (req, res, next) => {
  try {
    const appt = await svc.cancelAppointment(Number(req.params.id));
    return sendSuccess(res, appt, 'Appointment cancelled.');
  } catch (err) { next(err); }
};

const complete = async (req, res, next) => {
  try {
    const appt = await svc.completeAppointment(Number(req.params.id));
    return sendSuccess(res, appt, 'Appointment marked as completed.');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, book, cancel, complete };
