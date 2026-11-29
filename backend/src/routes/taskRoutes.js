const express = require('express');
const taskController = require('../controllers/taskController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  idRule,
  createTaskRules,
  updateTaskRules,
  listTaskRules,
} = require('../validators/taskValidator');

const router = express.Router();

// Every task route needs a logged-in user
router.use(authenticate);

router.get('/', listTaskRules, validate, taskController.getTasks);
router.post('/', createTaskRules, validate, taskController.createTask);
router.get('/:id', idRule, validate, taskController.getTask);
router.put('/:id', updateTaskRules, validate, taskController.updateTask);
router.delete('/:id', idRule, validate, taskController.deleteTask);

module.exports = router;
