"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cookieName = exports.requireAuth = void 0;
exports.requireRole = requireRole;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const models_1 = require("../models");
const http_1 = require("../utils/http");
const cookieName = "jobportal_session";
exports.cookieName = cookieName;
exports.requireAuth = (0, http_1.asyncHandler)(async (req, _res, next) => {
    const token = req.cookies?.[cookieName];
    if (!token)
        throw new http_1.HttpError(401, "Authentication required");
    let claims;
    try {
        claims = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
    }
    catch {
        throw new http_1.HttpError(401, "Session is invalid or expired");
    }
    if (typeof claims.sub !== "string" ||
        (claims.role !== "candidate" && claims.role !== "hr") ||
        typeof claims.tokenVersion !== "number") {
        throw new http_1.HttpError(401, "Session is invalid");
    }
    const user = await models_1.User.findById(claims.sub).select("role companyId tokenVersion isActive");
    if (!user || !user.isActive || user.tokenVersion !== claims.tokenVersion) {
        throw new http_1.HttpError(401, "Session is no longer valid");
    }
    req.auth = {
        userId: user.id,
        role: user.role,
        companyId: user.companyId?.toString(),
        tokenVersion: user.tokenVersion
    };
    next();
});
function requireRole(...roles) {
    return (req, _res, next) => {
        if (!req.auth || !roles.includes(req.auth.role)) {
            next(new http_1.HttpError(403, "You do not have permission to access this resource"));
            return;
        }
        next();
    };
}
