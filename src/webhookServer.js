const express = require('express');
const TaskSync = require('./models/TaskSync');

function startWebhookServer(discordClient, port = 3001) {
  const app = express();
  app.use(express.json());

  app.post('/api/jira-webhook', async (req, res) => {
    const { webhookEvent, issue, comment } = req.body;

    // Handle new comments added in Jira
    if (webhookEvent === 'comment_created' && comment && issue) {
      const mapping = await TaskSync.findOne({ jiraIssueKey: issue.key, active: true });
      if (mapping) {
        try {
          const thread = await discordClient.channels.fetch(mapping.discordThreadId);
          if (thread && thread.isThread()) {
            await thread.send({
              content: `💬 **${comment.author.displayName} (via Jira):**\n${comment.body}`
            });
          }
        } catch (err) {
          console.error(`[Webhook] Error posting to Discord thread:`, err);
        }
      }
    }

    // Handle issue status transitions
    if (webhookEvent === 'jira:issue_updated' && issue) {
      const mapping = await TaskSync.findOne({ jiraIssueKey: issue.key, active: true });
      if (mapping) {
        const statusName = issue.fields?.status?.name || 'Updated';
        try {
          const thread = await discordClient.channels.fetch(mapping.discordThreadId);
          if (thread && thread.isThread()) {
            await thread.send({
              content: `📌 **Jira Status Changed:** Ticket is now \`${statusName}\``
            });
          }
        } catch (err) {
          console.error(`[Webhook] Error posting status update:`, err);
        }
      }
    }

    return res.status(200).json({ received: true });
  });

  app.listen(port, () => {
    console.log(`[Jira Webhook] Listening for Jira events on port ${port}`);
  });
}

module.exports = { startWebhookServer };
