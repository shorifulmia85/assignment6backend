import { StatusCodes } from "http-status-codes";
import { AppError } from "../../errors/appError";
import { Driver, User } from "../auth/auth.model";
import { checkUserIsValid } from "../../utils/checkUserIsValid";
import { IStatus } from "../auth/auth.interface";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { userSearchableFields } from "../../constants";

const getMe = async (userId: string) => {
  const user = await User.findById(userId).select("-password");
  if (user?.role === "DRIVER") {
    const driver = await Driver.findOne({ userId }).populate(
      "userId",
      "-password"
    );
    return driver;
  }
  return user;
};

const getAllUsers = async (query: Record<string, string>) => {
  const queryBuilder = new QueryBuilder(User.find(), query);
  const usersData = queryBuilder
    .filter()
    .search(userSearchableFields)
    .sort()
    .fields()
    .paginate();

  const [data, meta] = await Promise.all([
    usersData.build().select("-password -__v").lean(),

    queryBuilder.getMeta(),
  ]);

  return {
    data,
    meta,
  };
};
const getSingleUser = async (id: string) => {
  const user = await checkUserIsValid("_id", id);
  return user;
};

const userStatusUpdate = async (
  userId: string,
  status: { status: IStatus }
) => {
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new AppError(StatusCodes.NOT_FOUND, "User not found");
  }

  user.status = status.status;
  await user.save();

  return user;
};

export const userService = {
  getMe,
  getAllUsers,
  getSingleUser,
  userStatusUpdate,
};
