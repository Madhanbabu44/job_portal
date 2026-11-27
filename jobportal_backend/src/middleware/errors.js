"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.notFound = void 0;
const zod_1 = require("zod");
const http_1 = require("../utils/http");
const notFound = (_req, _res, next) => {
    next(new http_1.HttpError(404, "Route not found"));
};
exports.notFound = notFound;
const errorHandler = (error, _req, res, _next) => {
    if (error instanceof zod_1.ZodError) {
        res.status(400).json({ message: "Invalid request", errors: error.flatten().fieldErrors });
        return;
    }
    if (error?.code === 11000) {
        res.status(409).json({ message: "A record with that value already exists" });
        return;
    }
    if (error?.name === "CastError") {
        res.status(400).json({ message: "Invalid resource identifier" });
        return;
    }
    const status = error instanceof http_1.HttpError ? error.status : 500;
    if (status >= 500) {
        console.error("Internal API error", error instanceof Error ? error.name : "UnknownError");
    }
    res.status(status).json({
        message: status === 500 ? "Internal server error" : error.message
    });
};
exports.errorHandler = errorHandler;
