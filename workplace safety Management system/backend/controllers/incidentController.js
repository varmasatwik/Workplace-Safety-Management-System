const Incident = require('../models/Incident');

// @desc    Get all incidents
// @route   GET /api/incidents
// @access  Private
const getIncidents = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'worker') {
      query.reportedBy = req.user._id;
    }

    const incidents = await Incident.find(query).populate('reportedBy', 'name email');
    res.json(incidents);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get incident by ID
// @route   GET /api/incidents/:id
// @access  Private
const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id).populate('reportedBy', 'name email');
    
    if (incident) {
      res.json(incident);
    } else {
      res.status(404).json({ message: 'Incident not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new incident
// @route   POST /api/incidents
// @access  Private (Worker, Supervisor, Admin)
const createIncident = async (req, res) => {
  try {
    const { title, description, location, severity, mediaUrl } = req.body;

    const incident = new Incident({
      title,
      description,
      location,
      severity,
      mediaUrl,
      reportedBy: req.user._id,
    });

    const createdIncident = await incident.save();
    res.status(201).json(createdIncident);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update incident status
// @route   PUT /api/incidents/:id
// @access  Private (Supervisor, Admin)
const updateIncident = async (req, res) => {
  try {
    const { status, severity } = req.body;

    const incident = await Incident.findById(req.params.id);

    if (incident) {
      incident.status = status || incident.status;
      incident.severity = severity || incident.severity;

      const updatedIncident = await incident.save();
      res.json(updatedIncident);
    } else {
      res.status(404).json({ message: 'Incident not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
};
