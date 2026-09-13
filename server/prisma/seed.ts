import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // Common password for all demo accounts
  const password = await bcrypt.hash("Admin@123", 10);

  // Admin
  await prisma.user.upsert({
    where: {
      email: "admin@example.com",
    },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@example.com",
      password,
      role: Role.ADMIN,
    },
  });

  // Project Manager 1
  await prisma.user.upsert({
    where: {
      email: "pm1@example.com",
    },
    update: {},
    create: {
      name: "Project Manager 1",
      email: "pm1@example.com",
      password,
      role: Role.PM,
    },
  });

  // Project Manager 2
  await prisma.user.upsert({
    where: {
      email: "pm2@example.com",
    },
    update: {},
    create: {
      name: "Project Manager 2",
      email: "pm2@example.com",
      password,
      role: Role.PM,
    },
  });

  // Developer 1
  await prisma.user.upsert({
    where: {
      email: "developer1@example.com",
    },
    update: {},
    create: {
      name: "Developer 1",
      email: "developer1@example.com",
      password,
      role: Role.DEVELOPER,
    },
  });

  // Developer 2
  await prisma.user.upsert({
    where: {
      email: "developer2@example.com",
    },
    update: {},
    create: {
      name: "Developer 2",
      email: "developer2@example.com",
      password,
      role: Role.DEVELOPER,
    },
  });

  // Developer 3
  await prisma.user.upsert({
    where: {
      email: "developer3@example.com",
    },
    update: {},
    create: {
      name: "Developer 3",
      email: "developer3@example.com",
      password,
      role: Role.DEVELOPER,
    },
  });

  // Developer 4
  await prisma.user.upsert({
    where: {
      email: "developer4@example.com",
    },
    update: {},
    create: {
      name: "Developer 4",
      email: "developer4@example.com",
      password,
      role: Role.DEVELOPER,
    },
  });

  console.log("Seed users created successfully");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });