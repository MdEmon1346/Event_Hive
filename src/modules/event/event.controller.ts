import { RequestHandler } from "express";
import * as service from "./event.service";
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

export const createEvent: RequestHandler = async (req, res) => {
  const data = await service.createEvent(req.body, req.user!.id);
  res
    .status(201)
    .json({ success: true, message: "Event created successfully", data });
};
export const getEvents: RequestHandler = async (req, res) => {
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;
  const data = await service.getEvents(search);
  res.json({ success: true, message: "Events retrieved successfully", data });
};
export const getEvent: RequestHandler = async (req, res) => {
  const data = await service.getEvent(parseId(req.params.id));
  res.json({ success: true, message: "Event retrieved successfully", data });
};
export const updateEvent: RequestHandler = async (req, res) => {
  const data = await service.updateEvent(
    parseId(req.params.id),
    req.user!.id,
    req.body,
  );
  res.json({ success: true, message: "Event updated successfully", data });
};
export const deleteEvent: RequestHandler = async (req, res) => {
  await service.deleteEvent(parseId(req.params.id), req.user!.id);
  res.json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};
