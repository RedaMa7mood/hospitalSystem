const { query: db } = require('../../database/db');

const findAll = async () => {
  const result = await db(
    `SELECT * FROM doctors WHERE is_available = TRUE ORDER BY last_name ASC`
  );
  return result.rows;
};

const findById = async (id) => {
  const result = await db('SELECT * FROM doctors WHERE id = $1', [id]);
  return result.rows[0] || null;
};

const findByEmail = async (email) => {
  const result = await db('SELECT * FROM doctors WHERE email = $1', [email]);
  return result.rows[0] || null;
};

const create = async ({ user_id, first_name, last_name, specialization, phone, email, schedule_days, consultation_fee }) => {
  const result = await db(
    `INSERT INTO doctors (user_id, first_name, last_name, specialization, phone, email, schedule_days, consultation_fee)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING *`,
    [user_id || null, first_name, last_name, specialization, phone || null, email, schedule_days || 'Mon-Fri', consultation_fee || 0]
  );
  return result.rows[0];
};

const update = async (id, fields) => {
  const allowed = ['first_name', 'last_name', 'specialization', 'phone', 'email', 'schedule_days', 'consultation_fee', 'is_available'];
  const keys = Object.keys(fields).filter((k) => allowed.includes(k));
  if (keys.length === 0) return findById(id);

  const setClauses = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
  const values = keys.map((k) => fields[k]);
  values.push(id);

  const result = await db(
    `UPDATE doctors SET ${setClauses} WHERE id = $${values.length} RETURNING *`,
    values
  );
  return result.rows[0] || null;
};

module.exports = { findAll, findById, findByEmail, create, update };
