import { Queue, Worker } from "bullmq";
import { sql } from "drizzle-orm";
import { serverConfig } from "../config";
import logger from "../config/logger.config";
import { db } from "../db";
import { bookings } from "../db/schema";

const connection = {
  url: serverConfig.REDIS_SERVER_URL,
};

export const bookingRequestQueue = new Queue("booking-requests", {
  connection,
});

export const bookingConfirmationQueue = new Queue("booking-confirmations", {
  connection,
});

export const bookingRequestWorker = new Worker(
  "booking-requests",
  async (job) => {
    const { eventId, customerId, customerEmail, quantity } = job.data;

    logger.info(
      `[BOOKING JOB] Processing booking request for event ${eventId}`
    );

    const result = await db.transaction(async (tx) => {
      const updateResult = await tx.execute(sql`
        UPDATE events 
        SET available_tickets = available_tickets - ${quantity}
        WHERE id = ${eventId} AND available_tickets >= ${quantity}
        RETURNING id, name, price, available_tickets
      `);

      if (updateResult.rows.length === 0) {
        throw new Error("Insufficient tickets available");
      }

      const event = updateResult.rows[0] as {
        id: number;
        name: string;
        price: string;
        available_tickets: number;
      };

      const totalPrice = (parseFloat(event.price) * quantity).toFixed(2);

      // Create booking record
      const [booking] = await tx
        .insert(bookings)
        .values({
          eventId,
          customerId,
          quantity,
          totalPrice,
          status: "confirmed",
        })
        .returning();

      return { booking, eventName: event.name };
    });

    logger.info(
      `[BOOKING JOB] Booking ${result.booking.id} confirmed for event ${result.eventName}`
    );

    await bookingConfirmationQueue.add("send-confirmation", {
      bookingId: result.booking.id,
      customerEmail,
      eventName: result.eventName,
      quantity,
      totalPrice: result.booking.totalPrice,
    });

    return result.booking;
  },
  {
    connection,
  }
);

// Worker to send confirmation emails
export const bookingConfirmationWorker = new Worker(
  "booking-confirmations",
  async (job) => {
    const { bookingId, customerEmail, eventName, quantity, totalPrice } =
      job.data;

    logger.info(`[EMAIL] Sending booking confirmation to ${customerEmail}`);
    logger.info(
      `[EMAIL] Booking #${bookingId}: ${quantity} ticket(s) for "${eventName}" - Total: $${totalPrice}`
    );
    logger.info(`[EMAIL] Confirmation email sent successfully!`);
  },
  {
    connection,
  }
);

// Event handlers
bookingRequestWorker.on("completed", (job) => {
  logger.info(`Booking request job ${job.id} completed successfully`);
});

bookingRequestWorker.on("failed", (job, err) => {
  logger.error(`Booking request job ${job?.id} failed: ${err.message}`);
});

bookingConfirmationWorker.on("completed", (job) => {
  logger.info(`Confirmation email job ${job.id} completed`);
});
