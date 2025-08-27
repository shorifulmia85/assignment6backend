"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
const mongoose_1 = __importDefault(require("mongoose"));
const app_1 = __importDefault(require("./app"));
const env_1 = require("./app/config/env");
// const token = "7749044623:AAFjdNYftx4_FCASaSsaKEcDon9tKOPYPf8";
// const WEBAPP_URL = "https://428852ae88b6.ngrok-free.app"; // ✅ your mini app URL
// const bot = new TelegramBot(token, { polling: true });
let server;
/** 🔸 Handle Uncaught Exception */
process.on("uncaughtException", (err) => {
    console.error("❌ Uncaught Exception:", err);
    process.exit(1);
});
/** 🔹 Main server bootstrap */
const main = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // ✅ MongoDB connect
        yield mongoose_1.default.connect(env_1.envVars.DB_URL);
        console.log("✅ Database connected");
        // ✅ Start Express server
        server = app_1.default.listen(env_1.envVars.PORT, () => {
            console.log(`🚀 Server is running on port ${env_1.envVars.PORT}`);
        });
        // // ✅ Setup Telegram Bot logic
        // setupTelegramBot();
        // setBotName();
        // // ✅ Set persistent bottom menu button: "Play"
        // await setPersistentMenuButton();
        // ✅ Optional: Seed admin
        // await adminSeed();
    }
    catch (error) {
        console.error("❌ Startup Error:", error);
    }
});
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
process.on("unhandledRejection", (err) => {
    console.error("❌ Unhandled Rejection:", err);
    if (server) {
        server.close(() => __awaiter(void 0, void 0, void 0, function* () {
            yield mongoose_1.default.disconnect();
            process.exit(1);
        }));
    }
});
/** 🔻 Graceful shutdown */
const gracefulShutdown = () => __awaiter(void 0, void 0, void 0, function* () {
    console.log("🔻 Shutting down...");
    if (server) {
        server.close(() => __awaiter(void 0, void 0, void 0, function* () {
            yield mongoose_1.default.disconnect();
            process.exit(0);
        }));
    }
});
process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);
