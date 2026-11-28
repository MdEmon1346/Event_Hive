import { RequestHandler } from "express";
import * as service from "./booking.service";
import { AppError } from "../../utils/AppError";

const parseId = (value: string | string[]): number => {
  if (typeof value !== "string") {
    throw new AppError(400, "Invalid id");
  }

  const id = Number(value);

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(400, "Invalid id");
  }

  return id;
};

export const createBooking: RequestHandler = async (req, res) => {
  const data = await service.createBooking(
    req.body.event_id,
    req.body.tickets_booked,
    req.user!.id,
  );
  res
    .status(201)
    .json({ success: true, message: "Tickets booked successfully", data });
};
export const getBookings: RequestHandler = async (req, res) => {
  const data = await service.getBookings(req.user!.id);
  res.json({ success: true, message: "Bookings retrieved successfully", data });
};
export const cancelBooking: RequestHandler = async (req, res) => {
  const data = await service.cancelBooking(
    parseId(req.params.id),
    req.user!.id,
  );
  res.json({ success: true, message: "Booking cancelled successfully", data });
};
