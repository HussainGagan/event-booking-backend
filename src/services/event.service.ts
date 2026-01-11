import { eq } from "drizzle-orm";
import { db } from "../db";
import { events } from "../db/schema";
import { NotFoundError, ForbiddenError } from "../utils/errors/app.error";
import { eventNotificationQueue } from "../queues/event.queue";

type CreateEventInput = {
  name: string;
  description?: string;
  dateTime: string;
  location: string;
  totalTickets: number;
  price: string;
};

type UpdateEventInput = Partial<CreateEventInput>;

export class EventService {
  async create(data: CreateEventInput, organizerId: number) {
    const [event] = await db
      .insert(events)
      .values({
        ...data,
        dateTime: new Date(data.dateTime),
        availableTickets: data.totalTickets,
        organizerId,
      })
      .returning();

    return event;
  }

  async findAll() {
    return db.select().from(events);
  }

  async findById(id: number) {
    const [event] = await db.select().from(events).where(eq(events.id, id));

    if (!event) {
      throw new NotFoundError("Event not found");
    }

    return event;
  }

  async update(id: number, data: UpdateEventInput, organizerId: number) {
    const event = await this.findById(id);

    if (event.organizerId !== organizerId) {
      throw new ForbiddenError("You can only update your own events");
    }

    const updateData: any = { ...data };
    if (data.dateTime) {
      updateData.dateTime = new Date(data.dateTime);
    }
    if (data.totalTickets !== undefined) {
      const ticketDiff = data.totalTickets - event.totalTickets;
      updateData.availableTickets = event.availableTickets + ticketDiff;
    }

    const [updated] = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, id))
      .returning();

    const updatedFields = Object.keys(data).join(", ");
    await eventNotificationQueue.add("event-updated", {
      eventId: updated.id,
      eventName: updated.name,
      message: `Event "${updated.name}" has been updated. Changed: ${updatedFields}`,
    });

    return updated;
  }

  async delete(id: number, organizerId: number) {
    const event = await this.findById(id);

    if (event.organizerId !== organizerId) {
      throw new ForbiddenError("You can only delete your own events");
    }

    await db.delete(events).where(eq(events.id, id));

    return { message: "Event deleted successfully" };
  }
}

export const eventService = new EventService();
