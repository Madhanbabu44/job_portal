"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_http_1 = require("node:http");
const app_1 = require("./app");
const database_1 = require("./config/database");
const env_1 = require("./config/env");
async function start() {
    await (0, database_1.connectDatabase)();
    const httpServer = (0, node_http_1.createServer)(app_1.app);
    (0, app_1.attachSocketServer)(httpServer);
    httpServer.listen(env_1.env.PORT, () => {
        console.log(`Job Portal API listening on port ${env_1.env.PORT}`);
    });
}
start().catch((error) => {
    console.error("Failed to start Job Portal API", error instanceof Error ? error.name : "UnknownError");
    process.exitCode = 1;
});
