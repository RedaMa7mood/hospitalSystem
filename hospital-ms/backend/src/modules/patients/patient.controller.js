const svc = require('./patient.service');
const { sendSuccess } = require('../../utils/response');

const getAll = async (req, res, next) => {
  try {
    const patients = await svc.getAllPatients(req.query.q || '');
    return sendSuccess(res, patients, 'Patients fetched.');
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const patient = await svc.getPatientById(Number(req.params.id));
    return sendSuccess(res, patient, 'Patient fetched.');
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const patient = await svc.createPatient(req.body);
    return sendSuccess(res, patient, 'Patient created.', 201);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const patient = await svc.updatePatient(Number(req.params.id), req.body);
    return sendSuccess(res, patient, 'Patient updated.');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await svc.deletePatient(Number(req.params.id));
    return sendSuccess(res, {}, 'Patient deleted.');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };
