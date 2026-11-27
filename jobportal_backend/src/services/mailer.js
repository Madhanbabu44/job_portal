"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPasswordResetEmail = sendPasswordResetEmail;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = require("../config/env");
async function sendPasswordResetEmail(email, resetUrl) {
    if (!env_1.env.SMTP_HOST || !env_1.env.SMTP_USER || !env_1.env.SMTP_PASSWORD || !env_1.env.EMAIL_FROM) {
        throw new Error("SMTP is not configured; password recovery email could not be sent");
    }
    const transporter = nodemailer_1.default.createTransport({
        host: env_1.env.SMTP_HOST,
        port: env_1.env.SMTP_PORT,
        secure: env_1.env.SMTP_PORT === 465,
        auth: { user: env_1.env.SMTP_USER, pass: env_1.env.SMTP_PASSWORD }
    });
    await transporter.sendMail({
        from: env_1.env.EMAIL_FROM,
        to: email,
        subject: "Reset your Job Portal password",
        text: `Use this link to reset your password. It expires in ${env_1.env.PASSWORD_RESET_TOKEN_EXPIRY_MINUTES} minutes:\n\n${resetUrl}`,
        html: `<p>Use this link to reset your password. It expires in ${env_1.env.PASSWORD_RESET_TOKEN_EXPIRY_MINUTES} minutes:</p><p><a href="${resetUrl}">Reset password</a></p>`
    });
}
