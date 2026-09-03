import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../utils/env";
import { PrismaClient } from "@/prisma/generated/prisma/client";


const connectionString =
  env.NODE_ENV === "test" ? env.TEST_DATABASE_URL : env.DATABASE_URL;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });
   
export { prisma };
