import "dotenv/config";

// const required = ["JWT_SECRET", "TEST_DATABASE_URL", "PORT"];
const required = [
  "JWT_SECRET",
  "LOCAL",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET"
];
const errors = [];

for (const key of required) {
  if (!process.env[key]) {
    errors.push(key);
  }
}

if (errors.length !== 0)
  throw new Error(
    `Missing required environment variable: "${errors.join(",")}"`
  );

export const env = {
  TEST_DATABASE_URL: process.env.TEST_DATABASE_URL || "",
  DATABASE_URL: process.env.DATABASE_URL,
  FRONTEND_URL: process.env.FRONTEND_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  PORT: process.env.PORT || "3000",
  LOCAL: process.env.LOCAL,
  NODE_ENV: process.env.NODE_ENV,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET
};
