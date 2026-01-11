import request from "supertest";
import app from "../app";
import { db } from "../db";
import { users, events } from "../db/schema";
import { hashPassword } from "../utils/auth.utils";

describe("Bookings API", () => {
  let customerToken: string;
  let organizerToken: string;
  let eventId: number;

  beforeAll(async () => {
    // Create organizer and event
    const orgPassword = await hashPassword("password123");
    const [organizer] = await db
      .insert(users)
      .values({
        email: "booking-organizer@example.com",
        password: orgPassword,
        role: "organizer",
      })
      .returning();

    const [event] = await db
      .insert(events)
      .values({
        name: "Bookable Event",
        dateTime: new Date("2026-08-01"),
        location: "Booking Test Location",
        totalTickets: 50,
        availableTickets: 50,
        price: "199.00",
        organizerId: organizer.id,
      })
      .returning();
    eventId = event.id;

    const orgRes = await request(app).post("/api/v1/auth/login").send({
      email: "booking-organizer@example.com",
      password: "password123",
    });
    organizerToken = orgRes.body.data.token;

    // Create customer
    const custPassword = await hashPassword("password123");
    await db.insert(users).values({
      email: "booking-customer@example.com",
      password: custPassword,
      role: "customer",
    });

    const custRes = await request(app).post("/api/v1/auth/login").send({
      email: "booking-customer@example.com",
      password: "password123",
    });
    customerToken = custRes.body.data.token;
  });

  describe("POST /api/v1/bookings", () => {
    it("should accept booking request as customer", async () => {
      const res = await request(app)
        .post("/api/v1/bookings")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          eventId,
          quantity: 2,
        });

      expect(res.status).toBe(202);
      expect(res.body.success).toBe(true);
      expect(res.body.data.jobId).toBeDefined();
    });

    it("should reject booking by organizer", async () => {
      const res = await request(app)
        .post("/api/v1/bookings")
        .set("Authorization", `Bearer ${organizerToken}`)
        .send({
          eventId,
          quantity: 1,
        });

      expect(res.status).toBe(403);
    });

    it("should reject booking without auth", async () => {
      const res = await request(app).post("/api/v1/bookings").send({
        eventId,
        quantity: 1,
      });

      expect(res.status).toBe(401);
    });

    it("should reject invalid quantity", async () => {
      const res = await request(app)
        .post("/api/v1/bookings")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          eventId,
          quantity: 0,
        });

      expect(res.status).toBe(400);
    });

    it("should reject non-existent event", async () => {
      const res = await request(app)
        .post("/api/v1/bookings")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          eventId: 99999,
          quantity: 1,
        });

      expect(res.status).toBe(404);
    });
  });

  describe("GET /api/v1/bookings", () => {
    it("should return customer bookings", async () => {
      const res = await request(app)
        .get("/api/v1/bookings")
        .set("Authorization", `Bearer ${customerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should reject unauthenticated request", async () => {
      const res = await request(app).get("/api/v1/bookings");

      expect(res.status).toBe(401);
    });
  });
});
