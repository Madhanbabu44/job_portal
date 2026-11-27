"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
exports.attachSocketServer = attachSocketServer;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth_1 = __importDefault(require("./routes/auth"));
const jobs_1 = __importDefault(require("./routes/jobs"));
const companies_1 = __importDefault(require("./routes/companies"));
const applications_1 = __importDefault(require("./routes/applications"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const candidates_1 = __importDefault(require("./routes/candidates"));
const hr_1 = __importDefault(require("./routes/hr"));
const community_1 = __importDefault(require("./routes/community"));
const errors_1 = require("./middleware/errors");
const models_1 = require("./models");
const env_1 = require("./config/env");
const auth_2 = require("./middleware/auth");
const realtime_1 = require("./services/realtime");
const allowedOrigins = new Set(env_1.env.ALLOWED_ORIGINS);
function isAllowedOrigin(origin) {
    if (!origin)
        return true;
    return allowedOrigins.has(origin.replace(/\/+$/, ""));
}
exports.app = (0, express_1.default)();
exports.app.disable("x-powered-by");
exports.app.use((0, helmet_1.default)());
exports.app.use((0, cors_1.default)({
    origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
    credentials: true
}));
exports.app.use(express_1.default.json({ limit: "4mb" }));
exports.app.use((0, cookie_parser_1.default)());
exports.app.use((req, _res, next) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
        const origin = req.get("origin");
        if (origin && !isAllowedOrigin(origin)) {
            _res.status(403).json({ message: "Request origin is not allowed" });
            return;
        }
    }
    next();
});
exports.app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many authentication requests. Please try again later." }
});
exports.app.use("/api/auth/login", authLimiter);
exports.app.use("/api/auth/forgot-password", authLimiter);
exports.app.use("/api/auth/reset-password", authLimiter);
exports.app.use("/api/auth", auth_1.default);
exports.app.use("/api/jobs", jobs_1.default);
exports.app.use("/api/companies", companies_1.default);
exports.app.use("/api/applications", applications_1.default);
exports.app.use("/api/notifications", notifications_1.default);
exports.app.use("/api/candidates", candidates_1.default);
exports.app.use("/api/hr", hr_1.default);
exports.app.use("/api/community", community_1.default);
exports.app.use(errors_1.notFound);
exports.app.use(errors_1.errorHandler);
function attachSocketServer(httpServer) {
    const io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
            credentials: true
        }
    });
    io.use(async (socket, next) => {
        try {
            const cookieHeader = socket.handshake.headers.cookie ?? "";
            const cookie = cookieHeader.split(";").map((part) => part.trim())
                .find((part) => part.startsWith(`${auth_2.cookieName}=`));
            const token = cookie ? decodeURIComponent(cookie.slice(auth_2.cookieName.length + 1)) : "";
            const claims = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
            if (typeof claims.sub !== "string" || typeof claims.tokenVersion !== "number") {
                next(new Error("Unauthorized"));
                return;
            }
            const user = await models_1.User.findById(claims.sub).select("role companyId tokenVersion isActive");
            if (!user || !user.isActive || user.tokenVersion !== claims.tokenVersion || claims.role !== user.role) {
                next(new Error("Unauthorized"));
                return;
            }
            socket.data.userId = user.id;
            socket.data.companyId = user.companyId?.toString();
            next();
        }
        catch {
            next(new Error("Unauthorized"));
        }
    });
    io.on("connection", (socket) => {
        socket.join(`user:${socket.data.userId}`);
        if (socket.data.companyId)
            socket.join(`company:${socket.data.companyId}`);
    });
    (0, realtime_1.setSocketServer)(io);
}
