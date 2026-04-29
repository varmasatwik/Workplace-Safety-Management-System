const Action = require('../models/Action');
const Incident = require('../models/Incident');

// @desc    Get all actions (or filtered by user)
// @route   GET /api/actions
// @access  Private
const getActions = async (req, res) => {
  try {
    let query = {};
    // If worker, only see their assigned actions
    if (req.user.role === 'worker') {
      query.assignedTo = req.user._id;
    }

    const actions = await Action.find(query)
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name email')
      .populate('incidentId', 'title status severity');

    res.json(actions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Assign an action to a worker
// @route   POST /api/actions
// @access  Private (Supervisor, Admin)
const createAction = async (req, res) => {
  try {
    const { incidentId, description, assignedTo, deadline } = req.body;

    // Verify incident exists
    const incident = await Incident.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    const action = new Action({
      incidentId,
      description,
      assignedTo,
      deadline,
      assignedBy: req.user._id,
    });

    const createdAction = await action.save();
    res.status(201).json(createdAction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update action status
// @route   PUT /api/actions/:id
// @access  Private
const updateAction = async (req, res) => {
  try {
    const { status } = req.body;

    const action = await Action.findById(req.params.id);

    if (action) {
      // Check if user is assigned to this action or is a supervisor/admin
      if (
        action.assignedTo.toString() !== req.user._id.toString() &&
        req.user.role === 'worker'
      ) {
        return res.status(403).json({ message: 'Not authorized to update this action' });
      }

      action.status = status || action.status;

      const updatedAction = await action.save();
      res.json(updatedAction);
    } else {
      res.status(404).json({ message: 'Action not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getActions,
  createAction,
  updateAction,
};
