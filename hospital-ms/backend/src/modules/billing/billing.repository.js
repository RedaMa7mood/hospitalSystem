const { query: db } = require('../../database/db');

const findAll = async ({ patientId } = {}) => {
  const values = [];
  const where = patientId ? `WHERE b.patient_id = $1` : '';
  if (patientId) values.push(patientId);

  const result = await db(
    `SELECT b.*,
            p.first_name AS patient_first, p.last_name AS patient_last
     FROM bills b
     JOIN patients p ON b.patient_id = p.id
     ${where}
     ORDER BY b.issued_at DESC`,
    values
  );
  return result.rows;
};

const findById = async (id) => {
  const result = await db(
    `SELECT b.*, p.first_name AS patient_first, p.last_name AS patient_last
     FROM bills b JOIN patients p ON b.patient_id = p.id
     WHERE b.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

const create = async ({ patient_id, appointment_id, description, amount }) => {
  const result = await db(
    `INSERT INTO bills (patient_id, appointment_id, description, amount)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [patient_id, appointment_id || null, description, amount]
  );
  return result.rows[0];
};

const updateStatus = async (id, status) => {
  // SQLite: use datetime('now') for paid_at, NULL otherwise
  const paid_at = status === 'paid' ? "datetime('now')" : 'NULL';
  const result = await db(
    `UPDATE bills SET status = $1, paid_at = ${paid_at} WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return result.rows[0] || null;
};

module.exports = { findAll, findById, create, updateStatus };
