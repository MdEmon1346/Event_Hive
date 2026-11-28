import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import * as controller from "./event.controller";
import { createEventSchema, updateEventSchema } from "./event.schema";

const router = Router();
router.post("/", authenticate, authorize("organizer"), validateBody(createEventSchema), asyncHandler(controller.createEvent));
router.get("/", asyncHandler(controller.getEvents));
router.get("/:id", asyncHandler(controller.getEvent));
router.patch("/:id", authenticate, authorize("organizer"), validateBody(updateEventSchema), asyncHandler(controller.updateEvent));
router.delete("/:id", authenticate, authorize("organizer"), asyncHandler(controller.deleteEvent));
export default router;
