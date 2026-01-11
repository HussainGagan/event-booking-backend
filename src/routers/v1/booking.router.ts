import express from "express";
import { bookingController } from "../../controllers/booking.controller";
import { validateRequestBody } from "../../validators";
import { createBookingSchema } from "../../validators/booking.validator";
import { authenticate, authorize } from "../../middlewares/auth.middleware";

const bookingRouter = express.Router();

bookingRouter.use(authenticate, authorize("customer"));

bookingRouter.post(
  "/",
  validateRequestBody(createBookingSchema),
  bookingController.create
);

bookingRouter.get("/", bookingController.findAll);

bookingRouter.get("/:id", bookingController.findById);

export default bookingRouter;
