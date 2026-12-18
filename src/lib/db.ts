import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

function ensureWritableSqliteDb() {
  const dbUrl = process.env.DATABASE_URL ?? "";
  if (!dbUrl.startsWith("file:/tmp/")) return;

  const targetPath = dbUrl.slice("file:".length);
  if (fs.existsSync(/*turbopackIgnore: true*/ targetPath)) return;

  const templatePath = path.join(process.cwd(), "prisma", "template.db");
  if (fs.existsSync(/*turbopackIgnore: true*/ templatePath)) {
    fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(targetPath), { recursive: true });
    fs.copyFileSync(/*turbopackIgnore: true*/ templatePath, /*turbopackIgnore: true*/ targetPath);
  }
}

ensureWritableSqliteDb();

declare global {
  var cachedPrisma: PrismaClient | undefined;
}

const prisma =
  process.env.NODE_ENV === "production"
    ? new PrismaClient()
    : (global.cachedPrisma ?? (global.cachedPrisma = new PrismaClient()));

export const db = prisma;
