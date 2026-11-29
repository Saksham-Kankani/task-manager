// Every query filters by user_id so a user can only ever see their own tasks
const pool = require('../config/db');

// Only these columns are allowed for sorting (prevents SQL injection)
const SORT_COLUMNS = {
  created_at: 'created_at',
  due_date: 'due_date',
  title: 'title',
  priority: "CASE priority WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END",
  status: 'status',
};

const UPDATABLE_FIELDS = ['title', 'description', 'status', 'priority', 'due_date'];

async function findAllByUser(userId, filters = {}) {
  const conditions = ['user_id = $1'];
  const values = [userId];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    const p = '$' + values.length;
    conditions.push(`(title ILIKE ${p} OR description ILIKE ${p})`);
  }
  if (filters.status) {
    values.push(filters.status);
    conditions.push('status = $' + values.length);
  }
  if (filters.priority) {
    values.push(filters.priority);
    conditions.push('priority = $' + values.length);
  }

  const sortColumn = SORT_COLUMNS[filters.sortBy] || SORT_COLUMNS.created_at;
  const order = filters.order === 'asc' ? 'ASC' : 'DESC';

  const sql = `
    SELECT * FROM tasks
    WHERE ${conditions.join(' AND ')}
    ORDER BY ${sortColumn} ${order} NULLS LAST, id DESC
  `;
  const { rows } = await pool.query(sql, values);
  return rows;
}

async function findByIdAndUser(id, userId) {
  const { rows } = await pool.query(
    'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return rows[0] || null;
}

async function create(userId, task) {
  const { rows } = await pool.query(
    `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, task.title, task.description, task.status, task.priority, task.due_date]
  );
  return rows[0];
}

async function update(id, userId, fields) {
  const sets = [];
  const values = [];

  for (const key of UPDATABLE_FIELDS) {
    if (fields[key] !== undefined) {
      values.push(fields[key]);
      sets.push(key + ' = $' + values.length);
    }
  }
  sets.push('updated_at = NOW()');

  values.push(id);
  const idParam = '$' + values.length;
  values.push(userId);
  const userParam = '$' + values.length;

  const sql = `
    UPDATE tasks
    SET ${sets.join(', ')}
    WHERE id = ${idParam} AND user_id = ${userParam}
    RETURNING *
  `;
  const { rows } = await pool.query(sql, values);
  return rows[0] || null;
}

async function remove(id, userId) {
  const { rowCount } = await pool.query(
    'DELETE FROM tasks WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return rowCount > 0;
}

module.exports = { findAllByUser, findByIdAndUser, create, update, remove };
