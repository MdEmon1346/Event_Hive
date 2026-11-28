import { RequestHandler } from "express";
import { ZodSchema } from "zod";
import { AppError } from "../utils/AppError";

export const validateBody = (schema: ZodSchema): RequestHandler => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(new AppError(400, "Validation Error", result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }))));
  }
  req.body = result.data;
  next();
};
