"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyTelegramData = void 0;
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-explicit-any */
// Telegram auth verify function (Node.js)
const crypto_1 = __importDefault(require("crypto"));
const verifyTelegramData = (initData, botToken) => {
    try {
        const secret = crypto_1.default.createHash("sha256").update(botToken).digest();
        const parsed = new URLSearchParams(initData);
        const hash = parsed.get("hash");
        parsed.delete("hash");
        parsed.delete("signature");
        const dataCheckString = [...parsed.entries()]
            .sort()
            .map(([key, val]) => `${key}=${val}`)
            .join("\n");
        const hmac = crypto_1.default
            .createHmac("sha256", secret)
            .update(dataCheckString)
            .digest("hex");
        return hmac === hash;
    }
    catch (err) {
        console.error("❌ Telegram data verification error:", err);
        return false;
    }
};
exports.verifyTelegramData = verifyTelegramData;
