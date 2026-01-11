import express from "express";
import { attachCorrelationIdMiddleware } from "./middlewares/correlation.middleware";
import { globalErrorHandler } from "./middlewares/error.middleware";
import v1Router from "./routers/v1/index.router";

const app = express();

app.use(express.json());
app.use(attachCorrelationIdMiddleware);
app.use("/api/v1", v1Router);
app.use(globalErrorHandler);

export default app;
