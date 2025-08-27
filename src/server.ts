/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
import mongoose from "mongoose";
import app from "./app";
import { Server } from "http";
import { envVars } from "./app/config/env";
import TelegramBot from "node-telegram-bot-api";
import axios from "axios";

// const token = "7749044623:AAFjdNYftx4_FCASaSsaKEcDon9tKOPYPf8";
// const WEBAPP_URL = "https://428852ae88b6.ngrok-free.app"; // ✅ your mini app URL
// const bot = new TelegramBot(token, { polling: true });

let server: Server;

/** 🔸 Handle Uncaught Exception */
process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
  process.exit(1);
});

/** 🔹 Main server bootstrap */
const main = async () => {
  try {
    // ✅ MongoDB connect
    await mongoose.connect(envVars.DB_URL);
    console.log("✅ Database connected");

    // ✅ Start Express server
    server = app.listen(envVars.PORT, () => {
      console.log(`🚀 Server is running on port ${envVars.PORT}`);
    });

    // // ✅ Setup Telegram Bot logic
    // setupTelegramBot();
    // setBotName();

    // // ✅ Set persistent bottom menu button: "Play"
    // await setPersistentMenuButton();

    // ✅ Optional: Seed admin
    // await adminSeed();
  } catch (error) {
    console.error("❌ Startup Error:", error);
  }
};

/** 🔹 Setup Telegram bot commands */
// function setupTelegramBot() {
//   // Start command
//   bot.onText(/\/start/, (msg) => {
//     const chatId = msg.chat.id;

//     bot.sendMessage(chatId, "🚀 Welcome to the Mini App!", {
//       reply_markup: {
//         inline_keyboard: [
//           [
//             {
//               text: "🚀 Open Mini App",
//               web_app: { url: WEBAPP_URL },
//             },
//           ],
//         ],
//       },
//     });
//   });

//   // Optional: Other commands or message handlers
// }

// function setBotName() {
//   bot.onText(/\/start/, (msg) => {
//     const chatId = msg.chat.id;

//     bot.sendMessage(chatId, "Open App", {
//       reply_markup: {
//         inline_keyboard: [
//           [
//             {
//               text: "Open Real App",
//               web_app: {
//                 url: WEBAPP_URL, // 🟢 আপনার Mini App URL এখানে বসান
//               },
//             },
//           ],
//         ],
//       },
//     });
//   });
// }

// /** 🔹 Set Persistent Menu Button (Bottom "Play" Button) */
// async function setPersistentMenuButton() {
//   try {
//     const res = await axios.post(
//       `https://api.telegram.org/bot${token}/setChatMenuButton`,
//       {
//         menu_button: {
//           type: "web_app",
//           text: "Play", // This will appear as the button text
//           web_app: {
//             url: WEBAPP_URL,
//           },
//         },
//       }
//     );
//     console.log("✅ Chat menu button set:", res.data);
//   } catch (error) {
//     console.log(error);
//   }
// }

// 🔹 Run everything
main();

/** 🔻 Handle unhandled Promise rejection */
process.on("unhandledRejection", (err: any) => {
  console.error("❌ Unhandled Rejection:", err);
  if (server) {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(1);
    });
  }
});

/** 🔻 Graceful shutdown */
const gracefulShutdown = async () => {
  console.log("🔻 Shutting down...");
  if (server) {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  }
};

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);
