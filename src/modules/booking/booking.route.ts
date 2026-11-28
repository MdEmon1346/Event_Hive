import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import * as controller from "./booking.controller";
import { createBookingSchema } from "./booking.schema";

const router = Router();
router.use(authenticate);
router.post("/", validateBody(createBookingSchema), asyncHandler(controller.createBooking));
router.get("/", asyncHandler(controller.getBookings));
router.patch("/:id/cancel", asyncHandler(controller.cancelBooking));
export default router;
