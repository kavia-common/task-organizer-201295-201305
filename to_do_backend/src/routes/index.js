const express = require('express');
const healthController = require('../controllers/health');

const tasksRoutes = require('./tasks');
const categoriesRoutes = require('./categories');
const searchRoutes = require('./search');
const filterRoutes = require('./filter');

const router = express.Router();
// Health endpoint

/**
 * @swagger
 * /:
 *   get:
 *     summary: Health endpoint
 *     responses:
 *       200:
 *         description: Service health check passed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 message:
 *                   type: string
 *                   example: Service is healthy
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 environment:
 *                   type: string
 *                   example: development
 */
router.get('/', healthController.check.bind(healthController));

router.use('/tasks', tasksRoutes);
router.use('/categories', categoriesRoutes);
router.use('/search', searchRoutes);
router.use('/filter', filterRoutes);

module.exports = router;
