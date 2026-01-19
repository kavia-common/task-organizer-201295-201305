const tasksRepository = require('../repositories/tasksRepository');
const { jsonError } = require('../utils/http');

class SearchController {
  // PUBLIC_INTERFACE
  async search(req, res, next) {
    /** Search tasks by query across title/description/category. */
    try {
      const q = (req.query.q || '').toString().trim();
      if (!q) return jsonError(res, 400, 'Query parameter q is required');

      const results = await tasksRepository.searchTasks(q);
      return res.status(200).json({ status: 'ok', data: results });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new SearchController();
