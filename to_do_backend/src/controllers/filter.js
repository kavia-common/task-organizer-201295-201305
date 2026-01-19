const tasksRepository = require('../repositories/tasksRepository');
const { jsonError, toInt } = require('../utils/http');

class FilterController {
  // PUBLIC_INTERFACE
  async filter(req, res, next) {
    /** Filter tasks by priority/due date range/category/completed. */
    try {
      const priority = req.query.priority === undefined ? undefined : toInt(req.query.priority);
      if (req.query.priority !== undefined && (priority < 1 || priority > 3)) {
        return jsonError(res, 400, 'priority must be 1..3');
      }

      const categoryId = req.query.categoryId === undefined ? undefined : toInt(req.query.categoryId);
      const dueBefore = req.query.dueBefore ? String(req.query.dueBefore) : undefined;
      const dueAfter = req.query.dueAfter ? String(req.query.dueAfter) : undefined;

      const completed =
        req.query.completed === undefined ? undefined : String(req.query.completed) === 'true';

      const tasks = await tasksRepository.filterTasks({
        priority,
        categoryId,
        dueBefore,
        dueAfter,
        completed,
      });

      return res.status(200).json({ status: 'ok', data: tasks });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new FilterController();
