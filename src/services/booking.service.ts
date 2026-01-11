import { eq } from "drizzle-orm";
import { db } from "../db";
import { bookings, events } from "../db/schema";
import { NotFoundError, BadRequestError } from "../utils/errors/app.error";
import { bookingRequestQueue } from "../queues/booking.queue";

type CreateBookingInput = {
  eventId: number;
  quantity: number;
};

export class BookingService {
  async create(
    data: CreateBookingInput,
    customerId: number,
    customerEmail: string
  ) {
    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.id, data.eventId));

    if (!event) {
      throw new NotFoundError("Event not found");
    }

    // Validate event exists and has enough tickets
    if (event.availableTickets < data.quantity) {
      throw new BadRequestError(
        `Only ${event.availableTickets} tickets available`
      );
    }

    // Add booking request to queue
    const job = await bookingRequestQueue.add("process-booking", {
      eventId: data.eventId,
      customerId,
      customerEmail,
      quantity: data.quantity,
    });

    return {
      message: "Booking request submitted",
      jobId: job.id,
      eventName: event.name,
      quantity: data.quantity,
    };
  }

  async findByCustomerId(customerId: number) {
    return db
      .select({
        id: bookings.id,
        eventId: bookings.eventId,
        eventName: events.name,
        eventDate: events.dateTime,
        location: events.location,
        quantity: bookings.quantity,
        totalPrice: bookings.totalPrice,
        status: bookings.status,
        createdAt: bookings.createdAt,
      })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .where(eq(bookings.customerId, customerId));
  }

  async findById(id: number, customerId: number) {
    const [booking] = await db
      .select({
        id: bookings.id,
        eventId: bookings.eventId,
        eventName: events.name,
        eventDate: events.dateTime,
        location: events.location,
        quantity: bookings.quantity,
        totalPrice: bookings.totalPrice,
        status: bookings.status,
        createdAt: bookings.createdAt,
      })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .where(eq(bookings.id, id));

    if (!booking) {
      throw new NotFoundError("Booking not found");
    }

    return booking;
  }
}

export const bookingService = new BookingService();
