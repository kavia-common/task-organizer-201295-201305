const express = require('express');
const categoriesController = require('../controllers/categories');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Categories
 *     description: Task categories
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: List categories
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: List of categories
 */
router.get('/', categoriesController.list.bind(categoriesController));

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Create a category
 *     tags: [Categories]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *     responses:
 *       201:
 *         description: Category created
 *       409:
 *         description: Category already exists
 */
router.post('/', categoriesController.create.bind(categoriesController));

module.exports = router;
