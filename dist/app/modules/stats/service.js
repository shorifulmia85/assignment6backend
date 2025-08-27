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
exports.statsServices = void 0;
const auth_interface_1 = require("../auth/auth.interface");
const auth_model_1 = require("../auth/auth.model");
const adminAnalytics_1 = require("./adminAnalytics");
const driverAnalytics_1 = require("./driverAnalytics");
const riderAnalytics_1 = require("./riderAnalytics");
const getAnalytics = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield auth_model_1.User.findById(userId);
    if ((user === null || user === void 0 ? void 0 : user.role) === auth_interface_1.Role.ADMIN) {
        return (0, adminAnalytics_1.adminAnalytics)();
    }
    if ((user === null || user === void 0 ? void 0 : user.role) === auth_interface_1.Role.DRIVER) {
        return (0, driverAnalytics_1.getDriverMiniPlusAnalytics)(user === null || user === void 0 ? void 0 : user._id);
    }
    if ((user === null || user === void 0 ? void 0 : user.role) === auth_interface_1.Role.RIDER) {
        return (0, riderAnalytics_1.getRiderMiniPlusAnalytics)(user === null || user === void 0 ? void 0 : user._id);
    }
});
exports.statsServices = { getAnalytics };
