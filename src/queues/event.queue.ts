import { Queue, Worker } from "bullmq";
import { serverConfig } from "../config";
import logger from "../config/logger.config";

const connection = {
  url: serverConfig.REDIS_SERVER_URL,
};

export const eventNotificationQueue = new Queue("event-notifications", {
  connection,
});

export const eventNotificationWorker = new Worker(
  "event-notifications",
  async (job) => {
    const { eventId, eventName, customerEmails } = job.data;

    logger.info(`[NOTIFICATION JOB] Processing event update notification`);
    logger.info(`Event ID: ${eventId}, Event Name: ${eventName}`);

    for (const email of customerEmails) {
      logger.info(
        `[EMAIL] Notifying customer ${email} about event "${eventName}" update`
      );
    }

    logger.info(
      `[NOTIFICATION JOB] Completed - notified ${customerEmails.length} customers`
    );
  },
  {
    connection,
  }
);

eventNotificationWorker.on("completed", (job) => {
  logger.info(`Job ${job.id} completed successfully`);
});

eventNotificationWorker.on("failed", (job, err) => {
  logger.error(`Job ${job?.id} failed with error: ${err.message}`);
});
