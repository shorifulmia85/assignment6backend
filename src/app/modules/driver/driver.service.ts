import { StatusCodes } from "http-status-codes";
import { AppError } from "../../errors/appError";
import { checkUserIsValid } from "../../utils/checkUserIsValid";
import { Driver } from "../auth/auth.model";
import { DriverStatus } from "../auth/auth.interface";

const pendingDriver = async () => {
  const pending = await Driver.find({ isApproved: "PENDING" })

    .populate({
      path: "userId",
      select: "-password",
    })
    .sort({ createdAt: -1 })
    .lean();

  if (pending.length === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, "No pending drivers");
  }
  return pending;
};

const approvedDriverStatus = async (userId: string, payload: DriverStatus) => {
  const user = await checkUserIsValid("_id", userId);

  const driver = await Driver.findOne({ userId: user?._id });
  if (!driver) {
    throw new AppError(
      StatusCodes.NOT_FOUND,
      "Your vehicle details incomplete...please contact our support team"
    );
  }

  driver.isApproved = payload;
  await driver.save();
};

const setAvailable = async (userId: string) => {
  const updated = await Driver.findOneAndUpdate(
    { userId },
    [{ $set: { isAvailable: { $not: "$isAvailable" } } }],
    { new: true }
  ).select("isAvailable");

  if (!updated) {
    throw new AppError(StatusCodes.NOT_FOUND, "Driver not found");
  }
  return updated.isAvailable; // true/false
};

export const driverService = {
  approvedDriverStatus,
  setAvailable,
  pendingDriver,
};
