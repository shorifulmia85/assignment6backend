import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { statsServices } from "./service";

const getAnalytics = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  const result = await statsServices.getAnalytics(userId);
  sendResponse(res, {
    success: true,
    statusCode: StatusCodes.OK,
    message: "Analytics get successful",
    data: result,
  });
});
export const statsController = { getAnalytics };
