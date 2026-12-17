const TaskSync = require('../models/TaskSync');

async function handleThreadMessage(message) {
  // Ignore messages from the bot itself or outside threads
  if (message.author.bot || !message.channel.isThread()) return;

  // Check if this thread belongs to a Jira ticket
  const mapping = await TaskSync.findOne({ discordThreadId: message.channel.id, active: true });
  if (!mapping) return;

  const jiraCommentBody = `${message.author.username} (via Discord): ${message.content}`;

  try {
    // Send comment to Jira REST API
    const response = await fetch(
      `https://${process.env.JIRA_DOMAIN}.atlassian.net/rest/api/3/issue/${mapping.jiraIssueKey}/comment`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${process.env.JIRA_EMAIL}:${process.env.JIRA_API_TOKEN}`).toString('base64')}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          body: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: jiraCommentBody }]
              }
            ]
          }
        })
      }
    );

    if (response.ok) {
      // React with confirmation emoji
      await message.react('🔄');
    }
  } catch (err) {
    console.error(`[Sync] Failed to post comment to Jira:`, err);
  }
}

module.exports = { handleThreadMessage };
