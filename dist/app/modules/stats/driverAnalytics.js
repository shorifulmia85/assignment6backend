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
exports.getDriverMiniPlusAnalytics = getDriverMiniPlusAnalytics;
/* eslint-disable @typescript-eslint/consistent-type-definitions */
/* eslint-disable @typescript-eslint/no-explicit-any */
const mongoose_1 = require("mongoose");
const rides_model_1 = require("../rides/rides.model");
function getDriverMiniPlusAnalytics(driverId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!mongoose_1.Types.ObjectId.isValid(driverId)) {
            return {
                totalRides: 0,
                completed: 0,
                cancelled: 0,
                ongoing: 0,
                earnings: 0,
                lastRideAt: null,
                avgFare: 0,
                avgDistance: 0,
                totalDistance: 0,
                uniqueRiders: 0,
                completionRate: 0,
            };
        }
        const match = { driverId: new mongoose_1.Types.ObjectId(driverId) };
        const pipeline = [
            { $match: match },
            {
                $group: {
                    _id: null,
                    totalRides: { $sum: 1 },
                    completed: {
                        $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
                    },
                    cancelled: {
                        $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
                    },
                    // accepted/picked_up/in_transit → ongoing
                    ongoing: {
                        $sum: {
                            $cond: [
                                { $in: ["$status", ["accepted", "picked_up", "in_transit"]] },
                                1,
                                0,
                            ],
                        },
                    },
                    // earnings only for completed
                    earnings: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "completed"] },
                                { $ifNull: ["$fare", 0] },
                                0,
                            ],
                        },
                    },
                    // averages & sums
                    avgFare: { $avg: "$fare" },
                    avgDistance: { $avg: "$distance" },
                    totalDistance: { $sum: { $ifNull: ["$distance", 0] } },
                    // unique riders
                    uniqueRidersSet: { $addToSet: "$riderId" },
                    lastRideAt: { $max: "$createdAt" },
                },
            },
            {
                $project: {
                    _id: 0,
                    totalRides: 1,
                    completed: 1,
                    cancelled: 1,
                    ongoing: 1,
                    lastRideAt: 1,
                    earnings: { $ifNull: ["$earnings", 0] },
                    avgFare: { $ifNull: ["$avgFare", 0] },
                    avgDistance: { $ifNull: ["$avgDistance", 0] },
                    totalDistance: { $ifNull: ["$totalDistance", 0] },
                    uniqueRiders: {
                        $size: { $setDifference: ["$uniqueRidersSet", [null]] },
                    },
                    completionRate: {
                        $cond: [
                            { $gt: ["$totalRides", 0] },
                            { $divide: ["$completed", "$totalRides"] },
                            0,
                        ],
                    },
                },
            },
        ];
        const [doc] = yield rides_model_1.Rides.aggregate(pipeline);
        return (doc !== null && doc !== void 0 ? doc : {
            totalRides: 0,
            completed: 0,
            cancelled: 0,
            ongoing: 0,
            earnings: 0,
            lastRideAt: null,
            avgFare: 0,
            avgDistance: 0,
            totalDistance: 0,
            uniqueRiders: 0,
            completionRate: 0,
        });
    });
}
