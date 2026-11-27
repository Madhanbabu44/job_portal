"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const http_1 = require("../utils/http");
const realtime_1 = require("../services/realtime");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
router.get("/", (0, http_1.asyncHandler)(async (req, res) => {
    const filter = { userId: req.auth.userId };
    if (req.query.read === "true")
        filter.read = true;
    if (req.query.read === "false")
        filter.read = false;
    const [notifications, unreadCount] = await Promise.all([
        models_1.Notification.find(filter).sort({ createdAt: -1 }).limit(100),
        models_1.Notification.countDocuments({ userId: req.auth.userId, read: false })
    ]);
    res.json({ notifications, unreadCount });
}));
router.patch("/:notificationId/read", (0, http_1.asyncHandler)(async (req, res) => {
    const notification = await models_1.Notification.findOneAndUpdate({ _id: req.params.notificationId, userId: req.auth.userId }, { read: true }, { new: true });
    if (!notification)
        throw new http_1.HttpError(404, "Notification not found");
    (0, realtime_1.emitToUser)(req.auth.userId, "notification:read", { notificationId: notification.id });
    res.json({ notification });
}));
router.patch("/read-all", (0, http_1.asyncHandler)(async (req, res) => {
    await models_1.Notification.updateMany({ userId: req.auth.userId, read: false }, { read: true });
    (0, realtime_1.emitToUser)(req.auth.userId, "notification:read-all", {});
    res.status(204).end();
}));
exports.default = router;
