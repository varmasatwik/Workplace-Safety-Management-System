const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');
const Incident = require('./models/Incident');
const Action = require('./models/Action');
const bcrypt = require('bcryptjs');

dotenv.config();

connectDB();

const importData = async () => {
  try {
    await User.deleteMany();
    await Incident.deleteMany();
    await Action.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    const createdUsers = await User.insertMany([
      { name: 'Admin User', email: 'admin@test.com', password, role: 'admin' },
      { name: 'John Supervisor', email: 'supervisor@test.com', password, role: 'supervisor' },
      { name: 'Jane Worker', email: 'worker@test.com', password, role: 'worker' },
      { name: 'Bob Worker', email: 'worker2@test.com', password, role: 'worker' },
    ]);

    const adminUser = createdUsers[0]._id;
    const supervisorUser = createdUsers[1]._id;
    const workerUser = createdUsers[2]._id;

    const sampleIncidents = [
      {
        title: 'Spilled Chemicals in Lab 3',
        description: 'A bottle of reagent fell off the table and spilled on the floor. Area needs immediate cleaning.',
        location: 'Lab 3, Building B',
        severity: 'High',
        status: 'In Progress',
        reportedBy: workerUser,
      },
      {
        title: 'Broken Handrail on Main Staircase',
        description: 'The handrail between the 2nd and 3rd floor is loose and poses a fall risk.',
        location: 'Main Staircase',
        severity: 'Medium',
        status: 'Pending',
        reportedBy: workerUser,
      },
      {
        title: 'Slippery Floor in Cafeteria',
        description: 'Water leak from the water cooler caused a puddle.',
        location: 'Cafeteria, Ground Floor',
        severity: 'Low',
        status: 'Resolved',
        reportedBy: createdUsers[3]._id, // Bob Worker
      },
    ];

    const createdIncidents = await Incident.insertMany(sampleIncidents);

    const sampleActions = [
      {
        incidentId: createdIncidents[0]._id,
        description: 'Clean up the spill using hazmat protocol.',
        assignedTo: workerUser,
        assignedBy: supervisorUser,
        deadline: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        status: 'Pending',
      },
      {
        incidentId: createdIncidents[1]._id,
        description: 'Contact maintenance to fix the handrail.',
        assignedTo: createdUsers[3]._id, // Bob Worker
        assignedBy: adminUser,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Next week
        status: 'Pending',
      },
    ];

    await Action.insertMany(sampleActions);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany();
    await Incident.deleteMany();
    await Action.deleteMany();

    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
