import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import User from "./models/User.js";

const demoUsers = [
  { name: "Demo User", email: "user@demo.com", password: "User@123", role: "user" },
  { name: "Demo Admin", email: "admin@demo.com", password: "Admin@123", role: "admin" },
  {
    name: "Engineer One",
    email: "engineer@demo.com",
    password: "Engineer@123",
    role: "engineer",
  },
  {
    name: "Engineer Two",
    email: "engineer2@demo.com",
    password: "Engineer2@123",
    role: "engineer",
  },
];

async function seedUsers() {
  await connectDatabase();

  for (const demoUser of demoUsers) {
    const hashedPassword = await bcrypt.hash(demoUser.password, 10);

    // Upsert means: create the user, or update it if the email already exists.
    await User.findOneAndUpdate(
      { email: demoUser.email },
      { ...demoUser, password: hashedPassword },
      { upsert: true, runValidators: true },
    );
  }

  console.log("Demo users saved successfully.");
  console.log("User: user@demo.com / User@123");
  console.log("Admin: admin@demo.com / Admin@123");
  console.log("Engineer: engineer@demo.com / Engineer@123");
  console.log("Engineer 2: engineer2@demo.com / Engineer2@123");

  await mongoose.disconnect();
}

seedUsers().catch(async (error) => {
  console.error("Seeding failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
