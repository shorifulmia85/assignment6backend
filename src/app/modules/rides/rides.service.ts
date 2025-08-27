import { StatusCodes } from "http-status-codes";
import { AppError } from "../../errors/appError";
import { getFare } from "../../utils/calculateFare";
import {
  getAddressFromCoordinates,
  getDistanceMatrix,
} from "../../utils/mapApi";
import { IRides, IRidesStatus } from "./rides.interface";
import { checkUserIsValid } from "../../utils/checkUserIsValid";
import { Rides } from "./rides.model";
import { Driver, User } from "../auth/auth.model";
import { Role } from "../auth/auth.interface";
import { updateRideTimes } from "../../utils/updateRideTImeStamp";
import { driverUpdateRide } from "./serviceHelper";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { Types } from "mongoose";

const requestRide = async (userId: string, payload: IRides) => {
  const otherRunningRide = await Rides.findOne({
    riderId: userId,
    status: { $nin: ["completed", "cancelled"] },
  }).limit(1);

  if (otherRunningRide) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      `You already have an ride and status ${otherRunningRide.status.toUpperCase()}...Please wait for complete.`
    );
  }
  const user = await checkUserIsValid("_id", userId);
  const durationAndTime = await getDistanceMatrix(payload);

  if (!durationAndTime) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Please try again later.");
  }

  // reserving pick up address
  const pickUpAddress = await getAddressFromCoordinates(
    payload.pickup.lat,
    payload.pickup.lng
  );
  // reserving destination up address
  const destinationAddress = await getAddressFromCoordinates(
    payload.destination.lat,
    payload.destination.lng
  );

  //   calculate total fare
  const totalFare = getFare(durationAndTime);

  const payloadDetails: IRides = {
    ...payload,
    riderId: new Types.ObjectId(user._id),
    fare: totalFare,
    pickup_address: {
      label: pickUpAddress,
    },
    destinationAddress: {
      label: destinationAddress,
    },
    distance: durationAndTime?.distance,
    estimatedRideTime: durationAndTime?.duration / 60,
  };

  const ride = await Rides.create(payloadDetails);
  await User.findByIdAndUpdate(userId, { $push: { ride: ride?._id } });
  return ride;
};

const getMyRides = async (userId: string) => {
  const user = await User.findById(userId);

  let myRides;
  if (user?.role === Role.RIDER) {
    myRides = await Rides.find({ riderId: userId });
  } else if (user?.role === Role.DRIVER) {
    myRides = await Rides.find({ driverId: userId });
  } else {
    throw new AppError(StatusCodes.FORBIDDEN, "Invalid role");
  }

  return myRides;
};
export const getAllRides = async (
  userId: string,
  query: Record<string, string>
) => {
  const user = await User.findById(userId);

  let baseQuery = Rides.find();

  if (user?.role === Role.DRIVER) {
    const driver = await Driver.findOne({ userId: user?._id });

    if (!driver || !driver.isApproved || !driver.isAvailable) {
      throw new AppError(
        StatusCodes.BAD_REQUEST,
        "Please verify your account and set availability to Online, then try again"
      );
    }

    baseQuery = baseQuery.where({ status: "requested" });
  }

  const queryBuilder = new QueryBuilder(baseQuery, query);
  const ridesData = queryBuilder.filter().dateRange().paginate();

  if (user?.role === Role.DRIVER) {
    const [data, meta] = await Promise.all([
      ridesData
        .build()
        .select("-pickup -destination -riderId")
        .populate("riderId", "name"),
      queryBuilder.getMeta(),
    ]);
    return { data, meta };
  }

  // Rider/Admin: default behavior
  const [data, meta] = await Promise.all([
    ridesData.build(),
    queryBuilder.getMeta(),
  ]);
  return { data, meta };
};

const updateRide = async (userId: string, rideId: string, status: string) => {
  const user = await User.findById(userId);

  //   status lowercase
  const normalizedStatus = status.toLowerCase() as IRidesStatus;

  //   find ride
  const ride = await Rides.findById(rideId);
  if (!ride) {
    throw new AppError(StatusCodes.NOT_FOUND, "Ride not found");
  }

  // if user is driver
  //**************

  if (status && user?.role === Role.DRIVER) {
    if (ride.status === "completed") {
      throw new AppError(StatusCodes.BAD_REQUEST, "Already completed");
    }
    await driverUpdateRide(normalizedStatus, rideId, userId);
  }

  //   if user is rider
  if (status && user?.role === Role.RIDER) {
    if (normalizedStatus !== "cancelled") {
      throw new AppError(StatusCodes.BAD_REQUEST, "invalid request");
    }
    const ride = await Rides.findById(rideId);
    if (ride?.status !== "requested") {
      throw new AppError(
        StatusCodes.BAD_REQUEST,
        `You can't cancelled ride.Your ride status ${ride?.status}`
      );
    }

    ride.status = normalizedStatus;
    ride.rideTimeStamps.cancelledAt = new Date();
    ride.rideTimeStamps.completedAt = new Date();
    await ride.save();
  }

  //   if user is admin
  ride.status = normalizedStatus;
  await updateRideTimes(rideId, normalizedStatus);
  await ride.save();
};

const getSingleRide = async (id: string, user: string) => {
  const isUser = await User.findById(user);

  if (isUser?.role === Role.RIDER) {
    return await Rides.findOne({ _id: id, riderId: user }).populate({
      path: "driverId",
      select: "name phoneNumber -_id",
    });
  }
  if (isUser?.role === Role.DRIVER) {
    return await Rides.findOne({ _id: id, driverId: user });
  }
  const ride = await Rides.findById(id)
    .populate({
      path: "riderId",
      select: "-password",
    })
    .populate({
      path: "driverId",
      select: "-password",
    });
  if (!ride) {
    throw new AppError(StatusCodes.NOT_FOUND, "Ride not found");
  }

  if (!ride) {
    throw new AppError(StatusCodes.NOT_FOUND, "Ride not found");
  }

  return ride;
};
export const ridesServices = {
  requestRide,
  getMyRides,
  getAllRides,
  updateRide,
  getSingleRide,
};
