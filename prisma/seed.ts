import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Missing DATABASE_URL environment variable.");
}

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(databaseUrl),
});

async function main() {
  const company = await prisma.company.upsert({
    where: { domain: "demo.hireflow.com" },
    update: {
      name: "Demo Şirket",
      plan: "starter",
    },
    create: {
      name: "Demo Şirket",
      domain: "demo.hireflow.com",
      plan: "starter",
    },
  });

  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  const employeePasswordHash = await bcrypt.hash("123456", 10);

  await prisma.user.upsert({
    where: {
      companyId_email: {
        companyId: company.id,
        email: "admin@hireflow.com",
      },
    },
    update: {
      name: "Admin",
      passwordHash: adminPasswordHash,
      role: "admin",
      department: "Management",
    },
    create: {
      companyId: company.id,
      name: "Admin",
      email: "admin@hireflow.com",
      passwordHash: adminPasswordHash,
      role: "admin",
      department: "Management",
    },
  });

  await prisma.user.upsert({
    where: {
      companyId_email: {
        companyId: company.id,
        email: "calisan@hireflow.com",
      },
    },
    update: {
      name: "Test Çalışan",
      passwordHash: employeePasswordHash,
      role: "employee",
      department: "General",
    },
    create: {
      companyId: company.id,
      name: "Test Çalışan",
      email: "calisan@hireflow.com",
      passwordHash: employeePasswordHash,
      role: "employee",
      department: "General",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

