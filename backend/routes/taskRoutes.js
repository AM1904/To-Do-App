const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authenticateToken = require('../middleware/authMiddleware');

// All routes are protected
router.use(authenticateToken);

router.post('/', taskController.createTask);
router.get('/', taskController.getTasks);
router.get('/today', taskController.getTasksToday);
router.get('/date/:date', taskController.getTasksByDate);
router.get('/day/:day', taskController.getTasksByDay);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
