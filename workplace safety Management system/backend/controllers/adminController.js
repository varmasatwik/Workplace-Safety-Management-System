const User = require('../models/User');
const LoginHistory = require('../models/LoginHistory');

// @desc    Get all users (workers)
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get real-time/recent active users
// @route   GET /api/admin/active
// @access  Private/Admin
const getActiveUsers = async (req, res) => {
  try {
    // Users with a login history but no logout time are considered active
    const activeSessions = await LoginHistory.find({ logoutTime: null }).populate('user', 'name email role').sort({ loginTime: -1 });
    
    // Deduplicate to show unique active users
    const uniqueUsersMap = new Map();
    activeSessions.forEach(session => {
      if (session.user && !uniqueUsersMap.has(session.user._id.toString())) {
        uniqueUsersMap.set(session.user._id.toString(), {
          ...session.user._doc,
          loginTime: session.loginTime
        });
      }
    });

    res.json(Array.from(uniqueUsersMap.values()));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get login history
// @route   GET /api/admin/history
// @access  Private/Admin
const getLoginHistory = async (req, res) => {
  try {
    const history = await LoginHistory.find({}).populate('user', 'name email role').sort({ loginTime: -1 }).limit(100);
    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new user (worker/admin)
// @route   POST /api/admin/users
// @access  Private/Admin
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password, // Password hashing happens in the User model pre-save hook
      role: role || 'worker',
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Edit a user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.role = req.body.role || user.role;

      if (req.body.password) {
        user.password = req.body.password; // Will be hashed by pre-save
      }

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      await user.deleteOne();
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getUsers,
  getActiveUsers,
  getLoginHistory,
  createUser,
  updateUser,
  deleteUser,
};
