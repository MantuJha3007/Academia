import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

try {
  console.log("Trying { url }...");
  // @ts-ignore
  new PrismaClient({ url: process.env.DATABASE_URL });
  console.log("Success with { url }");
} catch (e) {
  console.log("Failed { url }:", e.message);
}

try {
  console.log("Trying { datasourceUrl }...");
  new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });
  console.log("Success with { datasourceUrl }");
} catch (e) {
  console.log("Failed { datasourceUrl }:", e.message);
}

try {
  console.log("Trying no args...");
  new PrismaClient();
  console.log("Success with no args");
} catch (e) {
  console.log("Failed no args:", e.message);
}
