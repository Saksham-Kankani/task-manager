const { body, param, query } = require('express-validator');

const STATUSES = ['pending', 'in_progress', 'completed'];
const PRIORITIES = ['low', 'medium', 'high'];
const SORT_FIELDS = ['created_at', 'due_date', 'title', 'priority', 'status'];
const TASK_FIELDS = ['title', 'description', 'status', 'priority', 'due_date'];

const idRule = param('id')
  .isInt({ min: 1, max: 2147483647 }).withMessage('Task id must be a positive number')
  .toInt();

// Shared rules for task fields. For update every field is optional (partial update)
function taskFieldRules(isUpdate) {
  const title = isUpdate ? body('title').optional() : body('title');
  return [
    title
      .isString().withMessage('Title is required')
      .trim()
      .notEmpty().withMessage('Title is required')
      .isLength({ max: 200 }).withMessage('Title must be at most 200 characters'),
    body('description')
      .optional({ values: 'null' })
      .isString().withMessage('Description must be text')
      .trim()
      .isLength({ max: 2000 }).withMessage('Description must be at most 2000 characters'),
    body('status')
      .optional()
      .isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('priority')
      .optional()
      .isIn(PRIORITIES).withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
    body('due_date')
      .optional({ values: 'falsy' })
      .isISO8601({ strict: true, strictSeparator: true })
      .withMessage('Due date must be a valid date (YYYY-MM-DD)'),
  ];
}

const createTaskRules = taskFieldRules(false);

const updateTaskRules = [
  idRule,
  ...taskFieldRules(true),
  body().custom((value) => {
    if (!value || !TASK_FIELDS.some((f) => value[f] !== undefined)) {
      throw new Error('Provide at least one field to update');
    }
    return true;
  }),
];

const listTaskRules = [
  query('search').optional().isString().withMessage('Invalid search').trim()
    .isLength({ max: 100 }).withMessage('Search must be at most 100 characters'),
  query('status').optional({ values: 'falsy' }).isIn(STATUSES).withMessage('Invalid status filter'),
  query('priority').optional({ values: 'falsy' }).isIn(PRIORITIES).withMessage('Invalid priority filter'),
  query('sortBy').optional({ values: 'falsy' }).isIn(SORT_FIELDS).withMessage('Invalid sort field'),
  query('order').optional({ values: 'falsy' }).isIn(['asc', 'desc']).withMessage('Order must be asc or desc'),
];

module.exports = { idRule, createTaskRules, updateTaskRules, listTaskRules };
