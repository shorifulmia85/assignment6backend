/* eslint-disable @typescript-eslint/consistent-type-definitions */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { PipelineStage, Types } from "mongoose";
import { Rides } from "../rides/rides.model";

export type DriverMiniPlus = {
  totalRides: number;
  completed: number;
  cancelled: number;
  ongoing: number; // accepted + picked_up + in_transit
  earnings: number; // sum(fare) for completed rides
  lastRideAt: Date | null;

  avgFare: number;
  avgDistance: number;
  totalDistance: number; // sum(distance)
  uniqueRiders: number; // distinct riderId
  completionRate: number; // completed / totalRides
};

export async function getDriverMiniPlusAnalytics(
  driverId: string
): Promise<DriverMiniPlus> {
  if (!Types.ObjectId.isValid(driverId)) {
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

  const match = { driverId: new Types.ObjectId(driverId) };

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

  const [doc] = await Rides.aggregate<DriverMiniPlus>(pipeline);
  return (
    doc ?? {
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
    }
  );
}
