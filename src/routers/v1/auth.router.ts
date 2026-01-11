import express from "express";
import { authController } from "../../controllers/auth.controller";
import { validateRequestBody } from "../../validators";
import { registerSchema, loginSchema } from "../../validators/auth.validator";
import { authenticate } from "../../middlewares/auth.middleware";

const authRouter = express.Router();

authRouter.post(
  "/register",
  validateRequestBody(registerSchema),
  authController.register
);

authRouter.post(
  "/login",
  validateRequestBody(loginSchema),
  authController.login
);

authRouter.get("/me", authenticate, authController.getMe);

export default authRouter;
