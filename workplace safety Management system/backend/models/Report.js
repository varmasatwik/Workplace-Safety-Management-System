const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reportUrl: {
    type: String,
    required: true,
  },
  dataQuery: {
    type: Object, // The filters used to generate the report
    default: {},
  },
}, { timestamps: true });

const Report = mongoose.model('Report', reportSchema);
module.exports = Report;
