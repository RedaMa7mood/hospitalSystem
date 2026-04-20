const { query: db } = require('../../database/db');

const findAll = async ({ search = '' } = {}) => {
  // SQLite LIKE is case-insensitive for ASCII (replaces PostgreSQL ILIKE)
  const like = `%${search}%`;
  const result = await db(
    `SELECT * FROM patients
     WHERE first_name LIKE $1 OR last_name LIKE $1 OR phone LIKE $1
     ORDER BY created_at DESC`,
    [like]
  );
  return result.rows;
};

const findById = async (id) => {
  const result = await db('SELECT * FROM patients WHERE id = $1', [id]);
  return result.rows[0] || null;
};

const create = async ({ user_id, first_name, last_name, date_of_birth, gender, phone, address, blood_type, emergency_contact }) => {
  const result = await db(
    `INSERT INTO patients (user_id, first_name, last_name, date_of_birth, gender, phone, address, blood_type, emergency_contact)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [user_id || null, first_name, last_name, date_of_birth || null, gender || null, phone || null, address || null, blood_type || null, emergency_contact || null]
  );
  return result.rows[0];
};

const update = async (id, fields) => {
  const allowed = ['first_name', 'last_name', 'date_of_birth', 'gender', 'phone', 'address', 'blood_type', 'emergency_contact'];
  const keys = Object.keys(fields).filter((k) => allowed.includes(k));
  if (keys.length === 0) return findById(id);

  const setClauses = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
  const values = keys.map((k) => fields[k]);
  values.push(id);

  const result = await db(
    `UPDATE patients SET ${setClauses} WHERE id = $${values.length} RETURNING *`,
    values
  );
  return result.rows[0] || null;
};

const remove = async (id) => {
  const result = await db('DELETE FROM patients WHERE id = $1 RETURNING id', [id]);
  return result.rows[0] || null;
};

module.exports = { findAll, findById, create, update, remove };
