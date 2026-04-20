const svc = require('./doctor.service');
const { sendSuccess } = require('../../utils/response');

const getAll = async (req, res, next) => {
  try {
    const doctors = await svc.getAllDoctors();
    return sendSuccess(res, doctors, 'Doctors fetched.');
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const doctor = await svc.getDoctorById(Number(req.params.id));
    return sendSuccess(res, doctor, 'Doctor fetched.');
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const doctor = await svc.createDoctor(req.body);
    return sendSuccess(res, doctor, 'Doctor added.', 201);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const doctor = await svc.updateDoctor(Number(req.params.id), req.body);
    return sendSuccess(res, doctor, 'Doctor updated.');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update };
