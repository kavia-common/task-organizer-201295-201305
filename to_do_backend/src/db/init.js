const { run, get } = require('./sqlite');

/**
 * Create required tables (idempotent) and seed initial categories if empty.
 */
async function ensureSchema() {
  await run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      due_date TEXT,            -- ISO 8601 string
      priority INTEGER NOT NULL DEFAULT 2,  -- 1=low,2=medium,3=high
      completed INTEGER NOT NULL DEFAULT 0, -- 0/1
      category_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );
  `);

  await run('CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);');
  await run('CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);');
  await run('CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);');
  await run('CREATE INDEX IF NOT EXISTS idx_tasks_category_id ON tasks(category_id);');
  await run('CREATE INDEX IF NOT EXISTS idx_tasks_title ON tasks(title);');

  // Seed categories if none exist
  const row = await get('SELECT COUNT(*) as cnt FROM categories;');
  if (row && row.cnt === 0) {
    await run('INSERT INTO categories(name) VALUES (?);', ['Personal']);
    await run('INSERT INTO categories(name) VALUES (?);', ['Work']);
    await run('INSERT INTO categories(name) VALUES (?);', ['Errands']);
  }
}

module.exports = {
  ensureSchema,
};
