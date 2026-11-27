"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const models_1 = require("../models");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const http_1 = require("../utils/http");
const notifications_1 = require("../services/notifications");
const realtime_1 = require("../services/realtime");
const router = (0, express_1.Router)();
const allowedTransitions = {
    Applied: ["Shortlisted", "Rejected"],
    Shortlisted: ["Interview", "Rejected"],
    Interview: ["Offer", "Rejected"],
    Offer: [],
    Rejected: []
};
router.get("/", auth_1.requireAuth, (0, http_1.asyncHandler)(async (req, res) => {
    if (req.auth.role === "candidate") {
        const applications = await models_1.Application.find({ candidateId: req.auth.userId })
            .sort({ createdAt: -1 })
            .populate("jobId", "title location workMode deadline status")
            .populate("companyId", "companyName companySlug logo");
        res.json({ applications });
        return;
    }
    const applications = await models_1.Application.find({ companyId: req.auth.companyId })
        .sort({ createdAt: -1 })
        .populate("jobId", "title")
        .populate("candidateId", "slug");
    res.json({ applications });
}));
router.get("/:applicationId", auth_1.requireAuth, (0, http_1.asyncHandler)(async (req, res) => {
    const filter = req.auth.role === "candidate"
        ? { _id: req.params.applicationId, candidateId: req.auth.userId }
        : { _id: req.params.applicationId, companyId: req.auth.companyId };
    const application = await models_1.Application.findOne(filter).populate("jobId").populate("companyId");
    if (!application)
        throw new http_1.HttpError(404, "Application not found");
    res.json({ application });
}));
router.patch("/:applicationId/status", auth_1.requireAuth, (0, auth_1.requireRole)("hr"), (0, validate_1.validateBody)(zod_1.z.object({
    status: zod_1.z.enum(["Shortlisted", "Interview", "Offer", "Rejected"]),
    note: zod_1.z.string().trim().max(1000).optional().default(""),
    interviewAt: zod_1.z.coerce.date().optional(),
    interviewDetails: zod_1.z.string().trim().max(2000).optional()
})), (0, http_1.asyncHandler)(async (req, res) => {
    const current = await models_1.Application.findOne({
        _id: req.params.applicationId,
        companyId: req.auth.companyId
    });
    if (!current)
        throw new http_1.HttpError(404, "Application not found");
    const nextStatus = req.body.status;
    if (!allowedTransitions[current.status]?.includes(nextStatus)) {
        throw new http_1.HttpError(409, `Cannot move application from ${current.status} to ${nextStatus}`);
    }
    const application = await models_1.Application.findOneAndUpdate({ _id: current._id, companyId: req.auth.companyId, status: current.status }, {
        $set: {
            status: nextStatus,
            ...(req.body.interviewAt ? { interviewAt: req.body.interviewAt } : {}),
            ...(req.body.interviewDetails !== undefined ? { interviewDetails: req.body.interviewDetails } : {})
        },
        $push: {
            statusHistory: {
                status: nextStatus,
                changedAt: new Date(),
                changedBy: req.auth.userId,
                note: req.body.note
            }
        }
    }, { new: true, runValidators: true });
    if (!application)
        throw new http_1.HttpError(409, "Application status changed; reload and try again");
    const [candidate, company, job] = await Promise.all([
        models_1.User.findById(application.candidateId).select("slug"),
        models_1.Company.findById(application.companyId).select("companyName"),
        models_1.Job.findById(application.jobId).select("title")
    ]);
    if (candidate && company && job) {
        await (0, notifications_1.createNotification)({
            userId: candidate.id,
            text: `${company.companyName} moved your application for ${job.title} to ${application.status}`,
            link: `/candidate/${candidate.slug}/applications`,
            type: "status_update"
        });
    }
    (0, realtime_1.emitToUser)(application.candidateId.toString(), "application:status-updated", { applicationId: application.id, status: application.status });
    (0, realtime_1.emitToCompany)(application.companyId.toString(), "application:updated", { applicationId: application.id, status: application.status });
    res.json({ application });
}));
exports.default = router;
