const mongoose = require('mongoose');

const taskSyncSchema = new mongoose.Schema({
  jiraIssueKey: { type: String, required: true, unique: true },
  jiraIssueId: { type: String, required: true },
  discordGuildId: { type: String, required: true },
  discordChannelId: { type: String, required: true },
  discordThreadId: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
  active: { type: Boolean, default: true }
});

module.exports = mongoose.model('TaskSync', taskSyncSchema);
