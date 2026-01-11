import request from "supertest";
import app from "../app";
import { db } from "../db";
import { users } from "../db/schema";
import { hashPassword } from "../utils/auth.utils";

describe("Auth API", () => {
  describe("POST /api/v1/auth/register", () => {
    it("should register a new customer", async () => {
      const res = await request(app).post("/api/v1/auth/register").send({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe("test@example.com");
      expect(res.body.data.user.role).toBe("customer");
      expect(res.body.data.token).toBeDefined();
    });

    it("should reject duplicate email", async () => {
      // First registration
      await request(app).post("/api/v1/auth/register").send({
        email: "duplicate@example.com",
        password: "password123",
      });

      // Second registration with same email
      const res = await request(app).post("/api/v1/auth/register").send({
        email: "duplicate@example.com",
        password: "password123",
      });

      expect(res.status).toBe(409);
    });

    it("should reject invalid email", async () => {
      const res = await request(app).post("/api/v1/auth/register").send({
        email: "invalid-email",
        password: "password123",
      });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/v1/auth/login", () => {
    beforeAll(async () => {
      const hashedPassword = await hashPassword("password123");
      await db.insert(users).values({
        email: "login@example.com",
        password: hashedPassword,
        role: "customer",
      });
    });

    it("should login with valid credentials", async () => {
      const res = await request(app).post("/api/v1/auth/login").send({
        email: "login@example.com",
        password: "password123",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
    });

    it("should reject invalid password", async () => {
      const res = await request(app).post("/api/v1/auth/login").send({
        email: "login@example.com",
        password: "wrongpassword",
      });

      expect(res.status).toBe(401);
    });

    it("should reject non-existent user", async () => {
      const res = await request(app).post("/api/v1/auth/login").send({
        email: "nonexistent@example.com",
        password: "password123",
      });

      expect(res.status).toBe(404);
    });
  });

  describe("GET /api/v1/auth/me", () => {
    let token: string;

    beforeAll(async () => {
      const hashedPassword = await hashPassword("password123");
      await db.insert(users).values({
        email: "me@example.com",
        password: hashedPassword,
        role: "customer",
      });

      const res = await request(app).post("/api/v1/auth/login").send({
        email: "me@example.com",
        password: "password123",
      });
      token = res.body.data.token;
    });

    it("should return user info with valid token", async () => {
      const res = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe("me@example.com");
    });

    it("should reject request without token", async () => {
      const res = await request(app).get("/api/v1/auth/me");

      expect(res.status).toBe(401);
    });
  });
});
