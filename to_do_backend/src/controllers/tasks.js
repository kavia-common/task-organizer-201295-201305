const tasksRepository = require('../repositories/tasksRepository');
const { jsonError, normalizeDueDate, toInt } = require('../utils/http');

class TasksController {
  // PUBLIC_INTERFACE
  async list(req, res, next) {
    /** List tasks (optionally filtered by completed/category, sorted). */
    try {
      const completed =
        req.query.completed === undefined ? undefined : String(req.query.completed) === 'true';
      const categoryId = toInt(req.query.categoryId, undefined);
      const sortBy = req.query.sortBy;
      const sortDir = req.query.sortDir;

      const tasks = await tasksRepository.listTasks({ completed, categoryId, sortBy, sortDir });
      return res.status(200).json({ status: 'ok', data: tasks });
    } catch (err) {
      return next(err);
    }
  }

  // PUBLIC_INTERFACE
  async getById(req, res, next) {
    /** Get a task by id. */
    try {
      const id = toInt(req.params.id);
      if (!id) return jsonError(res, 400, 'Invalid task id');

      const task = await tasksRepository.getTaskById(id);
      if (!task) return jsonError(res, 404, 'Task not found');

      return res.status(200).json({ status: 'ok', data: task });
    } catch (err) {
      return next(err);
    }
  }

  // PUBLIC_INTERFACE
  async create(req, res, next) {
    /** Create a task. */
    try {
      const { title, description, dueDate, priority, categoryId } = req.body || {};
      if (!title || typeof title !== 'string' || title.trim().length === 0) {
        return jsonError(res, 400, 'title is required');
      }

      const p = toInt(priority, 2);
      if (p < 1 || p > 3) return jsonError(res, 400, 'priority must be 1..3');

      const task = await tasksRepository.createTask({
        title: title.trim(),
        description: typeof description === 'string' ? description : null,
        dueDate: normalizeDueDate(dueDate),
        priority: p,
        categoryId: toInt(categoryId, null),
      });

      return res.status(201).json({ status: 'ok', data: task });
    } catch (err) {
      // SQLite UNIQUE/constraint errors => 400
      if (String(err.message || '').toLowerCase().includes('foreign key')) {
        return jsonError(res, 400, 'Invalid categoryId');
      }
      return next(err);
    }
  }

  // PUBLIC_INTERFACE
  async update(req, res, next) {
    /** Update a task (partial updates allowed). */
    try {
      const id = toInt(req.params.id);
      if (!id) return jsonError(res, 400, 'Invalid task id');

      const existing = await tasksRepository.getTaskById(id);
      if (!existing) return jsonError(res, 404, 'Task not found');

      const payload = req.body || {};
      if (payload.title !== undefined) {
        if (typeof payload.title !== 'string' || payload.title.trim().length === 0) {
          return jsonError(res, 400, 'title must be a non-empty string');
        }
        payload.title = payload.title.trim();
      }

      if (payload.priority !== undefined) {
        const p = toInt(payload.priority, undefined);
        if (p === undefined || p < 1 || p > 3) return jsonError(res, 400, 'priority must be 1..3');
        payload.priority = p;
      }

      if (payload.dueDate !== undefined) {
        payload.dueDate = normalizeDueDate(payload.dueDate);
      }

      if (payload.completed !== undefined) {
        payload.completed = Boolean(payload.completed);
      }

      if (payload.categoryId !== undefined) {
        payload.categoryId = toInt(payload.categoryId, null);
      }

      const updated = await tasksRepository.updateTask(id, payload);
      return res.status(200).json({ status: 'ok', data: updated });
    } catch (err) {
      if (String(err.message || '').toLowerCase().includes('foreign key')) {
        return jsonError(res, 400, 'Invalid categoryId');
      }
      return next(err);
    }
  }

  // PUBLIC_INTERFACE
  async remove(req, res, next) {
    /** Delete a task. */
    try {
      const id = toInt(req.params.id);
      if (!id) return jsonError(res, 400, 'Invalid task id');

      const ok = await tasksRepository.deleteTask(id);
      if (!ok) return jsonError(res, 404, 'Task not found');

      return res.status(200).json({ status: 'ok', data: { deleted: true } });
    } catch (err) {
      return next(err);
    }
  }

  // PUBLIC_INTERFACE
  async toggleComplete(req, res, next) {
    /** Toggle task completed flag. */
    try {
      const id = toInt(req.params.id);
      if (!id) return jsonError(res, 400, 'Invalid task id');

      const existing = await tasksRepository.getTaskById(id);
      if (!existing) return jsonError(res, 404, 'Task not found');

      const task = await tasksRepository.toggleTaskComplete(id);
      return res.status(200).json({ status: 'ok', data: task });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new TasksController();
