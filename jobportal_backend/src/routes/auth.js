"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_crypto_1 = require("node:crypto");
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const env_1 = require("../config/env");
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const http_1 = require("../utils/http");
const slug_1 = require("../utils/slug");
const mailer_1 = require("../services/mailer");
const router = (0, express_1.Router)();
const passwordRule = zod_1.z.string().min(10).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/);
const emailRule = zod_1.z.string().email().max(254).transform((value) => value.toLowerCase());
const candidateSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().min(2).max(120),
    email: emailRule,
    password: passwordRule,
    headline: zod_1.z.string().trim().max(160).optional().default(""),
    skills: zod_1.z.array(zod_1.z.string().trim().min(1).max(60)).max(50).optional().default([]),
    education: zod_1.z.array(zod_1.z.object({
        institution: zod_1.z.string().trim().max(160).optional(),
        degree: zod_1.z.string().trim().max(120).optional(),
        field: zod_1.z.string().trim().max(120).optional(),
        startYear: zod_1.z.number().int().optional(),
        endYear: zod_1.z.number().int().optional()
    })).max(20).optional().default([]),
    projects: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string().trim().max(160),
        description: zod_1.z.string().trim().max(1000).optional(),
        url: zod_1.z.string().url().optional().or(zod_1.z.literal(""))
    })).max(30).optional().default([]),
    resumeSummary: zod_1.z.string().trim().max(3000).optional().default("")
});
const hrSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().min(2).max(120),
    email: emailRule,
    password: passwordRule,
    companyName: zod_1.z.string().trim().min(2).max(160).optional(),
    industry: zod_1.z.string().trim().min(2).max(120).optional(),
    headquarters: zod_1.z.string().trim().min(2).max(160).optional(),
    companySize: zod_1.z.string().trim().min(1).max(80).optional(),
    hrRole: zod_1.z.string().trim().min(2).max(100).optional().default("Recruiter"),
    companyId: zod_1.z.string().optional(),
    companyJoinCode: zod_1.z.string().min(32).max(128).optional()
}).refine((value) => {
    const joining = Boolean(value.companyId || value.companyJoinCode);
    if (joining)
        return Boolean(value.companyId && value.companyJoinCode);
    return Boolean(value.companyName && value.industry && value.headquarters);
}, {
    path: ["companyJoinCode"],
    message: "For a new company provide company details; to join, provide both company ID and join code"
});
function sessionCookieOptions() {
    return {
        httpOnly: true,
        secure: env_1.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 15 * 60 * 1000
    };
}
function issueSession(user, res) {
    const token = jsonwebtoken_1.default.sign({ role: user.role, companyId: user.companyId?.toString(), tokenVersion: user.tokenVersion }, env_1.env.JWT_SECRET, { subject: user._id.toString(), expiresIn: env_1.env.JWT_EXPIRES_IN });
    res.cookie(auth_1.cookieName, token, sessionCookieOptions());
}
function safeUser(user) {
    return {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        slug: user.slug,
        companyId: user.companyId?.toString(),
        hrRole: user.hrRole
    };
}
async function uniqueSlug(base, model, field) {
    const root = (0, slug_1.slugify)(base);
    let candidate = root;
    let suffix = 1;
    while (await model.exists({ [field]: candidate })) {
        suffix += 1;
        candidate = `${root}-${suffix}`;
    }
    return candidate;
}
router.post("/register/candidate", (0, validate_1.validateBody)(candidateSchema), (0, http_1.asyncHandler)(async (req, res) => {
    const body = req.body;
    const slug = await uniqueSlug(body.fullName, models_1.User, "slug");
    const user = await models_1.User.create({
        fullName: body.fullName,
        email: body.email,
        passwordHash: body.password,
        role: "candidate",
        slug,
        candidateProfile: {
            headline: body.headline,
            skills: body.skills,
            education: body.education,
            projects: body.projects,
            resumeSummary: body.resumeSummary
        }
    });
    issueSession(user, res);
    res.status(201).json({ user: safeUser(user) });
}));
router.post("/register/hr", (0, validate_1.validateBody)(hrSchema), (0, http_1.asyncHandler)(async (req, res) => {
    const body = req.body;
    const hrSlug = await uniqueSlug(body.fullName, models_1.User, "slug");
    let company = body.companyId
        ? await models_1.Company.findById(body.companyId).select("+hrJoinCodeHash")
        : null;
    const isNewCompany = !body.companyId;
    let oneTimeJoinCode;
    if (body.companyId) {
        const suppliedHash = (0, node_crypto_1.createHash)("sha256").update(body.companyJoinCode).digest();
        const storedHash = company?.hrJoinCodeHash;
        if (!company || !storedHash)
            throw new http_1.HttpError(403, "Invalid company invitation");
        const storedBuffer = Buffer.from(storedHash, "hex");
        if (storedBuffer.length !== suppliedHash.length || !(0, node_crypto_1.timingSafeEqual)(storedBuffer, suppliedHash)) {
            throw new http_1.HttpError(403, "Invalid company invitation");
        }
    }
    else {
        oneTimeJoinCode = (0, node_crypto_1.randomBytes)(32).toString("hex");
        const companySlug = await uniqueSlug(body.companyName, models_1.Company, "companySlug");
        company = await models_1.Company.create({
            companyName: body.companyName,
            companySlug,
            industry: body.industry,
            headquarters: body.headquarters,
            companySize: body.companySize ?? "Not specified",
            hrJoinCodeHash: (0, node_crypto_1.createHash)("sha256").update(oneTimeJoinCode).digest("hex")
        });
    }
    if (!company)
        throw new http_1.HttpError(404, "Company not found");
    try {
        const user = await models_1.User.create({
            fullName: body.fullName,
            email: body.email,
            passwordHash: body.password,
            role: "hr",
            slug: hrSlug,
            companyId: company._id,
            hrRole: body.hrRole
        });
        issueSession(user, res);
        const companyInfo = {
            id: company.id,
            companyName: company.companyName,
            companySlug: company.companySlug,
            industry: company.industry,
            headquarters: company.headquarters,
            companySize: company.companySize
        };
        res.status(201).json({
            user: safeUser(user),
            company: companyInfo,
            ...(isNewCompany && oneTimeJoinCode ? { companyJoinCode: oneTimeJoinCode } : {})
        });
    }
    catch (error) {
        if (isNewCompany)
            await models_1.Company.findByIdAndDelete(company._id);
        throw error;
    }
}));
router.post("/login", (0, validate_1.validateBody)(zod_1.z.object({ email: emailRule, password: zod_1.z.string().min(1).max(128) })), (0, http_1.asyncHandler)(async (req, res) => {
    const { email, password } = req.body;
    const user = await models_1.User.findOne({ email }).select("+passwordHash");
    if (!user || !user.isActive || !(await bcryptjs_1.default.compare(password, user.passwordHash))) {
        throw new http_1.HttpError(401, "Email or password is incorrect");
    }
    issueSession(user, res);
    res.json({ user: safeUser(user) });
}));
router.post("/logout", (_req, res) => {
    res.clearCookie(auth_1.cookieName, { ...sessionCookieOptions(), maxAge: undefined });
    res.status(204).end();
});
router.get("/me", auth_1.requireAuth, (0, http_1.asyncHandler)(async (req, res) => {
    const user = await models_1.User.findById(req.auth.userId);
    if (!user)
        throw new http_1.HttpError(404, "User not found");
    res.json({ user: safeUser(user) });
}));
router.post("/change-password", auth_1.requireAuth, (0, validate_1.validateBody)(zod_1.z.object({
    currentPassword: zod_1.z.string().min(1).max(128),
    newPassword: passwordRule
})), (0, http_1.asyncHandler)(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await models_1.User.findById(req.auth.userId).select("+passwordHash");
    if (!user || !(await bcryptjs_1.default.compare(currentPassword, user.passwordHash))) {
        throw new http_1.HttpError(400, "Current password is incorrect");
    }
    user.passwordHash = newPassword;
    user.tokenVersion += 1;
    await user.save();
    res.clearCookie(auth_1.cookieName, sessionCookieOptions());
    res.status(204).end();
}));
router.post("/forgot-password", (0, validate_1.validateBody)(zod_1.z.object({ email: emailRule })), (0, http_1.asyncHandler)(async (req, res) => {
    const { email } = req.body;
    const user = await models_1.User.findOne({ email, isActive: true });
    if (user) {
        const rawToken = (0, node_crypto_1.randomBytes)(32).toString("hex");
        const tokenHash = (0, node_crypto_1.createHash)("sha256").update(rawToken).digest("hex");
        const expiresAt = new Date(Date.now() + env_1.env.PASSWORD_RESET_TOKEN_EXPIRY_MINUTES * 60_000);
        await models_1.PasswordResetToken.create({ userId: user._id, tokenHash, expiresAt });
        const resetUrl = `${env_1.env.CLIENT_URL}/reset-password/${rawToken}`;
        try {
            await (0, mailer_1.sendPasswordResetEmail)(user.email, resetUrl);
        }
        catch {
            await models_1.PasswordResetToken.deleteOne({ tokenHash });
            console.error("Password reset email delivery failed");
        }
    }
    res.json({ message: "If an account exists with this email, you will receive a password reset link shortly." });
}));
router.post("/reset-password", (0, validate_1.validateBody)(zod_1.z.object({
    token: zod_1.z.string().length(64).regex(/^[a-f0-9]+$/i),
    newPassword: passwordRule
})), (0, http_1.asyncHandler)(async (req, res) => {
    const { token, newPassword } = req.body;
    const tokenHash = (0, node_crypto_1.createHash)("sha256").update(token).digest("hex");
    const reset = await models_1.PasswordResetToken.findOneAndUpdate({ tokenHash, usedAt: null, expiresAt: { $gt: new Date() } }, { $set: { usedAt: new Date() } }, { new: true });
    if (!reset)
        throw new http_1.HttpError(400, "Reset link is invalid or expired");
    const user = await models_1.User.findById(reset.userId);
    if (!user)
        throw new http_1.HttpError(400, "Reset link is invalid or expired");
    user.passwordHash = newPassword;
    user.tokenVersion += 1;
    await user.save();
    await models_1.PasswordResetToken.deleteMany({ userId: user._id });
    res.json({ message: "Password reset successfully. Please sign in with your new password." });
}));
exports.default = router;
