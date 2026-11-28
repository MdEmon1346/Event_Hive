import { Router } from "express";
import { signup, login } from "./auth.controller";
import { validateBody } from "../../middleware/validate.middleware";
import { signupSchema, loginSchema } from "./auth.schema";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();
router.post("/signup", validateBody(signupSchema), asyncHandler(signup));
router.post("/login", validateBody(loginSchema), asyncHandler(login));
export default router;
