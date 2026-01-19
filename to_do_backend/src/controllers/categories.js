const categoriesRepository = require('../repositories/categoriesRepository');
const { jsonError } = require('../utils/http');

class CategoriesController {
  // PUBLIC_INTERFACE
  async list(req, res, next) {
    /** List categories. */
    try {
      const categories = await categoriesRepository.listCategories();
      return res.status(200).json({ status: 'ok', data: categories });
    } catch (err) {
      return next(err);
    }
  }

  // PUBLIC_INTERFACE
  async create(req, res, next) {
    /** Create a category. */
    try {
      const { name } = req.body || {};
      if (!name || typeof name !== 'string' || name.trim().length === 0) {
        return jsonError(res, 400, 'name is required');
      }
      const created = await categoriesRepository.createCategory(name.trim());
      return res.status(201).json({ status: 'ok', data: created });
    } catch (err) {
      if (String(err.message || '').toLowerCase().includes('unique')) {
        return jsonError(res, 409, 'Category already exists');
      }
      return next(err);
    }
  }
}

module.exports = new CategoriesController();
