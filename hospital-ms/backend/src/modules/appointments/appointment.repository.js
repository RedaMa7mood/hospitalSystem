const { query: db } = require('../../database/db');

const findAll = async ({ patientId, doctorId, status } = {}) => {
  const conditions = [];
  const values = [];
  let idx = 1;

  if (patientId) { conditions.push(`a.patient_id = $${idx++}`); values.push(patientId); }
  if (doctorId)  { conditions.push(`a.doctor_id = $${idx++}`);  values.push(doctorId);  }
  if (status)    { conditions.push(`a.status = $${idx++}`);     values.push(status);    }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await db(
    `SELECT a.*,
            p.first_name AS patient_first, p.last_name AS patient_last,
            d.first_name AS doctor_first,  d.last_name  AS doctor_last,
            d.specialization
     FROM appointments a
     JOIN patients p ON a.patient_id = p.id
     JOIN doctors  d ON a.doctor_id  = d.id
     ${where}
     ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
    values
  );
  return result.rows;
};

const findById = async (id) => {
  const result = await db(
    `SELECT a.*,
            p.first_name AS patient_first, p.last_name AS patient_last,
            d.first_name AS doctor_first,  d.last_name  AS doctor_last
     FROM appointments a
     JOIN patients p ON a.patient_id = p.id
     JOIN doctors  d ON a.doctor_id  = d.id
     WHERE a.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

const create = async ({ patient_id, doctor_id, appointment_date, appointment_time, reason, notes }) => {
  const result = await db(
    `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, notes)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [patient_id, doctor_id, appointment_date, appointment_time, reason || null, notes || null]
  );
  return result.rows[0];
};

const updateStatus = async (id, status) => {
  const result = await db(
    `UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return result.rows[0] || null;
};

module.exports = { findAll, findById, create, updateStatus };
