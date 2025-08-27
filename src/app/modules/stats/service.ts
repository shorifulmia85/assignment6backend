import { Role } from "../auth/auth.interface";
import { User } from "../auth/auth.model";
import { adminAnalytics } from "./adminAnalytics";
import { getDriverMiniPlusAnalytics } from "./driverAnalytics";
import { getRiderMiniPlusAnalytics } from "./riderAnalytics";

const getAnalytics = async (userId: string) => {
  const user = await User.findById(userId);
  if (user?.role === Role.ADMIN) {
    return adminAnalytics();
  }

  if (user?.role === Role.DRIVER) {
    return getDriverMiniPlusAnalytics(user?._id);
  }

  if (user?.role === Role.RIDER) {
    return getRiderMiniPlusAnalytics(user?._id);
  }
};

export const statsServices = { getAnalytics };
