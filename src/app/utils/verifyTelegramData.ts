/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-explicit-any */
// Telegram auth verify function (Node.js)
import crypto from "crypto";

export const verifyTelegramData = (
  initData: string,
  botToken: string
): boolean => {
  try {
    const secret = crypto.createHash("sha256").update(botToken).digest();
    const parsed = new URLSearchParams(initData);

    const hash = parsed.get("hash");
    parsed.delete("hash");
    parsed.delete("signature");

    const dataCheckString = [...parsed.entries()]
      .sort()
      .map(([key, val]) => `${key}=${val}`)
      .join("\n");

    const hmac = crypto
      .createHmac("sha256", secret)
      .update(dataCheckString)
      .digest("hex");

    return hmac === hash;
  } catch (err) {
    console.error("❌ Telegram data verification error:", err);
    return false;
  }
};
