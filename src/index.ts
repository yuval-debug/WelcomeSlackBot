import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

// 1. SECRET CODEWORD
app.message(/\bpineapple\b/i, async ({ message, say }) => {
  if (message.subtype === "bot_message" || !("user" in message) || !message.user) {
    return;
  }

  await say({
    thread_ts: message.ts,
    text: `Psst <@${message.user}>—you found the secret codeword! 🍍`,
  });
});

(async () => {
  app.event("member_joined_channel", async ({ event, say, client }) => {
    if (event.channel === process.env.Channel_ID) {
      const posted = await say("Hi");

      // 2. AUTO REACTION
      if (posted?.ts && posted?.channel) {
        await client.reactions.add({
          channel: posted.channel,
          timestamp: posted.ts,
          name: "wave",
        });
      }
    }
  });

  await app.start(process.env.PORT || 3000);

  app.logger.info("your slack bot is running");
})();