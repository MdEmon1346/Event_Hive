import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header) return next(new AppError(401, "Authentication token is required"));
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : header.trim();
  if (!token) return next(new AppError(401, "Invalid authentication token"));
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    if (typeof decoded.id !== "number" ||
        (decoded.role !== "attendee" && decoded.role !== "organizer")) {
      return next(new AppError(401, "Invalid authentication token"));
    }
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired authentication token"));
  }
};

export const authorize = (...roles: Array<"attendee" | "organizer">): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(new AppError(401, "Authentication token is required"));
    if (!roles.includes(req.user.role)) return next(new AppError(403, "You do not have permission"));
    next();
  };
