"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
require("dotenv/config");
const zod_1 = require("zod");
const schema = zod_1.z.object({
    PORT: zod_1.z.coerce.number().int().positive().default(8000),
    NODE_ENV: zod_1.z.enum(["development", "test", "production"]).default("development"),
    MONGODB_URI: zod_1.z.string().min(1),
    JWT_SECRET: zod_1.z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_EXPIRES_IN: zod_1.z.string().default("15m"),
    CLIENT_URL: zod_1.z.string().url().default("http://localhost:5173"),
    PASSWORD_RESET_TOKEN_EXPIRY_MINUTES: zod_1.z.coerce.number().int().positive().default(15),
    SMTP_HOST: zod_1.z.string().optional(),
    SMTP_PORT: zod_1.z.coerce.number().int().positive().default(587),
    SMTP_USER: zod_1.z.string().optional(),
    SMTP_PASSWORD: zod_1.z.string().optional(),
    EMAIL_FROM: zod_1.z.string().optional()
});
const result = schema.safeParse(process.env);
if (!result.success) {
    throw new Error(`Invalid environment configuration: ${result.error.message}`);
}
exports.env = result.data;
