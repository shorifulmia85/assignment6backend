import { PipelineStage } from "mongoose";
import { Driver, User } from "../auth/auth.model";
import { Rides } from "../rides/rides.model";

export const adminAnalytics = async () => {
  const ridesPipeline: PipelineStage[] = [
    { $match: {} },
    {
      $facet: {
        kpis: [
          {
            $group: {
              _id: null,
              totalRides: { $sum: 1 },
              completedRides: {
                $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
              },
              cancelledRides: {
                $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
              },
              revenue: {
                $sum: {
                  $cond: [{ $eq: ["$status", "completed"] }, "$fare", 0],
                },
              },
              sumFare: { $sum: "$fare" },
              sumDistance: { $sum: "$distance" },
              uniqueDrivers: { $addToSet: "$driverId" },
              uniqueRiders: { $addToSet: "$riderId" },
              lastRideAt: { $max: "$createdAt" },
            },
          },
          {
            $project: {
              _id: 0,
              totalRides: 1,
              completedRides: 1,
              cancelledRides: 1,
              revenue: 1,
              lastRideAt: 1,
              avgFare: {
                $cond: [
                  { $gt: ["$totalRides", 0] },
                  { $divide: ["$sumFare", "$totalRides"] },
                  0,
                ],
              },
              avgDistance: {
                $cond: [
                  { $gt: ["$totalRides", 0] },
                  { $divide: ["$sumDistance", "$totalRides"] },
                  0,
                ],
              },
              uniqueDrivers: {
                $size: { $setDifference: ["$uniqueDrivers", [null]] },
              },
              uniqueRiders: {
                $size: { $setDifference: ["$uniqueRiders", [null]] },
              },
              completionRate: {
                $cond: [
                  { $gt: ["$totalRides", 0] },
                  { $divide: ["$completedRides", "$totalRides"] },
                  0,
                ],
              },
            },
          },
        ],

        ridesByDay: [
          {
            $group: {
              _id: { $dateTrunc: { date: "$createdAt", unit: "day" } },
              rides: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $project: { _id: 0, date: "$_id", rides: 1 } },
        ],

        revenueByDay: [
          { $match: { status: "completed" } },
          {
            $group: {
              _id: { $dateTrunc: { date: "$createdAt", unit: "day" } },
              revenue: { $sum: "$fare" },
            },
          },
          { $sort: { _id: 1 } },
          { $project: { _id: 0, date: "$_id", revenue: 1 } },
        ],

        ridesByStatus: [
          { $group: { _id: "$status", count: { $sum: 1 } } },
          { $project: { _id: 0, status: "$_id", count: 1 } },
        ],

        driverActivityByDay: [
          {
            $group: {
              _id: { $dateTrunc: { date: "$createdAt", unit: "day" } },
              drivers: { $addToSet: "$driverId" },
            },
          },
          {
            $project: {
              date: "$_id",
              driversCount: {
                $size: { $setDifference: ["$drivers", [null]] },
              },
              _id: 0,
            },
          },
          { $sort: { date: 1 } },
        ],

        topDriversByEarnings: [
          { $match: { status: "completed", driverId: { $ne: null } } },
          {
            $group: {
              _id: "$driverId",
              earnings: { $sum: "$fare" },
              rides: { $sum: 1 },
            },
          },
          { $sort: { earnings: -1 } },
          { $limit: 5 },
          { $project: { driverId: "$_id", earnings: 1, rides: 1, _id: 0 } },
        ],
      },
    },
    {
      $project: {
        kpis: { $arrayElemAt: ["$kpis", 0] },
        ridesByDay: 1,
        revenueByDay: 1,
        ridesByStatus: 1,
        driverActivityByDay: 1,
        topDriversByEarnings: 1,
      },
    },
  ];

  // ---- Users pipeline (isDeleted বাদ) ----
  const usersPipeline = [
    { $match: { isDeleted: { $ne: true } } },
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: {
          $sum: { $cond: [{ $eq: ["$status", "ACTIVE"] }, 1, 0] },
        },
        blockedUsers: {
          $sum: { $cond: [{ $eq: ["$status", "BLOCKED"] }, 1, 0] },
        },
        riders: { $sum: { $cond: [{ $eq: ["$role", "RIDER"] }, 1, 0] } },
        drivers: { $sum: { $cond: [{ $eq: ["$role", "DRIVER"] }, 1, 0] } },
        admins: { $sum: { $cond: [{ $eq: ["$role", "ADMIN"] }, 1, 0] } },
        lastUserAt: { $max: "$createdAt" },
      },
    },
    {
      $project: {
        _id: 0,
        totalUsers: 1,
        activeUsers: 1,
        blockedUsers: 1,
        riders: 1,
        drivers: 1,
        admins: 1,
        lastUserAt: 1,
      },
    },
  ];

  // ---- Drivers pipeline (totals + earnings) ----
  const driversPipeline = [
    { $match: {} },
    {
      $group: {
        _id: null,
        totalDrivers: { $sum: 1 },
        approvedDrivers: {
          $sum: { $cond: [{ $eq: ["$isApproved", true] }, 1, 0] },
        },
        availableDrivers: {
          $sum: { $cond: [{ $eq: ["$isAvailable", true] }, 1, 0] },
        },
        driverTotalEarnings: {
          $sum: { $ifNull: ["$totalEarnings", 0] }, // Driver ডকে জমা থাকলে
        },
        lastDriverAt: { $max: "$updatedAt" },
      },
    },
    {
      $project: {
        _id: 0,
        totalDrivers: 1,
        approvedDrivers: 1,
        availableDrivers: 1,
        driverTotalEarnings: 1,
        lastDriverAt: 1,
      },
    },
  ];

  // ---- Run in parallel ----
  const [ridesAgg, usersAgg, driversAgg] = await Promise.all([
    Rides.aggregate(ridesPipeline).option({ allowDiskUse: true }),
    User.aggregate(usersPipeline),
    Driver.aggregate(driversPipeline),
  ]);

  const rides = ridesAgg?.[0] ?? {
    kpis: null,
    ridesByDay: [],
    revenueByDay: [],
    ridesByStatus: [],
    driverActivityByDay: [],
    topDriversByEarnings: [],
  };

  const users = usersAgg?.[0] ?? {
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    riders: 0,
    drivers: 0,
    admins: 0,
    lastUserAt: null,
  };

  const drivers = driversAgg?.[0] ?? {
    totalDrivers: 0,
    approvedDrivers: 0,
    availableDrivers: 0,
    driverTotalEarnings: 0,
    lastDriverAt: null,
  };

  return { rides, users, drivers };
};
