"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramRoutes = void 0;
const express_1 = require("express");
const controller_1 = require("./controller");
const router = (0, express_1.Router)();
router.post("/auth", controller_1.TelegramController.createTelegramUser);
exports.TelegramRoutes = router;
