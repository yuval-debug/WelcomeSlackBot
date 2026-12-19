import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

// 1. SECRET CODEWORD: 
app.message(/\bpineapple\b/i, async ({ message, say }) => {
  if (message.subtype === "bot_message" || !("user" in message) || !message.user) {
    return;
  }

  await say({
    thread_ts: message.ts,
    text: `Psst <@${message.user}>—has found the secret codeword! 🍍`,
  });
});

(async () => {
  app.event("member_joined_channel", async ({ event, say }) => {
    if (event.channel === process.env.Channel_ID) {
      await say("Hi");
    }
  });

  // 2. ROCK PAPER SCISSORS SLASH COMMAND: 
  app.command("/rps", async ({ command, ack, say }) => {
    await ack();

    const choices = ["rock", "paper", "scissors"] as const;
    type Choice = (typeof choices)[number];

    const userChoice = command.text.trim().toLowerCase() as Choice;

    if (!choices.includes(userChoice)) {
      await say({
        channel: command.channel_id,
        text: `Pick **rock**, **paper**, or **scissors**! Example: \`/rps rock\``,
      });
      return;
    }

    const botChoice = choices[Math.floor(Math.random() * choices.length)];

    const beats: Record<Choice, Choice> = {
      rock: "scissors",
      paper: "rock",
      scissors: "paper",
    };

    const emoji: Record<Choice, string> = {
      rock: "🪨",
      paper: "📄",
      scissors: "✂️",
    };

    let outcome = "It's a tie!";
    if (beats[userChoice] === botChoice) {
      outcome = `<@${command.user_id}> wins! 🎉`;
    } else if (beats[botChoice] === userChoice) {
      outcome = "I win! 😎";
    }

    await say({
      channel: command.channel_id,
      text: `<@${command.user_id}> picked ${emoji[userChoice]} **${userChoice}** vs my ${emoji[botChoice]} **${botChoice}** — ${outcome}`,
    });
  });

  await app.start(process.env.PORT || 3000);

  app.logger.info("your slack bot is running");
})();