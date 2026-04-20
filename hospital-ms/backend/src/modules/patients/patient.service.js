const repo = require('./patient.repository');

const getAllPatients = async (search) => repo.findAll({ search });

const getPatientById = async (id) => {
  const patient = await repo.findById(id);
  if (!patient) {
    const err = new Error('Patient not found.');
    err.statusCode = 404;
    throw err;
  }
  return patient;
};

const createPatient = async (data) => repo.create(data);

const updatePatient = async (id, fields) => {
  await getPatientById(id); // ensure exists
  const updated = await repo.update(id, fields);
  return updated;
};

const deletePatient = async (id) => {
  const deleted = await repo.remove(id);
  if (!deleted) {
    const err = new Error('Patient not found.');
    err.statusCode = 404;
    throw err;
  }
  return deleted;
};

module.exports = { getAllPatients, getPatientById, createPatient, updatePatient, deletePatient };
