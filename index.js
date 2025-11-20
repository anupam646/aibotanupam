require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');
const OpenAI = require('openai');

// Discord Client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

// OpenAI Client
const ai = new OpenAI({ apiKey: process.env.OPENAI_KEY });

const allowedChannel = process.env.AI_CHANNEL_ID;

client.once('ready', () => {
  console.log(`Bot logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  const isDM = !message.guild;      

  // --- SERVER LOGIC ---
  if (!isDM) {
    if (message.channel.id !== allowedChannel) return;
  }

  try {
    let thinking = null;

    // Show "Thinking…" only in server
    if (!isDM) {
      thinking = await message.reply("🤖 Thinking…");
    }

    // Ask AI
    const response = await ai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: message.content }
      ]
    });

    const replyText = response.choices[0].message.content;

    // --- SERVER REPLY ---
    if (!isDM) {
      await thinking.edit(replyText);
    }

    // --- DM REPLY ALWAYS ---
    await message.author.send(`🧠 **Your AI reply:**\n${replyText}`);

  } catch (err) {
    console.error(err);
    if (!isDM) message.reply("❌ AI error!");
  }
});

client.login(process.env.DISCORD_TOKEN);
