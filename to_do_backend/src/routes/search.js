const express = require('express');
const searchController = require('../controllers/search');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Search
 *     description: Search tasks
 */

/**
 * @swagger
 * /search:
 *   get:
 *     summary: Search tasks
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string }
 *         description: Search query
 *     responses:
 *       200:
 *         description: Search results
 *       400:
 *         description: Missing query
 */
router.get('/', searchController.search.bind(searchController));

module.exports = router;
