import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { StatusCodes } from "http-status-codes";
import { driverService } from "./driver.service";

const pendingDriver = catchAsync(async (req: Request, res: Response) => {
  const result = await driverService.pendingDriver();
  sendResponse(res, {
    success: true,
    statusCode: StatusCodes.OK,
    message: `get pending driver successful`,
    data: result,
  });
});
const approvedDriverStatus = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.id;
  const result = await driverService.approvedDriverStatus(userId, req.body);
  sendResponse(res, {
    success: true,
    statusCode: StatusCodes.OK,
    message: `approved successful`,
    data: result,
  });
});
const setAvailable = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user?.userId;

  const result = await driverService.setAvailable(userId);
  sendResponse(res, {
    success: true,
    statusCode: StatusCodes.OK,
    message: `Status update successful`,
    data: result,
  });
});
export const driverController = {
  approvedDriverStatus,
  setAvailable,
  pendingDriver,
};
