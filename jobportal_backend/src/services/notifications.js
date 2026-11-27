"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNotification = createNotification;
const models_1 = require("../models");
const realtime_1 = require("./realtime");
async function createNotification(input) {
    const notification = await models_1.Notification.create(input);
    (0, realtime_1.emitToUser)(input.userId, "notification:new", notification);
    return notification;
}
