const repo = require('./doctor.repository');

const getAllDoctors = async () => repo.findAll();

const getDoctorById = async (id) => {
  const doctor = await repo.findById(id);
  if (!doctor) {
    const err = new Error('Doctor not found.');
    err.statusCode = 404;
    throw err;
  }
  return doctor;
};

const createDoctor = async (data) => {
  const existing = await repo.findByEmail(data.email);
  if (existing) {
    const err = new Error('A doctor with that email already exists.');
    err.statusCode = 409;
    throw err;
  }
  return repo.create(data);
};

const updateDoctor = async (id, fields) => {
  await getDoctorById(id); // ensure exists
  return repo.update(id, fields);
};

module.exports = { getAllDoctors, getDoctorById, createDoctor, updateDoctor };
