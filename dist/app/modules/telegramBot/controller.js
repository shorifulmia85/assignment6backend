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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramController = exports.createTelegramUser = void 0;
const token = "7749044623:AAFjdNYftx4_FCASaSsaKEcDon9tKOPYPf8";
const createTelegramUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { initData } = req.body;
    //   const isValid = verifyTelegramData(initData, token);
    //   if (!isValid) {
    //     console.log("invalid token ");
    //   }
});
exports.createTelegramUser = createTelegramUser;
exports.TelegramController = { createTelegramUser: exports.createTelegramUser };
