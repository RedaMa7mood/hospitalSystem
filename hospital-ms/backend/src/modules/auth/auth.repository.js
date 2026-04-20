const { query: db } = require('../../database/db');

const findUserByEmail = async (email) => {
  const result = await db('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
};

const findUserById = async (id) => {
  const result = await db(
    'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
};

const createUser = async ({ name, email, hashedPassword, role }) => {
  const result = await db(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`,
    [name, email, hashedPassword, role || 'patient']
  );
  return result.rows[0];
};

module.exports = { findUserByEmail, findUserById, createUser };
