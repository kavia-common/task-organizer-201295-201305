const { all, get, run } = require('../db/sqlite');

function mapTaskRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    dueDate: row.due_date,
    priority: row.priority,
    completed: Boolean(row.completed),
    categoryId: row.category_id,
    categoryName: row.category_name ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getTaskById(id) {
  const row = await get(
    `
    SELECT
      t.*,
      c.name as category_name
    FROM tasks t
    LEFT JOIN categories c ON c.id = t.category_id
    WHERE t.id = ?;
    `,
    [id]
  );
  return mapTaskRow(row);
}

async function listTasks({ completed, categoryId, sortBy = 'created_at', sortDir = 'DESC' } = {}) {
  const where = [];
  const params = [];

  if (completed !== undefined && completed !== null) {
    where.push('t.completed = ?');
    params.push(completed ? 1 : 0);
  }

  if (categoryId !== undefined && categoryId !== null) {
    where.push('t.category_id = ?');
    params.push(categoryId);
  }

  const allowedSortBy = new Set(['created_at', 'due_date', 'priority', 'updated_at']);
  const safeSortBy = allowedSortBy.has(sortBy) ? sortBy : 'created_at';
  const safeSortDir = String(sortDir).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const rows = await all(
    `
    SELECT
      t.*,
      c.name as category_name
    FROM tasks t
    LEFT JOIN categories c ON c.id = t.category_id
    ${whereSql}
    ORDER BY t.${safeSortBy} ${safeSortDir}, t.id DESC;
    `,
    params
  );

  return rows.map(mapTaskRow);
}

async function createTask({ title, description, dueDate, priority, categoryId }) {
  const result = await run(
    `
    INSERT INTO tasks(title, description, due_date, priority, completed, category_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, 0, ?, datetime('now'), datetime('now'));
    `,
    [title, description ?? null, dueDate ?? null, priority ?? 2, categoryId ?? null]
  );
  return getTaskById(result.lastID);
}

async function updateTask(id, { title, description, dueDate, priority, completed, categoryId }) {
  // Build partial update statement
  const sets = [];
  const params = [];

  if (title !== undefined) {
    sets.push('title = ?');
    params.push(title);
  }
  if (description !== undefined) {
    sets.push('description = ?');
    params.push(description ?? null);
  }
  if (dueDate !== undefined) {
    sets.push('due_date = ?');
    params.push(dueDate ?? null);
  }
  if (priority !== undefined) {
    sets.push('priority = ?');
    params.push(priority);
  }
  if (completed !== undefined) {
    sets.push('completed = ?');
    params.push(completed ? 1 : 0);
  }
  if (categoryId !== undefined) {
    sets.push('category_id = ?');
    params.push(categoryId ?? null);
  }

  if (sets.length === 0) {
    return getTaskById(id);
  }

  sets.push('updated_at = datetime(\'now\')');

  await run(
    `
    UPDATE tasks
    SET ${sets.join(', ')}
    WHERE id = ?;
    `,
    [...params, id]
  );

  return getTaskById(id);
}

async function deleteTask(id) {
  const result = await run('DELETE FROM tasks WHERE id = ?;', [id]);
  return result.changes > 0;
}

async function toggleTaskComplete(id) {
  await run(
    `
    UPDATE tasks
    SET completed = CASE completed WHEN 1 THEN 0 ELSE 1 END,
        updated_at = datetime('now')
    WHERE id = ?;
    `,
    [id]
  );
  return getTaskById(id);
}

async function searchTasks(query) {
  const q = `%${query}%`;
  const rows = await all(
    `
    SELECT
      t.*,
      c.name as category_name
    FROM tasks t
    LEFT JOIN categories c ON c.id = t.category_id
    WHERE t.title LIKE ? OR t.description LIKE ? OR c.name LIKE ?
    ORDER BY t.updated_at DESC, t.id DESC;
    `,
    [q, q, q]
  );
  return rows.map(mapTaskRow);
}

/**
 * Filter tasks by priority, due date range and/or category.
 * dueBefore/dueAfter are strings (ISO-like) stored as TEXT.
 */
async function filterTasks({ priority, categoryId, dueBefore, dueAfter, completed } = {}) {
  const where = [];
  const params = [];

  if (completed !== undefined && completed !== null) {
    where.push('t.completed = ?');
    params.push(completed ? 1 : 0);
  }

  if (priority !== undefined && priority !== null) {
    where.push('t.priority = ?');
    params.push(priority);
  }

  if (categoryId !== undefined && categoryId !== null) {
    where.push('t.category_id = ?');
    params.push(categoryId);
  }

  if (dueAfter) {
    where.push('(t.due_date IS NOT NULL AND t.due_date >= ?)');
    params.push(dueAfter);
  }

  if (dueBefore) {
    where.push('(t.due_date IS NOT NULL AND t.due_date <= ?)');
    params.push(dueBefore);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const rows = await all(
    `
    SELECT
      t.*,
      c.name as category_name
    FROM tasks t
    LEFT JOIN categories c ON c.id = t.category_id
    ${whereSql}
    ORDER BY
      CASE WHEN t.due_date IS NULL THEN 1 ELSE 0 END,
      t.due_date ASC,
      t.priority DESC,
      t.updated_at DESC;
    `,
    params
  );

  return rows.map(mapTaskRow);
}

module.exports = {
  listTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskComplete,
  searchTasks,
  filterTasks,
};
