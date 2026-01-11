import request from "supertest";
import app from "../app";
import { db } from "../db";
import { users, events } from "../db/schema";
import { hashPassword } from "../utils/auth.utils";

describe("Events API", () => {
  let organizerToken: string;
  let customerToken: string;
  let organizerId: number;

  beforeAll(async () => {
    // Create organizer
    const orgPassword = await hashPassword("password123");
    const [organizer] = await db
      .insert(users)
      .values({
        email: "event-organizer@example.com",
        password: orgPassword,
        role: "organizer",
      })
      .returning();
    organizerId = organizer.id;

    const orgRes = await request(app).post("/api/v1/auth/login").send({
      email: "event-organizer@example.com",
      password: "password123",
    });
    organizerToken = orgRes.body.data.token;

    // Create customer
    const custPassword = await hashPassword("password123");
    await db.insert(users).values({
      email: "event-customer@example.com",
      password: custPassword,
      role: "customer",
    });

    const custRes = await request(app).post("/api/v1/auth/login").send({
      email: "event-customer@example.com",
      password: "password123",
    });
    customerToken = custRes.body.data.token;
  });

  describe("GET /api/v1/events", () => {
    it("should return all events (public)", async () => {
      const res = await request(app).get("/api/v1/events");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe("POST /api/v1/events", () => {
    it("should create event as organizer", async () => {
      const res = await request(app)
        .post("/api/v1/events")
        .set("Authorization", `Bearer ${organizerToken}`)
        .send({
          name: "Test Event",
          description: "Test description",
          dateTime: "2026-06-01T18:00:00.000Z",
          location: "Test Location",
          totalTickets: 100,
          price: "499.00",
        });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe("Test Event");
      expect(res.body.data.availableTickets).toBe(100);
    });

    it("should reject event creation by customer", async () => {
      const res = await request(app)
        .post("/api/v1/events")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          name: "Customer Event",
          dateTime: "2026-06-01T18:00:00.000Z",
          location: "Location",
          totalTickets: 50,
          price: "299.00",
        });

      expect(res.status).toBe(403);
    });

    it("should reject unauthenticated request", async () => {
      const res = await request(app).post("/api/v1/events").send({
        name: "Unauth Event",
        dateTime: "2026-06-01T18:00:00.000Z",
        location: "Location",
        totalTickets: 50,
        price: "299.00",
      });

      expect(res.status).toBe(401);
    });
  });

  describe("PUT /api/v1/events/:id", () => {
    let eventId: number;

    beforeAll(async () => {
      const [event] = await db
        .insert(events)
        .values({
          name: "Update Test Event",
          dateTime: new Date("2026-07-01"),
          location: "Original Location",
          totalTickets: 100,
          availableTickets: 100,
          price: "599.00",
          organizerId,
        })
        .returning();
      eventId = event.id;
    });

    it("should update event as owner", async () => {
      const res = await request(app)
        .put(`/api/v1/events/${eventId}`)
        .set("Authorization", `Bearer ${organizerToken}`)
        .send({
          name: "Updated Event Name",
        });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe("Updated Event Name");
    });
  });
});
