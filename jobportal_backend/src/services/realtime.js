"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainEvents = void 0;
exports.setSocketServer = setSocketServer;
exports.emitToUser = emitToUser;
exports.emitToCompany = emitToCompany;
const node_events_1 = require("node:events");
exports.domainEvents = new node_events_1.EventEmitter();
let socketServer;
function setSocketServer(io) {
    socketServer = io;
}
function emitToUser(userId, event, payload) {
    socketServer?.to(`user:${userId}`).emit(event, payload);
}
function emitToCompany(companyId, event, payload) {
    socketServer?.to(`company:${companyId}`).emit(event, payload);
}
