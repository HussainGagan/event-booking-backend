import { Queue, Worker } from "bullmq";
import { eq } from "drizzle-orm";
import { serverConfig } from "../config";
import logger from "../config/logger.config";
import { db } from "../db";
import { bookings, users } from "../db/schema";

const connection = {
  url: serverConfig.REDIS_SERVER_URL,
};

export const eventNotificationQueue = new Queue("event-notifications", {
  connection,
});

// Simulate sending an email (returns a promise)
const sendEmailNotification = async (
  email: string,
  eventName: string
): Promise<{ email: string; success: boolean }> => {
  await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 100));

  logger.info(
    `[EMAIL] Notifying customer ${email} about event "${eventName}" update`
  );

  return { email, success: true };
};

export const eventNotificationWorker = new Worker(
  "event-notifications",
  async (job) => {
    const { eventId, eventName, message } = job.data;

    logger.info(`[NOTIFICATION JOB] Processing event update notification`);
    logger.info(`Event ID: ${eventId}, Event Name: ${eventName}`);
    logger.info(`Message: ${message}`);

    const bookedCustomers = await db
      .select({ email: users.email })
      .from(bookings)
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(eq(bookings.eventId, eventId));

    const customerEmails = bookedCustomers.map((c) => c.email);

    if (customerEmails.length === 0) {
      logger.info(`[NOTIFICATION JOB] No customers to notify for this event`);
      return { notified: 0 };
    }

    // Send emails in parallel using Promise.allSettled
    const results = await Promise.allSettled(
      customerEmails.map((email) => sendEmailNotification(email, eventName))
    );

    const successful = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    logger.info(
      `[NOTIFICATION JOB] Completed - ${successful} succeeded, ${failed} failed out of ${customerEmails.length} customers`
    );

    return { notified: successful, failed };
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
