const express = require('express');
const tasksController = require('../controllers/tasks');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Tasks
 *     description: Task CRUD and completion toggle
 */

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: List tasks
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: completed
 *         schema: { type: boolean }
 *         description: If provided, filters by completion state
 *       - in: query
 *         name: categoryId
 *         schema: { type: integer }
 *         description: Filter tasks by category id
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [created_at, due_date, priority, updated_at] }
 *       - in: query
 *         name: sortDir
 *         schema: { type: string, enum: [ASC, DESC] }
 *     responses:
 *       200:
 *         description: List of tasks
 */
router.get('/', tasksController.list.bind(tasksController));

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a task
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               dueDate: { type: string, description: ISO date string (YYYY-MM-DD or full ISO) }
 *               priority: { type: integer, description: 1=low,2=medium,3=high }
 *               categoryId: { type: integer, nullable: true }
 *     responses:
 *       201:
 *         description: Task created
 */
router.post('/', tasksController.create.bind(tasksController));

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Get task by id
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Task
 *       404:
 *         description: Not found
 */
router.get('/:id', tasksController.getById.bind(tasksController));

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Update a task (partial allowed)
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               dueDate: { type: string, nullable: true }
 *               priority: { type: integer }
 *               completed: { type: boolean }
 *               categoryId: { type: integer, nullable: true }
 *     responses:
 *       200:
 *         description: Updated task
 */
router.put('/:id', tasksController.update.bind(tasksController));

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Deleted
 */
router.delete('/:id', tasksController.remove.bind(tasksController));

/**
 * @swagger
 * /tasks/{id}/toggle:
 *   patch:
 *     summary: Toggle task completion
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Task after toggle
 */
router.patch('/:id/toggle', tasksController.toggleComplete.bind(tasksController));

module.exports = router;
