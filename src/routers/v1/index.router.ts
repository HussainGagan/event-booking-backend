import express from "express";
import pingRouter from "./ping.router";

import authRouter from "./auth.router";
import eventRouter from "./event.router";
import bookingRouter from "./booking.router";

const v1Router = express.Router();

v1Router.use("/ping", pingRouter);
v1Router.use("/auth", authRouter);
v1Router.use("/events", eventRouter);
v1Router.use("/bookings", bookingRouter);

export default v1Router;
