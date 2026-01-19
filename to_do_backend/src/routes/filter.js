const express = require('express');
const filterController = require('../controllers/filter');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Filter
 *     description: Filter tasks by fields
 */

/**
 * @swagger
 * /filter:
 *   get:
 *     summary: Filter tasks
 *     tags: [Filter]
 *     parameters:
 *       - in: query
 *         name: priority
 *         schema: { type: integer, enum: [1,2,3] }
 *       - in: query
 *         name: categoryId
 *         schema: { type: integer }
 *       - in: query
 *         name: dueBefore
 *         schema: { type: string }
 *         description: ISO date string upper bound
 *       - in: query
 *         name: dueAfter
 *         schema: { type: string }
 *         description: ISO date string lower bound
 *       - in: query
 *         name: completed
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Filtered tasks
 */
router.get('/', filterController.filter.bind(filterController));

module.exports = router;
