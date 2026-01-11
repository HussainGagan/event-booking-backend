import { db } from "../db";
import { sql } from "drizzle-orm";

const cleanDatabase = async () => {
  await db.execute(
    sql`TRUNCATE TABLE bookings, events, users RESTART IDENTITY CASCADE`
  );
};

beforeAll(async () => {
  await cleanDatabase();
});

afterAll(async () => {
  await cleanDatabase();
});
