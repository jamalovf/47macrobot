const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

// This gives the cloud server a webpage to look at so it doesn't shut down your bot
app.get('/', (req, res) => res.send('47 Macro Market Bot is Online.'));
app.listen(port, () => console.log(`Heartbeat server listening on port ${port}`));

// ... [YOUR TELEGRAM BOT CODE GOES HERE] ...
const TelegramBot = require('node-telegram-bot-api');

// 1. Paste your bot token from BotFather here
const token = '8670732003:AAHA5JkfVU95ozKyBWG44SKQHJZWh6OWKgA'; 

// 2. Paste your live Vercel/Netlify HTTPS link here
const webAppUrl = 'https://47macromarket.vercel.app/'; 

const bot = new TelegramBot(token, { polling: true });

// --- THE 10-STEP QUESTIONNAIRE DATA ---
// We store the questions in an array to make the code clean and easily editable.
const questionnaire = [
  {
    text: "To calibrate your intelligence briefing, select your primary industry focus:",
    options: ["🌐 Global Finance & Banking", "💻 Technology & AI", "🏭 Energy & Infrastructure"]
  },
  {
    text: "Which global economic zone requires your most immediate attention?",
    options: ["🇺🇸 North America", "🇪🇺 European Union", "🌏 Asia-Pacific", "📈 Emerging Markets"]
  },
  {
    text: "Which macroeconomic indicator drives your strategic decisions?",
    options: ["🏦 Central Bank Policies", "🚢 Global Supply Chains", "⚖️ Trade & Tariffs"]
  },
  {
    text: "Select a frontier sector to monitor for market disruption:",
    options: ["🤖 Artificial Intelligence", "☀️ Renewable Energy", "⚙️ Advanced Manufacturing"]
  },
  {
    text: "What scale of enterprise is most relevant to your analysis?",
    options: ["🏢 Multinational Corporations", "🏬 Mid-Market Enterprises", "🚀 Venture & Startups"]
  },
  {
    text: "How do you prefer to consume intelligence?",
    options: ["📝 Bulleted Executive Summaries", "📊 Data-Driven Charts", "🔎 Deep-Dive Reports"]
  },
  {
    text: "What is your primary strategic objective?",
    options: ["📈 Growth & Expansion", "🛡️ Risk Mitigation", "⚙️ Operational Efficiency"]
  },
  {
    text: "Define your primary analytical time horizon:",
    options: ["📅 Quarterly Outlook (Short-term)", "📆 Annual Forecasts (Mid-term)", "🔭 Decadal Trends (Long-term)"]
  },
  {
    text: "Which traditional asset class do you track most closely?",
    options: ["🥇 Precious Metals (Gold/Silver)", "🏗️ Industrial Materials", "🌾 Agricultural Yields"]
  },
  {
    text: "Finally, configure your delivery frequency for push alerts:",
    options: ["⚡ Live Breaking Alerts", "☕ The Morning Digest", "📅 The Weekly Wrap-up"]
  }
];

// --- BOT LOGIC ---

// Step 1: The /start command initiates the sequence
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name || 'Executive';

  const introText = `Welcome, ${firstName}.\n\nInitializing the **47 Macro Market Profiling System**.\n\nPlease answer the following 10 prompts to curate your bespoke macroeconomic dashboard.\n\n*Step [1/10]*\n\n${questionnaire[0].text}`;
  
  // Generate buttons for Question 1. 
  // We pass 'step_1' as the callback data so the bot knows to load Question 2 next.
  const inlineKeyboard = questionnaire[0].options.map(option => {
    return [{ text: option, callback_data: 'step_1' }];
  });

  bot.sendMessage(chatId, introText, {
    parse_mode: 'Markdown',
    reply_markup: { inline_keyboard: inlineKeyboard }
  });
});

// Step 2: Handle all button clicks dynamically
bot.on('callback_query', (callbackQuery) => {
  const message = callbackQuery.message;
  const chatId = message.chat.id;
  const messageId = message.message_id;
  const data = callbackQuery.data; // e.g., 'step_1', 'step_2'

  // Extract the step number from the callback data
  if (data.startsWith('step_')) {
    const currentStepIndex = parseInt(data.split('_')[1]); // If data is 'step_1', index is 1

    // Check if we still have more questions to ask
    if (currentStepIndex < questionnaire.length) {
      const nextQuestion = questionnaire[currentStepIndex];
      
      const text = `*Step [${currentStepIndex + 1}/10]*\n\n${nextQuestion.text}`;
      
      // Generate buttons for the next question, telling it to load the step after that
      const inlineKeyboard = nextQuestion.options.map(option => {
        return [{ text: option, callback_data: `step_${currentStepIndex + 1}` }];
      });

      bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: inlineKeyboard }
      });

    } else {
      // If currentStepIndex == 10, we are done. Show the final launch screen!
      const finalText = `✅ **Configuration Complete**\n\nYour profile has been processed. The algorithm has sorted global feeds to match your strategic objectives.\n\nAccess your curated intelligence briefing below.`;
      
      bot.editMessageText(finalText, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [{ text: 'Launch Executive Briefing', web_app: { url: webAppUrl } }]
          ]
        }
      });
    }
  }

  // Answer the callback query so the button stops showing a loading spinner
  bot.answerCallbackQuery(callbackQuery.id);
});

console.log('🤖 Executive Profiling Bot is running...');