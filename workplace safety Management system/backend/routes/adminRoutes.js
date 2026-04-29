const express = require('express');
const router = express.Router();
const {
  getUsers,
  getActiveUsers,
  getLoginHistory,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Protect all admin routes and authorize only admins
router.use(protect);
router.use(authorize('admin'));

router.route('/users')
  .get(getUsers)
  .post(createUser);

router.route('/users/:id')
  .put(updateUser)
  .delete(deleteUser);

router.get('/active', getActiveUsers);
router.get('/history', getLoginHistory);

module.exports = router;
