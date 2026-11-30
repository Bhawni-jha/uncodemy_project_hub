const mongoose = require('mongoose');

const VoteSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  voter: { type: String, required: true }, // anonymous browser id (uuid)
  createdAt: { type: Date, default: Date.now },
});
VoteSchema.index({ project: 1, voter: 1 }, { unique: true }); // one vote per visitor per project

module.exports = mongoose.model('Vote', VoteSchema);
