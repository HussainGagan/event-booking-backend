import { db } from "./index";
import { users, events } from "./schema";
import { hashPassword } from "../utils/auth.utils";

async function seed() {
  console.log("🌱 Seeding database...");

  // Create organizer
  const hashedPassword = await hashPassword("password123");

  const [organizer] = await db
    .insert(users)
    .values({
      name: "Test Organizer",
      email: "organizer@test.com",
      password: hashedPassword,
      role: "organizer",
    })
    .returning();

  console.log(`✅ Created organizer: ${organizer.email}`);

  // Create test events
  const testEvents = [
    {
      name: "Tech Conference 2026",
      description: "Annual technology conference with industry leaders",
      dateTime: new Date("2026-03-15T09:00:00"),
      location: "Convention Center, Mumbai",
      totalTickets: 500,
      availableTickets: 500,
      price: "1999.00",
      organizerId: organizer.id,
    },
    {
      name: "Music Festival",
      description: "Live performances from top artists",
      dateTime: new Date("2026-04-20T18:00:00"),
      location: "Open Grounds, Bangalore",
      totalTickets: 1000,
      availableTickets: 1000,
      price: "2499.00",
      organizerId: organizer.id,
    },
    {
      name: "Startup Meetup",
      description: "Networking event for entrepreneurs",
      dateTime: new Date("2026-02-10T14:00:00"),
      location: "Tech Hub, Delhi",
      totalTickets: 100,
      availableTickets: 100,
      price: "499.00",
      organizerId: organizer.id,
    },
  ];

  const createdEvents = await db.insert(events).values(testEvents).returning();

  console.log(`✅ Created ${createdEvents.length} events`);

  console.log("\n📋 Test credentials:");
  console.log("   Email: organizer@test.com");
  console.log("   Password: password123");

  console.log("\n🌱 Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
