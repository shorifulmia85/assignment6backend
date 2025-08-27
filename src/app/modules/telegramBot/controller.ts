import { Request, Response } from "express";
import { verifyTelegramData } from "../../utils/verifyTelegramData";

const token = "7749044623:AAFjdNYftx4_FCASaSsaKEcDon9tKOPYPf8";

export const createTelegramUser = async (req: Request, res: Response) => {
  const { initData } = req.body;

  //   const isValid = verifyTelegramData(initData, token);
  //   if (!isValid) {
  //     console.log("invalid token ");
  //   }
};
export const TelegramController = { createTelegramUser };
