const { all, get, run } = require('../db/sqlite');

function mapCategoryRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
  };
}

async function listCategories() {
  const rows = await all('SELECT id, name, created_at FROM categories ORDER BY name ASC;');
  return rows.map(mapCategoryRow);
}

async function getCategoryById(id) {
  const row = await get('SELECT id, name, created_at FROM categories WHERE id = ?;', [id]);
  return mapCategoryRow(row);
}

async function createCategory(name) {
  const result = await run('INSERT INTO categories(name) VALUES (?);', [name]);
  return getCategoryById(result.lastID);
}

module.exports = {
  listCategories,
  getCategoryById,
  createCategory,
};
