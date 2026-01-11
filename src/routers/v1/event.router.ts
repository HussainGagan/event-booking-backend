import express from "express";
import { eventController } from "../../controllers/event.controller";
import { validateRequestBody } from "../../validators";
import {
  createEventSchema,
  updateEventSchema,
} from "../../validators/event.validator";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const eventRouter = express.Router();

// Public routes
eventRouter.get("/", eventController.findAll);
eventRouter.get("/:id", eventController.findById);

// Protected routes (organizer only)
eventRouter.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateRequestBody(createEventSchema),
  eventController.create
);

eventRouter.put(
  "/:id",
  authenticate,
  authorize("organizer"),
  validateRequestBody(updateEventSchema),
  eventController.update
);

eventRouter.delete(
  "/:id",
  authenticate,
  authorize("organizer"),
  eventController.delete
);

export default eventRouter;
