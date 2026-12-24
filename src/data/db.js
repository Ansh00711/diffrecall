// The one connection to PostgreSQL. Other files import `prisma` from here.
import "dotenv/config"; // loads .env
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// log: ["query"] prints the SQL behind every Prisma call.
export const prisma = new PrismaClient({ adapter, log: ["query"] });
