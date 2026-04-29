const express = require('express');
const router = express.Router();
const {
  getActions,
  createAction,
  updateAction,
} = require('../controllers/actionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getActions)
  .post(protect, authorize('supervisor', 'admin'), createAction);

router.route('/:id')
  .put(protect, updateAction);

module.exports = router;
