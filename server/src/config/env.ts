import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT) || 5000,

  DATABASE_URL: process.env.DATABASE_URL || "",

  JWT_ACCESS_SECRET:
    process.env.JWT_ACCESS_SECRET || "development-access-secret",

  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET || "development-refresh-secret",

  CLIENT_URL:
    process.env.CLIENT_URL || "http://localhost:5173",

  NODE_ENV:
    process.env.NODE_ENV || "development",
};