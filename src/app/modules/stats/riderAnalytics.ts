/* eslint-disable @typescript-eslint/consistent-type-definitions */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { PipelineStage, Types } from "mongoose";
import { Rides } from "../rides/rides.model";

export type RiderMiniPlus = {
  totalRides: number;
  completed: number;
  cancelled: number;
  ongoing: number;
  totalSpent: number;
  lastRideAt: Date | null;

  avgFare: number;
  avgDistance: number;
  totalDistance: number;
  uniqueDrivers: number;
  completionRate: number;
};

export async function getRiderMiniPlusAnalytics(
  riderId: string
): Promise<RiderMiniPlus> {
  if (!Types.ObjectId.isValid(riderId)) {
    return {
      totalRides: 0,
      completed: 0,
      cancelled: 0,
      ongoing: 0,
      totalSpent: 0,
      lastRideAt: null,
      avgFare: 0,
      avgDistance: 0,
      totalDistance: 0,
      uniqueDrivers: 0,
      completionRate: 0,
    };
  }

  const match = { riderId: new Types.ObjectId(riderId) };

  const pipeline: PipelineStage[] = [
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

        ongoing: {
          $sum: {
            $cond: [
              {
                $in: [
                  "$status",
                  ["requested", "accepted", "picked_up", "in_transit"],
                ],
              },
              1,
              0,
            ],
          },
        },

        totalSpent: {
          $sum: {
            $cond: [
              { $eq: ["$status", "completed"] },
              { $ifNull: ["$fare", 0] },
              0,
            ],
          },
        },

        avgFare: { $avg: "$fare" },
        avgDistance: { $avg: "$distance" },
        totalDistance: { $sum: { $ifNull: ["$distance", 0] } },

        uniqueDriversSet: { $addToSet: "$driverId" },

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

        totalSpent: { $ifNull: ["$totalSpent", 0] },
        avgFare: { $ifNull: ["$avgFare", 0] },
        avgDistance: { $ifNull: ["$avgDistance", 0] },
        totalDistance: { $ifNull: ["$totalDistance", 0] },

        uniqueDrivers: {
          $size: { $setDifference: ["$uniqueDriversSet", [null]] },
        },

        completionRatePct: {
          $cond: [
            { $gt: ["$totalRides", 0] },
            { $multiply: [{ $divide: ["$completed", "$totalRides"] }, 100] },
            0,
          ],
        },
      },
    },
  ];

  const [doc] = await Rides.aggregate<RiderMiniPlus>(pipeline);
  return (
    doc ?? {
      totalRides: 0,
      completed: 0,
      cancelled: 0,
      ongoing: 0,
      totalSpent: 0,
      lastRideAt: null,
      avgFare: 0,
      avgDistance: 0,
      totalDistance: 0,
      uniqueDrivers: 0,
      completionRate: 0,
    }
  );
}
